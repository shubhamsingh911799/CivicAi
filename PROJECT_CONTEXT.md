# PROJECT_CONTEXT.md

# CivicAI — Development Context

> **IMPORTANT:** This file is the coding-agent source of truth for the current CivicAI codebase.
>
> Before making any changes, read this file and inspect the existing repository.
> Preserve existing functionality unless a change is explicitly required.

---

## 1. Project Identity

**Project:** CivicAI
**Full Name:** Smart Civic Issue Reporting & Resolution Platform
**SIH Problem Statement:** PS 18 — Smart Civic Issue Reporting Platform
**Theme:** Smart Governance

### Product Goal

Build an AI-powered platform where citizens can report civic issues using a photo, description, and GPS location.

The system should:

```text
Identify
→ Prioritize
→ Detect Duplicate
→ Route
→ Track
→ Resolve
→ Escalate
```

---

# 2. Master Specification

Product-level requirements are defined in:

```text
docs/SIH_CivicAI_Master_Spec.md
```

### Rule

`SIH_CivicAI_Master_Spec.md` defines **what CivicAI should be**.

This file defines **how the current codebase is implemented**.

If implementation details conflict with product requirements, do not silently change architecture. Flag the conflict and request a decision when necessary.

---

# 3. Current Development Status

```text
Project Setup:       ✅ Phase 1 Completed
Frontend:            ✅ Phase 2 Completed (React + Router + Views)
Backend:             ✅ Phase 3 Completed (Express + JWT + Mongoose)
Database:            ✅ Phase 3 Completed (User & Complaint Schemas)
Authentication:      ✅ Phase 3 Completed (JWT Auth APIs & Middleware)
AI Service:          ✅ Phase 4 Completed (FastAPI /api/v1/ Inference)
GIS:                 ✅ Phase 5 Completed (OpenStreetMap + Leaflet + Hotspots)
Authority Portal:    ✅ Phase 6 Completed (Assigned Complaints + Workflows)
Admin Portal:        ✅ Phase 7 Completed (Global Control Center + Operational Analytics)
Notifications:       ✅ Phase 8 Completed (Golden Flow Notification Triggers)
Integration:         ✅ Phase 8 Completed (End-to-End Golden Flow & SLA Engine)
Testing:             ✅ Phase 9 Completed (22-Step E2E Hardening & Verification)
SIH Demo:            ✅ Phase 9 Completed (SIH Demo Seeder & Credentials)
Role UX / Portals:   ✅ Phase 10A Completed (Role-Based Auth & Portal Separation)
UI Polish & Hardening: ✅ Phase 10B Completed (Production UI Polish & Helmet Security)
```

### Current Phase

```text
PHASE 10B — Production UI Polish, Responsiveness & Deployment Hardening (COMPLETED)
```

### Current Objective

Hand off to Phase 10C — Pitch Presentation & SIH Demo Rehearsal.

---

# 4. Frozen Technology Stack

## Frontend

```text
React.js
```

## Backend

```text
Node.js
Express.js
```

## Database

```text
MongoDB
```

## AI Service

```text
Python
FastAPI
```

## GIS

```text
OpenStreetMap
```

## Notifications

```text
Firebase
```

---

# 5. Target Repository Structure

The intended structure is:

```text
civic-ai/
│
├── PROJECT_CONTEXT.md
├── README.md
│
├── docs/
│   ├── SIH_CivicAI_Master_Spec.md
│   └── HANDOFF_PHASE_X.md
│
├── frontend/
│
├── backend/
│
├── ai-service/
│
└── ...
```

The exact structure may evolve during implementation, but unnecessary restructuring should be avoided.

---

# 6. System Architecture

Current target architecture:

