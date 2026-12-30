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
        json={
            "name": "Climate Policy Verification",
            "description": "Fact-check claims",
            "category": "Scientific Research",
            "tags": ["climate", "energy"],
        },
        headers=alice["headers"],
    )
    assert proj_res.status_code == 201
    project_data = proj_res.json()
    project_id = project_data["id"]
    assert project_data["category"] == "Scientific Research"
    assert project_data["tags"] == ["climate", "energy"]

    # Bob cannot access Alice's project
    forbidden = await client.get(f"/api/v1/projects/{project_id}", headers=bob["headers"])
    assert forbidden.status_code == 403

    # Alice submits a verification query with full configuration & duplicate source URLs
    q_res = await client.post(
        "/api/v1/queries",
        json={
            "project_id": project_id,
            "query_text": "Did global renewable capacity double between 2015 and 2023?",
            "verification_category": "Scientific Research",
            "priority": "High",
            "research_depth": "Comprehensive",
            "preferred_evidence_type": "Academic",
            "background_context": "Focus on IEA and IRENA annual reports.",
            "source_urls": [
                "https://www.iea.org/reports/renewables-2023?utm_source=test",
                "https://iea.org/reports/renewables-2023/",
            ],
            "idempotency_key": "idem-test-key-001",
        },
        headers=alice["headers"],
    )
    assert q_res.status_code == 201
    q_data = q_res.json()
    assert q_data["status"] == "awaiting_agents"
    assert q_data["verification_category"] == "Scientific Research"
    assert q_data["verification_config"]["priority"] == "High"
    assert q_data["verification_config"]["research_depth"] == "Comprehensive"
    assert len(q_data["supplied_sources"]) == 1
    assert q_data["supplied_sources"][0]["retrieved"] is False

    # Repeating with the same idempotency_key returns the exact same query
    q_dup = await client.post(
        "/api/v1/queries",
        json={
            "project_id": project_id,
            "query_text": "Did global renewable capacity double between 2015 and 2023?",
            "idempotency_key": "idem-test-key-001",
        },
        headers=alice["headers"],
    )
    assert q_dup.status_code == 201
    assert q_dup.json()["id"] == q_data["id"]

    # Standalone query without project_id is also supported
    q_no_proj = await client.post(
        "/api/v1/queries",
        json={
            "query_text": "Standalone verification query without a parent project.",
            "verification_category": "Fact Checking",
        },
        headers=alice["headers"],
    )
    assert q_no_proj.status_code == 201
    assert q_no_proj.json()["project_id"] is None

    status_res = await client.get(
        f"/api/v1/queries/{q_data['id']}/status", headers=alice["headers"]
    )
    assert status_res.status_code == 200
    assert status_res.json()["agent_integration_connected"] is False

    agents_res = await client.get("/api/v1/agents/status", headers=alice["headers"])
    assert agents_res.status_code == 200
    assert len(agents_res.json()["agents"]) == 3

    history_res = await client.get("/api/v1/history", headers=alice["headers"])
    assert history_res.status_code == 200
    assert history_res.json()["total"] == 2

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

    bad_url = await client.post(
        "/api/v1/queries",
        json={
            "query_text": "Valid length query text for URL validation test.",
            "source_urls": ["not-a-valid-url"],
        },
        headers=alice["headers"],
    )
    assert bad_url.status_code == 422
