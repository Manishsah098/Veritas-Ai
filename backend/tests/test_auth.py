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


@pytest.mark.asyncio
async def test_google_auth_returns_503_when_unconfigured(client: AsyncClient) -> None:
    res = await client.post(
        "/api/v1/auth/google",
        json={"credential": "dummy-google-id-token-value"},
    )
    assert res.status_code == 503
    assert res.json()["error"]["code"] == "google_auth_not_configured"


@pytest.mark.asyncio
async def test_google_auth_creates_user_and_issues_tokens(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from app.core.config import get_settings

    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-google-client-id.apps.googleusercontent.com")
    get_settings.cache_clear()

    class _MockResponse:
        status_code = 200

        @staticmethod
        def json() -> dict:
            return {
                "aud": "test-google-client-id.apps.googleusercontent.com",
                "iss": "https://accounts.google.com",
                "email": "google.user@veritas.ai",
                "email_verified": "true",
                "given_name": "Grace",
                "family_name": "Hopper",
                "name": "Grace Hopper",
            }

    class _MockAsyncClient:
        def __init__(self, *args, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args) -> None:
            pass

        async def get(self, *args, **kwargs):
            return _MockResponse()

    import app.services.auth_service as auth_service_mod

    monkeypatch.setattr(auth_service_mod.httpx, "AsyncClient", _MockAsyncClient)
    try:
        res = await client.post(
            "/api/v1/auth/google",
            json={"credential": "valid-mock-google-id-token"},
        )
        assert res.status_code == 200, res.text
        tokens = res.json()
        assert "access_token" in tokens and "refresh_token" in tokens

        me = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {tokens['access_token']}"},
        )
        assert me.status_code == 200
        assert me.json()["email"] == "google.user@veritas.ai"
        assert me.json()["first_name"] == "Grace"
        assert me.json()["last_name"] == "Hopper"
    finally:
        get_settings.cache_clear()
