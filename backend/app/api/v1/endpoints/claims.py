from math import ceil
from uuid import UUID

from fastapi import APIRouter, Depends, Query as QueryParam, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.exceptions import NotFoundError
from app.models.user import User
from app.repositories.claim_repository import ClaimRepository
from app.schemas.claim import (
    ClaimDependencyCreate,
    ClaimDependencyResponse,
    ClaimGraphResponse,
    ClaimResponse,
)
from app.schemas.common import PaginatedResponse
from app.services.query_service import QueryService
from app.services.verification_service import VerificationService

router = APIRouter(tags=["Claims"])


@router.get("/queries/{query_id}/claims", response_model=PaginatedResponse[ClaimResponse])
async def list_query_claims(
    query_id: UUID,
    page: int = QueryParam(1, ge=1),
    page_size: int = QueryParam(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[ClaimResponse]:
    await QueryService(db).get_query(query_id, current_user)
    items, total = await ClaimRepository(db).list_by_query(query_id, page=page, page_size=page_size)
    return PaginatedResponse(
        items=[ClaimResponse.model_validate(c) for c in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=max(1, ceil(total / page_size)),
    )


@router.get("/queries/{query_id}/claims/graph", response_model=ClaimGraphResponse)
async def get_claim_dependency_graph(
    query_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ClaimGraphResponse:
    await QueryService(db).get_query(query_id, current_user)
    repo = ClaimRepository(db)
    claims, _ = await repo.list_by_query(query_id, page=1, page_size=200)
    deps = await repo.list_dependencies_for_claims([c.id for c in claims])
    return ClaimGraphResponse(
        query_id=query_id,
        claims=[ClaimResponse.model_validate(c) for c in claims],
        dependencies=[ClaimDependencyResponse.model_validate(d) for d in deps],
    )


@router.post(
    "/claims/dependencies",
    response_model=ClaimDependencyResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_claim_dependency(
    payload: ClaimDependencyCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ClaimDependencyResponse:
    repo = ClaimRepository(db)
    parent = await repo.get_by_id(payload.parent_claim_id)
    if parent is None:
        raise NotFoundError("Parent claim", payload.parent_claim_id)
    await QueryService(db).get_query(parent.query_id, current_user)

    dep = await VerificationService(db).add_claim_dependency(
        parent_claim_id=payload.parent_claim_id,
        child_claim_id=payload.child_claim_id,
        dependency_type=payload.dependency_type,
        dependency_strength=payload.dependency_strength,
        metadata_json=payload.metadata_json,
    )
    return ClaimDependencyResponse.model_validate(dep)


@router.get("/claims/{claim_id}", response_model=ClaimResponse)
async def get_claim(
    claim_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ClaimResponse:
    claim = await ClaimRepository(db).get_by_id(claim_id)
    if claim is None:
        raise NotFoundError("Claim", claim_id)
    await QueryService(db).get_query(claim.query_id, current_user)
    return ClaimResponse.model_validate(claim)
