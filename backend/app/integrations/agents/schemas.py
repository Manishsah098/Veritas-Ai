import enum
from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.claim import ClaimStatus
from app.models.evidence import EvidenceStance, EvidenceVerificationStatus


class AgentRoleEnum(str, enum.Enum):
    RESEARCHER = "researcher"
    ADVERSARIAL_CHALLENGER = "adversarial_challenger"
    EVIDENCE_VERIFICATION = "evidence_verification"


class AgentEvidenceContext(BaseModel):
    evidence_id: UUID
    source_url: str
    source_title: Optional[str] = None
    extracted_passage: str
    stance: EvidenceStance
    verification_status: EvidenceVerificationStatus


class AgentDebateHistoryItem(BaseModel):
    round_number: int
    agent_role: str
    message_content: str
    position_before: Optional[str] = None
    position_after: Optional[str] = None
    timestamp: datetime


class AgentInputPayload(BaseModel):
    """Standardized input delivered to any external VERITAS AI agent."""

    query_id: UUID
    original_query: str
    claim_id: Optional[UUID] = None
    claim_text: Optional[str] = None
    existing_evidence: List[AgentEvidenceContext] = Field(default_factory=list)
    relevant_context: Dict[str, Any] = Field(default_factory=dict)
    debate_history: List[AgentDebateHistoryItem] = Field(default_factory=list)


class AgentEvidenceReference(BaseModel):
    source_url: str
    source_title: Optional[str] = None
    extracted_passage: str
    stance: EvidenceStance = EvidenceStance.NEUTRAL
    citation_reference: Optional[str] = None
    confidence_score: Optional[float] = Field(None, ge=0.0, le=1.0)


class AgentOutputPayload(BaseModel):
    """Standardized output expected from any external VERITAS AI agent."""

    agent_role: AgentRoleEnum
    claim_id: UUID
    initial_position: str
    reasoning_summary: str
    evidence_references: List[AgentEvidenceReference] = Field(default_factory=list)
    counterarguments: List[str] = Field(default_factory=list)
    confidence_metadata: Dict[str, Any] = Field(default_factory=dict)
    suggested_next_action: str
    execution_metadata: Dict[str, Any] = Field(default_factory=dict)


class AgentClaimStatusUpdate(BaseModel):
    claim_id: UUID
    status: ClaimStatus
    uncertainty_score: Optional[float] = Field(None, ge=0.0, le=1.0)
    evidence_sufficiency: Optional[float] = Field(None, ge=0.0, le=1.0)
    investigation_status: Optional[str] = None


class AgentConnectionState(str, enum.Enum):
    CONNECTED = "connected"
    NOT_CONNECTED = "not_connected"
    ERROR = "error"


class AgentRoleStatus(BaseModel):
    role: AgentRoleEnum
    label: str
    status: AgentConnectionState
    detail: str


class AgentHealthStatus(BaseModel):
    configured: bool
    registered_roles: List[AgentRoleEnum]
    missing_roles: List[AgentRoleEnum]
    agents: List[AgentRoleStatus] = Field(default_factory=list)
    message: str
