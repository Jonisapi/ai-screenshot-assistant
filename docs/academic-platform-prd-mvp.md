# PRD + MVP: Hebrew-First Academic Source-Grounded Platform

## 1) Product Vision
Build an academic research platform where users upload PDF/DOCX files (primarily Hebrew), query only that source corpus, extract exact quotes, and organize evidence with full traceability.

### Core Promise
- **100% source-grounded output**: no unsupported facts, no hallucinations.
- **Exact text fidelity**: quotes must match original source text exactly.
- **User control**: users can compare multiple candidate quotes and choose the preferred one.

---

## 2) Problem Statement
Researchers working with many academic files (especially Hebrew papers) need a safe way to:
- Ask questions and get answers strictly from uploaded documents.
- Link every claim to a source article and location.
- Compare several possible quotes and select the best quote for their purpose.
- Edit, refine, and organize results through chat prompts.

Current tools either lack strict grounding, do not handle Hebrew well, or do not provide robust quote-verification workflows.

---

## 3) Goals and Non-Goals

### Goals
1. Upload PDF and DOCX files into a private corpus.
2. Support Hebrew-first processing (target: ~90% of documents in Hebrew).
3. Provide grounded Q&A with mandatory citations to source articles.
4. Return exact quote candidates for each claim.
5. Let user choose the best quote among multiple candidates.
6. Guarantee that quoted text matches source exactly.
7. Provide a chat box that can modify, add, and reorganize outputs while keeping citations.
8. Allow switching AI engine/model from the chat interface.

### Non-Goals (MVP)
- Perfect OCR for low-quality scans.
- Real-time multi-user collaboration.
- Full citation style auto-formatting (APA/MLA/BibTeX perfection).
- External publishing integrations (Overleaf/Google Docs plugins).

---

## 4) Target Users
- Graduate students and researchers.
- Legal/policy analysts working with Hebrew and bilingual sources.
- Writers preparing literature reviews and evidence-based reports.

---

## 5) Key User Stories
1. **Upload and index**
   - As a user, I upload PDF/DOCX files and the system indexes them for search.
2. **Hebrew query support**
   - As a user, I ask questions in Hebrew and get grounded answers from uploaded sources.
3. **Article-linked answers**
   - As a user, every answer sentence has citation(s) to specific article/page/section.
4. **Exact quote retrieval**
   - As a user, I can get verbatim quotes only (no paraphrase) for critical claims.
5. **Best quote selection**
   - As a user, I see several quote options and select my preferred quote.
6. **Chat-based editing**
   - As a user, I use chat to add/remove/edit content while preserving traceability.
7. **Engine switching**
   - As a user, I can switch engine/model in chat settings for generation behavior.

---

## 6) Functional Requirements

### A. Document ingestion
- Accept `.pdf`, `.docx`.
- Parse text with Hebrew-aware extraction.
- Store location metadata: document, page, paragraph/span offsets.
- Mark extraction confidence; flag pages with uncertain parsing.

### B. Hebrew-first language handling
- Detect document language per chunk (Hebrew/English/other).
- Use Hebrew-friendly tokenization/chunking.
- Support right-to-left (RTL) rendering in viewer and chat UI.

### C. Grounded retrieval
- Hybrid retrieval (BM25 + vector).
- Return top evidence chunks with confidence.
- Reject unsupported responses with: “Insufficient evidence in uploaded sources.”

### D. Answer generation with strict citations
- Each factual sentence must include citation(s).
- Inline citation format includes article/document name + page + offset.
- Optional “strict quote mode”: answer composed only from exact quotes and minimal connective text.

### E. Quote candidate workflow
- For any claim/query, return N quote candidates (default N=3).
- For each candidate:
  - exact quote text,
  - article/document reference,
  - page/section,
  - relevance score.
- User can choose one quote as “preferred evidence.”

### F. Claim-evidence linking
- Users create claim cards and attach one/multiple quote snippets.
- Show support strength and contradiction markers across sources.

### G. Chat box and edit operations
- Chat supports commands like:
  - “Add a section comparing methods.”
  - “Rewrite in concise Hebrew with same citations.”
  - “Replace quote #2 with quote #1 in section Results.”
- All edits must maintain citation mapping.
- Chat settings include engine/model selector.

### H. Export
- MVP export to Markdown (with citations and selected quotes).
- Optional post-MVP export to DOCX.

---

## 7) Non-Functional Requirements
- **Accuracy:** zero tolerance for fabricated facts.
- **Quote fidelity:** exact character-level match for quoted spans.
- **Traceability:** every claim links to evidence.
- **Privacy:** uploaded docs are private by default.
- **Performance target:** typical query response < 5 seconds (corpus up to 50 papers).

---

## 8) Anti-Hallucination & Exactness Guardrails
1. Retrieval-required generation.
2. Sentence-level citation coverage checker (block uncited factual sentences).
3. Quote validator: compare returned quote string against source span (exact match).
4. Unsupported-claim blocker: if no evidence, return no-answer template.
5. Contradiction alert when sources disagree on a claim.
6. Strict mode toggle for regulated/high-stakes work.

