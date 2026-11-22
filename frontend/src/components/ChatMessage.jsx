import React, { useEffect, useState } from 'react';
import Logo from './logo';
import { useApp } from '../context/AppContext';

export default function ChatMessage({ message, onStreamProgress }) {
  const { openSourceViewer, showToast } = useApp();
  const [vote, setVote] = useState(null);

  const shouldAnimate =
    message.role === 'assistant' && Boolean(message.animate) && !message.isError;

  const [visibleChars, setVisibleChars] = useState(
    shouldAnimate ? 0 : (message.content || '').length
  );

  const fullText = message.content || '';
  const isStreaming = shouldAnimate && visibleChars < fullText.length;

  useEffect(() => {
    if (!shouldAnimate) {
      setVisibleChars(fullText.length);
      return;
    }

    let current = 0;
    // Scales speed so short answers feel crisp and long answers stay snappy
    const stepSize = fullText.length > 500 ? 6 : 3;
    const intervalMs = 18;

    const timer = setInterval(() => {
      current = Math.min(fullText.length, current + stepSize);
      setVisibleChars(current);
      if (onStreamProgress) onStreamProgress();

      if (current >= fullText.length) {
        clearInterval(timer);
      }
    }, intervalMs);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message.id, fullText, shouldAnimate]);

  if (message.role === 'user') {
    return (
      <div className="chat-row user fade-up">
        <div className="chat-bubble-user">{message.content}</div>
        <span className="avatar-circle emerald" style={{ flexShrink: 0 }}>
          SR
        </span>
      </div>
    );
  }

  const displayedText = isStreaming ? fullText.slice(0, visibleChars) : fullText;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      showToast('Answer copied to clipboard.');
    } catch {
      showToast('Could not copy text.', 'error');
    }
  };

  return (
    <div className="chat-row fade-up">
      <div style={{ marginTop: 2, flexShrink: 0 }}>
        <Logo size={32} />
      </div>

      <div
        className="chat-bubble-ai"
        style={
          message.isError
            ? { borderColor: '#fecaca', background: '#fef2f2', color: '#991b1b' }
            : undefined
        }
      >
        <div style={{ whiteSpace: 'pre-wrap' }}>
          {displayedText}
          {isStreaming && <span className="stream-cursor" aria-hidden="true" />}
        </div>

        {!isStreaming && message.sources && message.sources.length > 0 && (
          <div className="chat-sources-box fade-up">
            <div className="chat-sources-title">Sources ({message.sources.length})</div>
            {message.sources.map((src) => (
              <button
                key={src.id}
                type="button"
                className="source-row"
                onClick={() =>
                  openSourceViewer({
                    documentId: src.documentId,
                    filename: src.filename,
                    page: src.page || 1,
                    snippet: src.snippet || '',
                  })
                }
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <span className="pdf-icon-badge">PDF</span>
                  <span>
                    <strong>{src.filename}</strong>
                    {src.page ? ` — Page ${src.page}` : ''}
                  </span>
                </span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </button>
            ))}
          </div>
        )}

        {!isStreaming && !message.isError && (
          <div className="chat-actions fade-up">
            <button
              type="button"
              className="icon-action-btn"
              title="Copy answer"
              onClick={handleCopy}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>

            <button
              type="button"
              className={`icon-action-btn ${vote === 'up' ? 'active' : ''}`}
              title="Helpful"
              onClick={() => setVote(vote === 'up' ? null : 'up')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
              </svg>
            </button>

            <button
              type="button"
              className={`icon-action-btn ${vote === 'down' ? 'active' : ''}`}
              title="Not helpful"
              onClick={() => setVote(vote === 'down' ? null : 'down')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}