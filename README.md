# MeetHack - AI-Powered Meeting Workspace

MeetHack is an intelligent workspace that automatically aggregates, processes, and remembers your meetings. Using modern AI and vector embeddings, MeetHack not only organizes your transcripts but provides a "Chief of Staff" AI assistant that can answer highly specific questions based on your organization's entire meeting history.

## Key Features

- **Project Rooms & Organizations:** Organize your workspace into distinct Organizations and nested Project Rooms to keep context isolated.
- **Automated Ingestion:** Connect your Google Drive account. The app automatically polls and syncs Google Meet transcripts straight from your Google Docs.
- **Vector Database (RAG):** Uses Supabase's `pgvector` extension to mathematically map and store the semantic meaning of every transcript chunk.
- **"Ask Chief of Staff":** An interactive AI chat bar built into your Project Room dashboard. Ask it a question, and it uses cosine similarity to retrieve relevant historical meeting context, then synthesizes an accurate answer using Google's Gemini Flash model.
- **Join Gate:** Capture participant names and emails via a beautiful waiting room interface before they join the live session.

## Tech Stack

- **Framework:** [Next.js 15 (App Router)](https://nextjs.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Database:** [Supabase](https://supabase.com/) (PostgreSQL + `pgvector`)
- **Authentication:** Supabase Auth
- **AI Models:**
  - Embedding: Google Gemini `gemini-embedding-2` (Output Dimensionality: 768)
  - Synthesis: Google Gemini `gemini-2.5-flash`
- **External Integrations:** Google Drive API (for fetching Meet transcripts)

## Getting Started

Please see the [setup.md](./setup.md) file for detailed instructions on how to configure the environment, run the database migrations, and start the development server.
