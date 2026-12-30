import enum
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy import DateTime, Enum, Float, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import GUID, Base, JSONType, SoftDeleteMixin, TimestampMixin, VectorType


class EvidenceVerificationStatus(str, enum.Enum):
    UNVERIFIED = "unverified"
    VERIFIED = "verified"
    DISPUTED = "disputed"
    REJECTED = "rejected"


class EvidenceStance(str, enum.Enum):
    SUPPORTING = "supporting"
    CONTRADICTING = "contradicting"
    NEUTRAL = "neutral"


class Evidence(Base, TimestampMixin, SoftDeleteMixin):
    """Extracted evidence passage linked to a Source and pgvector-ready embedding."""

    __tablename__ = "evidence"

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    source_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("sources.id", ondelete="CASCADE"), nullable=False, index=True
    )
    extracted_passage: Mapped[str] = mapped_column(Text, nullable=False)
    passage_hash: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    retrieval_timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    evidence_type: Mapped[str] = mapped_column(String(64), default="primary_source", nullable=False)
    verification_status: Mapped[EvidenceVerificationStatus] = mapped_column(
        Enum(EvidenceVerificationStatus, values_callable=lambda x: [e.value for e in x]),
        default=EvidenceVerificationStatus.UNVERIFIED,
        nullable=False,
        index=True,
    )
    embedding: Mapped[Optional[List[float]]] = mapped_column(VectorType(1536), nullable=True)
    provenance_info: Mapped[Dict[str, Any]] = mapped_column(
        JSONType(), default=dict, nullable=False
    )
    metadata_json: Mapped[Dict[str, Any]] = mapped_column(JSONType(), default=dict, nullable=False)

    source = relationship("Source", back_populates="evidence_items", lazy="selectin")
    claim_links = relationship("ClaimEvidence", back_populates="evidence", lazy="noload")


class ClaimEvidence(Base, TimestampMixin):
    """Proof-Carrying Answers association between Claim and Evidence."""

    __tablename__ = "claim_evidence"
    __table_args__ = (
        UniqueConstraint("claim_id", "evidence_id", name="uq_claim_evidence_pair"),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    claim_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("claims.id", ondelete="CASCADE"), nullable=False, index=True
    )
    evidence_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("evidence.id", ondelete="CASCADE"), nullable=False, index=True
    )
    stance: Mapped[EvidenceStance] = mapped_column(
        Enum(EvidenceStance, values_callable=lambda x: [e.value for e in x]),
        default=EvidenceStance.NEUTRAL,
        nullable=False,
    )
    citation_reference: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    confidence_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    traceability_metadata: Mapped[Dict[str, Any]] = mapped_column(
        JSONType(), default=dict, nullable=False
    )

    claim = relationship("Claim", back_populates="evidence_links")
    evidence = relationship("Evidence", back_populates="claim_links", lazy="selectin")
