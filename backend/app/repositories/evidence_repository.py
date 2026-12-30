from typing import Optional, Sequence, Tuple
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.claim import Claim
from app.models.evidence import ClaimEvidence, Evidence, EvidenceVerificationStatus
from app.models.query import Query
from app.models.source import Source


class EvidenceRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_source_by_canonical_url(self, canonical_url: str) -> Optional[Source]:
        stmt = select(Source).where(Source.canonical_url == canonical_url)
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def list_sources_by_content_hash(self, content_hash: str) -> Sequence[Source]:
        stmt = select(Source).where(Source.content_hash == content_hash).order_by(Source.created_at.asc())
        return (await self.db.execute(stmt)).scalars().all()

    async def list_duplicate_sources(self) -> Sequence[Source]:
        stmt = (
            select(Source)
            .where(Source.duplicate_group_id.is_not(None))
            .order_by(Source.duplicate_group_id, Source.created_at.asc())
        )
        return (await self.db.execute(stmt)).scalars().all()

    async def create_source(self, source: Source) -> Source:
        self.db.add(source)
        await self.db.flush()
        await self.db.refresh(source)
        return source

    async def create_evidence(self, evidence: Evidence) -> Evidence:
        self.db.add(evidence)
        await self.db.flush()
        await self.db.refresh(evidence)
        return evidence

    async def get_by_id(self, evidence_id: UUID) -> Optional[Evidence]:
        stmt = (
            select(Evidence)
            .options(selectinload(Evidence.source))
            .where(Evidence.id == evidence_id, Evidence.deleted_at.is_(None))
        )
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def list_all_for_user(
        self,
        user_id: UUID,
        page: int,
        page_size: int,
        verification_status: Optional[EvidenceVerificationStatus] = None,
    ) -> Tuple[Sequence[Evidence], int]:
        base = (
            select(Evidence)
            .join(ClaimEvidence, ClaimEvidence.evidence_id == Evidence.id)
            .join(Claim, Claim.id == ClaimEvidence.claim_id)
            .join(Query, Query.id == Claim.query_id)
            .where(Query.user_id == user_id, Evidence.deleted_at.is_(None))
            .distinct()
        )
        if verification_status is not None:
            base = base.where(Evidence.verification_status == verification_status)

        total = (await self.db.execute(select(func.count()).select_from(base.subquery()))).scalar_one()
        stmt = (
            base.options(selectinload(Evidence.source))
            .order_by(Evidence.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        items = (await self.db.execute(stmt)).scalars().all()
        return items, total

    async def list_by_claim(self, claim_id: UUID) -> Sequence[ClaimEvidence]:
        stmt = (
            select(ClaimEvidence)
            .options(selectinload(ClaimEvidence.evidence).selectinload(Evidence.source))
            .where(ClaimEvidence.claim_id == claim_id)
            .order_by(ClaimEvidence.created_at.asc())
        )
        return (await self.db.execute(stmt)).scalars().all()

    async def link_claim_evidence(self, link: ClaimEvidence) -> ClaimEvidence:
        self.db.add(link)
        await self.db.flush()
        await self.db.refresh(link)
        return link
