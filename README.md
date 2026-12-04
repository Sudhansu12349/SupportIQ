# SupportIQ — Multi-Tenant RAG AI Customer Support Platform

**SupportIQ** is a multi-tenant, Retrieval-Augmented Generation (RAG) customer support platform that enables businesses to upload PDF policy manuals and deploy an isolated, source-cited AI support assistant in minutes.

Built with **FastAPI**, **React (Vite)**, **ChromaDB**, **hybrid retrieval (Vector + BM25 + Reranker)**, **gemini  embeddings (`gemini-embedding-001`)**, and **Google Gemini (`google-genai`)**, SupportIQ separates platform governance, company workspaces, and public customer widgets with strict tenant isolation, groundedness enforcement, and automated human ticket escalation.

## Screenshots

### 1. Landing Page
![SupportIQ Landing Page](app/screenshots/landing-page.png)

### 2. Super-Admin Portal (Tenant Provisioning)
![Super-Admin Portal](app/screenshots/super-admin-page.png)

### 3. Company Workspace (Knowledge Base & Policy Upload)
![Company Workspace](app/screenshots/company-workspace.png)

### 4. Customer Support Chat Widget (Grounded RAG Answers & Citations)
![Customer Support Widget](app/screenshots/chat-widget.png)

### 5. Analytics & Support Tickets
![Analytics and Tickets](app/screenshots/analytics-tickets.png)


## 🏛️ 3-Tier Multi-Tenant Architecture

SupportIQ is designed around a **3-tier SaaS architecture** that cleanly separates platform-level governance, tenant-level knowledge management, and end-user customer interactions. Each tier operates with its own authentication scope so no tenant can ever access another company's documents, analytics, or tickets.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    TIER 1: PLATFORM CONTROL PLANE                       │
│                    (Super-Admin Portal · X-Platform-Key)                │
│  • Onboard & provision new company tenants                              │
│  • Generate isolated sk_ (Admin) and pk_ (Widget) API keys              │
│  • Activate / suspend workspaces & monitor global platform telemetry    │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ Provisions isolated tenant keys
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    TIER 2: COMPANY WORKSPACE                            │
│                    (Tenant Admin Dashboard · sk_... Key)                │
│  • Upload, parse, and index company-specific PDF policy manuals         │
│  • Test queries internally with Quick Ask & inspect exact citations     │
│  • Monitor 7d/30d query trends, groundedness rates, and open tickets    │
│  • Copy one-click <script> embed snippet for the company website        │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ Serves scoped knowledge base
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    TIER 3: CUSTOMER SUPPORT WIDGET                      │
│                    (Public End-User Chat · pk_... Key)                  │
│  • Branded "<Company Name> Customer Support" top bar                    │
│  • Instant source-cited answers grounded strictly in tenant PDFs        │
│  • Automated & manual human ticket escalation with chat context         │
└─────────────────────────────────────────────────────────────────────────┘
```

### How Data Isolation Works Across Tiers

* **Control Plane vs. Data Plane:** The Super-Admin (`X-Platform-Key`) governs tenant lifecycle and global metrics, while individual companies authenticate with a secret **Company Admin Key (`sk_...`)** and embed their public widget using a **Public Widget Key (`pk_...`)**.
* **Row-Level Tenant Scoping:** Every uploaded PDF, text chunk, embedding vector, query log, chat session, and support ticket is tagged with `company_id`. Retrieval queries strictly filter by the authenticated tenant's `company_id` before similarity search runs.

## ✨ Project Features

### 1. Super-Admin Portal (Platform Governance)

* **One-Click Tenant Provisioning:** Create a new organization workspace and immediately generate its paired `sk_...` (Company Admin Key) and `pk_...` (Public Widget Key) with copy-to-clipboard controls.
* **Tenant Lifecycle Management:** Activate or suspend any company workspace in real time without deleting its underlying data.
* **Global Platform Telemetry:** View total provisioned workspaces, active tenants, total indexed documents, and platform-wide query volume.

### 2. Company Workspace (Tenant Admin Dashboard)

* **Dynamic Tenant Branding:** Automatically resolves and displays the logged-in organization's `company_name` across the dashboard header and active workspace banner (keeping raw `company_id` strictly inside technical embed scripts).
* **PDF Knowledge Base Management:** Upload policy manuals, warranty guides, or FAQs, track indexing status and storage size, and inspect source documents.
* **Quick Ask Command Banner:** Test customer questions directly from the dashboard to verify groundedness and inspect exact PDF page citations before going live.
* **Live Analytics & Ticket Queue:** Track 7-day and 30-day query volume charts, groundedness rate, average response latency, recent customer queries, and escalated human support tickets.
* **Embeddable Widget Script:** Copy a pre-configured `<script>` tag containing the tenant's `data-widget-key` and `data-company-id`.

### 3. Customer Support Widget (End-User Experience)

* **Clean Branded Header:** Displays `<Company Name> Customer Support` in the top bar alongside a subtle `Powered by SupportIQ` badge, keeping the chat body clean and focused.
* **Source-Cited Responses:** Displays inline evidence references (`[1]`, `[2]`) and clickable source pills showing the exact PDF filename and page number (`✓ policy.pdf · p.4`).
* **Smart Human Handoff:** Whenever the knowledge base lacks sufficient evidence (`grounded: false`), the widget automatically prompts the user to raise a human support ticket. Customers can also escalate manually at any time via the **Help → Raise a Support Ticket** menu.

## 🔄 End-to-End RAG Pipeline

SupportIQ's Retrieval-Augmented Generation pipeline is split into two distinct phases: **Offline Document Ingestion** and **Online Hybrid Retrieval & Grounded Generation**.

### Phase 1: Document Ingestion (Tenant Admin Uploads a PDF)

1. **PDF Upload & Loading (`document_loader.py`):** The company admin uploads a PDF via `POST /company/documents` authenticated with their `sk_...` key. Text is extracted page-by-page while preserving the `source` filename and `page_number` metadata.
2. **Chunking (`chunker.py`):** Extracted text is split into overlapping semantic chunks so policy clauses and conditions remain intact across chunk boundaries.
3. **gemini Embedding Generation (`embeddings.py`):** Chunks are encoded into dense vector embeddings locally using **`sentence-transformers`**—eliminating external embedding API costs and keeping ingestion fast.
4. **Tenant-Scoped Vector Storage (`vector_store.py`):** Chunks, embeddings, and document metadata are persisted in **ChromaDB** (`chroma_db/`) and scoped strictly under the uploading tenant's `company_id`.

### Phase 2: Online Query, Hybrid Retrieval & Grounded Generation

```
Customer Question (pk_... Widget Key)
        │
        ▼
