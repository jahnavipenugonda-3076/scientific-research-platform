

from typing import TypedDict, Any


class ResearchState(TypedDict, total=False):

    topic: str

    results: dict[str, Any]

    execution_log: list[dict[str, Any]]

    current_agent: str

    status: str

    error: str
