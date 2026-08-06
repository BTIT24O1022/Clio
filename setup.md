# MeetHack Setup Guide

Follow these steps to set up the MeetHack project locally on your machine.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A [Supabase](https://supabase.com/) account and project
- A Google Cloud Console project (for Google Drive API and OAuth credentials)
- A [Google Gemini API Key](https://aistudio.google.com/)

## 1. Clone & Install Dependencies

Open your terminal and run:

```bash
cd meet_hack
npm install
```

## 2. Environment Variables

Create a `.env.local` file in the root of the project (if it doesn't already exist) and populate it with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR_PROJECT_ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR_SUPABASE_ANON_KEY]
SUPABASE_SERVICE_ROLE_KEY=[YOUR_SUPABASE_SERVICE_ROLE_KEY]

# Google Integration (Google Drive API)
GOOGLE_CLIENT_ID=[YOUR_GOOGLE_CLIENT_ID]
GOOGLE_CLIENT_SECRET=[YOUR_GOOGLE_CLIENT_SECRET]

# Google Gemini API (For Embeddings and RAG)
GEMINI_API_KEY=[YOUR_GEMINI_API_KEY]

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 3. Database Setup (Supabase)

You must run the database migrations to set up the schemas, including the `pgvector` extension and the embedding tables.

1. Go to your Supabase Dashboard -> **SQL Editor**.
2. Make sure you have run all core table setups (Organizations, Rooms, Meetings, Transcripts, etc.).
3. Run the specific Vector Database migration found in `supabase/migrations/20260720_enable_pgvector.sql`. This file will:
   - Enable the `vector` extension.
   - Create the `meeting_embeddings` table with `vector(768)` dimensions.
   - Set up Row Level Security (RLS) policies.
   - Create the `match_meeting_embeddings` PostgreSQL function for cosine similarity search.

## 4. Google Drive API Configuration

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Enable the **Google Drive API** for your project.
3. Configure your OAuth consent screen.
4. Create **OAuth 2.0 Client IDs** for a Web Application.
   - Add `http://localhost:3000` to Authorized JavaScript origins.
   - Add your OAuth redirect URI (e.g., `http://localhost:3000/api/auth/google/callback`).

## 5. Run the Application

Start the local development server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## 6. How to Test the RAG (Vector) Pipeline

If you want to manually trigger the vectorization of your transcripts without waiting for the automated webhook/poll, you can use the force vectorization script included in the root:

```bash
node force_vectorize.js
```

This script bypasses the Next.js API routes and directly chunks the existing transcripts in your database, generates 768-dimensional embeddings using `gemini-embedding-2`, and inserts them into Supabase.
