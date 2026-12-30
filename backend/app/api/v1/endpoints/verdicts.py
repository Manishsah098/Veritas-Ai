from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.exceptions import NotFoundError
from app.models.user import User
from app.repositories.verdict_repository import VerdictRepository
from app.schemas.verdict import VerdictResponse
from app.services.query_service import QueryService

router = APIRouter(tags=["Verdicts"])


@router.get("/queries/{query_id}/verdict", response_model=VerdictResponse)
async def get_query_verdict(
    query_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> VerdictResponse:
    await QueryService(db).get_query(query_id, current_user)
    verdict = await VerdictRepository(db).get_by_query_id(query_id)
    if verdict is None:
        raise NotFoundError("Verdict for query", query_id)
    return VerdictResponse.model_validate(verdict)


@router.get("/verdicts/{verdict_id}", response_model=VerdictResponse)
async def get_verdict(
    verdict_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> VerdictResponse:
    verdict = await VerdictRepository(db).get_by_id(verdict_id)
    if verdict is None:
        raise NotFoundError("Verdict", verdict_id)
    await QueryService(db).get_query(verdict.query_id, current_user)
    return VerdictResponse.model_validate(verdict)
