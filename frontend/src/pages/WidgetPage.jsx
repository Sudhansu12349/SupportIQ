import React, { useState, useRef, useEffect } from 'react';
import { sendWidgetMessage, escalateWidgetSession, errorMessage } from '../api';
import { useApp } from '../context/AppContext';
import Logo from '../components/logo';

const STARTER_PROMPTS = [
  {
    title: 'Policies & Coverage',
    text: 'What is covered under your standard warranty or return policy?',
  },
  {
    title: 'Account & Setup',
    text: 'How do I get started or update my account settings?',
  },
  {
    title: 'Billing & Support',
    text: 'Can you help me with a billing question or custom request?',
  },
];

function getInitials(name) {
  const words = (name || 'CS').trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const SCOPED_STYLES = `
  .siq-widget-page {
    --bg-page: #f6fdf9;
    --bg-mint: #ecfdf5;
    --bg-mint-deep: #d1fae5;
    --border-sage: #bcebd4;
    --border-soft: #d9f2e5;
    --primary: #059669;
    --primary-bright: #10b981;
    --primary-hover: #047857;
    --forest: #064e3b;
    --ink: #0f2922;
    --slate: #475569;
    --muted: #64748b;

    height: 100vh;
    width: 100%;
    display: flex;
    flex-direction: column;
    background:
      radial-gradient(circle at 10% 10%, rgba(167, 243, 208, 0.32) 0%, transparent 40%),
      radial-gradient(circle at 90% 15%, rgba(110, 231, 183, 0.24) 0%, transparent 42%),
      var(--bg-page);
    color: var(--ink);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    overflow: hidden;
  }

  .siq-widget-page * {
    box-sizing: border-box;
  }

  /* Header */
  .siq-w-header {
    height: 68px;
    padding: 0 28px;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border-sage);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-shrink: 0;
    z-index: 30;
  }

  .siq-w-brand-group {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .siq-w-back-btn {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    border: 1px solid var(--border-sage);
    background: var(--bg-mint);
    color: var(--forest);
    display: grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .siq-w-back-btn:hover {
    background: var(--bg-mint-deep);
    border-color: #6ee7b7;
  }

  .siq-w-avatar {
    width: 38px;
    height: 38px;
    border-radius: 11px;
    background: linear-gradient(135deg, #059669 0%, #10b981 100%);
    color: #ffffff;
    font-size: 14px;
    font-weight: 800;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
  }

  .siq-w-title-wrap {
    min-width: 0;
  }

  .siq-w-company {
    font-size: 16px;
    font-weight: 800;
    color: var(--forest);
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .siq-w-sub {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--slate);
    font-weight: 500;
    margin-top: 2px;
  }

  .siq-w-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--primary-bright);
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
  }

  .siq-w-powered {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 5px 12px;
    border-radius: 999px;
    background: var(--bg-mint);
    border: 1px solid var(--border-sage);
    font-size: 12px;
    font-weight: 600;
    color: var(--forest);
    margin-left: 6px;
    white-space: nowrap;
  }

  .siq-w-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    position: relative;
  }

  .siq-w-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 14px;
    border-radius: 10px;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border-sage);
    background: #ffffff;
    color: var(--forest);
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .siq-w-btn:hover {
    background: var(--bg-mint);
    border-color: #6ee7b7;
  }

  .siq-w-btn-mint {
    background: var(--bg-mint);
    color: var(--primary-hover);
  }

  /* Help Dropdown */
  .siq-w-help-wrap {
    position: relative;
  }

  .siq-w-help-menu {
    position: absolute;
    right: 0;
    top: calc(100% + 8px);
    width: 260px;
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 14px;
    padding: 8px;
    box-shadow: 0 18px 36px rgba(6, 78, 59, 0.12);
    z-index: 40;
  }

  .siq-w-help-item {
    width: 100%;
    text-align: left;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 10px;
    padding: 10px 12px;
    cursor: pointer;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .siq-w-help-item:hover {
    background: var(--bg-mint);
    border-color: var(--border-sage);
  }

  .siq-w-help-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: var(--bg-mint-deep);
    color: var(--primary-hover);
    display: grid;
    place-items: center;
    flex-shrink: 0;
    margin-top: 1px;
  }

  /* Main Chat Feed Area */
  .siq-w-main {
    flex: 1;
    overflow-y: auto;
    padding: 28px 24px 20px;
    display: flex;
    flex-direction: column;
  }

  .siq-w-thread {
    width: 100%;
    max-width: 820px;
    margin: 0 auto;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  /* Welcome Hero State */
  .siq-w-welcome {
    margin: auto 0;
    padding: 24px 0 12px;
    text-align: center;
  }

  .siq-w-welcome-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: 999px;
    background: #ffffff;
    border: 1px solid var(--border-sage);
    color: var(--primary-hover);
    font-size: 12.5px;
    font-weight: 700;
    margin-bottom: 16px;
    box-shadow: 0 4px 12px rgba(6, 78, 59, 0.04);
  }

  .siq-w-welcome h1 {
    font-size: 30px;
    font-weight: 800;
    color: var(--forest);
    letter-spacing: -0.025em;
    margin: 0 0 10px;
  }

  .siq-w-welcome p {
    font-size: 15px;
    color: var(--slate);
    max-width: 520px;
    margin: 0 auto 28px;
  }

  .siq-w-starters {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    text-align: left;
  }

  .siq-w-starter-card {
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 14px;
    padding: 16px;
    cursor: pointer;
    text-align: left;
    box-shadow: 0 6px 18px rgba(6, 78, 59, 0.04);
    transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
  }

  .siq-w-starter-card:hover {
    transform: translateY(-2px);
    border-color: #6ee7b7;
    box-shadow: 0 12px 24px rgba(6, 78, 59, 0.08);
  }

  .siq-w-starter-title {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--primary);
    margin-bottom: 6px;
  }

  .siq-w-starter-text {
    font-size: 13.5px;
    font-weight: 600;
    color: var(--forest);
    line-height: 1.45;
  }

  /* Message Bubbles */
  .siq-w-row {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .siq-w-row.user {
    justify-content: flex-end;
  }

  .siq-w-bot-avatar {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: var(--bg-mint-deep);
    border: 1px solid var(--border-sage);
    display: grid;
    place-items: center;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .siq-w-bubble {
    max-width: 78%;
    padding: 13px 17px;
    border-radius: 16px;
    font-size: 14.5px;
    line-height: 1.62;
    white-space: pre-wrap;
  }

  .siq-w-bubble.user {
    background: linear-gradient(135deg, #059669 0%, #10b981 100%);
    color: #ffffff;
    border-bottom-right-radius: 4px;
    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.22);
    font-weight: 500;
  }

  .siq-w-bubble.assistant {
    background: #ffffff;
    color: var(--ink);
    border: 1px solid var(--border-sage);
    border-bottom-left-radius: 4px;
    box-shadow: 0 4px 14px rgba(6, 78, 59, 0.04);
  }

  .siq-w-citations {
    margin-top: 12px;
    padding-top: 10px;
    border-top: 1px solid var(--border-soft);
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .siq-w-citation-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 8px;
    background: var(--bg-mint);
    color: var(--primary-hover);
    border: 1px solid var(--border-sage);
  }

  .siq-w-inline-escalate {
    margin-top: 12px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 13px;
    border-radius: 10px;
    background: var(--bg-mint);
    color: var(--forest);
    border: 1px solid #6ee7b7;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s ease;
  }

  .siq-w-inline-escalate:hover {
    background: var(--bg-mint-deep);
  }

  /* Typing Indicator */
  .siq-w-typing {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 16px;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid var(--border-sage);
    font-size: 13px;
    color: var(--slate);
    font-weight: 500;
  }

  @keyframes siqBounce {
    0%, 80%, 100% { transform: scale(0.75); opacity: 0.45; }
    40% { transform: scale(1.1); opacity: 1; }
  }

  .siq-w-dots {
    display: inline-flex;
    gap: 4px;
  }

  .siq-w-dots span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--primary-bright);
    animation: siqBounce 1.2s infinite ease-in-out both;
  }

  .siq-w-dots span:nth-child(2) { animation-delay: 0.16s; }
  .siq-w-dots span:nth-child(3) { animation-delay: 0.32s; }

  /* Ticket Confirmation Card */
  .siq-w-ticket-receipt {
    background: #ffffff;
    border: 1px solid #6ee7b7;
    border-left: 4px solid var(--primary);
    border-radius: 14px;
    padding: 16px 18px;
    box-shadow: 0 8px 22px rgba(6, 78, 59, 0.06);
    max-width: 560px;
  }

  .siq-w-ticket-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 6px;
  }

  .siq-w-ticket-badge {
    background: var(--bg-mint-deep);
    color: var(--primary-hover);
    font-size: 11.5px;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 999px;
  }

  /* Escalation Form Panel */
  .siq-w-escalate-card {
    background: #ffffff;
    border: 1px solid #6ee7b7;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 12px 28px rgba(6, 78, 59, 0.08);
    max-width: 560px;
  }

  .siq-w-field {
    width: 100%;
    padding: 10px 13px;
    border-radius: 10px;
    border: 1px solid var(--border-sage);
    background: #f9fffc;
    font-size: 14px;
    color: var(--ink);
    outline: none;
    margin-bottom: 10px;
  }

  .siq-w-field:focus {
    border-color: var(--primary);
    background: #ffffff;
  }

  /* Bottom Composer */
  .siq-w-composer-wrap {
    padding: 14px 24px 18px;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(10px);
    border-top: 1px solid var(--border-sage);
    flex-shrink: 0;
  }

  .siq-w-composer {
    max-width: 820px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 10px;
    background: #ffffff;
    border: 1.5px solid var(--border-sage);
    border-radius: 14px;
    padding: 7px 8px 7px 16px;
    box-shadow: 0 6px 20px rgba(6, 78, 59, 0.06);
    transition: border-color 0.15s ease;
  }

  .siq-w-composer:focus-within {
    border-color: var(--primary);
  }

  .siq-w-composer input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    font-size: 14.5px;
    color: var(--ink);
  }

  .siq-w-send-btn {
    padding: 9px 18px;
    border-radius: 10px;
    border: none;
    background: linear-gradient(135deg, #059669 0%, #10b981 100%);
    color: #ffffff;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
    transition: opacity 0.15s ease, transform 0.15s ease;
  }

  .siq-w-send-btn:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  .siq-w-send-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .siq-w-footer-note {
    max-width: 820px;
    margin: 8px auto 0;
    text-align: center;
    font-size: 11.5px;
    color: var(--muted);
  }

  @media (max-width: 760px) {
    .siq-w-header {
      padding: 0 14px;
    }
    .siq-w-powered {
      display: none;
    }
    .siq-w-starters {
      grid-template-columns: 1fr;
    }
    .siq-w-bubble {
      max-width: 90%;
    }
  }
`;

export default function WidgetPage() {
  const {
    authKeys,
    activeCompanyName,
    setActiveCompanyName,
    setActivePage,
  } = useApp();

  const params = new URLSearchParams(window.location.search);
  const urlKey = params.get('key') || '';
  const isEmbedded = params.get('embed') === '1';

  const [widgetKey, setWidgetKey] = useState(urlKey || authKeys.widgetKey || '');
  const [companyName, setCompanyName] = useState(
    (!urlKey && activeCompanyName) || ''
  );
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  // Help dropdown & ticket escalation state
  const [helpOpen, setHelpOpen] = useState(false);
  const [showEscalate, setShowEscalate] = useState(false);
  const [customerEmail, setCustomerEmail] = useState('');
  const [issueNote, setIssueNote] = useState('');
  const [escalating, setEscalating] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const bottomRef = useRef(null);
  const helpMenuRef = useRef(null);

  useEffect(() => {
    if (!urlKey && authKeys.widgetKey) {
      setWidgetKey(authKeys.widgetKey);
    }
  }, [urlKey, authKeys.widgetKey]);

  useEffect(() => {
    if (!urlKey && activeCompanyName) {
      setCompanyName(activeCompanyName);
    }
  }, [urlKey, activeCompanyName]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showEscalate, createdTicket, sending]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (helpMenuRef.current && !helpMenuRef.current.contains(event.target)) {
        setHelpOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const topBarTitle = companyName
    ? `${companyName} Customer Support`
    : 'Customer Support';

  const submitQuestion = async (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    if (!widgetKey.trim()) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            'This support assistant is not linked to an active workspace yet. Open a Company Workspace first to launch it.',
          citations: [],
          grounded: true,
        },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: trimmed },
    ]);
    setInput('');
    setSending(true);

    try {
      const res = await sendWidgetMessage(trimmed, sessionId, widgetKey);
      setSessionId(res.session_id);
      const resolvedName = res.company_name || res.name || '';
      if (resolvedName) {
        setCompanyName(resolvedName);
        if (!urlKey) setActiveCompanyName(resolvedName);
      }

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

      if (res.grounded === false && !createdTicket) {
        setShowEscalate(true);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `Sorry, I couldn't process that request: ${errorMessage(err)}`,
          citations: [],
          grounded: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    submitQuestion(input);
  };

  const handleEscalate = async (e) => {
    e.preventDefault();
    if (!widgetKey.trim()) return;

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
      setCustomerEmail('');
      setIssueNote('');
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
    setHelpOpen(false);
    setCustomerEmail('');
    setIssueNote('');
    setMessages([]);
  };

  const openTicketForm = () => {
    setHelpOpen(false);
    setCreatedTicket(null);
    setShowEscalate(true);
  };

  const isEmptyState = messages.length === 0 && !showEscalate && !createdTicket;

  return (
    <div className="siq-widget-page">
      <style>{SCOPED_STYLES}</style>

      {/* Top Bar: Company Name shown ONLY here */}
      <header className="siq-w-header">
        <div className="siq-w-brand-group">
          {!isEmbedded && !urlKey && (
            <button
              type="button"
              className="siq-w-back-btn"
              onClick={() => setActivePage('dashboard')}
              title="Back to Company Workspace"
              aria-label="Back to Company Workspace"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>
          )}

          <div className="siq-w-avatar">{getInitials(companyName || 'CS')}</div>

          <div className="siq-w-title-wrap">
            <div className="siq-w-company">{topBarTitle}</div>
            <div className="siq-w-sub">
              <span className="siq-w-dot" />
              <span>Support Assistant</span>
            </div>
          </div>

          <div className="siq-w-powered">
            <Logo size={18} />
            <span>Powered by SupportIQ</span>
          </div>
        </div>

        <div className="siq-w-actions">
          <button type="button" className="siq-w-btn" onClick={resetConversation}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>New Chat</span>
          </button>

          <div className="siq-w-help-wrap" ref={helpMenuRef}>
            <button
              type="button"
              className="siq-w-btn siq-w-btn-mint"
              onClick={() => setHelpOpen((prev) => !prev)}
              aria-expanded={helpOpen}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span>Help</span>
            </button>

            {helpOpen && (
              <div className="siq-w-help-menu">
                <button
                  type="button"
                  className="siq-w-help-item"
                  onClick={openTicketForm}
                >
                  <span className="siq-w-help-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                      <path d="M13 5v2" />
                      <path d="M13 17v2" />
                      <path d="M13 11v2" />
                    </svg>
                  </span>
                  <span>
                    <span style={{ display: 'block', fontWeight: 700, fontSize: 13.5, color: '#064e3b' }}>
                      Raise a Support Ticket
                    </span>
                    <span style={{ display: 'block', fontSize: 12, color: '#475569', marginTop: 2 }}>
                      Escalate your issue directly to our human support team.
                    </span>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Conversation Area */}
      <main className="siq-w-main">
        <div className="siq-w-thread">
          {isEmptyState ? (
            <div className="siq-w-welcome">
              <div className="siq-w-welcome-badge">
                <span className="siq-w-dot" />
                <span>24/7 AI Knowledge Assistant</span>
              </div>
              <h1>How can we help you today?</h1>
              <p>
                Ask questions about our policies, products, or services for instant source-cited
                answers—or open <strong>Help</strong> anytime to raise a support ticket.
              </p>

              <div className="siq-w-starters">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    className="siq-w-starter-card"
                    onClick={() => submitQuestion(item.text)}
                  >
                    <div className="siq-w-starter-title">{item.title}</div>
                    <div className="siq-w-starter-text">{item.text}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div key={msg.id} className={`siq-w-row ${msg.role}`}>
                  {msg.role === 'assistant' && (
                    <div className="siq-w-bot-avatar">
                      <Logo size={20} />
                    </div>
                  )}

                  <div className={`siq-w-bubble ${msg.role}`}>
                    <div>{msg.content}</div>

                    {msg.citations && msg.citations.length > 0 && (
                      <div className="siq-w-citations">
                        {msg.citations.map((c, idx) => (
                          <span key={idx} className="siq-w-citation-pill">
                            ✓ {c.source} · p.{c.page_number}
                          </span>
                        ))}
                      </div>
                    )}

                    {msg.role === 'assistant' && msg.grounded === false && !createdTicket && (
                      <div>
                        <button
                          type="button"
                          className="siq-w-inline-escalate"
                          onClick={openTicketForm}
                        >
                          Raise a Support Ticket →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="siq-w-row assistant">
                  <div className="siq-w-bot-avatar">
                    <Logo size={20} />
                  </div>
                  <div className="siq-w-typing">
                    <span className="siq-w-dots">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span>Searching company docs...</span>
                  </div>
                </div>
              )}

              {/* In-Chat Ticket Escalation Form */}
              {showEscalate && !createdTicket && (
                <div className="siq-w-row assistant">
                  <div className="siq-w-bot-avatar">
                    <Logo size={20} />
                  </div>
                  <form className="siq-w-escalate-card" onSubmit={handleEscalate}>
                    <div style={{ fontWeight: 800, fontSize: 15, color: '#064e3b', marginBottom: 4 }}>
                      Raise a Human Support Ticket
                    </div>
                    <p style={{ fontSize: 13, color: '#475569', margin: '0 0 14px' }}>
                      Share your email and any extra details—our team will follow up with your full
                      conversation attached.
                    </p>

                    <input
                      type="email"
                      className="siq-w-field"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Your email address (optional)"
                    />

                    <input
                      type="text"
                      className="siq-w-field"
                      value={issueNote}
                      onChange={(e) => setIssueNote(e.target.value)}
                      placeholder="Describe your issue or add order/account details..."
                    />

                    <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                      <button
                        type="submit"
                        className="siq-w-send-btn"
                        disabled={escalating}
                      >
                        {escalating ? 'Submitting Ticket...' : 'Submit Ticket'}
                      </button>
                      <button
                        type="button"
                        className="siq-w-btn"
                        onClick={() => setShowEscalate(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Ticket Confirmation Receipt */}
              {createdTicket && (
                <div className="siq-w-row assistant">
                  <div className="siq-w-bot-avatar">
                    <Logo size={20} />
                  </div>
                  <div className="siq-w-ticket-receipt">
                    <div className="siq-w-ticket-head">
                      <strong style={{ fontSize: 14.5, color: '#064e3b' }}>
                        ✓ Ticket Created ({createdTicket.ticket_id})
                      </strong>
                      <span className="siq-w-ticket-badge">Open Ticket</span>
                    </div>
                    <div style={{ fontSize: 13.5, color: '#334155', lineHeight: 1.55 }}>
                      {createdTicket.summary ||
                        'Your request has been logged in our workspace support queue.'}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      {/* Bottom Message Composer */}
      <footer className="siq-w-composer-wrap">
        <form className="siq-w-composer" onSubmit={handleSend}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask our Support Assistant..."
          />
          <button
            type="submit"
            className="siq-w-send-btn"
            disabled={sending || !input.trim()}
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
        <div className="siq-w-footer-note">
          Answers are generated from verified company documentation · Powered by SupportIQ
        </div>
      </footer>
    </div>
  );
}