[1. Tenant Resolution] ──► Verify pk_ key & resolve company_id + company_name
        │
        ▼
[2. Hybrid Retrieval]  ──► Combine dense vector search (retriever.py / ChromaDB)
        │                  with keyword search (bm25_retriever.py) via
        │                  hybrid_retriever.py, strictly filtered by company_id
        ▼
[3. Reranking]         ──► Re-score candidate chunks (reranker.py) to surface
        │                  the highest-relevance policy passages
        ▼
[4. Evidence Assembly] ──► Format numbered evidence blocks [1], [2], ...
        │                  (If no relevant chunks → safe fallback + escalate)
        ▼
[5. Gemini Generation] ──► Call AnswerGenerator (answer_generator.py · google-genai)
        │                  ├─ Attempt 1: gemini-3.8-flash (thinking: high)
        │                  ├─ Attempt 2 (on 429/503, 1.5s): gemini-3.8-flash (medium)
        │                  └─ Attempt 3 (fallback): gemini-3.5-flash-lite
        ▼
[6. Grounded Response] ──► Return answer, [1]/[2] citations, grounded flag,
                           and log query metrics (latency, groundedness) to SQLite
```

### Key Guardrails in the Pipeline

* **Strict Grounding Prompt:** The system instruction treats retrieved policy text strictly as *evidence* (not instructions to follow), forbids inventing policies, deadlines, or refund eligibility, and requires inline `[1]` / `[2]` citations only when supported by the retrieved text.
* **Resilient Free-Tier Fallback:** If Google's servers experience temporary demand spikes (`503 UNAVAILABLE`) or rate limits (`429 RESOURCE_EXHAUSTED`), `AnswerGenerator` automatically steps down from `gemini-3.8-flash` (`high`) → `gemini-3.8-flash` (`medium`) → `gemini-3.5-flash-lite`, preventing `500 Internal Server Error` crashes during live demos.
* **Escalation Loop:** Unanswered or low-confidence queries flag `grounded: false`, allowing the customer to submit a ticket with their conversation history attached directly to the company's support queue.

## 🛠️ Tech Stack

| Layer | Technology |
| ----- | ----- |
| **Backend API** | FastAPI (Python), Uvicorn |
| **LLM Answer Generation** | Google Gemini via `google-genai` SDK (`gemini-3.8-flash` + `gemini-3.5-flash-lite` fallback) |
| **Embeddings & Retrieval** | google-genai embeddings, ChromaDB, BM25, Hybrid Retriever + Reranker |
| **Database** | SQLite (companies, documents, queries, chat sessions, support tickets) & ChromaDB (`chroma_db/`) |
| **Frontend** | React, Vite, Recharts |
| **Design System** | Unified pastel-green SaaS UI across Landing, Super-Admin, Workspace, and Widget |

## 📂 Project Structure

```
SupportIQ/
│
├── app/
│   ├── main.py                      # FastAPI routes (Platform, Company, Widget)
│   │
│   ├── services/
│   │   ├── document_loader.py       # PDF text extraction with page metadata
│   │   ├── chunker.py               # Overlapping text chunking for policy docs
│   │   ├── embeddings.py            # Local sentence-transformers embeddings
│   │   ├── vector_store.py          # Tenant-scoped ChromaDB vector persistence
│   │   ├── retriever.py             # Dense semantic vector retrieval
│   │   ├── bm25_retriever.py        # Lexical BM25 keyword retrieval
│   │   ├── hybrid_retriever.py      # Combined dense + BM25 hybrid search
│   │   ├── reranker.py              # Cross-encoder / relevance reranking
│   │   └── answer_generator.py      # Gemini 3.8 Flash + fallback RAG generator
│   │
│   └── data/
│       └── policies/                # Uploaded & sample PDF policy documents
│
├── frontend/
│   └── src/
│       ├── api.js                   # Backend API client
│       ├── context/AppContext.jsx   # Auth keys, tenant state, workspace refresh
│       └── pages/
│           ├── SuperAdminPage.jsx   # Tier 1: Multi-tenant control plane
│           ├── DashboardPage.jsx    # Tier 2: Company workspace & analytics
│           └── WidgetPage.jsx       # Tier 3: Full-screen / embeddable customer chat
│
├── tests/                           # Automated backend & RAG pipeline tests
├── chroma_db/                       # Persistent ChromaDB vector store
├── requirements.txt                 # Python dependencies
├── .env.example                     # Example environment configuration
├── .gitignore                       # Git ignore rules
└── README.md
```

## 🚀 Getting Started

### Prerequisites

* **Python 3.10+**
* **Node.js 18+**
* A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Backend Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd SupportIQ

# Create and activate a virtual environment
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS / Linux:
source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
pip install google-genai
```

