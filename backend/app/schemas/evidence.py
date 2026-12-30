from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel

from app.models.evidence import EvidenceStance, EvidenceVerificationStatus


class SourceResponse(BaseModel):
    id: UUID
    url: str
    canonical_url: str
    title: Optional[str]
    domain: Optional[str]
    publication_date: Optional[datetime]
    content_hash: str
    duplicate_group_id: Optional[UUID]
    near_duplicate_of_id: Optional[UUID]
    similarity_score: Optional[float]
    reliability_metadata: Dict[str, Any]
    provenance_metadata: Dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


class EvidenceResponse(BaseModel):
    id: UUID
    source_id: UUID
    extracted_passage: str
    passage_hash: str
    retrieval_timestamp: datetime
    evidence_type: str
    verification_status: EvidenceVerificationStatus
    provenance_info: Dict[str, Any]
    metadata_json: Dict[str, Any]
    source: Optional[SourceResponse] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ClaimEvidenceResponse(BaseModel):
    id: UUID
    claim_id: UUID
    evidence_id: UUID
    stance: EvidenceStance
    citation_reference: Optional[str]
    confidence_score: Optional[float]
    traceability_metadata: Dict[str, Any]
    evidence: Optional[EvidenceResponse] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class DuplicateGroupResponse(BaseModel):
    duplicate_group_id: UUID
    content_hash: str
    sources: List[SourceResponse]
