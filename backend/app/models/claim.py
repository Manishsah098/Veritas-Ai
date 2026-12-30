import enum
import uuid
from typing import Any, Dict, List, Optional

from sqlalchemy import Boolean, Enum, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import GUID, Base, JSONType, SoftDeleteMixin, TimestampMixin


class ClaimStatus(str, enum.Enum):
    PENDING = "Pending"
    SUPPORTED = "Supported"
    CONTRADICTED = "Contradicted"
    PARTIALLY_SUPPORTED = "Partially Supported"
    INCONCLUSIVE = "Inconclusive"


class DependencyType(str, enum.Enum):
    FOUNDATIONAL = "foundational"
    CAUSAL = "causal"
    TEMPORAL = "temporal"
    DEFINITIONAL = "definitional"
    SUPPORTING = "supporting"


class Claim(Base, TimestampMixin, SoftDeleteMixin):
    """Decomposed individual claim belonging to a verification query."""

    __tablename__ = "claims"

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    query_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("queries.id", ondelete="CASCADE"), nullable=False, index=True
    )
    claim_text: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[ClaimStatus] = mapped_column(
        Enum(ClaimStatus, values_callable=lambda x: [e.value for e in x]),
        default=ClaimStatus.PENDING,
        nullable=False,
        index=True,
    )

    # Adaptive Debate infrastructure metadata
    uncertainty_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    evidence_sufficiency: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    contradiction_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    investigation_status: Mapped[str] = mapped_column(
        String(64), default="awaiting_agent_decomposition", nullable=False
    )
    re_evaluation_required: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    execution_history: Mapped[List[Dict[str, Any]]] = mapped_column(
        JSONType(), default=list, nullable=False
    )
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSONType(), default=dict, nullable=False)

    query = relationship("Query", back_populates="claims")
    evidence_links = relationship("ClaimEvidence", back_populates="claim", lazy="noload")


class ClaimDependency(Base, TimestampMixin):
    """Directed edge in the Chain Check claim dependency DAG."""

    __tablename__ = "claim_dependencies"
    __table_args__ = (
        UniqueConstraint("parent_claim_id", "child_claim_id", name="uq_claim_dependency_pair"),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    parent_claim_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("claims.id", ondelete="CASCADE"), nullable=False, index=True
    )
    child_claim_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("claims.id", ondelete="CASCADE"), nullable=False, index=True
    )
    dependency_type: Mapped[DependencyType] = mapped_column(
        Enum(DependencyType, values_callable=lambda x: [e.value for e in x]),
        default=DependencyType.FOUNDATIONAL,
        nullable=False,
    )
    dependency_strength: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSONType(), default=dict, nullable=False)
