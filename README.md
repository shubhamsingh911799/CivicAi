# CivicAI — Smart Civic Issue Reporting & Resolution Platform

> **SIH Problem Statement PS 18** — Smart Civic Issue Reporting Platform (Theme: Smart Governance)

CivicAI is an AI-powered platform designed to streamline civic complaint management. Citizens can report infrastructure issues (such as potholes, streetlights, garbage, water leakage) with photos, descriptions, and GPS locations. The system automatically classifies issues using AI, assigns priority scores, detects duplicates, routes complaints to responsible municipal departments, monitors SLAs, and enables escalation when necessary.
---

## 📌 Problem Statement

Urban civic issues such as potholes, damaged streetlights, garbage accumulation, and water leakage are often reported through fragmented and manual channels. This makes complaint classification, department assignment, tracking, and timely resolution difficult.

The challenge is to build a smart civic issue reporting platform that can automate complaint processing and improve transparency, accountability, and response time.

---

## 💡 Solution

CivicAI provides a centralized platform where citizens can report civic issues using text, images, and location data.

The platform uses AI-assisted classification, priority assessment, duplicate detection, GIS-based location handling, department routing, SLA monitoring, and escalation workflows to streamline the complete complaint lifecycle.

---

## ✨ Key Features

- 📸 Civic issue reporting with image and description
- 📍 GPS & OpenStreetMap-based location capture
- 🤖 AI-assisted issue classification
- 🚨 Priority assessment
- 🔎 Duplicate complaint detection
- 🏢 Automatic department routing
- ⏱️ SLA monitoring and escalation
- 👤 Citizen complaint tracking
- 🏛️ Authority portal
- 📊 Admin dashboard and analytics
- 🗺️ GIS-based complaint visualization
- 🔐 Role-based authentication

---

## 🔄 How It Works

```text
Citizen Reports Issue
        ↓
Image + Description + Location
        ↓
AI Classification & Priority
        ↓
Duplicate Detection
        ↓
Department Routing
        ↓
Authority Receives Complaint
        ↓
SLA Monitoring
        ↓
Resolution / Escalation
        ↓
Citizen Tracks Status
---
---

## 🌐 Live Demo

🔗 **Live Website:**  https://shubhamsingh911799.github.io/CivicAi/

The live platform demonstrates the complete CivicAI workflow from issue reporting to authority resolution and admin monitoring.

### 🔑 Demo Login

**Citizen Portal**
- Email: `citizen@civic.ai`
- Password: `CivicAI@2026`

**Roads Authority Portal**
- Email: `roads.authority@civic.ai`
- Password: `CivicAI@2026`

**Sanitation Authority Portal**
- Email: `sanitation.authority@civic.ai`
- Password: `CivicAI@2026`

**Admin Control Center**
- Email: `admin@civic.ai`
- Password: `CivicAI@2026`

> ⚠️ These credentials are intended only for the SIH demo environment. Never commit real passwords, API keys, database credentials, JWT secrets, or other production secrets to GitHub.

---
## 🏛️ System Architecture

```text
CivicAI System Architecture (Phase 1 Baseline)

┌─────────────────────────────────────────────────────────────┐
│                      React Frontend                         │
│                    (Port 5173 / Vite)                       │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
               ▼                              ▼
┌──────────────────────────────┐  ┌───────────────────────────┐
│     Node.js + Express        │  │     Python + FastAPI      │
│      Backend Service         │  │       AI Service          │
│        (Port 5000)           │  │       (Port 8000)         │
└──────────────┬───────────────┘  └───────────────────────────┘
               │
               ▼
┌──────────────────────────────┐
│        MongoDB Database      │
│         (Port 27017)         │
└──────────────────────────────┘
```

---

## 📁 Repository Structure

```text
civic-ai/
│
├── frontend/                 # React frontend application (Vite template)
│   ├── src/                  # App components, pages, services, styling
│   ├── index.html
│   ├── package.json
│   └── .env.example
│
├── backend/                  # Node.js + Express REST API backend service
│   ├── src/
│   │   ├── config/           # MongoDB configuration (mongoose)
│   │   ├── controllers/      # Route controllers (health check)
│   │   ├── routes/           # Express route definitions
│   │   ├── app.js            # Express app middleware setup
│   │   └── server.js         # Backend server entrypoint
│   ├── package.json
│   └── .env.example
│
├── ai-service/               # Python + FastAPI microservice
│   ├── app/
│   │   └── api/              # FastAPI endpoints (health check)
│   ├── main.py               # Uvicorn entrypoint
│   ├── requirements.txt      # Python dependencies
│   └── .env.example
│
├── docs/                     # Project documentation & handoffs
│   ├── SIH_CivicAI_Master_Spec.md
│   └── HANDOFF_PHASE_1.md
│
├── .env.example              # Root environment blueprint
├── .gitignore                # Global git ignore configuration
├── PROJECT_CONTEXT.md        # Single source of truth for development context
└── README.md                 # Project documentation
```

---

## ⚙️ Service Ports & Defaults

| Service | Port | Base URL / Health Endpoint | Technology |
| :--- | :--- | :--- | :--- |
| **Frontend** | `5173` | `http://localhost:5173` | React, Vite |
| **Backend API** | `5000` | `http://localhost:5000/health` | Node.js, Express |
| **AI Microservice** | `8000` | `http://localhost:8000/health` | Python, FastAPI |
| **Database** | `27017` | `mongodb://localhost:27017/civic_ai` | MongoDB |

