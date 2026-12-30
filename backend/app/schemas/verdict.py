from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel

from app.models.verdict import OverallVerdict


class VerdictResponse(BaseModel):
    id: UUID
    query_id: UUID
    overall_verdict: OverallVerdict
    explanation: str
    unresolved_claims: List[Dict[str, Any]]
    claim_verdicts_summary: List[Dict[str, Any]]
    provenance_summary: Dict[str, Any]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class AuditLogResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID]
    action: str
    resource_type: str
    resource_id: Optional[str]
    details: Dict[str, Any]
    ip_address: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}
