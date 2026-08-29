# Project Handoff — Phase 3

## Completed
- Configured Mongoose connection module with environment variable `MONGODB_URI` and graceful status tracking.
- Created `User` schema (`backend/src/models/User.js`):
  - Fields: `name`, `email` (unique, lowercase), `passwordHash` (hidden by default), `role` (`citizen`, `authority`, `admin`), timestamps.
- Created `Complaint` schema (`backend/src/models/Complaint.js`):
  - Fields: `complaintId` (unique string e.g. `CIV1024`), `citizen` (ref User), `category` (`Pothole`, `Garbage`, `Waterlogging`, `Streetlight`, `Other`), `description`, `image`, `location` (`latitude`, `longitude`, `address`), `status` (`submitted`, `in_progress`, `resolved`, `escalated`), `priority`, `assignedDepartment`, timestamps.
- Implemented JWT Authentication APIs (`backend/src/controllers/auth.controller.js` & `backend/src/routes/auth.routes.js`):
  - `POST /api/auth/register`: Hashes passwords with `bcryptjs`, enforces default `citizen` role to prevent public role escalation, returns JWT token. Rejects duplicate emails with 400.
  - `POST /api/auth/login`: Validates credentials with `bcryptjs.compare`, returns JWT token.
  - `GET /api/auth/me`: Protected profile endpoint.
- Implemented Role-based Auth Middleware (`backend/src/middleware/auth.middleware.js`):
  - `requireAuth`: Validates `Authorization: Bearer <token>` header, decodes JWT, attaches `req.user`.
  - `requireRole(...roles)`: Enforces role permissions.
- Implemented Complaint APIs (`backend/src/controllers/complaint.controller.js` & `backend/src/routes/complaint.routes.js`):
  - `POST /api/complaints`: Authenticated citizens create complaints with auto-generated unique `complaintId`.
  - `GET /api/complaints`: Enforces data isolation — citizen accounts receive ONLY their own complaints.
  - `GET /api/complaints/:id`: Enforces access control — citizens can only access their own complaint details.
- Added Centralized Error Handling (`backend/src/middleware/error.middleware.js`):
  - Standardized JSON responses `{ "success": false, "error": { "message": "..." } }`, handling duplicate key errors (11000) and validation errors.
- Updated `backend/.env.example` with `JWT_SECRET` and `JWT_EXPIRES_IN`.

## Currently Working
- Complete Express backend authentication, data isolation, role checking, and complaint API endpoints.

## Not Started
- Phase 4: AI Service Integration (FastAPI classification, priority scoring, duplicate detection).
- Phase 5: GIS & OpenStreetMap map integration.

## Known Issues
- None.

## Current Architecture
- **Frontend**: React (Vite) + `react-router-dom` — Port `5173`
- **Backend API**: Node.js + Express + Mongoose — Port `5000`
- **AI Microservice**: Python + FastAPI — Port `8000`
- **Database**: MongoDB — Port `27017`

## Important Files
- [backend/src/models/User.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/models/User.js): User schema.
- [backend/src/models/Complaint.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/models/Complaint.js): Complaint schema.
- [backend/src/middleware/auth.middleware.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/middleware/auth.middleware.js): JWT auth & role protection.
- [backend/src/controllers/auth.controller.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/controllers/auth.controller.js): Registration, Login, Profile endpoints.
- [backend/src/controllers/complaint.controller.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/controllers/complaint.controller.js): Complaint CRUD logic.
- [backend/src/app.js](file:///c:/Users/hp/OneDrive/Desktop/civic-ai/backend/src/app.js): Express app entry.

## Environment
- Node.js v24.19.0
- `jsonwebtoken` ^9.x
- `bcryptjs` ^3.x
- `mongoose` ^8.3.1

## Tests
- Security Gate Test Suite (13/13 Passed):
  * `GET /health` -> 200 OK
  * Protected route without token -> 401 Unauthorized
  * `POST /api/auth/register` with role `admin` -> 201 Created with role `citizen` (Privilege escalation prevented, passwordHash hidden)
  * Duplicate registration attempt -> 400 Bad Request
  * Invalid password login -> 401 Unauthorized
  * Valid login -> 200 OK (JWT returned, passwordHash hidden)
  * `GET /api/auth/me` -> 200 OK (Profile returned, passwordHash hidden)
  * `POST /api/complaints` -> 201 Created (Unique ticket ID generated, stored for citizen)
  * `GET /api/complaints` -> 200 OK (Data isolation: citizen receives only their complaints)
  * `GET /api/complaints/:id` -> 200 OK (Owner access allowed)
  * Citizen B registration with role `authority` -> 201 Created with role `citizen`
  * Citizen B `GET /api/complaints` -> 200 OK (0 items returned)
  * Citizen B `GET /api/complaints/:id` on Citizen A complaint -> 403 Forbidden

## Next Task
```text
PHASE 4 — AI SERVICE
```
Objectives for Phase 4:
- Implement FastAPI image classification endpoint for potholes, garbage, waterlogging, streetlights.
- Return confidence score and formatted response.
- Implement priority engine interface.
- Implement duplicate detection interface.

## Important Decisions
- **Data Isolation**: Citizens cannot query or access complaints belonging to other citizens.
- **Role Escalation Protection**: Public registration automatically sets role to `citizen`; `authority` and `admin` roles cannot be self-assigned.
- **JWT Environment Blueprint**: `JWT_SECRET` and `JWT_EXPIRES_IN` configured via environment variables.
