from typing import Optional
from app.schemas.inference import ClassificationResult, ImageMetadata

VALID_CATEGORIES = ["Pothole", "Garbage", "Waterlogging", "Streetlight", "Other"]

def classify_issue(
    description: str,
    category_hint: Optional[str] = None,
    image: Optional[ImageMetadata] = None
) -> ClassificationResult:
    """
    Deterministic rule-based classification algorithm.
    Note: Current inference uses deterministic rule-based evaluation and is not a trained ML model.
    """
    desc_lower = description.lower()

    # Rule 1: Pothole & Road damage keywords
    pothole_keywords = ["pothole", "crater", "road damage", "tarmac", "asphalt", "bump", "cave-in", "trench", "road break"]
    if any(kw in desc_lower for kw in pothole_keywords):
        return ClassificationResult(
            category="Pothole",
            confidence=0.95,
            method="deterministic_rule_text_match"
        )

    # Rule 2: Garbage & Solid Waste keywords
    garbage_keywords = ["garbage", "trash", "waste", "dumpster", "litter", "rubbish", "uncollected", "dump", "bin overflow"]
    if any(kw in desc_lower for kw in garbage_keywords):
        return ClassificationResult(
            category="Garbage",
            confidence=0.92,
            method="deterministic_rule_text_match"
        )

    # Rule 3: Waterlogging & Drainage keywords
    water_keywords = ["waterlogging", "flooding", "drain", "water accumulation", "sewer", "flood", "clogged drain", "puddle", "drainage"]
    if any(kw in desc_lower for kw in water_keywords):
        return ClassificationResult(
            category="Waterlogging",
            confidence=0.90,
            method="deterministic_rule_text_match"
        )

    # Rule 4: Streetlight & Electrical keywords
    streetlight_keywords = ["streetlight", "light pole", "dark zone", "lamp", "electric pole", "broken light", "no light", "flickering light"]
    if any(kw in desc_lower for kw in streetlight_keywords):
        return ClassificationResult(
            category="Streetlight",
            confidence=0.93,
            method="deterministic_rule_text_match"
        )

    # Rule 5: Fallback to user category_hint if valid
    if category_hint and category_hint in VALID_CATEGORIES:
        return ClassificationResult(
            category=category_hint,
            confidence=0.85,
            method="deterministic_user_hint_fallback"
        )

    # Rule 6: Default fallback
    return ClassificationResult(
        category="Other",
        confidence=0.70,
        method="deterministic_default_fallback"
    )
