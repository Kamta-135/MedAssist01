from fastapi import APIRouter
from api.v1.admin_routes import router as admin_router
from api.v1.auth_routes import router as auth_router
from api.v1.chat_routes import router as chat_router
from api.v1.report_routes import router as report_router
from api.v1.voice_routes import router as voice_router
from api.v1.medicine_routes import router as medicine_router
from api.v1.health_routes import router as health_router
from api.v1.image_routes import router as image_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(report_router)
api_router.include_router(chat_router)
api_router.include_router(voice_router)
api_router.include_router(admin_router)
api_router.include_router(medicine_router)
api_router.include_router(health_router)
api_router.include_router(image_router)
