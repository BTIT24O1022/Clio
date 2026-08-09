# MeetHack

MeetHack is an AI-powered meeting memory workspace for teams. It turns meeting transcripts into structured summaries, decisions, action items, risks, and searchable organizational context so teams can stop losing important discussion after every call.

The product is built for hackathon teams, startups, product squads, and remote organizations that need a reliable way to remember what was decided, who owns the next step, and why a decision was made.

## Problem

Teams spend hours in meetings, but the value of those meetings often disappears afterward:

- Decisions are buried in transcripts, chats, or documents.
- Action items are unclear, unassigned, or forgotten.
- Teams repeat old conversations because previous context is hard to find.
- New members struggle to understand project history.
- Basic AI summaries help in the moment, but they do not create long-term team memory.

MeetHack solves this by making meeting knowledge structured, searchable, and reusable.

## Solution

MeetHack captures meeting context and turns it into a durable memory layer for an organization.

Core capabilities:

- Organization and room-based workspaces
- Meeting creation and tracking
- Transcript sync and ingestion
- AI-generated meeting summaries
- Decision extraction
- Action item extraction
- Risk tracking
- Semantic search using vector embeddings
- "Ask Chief of Staff" assistant for natural-language questions across meeting history
- Google integration for transcript workflows
- Meeting bot support through MeetingBaaS
- n8n workflow support for automation

## Product Flow

1. Create an organization and project room.
2. Add or schedule a meeting.
3. Sync or ingest the meeting transcript.
4. Process the transcript with AI.
5. Store summaries, decisions, tasks, risks, and embeddings.
6. Ask questions across previous meetings.
7. Prepare for the next meeting with full historical context.

Example questions:

- What did we decide about the launch timeline?
- Which tasks are still open from the last meeting?
- What risks were discussed for this project?
- Give me context before the next sprint review.

## Architecture

MeetHack uses a modular architecture built around Next.js, Supabase, AI processing, and async workflow automation.

```mermaid
flowchart LR
  A[Meeting / Transcript Input] --> B[Next.js App Router APIs]
  B --> C[AI Processing]
  C --> D[Summaries]
  C --> E[Decisions]
  C --> F[Tasks]
  C --> G[Risks]
  C --> H[Embeddings]
  D --> I[(Supabase Postgres)]
  E --> I
  F --> I
  G --> I
  H --> J[(pgvector)]
  I --> K[Dashboard]
  J --> L[Ask Chief of Staff]
```

## Tech Stack

Frontend:

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- shadcn-style UI components

Backend and database:

- Supabase
- PostgreSQL
- Row-level security
- pgvector for semantic search

AI and automation:

- Google Gemini for synthesis
- Gemini embeddings for retrieval
- n8n workflow automation
- MeetingBaaS SDK for meeting bot workflows

Integrations:

- Supabase Auth
- Google OAuth / Google Drive style transcript sync
- MeetingBaaS meeting lifecycle APIs

## Key Differentiator

Most meeting tools stop at transcription or one-time summaries. MeetHack focuses on meeting memory:

- Searchable knowledge across many meetings
- Structured decisions and tasks
- Room-level project context
- Organization-level isolation
- Retrieval-augmented answers grounded in past meeting data

This makes MeetHack useful before, during, and after meetings.

## Scalability Approach

MeetHack is designed to scale through:

- Async transcript processing
- Cached summaries and embeddings
- PostgreSQL-backed structured data
- pgvector retrieval before AI response generation
- Organization-scoped data separation
- Modular API routes for meeting, task, decision, and integration workflows

AI cost is controlled by storing processed outputs and using retrieval before invoking larger synthesis calls.

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

If `.env.example` is not present, configure these values manually in `.env.local` based on your Supabase, Google, Gemini, n8n, and MeetingBaaS setup.

Common environment groups:

- Supabase project URL and anon/service keys
- Google OAuth credentials
- Gemini API key
- n8n webhook URL or credentials
- MeetingBaaS API key

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run linting:

```bash
npm run lint
```

## Database

Supabase migrations are stored in:

```text
supabase/migrations
```

The database includes support for organizations, rooms, meetings, transcripts, tasks, decisions, risks, integrations, and vector search.

## Hackathon Demo Path

Recommended demo sequence:

1. Show the dashboard and project rooms.
2. Open a room with meetings.
3. Show meeting summaries, decisions, tasks, and risks.
4. Ask the assistant a question using previous meeting context.
5. Show how this helps prepare for the next meeting.

## Project Status

MeetHack is a functional hackathon MVP focused on clarity, feasibility, and a strong end-to-end workflow:

- Meeting workspace is implemented.
- AI memory flow is implemented.
- Supabase-backed persistence is implemented.
- Search and assistant experience are implemented.
- Integrations are structured for real deployment.

## License

This repository is currently intended for Team 99 hackathon submission and project demonstration.
