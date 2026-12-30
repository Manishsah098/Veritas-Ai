from typing import Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.verdict import Verdict


class VerdictRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_id(self, verdict_id: UUID) -> Optional[Verdict]:
        stmt = select(Verdict).where(Verdict.id == verdict_id)
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def get_by_query_id(self, query_id: UUID) -> Optional[Verdict]:
        stmt = select(Verdict).where(Verdict.query_id == query_id)
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def upsert_for_query(self, verdict: Verdict) -> Verdict:
        self.db.add(verdict)
        await self.db.flush()
        await self.db.refresh(verdict)
        return verdict
