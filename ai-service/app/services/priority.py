from typing import Optional
from app.schemas.inference import PriorityResult

def calculate_priority(
    category: str,
    description: str,
    confidence: Optional[float] = None
) -> PriorityResult:
    """
    Deterministic rule-based priority engine.
    Returns low, medium, or high priority based on severity indicators & category risk.
    """
    desc_lower = description.lower()

    # Urgency keyword indicators
    high_urgency_keywords = ["dangerous", "severe", "accident", "critical", "major", "hazard", "deep", "emergency", "risk", "busy road"]
    low_urgency_keywords = ["minor", "small", "cosmetic", "non-urgent", "flickering", "slight", "low risk"]

    # Rule 1: High priority conditions
    if any(kw in desc_lower for kw in high_urgency_keywords):
        return PriorityResult(
            priority="high",
            reason="Description contains critical risk or severity indicators."
        )

    if category == "Pothole" and (confidence is None or confidence >= 0.85):
        return PriorityResult(
            priority="high",
            reason="Pothole issues on transit corridors default to high priority."
        )

    if category == "Waterlogging" and ("sewer" in desc_lower or "flood" in desc_lower):
        return PriorityResult(
            priority="high",
            reason="Waterlogging with drainage flood indicators presents sanitation hazards."
        )

    # Rule 2: Low priority conditions
    if any(kw in desc_lower for kw in low_urgency_keywords):
        return PriorityResult(
            priority="low",
            reason="Description indicates minor or non-urgent issue severity."
        )

    # Rule 3: Default Medium priority
    return PriorityResult(
        priority="medium",
        reason="Standard civic issue requiring standard municipal SLA action."
    )
