import { useMemo, useState } from 'react';

type Engine = 'claude-sonnet-4' | 'gpt-4o';

interface UploadedDoc {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

interface QuoteCandidate {
  id: string;
  quote: string;
  source: string;
  page: number;
  score: number;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AcademicPlatform() {
  const [docs, setDocs] = useState<UploadedDoc[]>([]);
  const [prompt, setPrompt] = useState('');
  const [engine, setEngine] = useState<Engine>('claude-sonnet-4');
  const [strictQuotesOnly, setStrictQuotesOnly] = useState(true);
  const [answer, setAnswer] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [queryError, setQueryError] = useState('');
  const [quotes, setQuotes] = useState<QuoteCandidate[]>([]);

  const hebrewDocRatio = useMemo(() => {
    if (docs.length === 0) return 0;
    const hebrewLike = docs.filter((d) => /[\u0590-\u05FF]/.test(d.name)).length;
    return Math.round((hebrewLike / docs.length) * 100);
  }, [docs]);

  const onUpload = async (files: FileList | null) => {
    if (!files) return;

    const accepted = Array.from(files).filter(
      (file) => file.name.toLowerCase().endsWith('.pdf') || file.name.toLowerCase().endsWith('.docx')
    );

    if (accepted.length === 0) {
      setUploadError('Please upload PDF or DOCX files only.');
      return;
    }

    setIsUploading(true);
    setUploadError('');

    try {
      const formData = new FormData();
      accepted.forEach((file) => formData.append('files', file));

      const response = await fetch('http://localhost:8787/api/documents', {
        method: 'POST',
        body: formData
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || `Upload failed (${response.status})`);
      }

      const next: UploadedDoc[] = (payload.documents ?? []).map(
        (doc: { id: string; name: string; size: number; mimeType: string; uploadedAt: string }) => ({
          id: doc.id,
          name: doc.name,
          size: doc.size,
          type: doc.mimeType,
          uploadedAt: new Date(doc.uploadedAt).toLocaleString()
        })
      );

      setDocs((prev) => [...prev, ...next]);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const removeDoc = (id: string) => {
    setDocs((prev) => prev.filter((doc) => doc.id !== id));
  };

  const generateGroundedResult = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setQueryError('');

    try {
      const response = await fetch('http://localhost:8787/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt,
          strictQuotesOnly,
          engine,
          docIds: docs.map((doc) => doc.id)
        })
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || `Query failed (${response.status})`);
      }

      setAnswer(payload.answer || 'No response returned.');
      setQuotes(payload.quotes || []);
    } catch (error) {
      setQueryError(error instanceof Error ? error.message : 'Query failed.');
      setAnswer('No response yet.');
      setQuotes([]);
    } finally {
      setIsGenerating(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
        <header className="border border-slate-300 rounded-xl bg-white p-4 shadow-sm">
          <h1 className="text-xl font-bold">Academic Source-Grounded Platform</h1>
          <p className="text-sm text-slate-600 mt-1">
            Upload PDF/DOCX, query in Hebrew/English, get citation-linked answers with exact quote candidates.
          </p>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-1 border border-slate-300 rounded-xl bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold mb-3">Corpus Upload</h2>
            <label className="block border border-dashed border-slate-400 rounded-lg p-3 text-sm text-slate-700 hover:border-blue-500 cursor-pointer">
              <span>Upload .pdf / .docx files</span>
              <input
                type="file"
                multiple
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => onUpload(e.target.files)}
              />
            </label>

            {isUploading ? <p className="mt-2 text-xs text-blue-700">Uploading to backend…</p> : null}
            {uploadError ? <p className="mt-2 text-xs text-red-700">{uploadError}</p> : null}

            <div className="mt-3 text-xs text-slate-600">
              <div>Total docs: {docs.length}</div>
              <div>Estimated Hebrew ratio: {hebrewDocRatio}%</div>
            </div>

            <div className="mt-3 space-y-2 max-h-64 overflow-auto pr-1">
              {docs.length === 0 ? (
                <div className="text-xs text-slate-500">No documents uploaded yet.</div>
              ) : (
                docs.map((doc) => (
                  <div key={doc.id} className="border border-slate-300 rounded-lg p-2 bg-slate-50">
                    <div className="text-xs font-medium truncate">{doc.name}</div>
                    <div className="text-[11px] text-slate-500 mt-1">{formatFileSize(doc.size)} • {doc.uploadedAt}</div>
                    <button
                      onClick={() => removeDoc(doc.id)}
                      className="mt-2 text-[11px] text-red-400 hover:text-red-300"
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-2 border border-slate-300 rounded-xl bg-white p-4 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs text-slate-700">Engine</label>
              <select
                value={engine}
                onChange={(e) => setEngine(e.target.value as Engine)}
                className="bg-white border border-slate-300 rounded px-2 py-1 text-sm"
              >
                <option value="claude-sonnet-4">Claude Sonnet 4</option>
                <option value="gpt-4o">GPT-4o</option>
              </select>

              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={strictQuotesOnly}
                  onChange={(e) => setStrictQuotesOnly(e.target.checked)}
                />
                Strict Quote Mode (no paraphrase)
              </label>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              placeholder="Ask your academic question... (e.g., link evidence across uploaded papers and return best quote candidates)"
              className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm text-slate-900 resize-none"
            />

            <button
              onClick={() => {
                void generateGroundedResult();
              }}
              disabled={isGenerating || !prompt.trim()}
              className="px-4 py-2 rounded-lg bg-blue-500 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
            >
              {isGenerating ? 'Generating…' : 'Run Source-Grounded Query'}
            </button>

            <p className="text-xs text-slate-600">Query mode: responses are now fetched from the backend API.</p>

            {queryError ? <p className="text-xs text-red-700">{queryError}</p> : null}

            <div className="border border-slate-300 rounded-lg p-3 bg-slate-50 min-h-[160px]">
              <div className="text-xs text-slate-600 mb-2">Response</div>
              <pre className="whitespace-pre-wrap text-sm leading-6 text-slate-900 font-sans">{answer || 'No response yet.'}</pre>
            </div>
          </div>
        </section>

        <section className="border border-slate-300 rounded-xl bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Quote Candidates</h2>
            <span className="text-xs text-slate-600">Pick best quote for your article</span>
          </div>

          {quotes.length === 0 ? (
            <div className="text-sm text-slate-500">Run a query to get exact quote options.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {quotes.map((quote) => (
                <article key={quote.id} className="border border-slate-300 rounded-lg p-3 bg-slate-50">
                  <p className="text-sm text-slate-900">{quote.quote}</p>
                  <div className="mt-2 text-xs text-slate-600">{quote.source} • p.{quote.page}</div>
                  <div className="text-xs text-green-400 mt-1">Score: {(quote.score * 100).toFixed(0)}%</div>
                  <button
                    type="button"
                    className="mt-3 text-xs px-2 py-1 rounded bg-green-500/20 text-green-300 border border-green-500/40"
                  >
                    Set as preferred quote
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AcademicPlatform;
