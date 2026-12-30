from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel


class DebateMessageResponse(BaseModel):
    id: UUID
    debate_id: UUID
    query_id: UUID
    claim_id: Optional[UUID]
    round_number: int
    agent_role: str
    message_content: str
    position_before: Optional[str]
    position_after: Optional[str]
    evidence_references: List[str]
    execution_metadata: Dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


class DebateResponse(BaseModel):
    id: UUID
    query_id: UUID
    claim_id: Optional[UUID]
    current_round: int
    max_rounds: int
    status: str
    adaptive_metadata: Dict[str, Any]
    messages: List[DebateMessageResponse] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
