import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import GUID, Base, JSONType


class DebateMessage(Base):
    """Individual agent message recorded in a debate round."""

    __tablename__ = "debate_messages"

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    debate_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("debates.id", ondelete="CASCADE"), nullable=False, index=True
    )
    query_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("queries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    claim_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID(), ForeignKey("claims.id", ondelete="SET NULL"), nullable=True, index=True
    )
    round_number: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    agent_role: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    message_content: Mapped[str] = mapped_column(Text, nullable=False)
    position_before: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    position_after: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    evidence_references: Mapped[List[str]] = mapped_column(
        JSONType(), default=list, nullable=False
    )
    execution_metadata: Mapped[Dict[str, Any]] = mapped_column(
        JSONType(), default=dict, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )

    debate = relationship("Debate", back_populates="messages")
