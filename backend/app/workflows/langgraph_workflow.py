

from typing import Any
from datetime import datetime, timezone

from langgraph.graph import StateGraph, START, END

from app.workflows.research_state import ResearchState

from app.agents.planning_agent import run_planning_agent
from app.agents.literature_agent import run_literature_agent
from app.agents.analysis_agent import run_analysis_agent
from app.agents.writing_agent import run_writing_agent
from app.agents.citation_agent import run_citation_agent
from app.agents.validation_agent import run_validation_agent
from app.agents.report_agent import run_report_agent

from app.services.workflow_service import save_workflow_run


# ----------------------------------
# Agent Node
# ----------------------------------

def make_agent_node(agent_name: str, agent_function):

    def agent_node(state: ResearchState) -> dict[str, Any]:

        topic = state["topic"]
        results = dict(state.get("results", {}))
        logs = list(state.get("execution_log", []))

        max_attempts = 2

        for attempt in range(1, max_attempts + 1):

            try:

                if agent_name == "report":
                    output = agent_function(topic, results)
                else:
                    output = agent_function(topic)

                results[agent_name] = output

                logs.append({
                    "agent": agent_name,
                    "status": "completed",
                    "attempt": attempt,
                    "timestamp": datetime.now(
                        timezone.utc
                    ).isoformat()
                })

                return {
                    "results": results,
                    "execution_log": logs,
                    "current_agent": agent_name,
                    "status": "running",
                    "error": ""
                }

            except Exception as exc:

                if attempt == max_attempts:

                    logs.append({
                        "agent": agent_name,
                        "status": "failed",
                        "attempt": attempt,
                        "timestamp": datetime.now(
                            timezone.utc
                        ).isoformat(),
                        "error": str(exc)
                    })

                    return {
                        "execution_log": logs,
                        "current_agent": agent_name,
                        "status": "error",
                        "error": (
                            f"{agent_name} failed: {str(exc)}"
                        )
                    }

        return {
            "status": "error",
            "error": f"{agent_name} failed"
        }

    return agent_node


# ----------------------------------
# Conditional Routing
# ----------------------------------

def route_after_agent(state: ResearchState):

    if state.get("status") == "error":
        return "stop"

    return "continue"


# ----------------------------------
# Agent Configuration
# ----------------------------------

workflow = StateGraph(ResearchState)

agent_functions = {
    "planning": run_planning_agent,
    "literature": run_literature_agent,
    "analysis": run_analysis_agent,
    "writing": run_writing_agent,
    "citation": run_citation_agent,
    "validation": run_validation_agent,
    "report": run_report_agent
}

agent_order = list(agent_functions.keys())


# ----------------------------------
# Register Nodes
# ----------------------------------

for name, function in agent_functions.items():

    workflow.add_node(
        name,
        make_agent_node(name, function)
    )


# ----------------------------------
# Workflow Edges
# ----------------------------------

workflow.add_edge(START, "planning")

for index, name in enumerate(agent_order):

    next_agent = (
        agent_order[index + 1]
        if index + 1 < len(agent_order)
        else END
    )

    workflow.add_conditional_edges(
        name,
        route_after_agent,
        {
            "continue": next_agent,
            "stop": END
        }
    )


# ----------------------------------
# Compile Graph
# ----------------------------------

research_graph = workflow.compile()


# ----------------------------------
# Run LangGraph Workflow
# ----------------------------------

def run_langgraph_workflow(
    topic: str,
    user_id: int
):

    topic = topic.strip()

    if len(topic) < 3:
        raise ValueError(
            "Research topic must contain at least 3 characters"
        )

    if not user_id:
        raise ValueError("Valid user_id is required")

    initial_state: ResearchState = {

        "user_id": user_id,

        "topic": topic,

        "results": {},

        "execution_log": [],

        "current_agent": "",

        "status": "running",

        "error": ""
    }

    # Execute workflow
    final_state = research_graph.invoke(initial_state)

    results = final_state.get("results", {})

    error = final_state.get("error", "")

    execution_log = final_state.get(
        "execution_log", []
    )

    # Determine status
    status = (
        "failed" if error
        else "completed" if len(results) == 7
        else "incomplete"
    )

    # Save workflow history
    run_id = save_workflow_run(

        user_id=user_id,

        topic=topic,

        status=status,

        total_agents=7,

        completed_agents=len(results),

        error=error,

        results=results
    )

    return {

        "run_id": run_id,

        "status": status,

        "topic": topic,

        "total_agents": 7,

        "completed_agents": len(results),

        "current_agent": final_state.get(
            "current_agent", ""
        ),

        "error": error,

        "execution_log": execution_log,

        "results": results
    }