```text
                    ┌──────────────────┐
                    │     CITIZEN      │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │    React.js      │
                    └────────┬─────────┘
                             │
                             ▼
                 ┌────────────────────────┐
                 │   Node.js + Express     │
                 └───────────┬────────────┘
                             │
                  ┌──────────┴──────────┐
                  ▼                     ▼
             ┌─────────┐          ┌──────────┐
             │ MongoDB │          │ FastAPI  │
             └─────────┘          └────┬─────┘
                                      │
                                      ▼
                              ┌──────────────┐
                              │  AI SERVICES │
                              └──────────────┘
                                      │
                         ┌────────────┼────────────┐
                         ▼            ▼            ▼
                        CV           NLP       Duplicate
                                                   Detection

                             │
                             ▼
                     GIS / OpenStreetMap
                             │
                             ▼
                     Department Routing
                             │
                             ▼
                    Authority Dashboard
                             │
                             ▼
                  Resolution / Escalation
                             │
                             ▼
                    Firebase Notifications
```

---

# 7. Golden Demo Flow

This is the highest-priority system flow.

```text
Citizen Login
     ↓
Upload Pothole Photo
     ↓
Capture GPS
     ↓
Enter Description
     ↓
AI Classification
     ↓
Confidence Score
     ↓
Priority Generation
     ↓
Duplicate Detection
     ↓
Department Routing
     ↓
Complaint Created
     ↓
Authority Receives Complaint
     ↓
Authority Accepts
     ↓
In Progress
     ↓
Resolved
     ↓
Citizen Sees Updated Status
     ↓
SLA Monitoring
     ↓
Escalation if SLA Breached
```

### Golden Flow Rule

Every major implementation decision should be evaluated against this flow.

If a feature does not help the golden flow or core SIH requirements, it should not delay MVP completion.

---

# 8. Initial Issue Categories

Supported categories:

```text
Pothole
Garbage
Waterlogging
Streetlight
Other
```

The implementation should make categories extensible.

Do not scatter category strings throughout the codebase.

---

# 9. User Roles

## Citizen

Can:

```text
Register
Login
Report Issue
Upload Image
Provide Location
Provide Description
View AI Analysis
Submit Complaint
View Complaints
Track Complaint
View Notifications
Manage Profile
```

---

## Authority

Can:

```text
Login
View Assigned Complaints
View Complaint Details
View Image
View Location
View AI Analysis
Accept Complaint
Mark In Progress
Resolve Complaint
Add Resolution Note
Upload Resolution Image
```

---

## Admin

Can:

```text
View All Complaints
View Dashboard
View Map
View Hotspots
Manage Duplicates
Monitor SLA
Manage Escalations
View Analytics
Manage Departments
```

---

# 10. Complaint Lifecycle

Primary lifecycle:

```text
PENDING
   ↓
ASSIGNED
   ↓
IN_PROGRESS
   ↓
RESOLVED
```

Exception:

```text
PENDING / ASSIGNED / IN_PROGRESS
            ↓
        SLA_BREACHED
            ↓
        ESCALATED
```

Status names should be centralized.

Avoid creating multiple inconsistent representations such as:

```text
"in progress"
"IN PROGRESS"
"working"
"progress"
```

Use one canonical representation internally.

---

# 11. Complaint Data — Conceptual Model

Every complaint should contain information equivalent to:

```text
Complaint ID
Citizen ID
Image
Description
Issue Type

AI:
  Classification
  Confidence
  Priority

Location:
  Latitude
  Longitude
  Human-readable location

Routing:
  Department
  Jurisdiction

Status

Duplicate:
  Possible duplicate
  Similar complaint IDs
  Similarity score
  Duplicate decision

SLA:
  Deadline
  Breached
  Escalation state

Resolution:
  Note
  Resolution image
  Completion timestamp

Timestamps:
  Created
  Updated
```

Exact MongoDB schema should be documented here after implementation.

---

# 12. AI Service Contract

AI is isolated behind FastAPI.

The Node backend should communicate with AI through a clean service boundary.

### Conceptual input

```text
Image
Description
Issue context
Location context (if required)
```

### Conceptual output

```text
Issue Type
Confidence
Priority
Duplicate Result
```

Example:

```json
{
  "issueType": "pothole",
  "confidence": 0.94,
  "priority": "P1"
}
```

