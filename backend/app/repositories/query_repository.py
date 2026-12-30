from typing import Optional, Sequence, Tuple
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.query import Query, QueryStatus


class QueryRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(self, query: Query) -> Query:
        self.db.add(query)
        await self.db.flush()
        await self.db.refresh(query)
        return query

    async def get_by_id(self, query_id: UUID) -> Optional[Query]:
        stmt = select(Query).where(Query.id == query_id, Query.deleted_at.is_(None))
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_idempotency_key(self, user_id: UUID, idempotency_key: str) -> Optional[Query]:
        stmt = select(Query).where(
            Query.user_id == user_id,
            Query.idempotency_key == idempotency_key,
            Query.deleted_at.is_(None),
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def list_by_user(
        self,
        user_id: UUID,
        page: int,
        page_size: int,
        project_id: Optional[UUID] = None,
        status: Optional[QueryStatus] = None,
        search: Optional[str] = None,
        category: Optional[str] = None,
    ) -> Tuple[Sequence[Query], int]:
        base = select(Query).where(Query.user_id == user_id, Query.deleted_at.is_(None))
        if project_id is not None:
            base = base.where(Query.project_id == project_id)
        if status is not None:
            base = base.where(Query.status == status)
        if category:
            base = base.where(Query.verification_category == category)
        if search:
            base = base.where(Query.query_text.ilike(f"%{search}%"))

        total = (await self.db.execute(select(func.count()).select_from(base.subquery()))).scalar_one()
        stmt = base.order_by(Query.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
        items = (await self.db.execute(stmt)).scalars().all()
        return items, total
