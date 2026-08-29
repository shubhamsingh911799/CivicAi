# SIH_CivicAI_Master_Spec.md

# CivicAI — Smart Civic Issue Reporting & Resolution Platform

**SIH Problem Statement:** PS 18 — Smart Civic Issue Reporting Platform
**Theme:** Smart Governance
**Document Status:** FROZEN — Product Master Specification
**Version:** 1.0
**Purpose:** Single source of truth for CivicAI product requirements, architecture decisions, feature scope, and development phases.

---

## 1. Product Overview

**CivicAI** is an AI-powered civic issue reporting and resolution platform that connects citizens with the appropriate government departments.

A citizen can report a civic issue using:

* Photograph
* Description
* GPS location

CivicAI processes the complaint and automatically:

**Identify → Prioritize → Detect Duplicate → Route → Track → Resolve → Escalate**

The goal is to reduce manual complaint classification, improve department routing, identify recurring civic problems, and provide transparent complaint tracking.

---

# 2. Core Product Goal

The primary goal is to demonstrate a complete, working civic complaint lifecycle.

### Golden Demo Flow

```text
Citizen
   ↓
Upload Pothole Photo
   ↓
Capture GPS Location
   ↓
Enter Description
   ↓
AI Detects Pothole
   ↓
Confidence Score
   ↓
Priority Generated
   ↓
Duplicate Detection
   ↓
Department Automatically Assigned
   ↓
Authority Receives Complaint
   ↓
Authority Updates Status
   ↓
Citizen Tracks Complaint
   ↓
SLA Breach
   ↓
Escalation
```

This flow has the highest priority for the SIH prototype.

---

# 3. Product Principles

1. **End-to-end functionality over feature quantity**
2. **AI should assist decision-making, not unnecessarily block the workflow**
3. **Every complaint must be traceable**
4. **Department routing should be location-aware**
5. **Duplicate complaints should be detected before unnecessary work is created**
6. **SLA violations should trigger escalation**
7. **Citizen should always be able to see complaint status**
8. **Existing functionality must not be broken when adding new features**
9. **Architecture should remain modular so AI models can be upgraded later**
10. **Prototype complexity should remain appropriate for SIH demonstration**

---

# 4. User Roles

## 4.1 Citizen

Capabilities:

* Register
* Login
* Report civic issue
* Upload/capture photo
* Provide description
* Capture GPS location
* Adjust location manually
* View AI analysis
* Submit complaint
* View complaints
* Track complaint status
* Receive notifications
* View complaint history
* View profile

---

## 4.2 Authority / Department Officer

Capabilities:

* Login
* View assigned complaints
* Filter complaints
* View complaint details
* View uploaded evidence
* View location
* View AI classification
* View priority
* Accept complaint
* Mark complaint as In Progress
* Resolve complaint
* Add resolution note
* Upload optional resolution photo
* View completion timestamp
* Receive notifications

Authorities should primarily see complaints assigned to their department/jurisdiction.

---

## 4.3 Admin

Admin has system-wide access.

Capabilities:

* Dashboard
* View all complaints
* View complaint details
* Monitor departments
* Monitor SLA
* Manage escalations
* Review duplicates
* View city complaint map
* View hotspots
* View analytics
* Manage routing configuration
* Monitor system activity

---

# 5. Citizen Application

## 5.1 Landing Page

Sections:

* CivicAI introduction
* Hero section
* "Report an Issue" CTA
* How It Works
* Issue Categories
* Impact Statistics
* Login
* Register

---

# 6. Citizen Dashboard

Dashboard should provide a quick overview.

Example:

```text
Welcome, Citizen

Total Reports       12
Pending              3
In Progress          4
Resolved             5

[ + Report New Issue ]

Recent Complaints
```

Dashboard should provide access to:

* New complaint
* Recent complaints
* Complaint statistics
* Notifications
* Profile

---

# 7. Report Issue Flow

## Step 1 — Capture / Upload Photo

Citizen can:

* Capture image
* Upload image

The image becomes evidence for AI analysis.

---

## Step 2 — Location

System should:

* Request current GPS location
* Display coordinates
* Display location on map
* Allow manual location adjustment

Required data:

```text
Latitude
Longitude
Human-readable location
```

---

## Step 3 — Description

Citizen enters a short description.

Example:

```text
There is a large pothole near the college road.
```

