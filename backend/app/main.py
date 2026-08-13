from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database import engine, Base, SessionLocal
from app.models import User, Resume, ParsedProfile, JobDescription, AnalysisResult  # noqa: F401
from app.routers import auth, resumes, jobs, analysis, recruiter, admin, reports
from app.utils.seed_data import seed_demo_data

Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="ResumeIQ — AI Resume Analyzer & Job-Fit Scorer API",
    description="Production API for AI-based Resume Parsing, Skill Extraction, TF-IDF Job-Fit Scoring, ATS Check & Bulk Recruiter Screening.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Flatten pydantic/FastAPI validation errors (e.g. the numeric-only email
    check) into a single human-readable string so the frontend can display
    it directly instead of an object/array.
    """
    messages = []
    for err in exc.errors():
        msg = err.get("msg", "Invalid input")
        # Pydantic v2 prefixes custom ValueError messages with "Value error, "
        msg = msg.replace("Value error, ", "")
        messages.append(msg)
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "; ".join(messages) if messages else "Invalid input."},
    )


app.include_router(auth.router)
app.include_router(resumes.router)
app.include_router(jobs.router)
app.include_router(analysis.router)
app.include_router(recruiter.router)
app.include_router(admin.router)
app.include_router(reports.router)


@app.get("/", tags=["Health Check"])
def root():
    return {
        "status": "online",
        "app": "ResumeIQ — AI Resume Analyzer & Job-Fit Scorer",
        "docs_url": "/docs",
    }
