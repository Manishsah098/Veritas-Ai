import enum
import uuid
from typing import Any, Dict, List

from sqlalchemy import Enum, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import GUID, Base, JSONType, TimestampMixin


class OverallVerdict(str, enum.Enum):
    SUPPORTED = "Supported"
    REFUTED = "Refuted"
    PARTIALLY_SUPPORTED = "Partially Supported"
    INCONCLUSIVE = "Inconclusive"


class Verdict(Base, TimestampMixin):
    """Final explainable verdict for a verification query."""

    __tablename__ = "verdicts"

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    query_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("queries.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    overall_verdict: Mapped[OverallVerdict] = mapped_column(
        Enum(OverallVerdict, values_callable=lambda x: [e.value for e in x]),
        default=OverallVerdict.INCONCLUSIVE,
        nullable=False,
    )
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    unresolved_claims: Mapped[List[Dict[str, Any]]] = mapped_column(
        JSONType(), default=list, nullable=False
    )
    claim_verdicts_summary: Mapped[List[Dict[str, Any]]] = mapped_column(
        JSONType(), default=list, nullable=False
    )
    provenance_summary: Mapped[Dict[str, Any]] = mapped_column(
        JSONType(), default=dict, nullable=False
    )

    query = relationship("Query", back_populates="verdict")
