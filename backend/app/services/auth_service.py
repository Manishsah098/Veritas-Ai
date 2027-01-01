import secrets
from datetime import datetime, timezone
from typing import Optional
from uuid import UUID

import httpx
from fastapi import status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AppException, ConflictError, UnauthorizedError
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.user import RefreshToken, User, UserRole
from app.repositories.audit_repository import AuditRepository
from app.repositories.user_repository import UserRepository
from app.schemas.auth import TokenResponse
from app.utils import sanitize_text


class AuthService:
    """Handles registration, login, JWT issuance, and refresh-token rotation."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.users = UserRepository(db)
        self.audit = AuditRepository(db)

    async def register(
        self,
        email: str,
        password: str,
        full_name: Optional[str] = None,
        first_name: Optional[str] = None,
        last_name: Optional[str] = None,
        phone_number: Optional[str] = None,
        ip_address: Optional[str] = None,
    ) -> User:
        existing = await self.users.get_by_email(email)
        if existing is not None:
            raise ConflictError("An account with this email already exists")

        clean_first = sanitize_text(first_name) if first_name else None
        clean_last = sanitize_text(last_name) if last_name else None
        combined = " ".join(p for p in (clean_first, clean_last) if p).strip()
        resolved_full_name = sanitize_text(full_name) if full_name else combined
        if not resolved_full_name:
            resolved_full_name = email.split("@")[0]

        user = User(
            email=email.lower().strip(),
            full_name=resolved_full_name,
            first_name=clean_first,
            last_name=clean_last,
            phone_number=sanitize_text(phone_number) if phone_number else None,
            password_hash=hash_password(password),
            role=UserRole.USER,
            is_active=True,
        )
        created = await self.users.create(user)
        await self.audit.record(
            action="user.registered",
            resource_type="user",
            user_id=created.id,
            resource_id=str(created.id),
            details={"email": created.email},
            ip_address=ip_address,
        )
        return created

    async def login(
        self, email: str, password: str, ip_address: Optional[str] = None
    ) -> TokenResponse:
        user = await self.users.get_by_email(email)
        if user is None or not verify_password(password, user.password_hash):
            raise UnauthorizedError("Invalid email or password")
        if not user.is_active:
            raise UnauthorizedError("Account is disabled")

        tokens = await self._issue_token_pair(user)
        await self.audit.record(
            action="user.logged_in",
            resource_type="user",
            user_id=user.id,
            resource_id=str(user.id),
            ip_address=ip_address,
        )
        return tokens

    async def google_auth(
        self, credential: str, ip_address: Optional[str] = None
    ) -> TokenResponse:
        settings = get_settings()
        if not settings.GOOGLE_CLIENT_ID:
            raise AppException(
                message="Google Sign-In is not configured on this server. Set GOOGLE_CLIENT_ID in the environment.",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                code="google_auth_not_configured",
            )

        try:
            async with httpx.AsyncClient(timeout=10.0) as http_client:
                resp = await http_client.get(
                    "https://oauth2.googleapis.com/tokeninfo",
                    params={"id_token": credential},
                )
        except httpx.HTTPError as exc:
            raise UnauthorizedError("Unable to verify Google token at this time") from exc

        if resp.status_code != 200:
            raise UnauthorizedError("Invalid Google authentication token")

        info = resp.json()
        if info.get("aud") != settings.GOOGLE_CLIENT_ID:
            raise UnauthorizedError("Google token audience mismatch")
        if info.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
            raise UnauthorizedError("Invalid Google token issuer")
        if str(info.get("email_verified")).lower() != "true":
            raise UnauthorizedError("Google account email is not verified")

        email = str(info.get("email") or "").lower().strip()
        if not email:
            raise UnauthorizedError("Google token missing email claim")

        user = await self.users.get_by_email(email)
        if user is None:
            given = sanitize_text(info["given_name"]) if info.get("given_name") else None
            family = sanitize_text(info["family_name"]) if info.get("family_name") else None
            raw_name = info.get("name") or " ".join(p for p in (given, family) if p) or email.split("@")[0]
            user = await self.users.create(
                User(
                    email=email,
                    full_name=sanitize_text(raw_name),
                    first_name=given,
                    last_name=family,
                    password_hash=hash_password(secrets.token_urlsafe(32)),
                    role=UserRole.USER,
                    is_active=True,
                )
            )
            await self.audit.record(
                action="user.registered_google",
                resource_type="user",
                user_id=user.id,
                resource_id=str(user.id),
                details={"email": user.email},
                ip_address=ip_address,
            )
        else:
            if not user.is_active:
                raise UnauthorizedError("Account is disabled")
            await self.audit.record(
                action="user.logged_in_google",
                resource_type="user",
                user_id=user.id,
                resource_id=str(user.id),
                ip_address=ip_address,
            )

        return await self._issue_token_pair(user)

    async def refresh(
        self, refresh_token: str, ip_address: Optional[str] = None
    ) -> TokenResponse:
        payload = decode_token(refresh_token, expected_type="refresh")
        jti = payload.get("jti")
        user_id = UUID(payload["sub"])
        if not jti:
            raise UnauthorizedError("Refresh token missing JTI")

        stored = await self.users.get_refresh_token_by_jti(jti)
        if stored is None:
            raise UnauthorizedError("Refresh token not recognized")

        if stored.revoked_at is not None:
            # Token reuse detected: revoke all active refresh tokens for this user
            await self.users.revoke_all_user_tokens(user_id)
            await self.audit.record(
                action="auth.refresh_token_reuse_detected",
                resource_type="refresh_token",
                user_id=user_id,
                resource_id=jti,
                ip_address=ip_address,
            )
            raise UnauthorizedError("Refresh token has already been used or revoked")

        if stored.token_hash != hash_token(refresh_token):
            raise UnauthorizedError("Refresh token mismatch")

        expires_at = stored.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at < datetime.now(timezone.utc):
            raise UnauthorizedError("Refresh token has expired")

        user = await self.users.get_by_id(user_id)
        if user is None or not user.is_active:
            raise UnauthorizedError("User account is unavailable")

        new_tokens = await self._issue_token_pair(user)
        new_payload = decode_token(new_tokens.refresh_token, expected_type="refresh")
        stored.revoked_at = datetime.now(timezone.utc)
        stored.replaced_by_jti = new_payload.get("jti")
        await self.db.flush()

        return new_tokens

    async def logout(
        self, user_id: UUID, refresh_token: Optional[str] = None, ip_address: Optional[str] = None
    ) -> None:
        if refresh_token:
            try:
                payload = decode_token(refresh_token, expected_type="refresh")
                jti = payload.get("jti")
                if jti:
                    stored = await self.users.get_refresh_token_by_jti(jti)
                    if stored and stored.user_id == user_id and stored.revoked_at is None:
                        stored.revoked_at = datetime.now(timezone.utc)
            except UnauthorizedError:
                pass
        else:
            await self.users.revoke_all_user_tokens(user_id)

        await self.audit.record(
            action="user.logged_out",
            resource_type="user",
            user_id=user_id,
            resource_id=str(user_id),
            ip_address=ip_address,
        )

    async def change_password(
        self, user: User, current_password: str, new_password: str, ip_address: Optional[str] = None
    ) -> None:
        if not verify_password(current_password, user.password_hash):
            raise UnauthorizedError("Current password is incorrect")
        user.password_hash = hash_password(new_password)
        await self.users.revoke_all_user_tokens(user.id)
        await self.audit.record(
            action="user.password_changed",
            resource_type="user",
            user_id=user.id,
            resource_id=str(user.id),
            ip_address=ip_address,
        )

    async def _issue_token_pair(self, user: User) -> TokenResponse:
        settings = get_settings()
        access_token = create_access_token(str(user.id), user.role.value)
        refresh_token, jti, expires_at = create_refresh_token(str(user.id), user.role.value)
        token_record = RefreshToken(
            user_id=user.id,
            jti=jti,
            token_hash=hash_token(refresh_token),
            expires_at=expires_at,
        )
        await self.users.save_refresh_token(token_record)
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )
