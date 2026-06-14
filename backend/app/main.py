from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.candidates import router as candidates_router
from app.api.browser_tasks import router as browser_tasks_router
from app.api.analytics import router as analytics_router
from app.api.companies import router as companies_router
from app.api.evidence import router as evidence_router
from app.api.feedback import router as feedback_router
from app.api.health import router as health_router
from app.api.llm import router as llm_router
from app.api.scoring import router as scoring_router
from app.api.talent_pool import router as talent_pool_router
from app.core.config import settings
from app.core.database import SessionLocal, init_db
from app.core.errors import AppError
from app.core.logging import configure_logging
from app.core.seed import seed_demo_data


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    init_db()
    with SessionLocal() as db:
        seed_demo_data(db)
    yield


def create_app() -> FastAPI:
    configure_logging()
    app = FastAPI(
        title="TalentNet API",
        version="0.1.0",
        description="Backend API for the TalentNet MVP demo.",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(AppError)
    async def app_error_handler(_: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": {
                    "code": exc.code,
                    "message": exc.message,
                    "details": exc.details,
                }
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Request validation failed.",
                    "details": exc.errors(),
                }
            },
        )

    app.include_router(health_router, prefix="/api")
    app.include_router(browser_tasks_router, prefix="/api")
    app.include_router(analytics_router, prefix="/api")
    app.include_router(companies_router, prefix="/api")
    app.include_router(candidates_router, prefix="/api")
    app.include_router(evidence_router, prefix="/api")
    app.include_router(scoring_router, prefix="/api")
    app.include_router(talent_pool_router, prefix="/api")
    app.include_router(feedback_router, prefix="/api")
    app.include_router(llm_router, prefix="/api")

    return app


app = create_app()