Exact request/response schemas will be frozen once the AI API is implemented.

---

# 13. AI Development Strategy

The AI implementation must be modular.

### Stage 1

Use mock/rule-based inference if necessary.

### Stage 2

Integrate actual Computer Vision model.

### Stage 3

Integrate NLP improvements.

### Stage 4

Improve duplicate detection.

### Important

Do not block the entire application waiting for a production-grade ML model.

The API contract should remain stable while the underlying model evolves.

---

# 14. Duplicate Detection Strategy

Duplicate detection can combine:

```text
Image Similarity
+
Location Proximity
+
Issue Type
+
Description Similarity
```

Output should provide a similarity/confidence score.

Example:

```text
Similarity: 92%
Possible Duplicate: Yes
Existing Complaint: CIV1018
```

### Safety Rule

Do not permanently delete or merge complaints automatically without an appropriate authorized decision.

---

# 15. GIS Strategy

OpenStreetMap is the initial map foundation.

Required location capabilities:

```text
Get current GPS
Display location
Allow manual adjustment
Store latitude/longitude
Display complaints on map
Support geographic routing logic
Support hotspot calculations
```

The application should store coordinates as structured numeric data.

---

# 16. Department Routing

Routing should conceptually use:

```text
Issue Type
+
Coordinates
+
Jurisdiction
        ↓
Department
```

Example:

```text
Pothole
+
Road jurisdiction
        ↓
Road Maintenance
```

Routing rules should be centralized/configurable.

Do not hardcode department decisions inside multiple controllers/components.

---

# 17. SLA & Escalation

Every complaint may have an SLA deadline.

Conceptual process:

```text
Complaint Assigned
       ↓
SLA Timer
       ↓
Deadline Approaching
       ↓
Deadline Exceeded
       ↓
Reminder
       ↓
Escalation
```

SLA duration should be configurable.

Do not hardcode SLA values in frontend components.

---

# 18. Notification Strategy

Firebase is the planned notification system.

Events may include:

### Citizen

```text
COMPLAINT_SUBMITTED
COMPLAINT_ASSIGNED
STATUS_CHANGED
COMPLAINT_RESOLVED
COMPLAINT_ESCALATED
```

### Authority

```text
NEW_COMPLAINT_ASSIGNED
HIGH_PRIORITY_COMPLAINT
SLA_WARNING
COMPLAINT_ESCALATED
```

### Admin

```text
SLA_BREACH
ESCALATION
HOTSPOT_ALERT
```

---

# 19. API Organization

Backend APIs should be organized by domain.

Expected conceptual domains:

```text
/auth
/users
/complaints
/ai
/departments
/notifications
/escalations
/analytics
```

Exact endpoint names should be documented here when implemented.

Example future structure:

```text
POST   /api/auth/register
POST   /api/auth/login

POST   /api/complaints
GET    /api/complaints
GET    /api/complaints/:id

PATCH  /api/complaints/:id/status
POST   /api/complaints/:id/resolve
```

These are examples until officially implemented.

---

# 20. Authentication Rules

Authentication must support role-based access.

Expected roles:

```text
citizen
authority
admin
```

Backend must enforce authorization.

Frontend route protection alone is not sufficient for security.

---

# 21. Frontend Architecture Rules

React frontend should favor:

```text
Reusable Components
Reusable API Services
Centralized State Where Necessary
Role-Based Routing
Form Validation
Consistent Error Handling
```

Avoid:

* Huge monolithic components
* Duplicate API logic
* Hardcoded backend URLs
* Repeated status/category strings
* Unnecessary global state

---

# 22. Backend Architecture Rules

Node/Express backend should separate concerns.

Preferred conceptual structure:

```text
Routes
  ↓
Controllers
  ↓
Services
  ↓
Models / External Services
```

Business logic should not unnecessarily live directly inside route definitions.

AI, notifications, routing, and SLA logic should remain modular.

---

# 23. Environment Configuration

Secrets and environment-specific configuration must not be hardcoded.

