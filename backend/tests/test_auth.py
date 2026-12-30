import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_login_and_me(client: AsyncClient, register_and_login) -> None:
    session = await register_and_login(client, "alice@veritas.ai")
    me = await client.get("/api/v1/auth/me", headers=session["headers"])
    assert me.status_code == 200
    assert me.json()["email"] == "alice@veritas.ai"


@pytest.mark.asyncio
async def test_duplicate_registration_returns_409(client: AsyncClient, register_and_login) -> None:
    await register_and_login(client, "dup@veritas.ai")
    res = await client.post(
        "/api/v1/auth/register",
        json={"email": "dup@veritas.ai", "full_name": "Dup", "password": "StrongPass123!"},
    )
    assert res.status_code == 409
    assert res.json()["error"]["code"] == "conflict"


@pytest.mark.asyncio
async def test_refresh_token_rotation_and_reuse_detection(
    client: AsyncClient, register_and_login
) -> None:
    session = await register_and_login(client, "rotate@veritas.ai")
    old_refresh = session["tokens"]["refresh_token"]

    refreshed = await client.post("/api/v1/auth/refresh", json={"refresh_token": old_refresh})
    assert refreshed.status_code == 200
    new_refresh = refreshed.json()["refresh_token"]
    assert new_refresh != old_refresh

    # Reusing the rotated refresh token must fail
    reuse = await client.post("/api/v1/auth/refresh", json={"refresh_token": old_refresh})
    assert reuse.status_code == 401


@pytest.mark.asyncio
async def test_logout_and_unauthorized_access(client: AsyncClient, register_and_login) -> None:
    unauth = await client.get("/api/v1/auth/me")
    assert unauth.status_code == 401

    session = await register_and_login(client, "logout@veritas.ai")
    out = await client.post(
        "/api/v1/auth/logout",
        json={"refresh_token": session["tokens"]["refresh_token"]},
        headers=session["headers"],
    )
    assert out.status_code == 200

    refresh_after = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": session["tokens"]["refresh_token"]},
    )
    assert refresh_after.status_code == 401