---

## Step 4 — AI Analysis

Backend sends relevant complaint information to the AI service.

Expected result:

```text
AI ANALYSIS

Issue: Pothole
Confidence: 94%

Severity: High
Priority: P1

Location: XYZ

Responsible Department:
Road Maintenance
```

Citizen can review the analysis before final submission.

---

# 8. Complaint Categories

Initial supported categories:

1. Pothole
2. Garbage
3. Waterlogging
4. Streetlight
5. Other

The architecture must allow additional categories to be added later.

---

# 9. Complaint Model

Every complaint should have a unique identifier.

Example:

```text
CIV1024
```

Conceptual complaint information:

```text
Complaint ID
Citizen
Image
Description
Issue Type
AI Confidence
Priority
Latitude
Longitude
Location
Department
Status
Duplicate Information
SLA
Created Timestamp
Updated Timestamp
Resolution Information
Escalation Information
```

Exact database schema will be defined in `PROJECT_CONTEXT.md`.

---

# 10. Complaint Status Lifecycle

Primary status flow:

```text
Pending
   ↓
Assigned
   ↓
In Progress
   ↓
Resolved
```

Exception paths:

```text
Pending / Assigned / In Progress
          ↓
       SLA Breach
          ↓
       Escalated
```

A complaint may also be marked as a duplicate according to the duplicate-management workflow.

---

# 11. My Complaints

Citizen should see complaint cards.

Example:

```text
#CIV1024

Pothole

📍 Thatipur

🔴 High Priority

Status: In Progress

[Track Complaint]
```

Filters:

* All
* Pending
* In Progress
* Resolved
* Escalated

---

# 12. Complaint Details & Tracking

Complaint details should contain:

* Complaint ID
* Original image
* Issue type
* Priority
* Location
* Assigned department
* Current status
* Timeline
* Duplicate information
* SLA information
* Resolution information

Example timeline:

```text
✓ Complaint Submitted
✓ AI Analysis Completed
✓ Department Assigned
● Work In Progress
○ Resolution
```

The timeline should update as the complaint progresses.

---

# 13. Duplicate Detection

CivicAI should identify potentially duplicate complaints.

Comparison inputs:

* Image
* Location
* Issue type
* Description

Example:

```text
Complaint #1024
Pothole
Location: 26.2183, 78.1828

          ↕

Complaint #1089
Pothole
Nearby Location

Similarity: 92%
```

System result:

```text
Possible duplicate detected.
```

Admin/authorized authority can:

* Merge
* Keep Separate

Duplicate detection must not automatically destroy or permanently remove a citizen complaint without an appropriate decision workflow.

---

# 14. AI Engine

The initial AI engine has four responsibilities.

## 14.1 Issue Classification

Input:

```text
Image + Text
```

Output:

```text
Issue Type
Confidence Score
```

Example:

```text
Pothole
94% confidence
```

---

## 14.2 Priority Generation

Priority can consider:

* Issue severity
* Public impact
* Location
* Recurrence
* Potential risk
* Complaint context

Initial priority levels:

```text
P1 — Critical / Highest
P2 — High
P3 — Medium
P4 — Low
```

The exact scoring formula can evolve during implementation.

---

## 14.3 Duplicate Detection

Inputs:

```text
Image similarity
+
Location proximity
+
Issue type
+
Description similarity
```

Output:

```text
Similarity Score
Possible Duplicate
```

---

## 14.4 AI Architecture

AI functionality should be isolated behind the FastAPI service.

This allows:

* Mock AI during early development
* Rule-based inference for prototype
* Computer Vision models later
* NLP models later
* Improved duplicate detection later

The main Node.js backend should not be tightly coupled to a specific ML model.

---

# 15. GIS Engine

CivicAI uses location information for:

* Complaint visualization
* Area identification
* Jurisdiction determination
* Department routing
* Hotspot detection
* Duplicate proximity checks

Proposed map technology:

**OpenStreetMap**

The system should maintain latitude and longitude as the core location data.

---

# 16. Department Routing

Conceptual routing:

```text
Issue Type
+
GPS Location
+
Jurisdiction
        ↓
Responsible Department
```

Example:

```text
Pothole
+
Location
        ↓
Road Maintenance
```

Routing rules should be configurable rather than hardcoded throughout the application.

---

# 17. Authority Portal

## Authority Dashboard

