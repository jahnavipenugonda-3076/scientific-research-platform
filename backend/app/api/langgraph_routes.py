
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


# Router initialization
router = APIRouter(
    prefix="/langgraph",
    tags=["LangGraph Research"]
)


class LangGraphRequest(BaseModel):
    topic: str = Field(
        min_length=3,
        max_length=500
    )
    user_id: int = Field(gt=0)


@router.post("/run")
def run_langgraph_research(request: LangGraphRequest):

    try:
        topic = request.topic.strip()

        if len(topic) < 3:
            raise HTTPException(
                status_code=400,
                detail="Research topic must contain at least 3 characters"
            )

        result = run_langgraph_workflow(
            topic=topic,
            user_id=request.user_id
        )

        save_research(topic)

        return {
            "status": "success",
            "message": "LangGraph workflow executed successfully",
            "data": result
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"LangGraph workflow failed: {str(exc)}"
        )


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
