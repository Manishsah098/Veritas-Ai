from typing import Optional, Sequence, Tuple
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.debate import Debate
from app.models.debate_message import DebateMessage


class DebateRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def create_debate(self, debate: Debate) -> Debate:
        self.db.add(debate)
        await self.db.flush()
        await self.db.refresh(debate)
        return debate

    async def get_by_id(self, debate_id: UUID) -> Optional[Debate]:
        stmt = (
            select(Debate)
            .options(selectinload(Debate.messages))
            .where(Debate.id == debate_id)
        )
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def list_by_query(self, query_id: UUID) -> Sequence[Debate]:
        stmt = (
            select(Debate)
            .options(selectinload(Debate.messages))
            .where(Debate.query_id == query_id)
            .order_by(Debate.created_at.asc())
        )
        return (await self.db.execute(stmt)).scalars().all()

    async def list_messages(
        self, debate_id: UUID, page: int = 1, page_size: int = 50
    ) -> Tuple[Sequence[DebateMessage], int]:
        base = select(DebateMessage).where(DebateMessage.debate_id == debate_id)
        total = (await self.db.execute(select(func.count()).select_from(base.subquery()))).scalar_one()
        stmt = (
            base.order_by(DebateMessage.round_number.asc(), DebateMessage.created_at.asc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        items = (await self.db.execute(stmt)).scalars().all()
        return items, total

    async def add_message(self, message: DebateMessage) -> DebateMessage:
        self.db.add(message)
        await self.db.flush()
        await self.db.refresh(message)
        return message