---

## 9) MVP Scope

### In Scope
- PDF/DOCX upload and indexing.
- Hebrew-first retrieval and grounded Q&A.
- Exact quote candidate panel (top 3 options).
- Preferred quote selection and claim-evidence cards.
- Chat box for add/edit/reorganize with citation preservation.
- Engine/model selector in chat settings.
- Markdown export.

### Out of Scope (Post-MVP)
- Advanced OCR for poor scans.
- Multi-user collaboration.
- External integrations.
- Full citation-style automation.

---

## 10) Success Metrics (MVP)
1. **Citation coverage:** 100% of factual answer sentences cited.
2. **Quote fidelity pass rate:** 100% exact-match on sampled quotes.
3. **Grounding precision:** >= 97% claims supported by linked evidence.
4. **Hebrew usability:** >= 4/5 satisfaction from Hebrew-first user cohort.
5. **Quote selection efficiency:** median < 45 sec to pick preferred quote.

---

## 11) UX Definition (MVP)

### Main screens
1. **Library**: uploaded articles, ingestion status, language distribution.
2. **Reader + Evidence panel**: source viewer with highlighted citations/quotes.
3. **Chat workspace**:
   - message input,
   - citations in answers,
   - edit/add commands,
   - engine/model dropdown.
4. **Claim board**: claim cards, linked quotes, preferred quote tag.

### Chat behavior
- Replies include:
  - direct answer,
  - citation list,
  - optional quote candidates section.
- User can click citation to jump to exact source location.

---

## 12) Technical Architecture (MVP)

### Frontend
- React app with RTL support.
- Components:
  - Upload manager,
  - Chat box + engine selector,
  - Quote candidate chooser,
  - Claim card board,
  - Source viewer with highlights.

### Backend APIs
- `POST /documents/upload`
- `GET /documents/:id/status`
- `POST /query`
- `POST /quotes/candidates`
- `POST /claims`
- `PATCH /claims/:id/preferred-quote`
- `POST /chat/rewrite`
- `POST /export/markdown`

### Processing pipeline
1. Upload
2. Parse (PDF/DOCX)
3. Hebrew-aware chunking + metadata tagging
4. Embedding + BM25 indexing
5. Hybrid retrieval
6. Constrained generation
7. Citation + quote exact-match validators
8. Response delivery

---

## 13) Data Model (High-Level)
- **Document**: id, title, type, language_ratio, status.
- **Chunk**: id, document_id, page, span_start, span_end, text.
- **Query**: id, prompt, language, created_at.
- **AnswerSentence**: id, answer_id, text, citation_count.
- **Citation**: id, answer_sentence_id, chunk_id, location.
- **QuoteCandidate**: id, query_id, chunk_id, quote_text, score, exact_match_verified.
- **ClaimCard**: id, text, preferred_quote_candidate_id, support_score.

---

## 14) MVP Delivery Plan

### Phase 1 (Weeks 1-2): Ingestion + Hebrew baseline
- Upload, parsing, indexing, RTL-capable UI baseline.

### Phase 2 (Weeks 3-4): Grounded chat + citations
- Query endpoint, sentence-level citation enforcement, no-evidence fallback.

### Phase 3 (Weeks 5-6): Quote candidates + selection
- Top-N quote generation, exact-match validator, preferred quote workflow.

### Phase 4 (Week 7): Claim board + export hardening
- Claim-evidence linking, markdown export, QA and pilot.

---

## 15) Risks and Mitigations
- **Hebrew parsing issues**
  - Use parser fallback chain + extraction confidence warnings.
- **False confidence in unsupported outputs**
  - Hard block uncited factual content.
- **Quote mismatch bugs**
  - Enforce character-level source comparison before returning quote.
- **Latency from heavy retrieval**
  - Caching and reranking optimization.

---

## 16) Acceptance Criteria (MVP)
1. Given Hebrew documents, when user asks a Hebrew question, then answer includes only source-grounded statements with citations.
2. Given a query, when quote candidates are returned, then each quote exactly matches source text and links to article/page.
3. Given multiple quote candidates, user can set one as preferred and it is used in generated output.
4. Given chat rewrite/add command, output remains fully cited and linked.
5. Given no supporting evidence, system returns an explicit insufficient-evidence response and no fabricated content.

---

## 17) Detailed MVP Requirements (P0 / P1)

### P0 (must ship)
- Upload PDF/DOCX and complete ingestion status tracking.
- Hebrew RTL-safe display in viewer and chat.
- Grounded Q&A with mandatory sentence-level citations.
- Quote candidates (top 3) with exact-match verification.
- Preferred quote selection and claim-evidence linking.
- Insufficient-evidence fallback (no fabricated response).
- Chat rewrite/add/edit while preserving citation links.
- Engine/model selector in chat settings.

