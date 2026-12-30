# VERITAS AI — Agent Integration Guide

This module defines the strict boundary between the **VERITAS AI Platform** and the three independently developed AI agents:

1. **Researcher Agent** (`AgentRoleEnum.RESEARCHER`)
2. **Adversarial Challenger Agent** (`AgentRoleEnum.ADVERSARIAL_CHALLENGER`)
3. **Evidence Verification Agent** (`AgentRoleEnum.EVIDENCE_VERIFICATION`)

No LLM logic, agent orchestration, or simulated intelligence exists in the core platform.

---

## 1. Where to Register an Agent

Implement `AgentContract` from `app.integrations.agents.contracts` and register your instance at application startup (or in your integration bootstrap module) via `get_agent_adapter()`:

```python
from app.integrations.agents.adapter import get_agent_adapter
from app.integrations.agents.contracts import AgentContract
from app.integrations.agents.schemas import AgentInputPayload, AgentOutputPayload, AgentRoleEnum

class MyResearcherAgent(AgentContract):
    @property
    def role(self) -> AgentRoleEnum:
        return AgentRoleEnum.RESEARCHER

    async def execute(self, payload: AgentInputPayload) -> AgentOutputPayload:
        # Call your external LLM / retrieval pipeline here
        ...

# Register during startup without modifying core business logic:
get_agent_adapter().register_agent(MyResearcherAgent())
```

---

## 2. Expected Input Schema (`AgentInputPayload`)

Every agent receives a validated `AgentInputPayload`:
- `query_id` (`UUID`): ID of the verification query.
- `original_query` (`str`): Raw user query text.
- `claim_id` (`Optional[UUID]`): Target claim ID (when operating at claim granularity).
- `claim_text` (`Optional[str]`): Text of the individual claim.
- `existing_evidence` (`List[AgentEvidenceContext]`): Previously attached evidence passages & stances.
- `relevant_context` (`Dict[str, Any]`): Project/query metadata and dependency graph context.
- `debate_history` (`List[AgentDebateHistoryItem]`): Prior debate rounds and position revisions.

---

## 3. Expected Output Schema (`AgentOutputPayload`)

Every agent must return a validated `AgentOutputPayload`:
- `agent_role` (`AgentRoleEnum`)
- `claim_id` (`UUID`)
- `initial_position` (`str`)
- `reasoning_summary` (`str`)
- `evidence_references` (`List[AgentEvidenceReference]`)
- `counterarguments` (`List[str]`)
- `confidence_metadata` (`Dict[str, Any]`)
- `suggested_next_action` (`str`)
- `execution_metadata` (`Dict[str, Any]`)

---

## 4. Submitting Evidence, Debate Messages & Updating Claim Status

Use `VerificationService` (`app.services.verification_service`) inside a database session:

- **Submit Evidence (Proof-Carrying Answers + Copy Check)**:
  ```python
  await verification_service.attach_evidence_to_claim(
      claim_id=claim_id,
      source_url="https://example.org/paper",
      extracted_passage="...",
      stance=EvidenceStance.SUPPORTING,
      source_title="Paper Title",
      citation_reference="Section 3.2",
      confidence_score=0.92,
  )
  ```
- **Publish Debate Message**:
  ```python
  await verification_service.record_debate_message(
      debate_id=debate_id,
      agent_role=AgentRoleEnum.ADVERSARIAL_CHALLENGER.value,
      message_content="...",
      round_number=1,
      claim_id=claim_id,
      position_before="Supported",
      position_after="Partially Supported",
      evidence_references=[str(evidence_id)],
  )
  ```
- **Update Claim Status (Chain Check auto-flags downstream claims)**:
  ```python
  await verification_service.update_claim_status(
      claim_id=claim_id,
      new_status=ClaimStatus.CONTRADICTED,
      uncertainty_score=0.18,
      evidence_sufficiency=0.85,
  )
  ```

---

## 5. Handling Execution Errors

- When an agent is **not registered**, `AgentRegistryAdapter.execute_agent()` raises `AgentNotConfiguredError`, which the centralized exception handler maps to **HTTP `503 Service Unavailable`** with `"code": "agent_not_configured"`.
- If an external agent fails during execution, raise a descriptive exception or return structured `execution_metadata` with error details; never fabricate fallback verdicts or evidence.
