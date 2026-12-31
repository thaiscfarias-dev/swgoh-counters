"""Cognito access-token verification and administrator authorization."""

from __future__ import annotations

from functools import lru_cache
from typing import Any

import jwt
from jwt import PyJWKClient

from app.config import Settings


class AuthenticationError(Exception):
    """Raised when a bearer token is missing or invalid."""


class AuthorizationError(Exception):
    """Raised when a valid user is not an administrator."""


@lru_cache(maxsize=8)
def _jwks_client(jwks_url: str) -> PyJWKClient:
    # Reuse the JWKS client across warm Lambda invocations.
    return PyJWKClient(jwks_url, cache_keys=True)


def verify_access_token(token: str, settings: Settings) -> dict[str, Any]:
    """Verify signature and Cognito claims; ID tokens are deliberately rejected."""
    try:
        signing_key = _jwks_client(settings.cognito_jwks_url).get_signing_key_from_jwt(token)
        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            issuer=settings.cognito_issuer,
            options={
                "require": ["exp", "iat", "iss", "token_use", "client_id"],
                "verify_aud": False,
            },
        )
    except Exception as exc:
        raise AuthenticationError("Invalid or expired access token") from exc

    if claims.get("token_use") != "access":
        raise AuthenticationError("An access token is required")
    if claims.get("client_id") != settings.cognito_app_client_id:
        raise AuthenticationError("Token was issued to a different app client")
    return claims


def require_admin(token: str, settings: Settings) -> dict[str, Any]:
    claims = verify_access_token(token, settings)
    groups = claims.get("cognito:groups", [])
    if not isinstance(groups, list) or "Admins" not in groups:
        raise AuthorizationError("Administrator permission required")
    return claims
