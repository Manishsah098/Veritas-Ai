from typing import Optional, Sequence, Tuple
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.claim import Claim, ClaimDependency


class ClaimRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create(self, claim: Claim) -> Claim:
        self.db.add(claim)
        await self.db.flush()
        await self.db.refresh(claim)
        return claim

    async def get_by_id(self, claim_id: UUID) -> Optional[Claim]:
        stmt = select(Claim).where(Claim.id == claim_id, Claim.deleted_at.is_(None))
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def list_by_query(
        self, query_id: UUID, page: int = 1, page_size: int = 50
    ) -> Tuple[Sequence[Claim], int]:
        base = select(Claim).where(Claim.query_id == query_id, Claim.deleted_at.is_(None))
        total = (await self.db.execute(select(func.count()).select_from(base.subquery()))).scalar_one()
        stmt = base.order_by(Claim.created_at.asc()).offset((page - 1) * page_size).limit(page_size)
        items = (await self.db.execute(stmt)).scalars().all()
        return items, total

    async def list_dependencies_for_claims(self, claim_ids: Sequence[UUID]) -> Sequence[ClaimDependency]:
        if not claim_ids:
            return []
        stmt = select(ClaimDependency).where(
            (ClaimDependency.parent_claim_id.in_(claim_ids))
            | (ClaimDependency.child_claim_id.in_(claim_ids))
        )
        return (await self.db.execute(stmt)).scalars().all()

    async def create_dependency(self, dep: ClaimDependency) -> ClaimDependency:
        self.db.add(dep)
        await self.db.flush()
        await self.db.refresh(dep)
        return dep

    async def get_dependency_pair(
        self, parent_id: UUID, child_id: UUID
    ) -> Optional[ClaimDependency]:
        stmt = select(ClaimDependency).where(
            ClaimDependency.parent_claim_id == parent_id,
            ClaimDependency.child_claim_id == child_id,
        )
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def list_downstream_dependencies(self, parent_id: UUID) -> Sequence[ClaimDependency]:
        stmt = select(ClaimDependency).where(ClaimDependency.parent_claim_id == parent_id)
        return (await self.db.execute(stmt)).scalars().all()
