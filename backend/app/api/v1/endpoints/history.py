from math import ceil
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query as QueryParam
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.query import QueryStatus
from app.models.user import User
from app.repositories.audit_repository import AuditRepository
from app.schemas.common import PaginatedResponse
from app.schemas.query import QueryResponse, QueryResultsResponse
from app.schemas.verdict import AuditLogResponse
from app.services.query_service import QueryService

router = APIRouter(prefix="/history", tags=["History"])


@router.get("", response_model=PaginatedResponse[QueryResponse])
async def list_history(
    page: int = QueryParam(1, ge=1),
    page_size: int = QueryParam(20, ge=1, le=100),
    project_id: Optional[UUID] = None,
    status_filter: Optional[QueryStatus] = QueryParam(None, alias="status"),
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[QueryResponse]:
    return await QueryService(db).list_queries(
        actor=current_user,
        page=page,
        page_size=page_size,
        project_id=project_id,
        status=status_filter,
        search=search,
    )


@router.get("/audit", response_model=PaginatedResponse[AuditLogResponse])
async def list_audit_logs(
    page: int = QueryParam(1, ge=1),
    page_size: int = QueryParam(20, ge=1, le=100),
    action: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[AuditLogResponse]:
    items, total = await AuditRepository(db).list_by_user(
        user_id=current_user.id, page=page, page_size=page_size, action=action
    )
    return PaginatedResponse(
        items=[AuditLogResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=max(1, ceil(total / page_size)),
    )


@router.get("/{query_id}", response_model=QueryResultsResponse)
async def get_history_detail(
    query_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> QueryResultsResponse:
    return await QueryService(db).get_results(query_id, current_user)
