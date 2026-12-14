"""
Admin authentication dependency for FastAPI.

Verify the JWT issued by the gateway on all /api/v1/admin/* routes.
The gateway and RAG service share JWT_SECRET so either service can validate
tokens issued by the other.

Usage:
    @router.get("/admin/stats")
    async def admin_stats(_: dict = Depends(require_admin_token)):
        ...
"""
from __future__ import annotations

import logging

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings

logger = logging.getLogger(__name__)

_bearer = HTTPBearer(auto_error=False)


def require_admin_token(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> dict:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Authentication required.")

    token = credentials.credentials
    secret = settings.JWT_SECRET

    if not secret:
        logger.error("JWT_SECRET is not configured — admin endpoints are unprotected")
        raise HTTPException(status_code=503, detail="Authentication not configured.")

    try:
        payload = jwt.decode(token, secret, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired.")
    except jwt.InvalidTokenError as exc:
        logger.debug("JWT validation failed: %s", exc)
        raise HTTPException(status_code=401, detail="Invalid token.")

    if payload.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required.")

    return payload
