
import json

from app.database.connection import get_connection


def save_workflow_run(
    user_id: int,
    topic: str,
    status: str,
    total_agents: int,
    completed_agents: int,
    error: str,
    results: dict
):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        results_json = json.dumps(results, default=str)

        cursor.execute(
            """
            INSERT INTO workflow_runs (
                user_id,
                topic,
                status,
                total_agents,
                completed_agents,
                error,
                results
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id
            """,
            (
                user_id,
                topic,
                status,
                total_agents,
                completed_agents,
                error,
                results_json
            )
        )

        run_id = cursor.fetchone()["id"]
        connection.commit()

        return run_id

    finally:
        connection.close()


def get_workflow_history(user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT *
            FROM workflow_runs
            WHERE user_id = %s
            ORDER BY id ASC
            """,
            (user_id,)
        )

        records = cursor.fetchall()
        history = []

        for index, row in enumerate(records, start=1):
            item = dict(row)

            # Keep the original database ID internally.
            item["database_id"] = item["id"]

            # Display account-wise Research ID.
            item["id"] = index
            item["research_id"] = index

            try:
                item["results"] = json.loads(
                    item.get("results") or "{}"
                )
            except (json.JSONDecodeError, TypeError):
                item["results"] = {}

            history.append(item)

        return history[::-1]

    finally:
        connection.close()


def get_workflow_by_id(run_id: int, user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        # Find the actual database record using its global ID.
        cursor.execute(
            """
            SELECT *
            FROM workflow_runs
            WHERE id = %s AND user_id = %s
            """,
            (run_id, user_id)
        )

        row = cursor.fetchone()

        if row is None:
            return None

        item = dict(row)

        # Calculate account-wise Research ID.
        cursor.execute(
            """
            SELECT COUNT(*) AS research_number
            FROM workflow_runs
            WHERE user_id = %s AND id <= %s
            """,
            (user_id, run_id)
        )

        count_row = cursor.fetchone()
        research_id = count_row["research_number"]

        item["database_id"] = item["id"]
        item["id"] = research_id
        item["research_id"] = research_id

        try:
            item["results"] = json.loads(
                item.get("results") or "{}"
            )
        except (json.JSONDecodeError, TypeError):
            item["results"] = {}

        return item

    finally:
        connection.close()