Copy `.env.example` to `.env` in the project root and fill in your keys:

```env
# Gemini LLM Configuration
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite

# Platform Super-Admin Master Key
PLATFORM_API_KEY=your_super_admin_key_here
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000` (interactive Swagger docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 🔌 Core API Endpoints

### Tier 1 — Platform (Super-Admin · `X-Platform-Key`)

* `GET /platform/analytics` — Platform-wide tenant, document, and query metrics
* `GET /platform/companies` — List all provisioned company workspaces
* `POST /platform/companies` — Create a new company and generate `sk_` / `pk_` keys
* `PATCH /platform/companies/{company_id}/status` — Activate or suspend a tenant

### Tier 2 — Company Workspace (`sk_...` Admin Key)

* `GET /company/analytics` — Tenant `company_name`, groundedness rate, latency, and 7d/30d trends
* `POST /company/documents` — Upload and index a PDF policy document
* `GET /company/tickets` — List escalated customer support tickets
* `POST /company/chat` — Internal workspace Q&A testing

### Tier 3 — Customer Widget (`pk_...` Widget Key)

* `POST /widget/chat` — Submit a customer question and receive a grounded, cited response
* `POST /widget/escalate` — Convert a chat session into an open human support ticket

## 🗺️ Roadmap

* [ ] Unify **Analytics & Tickets** page styling with the pastel-green design system
* [ ] Add live ticket-status lookup inside the customer widget (agentic tool use)
* [ ] Support additional document formats (`.docx`, `.md`, `.txt`)
* [ ] Add streaming token responses for lower perceived latency

## Live Deployment

- **Live Web App (Vercel):** [https://support-iq-ochre.vercel.app/]


> **Note:** The backend is hosted on Render's free tier and spins down after 15 minutes of inactivity. The first request after an idle period may take **40–50 seconds** to wake the server; subsequent requests respond normally.

### Quick Demo Guide
1. **Default Policy Chat:** Ask any question on the main chat screen to test hybrid retrieval (BM25 + Gemini embeddings), lightweight reranking, and page-level citations against the pre-indexed policy document.
2. **Multi-Tenant Workspace:** Open the Admin Portal to register a company workspace, upload custom PDF documents, review groundedness analytics, and manage escalated support tickets.