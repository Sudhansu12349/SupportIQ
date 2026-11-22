import React, { useEffect, useState } from 'react';
import { fetchDocument, errorMessage } from '../api';
import { useApp } from '../context/AppContext';
import { normalizeDocument } from '../utils/normalizers';
import { FALLBACK_VIEWER_CONTENT } from '../utils/mockData';

export default function SourceViewerPage() {
  const { viewerTarget, setActivePage } = useApp();

  const [docMeta, setDocMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState(null);

  const initialPage = Number(viewerTarget?.page) || FALLBACK_VIEWER_CONTENT.page;
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    setCurrentPage(Number(viewerTarget?.page) || 1);
  }, [viewerTarget]);

  useEffect(() => {
    let cancelled = false;
    async function loadDetails() {
      if (!viewerTarget?.documentId) {
        setDocMeta(null);
        return;
      }
      setLoading(true);
      setErrMsg(null);
      try {
        const raw = await fetchDocument(viewerTarget.documentId);
        if (!cancelled) {
          setDocMeta(normalizeDocument(raw));
        }
      } catch (err) {
        if (!cancelled) {
          setErrMsg(errorMessage(err));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadDetails();
    return () => {
      cancelled = true;
    };
  }, [viewerTarget]);

  const filename =
    docMeta?.name || viewerTarget?.filename || FALLBACK_VIEWER_CONTENT.filename;
  const totalPages =
    Number(docMeta?.pages) || Math.max(currentPage, FALLBACK_VIEWER_CONTENT.totalPages);
  const thumbPages = Array.from({ length: Math.min(totalPages, 6) }, (_, i) => i + 1);
  if (!thumbPages.includes(currentPage) && currentPage <= totalPages) {
    thumbPages[thumbPages.length - 1] = currentPage;
  }

  return (
    <div className="viewer-card">
      {/* Top Viewer Toolbar */}
      <div className="viewer-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '6px 11px', fontSize: 13 }}
            onClick={() => setActivePage('uploads')}
          >
            ← Back to Uploads
          </button>
          <span style={{ fontWeight: 700, fontSize: 14 }}>
            Source: {filename}
          </span>
        </div>

        {/* Page Stepper */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5 }}>
          <button
            type="button"
            className="icon-action-btn"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            title="Previous page"
          >
            ‹
          </button>
          <span>
            Page <strong>{currentPage}</strong> of {totalPages}
          </span>
          <button
            type="button"
            className="icon-action-btn"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            title="Next page"
          >
            ›
          </button>
        </div>

        {/* Zoom + Chat Jump */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '4px 10px' }}
            onClick={() => setZoom((z) => Math.max(70, z - 10))}
          >
            −
          </button>
          <span style={{ fontSize: 13, minWidth: 44, textAlign: 'center', fontWeight: 600 }}>
            {zoom}%
          </span>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '4px 10px' }}
            onClick={() => setZoom((z) => Math.min(140, z + 10))}
          >
            +
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '6px 12px', fontSize: 13 }}
            onClick={() => setActivePage('chat')}
          >
            Ask in Chat →
          </button>
        </div>
      </div>

      {/* Thumbnail Rail + Document Canvas */}
      <div className="viewer-body">
        <div className="viewer-thumbs">
          {thumbPages.map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              className={`thumb-item ${currentPage === pageNum ? 'active' : ''}`}
              onClick={() => setCurrentPage(pageNum)}
            >
              <div
                style={{
                  height: 68,
                  background: '#f1f5f9',
                  borderRadius: 4,
                  padding: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  marginBottom: 6,
                }}
              >
                <div style={{ height: 5, width: '70%', background: '#cbd5e1', borderRadius: 2 }} />
                <div style={{ height: 4, width: '95%', background: '#e2e8f0', borderRadius: 2 }} />
                <div
                  style={{
                    height: 6,
                    width: '90%',
                    background: currentPage === pageNum ? '#fef08a' : '#e2e8f0',
                    borderRadius: 2,
                  }}
                />
                <div style={{ height: 4, width: '80%', background: '#e2e8f0', borderRadius: 2 }} />
              </div>
              <span style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontWeight: 700 }}>
                {pageNum}
              </span>
            </button>
          ))}
        </div>

        <div className="viewer-stage">
          {docMeta?.fileUrl ? (
            <iframe
              title={filename}
              src={`${docMeta.fileUrl}#page=${currentPage}`}
              style={{
                width: '100%',
                maxWidth: 820,
                minHeight: 620,
                border: 'none',
                borderRadius: 8,
                background: '#ffffff',
              }}
            />
          ) : (
            <div className="viewer-paper" style={{ transform: `scale(${zoom / 100})` }}>
              {loading && (
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                  Fetching document metadata from backend...
                </div>
              )}

              {errMsg && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: '#fef2f2',
                    color: '#991b1b',
                    fontSize: 13,
                    marginBottom: 16,
                  }}
                >
                  Metadata lookup note: {errMsg}
                </div>
              )}

              {docMeta && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: 10,
                    padding: 14,
                    marginBottom: 24,
                    borderRadius: 10,
                    background: '#f8fafc',
                    border: '1px solid var(--border-subtle)',
                    fontSize: 12.5,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Document ID: </span>
                    <strong style={{ wordBreak: 'break-all' }}>{docMeta.id}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Status: </span>
                    <span className="badge badge-green">{docMeta.status}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>File Size: </span>
                    <strong>{docMeta.fileSize}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Uploaded: </span>
                    <strong>{docMeta.uploadedAt}</strong>
                  </div>
                </div>
              )}

              {viewerTarget?.snippet ? (
                <div>
                  <h2 style={{ fontSize: 22, marginBottom: 14 }}>
                    Cited Passage — Page {currentPage}
                  </h2>
                  <p style={{ fontSize: 15, lineHeight: 1.75 }}>
                    <span className="highlight-mark">{viewerTarget.snippet}</span>
                  </p>
                </div>
              ) : (
                <div>
                  <h2 style={{ fontSize: 24, marginBottom: 18 }}>
                    {docMeta ? docMeta.name : FALLBACK_VIEWER_CONTENT.heading}
                  </h2>

                  <h3 style={{ fontSize: 16, marginBottom: 10 }}>
                    {FALLBACK_VIEWER_CONTENT.sections[0].title}
                  </h3>
                  <p style={{ fontSize: 15, lineHeight: 1.75, marginBottom: 22 }}>
                    <span className="highlight-mark">
                      {FALLBACK_VIEWER_CONTENT.sections[0].highlighted}
                    </span>
                  </p>

                  <h3 style={{ fontSize: 16, marginBottom: 10 }}>
                    {FALLBACK_VIEWER_CONTENT.sections[1].title}
                  </h3>
                  <ul style={{ paddingLeft: 20, lineHeight: 1.9, fontSize: 14.5 }}>
                    {FALLBACK_VIEWER_CONTENT.sections[1].bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}