import React, { useCallback, useEffect, useRef, useState } from 'react';
import { askQuestion, errorMessage } from '../api';
import { useApp } from '../context/AppContext';
import { normalizeChatResponse } from '../utils/normalizers';
import ChatMessage from '../components/ChatMessage';

const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

const SUGGESTED_QUESTIONS = [
  'What is the warranty period and what does it cover?',
  'Does it cover manufacturing defects or physical damage?',
  'What is the return and refund policy?',
];

export default function ChatPage() {
  const {
    documents,
    authKeys,
    companyAnalytics,
    handleUploadDocument,
    recordQuery,
    refreshCompanyWorkspace,
    pendingChatPrompt,
    setPendingChatPrompt,
    showToast,
  } = useApp();

  const isLiveTenant = Boolean(authKeys.companyAdminKey);

  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [uploadingInChat, setUploadingInChat] = useState(false);

  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const feedEndRef = useRef(null);
  const inlineFileInputRef = useRef(null);
  const sendingRef = useRef(false);

  const scrollToBottom = useCallback(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending, scrollToBottom]);

  // Reset chat state whenever the active company admin key changes
  useEffect(() => {
    setSelectedDocIds([]);
    setSessionId(null);
    setMessages([]);
  }, [authKeys.companyAdminKey]);

  const handleFreshUpload = async (fileList) => {
    const file = fileList?.[0];
    if (!file) return;

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      showToast(`"${file.name}" is not a PDF file.`, 'error');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      showToast(`"${file.name}" exceeds the 50 MB limit.`, 'error');
      return;
    }

    setUploadingInChat(true);
    try {
      const { uploadedId } = await handleUploadDocument(file);
      if (uploadedId) {
        setSelectedDocIds((prev) =>
          prev.includes(uploadedId) ? prev : [...prev, uploadedId]
        );
      }
    } catch {
      // Error toast already shown by AppContext
    } finally {
      setUploadingInChat(false);
      if (inlineFileInputRef.current) inlineFileInputRef.current.value = '';
    }
  };

  const sendQuestion = async (rawQuestion) => {
    const question = rawQuestion.trim();
    if (!question || sendingRef.current) return;

    sendingRef.current = true;
    setSending(true);

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    recordQuery(question);

    try {
      const response = await askQuestion(question, selectedDocIds, sessionId);
      if (response?.session_id) {
        setSessionId(response.session_id);
      }

      const { answer, sources } = normalizeChatResponse(response);

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: answer,
          sources,
          animate: true,
        },
      ]);

      if (isLiveTenant) {
        refreshCompanyWorkspace(true);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `Request failed: ${errorMessage(err)}`,
          sources: [],
          isError: true,
        },
      ]);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  useEffect(() => {
    if (pendingChatPrompt) {
      const q = pendingChatPrompt;
      setPendingChatPrompt('');
      sendQuestion(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingChatPrompt]);

  const handleResetChat = () => {
    setMessages([]);
    setSessionId(null);
  };

  const selectedDocs = documents.filter((d) => selectedDocIds.includes(d.id));

  const toggleDocSelection = (docId) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const filteredPickerDocs = documents.filter((d) =>
    d.name.toLowerCase().includes(pickerSearch.toLowerCase())
  );

  return (
    <div className="chat-shell">
      <input
        ref={inlineFileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        style={{ display: 'none' }}
        onChange={(e) => handleFreshUpload(e.target.files)}
      />

      <div className="page-header" style={{ marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 className="page-title">Admin Chat Playground</h1>
            <span
              className="badge"
              style={{
                background: isLiveTenant ? '#d1fae5' : '#f1f5f9',
                color: isLiveTenant ? '#047857' : '#475569',
                fontSize: 12,
                padding: '4px 10px',
              }}
            >
              {isLiveTenant
                ? `Workspace: ${companyAnalytics?.company_id || 'Active Company'}`
                : 'Demo Workspace (comp_default)'}
            </span>
          </div>
          <p className="page-subtitle">
            Test your company&apos;s uploaded PDFs, inspect page citations, or upload drafts inline.
          </p>
        </div>

        {(messages.length > 0 || sessionId) && (
          <button
            type="button"
            className="btn btn-outline"
            style={{ fontSize: 13 }}
            onClick={handleResetChat}
          >
            New Chat
          </button>
        )}
      </div>

      {/* Selected PDF chips + selector & upload controls */}
      <div className="active-docs-bar">
        {selectedDocs.length === 0 ? (
          <span className="badge badge-green" style={{ padding: '6px 12px' }}>
            {isLiveTenant
              ? `Searching All Company PDFs (${documents.length})`
              : 'Default Policy Active (Demo Mode)'}
          </span>
        ) : (
          selectedDocs.map((doc) => (
            <span key={doc.id} className="doc-chip">
              <span className="pdf-icon-badge" style={{ width: 22, height: 22 }}>
                PDF
              </span>
              <span>{doc.name}</span>
              <button
                type="button"
                className="doc-chip-remove"
                onClick={() => toggleDocSelection(doc.id)}
                title="Remove document"
              >
                ×
              </button>
            </span>
          ))
        )}

        <button
          type="button"
          className="btn btn-outline"
          style={{ padding: '6px 12px', fontSize: 13 }}
          onClick={() => setPickerOpen(true)}
        >
          + Select from Library ({documents.length})
        </button>

        <button
          type="button"
          className="chat-upload-btn"
          disabled={uploadingInChat}
          onClick={() => inlineFileInputRef.current?.click()}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          {uploadingInChat ? 'Uploading PDF...' : 'Fresh Upload'}
        </button>
      </div>

      {/* Conversation feed */}
      <div className="chat-feed">
        {messages.length === 0 ? (
          <div className="card" style={{ margin: 'auto', maxWidth: 640, textAlign: 'center', padding: 34 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
              Test Your Knowledge Base
            </h3>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 20 }}>
              {isLiveTenant
                ? 'Queries here search only your active company workspace and support multi-turn follow-ups.'
                : 'Attach a fresh PDF right here, pick from your uploaded library, or ask directly against the default policy.'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="btn btn-outline"
                  style={{ justifyContent: 'flex-start', textAlign: 'left', fontWeight: 500 }}
                  onClick={() => sendQuestion(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              onStreamProgress={scrollToBottom}
            />
          ))
        )}

        {sending && (
          <div className="chat-row fade-up">
            <div
              className="chat-bubble-ai"
              style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <span className="live-dot pulse" />
              <span>Retrieving relevant chunks and generating grounded answer...</span>
            </div>
          </div>
        )}
        <div ref={feedEndRef} />
      </div>

      {/* Sticky follow-up input with inline PDF upload button */}
      <form
        className="chat-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
      >
        <button
          type="button"
          className="icon-action-btn"
          title="Upload a fresh PDF and attach to this chat"
          disabled={uploadingInChat}
          onClick={() => inlineFileInputRef.current?.click()}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
          </svg>
        </button>

        <input
          type="text"
          placeholder={
            uploadingInChat
              ? 'Uploading & indexing your PDF...'
              : 'Ask a question about your company documents...'
          }
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending || uploadingInChat}
        />

        <button
          type="submit"
          className="btn btn-primary"
          disabled={sending || uploadingInChat || !input.trim()}
          style={{ padding: '8px 16px' }}
          title="Send question"
        >
          <span>Send</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>

      {/* Document selector modal */}
      {pickerOpen && (
        <div className="modal-backdrop" onClick={() => setPickerOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header" style={{ marginBottom: 12 }}>
              <h3 className="card-title">Select Documents for Chat</h3>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '4px 8px' }}
                onClick={() => setPickerOpen(false)}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <div className="search-box" style={{ flex: 1, minWidth: 0 }}>
                <input
                  type="text"
                  placeholder="Filter uploaded PDFs..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="chat-upload-btn"
                disabled={uploadingInChat}
                onClick={() => inlineFileInputRef.current?.click()}
              >
                {uploadingInChat ? 'Uploading...' : '+ New PDF'}
              </button>
            </div>

            <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {filteredPickerDocs.length === 0 ? (
                <div style={{ padding: 18, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13.5 }}>
                  No documents found. Click &ldquo;+ New PDF&rdquo; to upload one.
                </div>
              ) : (
                filteredPickerDocs.map((doc) => {
                  const checked = selectedDocIds.includes(doc.id);
                  return (
                    <label
                      key={doc.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '9px 12px',
                        borderRadius: 9,
                        border: `1px solid ${checked ? '#10b981' : '#e2e8f0'}`,
                        background: checked ? '#ecfdf5' : '#ffffff',
                        cursor: 'pointer',
                        fontSize: 13.5,
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleDocSelection(doc.id)}
                        />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {doc.name}
                        </span>
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
                        {doc.fileSize}
                      </span>
                    </label>
                  );
                })
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setSelectedDocIds([])}
              >
                Use All PDFs
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPickerOpen(false)}
              >
                Done ({selectedDocIds.length || 'All'})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}