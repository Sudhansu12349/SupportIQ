import React, { useState, useRef, useEffect } from 'react';
import { sendWidgetMessage, escalateWidgetSession, errorMessage } from '../api';
import { useApp } from '../context/AppContext';

export default function WidgetPage() {
  const { authKeys, saveAuthKey, setActivePage } = useApp();

  const urlKey = new URLSearchParams(window.location.search).get('key') || '';
  const isEmbedded = new URLSearchParams(window.location.search).get('embed') === '1';

  const [widgetKey, setWidgetKey] = useState(urlKey || authKeys.widgetKey || '');
  const [companyName, setCompanyName] = useState('Customer Support');
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hi! Ask me anything about our policies, orders, or services.',
      citations: [],
      grounded: true,
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  // Escalation ticket form state
  const [showEscalate, setShowEscalate] = useState(false);
  const [customerEmail, setCustomerEmail] = useState('');
  const [issueNote, setIssueNote] = useState('');
  const [escalating, setEscalating] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showEscalate]);

  const handleKeyChange = (val) => {
    setWidgetKey(val);
    saveAuthKey('widget', val);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    if (!widgetKey.trim()) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'Please enter a valid Widget Public Key (pk_live_...) above to connect.',
          citations: [],
          grounded: true,
        },
      ]);
      return;
    }

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await sendWidgetMessage(trimmed, sessionId, widgetKey);
      setSessionId(res.session_id);
      if (res.company_name) setCompanyName(res.company_name);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.answer,
          citations: res.citations || [],
          grounded: res.grounded,
        },
      ]);

      if (!res.grounded && !createdTicket) {
        setShowEscalate(true);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `Error: ${errorMessage(err)}`,
          citations: [],
          grounded: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleEscalate = async (e) => {
    e.preventDefault();
    setEscalating(true);
    try {
      const ticket = await escalateWidgetSession(
        {
          sessionId,
          customerEmail,
          issueNote,
        },
        widgetKey
      );
      setCreatedTicket(ticket);
      setShowEscalate(false);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `esc-err-${Date.now()}`,
          role: 'assistant',
          content: `Could not create ticket: ${errorMessage(err)}`,
          citations: [],
          grounded: true,
        },
      ]);
    } finally {
      setEscalating(false);
    }
  };

  const resetConversation = () => {
    setSessionId(null);
    setCreatedTicket(null);
    setShowEscalate(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: 'New conversation started. How can I help you today?',
        citations: [],
        grounded: true,
      },
    ]);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: isEmbedded ? '#ffffff' : '#f1f5f9',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isEmbedded ? 0 : 16,
      }}
    >
      {/* Top Preview Bar (Hidden when ?embed=1 is used inside an iframe) */}
      {!isEmbedded && (
        <div
          style={{
            width: '100%',
            maxWidth: 460,
            marginBottom: 10,
            display: 'flex',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <input
            type="text"
            value={widgetKey}
            onChange={(e) => handleKeyChange(e.target.value)}
            placeholder="Widget Key: pk_live_..."
            style={{
              flex: 1,
              padding: '7px 10px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 12.5,
              background: '#fff',
            }}
          />
          <button
            type="button"
            className="btn"
            style={{ padding: '7px 10px', fontSize: 12 }}
            onClick={() => setActivePage('dashboard')}
          >
            Admin
          </button>
        </div>
      )}

      {/* Widget Container */}
      <div
        style={{
          width: '100%',
          maxWidth: isEmbedded ? '100%' : 460,
          height: isEmbedded ? '100vh' : 620,
          background: '#ffffff',
          borderRadius: isEmbedded ? 0 : 16,
          boxShadow: isEmbedded ? 'none' : '0 12px 32px rgba(15, 23, 42, 0.12)',
          border: isEmbedded ? 'none' : '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: '#0f172a',
            color: '#ffffff',
            padding: '14px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{companyName}</div>
            <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
              Powered by SupportIQ AI
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => setShowEscalate((v) => !v)}
              style={{
                background: '#1e293b',
                color: '#e2e8f0',
                border: '1px solid #334155',
                borderRadius: 6,
                padding: '5px 9px',
                fontSize: 11.5,
                cursor: 'pointer',
              }}
            >
              Human Help
            </button>
            <button
              type="button"
              onClick={resetConversation}
              style={{
                background: 'transparent',
                color: '#94a3b8',
                border: '1px solid #334155',
                borderRadius: 6,
                padding: '5px 9px',
                fontSize: 11.5,
                cursor: 'pointer',
              }}
            >
              New Chat
            </button>
          </div>
        </div>

        {/* Messages Feed */}
        <div
          style={{
            flex: 1,
            padding: 16,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            background: '#f8fafc',
          }}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '84%',
                background: msg.role === 'user' ? '#2563eb' : '#ffffff',
                color: msg.role === 'user' ? '#ffffff' : '#0f172a',
                padding: '10px 14px',
                borderRadius: 12,
                border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
                fontSize: 13.5,
                lineHeight: 1.5,
              }}
            >
              <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>

              {msg.citations && msg.citations.length > 0 && (
                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {msg.citations.map((c, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: 11,
                        padding: '2px 7px',
                        borderRadius: 6,
                        background: '#eff6ff',
                        color: '#1d4ed8',
                        border: '1px solid #bfdbfe',
                      }}
                    >
                      {c.source} (p.{c.page_number})
                    </span>
                  ))}
                </div>
              )}

              {msg.role === 'assistant' && msg.grounded === false && !createdTicket && (
                <button
                  type="button"
                  onClick={() => setShowEscalate(true)}
                  style={{
                    marginTop: 8,
                    display: 'inline-block',
                    background: '#fef3c7',
                    color: '#92400e',
                    border: '1px solid #fde68a',
                    borderRadius: 6,
                    padding: '4px 10px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Escalate to Human Support
                </button>
              )}
            </div>
          ))}

          {sending && (
            <div style={{ fontSize: 12.5, color: '#64748b' }}>Searching knowledge base...</div>
          )}

          {createdTicket && (
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: '#ecfdf5',
                border: '1px solid #6ee7b7',
                fontSize: 12.5,
                color: '#065f46',
              }}
            >
              <strong>Ticket Created ({createdTicket.ticket_id})</strong>
              <div style={{ marginTop: 4 }}>{createdTicket.summary}</div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Escalation Drawer */}
        {showEscalate && !createdTicket && (
          <form
            onSubmit={handleEscalate}
            style={{
              padding: 12,
              background: '#fffbeb',
              borderTop: '1px solid #fde68a',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#92400e' }}>
              Create a Human Support Ticket
            </div>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Your email (optional)"
              style={{
                padding: '7px 10px',
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                fontSize: 12.5,
              }}
            />
            <input
              type="text"
              value={issueNote}
              onChange={(e) => setIssueNote(e.target.value)}
              placeholder="Extra details for the support team..."
              style={{
                padding: '7px 10px',
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                fontSize: 12.5,
              }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={escalating}
                style={{ padding: '6px 12px', fontSize: 12.5 }}
              >
                {escalating ? 'Submitting...' : 'Submit Ticket'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setShowEscalate(false)}
                style={{ padding: '6px 12px', fontSize: 12.5 }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Chat Input */}
        <form
          onSubmit={handleSend}
          style={{
            padding: 12,
            borderTop: '1px solid #e2e8f0',
            background: '#ffffff',
            display: 'flex',
            gap: 8,
          }}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question..."
            style={{
              flex: 1,
              padding: '9px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 13.5,
            }}
          />
          <button type="submit" className="btn btn-primary" disabled={sending}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}