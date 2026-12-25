
from app.database.connection import get_connection


def save_research(topic: str, user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO research (topic, user_id)
            VALUES (%s, %s)
            RETURNING id
            """,
            (topic, user_id)
        )

        research_id = cursor.fetchone()["id"]
        connection.commit()

        return get_research_by_id(research_id, user_id)

    finally:
        connection.close()


def get_research_by_id(research_id: int, user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT * FROM research
            WHERE id = %s AND user_id = %s
            """,
            (research_id, user_id)
        )

        result = cursor.fetchone()

        return dict(result) if result else None

    finally:
        connection.close()


def get_all_research(user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT * FROM research
            WHERE user_id = %s
            ORDER BY id DESC
            """,
            (user_id,)
        )

        return [dict(row) for row in cursor.fetchall()]

    finally:
        connection.close()
