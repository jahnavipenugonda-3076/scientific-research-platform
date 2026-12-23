from app.core.config import settings
from app.agents.planning_agent import run_planning_agent
from app.agents.literature_agent import run_literature_agent
from app.agents.analysis_agent import run_analysis_agent
from app.agents.writing_agent import run_writing_agent
from app.agents.citation_agent import run_citation_agent
from app.agents.validation_agent import run_validation_agent
from app.agents.report_agent import run_report_agent

from app.services.llm_service import generate_ai_response


def run_research_workflow(topic: str):

    topic = topic.strip()

    if not topic:
        raise ValueError("Research topic cannot be empty")

    results = {}

    agents = {
        "planning": (
            run_planning_agent,
            "Create research objectives, questions and methodology."
        ),
        "literature": (
            run_literature_agent,
            "Create a literature search strategy. Do not invent papers."
        ),
        "analysis": (
            run_analysis_agent,
            "Recommend suitable data analysis methods."
        ),
        "writing": (
            run_writing_agent,
            "Create a scientific paper outline."
        ),
        "citation": (
            run_citation_agent,
            "Explain how to organize and verify references."
        ),
        "validation": (
            run_validation_agent,
            "Identify quality checks, limitations and evidence gaps."
        )
    }

    for name, (agent_function, instructions) in agents.items():

        results[name] = agent_function(topic)

        results[name]["ai_response"] = generate_ai_response(
            agent_name=name,
            topic=topic,
            instructions=instructions
        )

    # Seventh agent: Report generation
    results["report"] = run_report_agent(topic, results)

    results["report"]["ai_response"] = generate_ai_response(
        agent_name="Report Generation Agent",
        topic=topic,
        instructions="Create an integrated preliminary research plan."
    )

    return {
        "status": "success",
        "topic": topic,
        "total_agents": 7,
        "ai_model": settings.GROQ_MODEL,
        "results": results
    }
