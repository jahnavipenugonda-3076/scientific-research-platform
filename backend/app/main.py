
from app.api.data_routes import router as data_router
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.core.config import settings
from app.database.connection import initialize_database

from app.api.langgraph_routes import router as langgraph_router
from app.api.auth_routes import router as auth_router
@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Agentic AI Powered Scientific "
        "Research Collaboration Platform"
    ),
    lifespan=lifespan
    app.include_router(langgraph_router)
)


app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5175",
    "https://scientific-research-platform.onrender.com",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    router,
    prefix="/api",
    tags=["Platform"]
)

app.include_router(
    data_router,
    prefix="/api/data",
    tags=["Scientific Data Processing"]
)
app.include_router(
    langgraph_router,
    prefix="/api/langgraph",
    tags=["LangGraph Workflow"]
)
app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["Authentication"]
)
@app.get("/")
def home():

    return {
        "project": settings.APP_NAME,
        "status": "running",
        "message": "Welcome to Scientific Research Platform"
    }
