from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    HealthResponse,
    ResearchRequest,
    ResearchResponse,
    ResearchRecord
)

from app.core.config import settings

from app.services.research_service import (
    save_research,
    get_all_research
)

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health_check():

    return HealthResponse(
        status="success",
        message="Scientific Research Platform Backend is running!",
        version=settings.APP_VERSION
    )


@router.post("/research", response_model=ResearchResponse)
def start_research(request: ResearchRequest):

    topic = request.topic.strip()

    if not topic:
        raise HTTPException(
            status_code=400,
            detail="Research topic cannot be empty"
        )

    saved_record = save_research(topic)

    return ResearchResponse(
        id=saved_record["id"],
        status=saved_record["status"],
        topic=saved_record["topic"],
        message="Research topic saved successfully!"
    )


@router.get("/research", response_model=list[ResearchRecord])
def list_research():

    return get_all_research()

from app.workflows.research_workflow import run_research_workflow

@router.post("/agents/run")
def run_all_agents(request: ResearchRequest):

    topic = request.topic.strip()

    if not topic:
        raise HTTPException(
            status_code=400,
            detail="Research topic cannot be empty"
        )

    try:
        return run_research_workflow(topic)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
