import enum
import uuid
from typing import Any, Dict, List, Optional

from sqlalchemy import Enum, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import GUID, Base, JSONType, SoftDeleteMixin, TimestampMixin


class QueryStatus(str, enum.Enum):
    SUBMITTED = "submitted"
    PENDING = "pending"
    AWAITING_AGENTS = "awaiting_agents"
    PROCESSING = "processing"
    UNDER_REVIEW = "under_review"
    COMPLETED = "completed"
    FAILED = "failed"


class Query(Base, TimestampMixin, SoftDeleteMixin):
    """User-submitted verification query with structured configuration and supplied sources."""

    __tablename__ = "queries"
    __table_args__ = (
        UniqueConstraint("user_id", "idempotency_key", name="uq_query_user_idempotency"),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    project_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID(), ForeignKey("projects.id", ondelete="SET NULL"), nullable=True, index=True
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    query_text: Mapped[str] = mapped_column(Text, nullable=False)
    verification_category: Mapped[str] = mapped_column(
        String(100), default="General Knowledge", nullable=False, index=True
    )
    verification_config: Mapped[Dict[str, Any]] = mapped_column(
        JSONType(), default=dict, nullable=False
    )
    supplied_sources: Mapped[List[Dict[str, Any]]] = mapped_column(
        JSONType(), default=list, nullable=False
    )
    idempotency_key: Mapped[Optional[str]] = mapped_column(String(128), nullable=True, index=True)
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
