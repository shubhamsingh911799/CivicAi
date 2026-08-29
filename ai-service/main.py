import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.api.health import router as health_router

load_dotenv()

app = FastAPI(
    title="CivicAI — AI Microservice",
    description="Python FastAPI AI inference and analysis microservice for CivicAI platform.",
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

# Register routers
app.include_router(health_router)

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
