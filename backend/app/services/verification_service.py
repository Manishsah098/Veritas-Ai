import uuid
from collections import deque
from datetime import datetime
from typing import Any, Dict, List, Optional, Protocol
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError, ValidationError
from app.models.claim import Claim, ClaimDependency, ClaimStatus, DependencyType
from app.models.debate import Debate
from app.models.debate_message import DebateMessage
from app.models.evidence import (
    ClaimEvidence,
    Evidence,
    EvidenceStance,
    EvidenceVerificationStatus,
)
from app.models.source import Source
from app.repositories.audit_repository import AuditRepository
from app.repositories.claim_repository import ClaimRepository
from app.repositories.debate_repository import DebateRepository
from app.repositories.evidence_repository import EvidenceRepository
from app.utils import canonicalize_url, sanitize_text, sha256_text


class NearDuplicateDetector(Protocol):
    """Interface for future near-duplicate similarity detection (e.g., MinHash / pgvector)."""

    async def find_near_duplicate(
        self, content: str, content_hash: str
    ) -> Optional[tuple[UUID, float]]:
        """Return (existing_source_id, similarity_score) if a near-duplicate is found."""
        ...


class UnimplementedNearDuplicateDetector:
    """Explicit placeholder confirming semantic near-duplicate detection is not yet plugged in."""

    async def find_near_duplicate(
        self, content: str, content_hash: str
    ) -> Optional[tuple[UUID, float]]:
        return None


