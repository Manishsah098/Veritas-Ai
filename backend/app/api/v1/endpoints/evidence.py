from collections import defaultdict
from math import ceil
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query as QueryParam
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.exceptions import NotFoundError
from app.models.evidence import EvidenceVerificationStatus
from app.models.user import User
from app.repositories.claim_repository import ClaimRepository
from app.repositories.evidence_repository import EvidenceRepository
from app.schemas.common import PaginatedResponse
from app.schemas.evidence import (
    ClaimEvidenceResponse,
    DuplicateGroupResponse,
    EvidenceResponse,
    SourceResponse,
)
from app.services.query_service import QueryService

router = APIRouter(tags=["Evidence"])


@router.get("/claims/{claim_id}/evidence", response_model=List[ClaimEvidenceResponse])
async def list_claim_evidence(
    claim_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> List[ClaimEvidenceResponse]:
    claim = await ClaimRepository(db).get_by_id(claim_id)
    if claim is None:
        raise NotFoundError("Claim", claim_id)
    await QueryService(db).get_query(claim.query_id, current_user)
    links = await EvidenceRepository(db).list_by_claim(claim_id)
    return [ClaimEvidenceResponse.model_validate(link) for link in links]


@router.get("/evidence/duplicates", response_model=List[DuplicateGroupResponse])
async def list_duplicate_source_groups(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> List[DuplicateGroupResponse]:
    sources = await EvidenceRepository(db).list_duplicate_sources()
    grouped = defaultdict(list)
    for src in sources:
        if src.duplicate_group_id is not None:
            grouped[src.duplicate_group_id].append(src)
    return [
        DuplicateGroupResponse(
            duplicate_group_id=group_id,
            content_hash=items[0].content_hash,
            sources=[SourceResponse.model_validate(s) for s in items],
        )
        for group_id, items in grouped.items()
    ]


@router.get("/evidence", response_model=PaginatedResponse[EvidenceResponse])
async def list_evidence(
    page: int = QueryParam(1, ge=1),
    page_size: int = QueryParam(20, ge=1, le=100),
    verification_status: Optional[EvidenceVerificationStatus] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[EvidenceResponse]:
    items, total = await EvidenceRepository(db).list_all_for_user(
        user_id=current_user.id,
        page=page,
        page_size=page_size,
        verification_status=verification_status,
    )
    return PaginatedResponse(
        items=[EvidenceResponse.model_validate(ev) for ev in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=max(1, ceil(total / page_size)),
    )


@router.get("/evidence/{evidence_id}", response_model=EvidenceResponse)
async def get_evidence(
    evidence_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> EvidenceResponse:
    ev = await EvidenceRepository(db).get_by_id(evidence_id)
    if ev is None:
        raise NotFoundError("Evidence", evidence_id)
    return EvidenceResponse.model_validate(ev)
