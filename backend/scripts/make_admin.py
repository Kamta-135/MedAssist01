"""
Usage (inside the backend container or venv):
    python scripts/make_admin.py user@example.com

Promotes an existing registered user to the admin role.
"""
import sys

from database.session import SessionLocal
from models.user import User, UserRole


def make_admin(email: str) -> None:
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print(f"No user found with email: {email}")
            return
        user.role = UserRole.ADMIN
        db.commit()
        print(f"{email} is now an admin.")
    finally:
        db.close()


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python scripts/make_admin.py <email>")
        sys.exit(1)
    make_admin(sys.argv[1])
