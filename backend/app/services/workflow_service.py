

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


def save_workflow_run(
    topic: str,
    status: str,
    total_agents: int,
    completed_agents: int,
    error: str = "",
    results: dict = None
):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        ensure_results_column(cursor)

        cursor.execute(
            """
            INSERT INTO workflow_runs
            (
                topic,
                status,
                total_agents,
                completed_agents,
                error,
                results
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                topic,
                status,
                total_agents,
                completed_agents,
                error,
                json.dumps(results or {}, ensure_ascii=False)
            )
        )

        connection.commit()

        return cursor.lastrowid

    finally:
        connection.close()


def get_workflow_history():
    connection = get_connection()

    try:
        cursor = connection.cursor()

        ensure_results_column(cursor)

        cursor.execute("""
            SELECT *
            FROM workflow_runs
            ORDER BY id DESC
        """)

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
def get_workflow_by_id(run_id: int):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        ensure_results_column(cursor)

        cursor.execute(
            """
            SELECT *
            FROM workflow_runs
            WHERE id = ?
            """,
            (run_id,)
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