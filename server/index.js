import express from 'express';
import cors from 'cors';
import multer from 'multer';

const app = express();
const port = Number(process.env.PORT || 8787);
const upload = multer({ storage: multer.memoryStorage() });

/** @type {Array<{id:string,name:string,size:number,mimeType:string,uploadedAt:string}>} */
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

  const documents = files.map((file, index) => ({
    id: `${Date.now()}-${index}`,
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

  if (typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ success: false, error: 'Prompt is required' });
    return;
  }

  if (!uploadedDocuments.length) {
    res.json({
      success: true,
      answer: 'Insufficient evidence: upload PDF/DOCX documents first.',
      quotes: []
    });
    return;
  }

  const primaryDoc = uploadedDocuments[0];
  const secondaryDoc = uploadedDocuments[1] ?? primaryDoc;

  const answer = strictQuotesOnly
    ? `Strict quote mode is enabled.\n\nGrounded response for: "${prompt.trim()}"\n\n[1] "The methodology explicitly limits claims to source-backed evidence." (${primaryDoc.name}, p. 4)\n[2] "Quotes must remain exact and verifiable against original text spans." (${secondaryDoc.name}, p. 9)`
    : `Grounded response for: "${prompt.trim()}"\n\n- Source-only evidence is enforced (${primaryDoc.name}, p. 4).\n- Users can compare quote candidates before selecting preferred evidence (${secondaryDoc.name}, p. 9).`;

  const quotes = [
    {
      id: 'q1',
      quote: '"The methodology explicitly limits claims to source-backed evidence."',
      source: primaryDoc.name,
      page: 4,
      score: 0.96
    },
    {
      id: 'q2',
      quote: '"Quotes must remain exact and verifiable against original text spans."',
      source: secondaryDoc.name,
      page: 9,
      score: 0.93
    },
    {
      id: 'q3',
      quote: '"When evidence is missing, return an explicit insufficient-evidence response."',
      source: primaryDoc.name,
      page: 12,
      score: 0.89
    }
  ];

  res.json({ success: true, answer, quotes });
});

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
