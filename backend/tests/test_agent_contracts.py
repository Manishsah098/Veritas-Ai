import uuid

import pytest
from httpx import AsyncClient

from app.integrations.agents.adapter import get_agent_adapter
from app.integrations.agents.contracts import AgentContract
from app.integrations.agents.schemas import (
    AgentInputPayload,
    AgentOutputPayload,
    AgentRoleEnum,
)


class DummyTestAgent(AgentContract):
    @property
    def role(self) -> AgentRoleEnum:
        return AgentRoleEnum.RESEARCHER

    async def execute(self, payload: AgentInputPayload) -> AgentOutputPayload:
        return AgentOutputPayload(
            agent_role=self.role,
            claim_id=payload.claim_id or uuid.uuid4(),
            initial_position="Pending",
            reasoning_summary="Test contract verification",
            evidence_references=[],
            counterarguments=[],
            confidence_metadata={"verified_contract": True},
            suggested_next_action="none",
            execution_metadata={"test": True},
        )


@pytest.mark.asyncio
async def test_unconfigured_agents_return_503(
    client: AsyncClient, register_and_login
) -> None:
    session = await register_and_login(client, "agent@veritas.ai")
    status_res = await client.get("/api/v1/agents/status", headers=session["headers"])
    assert status_res.status_code == 200
    assert status_res.json()["configured"] is False
    assert len(status_res.json()["missing_roles"]) == 3

    exec_res = await client.post(
        "/api/v1/agents/researcher/execute",
        json={"query_id": str(uuid.uuid4()), "original_query": "Test query"},
        headers=session["headers"],
    )
    assert exec_res.status_code == 503
    assert exec_res.json()["error"]["code"] == "agent_not_configured"


@pytest.mark.asyncio
async def test_registered_agent_contract_executes(
    client: AsyncClient, register_and_login
) -> None:
    session = await register_and_login(client, "contract@veritas.ai")
    adapter = get_agent_adapter()
    adapter.register_agent(DummyTestAgent())

    exec_res = await client.post(
        "/api/v1/agents/researcher/execute",
        json={"query_id": str(uuid.uuid4()), "original_query": "Test query"},
        headers=session["headers"],
    )
    assert exec_res.status_code == 200
    assert exec_res.json()["agent_role"] == "researcher"
