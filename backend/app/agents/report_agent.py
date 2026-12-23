
def run_report_agent(topic: str, agent_results: dict):
    completed_agents = [
        name for name, result in agent_results.items()
        if result.get("status") == "completed"
    ]

    return {
        "agent": "Report Generation Agent",
        "status": "completed",
        "title": f"Scientific Research Plan: {topic}",
        "topic": topic,
        "completed_agents": completed_agents,
        "agent_count": len(completed_agents),
        "sections": [
            "Research Planning",
            "Literature Review Strategy",
            "Data Analysis Plan",
            "Scientific Writing Structure",
            "Citation Management",
            "Research Validation"
        ],
        "message": (
            "Research planning report generated. "
            "This is a preliminary plan, not a completed "
            "scientific research paper."
        )
    }
