# SupportIQ frontend

React + Vite + JavaScript frontend for the six approved SupportIQ screens. The FastAPI backend is kept separate and unchanged.

## Run locally

1. Install Node.js (npm is included with the standard Node.js installer).
2. In this folder, install the frontend dependencies:

   ```sh
   npm install
   ```

3. Start the FastAPI backend at `http://localhost:8000`. For another backend origin, copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to it.
4. Start the frontend:

   ```sh
   npm run dev
   ```

Vite serves the app at `http://localhost:5173`. The development proxy avoids a separate CORS configuration. In production, configure the backend origin through `VITE_API_BASE_URL` or serve the frontend and API behind the same host.

## Screens

- `/` — product landing page with the expandable Sudhansu Raj contact panel.
- `/dashboard` — live document counts, local recent questions, and clearly labeled sample activity.
- `/documents` — document listing, filtering, PDF upload, and document status.
- `/chat` — question and answer experience with backend citations.
- `/source` — PDF page viewer for PDFs uploaded in the current browser session, with citation details.
- `/analytics` — sample charts and live document/query counts; sample analytics are identified in the UI.

## Existing API integration

- `GET /documents` reads the `{ total_documents, documents }` response.
- `GET /documents/{document_id}` loads document metadata when opening a citation.
- `POST /documents/upload` sends one PDF at a time as multipart form data under the `file` field.
- `POST /chat` sends `{ "question": "…", "document_ids": ["…"] }` when one or more documents are selected, and reads `{ answer, citations: [{ source, page_number, rerank_score }] }`. Without a selection, it sends only `question` and uses the backend's default knowledge base.

The source viewer can render a PDF immediately after upload in the current browser session. The backend currently has no PDF download/stream route, so previously uploaded PDFs cannot be rendered there yet. Document deletion and analytics/evaluation endpoints are also not available; analytics charts use sample values and are labeled accordingly. The contact email and social profile destinations are placeholders to replace with Sudhansu's real links.
