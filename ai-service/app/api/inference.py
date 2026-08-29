from fastapi import APIRouter, HTTPException
from app.schemas.inference import (
    ClassificationRequest,
    ClassificationResult,
    PriorityRequest,
    PriorityResult,
    DuplicateCheckRequest,
    DuplicateCheckResult,
    AnalysisRequest,
    AnalysisResult,
    ApiResponse
)
from app.services.classification import classify_issue
from app.services.priority import calculate_priority
from app.services.duplicate_detection import check_duplicate
from app.services.analysis import analyze_complaint

router = APIRouter(prefix="/api/v1", tags=["Inference"])

@router.post("/classify", response_model=ApiResponse)
def classify_endpoint(request: ClassificationRequest):
    result = classify_issue(
        description=request.description,
        category_hint=request.category_hint,
        image=request.image
    )
    return ApiResponse(success=True, data=result.model_dump())

@router.post("/priority", response_model=ApiResponse)
def priority_endpoint(request: PriorityRequest):
    result = calculate_priority(
        category=request.category,
        description=request.description,
        confidence=request.confidence
    )
    return ApiResponse(success=True, data=result.model_dump())

@router.post("/duplicate-check", response_model=ApiResponse)
def duplicate_check_endpoint(request: DuplicateCheckRequest):
    result = check_duplicate(
        description=request.description,
        category=request.category,
        location=request.location,
        candidates=request.candidates
    )
    return ApiResponse(success=True, data=result.model_dump())

@router.post("/analyze", response_model=ApiResponse)
def analyze_endpoint(request: AnalysisRequest):
    result = analyze_complaint(
        description=request.description,
        category_hint=request.category_hint,
        location=request.location,
        image=request.image,
        candidates=request.candidates
    )
    return ApiResponse(success=True, data=result.model_dump())