Expected categories include:

```text
Database URL
JWT/Auth configuration
AI service URL
Firebase configuration
Map configuration if required
Application ports
```

Use environment variables.

Never commit:

```text
Passwords
Private keys
API secrets
Production credentials
Service-account credentials
```

Actual variable names will be documented after setup.

---

# 24. Local Development

Target services:

```text
Frontend
Backend
AI Service
MongoDB
```

Exact ports will be recorded here after Phase 1 setup.

Example only:

```text
Frontend: 3000/5173
Backend: 5000
AI: 8000
MongoDB: 27017
```

Do not assume these ports if the actual implementation differs.

---

# 25. Error Handling

All services should return understandable errors.

Frontend should handle:

```text
Network Error
Authentication Error
Validation Error
Upload Error
AI Error
Location Error
Server Error
```

A temporary AI failure should not unnecessarily crash the entire frontend.

---

# 26. File / Image Handling

Complaint images are important evidence.

The implementation should support:

```text
Upload
Validation
Storage
Retrieval
```

Validation should consider:

* File type
* File size
* Upload failure
* Missing image where required

Storage implementation will be finalized during backend development.

---

# 27. Security Baseline

Minimum security expectations:

* Passwords must never be stored in plaintext.
* Authentication tokens must be handled securely.
* Backend must enforce authorization.
* User input must be validated.
* Uploaded files must be validated.
* Secrets must remain outside source control.
* APIs should not expose unauthorized complaint data.

---

# 28. Testing Strategy

Testing should prioritize the golden flow.

### Frontend

Test:

```text
Login
Report form
Location
Submission
Complaint tracking
Authority workflow
Admin views
```

### Backend

Test:

```text
Authentication
Authorization
Complaint creation
Complaint retrieval
Status transitions
AI integration
Routing
SLA
Escalation
```

### AI

Test:

```text
Classification response
Confidence format
Priority response
Duplicate response
Failure handling
```

### Integration

The most important test:

```text
Citizen creates complaint
→ AI processes it
→ Complaint is routed
→ Authority receives it
→ Authority resolves it
→ Citizen sees resolution
```

---

# 29. Demo Data Strategy

For SIH demonstration, controlled demo data may be created.

Example issue:

```text
CIV1024
Pothole
Thatipur
High Priority
Road Maintenance
```

Demo data should clearly be distinguishable from real production data.

---

# 30. UI/UX Principles

CivicAI should feel like a real civic/government service rather than a generic AI demo.

Priorities:

* Clear navigation
* Strong visual hierarchy
* Simple reporting process
* Visible status
* Clear priority indicators
* Map-based context
* Responsive design
* Accessible forms
* Useful empty/error states

Avoid unnecessary visual complexity.

---

# 31. What Not To Do

Coding agents must NOT:

* Rewrite the entire project for a small feature.
* Replace the chosen stack without approval.
* Introduce a new framework without a clear reason.
* Delete existing functionality casually.
* Change API contracts without checking consumers.
* Modify database structure without checking existing data flow.
* Hardcode secrets.
* Hardcode environment-specific URLs.
* Add unnecessary dependencies.
* Create duplicate implementations of existing functionality.
* Assume a file does not exist before inspecting the repository.
* Claim a feature works without testing it.

---

# 32. Change Protocol

Before a significant change:

```text
1. Read PROJECT_CONTEXT.md
2. Inspect repository
3. Identify affected files
4. Understand existing flow
5. State intended changes
6. Implement minimal change
7. Test affected functionality
8. Update PROJECT_CONTEXT.md if architecture/status changed
```

---

# 33. Antigravity Prompt Pattern

Use this structure for implementation tasks:

