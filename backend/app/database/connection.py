
import os
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
DATABASE_PATH = Path(
    os.getenv("DATABASE_PATH", str(DATA_DIR / "research.db"))
)


def get_connection():
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row

    return connection


def initialize_database():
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

        # Safely add new account settings to existing users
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

        # Preserve existing workflow history and add results if missing
        cursor.execute("PRAGMA table_info(workflow_runs)")
        workflow_columns = [
            row["name"] for row in cursor.fetchall()
        ]

        if "results" not in workflow_columns:
            cursor.execute(
                "ALTER TABLE workflow_runs ADD COLUMN results TEXT"
            )

        connection.commit()

    finally:
        connection.close()