class VerificationService:
    """
    Infrastructure for VERITAS AI's four core mechanisms:
      A. Proof-Carrying Answers (claim-evidence provenance & traceability)
      B. Copy Check (SHA-256 hashing, canonical URLs, duplicate groups)
      C. Chain Check (claim dependency DAG, cycle prevention, re-evaluation flags)
      D. Adaptive Debate (uncertainty/sufficiency metadata & round history)
    """

    def __init__(
        self,
        db: AsyncSession,
        near_dup_detector: Optional[NearDuplicateDetector] = None,
    ) -> None:
        self.db = db
        self.claims = ClaimRepository(db)
        self.evidence = EvidenceRepository(db)
        self.debates = DebateRepository(db)
        self.audit = AuditRepository(db)
        self.near_dup_detector = near_dup_detector or UnimplementedNearDuplicateDetector()

    # -------------------------------------------------------------------------
    # B. COPY CHECK
    # -------------------------------------------------------------------------
    async def register_source(
        self,
        url: str,
        raw_content: str,
        title: Optional[str] = None,
        publication_date: Optional[datetime] = None,
        reliability_metadata: Optional[Dict[str, Any]] = None,
        provenance_metadata: Optional[Dict[str, Any]] = None,
    ) -> Source:
        canonical_url, domain = canonicalize_url(url)
        existing_by_url = await self.evidence.get_source_by_canonical_url(canonical_url)
        if existing_by_url is not None:
            return existing_by_url

        content_hash = sha256_text(raw_content)
        exact_matches = list(await self.evidence.list_sources_by_content_hash(content_hash))

        duplicate_group_id: Optional[UUID] = None
        if exact_matches:
            group_id = exact_matches[0].duplicate_group_id or uuid.uuid4()
            for match in exact_matches:
                if match.duplicate_group_id is None:
                    match.duplicate_group_id = group_id
            duplicate_group_id = group_id

        near_dup = await self.near_dup_detector.find_near_duplicate(raw_content, content_hash)
        near_dup_id, similarity_score = near_dup if near_dup else (None, None)

        source = Source(
            url=url.strip(),
            canonical_url=canonical_url,
            title=sanitize_text(title) if title else None,
            domain=domain,
            publication_date=publication_date,
            content_hash=content_hash,
            duplicate_group_id=duplicate_group_id,
            near_duplicate_of_id=near_dup_id,
            similarity_score=similarity_score,
            reliability_metadata=reliability_metadata or {},
            provenance_metadata=provenance_metadata or {},
        )
        return await self.evidence.create_source(source)

    # -------------------------------------------------------------------------
    # A. PROOF-CARRYING ANSWERS
    # -------------------------------------------------------------------------
    async def attach_evidence_to_claim(
        self,
        claim_id: UUID,
        source_url: str,
        extracted_passage: str,
        stance: EvidenceStance = EvidenceStance.NEUTRAL,
        source_title: Optional[str] = None,
        evidence_type: str = "primary_source",
        verification_status: EvidenceVerificationStatus = EvidenceVerificationStatus.UNVERIFIED,
        citation_reference: Optional[str] = None,
        confidence_score: Optional[float] = None,
        provenance_info: Optional[Dict[str, Any]] = None,
        actor_id: Optional[UUID] = None,
    ) -> ClaimEvidence:
        claim = await self.claims.get_by_id(claim_id)
        if claim is None:
            raise NotFoundError("Claim", claim_id)

        source = await self.register_source(
            url=source_url,
            raw_content=extracted_passage,
            title=source_title,
            provenance_metadata=provenance_info,
        )
        ev = Evidence(
            source_id=source.id,
            extracted_passage=sanitize_text(extracted_passage),
            passage_hash=sha256_text(extracted_passage),
            evidence_type=evidence_type,
            verification_status=verification_status,
            provenance_info=provenance_info or {},
        )
        created_ev = await self.evidence.create_evidence(ev)

        link = ClaimEvidence(
            claim_id=claim.id,
            evidence_id=created_ev.id,
            stance=stance,
            citation_reference=citation_reference,
            confidence_score=confidence_score,
            traceability_metadata={
                "source_canonical_url": source.canonical_url,
                "source_content_hash": source.content_hash,
                "duplicate_group_id": str(source.duplicate_group_id)
                if source.duplicate_group_id
                else None,
            },
        )
        created_link = await self.evidence.link_claim_evidence(link)

        if stance == EvidenceStance.CONTRADICTING:
            claim.contradiction_count += 1
            await self.db.flush()

        await self.audit.record(
            action="evidence.attached",
            resource_type="claim_evidence",
            user_id=actor_id,
            resource_id=str(created_link.id),
            details={"claim_id": str(claim.id), "stance": stance.value},
        )
        return created_link

    # -------------------------------------------------------------------------
    # C. CHAIN CHECK (Claim Dependency DAG & Cycle Prevention)
    # -------------------------------------------------------------------------
    async def add_claim_dependency(
        self,
        parent_claim_id: UUID,
        child_claim_id: UUID,
        dependency_type: DependencyType = DependencyType.FOUNDATIONAL,
        dependency_strength: float = 1.0,
        metadata_json: Optional[Dict[str, Any]] = None,
    ) -> ClaimDependency:
        if parent_claim_id == child_claim_id:
            raise ValidationError("A claim cannot depend on itself")

        parent = await self.claims.get_by_id(parent_claim_id)
        child = await self.claims.get_by_id(child_claim_id)
        if parent is None:
            raise NotFoundError("Parent claim", parent_claim_id)
        if child is None:
            raise NotFoundError("Child claim", child_claim_id)

        existing = await self.claims.get_dependency_pair(parent_claim_id, child_claim_id)
        if existing is not None:
            raise ConflictError("This claim dependency already exists")

        # Cycle check: if parent is reachable from child, adding parent -> child creates a cycle
        if await self._is_reachable(start_claim_id=child_claim_id, target_claim_id=parent_claim_id):
            raise ValidationError(
                "Adding this dependency would create a cycle in the claim dependency graph"
            )

        dep = ClaimDependency(
            parent_claim_id=parent_claim_id,
            child_claim_id=child_claim_id,
            dependency_type=dependency_type,
            dependency_strength=dependency_strength,
            metadata_json=metadata_json or {},
        )
        return await self.claims.create_dependency(dep)

    async def get_downstream_claim_ids(self, parent_claim_id: UUID) -> List[UUID]:
        """BFS traversal returning all downstream dependent claim IDs."""
        visited: List[UUID] = []
        seen = {parent_claim_id}
        queue: deque[UUID] = deque([parent_claim_id])

        while queue:
            current = queue.popleft()
            deps = await self.claims.list_downstream_dependencies(current)
            for dep in deps:
                if dep.child_claim_id not in seen:
                    seen.add(dep.child_claim_id)
                    visited.append(dep.child_claim_id)
                    queue.append(dep.child_claim_id)
        return visited

    async def update_claim_status(
        self,
        claim_id: UUID,
        new_status: ClaimStatus,
        uncertainty_score: Optional[float] = None,
        evidence_sufficiency: Optional[float] = None,
        investigation_status: Optional[str] = None,
        actor_id: Optional[UUID] = None,
    ) -> Claim:
        claim = await self.claims.get_by_id(claim_id)
        if claim is None:
            raise NotFoundError("Claim", claim_id)

        previous_status = claim.status
        claim.status = new_status
        if uncertainty_score is not None:
            claim.uncertainty_score = uncertainty_score
        if evidence_sufficiency is not None:
            claim.evidence_sufficiency = evidence_sufficiency
        if investigation_status is not None:
            claim.investigation_status = investigation_status

        if previous_status != new_status:
            downstream_ids = await self.get_downstream_claim_ids(claim.id)
            for ds_id in downstream_ids:
                ds_claim = await self.claims.get_by_id(ds_id)
                if ds_claim is not None:
                    ds_claim.re_evaluation_required = True

        await self.db.flush()
        await self.db.refresh(claim)

        await self.audit.record(
            action="claim.status_updated",
            resource_type="claim",
            user_id=actor_id,
            resource_id=str(claim.id),
            details={"from": previous_status.value, "to": new_status.value},
        )
        return claim

    async def _is_reachable(self, start_claim_id: UUID, target_claim_id: UUID) -> bool:
        seen = {start_claim_id}
        queue: deque[UUID] = deque([start_claim_id])
        while queue:
            current = queue.popleft()
            deps = await self.claims.list_downstream_dependencies(current)
            for dep in deps:
                if dep.child_claim_id == target_claim_id:
                    return True
                if dep.child_claim_id not in seen:
                    seen.add(dep.child_claim_id)
                    queue.append(dep.child_claim_id)
        return False

    # -------------------------------------------------------------------------
    # D. ADAPTIVE DEBATE INFRASTRUCTURE
    # -------------------------------------------------------------------------
    async def record_debate_message(
        self,
        debate_id: UUID,
        agent_role: str,
        message_content: str,
        round_number: int = 1,
        claim_id: Optional[UUID] = None,
        position_before: Optional[str] = None,
        position_after: Optional[str] = None,
        evidence_references: Optional[List[str]] = None,
        execution_metadata: Optional[Dict[str, Any]] = None,
    ) -> DebateMessage:
        debate: Optional[Debate] = await self.debates.get_by_id(debate_id)
        if debate is None:
            raise NotFoundError("Debate", debate_id)

        msg = DebateMessage(
            debate_id=debate.id,
            query_id=debate.query_id,
            claim_id=claim_id,
            round_number=round_number,
            agent_role=agent_role,
            message_content=sanitize_text(message_content),
            position_before=position_before,
            position_after=position_after,
            evidence_references=evidence_references or [],
            execution_metadata=execution_metadata or {},
        )
        if round_number > debate.current_round:
            debate.current_round = round_number
        return await self.debates.add_message(msg)