Example:

```text
Road Maintenance

Assigned        84
Pending         21
In Progress     32
Resolved        31
Escalated        4
```

Authority should receive relevant complaints.

Example:

```text
#CIV1024

Pothole
High Priority
📍 Location

AI Confidence: 94%

[View Details]
```

---

# 18. Authority Complaint Actions

Primary workflow:

```text
Assigned
   ↓
Accept
   ↓
In Progress
   ↓
Resolved
```

On resolution:

* Resolution note
* Optional before/after photo
* Completion timestamp

Resolution information should become visible to the citizen.

---

# 19. Admin Dashboard

Admin is the system control center.

Overview metrics:

```text
Total Complaints       1,248
Pending                  312
In Progress              426
Resolved                 510
Escalated                 18
High Priority             47
```

Numbers above are UI examples, not fixed production values.

---

# 20. Admin City Map

Map should visualize complaints.

Suggested representation:

```text
🔴 High Priority
🟠 Medium
🟢 Low
```

Filters:

### Issue

* Pothole
* Garbage
* Waterlogging
* Streetlight
* Other

### Status

* Pending
* In Progress
* Resolved
* Escalated

Additional filters can be introduced later.

---

# 21. Hotspot Detection

CivicAI should identify areas with unusually high concentrations of similar complaints.

Example:

```text
Pothole Hotspot — Thatipur

47 reports within nearby area
```

Purpose:

* Identify recurring civic problems
* Help authorities prioritize resources
* Provide useful administrative analytics

The initial implementation can use a practical proximity/count-based approach rather than requiring advanced geospatial ML.

---

# 22. Escalation System

Every complaint should have an SLA.

Conceptual workflow:

```text
Assigned
   ↓
In Progress
   ↓
SLA Deadline
   ↓
SLA Exceeded?
   ↓
 YES
   ↓
Reminder
   ↓
Escalated
   ↓
Higher Authority
```

Admin should be able to identify SLA breaches.

Example:

```text
⚠️ Escalated

#CIV1024
Pothole

SLA: Breached
Department: Road Maintenance

[Escalate]
```

Exact SLA durations will be configurable.

---

# 23. Notifications

Firebase is the proposed notification technology.

## Citizen notifications

Examples:

```text
Complaint submitted successfully.
Complaint assigned to Road Department.
Complaint status changed to In Progress.
Complaint resolved.
Complaint escalated.
```

## Authority notifications

Examples:

```text
New high-priority complaint assigned.
SLA deadline approaching.
Complaint escalated.
```

## Admin notifications

Examples:

```text
5 complaints have crossed SLA.
Multiple complaints detected in a hotspot.
```

Notification architecture should allow additional channels later.

---

# 24. Authentication & Authorization

The system must support role-based access.

Roles:

```text
Citizen
Authority
Admin
```

Users must only access functionality permitted for their role.

Examples:

* Citizen cannot access admin dashboard.
* Authority should only access authorized complaints.
* Admin can access system-wide information.

Authentication implementation details will be defined during backend development.

---

# 25. Technology Stack

## Frontend

```text
React.js
```

Responsibilities:

* UI
* Routing
* Forms
* Dashboards
* Maps
* Complaint tracking
* API integration

---

## Backend

```text
Node.js
Express.js
```

Responsibilities:

* Authentication
* Authorization
* Complaint APIs
* Business logic
* Department routing
* SLA handling
* Notification orchestration
* Database interaction
* AI-service integration

---

## Database

```text
MongoDB
```

Primary data:

* Users
* Complaints
* Departments
* Notifications
* SLA information
* Duplicate relationships
* Resolution records

---

## AI Service

```text
Python
FastAPI
```

Responsibilities:

* Image classification
* Text/NLP processing
* Confidence scoring
* Priority support
* Duplicate detection

---

## GIS

```text
OpenStreetMap
```

Responsibilities:

* Maps
* Location visualization
* Geographic context

---

## Notifications

```text
Firebase
```

---

# 26. High-Level Architecture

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
                 │   Node.js + Express    │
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
                              └──────┬───────┘
                                     │
                           ┌─────────┼─────────┐
                           ▼         ▼         ▼
                          CV        NLP    Duplicate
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

# 27. Application Pages

## Public

```text
Landing
About / How It Works
Login
Register
```

## Citizen

