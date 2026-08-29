import os
import uvicorn
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from app.api.health import router as health_router
from app.api.inference import router as inference_router

load_dotenv()

app = FastAPI(
    title="CivicAI — AI Microservice",
    description="Python FastAPI deterministic inference & analysis microservice for CivicAI platform.",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Validation Error Handler
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=400,
        content={
            "success": False,
            "error": {
                "message": "Invalid request payload format or missing required fields.",
                "details": exc.errors()
            }
        }
    )

# Register routers
app.include_router(health_router)
app.include_router(inference_router)

@app.get("/")
def root():
    return {
        "service": "CivicAI AI Microservice",
        "health": "/health",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    print(f"[CivicAI AI Service] Starting FastAPI server on {host}:{port}")
    uvicorn.run("main:app", host=host, port=port, reload=True)