```text
Read PROJECT_CONTEXT.md first.

Inspect the existing codebase before making changes.

Task:
[EXACT TASK]

Requirements:
[REQUIREMENTS]

Constraints:
- Preserve existing functionality.
- Do not change architecture unless necessary.
- Do not modify unrelated files.
- Reuse existing components/services where appropriate.

Before implementation:
1. Identify the files/modules that need changes.
2. Explain the implementation approach briefly.

After implementation:
1. List files changed.
2. Explain what was implemented.
3. Run relevant tests/checks.
4. Report any errors or remaining issues.
5. Update PROJECT_CONTEXT.md if the project state changed.
```

---

# 34. Phase Handoff Protocol

At the end of every major phase create:

```text
docs/HANDOFF_PHASE_X.md
```

Required sections:

```text
# Project Handoff — Phase X

## Completed
- ...

## Currently Working
- ...

## Not Started
- ...

## Known Issues
- ...

## Current Architecture
- ...

## Important Files
- ...

## Environment
- ...

## Tests
- ...

## Next Task
- ...

## Important Decisions
- ...
```

---

# 35. Current Important Decisions

| Decision                                | Status           |
| --------------------------------------- | ---------------- |
| React frontend                          | FROZEN           |
| Node.js + Express backend               | FROZEN           |
| MongoDB                                 | FROZEN           |
| Python + FastAPI AI service             | FROZEN           |
| OpenStreetMap                           | FROZEN           |
| Firebase notifications                  | FROZEN           |
| Modular AI service                      | FROZEN           |
| Golden pothole flow                     | HIGHEST PRIORITY |
| End-to-end MVP before advanced features | FROZEN           |

---

# 36. Current Known Issues

```text
None yet.
```

Update this section whenever a known issue is discovered.

---

# 37. Current Implementation Notes

```text
Phase 10B — Production UI Polish, Responsiveness & Deployment Hardening is complete.

- Design System & Responsive Styling (frontend/src/index.css):
  * Glassmorphism cards, Inter typography, status pills, micro-animations, form focus rings, loading shimmer animations, progress steppers, and mobile media queries (max-width: 768px).
- Reusable UI State Components (frontend/src/components/UIState.jsx):
  * LoadingSkeleton, EmptyState, and ErrorAlert integrated across Citizen, Authority, and Admin portals.
- 4-Step Citizen Reporting Stepper (frontend/src/pages/ReportIssuePage.jsx):
  * Step 1 (Details) -> Step 2 (Evidence & live preview) -> Step 3 (Location & MapPicker) -> Step 4 (Review & Submit). Generates ticket receipt card with "Track Complaint" CTA.
- Backend Production Security Hardening (backend/src/app.js):
  * Installed and mounted helmet() security headers, strict cors() configuration, and 10mb payload limits.
- 25-Step Automated Regression Test Suite:
  * Health checks, Helmet headers, Phase 10A role isolation regression, Pothole Golden Flow, SLA escalation, Admin analytics, Data privacy audit (100% Passed).
```

---

# 38. Definition of Done for Phase 10B

Phase 10B status:

* [x] Design system and responsive styles implemented
* [x] Reusable UIState components (LoadingSkeleton, EmptyState, ErrorAlert) created
* [x] 4-step reporting stepper and receipt card built
* [x] Citizen, Authority, and Admin views polished
* [x] Backend helmet security headers and CORS mounted
* [x] Environment configuration audited across all services
* [x] 25-step automated regression test suite executed with 100% pass rate
* [x] Frontend production build verified
* [x] PROJECT_CONTEXT.md & HANDOFF_PHASE_10B.md updated

---

# 39. Current Next Task

```text
PHASE 10C — PITCH PRESENTATION & SIH DEMO REHEARSAL
```

Primary objective:

```text
SIH Pitch materials
+
Live demo rehearsal notes
```

Do not implement the complete CivicAI application during this phase.

---

# 40. Master Development Rule

> **Inspect first. Change minimally. Test after changing. Document the resulting state.**

The ultimate priority remains:

```text
RELIABLE GOLDEN FLOW
        ↓
CORE MVP
        ↓
INTEGRATION
        ↓
TESTING
        ↓
UI POLISH
        ↓
ADVANCED FEATURES
```

---

# END OF PROJECT_CONTEXT.md