```text
Dashboard
Report Issue
My Complaints
Complaint Details
Notifications
Profile
```

## Authority

```text
Authority Dashboard
Assigned Complaints
Complaint Details
Resolution
```

## Admin

```text
Admin Dashboard
All Complaints
Map / Hotspots
Departments
Escalations
Analytics
Duplicate Management
```

---

# 28. MVP Scope

The SIH MVP must prioritize the following:

### Citizen

* Registration/Login
* Report issue
* Photo upload
* GPS
* Description
* AI analysis
* Complaint submission
* Complaint tracking

### AI

* Classification
* Confidence
* Priority
* Duplicate detection

### Authority

* Login
* Assigned complaints
* View complaint
* Update status
* Resolve complaint

### Admin

* Dashboard
* Complaint overview
* Map
* Duplicate management
* Escalations
* Basic analytics

### System

* Department routing
* SLA
* Notifications

---

# 29. Out of Scope for Initial MVP

The following should not delay the golden flow:

* Advanced predictive analytics
* Fully autonomous government workflows
* Complex AI model training pipelines
* Large-scale production infrastructure
* Advanced social features
* Citizen-to-citizen messaging
* Excessively complex gamification
* Large number of issue categories
* Highly sophisticated GIS analysis
* Complex multi-level government hierarchy

These may be considered after the core prototype works.

---

# 30. Development Strategy

Development will be divided into phases.

## Phase 1 — Architecture & Project Setup

Goals:

* Repository structure
* Frontend setup
* Backend setup
* AI-service setup
* Database connection
* Environment configuration
* Base documentation

---

## Phase 2 — Frontend Foundation

Goals:

* React application
* Routing
* Shared layout
* Authentication UI
* Citizen dashboard
* Report issue UI
* Complaint UI

---

## Phase 3 — Backend & Database

Goals:

* Express server
* MongoDB integration
* User model
* Complaint model
* Authentication
* Complaint APIs
* Role-based authorization

---

## Phase 4 — AI Service

Goals:

* FastAPI service
* Classification interface
* Confidence output
* Priority interface
* Duplicate detection interface

Initially, mock/rule-based inference is acceptable for integration.

---

## Phase 5 — GIS

Goals:

* Map integration
* GPS
* Location display
* Manual location adjustment
* Department routing
* Basic hotspot detection

---

## Phase 6 — Authority Portal

Goals:

* Authority dashboard
* Assigned complaints
* Complaint details
* Status workflow
* Resolution

---

## Phase 7 — Admin Portal

Goals:

* Admin dashboard
* All complaints
* Map
* Hotspots
* Escalations
* Duplicate management
* Analytics

---

## Phase 8 — Integration

The complete golden flow must work:

```text
Citizen
→ Report
→ AI
→ Priority
→ Duplicate
→ Routing
→ Authority
→ Status
→ Resolution
→ Citizen Tracking
→ SLA
→ Escalation
```

---

## Phase 9 — Testing & SIH Demo

Goals:

* End-to-end testing
* Role testing
* API testing
* Error handling
* UI polish
* Demo data
* Demo account preparation
* Golden-flow rehearsal
* Bug fixing

---

# 31. Definition of Done — Golden Flow

The prototype is considered successfully integrated when:

* [ ] Citizen can log in
* [ ] Citizen can upload a pothole image
* [ ] GPS location can be captured
* [ ] Citizen can provide description
* [ ] AI returns pothole classification
* [ ] AI returns confidence
* [ ] Priority is generated
* [ ] Duplicate check runs
* [ ] Department is automatically assigned
* [ ] Complaint is stored
* [ ] Authority can see the complaint
* [ ] Authority can accept it
* [ ] Authority can mark it In Progress
* [ ] Authority can resolve it
* [ ] Resolution is stored
* [ ] Citizen can see status updates
* [ ] SLA can be breached
* [ ] Complaint can be escalated
* [ ] Admin can monitor the complaint

---

# 32. Important Architectural Decisions

These decisions are considered frozen unless explicitly changed.

### Decision 1

Core frontend:

```text
React.js
```

### Decision 2

Core backend:

```text
Node.js + Express.js
```

### Decision 3

Primary database:

```text
MongoDB
```

### Decision 4

AI is separated into:

```text
Python + FastAPI
```

### Decision 5

GIS/map foundation:

```text
OpenStreetMap
```

