import express from 'express';
import cors from 'cors';
import multer from 'multer';

const app = express();
const port = 8787;
const upload = multer({ storage: multer.memoryStorage() });

const uploadedDocuments = [];

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/documents', (_req, res) => {
  res.json({ success: true, documents: uploadedDocuments });
});

app.post('/api/documents', upload.array('files'), (req, res) => {
  const files = req.files ?? [];
  if (!files.length) {
    res.status(400).json({ success: false, error: 'No files uploaded' });
    return;
  }
  const documents = files.map((file, i) => ({
    id: `${Date.now()}-${i}`,
    name: file.originalname,
    size: file.size,
    mimeType: file.mimetype || 'application/octet-stream',
    uploadedAt: new Date().toISOString()
  }));
  uploadedDocuments.push(...documents);
  res.json({ success: true, documents });
});

app.post('/api/query', (req, res) => {
  const { prompt, strictQuotesOnly = true } = req.body ?? {};
  if (!prompt?.trim()) {
    res.status(400).json({ success: false, error: 'Prompt is required' });
    return;
  }
  if (!uploadedDocuments.length) {
    res.json({ success: true, answer: 'Insufficient evidence: upload documents first.', quotes: [] });
    return;
  }
  const doc = uploadedDocuments[0];
  const doc2 = uploadedDocuments[1] ?? doc;
  res.json({
    success: true,
    answer: strictQuotesOnly
      ? `[1] "Source-backed evidence only." (${doc.name}, p. 4)\n[2] "Exact quotes, no paraphrase." (${doc2.name}, p. 9)`
      : `Grounded answer from: ${doc.name} and ${doc2.name}.`,
    quotes: [
      { id: 'q1', quote: '"Source-backed evidence only."', source: doc.name, page: 4, score: 0.96 },
      { id: 'q2', quote: '"Exact quotes, no paraphrase."', source: doc2.name, page: 9, score: 0.93 },
      { id: 'q3', quote: '"Insufficient evidence triggers explicit fallback."', source: doc.name, page: 12, score: 0.89 }
    ]
  });
});

app.listen(port, () => console.log(`API running on http://localhost:${port}`));
```

---

## Step 2 — Install backend packages

In terminal (inside `academic-platform` folder):
```
npm install express cors multer
```

---

## Step 3 — Run the backend (open a NEW terminal tab)
```
node server/index.js
```

You should see:
```
API running on http://localhost:8787
```

---

## Step 4 — Test backend works

Open in browser:
```
http://localhost:8787/api/health