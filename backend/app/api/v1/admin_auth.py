"""Admin authentication endpoints."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin
from app.core.auth import create_access_token, revoked_tokens, verify_password
from app.core.config import Settings
from app.db.session import get_db
from app.models.admin_user import AdminUser
from app.schemas.admin import AdminLoginRequest, AdminTokenResponse, AdminUserResponse

router = APIRouter(prefix="/admin/auth", tags=["admin-auth"])


@router.post("/login", response_model=AdminTokenResponse, summary="Admin Login")
def admin_login(
    payload: AdminLoginRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> AdminTokenResponse:
    """Authenticate an active admin user and issue a signed JWT."""
    user = db.scalar(select(AdminUser).where(AdminUser.email == payload.email.lower()))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account is inactive.",
        )

    user.last_login_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)

    settings: Settings = request.app.state.settings
    token, expires_in = create_access_token(
        subject=str(user.id),
        role=user.role,
        secret_key=settings.SECRET_KEY,
    )
    return AdminTokenResponse(
        access_token=token,
        expires_in=expires_in,
        user=AdminUserResponse.model_validate(user),
    )


@router.post("/logout", status_code=status.HTTP_200_OK, summary="Admin Logout")
def admin_logout(
    request: Request,
    _: AdminUser = Depends(get_current_admin),
) -> dict[str, str]:
    """Revoke the current JWT token."""
    token_payload = getattr(request.state, "token_payload", {})
    jti = token_payload.get("jti")
    exp = int(token_payload.get("exp", 0))
    if jti and exp:
        revoked_tokens.revoke(jti, exp)
    return {"status": "logged_out"}


@router.get("/me", response_model=AdminUserResponse, summary="Current Admin Profile")
def admin_me(current_admin: AdminUser = Depends(get_current_admin)) -> AdminUserResponse:
    """Return the authenticated admin user's profile."""
    return AdminUserResponse.model_validate(current_admin)
