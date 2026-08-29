from fastapi import APIRouter
from datetime import datetime

router = APIRouter()

@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "ai-service",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "modules": {
            "classification": "mock_ready",
            "priority": "mock_ready",
            "duplicate_detection": "mock_ready"
        }
    }