### P1 (fast follow)
- DOCX export with inline citations.
- Contradiction detection and conflict explanation.
- Cross-document comparison templates (methods/findings tables).
- Source quality scoring (peer-reviewed indicator/manual metadata).

---

## 18) API Contracts (MVP Draft)

### `POST /query`
**Request**
```json
{
  "projectId": "string",
  "prompt": "string",
  "language": "he",
  "mode": "grounded|strict_quote",
  "engine": "model-id"
}
```

**Response**
```json
{
  "answer": "string",
  "sentences": [
    {
      "text": "string",
      "citations": [
        {"documentId": "string", "page": 12, "span": [100, 190]}
      ]
    }
  ],
  "quoteCandidates": [
    {
      "id": "qc_1",
      "text": "exact source quote",
      "documentId": "string",
      "page": 12,
      "score": 0.91,
      "exactMatchVerified": true
    }
  ],
  "insufficientEvidence": false
}
```

### `PATCH /claims/:id/preferred-quote`
**Request**
```json
{
  "quoteCandidateId": "qc_1"
}
```

**Response**
```json
{
  "claimId": "clm_1",
  "preferredQuoteCandidateId": "qc_1",
  "updated": true
}
```

---

## 19) Quality Gates Before Launch
1. **Citation Gate**: block any factual sentence without citation.
2. **Quote Gate**: block any quote failing exact character-level source match.
3. **Hebrew UX Gate**: RTL rendering verified across core screens.
4. **Fallback Gate**: unsupported prompts always return insufficient-evidence template.
5. **Audit Gate**: every answer stores trace logs (retrieved chunks + chosen citations).

---

## 20) Launch Readiness Checklist
- Product
  - Finalize strict mode default behavior.
  - Finalize quote-candidate ranking logic.
- Engineering
  - Complete ingestion retry/monitoring.
  - Implement citation and quote validators as blocking middleware.
- QA
  - Hebrew regression suite (RTL, punctuation, mixed-language text).
  - End-to-end grounding tests across at least 100 prompts.
- Pilot
  - 5-10 Hebrew-first researchers for 1-week pilot.
  - Collect trust score, quote-selection speed, and error reports.

---

## 21) Engineering Backlog (First 3 Sprints)

### Sprint 1: Ingestion + Retrieval Foundation
- Implement PDF/DOCX upload endpoint with virus/file-type checks.
- Build parser pipeline with fallback parser strategy and extraction confidence flags.
- Persist chunk records with page + span offsets.
- Add BM25 + vector indexing jobs and ingestion progress statuses.
- Done when: 95%+ of test Hebrew docs are parsed and searchable.

### Sprint 2: Grounded Chat + Quote Candidates
- Implement `POST /query` with retrieval-required generation.
- Add sentence-level citation attachment and validator middleware.
- Implement quote candidate generation (top 3) with exact-match verification.
- Add insufficient-evidence template path.
- Done when: uncited factual outputs are blocked in automated tests.

### Sprint 3: Claim Workflow + Export
- Implement claim cards and preferred quote selection endpoint.
- Add chat rewrite/edit pipeline with citation-preservation checks.
- Implement Markdown export including references and preferred quotes.
- Add trace logs for answer→citation→chunk lineage.
- Done when: end-to-end flow from upload to export passes QA scenarios.

---

## 22) Test Strategy (MVP)

### Automated tests
- **Unit tests**
  - Citation validator logic.
  - Exact quote matcher logic (character-level equality).
  - Hebrew RTL rendering helpers and tokenizer edge cases.
- **Integration tests**
  - Upload → parse → index → query flow.
  - Query with no evidence returns fallback template.
  - Preferred quote update persists and reflects in output.
- **E2E tests**
  - User uploads Hebrew docs, asks a question, selects quote, exports markdown.

### Golden dataset
- Build a benchmark set of Hebrew academic passages with known expected answers and quote spans.
- Track regression score each release:
  - citation coverage,
  - quote match accuracy,
  - fallback correctness,
  - latency p95.

---

## 23) Analytics & Observability
- Capture per-query telemetry:
  - retrieval latency,
  - generation latency,
  - number of cited sentences,
  - number of rejected uncited sentences,
  - quote match pass/fail.
- Dashboard KPIs:
  - citation coverage rate,
  - quote exact-match rate,
  - insufficient-evidence response rate,
  - median time-to-select preferred quote.
- Alerting:
  - quote exact-match rate drops below 99.5% rolling window,
  - citation coverage drops below 100% factual-sentence policy.

---

## 24) Example User Prompt Patterns
- “ענה בעברית בלבד, עם ציטוטים מדויקים לכל טענה.”
- “תן לי 3 ציטוטים אפשריים לטענה הזו, וציין מאמר + עמוד.”
- “ארגן את הממצאים לפי נושאים והוסף קישורי מקור לכל סעיף.”
- “שכתב את הפסקה בקיצור, בלי לשנות משמעות ובלי למחוק ציטוטים.”
- “אם אין מקור ברור — תגיד שאין מספיק ראיות.”
