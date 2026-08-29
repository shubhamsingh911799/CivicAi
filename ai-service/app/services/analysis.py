from typing import Optional, List
from app.schemas.inference import (
    AnalysisResult,
    LocationMetadata,
    ImageMetadata,
    CandidateComplaint
)
from app.services.classification import classify_issue
from app.services.priority import calculate_priority
from app.services.duplicate_detection import check_duplicate

def analyze_complaint(
    description: str,
    category_hint: Optional[str] = None,
    location: Optional[LocationMetadata] = None,
    image: Optional[ImageMetadata] = None,
    candidates: Optional[List[CandidateComplaint]] = None
) -> AnalysisResult:
    """
    Unified complaint analysis combining Classification, Priority Scoring, and Duplicate Detection.
    """
    # 1. Classification
    classification_res = classify_issue(
        description=description,
        category_hint=category_hint,
        image=image
    )

    # 2. Priority Engine
    priority_res = calculate_priority(
        category=classification_res.category,
        description=description,
        confidence=classification_res.confidence
    )

    # 3. Duplicate Detection
    duplicate_res = check_duplicate(
        description=description,
        category=classification_res.category,
        location=location,
        candidates=candidates
    )

    return AnalysisResult(
        classification=classification_res,
        priority=priority_res,
        duplicateCheck=duplicate_res
    )
