import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_project_and_query_crud_with_ownership(
    client: AsyncClient, register_and_login
) -> None:
    alice = await register_and_login(client, "owner@veritas.ai")
    bob = await register_and_login(client, "other@veritas.ai")

    proj_res = await client.post(
        "/api/v1/projects",
        json={"name": "Climate Policy Verification", "description": "Fact-check claims"},
        headers=alice["headers"],
    )
    assert proj_res.status_code == 201
    project_id = proj_res.json()["id"]

    # Bob cannot access Alice's project
    forbidden = await client.get(f"/api/v1/projects/{project_id}", headers=bob["headers"])
    assert forbidden.status_code == 403

    # Alice submits a verification query
    q_res = await client.post(
        "/api/v1/queries",
        json={
            "project_id": project_id,
            "query_text": "Did global renewable capacity double between 2015 and 2023?",
        },
        headers=alice["headers"],
    )
    assert q_res.status_code == 201
    q_data = q_res.json()
    assert q_data["status"] == "awaiting_agents"

    status_res = await client.get(
        f"/api/v1/queries/{q_data['id']}/status", headers=alice["headers"]
    )
    assert status_res.status_code == 200
    assert status_res.json()["agent_integration_connected"] is False

    history_res = await client.get("/api/v1/history", headers=alice["headers"])
    assert history_res.status_code == 200
    assert history_res.json()["total"] == 1

    audit_res = await client.get("/api/v1/history/audit", headers=alice["headers"])
    assert audit_res.status_code == 200
    assert audit_res.json()["total"] >= 3


@pytest.mark.asyncio
async def test_validation_error_format(client: AsyncClient, register_and_login) -> None:
    alice = await register_and_login(client, "val@veritas.ai")
    bad = await client.post(
        "/api/v1/projects",
        json={"name": "A"},
        headers=alice["headers"],
    )
    assert bad.status_code == 422
    assert bad.json()["error"]["code"] == "request_validation_error"
