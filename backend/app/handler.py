"""AWS Lambda Function URL entry point (HTTP API payload format v2)."""

from __future__ import annotations

import json
import logging
import re
from typing import Any

from app.auth import AuthenticationError, AuthorizationError, require_admin
from app.config import load_settings

logger = logging.getLogger()
logger.setLevel(logging.INFO)

_PUBLIC_GET_PATHS = {"/api/catalog", "/api/teams", "/api/counters"}
_MUTATION_PATH = re.compile(r"^/api/(characters|ships|teams|counters)(?:/[^/]+)?$")


def _response(status_code: int, payload: dict[str, Any], origin: str = "") -> dict[str, Any]:
    headers = {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "vary": "Origin",
    }
    if origin:
        headers["access-control-allow-origin"] = origin
        headers["access-control-allow-methods"] = "GET,POST,PUT,DELETE,OPTIONS"
        headers["access-control-allow-headers"] = "authorization,content-type"
        headers["access-control-max-age"] = "600"
    return {"statusCode": status_code, "headers": headers, "body": json.dumps(payload)}


def lambda_handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    """Handle a Function URL request. Persistence routes remain intentionally disabled."""
    headers = {str(k).lower(): str(v) for k, v in (event.get("headers") or {}).items()}
    request_context = event.get("requestContext") or {}
    http = request_context.get("http") or {}
    method = str(http.get("method", "GET")).upper()
    path = str(event.get("rawPath", "/"))

    try:
        settings = load_settings()
        configured_origin = settings.allowed_origin
    except RuntimeError:
        # Health/OPTIONS are useful during setup; protected routes fail closed below.
        configured_origin = ""
        settings = None

    request_origin = headers.get("origin", "")
    cors_origin = configured_origin if configured_origin and request_origin == configured_origin else ""

    if method == "OPTIONS":
        return _response(204, {}, cors_origin)
    if path == "/api/health" and method == "GET":
        return _response(200, {"status": "ok", "service": "swgoh-counters-api"}, cors_origin)
    if method == "GET" and path in _PUBLIC_GET_PATHS:
        return _response(501, {"error": "not_implemented", "message": "Persistence is not connected yet."}, cors_origin)

    if method in {"POST", "PUT", "DELETE"} and _MUTATION_PATH.fullmatch(path):
        if settings is None:
            return _response(503, {"error": "configuration_error"})
        authorization = headers.get("authorization", "")
        scheme, _, token = authorization.partition(" ")
        if scheme.lower() != "bearer" or not token:
            return _response(401, {"error": "unauthorized"}, cors_origin)
        try:
            require_admin(token, settings)
        except AuthenticationError:
            return _response(401, {"error": "unauthorized"}, cors_origin)
        except AuthorizationError:
            return _response(403, {"error": "forbidden"}, cors_origin)
        return _response(501, {"error": "not_implemented", "message": "Write operations are not enabled yet."}, cors_origin)

    if path.startswith("/api/"):
        return _response(404, {"error": "not_found"}, cors_origin)
    return _response(404, {"error": "not_found"}, cors_origin)
