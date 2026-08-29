from typing import Optional, List
import math
from app.schemas.inference import DuplicateCheckResult, LocationMetadata, CandidateComplaint

def check_duplicate(
    description: str,
    category: Optional[str] = None,
    location: Optional[LocationMetadata] = None,
    candidates: Optional[List[CandidateComplaint]] = None
) -> DuplicateCheckResult:
    """
    Stateless duplicate detection engine.
    Matches incoming issue parameters against candidate complaints supplied by backend.
    """
    if not candidates:
        return DuplicateCheckResult(
            isDuplicate=False,
            confidence=0.0,
            matchedComplaintId=None
        )

    desc_lower = description.lower()
    best_match_id = None
    max_score = 0.0

    for candidate in candidates:
        score = 0.0

        # Category match weighting
        if category and candidate.category and category.lower() == candidate.category.lower():
            score += 0.35

        # Description text similarity weighting
        cand_desc_lower = candidate.description.lower()
        words_target = set(desc_lower.split())
        words_cand = set(cand_desc_lower.split())

        if words_target and words_cand:
            intersection = words_target.intersection(words_cand)
            jaccard = len(intersection) / len(words_target.union(words_cand))
            score += (jaccard * 0.45)

        # GPS Proximity weighting (if location provided)
        if location and candidate.location and location.latitude and candidate.location.latitude:
            lat_diff = abs(location.latitude - candidate.location.latitude)
            lng_diff = abs(location.longitude - candidate.location.longitude)
            # Roughly within ~100 meters (0.001 degrees)
            if lat_diff < 0.001 and lng_diff < 0.001:
                score += 0.20
            elif lat_diff < 0.005 and lng_diff < 0.005:
                score += 0.10

        if score > max_score:
            max_score = score
            best_match_id = candidate.id

    # Duplicate threshold
    if max_score >= 0.65:
        return DuplicateCheckResult(
            isDuplicate=True,
            confidence=round(min(max_score, 0.98), 2),
            matchedComplaintId=best_match_id
        )

    return DuplicateCheckResult(
        isDuplicate=False,
        confidence=round(max_score, 2),
        matchedComplaintId=None
    )
