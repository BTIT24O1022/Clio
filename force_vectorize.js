require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function forceVectorize() {
  const { data: meetings } = await supabase
    .from('meetings')
    .select('*, meeting_transcripts(*)');

  for (const meeting of meetings) {
    if (!meeting.meeting_transcripts || meeting.meeting_transcripts.length === 0) continue;
    
    const transcript = Array.isArray(meeting.meeting_transcripts) 
      ? meeting.meeting_transcripts[0] 
      : meeting.meeting_transcripts;

    if (!transcript || !transcript.transcript_text) continue;

    console.log('Vectorizing meeting:', meeting.id);

    const rawChunks = transcript.transcript_text.split(/\n\s*\n/);
    const chunks = [];
    let currentChunk = '';
    for (const paragraph of rawChunks) {
      if (currentChunk.length + paragraph.length > 800) {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = paragraph;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
      }
    }
    if (currentChunk) chunks.push(currentChunk.trim());
    
    const geminiApiKey = process.env.GEMINI_API_KEY;
    const embeddingsToInsert = [];

    for (const chunk of chunks) {
      if (!chunk.trim()) continue;
      const embedRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'models/gemini-embedding-2',
          content: { parts: [{ text: chunk }] },
          outputDimensionality: 768
        })
      });
      const embedData = await embedRes.json();
      if (!embedData.embedding) {
        console.error('Embed error for chunk:', embedData);
        continue;
      }
      embeddingsToInsert.push({
        meeting_id: meeting.id,
        room_id: meeting.room_id,
        content: chunk,
        embedding: embedData.embedding.values
      });
    }

    const { error } = await supabase.from('meeting_embeddings').insert(embeddingsToInsert);
    if (error) console.error('DB Insert Error:', error);
    else console.log(`Success! Inserted ${embeddingsToInsert.length} embeddings.`);
  }
}
forceVectorize();
