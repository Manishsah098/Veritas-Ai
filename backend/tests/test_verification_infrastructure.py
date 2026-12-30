import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ValidationError
from app.models.claim import Claim, ClaimStatus, DependencyType
from app.models.debate import Debate
from app.models.evidence import EvidenceStance
from app.models.project import Project
from app.models.query import Query
from app.models.user import User
from app.services.verification_service import VerificationService


@pytest.mark.asyncio
async def test_proof_carrying_copy_check_and_chain_check(db_session: AsyncSession) -> None:
    user = User(email="ver@veritas.ai", full_name="Verifier", password_hash="hash")
    db_session.add(user)
    await db_session.flush()

    project = Project(owner_id=user.id, name="Test Project")
    db_session.add(project)
    await db_session.flush()

    query = Query(project_id=project.id, user_id=user.id, query_text="Verify dependency chain")
    db_session.add(query)
    await db_session.flush()

    c1 = Claim(query_id=query.id, claim_text="Foundational claim A")
    c2 = Claim(query_id=query.id, claim_text="Dependent claim B")
    c3 = Claim(query_id=query.id, claim_text="Downstream claim C")
    db_session.add_all([c1, c2, c3])
    await db_session.flush()

    service = VerificationService(db_session)

    # Copy Check: two different URLs with identical normalized passage share a duplicate_group_id
    link1 = await service.attach_evidence_to_claim(
        claim_id=c1.id,
        source_url="https://www.example.com/report/?utm_source=twitter",
        extracted_passage="Global solar capacity grew rapidly in 2023.",
        stance=EvidenceStance.SUPPORTING,
        source_title="Primary Report",
    )
    link2 = await service.attach_evidence_to_claim(
        claim_id=c2.id,
        source_url="https://mirror.example.org/repost",
        extracted_passage="Global   solar capacity grew rapidly in 2023.",
        stance=EvidenceStance.CONTRADICTING,
        source_title="Mirror Report",
    )
    assert link1.evidence.source.canonical_url == "https://example.com/report"
    assert link1.evidence.source.content_hash == link2.evidence.source.content_hash
    assert link2.evidence.source.duplicate_group_id is not None
    assert link1.evidence.source.duplicate_group_id == link2.evidence.source.duplicate_group_id
    assert c2.contradiction_count == 1

    # Chain Check: c1 -> c2 -> c3, and c3 -> c1 must raise cycle error
    await service.add_claim_dependency(c1.id, c2.id, DependencyType.FOUNDATIONAL)
    await service.add_claim_dependency(c2.id, c3.id, DependencyType.CAUSAL)
    with pytest.raises(ValidationError):
        await service.add_claim_dependency(c3.id, c1.id, DependencyType.CAUSAL)

    # Updating c1 status must flag c2 and c3 for re-evaluation
    await service.update_claim_status(c1.id, ClaimStatus.CONTRADICTED)
    await db_session.refresh(c2)
    await db_session.refresh(c3)
    assert c2.re_evaluation_required is True
    assert c3.re_evaluation_required is True

    # Adaptive Debate: record debate message
    debate = Debate(query_id=query.id, claim_id=c1.id)
    db_session.add(debate)
    await db_session.flush()
    msg = await service.record_debate_message(
        debate_id=debate.id,
        agent_role="adversarial_challenger",
        message_content="Contradicting evidence challenges foundational claim A.",
        round_number=1,
        claim_id=c1.id,
        position_before="Pending",
        position_after="Contradicted",
    )
    assert msg.round_number == 1
    assert debate.current_round == 1
