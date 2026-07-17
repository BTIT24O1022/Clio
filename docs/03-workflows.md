# Workflow Specification

Version: 1.0
Status: Active
Purpose: Defines the end-to-end workflows, AI orchestration, event processing, memory lifecycle, and automation flows for the AI Meeting Memory Agent.

---

# Overview

The platform follows an event-driven architecture where every meeting enriches organizational knowledge.

Core workflow:

Meeting

↓

Transcript

↓

AI Processing

↓

Knowledge Extraction

↓

Memory Update

↓

Decision Intelligence

↓

Meeting Preparation

↓

Scheduling

↓

Notifications

↓

Continuous Learning

---

# Workflow Principles

Every workflow should follow these principles.

- Event-driven
- Stateless processing
- AI-first reasoning
- Human approval only when required
- Organization-scoped context
- Structured outputs only
- Persistent organizational memory
- Asynchronous execution where possible

---

# Workflow 1 — Meeting Processing

Trigger

User uploads a transcript.

Flow

User Uploads Transcript

↓

API Authentication

↓

Organization Validation

↓

Store Raw Transcript

↓

Trigger n8n Workflow

↓

Transcript Processing Agent

↓

Knowledge Extraction Agent

↓

Output Validation

↓

Persist Structured Knowledge

↓

Update Dashboard

↓

Trigger Memory Workflow

Result

The meeting becomes structured organizational knowledge.

---

# Workflow 2 — AI Agent Orchestration

Responsible Component

n8n

Execution Order

Transcript Processing Agent

↓

Knowledge Extraction Agent

↓

Memory Agent

↓

Decision Intelligence Agent

↓

Participant Intelligence Agent

↓

Meeting Preparation Agent

↓

Scheduler Agent

↓

Notification Agent

Each agent receives structured outputs from the previous agent.

Agents never communicate directly.

The workflow engine orchestrates all interactions.

---

# Workflow 3 — Transcript Processing

Input

Raw transcript

Responsibilities

- Remove noise
- Normalize formatting
- Detect speakers
- Extract timestamps
- Generate metadata

Output

Clean transcript.

This becomes the input for knowledge extraction.

---

# Workflow 4 — Knowledge Extraction

Input

Clean transcript

AI extracts

- Summary
- Action Items
- Decisions
- Deadlines
- Risks
- Blockers
- Topics
- Participant mentions

Output

Structured JSON.

The workflow stops if validation fails.

---

# Workflow 5 — Output Validation

Purpose

Prevent invalid AI responses from entering the database.

Validation Rules

- Required fields exist
- Valid JSON
- Duplicate detection
- Organization ownership
- Meeting ownership
- Confidence threshold
- Schema validation

If validation fails

↓

Retry AI

↓

Manual review (future)

---

# Workflow 6 — Memory Update

Input

Validated knowledge.

Update

Participant Memory

↓

Project Memory

↓

Decision History

↓

Knowledge Graph

↓

Organization Memory

Memory should never overwrite historical context.

New knowledge extends previous memory.

---

# Workflow 7 — Decision Intelligence

Input

Extracted decisions.

Process

New Decision?

↓

Yes

↓

Store Decision

↓

Link Previous Decisions

↓

Generate Rationale

↓

Update Decision Timeline

Else

↓

Merge with existing context

---

# Workflow 8 — Participant Intelligence

Input

Meeting participants.

Update

Responsibilities

Expertise

Availability

Commitments

Constraints

Engagement

Historical contributions

Every meeting improves participant understanding.

---

# Workflow 9 — Meeting Preparation

Trigger

Upcoming meeting.

Process

Retrieve

↓

Previous Meetings

↓

Pending Tasks

↓

Decision History

↓

Participant Memory

↓

Project Context

↓

Gemini

↓

Preparation Brief

Generated Brief

Executive Summary

Pending Tasks

Open Risks

Missed Deadlines

Suggested Agenda

Discussion Topics

Participant Updates

---

# Workflow 10 — Scheduler

Trigger

Meeting completed.

AI determines

Should another meeting occur?

↓

Yes

↓

Recommend date

↓

Leader approval

↓

Approved?

↓

Yes

↓

Create meeting

↓

Schedule reminders

↓

Preparation workflow

No

↓

Wait

---

# Workflow 11 — Notification Workflow

Triggers

Meeting completed

Task overdue

Meeting approved

Reminder time reached

Preparation generated

Channels

Slack

Discord

Email

Notification Types

Meeting reminder

Preparation brief

Task reminder

Decision update

Risk alert

---

# Workflow 12 — Dashboard Update

Whenever structured knowledge changes

↓

Realtime event

↓

Dashboard refresh

Update

Timeline

Tasks

Risks

Participants

Preparation Brief

Notifications

---

# Workflow 13 — Event-Driven Processing

Events

Transcript Uploaded

↓

Meeting Processed

↓

Knowledge Extracted

↓

Memory Updated

↓

Decision Added

↓

Participant Updated

↓

Meeting Scheduled

↓

Reminder Created

↓

Notification Sent

Every event is independent.

Events should be replayable.

---

# Workflow 14 — Human Approval

Human approval is required for

Meeting scheduling

Task reassignment

Decision correction

Memory correction

Participant merge

Everything else should remain autonomous.

---

# Workflow 15 — Failure Recovery

Transcript Processing Failure

↓

Retry

↓

Retry Limit

↓

Dead Letter Queue (future)

↓

Manual Review

---

AI Failure

↓

Retry

↓

Fallback Prompt

↓

Fallback Model (future)

↓

Manual Review

---

Database Failure

↓

Rollback Transaction

↓

Retry

---

Notification Failure

↓

Retry Queue

↓

Dead Letter Queue

---

# Workflow 16 — Continuous Learning

Every processed meeting improves

Participant memory

↓

Project memory

↓

Decision intelligence

↓

Organization memory

↓

Future preparation briefs

Knowledge is cumulative.

Nothing is discarded unless explicitly archived.

---

# Workflow Dependencies

Meeting Processing

↓

Knowledge Extraction

↓

Memory Update

↓

Preparation

↓

Scheduling

↓

Notifications

A downstream workflow should never execute until its dependencies complete successfully.

---

# Event Sources

User uploads transcript

Scheduler timer

Task deadline

Reminder timer

Leader approval

API webhook

Future

Google Meet webhook

Zoom webhook

Teams webhook

Calendar webhook

---

# Future Workflow Expansion

AI Knowledge Search

↓

Sprint Planning

↓

Risk Prediction

↓

Meeting Moderator

↓

Onboarding Assistant

↓

AI Chief of Staff

New workflows should plug into the event system without modifying existing workflows.

---

# Workflow Rules

- Every workflow is organization-scoped.
- Every workflow starts with authentication.
- Every workflow validates organization membership.
- AI always reasons using historical context.
- AI outputs must pass validation.
- Database writes occur only after validation.
- Events trigger downstream workflows.
- Human approval is required only for high-impact actions.
- No workflow bypasses the API layer.
- All long-running operations execute asynchronously.

---

# Related Documents

- 00-project-context.md
- 01-requirements.md
- 02-architecture.md
- 04-database.md
- 05-api.md
- 06-ai.md
- 07-ui.md
- 08-rules.md
- 09-roadmap.md