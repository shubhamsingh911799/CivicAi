# Project Handoff — Phase 4

## Completed
- Built modular Python FastAPI AI microservice endpoints under versioned prefix `/api/v1/`:
  - `POST /api/v1/classify`: Classifies issue descriptions into `Pothole`, `Garbage`, `Waterlogging`, `Streetlight`, or `Other` with deterministic numeric confidence scores (`0.0 <= confidence <= 1.0`).
  - `POST /api/v1/priority`: Calculates issue priority (`low`, `medium`, `high`) based on category risk & urgency keyword indicators.
  - `POST /api/v1/duplicate-check`: Stateless duplicate check interface matching incoming issue details against candidate complaints.
  - `POST /api/v1/analyze`: Unified endpoint combining classification, priority scoring, and duplicate checking in a single request.
- Implemented Pydantic models in [`ai-service/app/schemas/inference.py`](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/ai-service/app/schemas/inference.py) for request/response validation.
- Preserved existing `GET /health` health check endpoint intact.
- Added custom validation error handler returning standard `{ "success": false, "error": { "message": "..." } }` responses (HTTP 400).
- Explicitly documented that current inference is deterministic rule-based logic and not a trained ML model, maintaining zero heavy ML dependencies.

## Currently Working
- Independent, stateless FastAPI microservice listening on port `8000`.

## Not Started
- Phase 5: GIS & OpenStreetMap integration (Map display, GPS capture, department routing).
- Phase 6: Authority Portal (Authority dashboard, status workflows).
- Phase 7: Admin Portal.

## Known Issues
- None.

## Current Architecture
- **Frontend**: React (Vite) + `react-router-dom` — Port `5173`
- **Backend API**: Node.js + Express + Mongoose — Port `5000`
- **AI Microservice**: Python + FastAPI — Port `8000`
- **Database**: MongoDB — Port `27017`

## Important Files
- [ai-service/main.py](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/ai-service/main.py): FastAPI app entry point.
- [ai-service/app/schemas/inference.py](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/ai-service/app/schemas/inference.py): Pydantic schemas.
- [ai-service/app/services/classification.py](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/ai-service/app/services/classification.py): Classification rules.
- [ai-service/app/services/priority.py](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/ai-service/app/services/priority.py): Priority engine rules.
- [ai-service/app/services/duplicate_detection.py](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/ai-service/app/services/duplicate_detection.py): Duplicate check rules.
- [ai-service/app/api/inference.py](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/ai-service/app/api/inference.py): `/api/v1/` route handlers.

## Environment
- Python 3.14.7
- FastAPI ^0.110.x
- Uvicorn ^0.28.x
- Pydantic ^2.6.x

## Tests
- `GET /health` -> 200 OK
- `POST /api/v1/classify` -> Category & confidence verification
- `POST /api/v1/priority` -> Priority scoring verification
- `POST /api/v1/duplicate-check` -> Candidate matching verification
- `POST /api/v1/analyze` -> Unified analysis payload verification

## Next Task
```text
PHASE 5 — GIS
```
Objectives for Phase 5:
- OpenStreetMap map integration.
- GPS coordinate capture & manual location adjustments on map.
- Department routing based on geographic boundaries.
- Basic hotspot detection.

## Important Decisions
- **Rule-Based Inference Contract**: Phase 4 uses deterministic rule-based algorithms to guarantee stateless, lightweight microservice performance. The API contracts (`category`, `confidence`, `priority`, `isDuplicate`) remain 100% compatible with future ML model replacements.
