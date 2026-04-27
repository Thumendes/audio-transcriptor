import { serve } from "bun";
import index from "./index.html";
import { experimental_transcribe as transcribe } from "ai";
import { openai } from "@ai-sdk/openai";

async function transcribeFile(file: File) {
  const buffer = await file.arrayBuffer();
  const result = await transcribe({
    model: openai.transcription("whisper-1"),
    audio: buffer,
  });
  return {
    fileName: file.name,
    text: result.text,
    language: result.language,
    durationInSeconds: result.durationInSeconds,
    segments: result.segments,
    warnings: result.warnings,
  };
}

async function transcribeInChunks(files: File[], chunkSize = 3) {
  const results = [];
  for (let i = 0; i < files.length; i += chunkSize) {
    const chunk = files.slice(i, i + chunkSize);
    const chunkResults = await Promise.all(chunk.map(transcribeFile));
    results.push(...chunkResults);
  }
  return results;
}

const server = serve({
  routes: {
    "/*": index,

    "/api/transcribe": {
      async POST(req) {
        const formData = await req.formData();
        const audioFiles = formData.getAll("audio").filter((f) => f instanceof File) as File[];

        if (!audioFiles.length) {
          return Response.json({ error: "Nenhum arquivo de áudio fornecido." }, { status: 400 });
        }

        try {
          const results = await transcribeInChunks(audioFiles);
          return Response.json({ results });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Erro desconhecido.";
          console.error("[API] transcription error:", message);
          return Response.json({ error: message }, { status: 500 });
        }
      },
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`Server running at ${server.url}`);
