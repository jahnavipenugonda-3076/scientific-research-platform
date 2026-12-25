
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr, Field

from app.database.connection import get_connection

from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user_id
)

router = APIRouter()


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ProfilePhotoRequest(BaseModel):
    photo: str = Field(max_length=2_000_000)


@router.post("/register")
def register(request: RegisterRequest):

    if len(request.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters"
        )

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM users WHERE email = ?",
            (str(request.email).lower(),)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="Email already registered"
            )

        cursor.execute(
            """
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
            """,
            (
                request.name.strip(),
                str(request.email).lower(),
                hash_password(request.password)
            )
        )

        connection.commit()

        return {
            "status": "success",
            "message": "Registration successful"
        }

    finally:
        connection.close()


@router.post("/login")
def login(request: LoginRequest):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM users WHERE email = ?",
            (str(request.email).lower(),)
        )

        user = cursor.fetchone()

        if not user or not verify_password(
            request.password, user["password"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        token = create_access_token({
            "sub": str(user["id"]),
            "email": user["email"]
        })

        return {
            "status": "success",
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "profile_photo": user["profile_photo"]
            }
        }

    finally:
        connection.close()


@router.put("/profile-photo")
def update_profile_photo(
    request: ProfilePhotoRequest,
    user_id: int = Depends(get_current_user_id)
):
    photo = request.photo.strip()

    allowed_prefixes = (
        "data:image/jpeg;base64,",
        "data:image/png;base64,",
        "data:image/webp;base64,"
    )

    if photo and not photo.startswith(allowed_prefixes):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid JPEG, PNG, or WebP image."
        )

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            UPDATE users
            SET profile_photo = ?
            WHERE id = ?
            """,
            (photo or None, user_id)
        )

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        connection.commit()

        return {
            "status": "success",
            "message": "Profile photo updated successfully"
        }

    finally:
        connection.close()
