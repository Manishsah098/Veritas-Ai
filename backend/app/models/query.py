import enum
import uuid
from typing import Any, Dict

from sqlalchemy import Enum, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import GUID, Base, JSONType, SoftDeleteMixin, TimestampMixin


class QueryStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    AWAITING_AGENTS = "awaiting_agents"
    COMPLETED = "completed"
    FAILED = "failed"


class Query(Base, TimestampMixin, SoftDeleteMixin):
    """User-submitted verification query."""

    __tablename__ = "queries"

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    query_text: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[QueryStatus] = mapped_column(
        Enum(QueryStatus, values_callable=lambda x: [e.value for e in x]),
        default=QueryStatus.AWAITING_AGENTS,
        nullable=False,
        index=True,
    )
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSONType(), default=dict, nullable=False)

    project = relationship("Project", back_populates="queries")
    claims = relationship("Claim", back_populates="query", lazy="noload")
    debates = relationship("Debate", back_populates="query", lazy="noload")
    verdict = relationship("Verdict", back_populates="query", uselist=False, lazy="noload")
