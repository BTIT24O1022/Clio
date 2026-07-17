# System Architecture

Version: 1.0
Status: Active
Purpose: Defines the architectural design, component responsibilities, service boundaries, communication patterns, and infrastructure for the AI Meeting Memory Agent.

---

# Architecture Overview

The AI Meeting Memory Agent follows a modern cloud-native, event-driven SaaS architecture.

The platform separates responsibilities into independent layers to maximize scalability, maintainability, and security.

```
                    Users
                       │
                Next.js Frontend
                       │
               Next.js API Layer
                       │
          Authentication & Validation
                       │
               n8n Workflow Engine
                       │
              AI Processing Layer
                       │
          Structured Knowledge Layer
                       │
           Supabase PostgreSQL
                       │
          Notifications & Dashboard
```

---

# Architectural Principles

The system follows these principles.

- Multi-tenant by design
- Event-driven processing
- Stateless backend services
- AI-first architecture
- Server-side security
- Layered architecture
- Modular AI agents
- Organization-scoped data
- Asynchronous workflows
- Independent service boundaries

---

# Architecture Layers

## 1. Client Layer

Responsibilities

- User authentication
- Dashboard
- Room management
- Transcript upload
- Meeting timeline
- Task board
- Preparation brief
- Participant profiles

Technology

- Next.js
- React
- Tailwind CSS
- Shadcn UI

The client never communicates directly with:

- n8n
- Gemini
- Database using service credentials

All requests pass through the API layer.

---

## 2. Application Layer

Responsibilities

- Authentication
- Authorization
- Organization validation
- Request validation
- API orchestration
- Context building

Technology

- Next.js API Routes

Responsibilities

- Verify JWT
- Verify organization membership
- Build AI context
- Trigger workflows
- Return processed data

---

## 3. Workflow Layer

Technology

- n8n

Responsibilities

- Receive transcript
- Execute AI pipeline
- Coordinate agents
- Update memory
- Schedule notifications
- Retry failed workflows

Internal workflow modules

- Transcript Processing
- Prompt Builder
- AI Request
- Output Validation
- Memory Update
- Scheduler
- Notifications

This layer contains no business UI logic.

---

## 4. AI Layer

Primary Model

Google Gemini

Responsibilities

- Knowledge extraction
- Structured JSON generation
- Decision reasoning
- Participant understanding
- Meeting preparation
- Natural language search

The AI never directly queries the database.

Historical context is supplied by the Application Layer.

---

## 5. Data Layer

Technology

Supabase PostgreSQL

Responsibilities

- Persistent storage
- Organization isolation
- Relationship management
- Realtime updates

Primary entities

- Organizations
- Users
- Memberships
- Rooms
- Meetings
- Transcripts
- Tasks
- Decisions
- Risks
- Participant Profiles
- Knowledge Memories
- Meeting Briefs
- Notifications
- Scheduler Jobs

Storage

Supabase Storage

Stores

- Transcript files
- Attachments
- Future recordings

---

## 6. Notification Layer

Channels

- Slack
- Discord
- Email

Triggered from

- Scheduler
- Task reminders
- Meeting preparation
- Workflow completion

---

# Component Responsibilities

## Frontend

Responsible for

- Rendering UI
- User interactions
- API requests
- Displaying AI insights

Never responsible for

- Business logic
- AI reasoning
- Workflow execution

---

## API Layer

Responsible for

- Authentication
- Validation
- Context construction
- Workflow invocation

Never responsible for

- Long-running AI processing

---

## n8n

Responsible for

- Workflow orchestration
- AI coordination
- Scheduling
- Automation

Never responsible for

- User authentication

---

## Gemini

Responsible for

- Reasoning
- Extraction
- Generation

Never responsible for

- Persistence
- Authorization

---

## Supabase

Responsible for

- Storage
- Security
- RLS
- Authentication

Never responsible for

- AI reasoning

---

# Communication Flow

```
User

↓

Next.js Frontend

↓

Next.js API

↓

JWT Validation

↓

Organization Validation

↓

n8n Workflow

↓

Prompt Construction

↓

Gemini

↓

Structured JSON

↓

Validation

↓

Supabase

↓

Realtime Dashboard Update

↓

Notification Service
```

---

# Service Boundaries

Frontend

↓

REST API

↓

Workflow Engine

↓

AI Provider

↓

Database

↓

Notification Providers

Each service should remain independently deployable.

---

# Security Model

Authentication

- Supabase Auth

Authorization

- JWT
- Organization membership

Data Isolation

- Row Level Security

Secrets

- Server only
- Environment variables

API Security

- All endpoints authenticated
- Rate limiting
- Request validation

Webhook Security

- Signed requests
- Secret verification

---

# Data Ownership

Frontend owns

- Presentation

API owns

- Validation

n8n owns

- Workflow orchestration

Gemini owns

- AI reasoning

Supabase owns

- Persistence

Notifications own

- Delivery

No component should violate ownership boundaries.

---

# Scaling Strategy

Frontend

Horizontal scaling using Vercel.

API

Stateless instances.

n8n

Independent worker scaling.

Database

Managed PostgreSQL.

AI

External managed service.

Notifications

Independent providers.

---

# Failure Handling

Workflow failure

- Retry

Gemini failure

- Retry
- Fallback model (future)

Database failure

- Transaction rollback

Notification failure

- Retry queue

Duplicate transcript

- Deduplicate before processing

---

# Future Expansion

Planned integrations

- Google Meet
- Zoom
- Microsoft Teams
- Google Calendar
- Outlook
- GitHub
- Jira
- Notion
- MCP-compatible enterprise tools

The architecture should support additional AI agents without changing existing service boundaries.

---

# Related Documents

- 00-project-context.md
- 01-requirements.md
- 03-workflows.md
- 04-database.md
- 05-api.md
- 06-ai.md
- 07-ui.md
- 08-rules.md
- 09-roadmap.md