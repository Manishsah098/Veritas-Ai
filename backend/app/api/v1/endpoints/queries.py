from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Header, Query as QueryParam, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.query import QueryStatus
from app.models.user import User
from app.schemas.common import PaginatedResponse
from app.schemas.query import (
    QueryCreate,
    QueryResponse,
    QueryResultsResponse,
    QueryStatusResponse,
)
from app.services.query_service import QueryService

router = APIRouter(prefix="/queries", tags=["Queries"])


@router.post("", response_model=QueryResponse, status_code=status.HTTP_201_CREATED)
async def submit_query(
    payload: QueryCreate,
    request: Request,
    idempotency_key: Optional[str] = Header(None, alias="Idempotency-Key"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> QueryResponse:
    ip = request.client.host if request.client else None
    query = await QueryService(db).submit_query(
        current_user,
        payload,
        ip_address=ip,
        header_idempotency_key=idempotency_key,
    )
    return QueryResponse.model_validate(query)


@router.get("", response_model=PaginatedResponse[QueryResponse])
async def list_queries(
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


@router.get("/{query_id}", response_model=QueryResponse)
async def get_query(
    query_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> QueryResponse:
    query = await QueryService(db).get_query(query_id, current_user)
    return QueryResponse.model_validate(query)


@router.get("/{query_id}/status", response_model=QueryStatusResponse)
async def get_query_status(
    query_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> QueryStatusResponse:
    return await QueryService(db).get_status(query_id, current_user)


@router.get("/{query_id}/results", response_model=QueryResultsResponse)
async def get_query_results(
    query_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> QueryResultsResponse:
    return await QueryService(db).get_results(query_id, current_user)
