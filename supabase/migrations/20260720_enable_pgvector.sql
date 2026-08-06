-- Enable the pgvector extension to work with embedding vectors
CREATE EXTENSION IF NOT EXISTS vector;

-- Create the meeting_embeddings table
CREATE TABLE meeting_embeddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meeting_id UUID REFERENCES meetings(id) ON DELETE CASCADE,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding vector(768) -- Gemini embeddings are 768 dimensions
);

-- Enable RLS (Optional but good practice, though we mostly query server-side)
ALTER TABLE meeting_embeddings ENABLE ROW LEVEL SECURITY;

-- Allow service role full access
CREATE POLICY "Enable all access for service role" ON meeting_embeddings
  FOR ALL USING (true) WITH CHECK (true);

-- Create a function to search for meetings based on semantic similarity
CREATE OR REPLACE FUNCTION match_meeting_embeddings(
  query_embedding vector(768),
  match_threshold float,
  match_count int,
  p_room_id uuid
)
RETURNS TABLE (
  id uuid,
  meeting_id uuid,
  content text,
  similarity float
)
LANGUAGE sql STABLE
AS $$
  SELECT
    meeting_embeddings.id,
    meeting_embeddings.meeting_id,
    meeting_embeddings.content,
    1 - (meeting_embeddings.embedding <=> query_embedding) AS similarity
  FROM meeting_embeddings
  WHERE meeting_embeddings.room_id = p_room_id
    AND 1 - (meeting_embeddings.embedding <=> query_embedding) > match_threshold
  ORDER BY meeting_embeddings.embedding <=> query_embedding
  LIMIT match_count;
$$;
