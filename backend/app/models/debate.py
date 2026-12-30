import uuid
from typing import Any, Dict, Optional

from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import GUID, Base, JSONType, TimestampMixin


class Debate(Base, TimestampMixin):
    """Structured multi-agent debate session for a query or claim."""

    __tablename__ = "debates"

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    query_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("queries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    claim_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID(), ForeignKey("claims.id", ondelete="SET NULL"), nullable=True, index=True
    )
    current_round: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    max_rounds: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    status: Mapped[str] = mapped_column(String(64), default="awaiting_agents", nullable=False)
    adaptive_metadata: Mapped[Dict[str, Any]] = mapped_column(
        JSONType(), default=dict, nullable=False
    )

    query = relationship("Query", back_populates="debates")
    messages = relationship("DebateMessage", back_populates="debate", lazy="noload")
