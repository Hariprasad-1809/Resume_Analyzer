from fastapi import APIRouter
from app.api.v1.endpoints import resume, ai_analysis

router = APIRouter()
router.include_router(resume.router, prefix="/resume", tags=["Resume"])
router.include_router(ai_analysis.router, prefix="/ai", tags=["AI Analysis"])
