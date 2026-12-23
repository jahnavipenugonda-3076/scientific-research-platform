
def run_planning_agent(topic: str):
    topic = topic.strip()

    if not topic:
        raise ValueError("Research topic is required")

    return {
        "agent": "Research Planning Agent",
        "status": "completed",
        "topic": topic,
        "objectives": [
            f"Understand the fundamentals of {topic}",
            "Identify the main research challenges",
            "Define measurable research goals"
        ],
        "research_questions": [
            f"What are the key aspects of {topic}?",
            f"What challenges are associated with {topic}?",
            f"What future research opportunities exist in {topic}?"
        ],
        "methodology": [
            "Define research scope",
            "Review relevant literature",
            "Collect reliable data",
            "Analyze findings",
            "Prepare conclusions"
        ]
    }
