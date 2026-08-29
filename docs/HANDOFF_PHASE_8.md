# Project Handoff — Phase 8

## Completed
- Connected all Phase 1–7 modules into one complete end-to-end **Golden Pothole Flow**:
  1. **Citizen Report Submission**: Citizen inputs category hint (`Pothole`), detailed description, photo reference, and OpenStreetMap GPS coordinates (`[26.2183, 78.1828]`).
  2. **Express Backend Orchestration**: Express validates coordinates, generates unique ticket ID (`CIV...`), and calls FastAPI AI Microservice (`POST /api/v1/analyze`) with a 5s timeout & fallback resilience.
  3. **FastAPI AI Microservice Analysis**: Returns AI classification (`Pothole`), numeric confidence (`0.95`), priority (`high`), and duplicate check results.
  4. **GIS Department Routing**: Maps issue category to municipal department (`Roads & Public Works Department`).
  5. **SLA Engine Deadline Assignment**: Calculates SLA `dueAt` timestamp based on priority (`high` -> 24 hours).
  6. **MongoDB Persistence**: Stores complete complaint record with `aiAnalysis` and `sla` sub-documents.
  7. **Authority Assigned View**: Roads Authority retrieves assigned complaints via `GET /api/complaints/assigned` (Sanitation Authority is blocked via department isolation).
  8. **Authority Acceptance**: Roads Authority accepts complaint via `PATCH /api/complaints/:id/accept` (`submitted` → `in_progress`).
  9. **Authority Resolution**: Roads Authority resolves complaint via `PATCH /api/complaints/:id/resolve` (`in_progress` → `resolved`), storing resolution description, timestamp, and resolver ID.
  10. **Citizen Status Tracking**: Citizen views updated `resolved` status and resolution details on `/complaints` or `GET /api/complaints/:id`.
  11. **SLA Breach & Escalation**: Unresolved complaints past `dueAt` automatically transition to `sla.breached = true` and `status = 'escalated'`.
  12. **Admin Operational Control**: System Admin monitors global totals, category/department breakdowns, and SLA escalations on `/admin/dashboard`.
- Built Centralized Frontend API Service ([`frontend/src/services/api.js`](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/frontend/src/services/api.js)).
- Created SLA Utility Module ([`backend/src/utils/sla.utils.js`](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/utils/sla.utils.js)).
- Verified production build (`npm run build` passed in 667ms) and executed 18-step automated end-to-end Golden Flow test suite.

## Currently Working
- Complete end-to-end Golden Pothole Flow across React Frontend, Express Backend, FastAPI AI Service, OpenStreetMap Leaflet Engine, MongoDB persistence, Authority Workflow, SLA Escalation Engine, and Admin Control Center.

## Not Started
- Phase 9: Testing & SIH Demo (Final comprehensive test suite execution, SIH demo rehearsal, demo user seed scripts, UI polish, bug fixing).

## Known Issues
- None.

## Current Architecture
- **Frontend**: React (Vite) + `react-router-dom` + `leaflet` — Port `5173`
- **Backend API**: Node.js + Express + Mongoose + GIS & SLA Utils — Port `5000`
- **AI Microservice**: Python + FastAPI — Port `8000`
- **Database**: MongoDB — Port `27017`

## Golden Flow Journey
$$\text{Citizen Report} \xrightarrow{\text{GPS + Image}} \text{Express Backend} \xrightarrow{\text{FastAPI AI}} \text{Pothole (0.95)} \xrightarrow{\text{GIS Routing}} \text{Roads Dept (SLA 24h)} \xrightarrow{\text{MongoDB}} \text{Roads Authority} \xrightarrow{\text{Accept}} \text{In Progress} \xrightarrow{\text{Resolve}} \text{Resolved} \xrightarrow{\text{Citizen Tracking}}$$

## Important Files
- [backend/src/controllers/complaint.controller.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/controllers/complaint.controller.js): Orchestrates AI microservice call, GIS department routing, SLA calculation, and complaint CRUD.
- [backend/src/utils/sla.utils.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/utils/sla.utils.js): SLA deadline calculation and live breach evaluation.
- [frontend/src/services/api.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/frontend/src/services/api.js): Centralized API client.
- [frontend/src/pages/ReportIssuePage.jsx](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/frontend/src/pages/ReportIssuePage.jsx): Citizen report submission page.
- [frontend/src/pages/ComplaintsPage.jsx](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/frontend/src/pages/ComplaintsPage.jsx): Citizen tracking page.
- [frontend/src/pages/AuthorityDashboardPage.jsx](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/frontend/src/pages/AuthorityDashboardPage.jsx): Authority dashboard.
- [frontend/src/pages/AdminDashboardPage.jsx](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/frontend/src/pages/AdminDashboardPage.jsx): Admin dashboard.

## Environment
- Node.js v24.19.0
- Python 3.14.7
- FastAPI ^0.110.x
- `SLA_HIGH_HOURS=24`
- `SLA_MEDIUM_HOURS=48`
- `SLA_LOW_HOURS=72`

## Tests
- Automated Tests (18/18 Passed):
  * Citizen Report Submission -> 201 Created
  * Unique CIV Ticket ID Generated -> Passed (CIV6968)
  * AI Classification & Confidence score persistence -> Passed (Confidence 0.95)
  * Priority Engine calculation -> Passed (`high`)
  * GIS Department Routing -> Passed (`Roads & Public Works Department`)
  * SLA Deadline calculation -> Passed (24h `dueAt`)
  * Roads Authority assigned list -> Passed (1 item)
  * Sanitation Authority department isolation -> Passed (0 items)
  * Roads Authority Acceptance -> Passed (`submitted` → `in_progress`)
  * Roads Authority Resolution -> Passed (`in_progress` → `resolved`, resolution details stored)
  * Citizen tracking updated status & resolution visibility -> Passed
  * Overdue SLA breach detection -> Passed (`sla.breached: true`)
  * SLA breach status update -> Passed (`status: 'escalated'`)
  * Admin control center global monitoring -> Passed (Totals, Resolved, Escalated updated)
- Frontend build (`npm run build`) -> Passed in 667ms

## Next Task
```text
PHASE 9 — TESTING & SIH DEMO
```
Objectives for Phase 9:
- Final test suite execution.
- Seed script for demo accounts (Citizen, Roads Authority, Sanitation Authority, Admin).
- Golden flow rehearsal.
- Final UI polish & bug fixing.

## Important Decisions
- **AI Microservice Timeout & Resilience**: 5-second timeout via `AbortController` on AI service requests. If AI microservice is offline, backend falls back gracefully to rule-based classification without crashing or failing complaint creation.
- **Dynamic SLA Breach Evaluation**: `evaluateSlaBreaches()` runs statelessly during GET queries so overdue complaints transition to `escalated` dynamically without requiring a separate background daemon process.
