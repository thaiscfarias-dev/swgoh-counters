"""AWS Lambda Function URL entry point (HTTP API payload format v2)."""

from __future__ import annotations

import json
import logging
import re
from typing import Any

from app.auth import AuthenticationError, AuthorizationError, require_admin
from app.config import load_settings
from app import repository

logger = logging.getLogger()
logger.setLevel(logging.INFO)

_PUBLIC_GET_PATHS = {"/api/catalog", "/api/teams", "/api/counters"}
_MUTATION_PATH = re.compile(r"^/api/(characters|ships|teams|counters)(?:/[^/]+)?$")


def _response(
    status_code: int,
    payload: dict[str, Any],
) -> dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
        },
        "body": json.dumps(payload),
    }


def lambda_handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    headers = {
        str(k).lower(): str(v)
        for k, v in (event.get("headers") or {}).items()
    }

    request_context = event.get("requestContext") or {}
    http = request_context.get("http") or {}

    method = str(http.get("method", "GET")).upper()
    path = str(event.get("rawPath", "/"))

    try:
        settings = load_settings()
        configured_origin = settings.allowed_origin
    except RuntimeError:
        configured_origin = ""
        settings = None

    request_origin = headers.get("origin", "")
    cors_origin = (
        configured_origin
        if configured_origin and request_origin == configured_origin
        else ""
    )

    if method == "OPTIONS":
        return _response(204, {})

    if path == "/api/health" and method == "GET":
        return _response(
            200,
            {"status": "ok", "service": "swgoh-counters-api"},
        )

    if method == "GET" and path in _PUBLIC_GET_PATHS:
        if settings is None:
            return _response(503, {"error": "configuration_error"})

        try:
            if path == "/api/catalog":
                return _response(
                    200,
                    {
                        "characters": repository.get_characters(),
                        "ships": repository.get_ships(),
                    },
                )

            if path == "/api/teams":
                return _response(
                    200,
                    {"teams": repository.get_teams()},
                )

            if path == "/api/counters":
                params = event.get("queryStringParameters") or {}
                defensive_team_id = params.get("defensiveTeamId")
                mode = params.get("mode")

                if mode and mode not in {"GAC", "TW"}:
                    return _response(
                        400,
                        {"error": "invalid_mode", "message": "Mode must be GAC or TW."},
                    )

                return _response(
                    200,
                    {
                        "counters": repository.get_counters(
                            defensive_team_id=defensive_team_id,
                            mode=mode,
                        )
                    },
                )

        except Exception:
            logger.exception("Public read request failed: %s", path)
            return _response(500, {"error": "internal_server_error"})

    if method in {"POST", "PUT", "DELETE"} and _MUTATION_PATH.fullmatch(path):
        if settings is None:
            return _response(503, {"error": "configuration_error"})

        authorization = headers.get("authorization", "")
        scheme, _, token = authorization.partition(" ")

        if scheme.lower() != "bearer" or not token:
            return _response(401, {"error": "unauthorized"})

        try:
            require_admin(token, settings)
        except AuthenticationError:
            return _response(401, {"error": "unauthorized"})
        except AuthorizationError:
            return _response(403, {"error": "forbidden"})

        return _response(
            501,
            {
                "error": "not_implemented",
                "message": "Write operations are not enabled yet.",
            },
        )

    return _response(404, {"error": "not_found"})
