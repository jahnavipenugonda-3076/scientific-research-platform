
import json

from app.database.connection import get_connection


def ensure_results_column(cursor):
    """Add results column without deleting existing workflow history."""

    cursor.execute("PRAGMA table_info(workflow_runs)")
    columns = [row["name"] for row in cursor.fetchall()]

    if "results" not in columns:
        cursor.execute(
            "ALTER TABLE workflow_runs ADD COLUMN results TEXT"
        )
        cursor.connection.commit()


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
        ensure_results_column(cursor)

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
            VALUES (?, ?, ?, ?, ?, ?, ?)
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

        connection.commit()
        return cursor.lastrowid

    finally:
        connection.close()


def get_workflow_history(user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()
        ensure_results_column(cursor)

        cursor.execute(
            """
            SELECT *
            FROM workflow_runs
            WHERE user_id = ?
            ORDER BY id DESC
            """,
            (user_id,)
        )

        records = []

        for row in cursor.fetchall():
            item = dict(row)

            try:
                item["results"] = json.loads(
                    item.get("results") or "{}"
                )
            except (json.JSONDecodeError, TypeError):
                item["results"] = {}

            records.append(item)

        return records

    finally:
        connection.close()


def get_workflow_by_id(run_id: int, user_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()
        ensure_results_column(cursor)

        cursor.execute(
            """
            SELECT *
            FROM workflow_runs
            WHERE id = ? AND user_id = ?
            """,
            (run_id, user_id)
        )

        row = cursor.fetchone()

        if row is None:
            return None

        item = dict(row)

        try:
            item["results"] = json.loads(
                item.get("results") or "{}"
            )
        except (json.JSONDecodeError, TypeError):
            item["results"] = {}

        return item

    finally:
        connection.close()
