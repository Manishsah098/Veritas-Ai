import enum
from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import AnyHttpUrl, BaseModel, Field, field_validator

from app.models.query import QueryStatus
from app.schemas.claim import ClaimResponse
from app.schemas.verdict import VerdictResponse


class VerificationCategory(str, enum.Enum):
    FACT_CHECKING = "Fact Checking"
    SCIENTIFIC_RESEARCH = "Scientific Research"
    NEWS_VERIFICATION = "News Verification"
    TECHNOLOGY_VERIFICATION = "Technology Verification"
    FINANCIAL_CLAIMS = "Financial Claims"
    MEDICAL_RESEARCH = "Medical Research"
    ACADEMIC_RESEARCH = "Academic Research"
    LEGAL_INFORMATION = "Legal Information"
    GENERAL_KNOWLEDGE = "General Knowledge"
    OTHER = "Other"


class VerificationPriority(str, enum.Enum):
    LOW = "Low"
    NORMAL = "Normal"
    HIGH = "High"


class ResearchDepth(str, enum.Enum):
    STANDARD = "Standard"
    DETAILED = "Detailed"
    COMPREHENSIVE = "Comprehensive"


class PreferredEvidenceType(str, enum.Enum):
    ACADEMIC = "Academic"
    GOVERNMENT = "Government"
    PRIMARY_SOURCES = "Primary Sources"
    REPUTABLE_PUBLICATIONS = "Reputable Publications"
    ALL_SOURCES = "All Sources"


class VerificationConfigSchema(BaseModel):
    priority: VerificationPriority = VerificationPriority.NORMAL
    research_depth: ResearchDepth = ResearchDepth.STANDARD
    preferred_evidence_type: PreferredEvidenceType = PreferredEvidenceType.ALL_SOURCES
    background_context: Optional[str] = Field(None, max_length=3000)


class SuppliedSourceItem(BaseModel):
    url: str
    canonical_url: str
    domain: Optional[str] = None
    retrieved: bool = False
    verification_status: str = "pending_agent_retrieval"


class QueryCreate(BaseModel):
    project_id: Optional[UUID] = None
    query_text: str = Field(..., min_length=10, max_length=5000)
    verification_category: VerificationCategory = VerificationCategory.GENERAL_KNOWLEDGE
    priority: VerificationPriority = VerificationPriority.NORMAL
    research_depth: ResearchDepth = ResearchDepth.STANDARD
    preferred_evidence_type: PreferredEvidenceType = PreferredEvidenceType.ALL_SOURCES
    background_context: Optional[str] = Field(None, max_length=3000)
    source_urls: List[AnyHttpUrl] = Field(default_factory=list, max_length=20)
    idempotency_key: Optional[str] = Field(None, min_length=8, max_length=128)
    metadata_json: Dict[str, Any] = Field(default_factory=dict)

    @field_validator("query_text")
    @classmethod
    def validate_trimmed_query(cls, v: str) -> str:
        trimmed = v.strip()
        if len(trimmed) < 10:
            raise ValueError("Query must contain at least 10 non-whitespace characters")
        return trimmed


class QueryResponse(BaseModel):
    id: UUID
    project_id: Optional[UUID]
    user_id: UUID
    query_text: str
    verification_category: str
    verification_config: Dict[str, Any]
    supplied_sources: List[Dict[str, Any]]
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
