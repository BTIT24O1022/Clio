# API Specification

Version: 1.0
Status: Active
Purpose: Defines all backend API endpoints, request/response contracts, authentication requirements, validation rules, and webhook interfaces for the AI Meeting Memory Agent.

---

# API Overview

Backend Framework

- Next.js App Router
- Route Handlers
- TypeScript

Base URL

/api

Authentication

Supabase JWT

Authorization

Organization Membership

Content Type

application/json

File Upload

multipart/form-data

---

# API Design Principles

- RESTful endpoints
- Stateless requests
- JWT authentication
- Organization scoped
- Validation before business logic
- Consistent response format
- Idempotent where appropriate
- Async operations for AI workflows

---

# Standard Response Format

Success

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

Error

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request"
  }
}
```

---

# Authentication

Every endpoint except authentication requires

Authorization

Bearer JWT

Invalid JWT

401 Unauthorized

Missing Organization Membership

403 Forbidden

---

# Organizations

## Create Organization

POST

/api/organizations

Request

```json
{
  "name": "Acme Corp"
}
```

Response

Organization object

---

## List Organizations

GET

/api/organizations

Returns organizations accessible by current user.

---

## Get Organization

GET

/api/organizations/:organizationId

---

## Update Organization

PATCH

/api/organizations/:organizationId

---

## Delete Organization

DELETE

/api/organizations/:organizationId

Soft delete.

---

# Members

## Invite Member

POST

/api/organizations/:organizationId/members

---

## List Members

GET

/api/organizations/:organizationId/members

---

## Update Member Role

PATCH

/api/members/:memberId

---

## Remove Member

DELETE

/api/members/:memberId

---

# Rooms

## Create Room

POST

/api/rooms

Request

```json
{
  "organizationId": "...",
  "name": "...",
  "description": "...",
  "goal": "...",
  "aiInstruction": "..."
}
```

---

## List Rooms

GET

/api/rooms

Supports

organizationId

---

## Get Room

GET

/api/rooms/:roomId

---

## Update Room

PATCH

/api/rooms/:roomId

---

## Archive Room

DELETE

/api/rooms/:roomId

---

# Meetings

## Create Meeting

POST

/api/meetings

---

## List Meetings

GET

/api/meetings

Filters

roomId

status

date

---

## Get Meeting

GET

/api/meetings/:meetingId

---

## Update Meeting

PATCH

/api/meetings/:meetingId

---

# Transcript Upload

## Upload Transcript

POST

/api/transcripts/upload

Content-Type

multipart/form-data

Accepts

- txt
- md
- pdf (future)

Returns

Transcript ID

Processing Status

---

## Upload Raw Text

POST

/api/transcripts/text

```json
{
  "meetingId": "...",
  "transcript": "..."
}
```

---

## Get Transcript

GET

/api/transcripts/:transcriptId

---

# AI Processing

## Start Processing

POST

/api/ai/process

Starts asynchronous workflow.

Response

```json
{
  "workflowId": "...",
  "status": "PROCESSING"
}
```

---

## Get Workflow Status

GET

/api/ai/workflows/:workflowId

Returns

Queued

Running

Completed

Failed

---

## Retry Workflow

POST

/api/ai/workflows/:workflowId/retry

---

# Tasks

## List Tasks

GET

/api/tasks

Supports filters

roomId

meetingId

participantId

status

priority

---

## Update Task

PATCH

/api/tasks/:taskId

---

## Complete Task

POST

/api/tasks/:taskId/complete

---

## Delete Task

DELETE

/api/tasks/:taskId

---

# Decisions

## List Decisions

GET

/api/decisions

---

## Get Decision

GET

/api/decisions/:decisionId

---

## Update Decision

PATCH

/api/decisions/:decisionId

---

# Risks

GET

/api/risks

PATCH

/api/risks/:riskId

---

# Participant Profiles

GET

/api/participants

GET

/api/participants/:participantId

PATCH

/api/participants/:participantId

---

# Knowledge Memory

GET

/api/memory

Supports

organization

room

participant

meeting

---

## Search Memory

POST

/api/memory/search

```json
{
  "query": "Authentication discussion"
}
```

Returns semantic results.

---

# Meeting Briefs

GET

/api/briefs/:meetingId

---

POST

/api/briefs/regenerate

Regenerates AI preparation brief.

---

# Scheduler

GET

/api/scheduler

---

POST

/api/scheduler/propose

---

POST

/api/scheduler/approve

---

POST

/api/scheduler/reject

---

# Notifications

GET

/api/notifications

---

POST

/api/notifications/send

Internal endpoint.

---

# Activity Log

GET

/api/activity

Supports filters

entity

user

date

---

# Dashboard

GET

/api/dashboard

Returns

- Recent Meetings
- Pending Tasks
- Risks
- Decisions
- Upcoming Meetings
- AI Brief
- Notifications

---

# Search

POST

/api/search

Searches

Meetings

Tasks

Decisions

Participants

Knowledge

---

# Webhooks

## n8n Processing

POST

/api/webhooks/n8n

Authenticated webhook.

---

## Scheduler Callback

POST

/api/webhooks/scheduler

---

## Notification Callback

POST

/api/webhooks/notifications

---

# Validation Rules

Every endpoint validates

- JWT
- Organization Membership
- Required fields
- UUID format
- Ownership
- Payload schema

---

# Error Codes

400

Bad Request

401

Unauthorized

403

Forbidden

404

Not Found

409

Conflict

422

Validation Error

429

Rate Limited

500

Internal Error

503

AI Service Unavailable

---

# Future APIs

Google Meet

/api/integrations/google-meet

Zoom

/api/integrations/zoom

Microsoft Teams

/api/integrations/teams

Google Calendar

/api/integrations/calendar

GitHub

/api/integrations/github

Jira

/api/integrations/jira

Notion

/api/integrations/notion

MCP

/api/mcp

---

# API Rules

- Never expose service-role keys.
- Every endpoint requires authentication except auth callbacks.
- Every query is organization scoped.
- AI processing is asynchronous.
- Long-running operations return workflow IDs.
- Validate payloads before business logic.
- Never call n8n directly from the frontend.
- Never expose Gemini API keys.
- Return consistent response format.
- Log all write operations.

---

# Related Documents

00-project-context.md

01-requirements.md

02-architecture.md

03-workflows.md

04-database.md

06-ai.md

07-ui.md

08-rules.md

09-roadmap.md