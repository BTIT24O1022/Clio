# Requirements Specification

Version: 1.0
Status: Active
Purpose: Defines all functional and non-functional requirements for the AI Meeting Memory Agent.

---

# Scope

This document defines the system requirements for the MVP and establishes the foundation for future enterprise features.

The AI Meeting Memory Agent is an enterprise SaaS platform that transforms meetings into persistent organizational memory. The platform extracts structured knowledge from meeting transcripts, stores long-term context, and generates AI-powered meeting preparation briefs.

---

# Functional Requirements

## Authentication

### FR-001

The system shall allow users to authenticate using Supabase Authentication.

Priority: High

---

### FR-002

The system shall support secure user sessions.

Priority: High

---

### FR-003

Every authenticated request shall include a valid JWT.

Priority: High

---

## Organization Management

### FR-010

Users shall be able to create organizations.

---

### FR-011

Organizations shall contain multiple members.

---

### FR-012

Organizations shall contain multiple project rooms.

---

### FR-013

Organization data shall be isolated using Row Level Security.

---

## Room Management

### FR-020

Users shall create project rooms.

---

### FR-021

Each room shall belong to exactly one organization.

---

### FR-022

Each room shall maintain meeting history.

---

## Meeting Management

### FR-030

Users shall upload meeting transcripts.

---

### FR-031

The system shall support future live meeting ingestion.

---

### FR-032

Each meeting shall belong to one room.

---

### FR-033

Meetings shall maintain version history.

---

## AI Processing

### FR-040

The system shall automatically process every uploaded transcript.

---

### FR-041

The AI shall generate:

- Summary
- Action Items
- Decisions
- Deadlines
- Risks
- Blockers
- Participant Updates
- Relationship Insights

---

### FR-042

AI outputs shall be structured JSON.

---

### FR-043

AI outputs shall be validated before database persistence.

---

## Memory

### FR-050

The system shall maintain participant memory.

---

### FR-051

The system shall maintain project memory.

---

### FR-052

The system shall maintain organization memory.

---

### FR-053

Historical context shall be retrieved before every AI reasoning step.

---

### FR-054

Knowledge shall accumulate instead of replacing previous memories.

---

## Decision Intelligence

### FR-060

The system shall record architectural and business decisions.

---

### FR-061

Decisions shall include rationale.

---

### FR-062

Decisions shall remain searchable.

---

## Task Management

### FR-070

Tasks shall be extracted automatically.

---

### FR-071

Tasks shall have owners.

---

### FR-072

Tasks shall include deadlines when available.

---

### FR-073

Task status shall be trackable.

---

## Meeting Preparation

### FR-080

The AI shall generate preparation briefs before meetings.

---

### FR-081

Preparation briefs shall include:

- Executive Summary
- Pending Tasks
- Missed Deadlines
- Risks
- Previous Decisions
- Suggested Agenda
- Participant Updates

---

### FR-082

Preparation briefs shall use historical context.

---

## Scheduler

### FR-090

The system shall recommend the next meeting.

---

### FR-091

Team leaders shall approve scheduling.

---

### FR-092

The system shall support automatic reminders.

---

## Notifications

### FR-100

Notifications shall support:

- Slack
- Discord
- Email

---

### FR-101

Reminder notifications shall include AI preparation briefs.

---

## Search

### FR-110

Users shall search organizational knowledge.

---

### FR-111

Users shall search historical decisions.

---

### FR-112

Users shall search participant profiles.

---

## Dashboard

### FR-120

Dashboard shall display:

- Meeting Timeline
- Tasks
- Risks
- Decisions
- AI Brief
- Team Updates

---

# Non-Functional Requirements

## Security

### NFR-001

All data shall be organization scoped.

---

### NFR-002

Every database query shall obey Row Level Security.

---

### NFR-003

Secrets shall never reach the frontend.

---

### NFR-004

Frontend shall never communicate directly with n8n.

---

### NFR-005

AI shall never query unrestricted database data.

---

## Performance

### NFR-010

Transcript processing should complete within acceptable response times for normal meeting sizes.

---

### NFR-011

Dashboard pages should remain responsive during normal usage.

---

## Reliability

### NFR-020

Workflow failures shall support retry mechanisms.

---

### NFR-021

Database transactions shall remain consistent.

---

### NFR-022

Duplicate transcript processing shall be prevented.

---

## Scalability

### NFR-030

The platform shall support multiple organizations.

---

### NFR-031

The architecture shall support horizontal scaling.

---

### NFR-032

Workflow processing shall be asynchronous.

---

## Maintainability

### NFR-040

Every module shall have a single responsibility.

---

### NFR-041

AI agents shall be independently replaceable.

---

### NFR-042

Business logic shall remain outside UI components.

---

# MVP Scope

Included

- Authentication
- Organizations
- Rooms
- Transcript Upload
- AI Processing
- Memory
- Tasks
- Decisions
- Preparation Briefs
- Notifications

Excluded

- Live video conferencing
- Speech-to-text
- Billing
- Enterprise SSO
- Mobile applications
- Analytics dashboards

---

# Future Scope

- Google Meet Integration
- Zoom Integration
- Microsoft Teams Integration
- Calendar Sync
- GitHub Integration
- Jira Integration
- Notion Integration
- AI Knowledge Search
- MCP Support
- AI Chief of Staff

---

# Acceptance Criteria

The MVP is considered complete when:

- Users can authenticate.
- Organizations and rooms can be created.
- Meeting transcripts can be uploaded.
- AI extracts structured knowledge.
- Knowledge is persisted.
- Participant memory is updated.
- Decisions are stored.
- Tasks are tracked.
- AI preparation briefs are generated.
- Notifications are delivered.
- Organization isolation is enforced.
- All AI outputs are validated before persistence.

---

# Dependencies

- Next.js
- Supabase
- Supabase Auth
- PostgreSQL
- n8n
- Google Gemini
- LangChain
- Tailwind CSS
- Shadcn UI
- Resend
- Slack
- Discord

---

# Related Documents

- 00-project-context.md
- 02-architecture.md
- 03-workflows.md
- 04-database.md
- 05-api.md
- 06-ai.md
- 07-ui.md
- 08-rules.md
- 09-roadmap.md