---

## 🚀 Quick Start / Local Setup

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: v18.0.0+ (Tested with v24.19.0)
- **npm**: v9.0.0+ (Tested with v11.17.0)
- **Python**: v3.10+ (Tested with v3.14.7)
- **Git**: v2.0.0+
- **MongoDB**: Local MongoDB instance or MongoDB Atlas cluster (Optional for Phase 1 health endpoints)

---

### 1. Repository Setup

```bash
git clone <repository-url>
cd civic-ai
```

---

### 2. Environment Configuration

Copy the example environment files for each service:

```bash
# Root
cp .env.example .env

# Frontend
cp frontend/.env.example frontend/.env

# Backend
cp backend/.env.example backend/.env

# AI Service
cp ai-service/.env.example ai-service/.env
```

---

### 3. Frontend Service Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at `http://localhost:5173`.

---

### 4. Backend Service Setup

```bash
cd backend
npm install
npm start
# or npm run dev for auto-reload
```

Backend will run at `http://localhost:5000`.

---

### 5. AI Microservice Setup

```bash
cd ai-service

# (Optional) Create virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python main.py
# or: python -m uvicorn main:app --port 8000 --reload
```

AI Service will run at `http://localhost:8000`.

---

## 🔍 Verification & Health Checks

Verify that all microservices are operating normally:

### Backend Health Check
```bash
curl http://localhost:5000/health
```
**Expected Response (200 OK):**
```json
{
  "status": "ok",
  "service": "backend",
  "timestamp": "2026-08-30T01:00:00.000Z",
  "uptimeSeconds": 15,
  "database": {
    "status": "disconnected",
    "configuredUri": "set"
  },
  "environment": "development"
}
```

### AI Microservice Health Check
```bash
curl http://localhost:8000/health
```
**Expected Response (200 OK):**
```json
{
  "status": "ok",
  "service": "ai-service",
  "timestamp": "2026-08-30T01:00:00.000Z",
  "modules": {
    "classification": "mock_ready",
    "priority": "mock_ready",
    "duplicate_detection": "mock_ready"
  }
}
```

---

## 🔑 SIH Demo Accounts & Credentials

For local demonstration and testing of the complete Golden Flow, use the following pre-configured demo credentials:

| Portal / Role | Email | Password | Assigned Department / Access |
| :--- | :--- | :--- | :--- |
| **Citizen Portal** | `citizen@civic.ai` | `CivicAI@2026` | Issue reporting, OpenStreetMap location capture, status tracking |
| **Authority Portal (Roads)** | `roads.authority@civic.ai` | `CivicAI@2026` | `Roads & Public Works Department` (Accept, Resolve complaints) |
| **Authority Portal (Sanitation)** | `sanitation.authority@civic.ai` | `CivicAI@2026` | `Solid Waste & Sanitation Department` (Department isolated) |
| **Admin Control Center** | `admin@civic.ai` | `CivicAI@2026` | Global system monitoring, operational analytics, city GIS map |

---

## 📋 Development Phases Status

- [x] **Phase 1 — Architecture & Project Setup** (Completed)
- [x] **Phase 2 — Frontend Foundation** (Completed)
- [x] **Phase 3 — Backend & Database** (Completed)
- [x] **Phase 4 — AI Service Integration** (Completed)
- [x] **Phase 5 — GIS & OpenStreetMap Foundation** (Completed)
- [x] **Phase 6 — Authority Portal** (Completed)
- [x] **Phase 7 — Admin Portal** (Completed)
- [x] **Phase 8 — End-to-End System Integration** (Completed)
- [x] **Phase 9 — Testing & SIH Demo Preparation** (Completed)
