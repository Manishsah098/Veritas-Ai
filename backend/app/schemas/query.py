from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.query import QueryStatus
from app.schemas.claim import ClaimResponse
from app.schemas.verdict import VerdictResponse


class QueryCreate(BaseModel):
    project_id: UUID
    query_text: str = Field(..., min_length=5, max_length=5000)
    metadata_json: Dict[str, Any] = Field(default_factory=dict)


class QueryResponse(BaseModel):
    id: UUID
    project_id: UUID
    user_id: UUID
    query_text: str
    status: QueryStatus
    metadata_json: Dict[str, Any]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class QueryStatusResponse(BaseModel):
    query_id: UUID
    status: QueryStatus
    agent_integration_connected: bool
    claims_count: int
    debates_count: int
    has_verdict: bool
    message: str


class QueryResultsResponse(BaseModel):
    query: QueryResponse
    claims: List[ClaimResponse]
    verdict: Optional[VerdictResponse] = None
    agent_integration_connected: bool
