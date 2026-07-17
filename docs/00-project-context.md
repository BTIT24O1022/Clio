# AI Meeting Memory Agent

Version: 1.0
Status: Active
Purpose: Master context document for AI-assisted development.

---

# Overview

AI Meeting Memory Agent is an enterprise SaaS platform that transforms meetings into persistent organizational memory.

Unlike traditional meeting summarizers, the platform continuously extracts structured knowledge from meetings, stores it as long-term memory, and uses that knowledge to prepare future meetings.

The transcript is temporary.

The knowledge is permanent.

---

# Product Vision

Create an AI-powered organizational memory layer that remembers:

- People
- Decisions
- Tasks
- Deadlines
- Risks
- Context
- Historical discussions

The system should continuously improve after every meeting and proactively prepare teams for future meetings.

---

# Core Workflow

Meeting

↓

Transcript

↓

Knowledge Extraction

↓

Structured Knowledge

↓

Memory Update

↓

Decision Intelligence

↓

Participant Intelligence

↓

Meeting Preparation

↓

Scheduler

↓

Notifications

↓

Continuous Learning

---

# Primary Features

## Meeting Intelligence

- Transcript processing
- Meeting summaries
- Action item extraction
- Decision extraction
- Deadline extraction
- Risk detection
- Blocker detection

---

## Organizational Memory

Maintain persistent memory of:

- Participants
- Projects
- Meetings
- Decisions
- Responsibilities
- Expertise
- Constraints
- Historical context

---

## Meeting Preparation

Generate AI preparation briefs containing:

- Executive summary
- Pending tasks
- Missed deadlines
- Open risks
- Previous decisions
- Suggested agenda
- Participant updates

---

## Intelligent Scheduling

- Suggest next meeting
- Leader approval
- Reminder automation

---

## Notifications

Supported channels

- Slack
- Discord
- Email

---

# Product Philosophy

The system should never behave like a simple meeting summarizer.

Every meeting should permanently improve organizational knowledge.

Knowledge should accumulate over time.

AI should always reason using historical context before generating new outputs.

---

# Tech Stack

## Frontend

- Next.js App Router
- React
- Tailwind CSS
- Shadcn UI

## Backend

- Next.js API Routes

## Database

- Supabase PostgreSQL
- Supabase Storage

## Authentication

- Supabase Auth

## Workflow

- n8n

## AI

- Google Gemini
- LangChain

## Deployment

- Vercel
- Docker
- n8n Cloud

---

# High-Level Architecture

User

↓

Next.js Frontend

↓

Next.js API

↓

Authentication

↓

n8n Workflow

↓

Gemini

↓

Supabase

↓

Dashboard

↓

Notifications

---

# AI Agents

Transcript Processing Agent

Knowledge Extraction Agent

Memory Agent

Decision Intelligence Agent

Participant Intelligence Agent

Meeting Preparation Agent

Scheduler Agent

Notification Agent

---

# Memory Layers

Layer 1

Raw Transcript

↓

Layer 2

Structured Knowledge

↓

Layer 3

Participant Memory

↓

Layer 4

Project Memory

↓

Layer 5

Organization Memory

↓

Layer 6

Generated Intelligence

---

# Core Entities

Organization

User

Membership

Room

Meeting

Transcript

Task

Task History

Decision

Risk

Participant Profile

Knowledge Memory

Meeting Brief

Scheduler Job

Notification

Activity Log

---

# Development Principles

- Multi-tenant SaaS architecture
- Organization isolation using RLS
- Event-driven workflows
- AI-first architecture
- Server-side API only
- No direct frontend → n8n communication
- No direct AI → Database communication
- Historical context before reasoning
- Structured outputs only
- Every AI output must be validated before persistence

---

# Documentation Structure

docs/

00-project-context.md

01-requirements.md

02-architecture.md

03-workflows.md

04-database.md

05-api.md

06-ai.md

07-ui.md

08-rules.md

09-roadmap.md

---

# Current Scope (MVP)

Included

- Authentication
- Organizations
- Rooms
- Transcript upload
- AI extraction
- Persistent memory
- Task board
- Meeting timeline
- Preparation brief
- Notifications

Excluded

- Video conferencing
- Live transcription
- Mobile applications
- Enterprise SSO
- Billing
- Analytics dashboards

---

# Future Scope

- Google Meet integration
- Zoom integration
- Teams integration
- Calendar sync
- GitHub integration
- Jira integration
- Notion integration
- AI Knowledge Search
- AI Chief of Staff
- MCP support

---

# Related Documents

01-requirements.md

02-architecture.md

03-workflows.md

04-database.md

05-api.md

06-ai.md

07-ui.md

08-rules.md

09-roadmap.md