### Decision 6

Notifications:

```text
Firebase
```

### Decision 7

AI service must remain independently replaceable.

### Decision 8

The golden pothole-reporting journey has the highest development priority.

### Decision 9

New features must not unnecessarily modify existing architecture.

### Decision 10

Implementation details belong in `PROJECT_CONTEXT.md`; this document remains product-level.

---

# 33. Change Management

The master specification should not be casually modified during implementation.

Any major change should be recorded under:

```text
IMPORTANT DECISIONS
```

with:

```text
Decision
Reason
Date
Impact
```

Minor implementation details do not need to modify this document.

---

# 34. Project Documentation System

CivicAI will use three levels of documentation.

## Master Specification

```text
docs/SIH_CivicAI_Master_Spec.md
```

Contains:

* Product vision
* Requirements
* Features
* Scope
* Architecture decisions
* Development phases

---

## Project Context

```text
PROJECT_CONTEXT.md
```

Contains:

* Current implementation
* Folder structure
* Database schemas
* API contracts
* Environment variables
* Ports
* Authentication implementation
* Current status
* Known issues
* Coding rules
* Integration details

This is the primary context file for coding agents.

---

## Phase Handoff

Example:

```text
docs/HANDOFF_PHASE_3.md
```

Contains:

* Completed work
* Current work
* Remaining work
* Known bugs
* Current environment
* Next task

This is used when moving to a fresh development chat.

---

# 35. Coding-Agent Operating Rule

Coding agents such as Antigravity should follow this principle:

```text
Read PROJECT_CONTEXT.md first.

Inspect the existing codebase before making changes.

Do not assume that a requested feature requires a new architecture.

Preserve existing functionality unless explicitly required.

Do not rewrite working modules unnecessarily.

Before modifying files, identify the files that need to change.

After implementation, test the affected flow.

Report:
1. Files changed
2. What was implemented
3. Tests performed
4. Issues found
5. Remaining work
```

---

# 36. Fresh Chat Workflow

When a conversation becomes large:

```text
Current Chat
     ↓
Create Handoff
     ↓
Update PROJECT_CONTEXT.md
     ↓
Start Fresh Chat
     ↓
Provide Master Spec
+
Latest Handoff
+
PROJECT_CONTEXT.md
     ↓
Continue Development
```

The objective is to avoid reconstructing the project from hundreds of previous messages.

---

# 37. Product Success Criteria

CivicAI should demonstrate the following value:

### For Citizens

* Easy reporting
* Transparent tracking
* Faster routing
* Status visibility

### For Authorities

* Relevant complaints
* AI-assisted classification
* Geographic context
* Priority awareness
* SLA monitoring

### For Administrators

* System-wide visibility
* Hotspot identification
* Duplicate reduction
* Escalation monitoring
* Analytics

---

# 38. Final Product Vision

CivicAI transforms civic complaint handling from:

```text
Manual Report
     ↓
Manual Classification
     ↓
Manual Routing
     ↓
Delayed Action
     ↓
Limited Visibility
```

into:

```text
Citizen Report
     ↓
AI Classification
     ↓
Priority
     ↓
Duplicate Detection
     ↓
GIS-Based Routing
     ↓
Department Action
     ↓
Real-Time Tracking
     ↓
SLA Monitoring
     ↓
Escalation
     ↓
Resolution
```

---

# 39. Current Project Status

```text
Product Blueprint        ✅ Frozen
Master Specification     ✅ Version 1.0
Architecture Direction   ✅ Frozen
Golden Flow              ✅ Defined

Phase 1                  ⏳ Not Started
Phase 2                  ⏳ Not Started
Phase 3                  ⏳ Not Started
Phase 4                  ⏳ Not Started
Phase 5                  ⏳ Not Started
Phase 6                  ⏳ Not Started
Phase 7                  ⏳ Not Started
Phase 8                  ⏳ Not Started
Phase 9                  ⏳ Not Started
```

---

# 40. Master Rule

> **Build the smallest reliable system that demonstrates the complete CivicAI golden flow.**

Do not sacrifice the working end-to-end journey merely to increase the number of features.

**CivicAI MVP priority:**

```text
WORKING GOLDEN FLOW
        >
FEATURE COUNT
        >
ADVANCED AI
        >
EXTRA POLISH
```

---

**END OF MASTER SPECIFICATION**
