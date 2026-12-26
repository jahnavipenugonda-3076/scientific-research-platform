
import os
import sqlite3
from pathlib import Path

import psycopg
from psycopg.rows import dict_row


DATABASE_URL = os.getenv("DATABASE_URL")

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
SQLITE_PATH = DATA_DIR / "research.db"


def get_connection():
    if DATABASE_URL:
        return psycopg.connect(
            DATABASE_URL,
            row_factory=dict_row
        )

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(SQLITE_PATH)
    connection.row_factory = sqlite3.Row

    return connection


def initialize_database():
    if DATABASE_URL:
        initialize_postgres()
    else:
        initialize_sqlite()


def initialize_postgres():
    connection = get_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id BIGSERIAL PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    password TEXT NOT NULL,
                    profile_photo TEXT,
                    theme TEXT DEFAULT 'Light',
                    notifications INTEGER DEFAULT 1,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)

            cursor.execute("""
                ALTER TABLE users
                ADD COLUMN IF NOT EXISTS profile_photo TEXT
            """)

            cursor.execute("""
                ALTER TABLE users
                ADD COLUMN IF NOT EXISTS theme TEXT DEFAULT 'Light'
            """)

            cursor.execute("""
                ALTER TABLE users
                ADD COLUMN IF NOT EXISTS notifications INTEGER DEFAULT 1
            """)

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS research (
                    id BIGSERIAL PRIMARY KEY,
                    user_id BIGINT NOT NULL REFERENCES users(id),
                    topic TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'submitted',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS workflow_runs (
                    id BIGSERIAL PRIMARY KEY,
                    user_id BIGINT NOT NULL REFERENCES users(id),
                    topic TEXT NOT NULL,
                    status TEXT NOT NULL,
                    total_agents INTEGER DEFAULT 0,
                    completed_agents INTEGER DEFAULT 0,
                    error TEXT,
                    results TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)

            cursor.execute("""
                ALTER TABLE workflow_runs
                ADD COLUMN IF NOT EXISTS results TEXT
            """)

            # Password reset OTP table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS password_reset_otps (
                    id BIGSERIAL PRIMARY KEY,
                    email TEXT NOT NULL,
                    otp_hash TEXT NOT NULL,
                    expires_at TIMESTAMP NOT NULL,
                    attempts INTEGER DEFAULT 0,
                    verified INTEGER DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)

            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_password_reset_email
                ON password_reset_otps(email)
            """)

        connection.commit()

    finally:
        connection.close()


def initialize_sqlite():
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        cursor.execute("PRAGMA table_info(users)")
        columns = [row["name"] for row in cursor.fetchall()]

        if "profile_photo" not in columns:
            cursor.execute(
                "ALTER TABLE users ADD COLUMN profile_photo TEXT"
            )

        if "theme" not in columns:
            cursor.execute(
                "ALTER TABLE users ADD COLUMN theme TEXT DEFAULT 'Light'"
            )

        if "notifications" not in columns:
            cursor.execute(
                "ALTER TABLE users ADD COLUMN notifications INTEGER DEFAULT 1"
            )

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS research (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                topic TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'submitted',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS workflow_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                topic TEXT NOT NULL,
                status TEXT NOT NULL,
                total_agents INTEGER DEFAULT 0,
                completed_agents INTEGER DEFAULT 0,
                error TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
        """)

        cursor.execute("PRAGMA table_info(workflow_runs)")
        columns = [row["name"] for row in cursor.fetchall()]

        if "results" not in columns:
            cursor.execute(
                "ALTER TABLE workflow_runs ADD COLUMN results TEXT"
            )

        # Password reset OTP table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS password_reset_otps (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL,
                otp_hash TEXT NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                attempts INTEGER DEFAULT 0,
                verified INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_password_reset_email
            ON password_reset_otps(email)
        """)

        connection.commit()

    finally:
        connection.close()
