
import os
import hmac
import hashlib
import secrets
import requests

from datetime import datetime, timedelta, timezone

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

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "development-only-change-this-key"
)


# -------------------------
# REQUEST MODELS
# -------------------------

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    theme: str
    notifications: bool


class ProfilePhotoRequest(BaseModel):
    photo: str = Field(max_length=2_000_000)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^[0-9]{6}$"
    )


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    reset_token: str
    new_password: str = Field(min_length=8)


# -------------------------
# HELPER FUNCTIONS
# -------------------------

def get_user_data(user):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "profile_photo": user["profile_photo"],
        "theme": user["theme"] or "Light",
        "notifications": bool(user["notifications"])
    }


def current_utc():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def is_expired(expiry):
    if isinstance(expiry, str):
        expiry = datetime.fromisoformat(
            expiry.replace("Z", "+00:00")
        )

    if expiry.tzinfo is not None:
        expiry = expiry.astimezone(
            timezone.utc
        ).replace(tzinfo=None)

    return expiry <= current_utc()


def get_otp_hash(email, value):
    message = f"{email}:{value}".encode()

    return hmac.new(
        SECRET_KEY.encode(),
        message,
        hashlib.sha256
    ).hexdigest()


# -------------------------
# RESEND EMAIL SERVICE
# -------------------------

def send_otp_email(email, otp):

    api_key = os.getenv("RESEND_API_KEY")
    sender = os.getenv("RESEND_FROM_EMAIL")

    if not api_key or not sender:
        print("RESEND ERROR: Missing email configuration.")
        raise RuntimeError("Email configuration missing.")

    try:
        response = requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "from": sender,
                "to": [email],
                "subject": "Scientific Research Platform - Password Reset",
                "text": f"""
Hello,

Your password reset OTP is: {otp}

This OTP is valid for 5 minutes.

Do not share this OTP with anyone.

If you did not request this password reset,
please ignore this email.

Scientific Research Platform
"""
            },
            timeout=20
        )

    except requests.exceptions.Timeout:
        print("RESEND ERROR: Request timed out.")
        raise RuntimeError("Email service timeout.")

    except requests.exceptions.RequestException as error:
        print(
            "RESEND ERROR: Network request failed:",
            type(error).__name__
        )
        raise RuntimeError("Email service connection failed.")

    if response.status_code not in (200, 201):

        error_name = "Unknown"
        error_code = "Unknown"

        try:
            error_data = response.json()
            error_name = str(error_data.get("name", "Unknown"))
            error_code = str(error_data.get("statusCode", "Unknown"))
        except (ValueError, AttributeError):
            pass

        print(
            "RESEND ERROR:",
            "HTTP", response.status_code,
            "Type:", error_name,
            "Code:", error_code
        )

        raise RuntimeError("Resend rejected the email request.")

    try:
        result = response.json()
        email_id = result.get("id", "Not provided")
        print("RESEND SUCCESS: Email accepted. ID:", email_id)
    except (ValueError, AttributeError):
        print("RESEND SUCCESS: HTTP", response.status_code)

    return True


# -------------------------
# REGISTER
# -------------------------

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
            "SELECT id FROM users WHERE email = %s",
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
            VALUES (%s, %s, %s)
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


# -------------------------
# LOGIN
# -------------------------

@router.post("/login")
def login(request: LoginRequest):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (str(request.email).lower(),)
        )

        user = cursor.fetchone()

        if not user or not verify_password(
            request.password,
            user["password"]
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
            "user": get_user_data(user)
        }

    finally:
        connection.close()


# -------------------------
# FORGOT PASSWORD - SEND OTP
# -------------------------

@router.post("/forgot-password")
def forgot_password(request: ForgotPasswordRequest):

    email = str(request.email).lower()

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM users WHERE email = %s",
            (email,)
        )

        user = cursor.fetchone()

        if not user:
            return {
                "status": "success",
                "message": "If the account exists, an OTP will be sent."
            }

        otp = f"{secrets.randbelow(1000000):06d}"

        otp_hash = get_otp_hash(email, otp)

        expiry = current_utc() + timedelta(minutes=5)

        cursor.execute(
            "DELETE FROM password_reset_otps WHERE email = %s",
            (email,)
        )

        cursor.execute(
            """
            INSERT INTO password_reset_otps
            (email, otp_hash, expires_at, attempts, verified)
            VALUES (%s, %s, %s, 0, 0)
            """,
            (email, otp_hash, expiry)
        )

        connection.commit()

        try:
            send_otp_email(email, otp)

        except Exception as error:

            print(
                "FORGOT PASSWORD EMAIL FAILURE:",
                type(error).__name__
            )

            cursor.execute(
                "DELETE FROM password_reset_otps WHERE email = %s",
                (email,)
            )

            connection.commit()

            raise HTTPException(
                status_code=503,
                detail="Unable to send OTP email. Please try again later."
            )

        return {
            "status": "success",
            "message": "If the account exists, an OTP will be sent."
        }

    finally:
        connection.close()


