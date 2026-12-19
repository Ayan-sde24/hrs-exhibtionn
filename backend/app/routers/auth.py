from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AdminUser
from app.schemas import AdminProfile, LoginRequest, TokenResponse
from app.security import create_access_token, get_current_admin, verify_password

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    admin = db.query(AdminUser).filter(AdminUser.email == email).first()
    if not admin or not admin.is_active or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    admin.last_login_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(admin)
    token = create_access_token(subject=admin.email, role=admin.role)
    return TokenResponse(access_token=token, admin=AdminProfile.model_validate(admin))


@router.get("/me", response_model=AdminProfile)
def get_me(current_admin: AdminUser = Depends(get_current_admin)):
    return AdminProfile.model_validate(current_admin)
