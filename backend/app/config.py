"""Environment-backed configuration for the Lambda API."""

from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    aws_region: str
    cognito_region: str
    cognito_user_pool_id: str
    cognito_app_client_id: str
    allowed_origin: str
    dynamodb_table: str

    @property
    def cognito_issuer(self) -> str:
        return (
            f"https://cognito-idp.{self.cognito_region}.amazonaws.com/"
            f"{self.cognito_user_pool_id}"
        )

    @property
    def cognito_jwks_url(self) -> str:
        return f"{self.cognito_issuer}/.well-known/jwks.json"


def load_settings() -> Settings:
    """Load required settings; fail closed when Cognito is not configured."""
    required = {
        "COGNITO_REGION": os.getenv("COGNITO_REGION"),
        "COGNITO_USER_POOL_ID": os.getenv("COGNITO_USER_POOL_ID"),
        "COGNITO_APP_CLIENT_ID": os.getenv("COGNITO_APP_CLIENT_ID"),
    }
    missing = [name for name, value in required.items() if not value]
    if missing:
        raise RuntimeError(f"Missing required environment variables: {', '.join(missing)}")

    return Settings(
        aws_region=os.getenv("AWS_REGION", "us-east-1"),
        cognito_region=required["COGNITO_REGION"] or "",
        cognito_user_pool_id=required["COGNITO_USER_POOL_ID"] or "",
        cognito_app_client_id=required["COGNITO_APP_CLIENT_ID"] or "",
        allowed_origin=os.getenv("ALLOWED_ORIGIN", ""),
        dynamodb_table=os.getenv("DYNAMODB_TABLE", "swgoh-counters"),
    )
