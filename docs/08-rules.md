# Engineering Rules & Development Standards

Version: 1.0
Status: Active
Purpose: Defines engineering standards, coding conventions, architecture constraints, security rules, and AI coding guidelines for the AI Meeting Memory Agent.

---

# Core Principles

Every implementation should prioritize:

- Simplicity
- Readability
- Security
- Scalability
- Maintainability
- Testability
- Performance

Never sacrifice long-term maintainability for short-term speed.

---

# Technology Rules

Frontend

- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- Shadcn UI

Backend

- Next.js Route Handlers
- TypeScript

Database

- Supabase PostgreSQL

Workflow

- n8n

AI

- Gemini through Model Adapter

---

# Architecture Rules

Always maintain layer separation.

Allowed communication

Frontend

↓

API

↓

Workflow

↓

AI

↓

Database

Forbidden

Frontend

❌

n8n

Frontend

❌

Gemini

Gemini

❌

Database

Database

❌

Frontend

Every request passes through the API layer.

---

# Folder Structure

```

src/

app/
components/
features/
hooks/
lib/
services/
types/
utils/
server/
api/

```

Never mix frontend and backend code.

---

# Naming Conventions

Variables

camelCase

Functions

camelCase

Components

PascalCase

Files

kebab-case

Folders

kebab-case

Database Tables

snake_case

Database Columns

snake_case

Environment Variables

UPPER_SNAKE_CASE

---

# Component Rules

Components should be

- Small
- Reusable
- Focused

One responsibility per component.

Maximum recommended file size

300 lines

Split large components.

---

# React Rules

Prefer

Server Components

Use

Client Components

only when necessary.

Avoid unnecessary state.

Prefer composition.

Avoid prop drilling.

---

# API Rules

Every endpoint

- validates JWT
- validates organization
- validates payload
- validates permissions

Never trust frontend data.

Always validate server-side.

---

# Authentication Rules

Authentication

Supabase JWT

Authorization

Organization Membership

Every write operation requires authorization.

---

# Database Rules

Every business table includes

organization_id

Every record uses UUID.

Enable RLS everywhere.

Never disable RLS.

Soft delete whenever possible.

Never hard delete important data.

---

# AI Rules

AI never

- writes directly to database
- accesses unrestricted data
- returns markdown
- returns HTML

AI always

- returns structured JSON
- includes confidence score
- reasons using historical context
- follows schema

---

# Workflow Rules

Long-running operations

↓

n8n

Never execute AI synchronously inside API handlers.

Workflow retries should be idempotent.

---

# State Management

Server State

TanStack Query

Local State

React

Forms

React Hook Form

Avoid global state unless necessary.

---

# Validation Rules

Use

Zod

for

- API validation
- Form validation
- AI output validation

Never trust AI responses.

---

# Error Handling

Never swallow exceptions.

Always

- log
- return meaningful error
- retry when appropriate

Expose safe messages to users.

Log detailed messages internally.

---

# Logging Rules

Log

Authentication

Workflow execution

AI requests

AI failures

Database failures

Notification failures

Security events

Never log

Passwords

JWT

Secrets

API Keys

---

# Security Rules

Secrets stay server-side.

Never expose

Gemini Key

Supabase Service Key

Webhook Secret

SMTP Credentials

Use HTTPS everywhere.

Validate webhook signatures.

Rate-limit public endpoints.

---

# Performance Rules

Lazy load heavy components.

Paginate large datasets.

Cache read-heavy endpoints.

Keep API handlers stateless.

Avoid N+1 queries.

---

# File Upload Rules

Allowed

txt

md

Future

pdf

docx

Reject executable files.

Validate file size.

Scan metadata.

---

# Git Rules

Branch Naming

feature/

fix/

refactor/

docs/

chore/

Commit Format

feat:

fix:

docs:

refactor:

chore:

test:

Example

feat: add transcript upload workflow

---

# Testing Rules

Every feature requires

Unit Test

Integration Test

Critical workflows require

End-to-End Test

---

# Documentation Rules

Every major module should include

README

Architecture Notes

Public API

Examples

---

# Code Quality

Use ESLint.

Use Prettier.

No commented production code.

No dead code.

Avoid magic strings.

Extract constants.

---

# Dependency Rules

Prefer

Battle-tested libraries.

Avoid unnecessary packages.

Review licenses.

Keep dependencies updated.

---

# UI Rules

Consistent spacing.

Consistent typography.

Responsive layouts.

Accessible components.

Skeleton loaders.

Clear loading states.

Meaningful empty states.

---

# AI Prompt Rules

Prompts should be

Versioned

Deterministic

Structured

Reusable

Never hardcode organization-specific context.

---

# Memory Rules

Never overwrite historical memory.

Append new knowledge.

Merge duplicates intelligently.

Track provenance.

---

# Notification Rules

Notifications should be

Actionable

Concise

Context-aware

Deduplicated

Avoid notification spam.

---

# MCP Readiness

Future integrations should expose tools through MCP.

Business logic should remain independent of transport layer.

Capabilities should be reusable across AI agents.

---

# Engineering Checklist

Before merging code verify:

- Authentication implemented
- Authorization implemented
- Validation added
- Error handling added
- Logging added
- Tests written
- Documentation updated
- RLS verified
- AI outputs validated
- No secrets exposed
- Types are strict
- Lint passes
- Build passes

---

# AI Coding Instructions

When generating code:

- Prefer TypeScript.
- Prefer async/await.
- Keep functions focused.
- Write self-documenting code.
- Avoid duplication.
- Follow existing architecture.
- Never bypass API boundaries.
- Never bypass RLS.
- Never bypass validation.
- Generate production-quality code.

---

# Related Documents

00-project-context.md

01-requirements.md

02-architecture.md

03-workflows.md

04-database.md

05-api.md

06-ai.md

07-ui.md

09-roadmap.md