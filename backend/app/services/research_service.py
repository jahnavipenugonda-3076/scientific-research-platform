
from app.database.connection import get_connection


def save_research(topic: str):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO research (topic)
            VALUES (?)
            """,
            (topic,)
        )

        connection.commit()

        research_id = cursor.lastrowid

        return get_research_by_id(research_id)

    finally:
        connection.close()


def get_research_by_id(research_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM research WHERE id = ?",
            (research_id,)
        )

        result = cursor.fetchone()

        return dict(result) if result else None

    finally:
        connection.close()


def get_all_research():
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM research ORDER BY id DESC"
        )

        results = cursor.fetchall()

        return [dict(row) for row in results]

    finally:
        connection.close()
