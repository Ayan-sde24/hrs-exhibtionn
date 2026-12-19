"""Secure CLI utility to create or update an administrator account.

Usage:
  python create_admin.py
  or via environment variables:
  ADMIN_EMAIL=admin@school.org ADMIN_NAME="Admin" ADMIN_PASSWORD="..." python create_admin.py
"""
import getpass
import os
import sys

from app.database import Base, SessionLocal, engine
from app.models import AdminUser
from app.security import hash_password


def main() -> None:
    Base.metadata.create_all(bind=engine)

    email = os.environ.get("ADMIN_EMAIL", "").strip().lower()
    full_name = os.environ.get("ADMIN_NAME", "").strip()
    password = os.environ.get("ADMIN_PASSWORD", "")

    if not email:
        email = input("Admin Email: ").strip().lower()
    if not email or "@" not in email:
        print("Error: A valid email address is required.", file=sys.stderr)
        sys.exit(1)

    if not full_name:
        full_name = input("Full Name [Exhibition Administrator]: ").strip() or "Exhibition Administrator"

    if not password:
        password = getpass.getpass("Admin Password (min 8 characters): ")
        confirm = getpass.getpass("Confirm Password: ")
        if password != confirm:
            print("Error: Passwords do not match.", file=sys.stderr)
            sys.exit(1)

    if len(password) < 8:
        print("Error: Password must be at least 8 characters long.", file=sys.stderr)
        sys.exit(1)

    db = SessionLocal()
    try:
        existing = db.query(AdminUser).filter(AdminUser.email == email).first()
        if existing:
            existing.full_name = full_name
            existing.password_hash = hash_password(password)
            existing.is_active = True
            print(f"Updated existing admin account: {email}")
        else:
            db.add(
                AdminUser(
                    full_name=full_name,
                    email=email,
                    password_hash=hash_password(password),
                    role="admin",
                    is_active=True,
                )
            )
            print(f"Created new admin account: {email}")
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    main()
