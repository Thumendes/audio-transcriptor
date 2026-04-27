import { useMemo, useState } from "react";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import "./index.css";

import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  FileAudio,
  Languages,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface TranscriptionResult {
  fileName: string;
  text: string;
  language?: string;
  durationInSeconds?: number;
  segments: { text: string; startSecond: number; endSecond: number }[];
  warnings?: string[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.round((seconds - Math.floor(seconds)) * 100);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(ms).padStart(2, "0")}`;
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds)) return "--:--";
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function formatBytes(bytes: number) {
  if (bytes < 1_048_576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1_048_576).toFixed(1)} MB`;
}

// ─── Result card ──────────────────────────────────────────────────────────────
function ResultCard({
  result,
  onCopy,
  copied,
}: {
  result: TranscriptionResult;
  onCopy: (text: string) => void;
  copied: boolean;
}) {
  const [expanded, setExpanded] = useState(true);
  const [segmentQuery, setSegmentQuery] = useState("");

  const filteredSegments = useMemo(() => {
    const q = segmentQuery.trim().toLowerCase();
    if (!q) return result.segments;
    return result.segments.filter((s) => s.text.toLowerCase().includes(q));
  }, [result.segments, segmentQuery]);

  function downloadText(filename: string, text: string) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 bg-muted/20">
        <FileAudio className="size-4 shrink-0 text-muted-foreground" />
        <div className="flex-1 min-w-0 font-medium text-sm truncate" title={result.fileName}>
          {result.fileName}
        </div>
        <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setExpanded((v) => !v)}>
          {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </Button>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-3 space-y-3 border-t">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Languages className="size-3.5" />
              Idioma: <span className="font-medium text-foreground">{result.language ?? "—"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              Duração: <span className="font-medium text-foreground">{formatDuration(result.durationInSeconds ?? NaN)}</span>
            </span>
            <span>{result.segments.length} segmento{result.segments.length !== 1 ? "s" : ""}</span>
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onCopy(result.text)}>
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? "Copiado" : "Copiar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => downloadText(`${result.fileName.replace(/\.[^.]+$/, "")}.txt`, result.text)}
            >
              <Download className="size-3.5" />
              Baixar .txt
            </Button>
          </div>

          <Textarea readOnly value={result.text} className="min-h-28 text-sm" />

          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Filtrar segmentos..."
              value={segmentQuery}
              onChange={(e) => setSegmentQuery(e.currentTarget.value)}
              className="h-8 text-sm"
            />
            {segmentQuery && (
              <Button type="button" variant="ghost" size="sm" className="h-8" onClick={() => setSegmentQuery("")}>
                Limpar
              </Button>
            )}
          </div>

          {filteredSegments.length > 0 && (
            <div className="rounded-lg border overflow-hidden text-sm">
              <div className="grid grid-cols-[130px_1fr] bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <div>Tempo</div>
                <div>Trecho</div>
              </div>
              <div className="max-h-64 overflow-auto">
                {filteredSegments.map((s, idx) => (
                  <div
                    key={`${s.startSecond}-${s.endSecond}-${idx}`}
                    className="grid grid-cols-[130px_1fr] gap-3 px-3 py-2 border-t first:border-t-0"
                  >
                    <div className="tabular-nums text-muted-foreground text-xs">
                      {formatTime(s.startSecond)} – {formatTime(s.endSecond)}
                    </div>
                    <div className="whitespace-pre-wrap break-words">{s.text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.warnings?.length ? (
            <div className="rounded-lg border p-3">
              <div className="text-xs font-medium mb-1">Avisos</div>
              <div className="space-y-0.5 text-xs text-muted-foreground">
                {result.warnings.map((w, idx) => (
                  <div key={idx}>{w}</div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export function App() {
  const [fileInputKey, setFileInputKey] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<TranscriptionResult[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!files.length || loading) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      for (const file of files) formData.append("audio", file);

      const res = await fetch("/api/transcribe", { method: "POST", body: formData });
      const body = await res.json() as { results?: TranscriptionResult[]; error?: string };

      if (!res.ok) throw new Error(body.error ?? "Falha na transcrição.");

      setResults((prev) => [...(body.results ?? []), ...prev]);
      setFiles([]);
      setFileInputKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido.");
    } finally {
      setLoading(false);
    }
  }

  async function copyToClipboard(idx: number, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 1200);
    } catch {}
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold text-center mb-8">Audio Transcriber</h1>

      <Card className="max-w-3xl mx-auto">
        <CardHeader className="gap-4">
          <CardTitle>Envie os arquivos</CardTitle>
          <CardDescription>Selecione um ou mais arquivos de áudio. Até 3 transcrições rodam em paralelo.</CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <Input
              key={fileInputKey}
              type="file"
              name="audio"
              accept="audio/*"
              multiple
              required
              onChange={(e) => {
                setFiles(Array.from(e.currentTarget.files ?? []));
                setError(null);
              }}
            />

            {files.length > 0 && (
              <div className="text-sm text-muted-foreground space-y-0.5 pl-1">
                {files.map((f) => (
                  <div key={f.name} className="flex items-center gap-2">
                    <FileAudio className="size-3.5 shrink-0" />
                    <span className="truncate">{f.name}</span>
                    <span className="shrink-0 text-xs opacity-70">({formatBytes(f.size)})</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button type="submit" disabled={!files.length || loading}>
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Transcrevendo...
                  </>
                ) : (
                  <>
                    <Upload className="size-4" />
                    {files.length > 1 ? `Transcrever ${files.length} arquivos` : "Transcrever Áudio"}
                  </>
                )}
              </Button>

              {files.length > 0 && !loading && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFiles([]);
                    setFileInputKey((k) => k + 1);
                  }}
                >
                  <Trash2 className="size-4" />
                  Limpar
                </Button>
              )}
            </div>
          </form>
        </CardContent>

        {error && (
          <CardFooter className="border-t pt-4">
            <div className="flex items-start gap-2 text-sm text-destructive">
              <AlertTriangle className="size-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          </CardFooter>
        )}
      </Card>

      {results.length > 0 && (
        <Card className="max-w-3xl mx-auto mt-6">
          <CardHeader>
            <CardTitle>Resultados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {results.map((r, idx) => (
              <ResultCard
                key={`${r.fileName}-${idx}`}
                result={r}
                onCopy={(text) => copyToClipboard(idx, text)}
                copied={copiedIdx === idx}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default App;
