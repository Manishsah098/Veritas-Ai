from fastapi import APIRouter

from app.api.v1.endpoints import (
    agents,
    auth,
    claims,
    debates,
    evidence,
    health,
    history,
    projects,
    queries,
    users,
    verdicts,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(projects.router)
api_router.include_router(queries.router)
api_router.include_router(claims.router)
api_router.include_router(evidence.router)
api_router.include_router(debates.router)
api_router.include_router(verdicts.router)
api_router.include_router(history.router)
api_router.include_router(agents.router)