# -------------------------
# VERIFY OTP
# -------------------------

@router.post("/verify-otp")
def verify_otp(request: VerifyOTPRequest):

    email = str(request.email).lower()

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT * FROM password_reset_otps
            WHERE email = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (email,)
        )

        record = cursor.fetchone()

        if not record:
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired OTP"
            )

        if record["verified"]:
            raise HTTPException(
                status_code=400,
                detail="OTP already used"
            )

        if is_expired(record["expires_at"]):
            raise HTTPException(
                status_code=400,
                detail="OTP expired. Request a new OTP."
            )

        if record["attempts"] >= 5:
            raise HTTPException(
                status_code=429,
                detail="Too many incorrect attempts. Request a new OTP."
            )

        submitted_hash = get_otp_hash(
            email,
            request.otp
        )

        if not hmac.compare_digest(
            submitted_hash,
            record["otp_hash"]
        ):

            cursor.execute(
                """
                UPDATE password_reset_otps
                SET attempts = attempts + 1
                WHERE id = %s
                """,
                (record["id"],)
            )

            connection.commit()

            raise HTTPException(
                status_code=400,
                detail="Incorrect OTP"
            )

        reset_token = secrets.token_urlsafe(32)

        cursor.execute(
            """
            UPDATE password_reset_otps
            SET otp_hash = %s,
                verified = 1,
                expires_at = %s
            WHERE id = %s
            """,
            (
                get_otp_hash(email, reset_token),
                current_utc() + timedelta(minutes=10),
                record["id"]
            )
        )

        connection.commit()

        return {
            "status": "success",
            "message": "OTP verified successfully",
            "reset_token": reset_token
        }

    finally:
        connection.close()


# -------------------------
# RESET PASSWORD
# -------------------------

@router.post("/reset-password")
def reset_password(request: ResetPasswordRequest):

    email = str(request.email).lower()

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT * FROM password_reset_otps
            WHERE email = %s
              AND verified = 1
            ORDER BY id DESC
            LIMIT 1
            """,
            (email,)
        )

        record = cursor.fetchone()

        if not record:
            raise HTTPException(
                status_code=400,
                detail="Please verify your OTP first."
            )

        if is_expired(record["expires_at"]):
            raise HTTPException(
                status_code=400,
                detail="Reset session expired. Request a new OTP."
            )

        submitted_hash = get_otp_hash(
            email,
            request.reset_token
        )

        if not hmac.compare_digest(
            submitted_hash,
            record["otp_hash"]
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid reset token."
            )

        cursor.execute(
            """
            UPDATE users
            SET password = %s
            WHERE email = %s
            """,
            (
                hash_password(request.new_password),
                email
            )
        )

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        cursor.execute(
            "DELETE FROM password_reset_otps WHERE email = %s",
            (email,)
        )

        connection.commit()

        return {
            "status": "success",
            "message": "Password reset successfully. Please login."
        }

    finally:
        connection.close()


# -------------------------
# GET PROFILE
# -------------------------

@router.get("/profile")
def get_profile(
    user_id: int = Depends(get_current_user_id)
):

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM users WHERE id = %s",
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        return {
            "status": "success",
            "user": get_user_data(user)
        }

    finally:
        connection.close()


# -------------------------
# UPDATE PROFILE
# -------------------------

@router.put("/profile")
def update_profile(
    request: ProfileUpdateRequest,
    user_id: int = Depends(get_current_user_id)
):

    if request.theme not in ["Light", "Dark"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid theme"
        )

    if not request.name.strip():
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty"
        )

    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            UPDATE users
            SET name = %s,
                theme = %s,
                notifications = %s
            WHERE id = %s
            """,
            (
                request.name.strip(),
                request.theme,
                int(request.notifications),
                user_id
            )
        )

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        connection.commit()

        return {
            "status": "success",
            "message": "Profile settings updated"
        }

    finally:
        connection.close()


# -------------------------
# UPDATE PROFILE PHOTO
# -------------------------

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
            SET profile_photo = %s
            WHERE id = %s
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
