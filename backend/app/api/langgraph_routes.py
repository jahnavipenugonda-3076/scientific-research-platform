

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.workflows.langgraph_workflow import (
    run_langgraph_workflow
)

from app.services.workflow_service import (
    get_workflow_history,
    get_workflow_by_id
)

from app.services.research_service import save_research


router = APIRouter()


# ----------------------------------
# Request Schema
# ----------------------------------

class LangGraphRequest(BaseModel):

    topic: str = Field(
        min_length=3,
        max_length=500
    )

    user_id: int = Field(
        gt=0
    )


# ----------------------------------
# Run Research Workflow
# ----------------------------------

@router.post("/run")
def run_langgraph_research(request: LangGraphRequest):

    try:

        topic = request.topic.strip()

        user_id = request.user_id

        if not topic:

            raise HTTPException(
                status_code=400,
                detail="Research topic cannot be empty"
            )

        # Pass both required arguments
        result = run_langgraph_workflow(
            topic=topic,
            user_id=user_id
        )

        # Save research
        save_research(topic)

        return result

    except HTTPException:
        raise

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=f"LangGraph workflow failed: {str(exc)}"
        )


# ----------------------------------
# Workflow History
# ----------------------------------

@router.get("/history")
def workflow_history():

    try:

        return {
            "status": "success",
            "history": get_workflow_history()
        }

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve workflow history: {str(exc)}"
        )


# ----------------------------------
# Workflow Details
# ----------------------------------

@router.get("/history/{run_id}")
def workflow_details(run_id: int):

    try:

        record = get_workflow_by_id(run_id)

        if record is None:

            raise HTTPException(
                status_code=404,
                detail="Workflow run not found"
            )

        return {
            "status": "success",
            "workflow": record
        }

    except HTTPException:
        raise

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve workflow details: {str(exc)}"
        )
