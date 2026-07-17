# Database Specification

Version: 1.0
Status: Active
Purpose: Defines the complete database schema, relationships, constraints, indexes, and security rules for the AI Meeting Memory Agent.

---

# Database Overview

Database Engine

- PostgreSQL (Supabase)

Architecture

- Multi-tenant
- Organization-scoped
- Row Level Security (RLS)
- Soft delete support
- Audit logging
- UUID primary keys
- Timestamped records

---

# Database Design Principles

- Every business table belongs to an organization.
- Every record uses UUID primary keys.
- Foreign keys enforce referential integrity.
- RLS is enabled on all tenant-owned tables.
- Soft deletes are preferred over hard deletes.
- Audit fields exist on every table.
- AI-generated data must be distinguishable from user-generated data.
- JSONB is used only for flexible AI metadata, not primary business entities.

---

# Naming Conventions

Tables

snake_case plural

Example

organizations
meeting_transcripts
participant_profiles

Columns

snake_case

Foreign Keys

organization_id
room_id
meeting_id

Primary Keys

id UUID

Timestamps

created_at
updated_at
deleted_at

---

# Common Columns

Every table should contain

id UUID PRIMARY KEY

created_at

updated_at

created_by

updated_by

organization_id (tenant tables)

---

# Entity Relationship Overview

Organization

↓

Membership

↓

User

↓

Room

↓

Meeting

↓

Transcript

↓

Knowledge

↓

Tasks

↓

Decisions

↓

Risks

↓

Meeting Brief

Participant

↓

Participant Profile

↓

Task Ownership

↓

Meeting Attendance

---

# Core Tables

## organizations

Purpose

Represents a tenant.

Fields

id

name

slug

logo_url

settings JSONB

created_at

updated_at

---

## users

Purpose

Authenticated users.

Managed by Supabase Auth.

Application stores profile information.

Fields

id

email

display_name

avatar_url

created_at

---

## memberships

Purpose

Maps users to organizations.

Fields

id

organization_id

user_id

role

status

joined_at

Indexes

organization_id

user_id

Unique

organization_id + user_id

---

## rooms

Purpose

Project or team workspace.

Fields

id

organization_id

name

description

goal

ai_instruction

status

created_at

Indexes

organization_id

---

## meetings

Purpose

Represents one meeting session.

Fields

id

room_id

title

scheduled_at

started_at

ended_at

status

summary_id

created_at

---

## meeting_transcripts

Purpose

Raw transcript storage.

Fields

id

meeting_id

storage_path

transcript_text

language

processing_status

word_count

metadata JSONB

created_at

---

## participant_profiles

Purpose

Persistent participant memory.

Fields

id

organization_id

name

email

expertise JSONB

responsibilities JSONB

availability_notes

engagement_score

memory_summary

last_seen

---

## meeting_participants

Purpose

Attendance mapping.

Fields

meeting_id

participant_id

role

speaker_count

attendance_status

---

## tasks

Purpose

AI extracted tasks.

Fields

id

meeting_id

participant_id

title

description

status

priority

due_date

confidence

created_by_ai

---

## task_history

Purpose

Task state changes.

Fields

id

task_id

old_status

new_status

changed_by

changed_at

---

## decisions

Purpose

Decision intelligence.

Fields

id

meeting_id

title

description

rationale

status

confidence

---

## risks

Purpose

AI identified risks.

Fields

id

meeting_id

title

description

severity

probability

status

---

## blockers

Purpose

Meeting blockers.

Fields

id

meeting_id

description

owner

status

---

## knowledge_memories

Purpose

Long-term organizational memory.

Fields

id

organization_id

memory_type

title

summary

embedding_reference

source_meeting_id

importance_score

---

## meeting_briefs

Purpose

Generated preparation briefs.

Fields

id

meeting_id

generated_for

content

generated_at

---

## scheduler_jobs

Purpose

Meeting scheduling.

Fields

id

meeting_id

proposed_time

leader_status

job_status

reminder_sent

---

## notifications

Purpose

Notification tracking.

Fields

id

recipient_id

channel

type

status

sent_at

payload JSONB

---

## activity_logs

Purpose

Audit trail.

Fields

id

organization_id

actor_id

entity_type

entity_id

action

metadata JSONB

created_at

---

# Relationships

Organization

1 → N Rooms

Organization

1 → N Members

Room

1 → N Meetings

Meeting

1 → 1 Transcript

Meeting

1 → N Tasks

Meeting

1 → N Decisions

Meeting

1 → N Risks

Meeting

1 → N Participants

Participant

1 → N Tasks

Participant

N → N Meetings

Room

1 → N Meeting Briefs

---

# Enums

MembershipRole

OWNER

ADMIN

MEMBER

VIEWER

MeetingStatus

SCHEDULED

IN_PROGRESS

COMPLETED

CANCELLED

TaskStatus

TODO

IN_PROGRESS

BLOCKED

DONE

TaskPriority

LOW

MEDIUM

HIGH

CRITICAL

RiskSeverity

LOW

MEDIUM

HIGH

CRITICAL

NotificationChannel

EMAIL

SLACK

DISCORD

SchedulerStatus

WAITING

APPROVED

REJECTED

AUTO_APPROVED

---

# Index Strategy

Index

organization_id

room_id

meeting_id

participant_id

status

due_date

scheduled_at

Composite Indexes

organization_id + room_id

meeting_id + participant_id

organization_id + created_at

---

# Constraints

Every room belongs to one organization.

Every meeting belongs to one room.

Every transcript belongs to one meeting.

Every task belongs to one meeting.

Every participant belongs to one organization.

Tasks cannot exist without meetings.

Meeting briefs cannot exist without meetings.

---

# Row Level Security

Enable RLS on

rooms

meetings

tasks

decisions

risks

participant_profiles

knowledge_memories

meeting_briefs

notifications

scheduler_jobs

Policy

Users can only access records where

organization_id

matches one of their memberships.

No cross-tenant queries allowed.

---

# Soft Delete Policy

Tables supporting soft delete

rooms

meetings

tasks

participant_profiles

decisions

knowledge_memories

Use

deleted_at TIMESTAMP

Never hard delete business data.

---

# Future Tables

calendar_events

github_links

jira_issues

notion_pages

meeting_recordings

embeddings

knowledge_graph

agent_runs

agent_feedback

model_logs

---

# Database Rules

- UUIDs everywhere.
- Never expose service-role credentials.
- Every tenant table has organization_id.
- Validate AI output before insertion.
- Never overwrite historical memory.
- Keep immutable audit history.
- Use transactions for workflow writes.
- Prefer JSONB only for flexible AI metadata.
- All queries must obey RLS.

---

# Related Documents

00-project-context.md

01-requirements.md

02-architecture.md

03-workflows.md

05-api.md

06-ai.md