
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


def get_research_id(run_id: int, user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT COUNT(*) AS research_number
            FROM workflow_runs
            WHERE user_id = %s
              AND id <= %s
            """,
            (user_id, run_id)
        )

        row = cursor.fetchone()
        return row["research_number"]

    finally:
        connection.close()


def get_workflow_history(user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT
                current_run.*,
                (
                    SELECT COUNT(*)
                    FROM workflow_runs AS previous_run
                    WHERE previous_run.user_id = current_run.user_id
                      AND previous_run.id <= current_run.id
                ) AS research_id
            FROM workflow_runs AS current_run
            WHERE current_run.user_id = %s
            ORDER BY current_run.id DESC
            """,
            (user_id,)
        )

        records = cursor.fetchall()
        history = []

        for row in records:
            item = dict(row)

            item["database_id"] = item["id"]
            item["research_id"] = int(item["research_id"])

            try:
                item["results"] = json.loads(
                    item.get("results") or "{}"
                )
            except (json.JSONDecodeError, TypeError):
                item["results"] = {}

            history.append(item)

        return history

    finally:
        connection.close()


def get_workflow_by_id(run_id: int, user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT
                current_run.*,
                (
                    SELECT COUNT(*)
                    FROM workflow_runs AS previous_run
                    WHERE previous_run.user_id = current_run.user_id
                      AND previous_run.id <= current_run.id
                ) AS research_id
            FROM workflow_runs AS current_run
            WHERE current_run.id = %s
              AND current_run.user_id = %s
            """,
            (run_id, user_id)
        )

        row = cursor.fetchone()

        if row is None:
            return None

        item = dict(row)

        item["database_id"] = item["id"]
        item["research_id"] = int(item["research_id"])

        try:
            item["results"] = json.loads(
                item.get("results") or "{}"
            )
        except (json.JSONDecodeError, TypeError):
            item["results"] = {}

        return item

    finally:
        connection.close()
