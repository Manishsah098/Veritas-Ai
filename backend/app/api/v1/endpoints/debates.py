from math import ceil
from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, Query as QueryParam
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.exceptions import NotFoundError
from app.models.user import User
from app.repositories.debate_repository import DebateRepository
from app.schemas.common import PaginatedResponse
from app.schemas.debate import DebateMessageResponse, DebateResponse
from app.services.query_service import QueryService

router = APIRouter(tags=["Debates"])


@router.get("/queries/{query_id}/debate", response_model=List[DebateResponse])
async def get_query_debates(
    query_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> List[DebateResponse]:
    await QueryService(db).get_query(query_id, current_user)
    debates = await DebateRepository(db).list_by_query(query_id)
    return [DebateResponse.model_validate(d) for d in debates]


@router.get("/debates/{debate_id}", response_model=DebateResponse)
async def get_debate(
    debate_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> DebateResponse:
    debate = await DebateRepository(db).get_by_id(debate_id)
    if debate is None:
        raise NotFoundError("Debate", debate_id)
    await QueryService(db).get_query(debate.query_id, current_user)
    return DebateResponse.model_validate(debate)


@router.get("/debates/{debate_id}/messages", response_model=PaginatedResponse[DebateMessageResponse])
async def list_debate_messages(
    debate_id: UUID,
    page: int = QueryParam(1, ge=1),
    page_size: int = QueryParam(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[DebateMessageResponse]:
    repo = DebateRepository(db)
    debate = await repo.get_by_id(debate_id)
    if debate is None:
        raise NotFoundError("Debate", debate_id)
    await QueryService(db).get_query(debate.query_id, current_user)
    items, total = await repo.list_messages(debate_id, page=page, page_size=page_size)
    return PaginatedResponse(
        items=[DebateMessageResponse.model_validate(m) for m in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=max(1, ceil(total / page_size)),
    )
