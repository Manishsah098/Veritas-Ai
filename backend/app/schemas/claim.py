from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.claim import ClaimStatus, DependencyType


class ClaimResponse(BaseModel):
    id: UUID
    query_id: UUID
    claim_text: str
    status: ClaimStatus
    uncertainty_score: Optional[float]
    evidence_sufficiency: Optional[float]
    contradiction_count: int
    investigation_status: str
    re_evaluation_required: bool
    execution_history: List[Dict[str, Any]]
    metadata_json: Dict[str, Any]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ClaimDependencyCreate(BaseModel):
    parent_claim_id: UUID
    child_claim_id: UUID
    dependency_type: DependencyType = DependencyType.FOUNDATIONAL
    dependency_strength: float = Field(1.0, ge=0.0, le=1.0)
    metadata_json: Dict[str, Any] = Field(default_factory=dict)


class ClaimDependencyResponse(BaseModel):
    id: UUID
    parent_claim_id: UUID
    child_claim_id: UUID
    dependency_type: DependencyType
    dependency_strength: float
    metadata_json: Dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


class ClaimGraphResponse(BaseModel):
    query_id: UUID
    claims: List[ClaimResponse]
    dependencies: List[ClaimDependencyResponse]
