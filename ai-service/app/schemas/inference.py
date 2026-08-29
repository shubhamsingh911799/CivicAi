from pydantic import BaseModel, Field
from typing import Optional, List, Any

class ImageMetadata(BaseModel):
    filename: Optional[str] = None
    content_type: Optional[str] = None
    url: Optional[str] = None

class LocationMetadata(BaseModel):
    latitude: Optional[float] = 0.0
    longitude: Optional[float] = 0.0
    address: Optional[str] = None

class ClassificationRequest(BaseModel):
    description: str = Field(..., min_length=1, description="Text description of the civic issue")
    category_hint: Optional[str] = Field(None, description="Optional user-provided category hint")
    image: Optional[ImageMetadata] = None

class ClassificationResult(BaseModel):
    category: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    method: str = "deterministic_rule"

class PriorityRequest(BaseModel):
    category: str = Field(..., description="Issue category (e.g. Pothole)")
    description: str = Field(..., min_length=1)
    confidence: Optional[float] = Field(None, ge=0.0, le=1.0)

class PriorityResult(BaseModel):
    priority: str = Field(..., description="Priority level: low, medium, or high")
    reason: str

class CandidateComplaint(BaseModel):
    id: str
    category: Optional[str] = None
    description: str
    location: Optional[LocationMetadata] = None

class DuplicateCheckRequest(BaseModel):
    description: str = Field(..., min_length=1)
    category: Optional[str] = None
    location: Optional[LocationMetadata] = None
    candidates: Optional[List[CandidateComplaint]] = []

class DuplicateCheckResult(BaseModel):
    isDuplicate: bool
    confidence: float = Field(..., ge=0.0, le=1.0)
    matchedComplaintId: Optional[str] = None

class AnalysisRequest(BaseModel):
    description: str = Field(..., min_length=1)
    category_hint: Optional[str] = None
    location: Optional[LocationMetadata] = None
    image: Optional[ImageMetadata] = None
    candidates: Optional[List[CandidateComplaint]] = []

class AnalysisResult(BaseModel):
    classification: ClassificationResult
    priority: PriorityResult
    duplicateCheck: DuplicateCheckResult

class ApiResponse(BaseModel):
    success: bool = True
    data: Any
    error: Optional[dict] = None
