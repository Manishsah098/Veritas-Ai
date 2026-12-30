import uuid
from datetime import datetime
from typing import Any, Dict, Optional

from sqlalchemy import DateTime, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import GUID, Base, JSONType, TimestampMixin


class Source(Base, TimestampMixin):
    """Source document metadata with Copy Check duplicate-detection fields."""

    __tablename__ = "sources"

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    url: Mapped[str] = mapped_column(Text, nullable=False)
    canonical_url: Mapped[str] = mapped_column(String(2048), nullable=False, index=True)
    title: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    domain: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, index=True)
    publication_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    content_hash: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    duplicate_group_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID(), nullable=True, index=True
    )
    near_duplicate_of_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID(), ForeignKey("sources.id", ondelete="SET NULL"), nullable=True
    )
    similarity_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    reliability_metadata: Mapped[Dict[str, Any]] = mapped_column(
        JSONType(), default=dict, nullable=False
    )
    provenance_metadata: Mapped[Dict[str, Any]] = mapped_column(
        JSONType(), default=dict, nullable=False
    )

    evidence_items = relationship("Evidence", back_populates="source", lazy="noload")
