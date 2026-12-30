from math import ceil
from typing import Optional
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenError, NotFoundError
from app.integrations.agents.adapter import get_agent_adapter
from app.models.query import Query, QueryStatus
from app.models.user import User, UserRole
from app.repositories.audit_repository import AuditRepository
from app.repositories.claim_repository import ClaimRepository
from app.repositories.debate_repository import DebateRepository
from app.repositories.query_repository import QueryRepository
from app.repositories.verdict_repository import VerdictRepository
from app.schemas.claim import ClaimResponse
from app.schemas.common import PaginatedResponse
from app.schemas.query import (
    QueryCreate,
    QueryResponse,
    QueryResultsResponse,
    QueryStatusResponse,
)
from app.schemas.verdict import VerdictResponse
from app.services.project_service import ProjectService
from app.utils import sanitize_text


class QueryService:
    """Manages verification query lifecycle without fabricating agent execution."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.queries = QueryRepository(db)
        self.claims = ClaimRepository(db)
        self.debates = DebateRepository(db)
        self.verdicts = VerdictRepository(db)
        self.audit = AuditRepository(db)
        self.project_service = ProjectService(db)

    async def submit_query(
        self, actor: User, payload: QueryCreate, ip_address: Optional[str] = None
    ) -> Query:
        # Validate project ownership
        await self.project_service.get_project(payload.project_id, actor)

        adapter = get_agent_adapter()
        initial_status = (
            QueryStatus.PENDING if adapter.is_configured() else QueryStatus.AWAITING_AGENTS
        )

        query = Query(
            project_id=payload.project_id,
            user_id=actor.id,
            query_text=sanitize_text(payload.query_text),
            status=initial_status,
            metadata_json={
                **payload.metadata_json,
                "agent_integration_connected": adapter.is_configured(),
            },
        )
        created = await self.queries.create(query)
        await self.audit.record(
            action="query.submitted",
            resource_type="query",
            user_id=actor.id,
            resource_id=str(created.id),
            details={
                "project_id": str(payload.project_id),
                "status": created.status.value,
                "agent_integration_connected": adapter.is_configured(),
            },
            ip_address=ip_address,
        )
        return created

    async def get_query(self, query_id: UUID, actor: User) -> Query:
        query = await self.queries.get_by_id(query_id)
        if query is None:
            raise NotFoundError("Query", query_id)
        if query.user_id != actor.id and actor.role != UserRole.ADMIN:
            raise ForbiddenError("You do not have access to this query")
        return query

    async def list_queries(
        self,
        actor: User,
        page: int,
        page_size: int,
        project_id: Optional[UUID] = None,
        status: Optional[QueryStatus] = None,
        search: Optional[str] = None,
    ) -> PaginatedResponse[QueryResponse]:
        items, total = await self.queries.list_by_user(
            user_id=actor.id,
            page=page,
            page_size=page_size,
            project_id=project_id,
            status=status,
            search=search,
        )
        return PaginatedResponse(
            items=[QueryResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            page_size=page_size,
            pages=max(1, ceil(total / page_size)),
        )

    async def get_status(self, query_id: UUID, actor: User) -> QueryStatusResponse:
        query = await self.get_query(query_id, actor)
        _, claims_count = await self.claims.list_by_query(query.id, page=1, page_size=1)
        debates = await self.debates.list_by_query(query.id)
        verdict = await self.verdicts.get_by_query_id(query.id)
        adapter = get_agent_adapter()
        connected = adapter.is_configured()

        msg = (
            "Agents connected and ready."
            if connected
            else "Agent service is not connected. Awaiting external Researcher, "
            "Adversarial Challenger, and Evidence Verification agents."
        )
        return QueryStatusResponse(
            query_id=query.id,
            status=query.status,
            agent_integration_connected=connected,
            claims_count=claims_count,
            debates_count=len(debates),
            has_verdict=verdict is not None,
            message=msg,
        )

    async def get_results(self, query_id: UUID, actor: User) -> QueryResultsResponse:
        query = await self.get_query(query_id, actor)
        claims, _ = await self.claims.list_by_query(query.id, page=1, page_size=200)
        verdict = await self.verdicts.get_by_query_id(query.id)
        adapter = get_agent_adapter()
        return QueryResultsResponse(
            query=QueryResponse.model_validate(query),
            claims=[ClaimResponse.model_validate(c) for c in claims],
            verdict=VerdictResponse.model_validate(verdict) if verdict else None,
            agent_integration_connected=adapter.is_configured(),
        )
