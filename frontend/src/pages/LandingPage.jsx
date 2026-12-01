import React from 'react';
import { useApp } from '../context/AppContext';
import Logo from '../components/logo';

const CONTACT = {
  name: 'Sudhansu Raj',
  role: 'AI / Backend Engineer · Creator of SupportIQ',
  location: 'Bhopal, India',
  githubUrl: 'https://github.com/Sudhansu12349',
  repoUrl: 'https://github.com/Sudhansu12349/SupportIQ',
  portfolioUrl: 'https://Sudhansu12349.github.io',
  email: 'sudhansuraj@example.com',
  linkedinUrl: 'https://linkedin.com/in/your-handle',
};

const HIGHLIGHTS = [
  { label: 'Workspace Isolation', value: '100% Private per Company' },
  { label: 'Answer Accuracy', value: 'Page-Cited PDF Sources' },
  { label: 'Human Handoff', value: 'Auto-Ticket Generation' },
  { label: 'Widget Setup', value: 'Managed Inside Workspace' },
];

const FEATURES = [
  {
    title: 'Private Company Workspaces',
    desc: 'Every organization operates in its own isolated workspace with dedicated documents, tickets, branding, and access keys.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    title: 'Instant PDF Onboarding',
    desc: 'Upload existing help guides, warranty policies, and manuals—no manual decision trees required.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="12" y1="18" x2="12" y2="12" />
        <polyline points="9 15 12 12 15 15" />
      </svg>
    ),
  },
  {
    title: 'Verified Page Citations',
    desc: 'Build customer trust with responses that reference the exact source document and page number.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Smart Ticket Escalation',
    desc: 'When a question falls outside your uploaded guides or needs human help, SupportIQ automatically generates a tracked support ticket in your workspace.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
        <path d="M13 5v2" />
        <path d="M13 17v2" />
        <path d="M13 11v2" />
      </svg>
    ),
  },
  {
    title: 'In-Workspace Widget Studio',
    desc: 'Test your live support widget inside your workspace and copy a one-line embed snippet for your website.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    title: 'Central Admin Portal',
    desc: 'Create new client workspaces, manage workspace keys, and oversee active teams from one Super-Admin portal.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Open Your Company Workspace',
    desc: 'Access your organization workspace or provision a new tenant via the Admin Portal.',
  },
  {
    num: '02',
    title: 'Upload Your Guides',
    desc: 'Add product manuals, warranty terms, and policy PDFs to build your private knowledge base.',
  },
  {
    num: '03',
    title: 'Resolve & Auto-Ticket',
    desc: 'Embed your widget so customers get instant cited answers—or automatic support tickets when human follow-up is needed.',
  },
];

const USE_CASES = [
  {
    title: 'SaaS Product Teams',
    desc: 'Deflect repetitive onboarding and how-to tickets while routing edge cases straight to your support queue.',
    tag: 'Product Support',
  },
  {
    title: 'Developer Platforms',
    desc: 'Help developers navigate integration guides with exact page citations and escalate account-specific issues automatically.',
    tag: 'Docs & SDKs',
  },
  {
    title: 'Multi-Brand Operations',
    desc: 'Manage separate client workspaces, knowledge bases, and ticket queues under one roof with strict isolation.',
    tag: 'Multi-Tenant Ops',
  },
];

const FAQS = [
  {
    q: 'How does automatic ticket generation work?',
    a: 'When a customer asks a question not covered in your uploaded guides or requests human assistance, SupportIQ automatically creates a support ticket inside your Company Workspace with the conversation context attached.',
  },
  {
    q: 'Where can we test the customer support widget?',
    a: 'You can launch and test the live customer widget—including cited answers and ticket escalation—directly from inside your Company Workspace.',
  },
  {
    q: 'Are documents and tickets kept separate across organizations?',
    a: 'Yes. Each company operates inside its own workspace with dedicated documents, support tickets, chat history, and widget keys.',
  },
  {
    q: 'What types of documents can we upload?',
    a: 'You can upload PDF product manuals, warranty terms, refund policies, onboarding guides, and internal FAQs.',
  },
];

const SCOPED_STYLES = `
  .siq-landing {
    --bg-page: #ffffff;
    --bg-mint: #f0fdf6;
    --bg-mint-soft: #e6f9ef;
    --bg-mint-deep: #d1fae5;
    --border-sage: #bcebd4;
    --primary: #059669;
    --primary-bright: #10b981;
    --primary-hover: #047857;
    --forest: #064e3b;
    --ink: #0f2922;
    --slate: #475569;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: var(--ink);
    background: var(--bg-page);
    line-height: 1.6;
    min-height: 100vh;
  }

  .siq-landing * {
    box-sizing: border-box;
  }

  .siq-container {
    max-width: 1140px;
    margin: 0 auto;
    padding: 0 24px;
  }

  /* Navbar */
  .siq-nav {
    position: sticky;
    top: 0;
    z-index: 30;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border-sage);
  }

  .siq-nav-inner {
    height: 72px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .siq-brand {
    display: inline-flex;
    align-items: center;
    gap: 11px;
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    text-decoration: none;
  }

  .siq-brand-name {
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.025em;
    color: var(--forest);
  }

  .siq-nav-links {
    display: flex;
    align-items: center;
    gap: 26px;
  }

  .siq-nav-links a {
    text-decoration: none;
    color: var(--slate);
    font-size: 14px;
    font-weight: 600;
    transition: color 0.15s ease;
  }

  .siq-nav-links a:hover {
    color: var(--primary);
  }

  .siq-nav-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  /* Navbar Login Dropdown (Zero-JS <details>) */
  .siq-login-menu {
    position: relative;
  }

  .siq-login-menu summary {
    list-style: none;
    cursor: pointer;
    user-select: none;
  }

  .siq-login-menu summary::-webkit-details-marker {
    display: none;
  }

  .siq-login-dropdown {
    position: absolute;
    right: 0;
    top: calc(100% + 10px);
    width: 270px;
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 14px;
    padding: 8px;
    box-shadow: 0 18px 38px rgba(6, 78, 59, 0.12);
    z-index: 40;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .siq-login-option {
    width: 100%;
    text-align: left;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 10px;
    padding: 10px 12px;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .siq-login-option:hover {
    background: var(--bg-mint);
    border-color: var(--border-sage);
  }

  .siq-login-option-title {
    display: block;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--forest);
  }

  .siq-login-option-sub {
    display: block;
    font-size: 12px;
    color: var(--slate);
    margin-top: 2px;
  }

  /* Hero with Layered Pastel Green Glow */
  .siq-hero {
    position: relative;
    overflow: hidden;
    background:
      radial-gradient(circle at 12% 18%, rgba(167, 243, 208, 0.55) 0%, transparent 45%),
      radial-gradient(circle at 88% 22%, rgba(110, 231, 183, 0.38) 0%, transparent 48%),
      linear-gradient(180deg, #ecfdf5 0%, #f7fefb 58%, #ffffff 100%);
    padding: 72px 0 80px;
    border-bottom: 1px solid var(--border-sage);
  }

  .siq-hero-grid {
    display: grid;
    grid-template-columns: 1.08fr 0.92fr;
    gap: 48px;
    align-items: center;
  }

  .siq-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #ffffff;
    color: var(--primary-hover);
    border: 1px solid var(--border-sage);
    box-shadow: 0 4px 12px rgba(6, 78, 59, 0.05);
    padding: 6px 14px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 700;
    margin-bottom: 20px;
  }

  .siq-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary-bright);
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
  }

  .siq-hero h1 {
    font-size: 44px;
    font-weight: 800;
    line-height: 1.14;
    letter-spacing: -0.025em;
    margin: 0 0 18px;
    color: var(--forest);
  }

  .siq-hero-accent {
    background: linear-gradient(135deg, #047857 0%, #10b981 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .siq-hero p {
    font-size: 16.5px;
    color: var(--slate);
    margin: 0 0 30px;
    max-width: 520px;
  }

  .siq-hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .siq-hero-note {
    margin-top: 14px;
    font-size: 12.5px;
    color: var(--primary-hover);
    font-weight: 500;
  }

  /* Pure-CSS Workspace Switcher Preview Card */
  .siq-preview-wrap {
    position: relative;
  }

  .siq-preview-halo {
    position: absolute;
    inset: -14px;
    border-radius: 26px;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(167, 243, 208, 0.4));
    filter: blur(16px);
    z-index: 0;
    pointer-events: none;
  }

  .siq-widget-card {
    position: relative;
    z-index: 1;
    background: #ffffff;
    border: 1px solid #a7f3d0;
    border-radius: 20px;
    box-shadow: 0 22px 48px rgba(6, 78, 59, 0.11);
    overflow: hidden;
  }

  .siq-widget-card input[type="radio"] {
    display: none;
  }

  .siq-switcher-bar {
    display: flex;
    background: var(--bg-mint-soft);
    border-bottom: 1px solid var(--border-sage);
    padding: 8px;
    gap: 8px;
  }

  .siq-switcher-bar label {
    flex: 1;
    text-align: center;
    padding: 9px 12px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    color: var(--slate);
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  }

  #siq-ws-acme:checked ~ .siq-switcher-bar label[for="siq-ws-acme"],
  #siq-ws-finpay:checked ~ .siq-switcher-bar label[for="siq-ws-finpay"] {
    background: #ffffff;
    color: var(--primary-hover);
    box-shadow: 0 2px 8px rgba(6, 78, 59, 0.09);
  }

  .siq-chat-pane {
    display: none;
    padding: 22px;
  }

  #siq-ws-acme:checked ~ .siq-pane-acme,
  #siq-ws-finpay:checked ~ .siq-pane-finpay {
    display: block;
  }

  .siq-chat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    margin-bottom: 14px;
    border-bottom: 1px solid var(--border-sage);
    font-size: 14px;
    font-weight: 700;
    color: var(--forest);
  }

  .siq-status-pill {
    background: var(--bg-mint-deep);
    color: var(--primary-hover);
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 700;
  }

  .siq-doc-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 14px;
  }

  .siq-doc-pill {
    background: var(--bg-mint);
    border: 1px solid var(--border-sage);
    color: var(--forest);
    font-size: 11.5px;
    font-weight: 600;
    padding: 3px 9px;
    border-radius: 6px;
  }

  .siq-msg-user {
    background: linear-gradient(135deg, #059669 0%, #10b981 100%);
    color: #ffffff;
    padding: 11px 15px;
    border-radius: 14px 14px 3px 14px;
    font-size: 13.5px;
    font-weight: 500;
    margin-left: auto;
    max-width: 84%;
    margin-bottom: 12px;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
  }

  .siq-msg-bot {
    background: var(--bg-mint);
    border: 1px solid var(--border-sage);
    color: var(--ink);
    padding: 14px 16px;
    border-radius: 14px 14px 14px 3px;
    font-size: 13.5px;
    max-width: 94%;
  }

  .siq-mark {
    background: var(--bg-mint-deep);
    color: var(--forest);
    padding: 1px 5px;
    border-radius: 4px;
    font-weight: 700;
  }

  .siq-citation {
    display: inline-block;
    margin-top: 10px;
    background: #ffffff;
    border: 1px solid var(--border-sage);
    color: var(--primary-hover);
    font-size: 12px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 7px;
  }

  .siq-ticket-card {
    margin-top: 12px;
    background: #ffffff;
    border: 1px solid #6ee7b7;
    border-left: 4px solid #059669;
    border-radius: 9px;
    padding: 10px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 12px;
  }

  .siq-ticket-id {
    font-weight: 800;
    color: var(--forest);
  }

  .siq-ticket-meta {
    color: var(--slate);
    font-size: 11.5px;
  }

  .siq-ticket-badge {
    background: var(--bg-mint-deep);
    color: var(--primary-hover);
    font-weight: 700;
    font-size: 11px;
    padding: 3px 8px;
    border-radius: 999px;
    white-space: nowrap;
  }

  /* Highlights Strip */
  .siq-highlights {
    background: var(--bg-mint-soft);
    border-bottom: 1px solid var(--border-sage);
    padding: 22px 0;
  }

  .siq-highlights-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  .siq-highlight-item {
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 12px;
    padding: 14px 16px;
  }

  .siq-highlight-label {
    font-size: 11.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--primary);
    margin-bottom: 3px;
  }

  .siq-highlight-value {
    font-size: 14px;
    font-weight: 700;
    color: var(--forest);
  }

  /* Sections */
  .siq-section {
    padding: 76px 0;
  }

  .siq-section-mint {
    background: linear-gradient(180deg, #f0fdf6 0%, #e8fbf1 100%);
    border-top: 1px solid var(--border-sage);
    border-bottom: 1px solid var(--border-sage);
  }

  .siq-section-head {
    text-align: center;
    max-width: 620px;
    margin: 0 auto 44px;
  }

  .siq-eyebrow {
    display: inline-block;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--primary);
    margin-bottom: 8px;
  }

  .siq-section-head h2 {
    font-size: 31px;
    font-weight: 800;
    letter-spacing: -0.02em;
    margin: 0 0 10px;
    color: var(--forest);
  }

  .siq-section-head p {
    color: var(--slate);
    margin: 0;
    font-size: 15.5px;
  }

  .siq-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  .siq-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }

  .siq-card {
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 16px;
    padding: 26px;
    box-shadow: 0 6px 20px rgba(6, 78, 59, 0.04);
    transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  }

  .siq-card:hover {
    transform: translateY(-3px);
    border-color: #6ee7b7;
    box-shadow: 0 14px 30px rgba(6, 78, 59, 0.08);
  }

  .siq-card-muted {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 26px;
  }

  .siq-icon-box {
    width: 42px;
    height: 42px;
    border-radius: 11px;
    background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
    color: var(--forest);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }

  .siq-card h3,
  .siq-card-muted h3 {
    margin: 0 0 8px;
    font-size: 17px;
    font-weight: 700;
    color: var(--forest);
  }

  .siq-card p,
  .siq-card-muted p {
    margin: 0;
    color: var(--slate);
    font-size: 14px;
  }

  .siq-compare-list {
    margin: 14px 0 0;
    padding-left: 18px;
    color: var(--slate);
    font-size: 14px;
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .siq-step-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    background: linear-gradient(135deg, #059669 0%, #10b981 100%);
    color: #ffffff;
    font-weight: 800;
    font-size: 14px;
    margin-bottom: 16px;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
  }

  .siq-use-tag {
    display: inline-block;
    background: var(--bg-mint-deep);
    color: var(--primary-hover);
    font-size: 11.5px;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 999px;
    margin-bottom: 12px;
  }

  /* Native FAQ */
  .siq-faq-list {
    max-width: 780px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .siq-faq-item {
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 14px;
    padding: 18px 22px;
    box-shadow: 0 4px 12px rgba(6, 78, 59, 0.03);
  }

  .siq-faq-item summary {
    font-weight: 700;
    font-size: 15px;
    color: var(--forest);
    cursor: pointer;
    list-style: none;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  .siq-faq-item summary::-webkit-details-marker {
    display: none;
  }

  .siq-faq-item summary::after {
    content: "+";
    font-size: 20px;
    font-weight: 700;
    color: var(--primary);
  }

  .siq-faq-item[open] summary::after {
    content: "−";
  }

  .siq-faq-item p {
    margin: 12px 0 0;
    font-size: 14px;
    color: var(--slate);
  }

  /* Contact Banner & Footer */
  .siq-contact-wrap {
    padding: 0 0 60px;
  }

  .siq-contact-banner {
    background: linear-gradient(135deg, #064e3b 0%, #065f46 60%, #047857 100%);
    color: #ffffff;
    border-radius: 20px;
    padding: 34px 38px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 20px;
    box-shadow: 0 18px 40px rgba(6, 78, 59, 0.16);
  }

  .siq-contact-links {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .siq-contact-pill {
    padding: 8px 16px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(167, 243, 208, 0.35);
    color: #ecfdf5;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    transition: background 0.15s ease, transform 0.15s ease;
  }

  .siq-contact-pill:hover {
    background: rgba(167, 243, 208, 0.24);
    transform: translateY(-1px);
  }

  .siq-footer {
    padding: 28px 0;
    border-top: 1px solid var(--border-sage);
    background: var(--bg-mint);
  }

  .siq-footer-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 13.5px;
    color: var(--slate);
  }

  @media (max-width: 920px) {
    .siq-hero-grid,
    .siq-grid-3,
    .siq-grid-2 {
      grid-template-columns: 1fr;
    }
    .siq-highlights-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    .siq-nav-links {
      display: none;
    }
    .siq-hero h1 {
      font-size: 33px;
    }
  }
`;

export default function LandingPage() {
  const { setActivePage } = useApp();

  return (
    <div className="siq-landing">
      <style>{SCOPED_STYLES}</style>

      {/* Top Navbar */}
      <header className="siq-nav">
        <div className="siq-container siq-nav-inner">
          <button
            type="button"
            className="siq-brand"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <Logo size={38} />
            <span className="siq-brand-name">SupportIQ</span>
          </button>

          <nav className="siq-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#use-cases">Who It&apos;s For</a>
            <a href="#faq">FAQ</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="siq-nav-actions">
            <details className="siq-login-menu">
              <summary className="siq-btn siq-btn-secondary">Login ▾</summary>
              <div className="siq-login-dropdown">
                <button
                  type="button"
                  className="siq-login-option"
                  onClick={() => setActivePage('workspace-login')}
                >
                  <span className="siq-login-option-title">Company Workspace Login</span>
                  <span className="siq-login-option-sub">
                    Enter Admin &amp; Widget keys to manage docs &amp; tickets
                  </span>
                </button>

                <button
                  type="button"
                  className="siq-login-option"
                  onClick={() => setActivePage('super-admin')}
                >
                  <span className="siq-login-option-title">Super-Admin Portal</span>
                  <span className="siq-login-option-sub">
                    Create workspaces &amp; manage platform tenants
                  </span>
                </button>
              </div>
            </details>

            <button
              type="button"
              className="siq-btn siq-btn-primary"
              onClick={() => setActivePage('workspace-login')}
            >
              Company Workspaces →
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="siq-hero">
        <div className="siq-container siq-hero-grid">
          <div>
            <span className="siq-badge">
              <span className="siq-dot" />
              Multi-Tenant B2B AI Support &amp; Ticketing Platform
            </span>

            <h1>
              Instant Support Trained on{' '}
              <span className="siq-hero-accent">Your Docs—With Auto-Ticketing</span>
            </h1>

            <p>
              Upload your product manuals and policies to launch an isolated AI support assistant
              that answers with verified citations and automatically generates support tickets when
              human follow-up is needed.
            </p>

            <div className="siq-hero-actions">
              <button
                type="button"
                className="siq-btn siq-btn-lg siq-btn-primary"
                onClick={() => setActivePage('workspace-login')}
              >
                Company Workspaces →
              </button>
              <button
                type="button"
                className="siq-btn siq-btn-lg siq-btn-secondary"
                onClick={() => setActivePage('super-admin')}
              >
                Admin Portal 
              </button>
            </div>

            <div className="siq-hero-note">
              Open a Company Workspace to upload PDFs, manage generated tickets, and test your embeddable widget.
            </div>
          </div>

          {/* Pure-CSS Multi-Workspace Preview Card */}
          <div className="siq-preview-wrap">
            <div className="siq-preview-halo" />

            <div className="siq-widget-card">
              <input type="radio" name="siq-workspace-demo" id="siq-ws-acme" defaultChecked />
              <input type="radio" name="siq-workspace-demo" id="siq-ws-finpay" />

              <div className="siq-switcher-bar">
                <label htmlFor="siq-ws-acme">Cited Answer · Acme Cloud</label>
                <label htmlFor="siq-ws-finpay">Ticket Escalation · FinPay</label>
              </div>

              {/* Workspace 1: Verified PDF Answer */}
              <div className="siq-chat-pane siq-pane-acme">
                <div className="siq-chat-header">
                  <span>Acme Cloud Assistant</span>
                  <span className="siq-status-pill">Cited Response</span>
                </div>
                <div className="siq-doc-row">
                  <span className="siq-doc-pill">Acme_Warranty_Policy.pdf</span>
                  <span className="siq-doc-pill">Product_Guide.pdf</span>
                </div>
                <div className="siq-msg-user">
                  What is the warranty period and what does it cover?
                </div>
                <div className="siq-msg-bot">
                  Covered for <span className="siq-mark">12 months (1 year)</span> from the date of
                  purchase against <span className="siq-mark">manufacturing defects</span>. Physical
                  and liquid damage are excluded.
                  <div>
                    <span className="siq-citation">✓ Cited: Acme_Warranty_Policy.pdf · Page 3</span>
                  </div>
                </div>
              </div>

              {/* Workspace 2: Automatic Ticket Generation */}
              <div className="siq-chat-pane siq-pane-finpay">
                <div className="siq-chat-header">
                  <span>FinPay Support Desk</span>
                  <span className="siq-status-pill">Auto-Ticket Escalation</span>
                </div>
                <div className="siq-doc-row">
                  <span className="siq-doc-pill">FinPay_Payout_Guide.pdf</span>
                  <span className="siq-doc-pill">Merchant_Terms.pdf</span>
                </div>
                <div className="siq-msg-user">
                  Can you raise my custom enterprise settlement limit for Q4?
                </div>
                <div className="siq-msg-bot">
                  Custom enterprise limits aren&apos;t covered in our standard guides. I&apos;ve
                  created a priority ticket for the <span className="siq-mark">FinPay Ops Team</span>{' '}
                  to review your account.
                  <div className="siq-ticket-card">
                    <div>
                      <div className="siq-ticket-id">Ticket #TKT-1042 Created</div>
                      <div className="siq-ticket-meta">Routed to FinPay Workspace Queue</div>
                    </div>
                    <span className="siq-ticket-badge">Open Ticket</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Strip */}
      <section className="siq-highlights">
        <div className="siq-container siq-highlights-grid">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="siq-highlight-item">
              <div className="siq-highlight-label">{item.label}</div>
              <div className="siq-highlight-value">{item.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Before vs After Comparison */}
      <section className="siq-section">
        <div className="siq-container">
          <div className="siq-section-head">
            <span className="siq-eyebrow">Why SupportIQ</span>
            <h2>Resolve Routine Questions &amp; Capture Real Tickets</h2>
            <p>Combine instant self-serve documentation answers with structured ticket escalation.</p>
          </div>

          <div className="siq-grid-2">
            <div className="siq-card-muted">
              <h3 style={{ color: '#334155' }}>Without SupportIQ</h3>
              <ul className="siq-compare-list">
                <li>Support teams answer the same policy and setup questions repeatedly.</li>
                <li>Generic chatbots guess answers or leave customers stranded at dead ends.</li>
                <li>Unresolved customer requests get lost without structured ticket tracking.</li>
              </ul>
            </div>

            <div className="siq-card" style={{ background: 'var(--bg-mint)' }}>
              <h3>With SupportIQ</h3>
              <ul className="siq-compare-list">
                <li>Instant 24/7 answers grounded strictly in your uploaded company PDFs with page citations.</li>
                <li>Out-of-scope or complex queries automatically generate tracked workspace tickets.</li>
                <li>Dedicated workspaces keep each organization&apos;s knowledge and tickets cleanly isolated.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Product Features */}
      <section id="features" className="siq-section siq-section-mint">
        <div className="siq-container">
          <div className="siq-section-head">
            <span className="siq-eyebrow">Platform Capabilities</span>
            <h2>Built for Complete Customer Resolution</h2>
            <p>
              Everything organizations need to turn static documentation into instant answers and
              tracked support tickets.
            </p>
          </div>

          <div className="siq-grid-3">
            {FEATURES.map((item) => (
              <div key={item.title} className="siq-card">
                <div className="siq-icon-box">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="siq-section">
        <div className="siq-container">
          <div className="siq-section-head">
            <span className="siq-eyebrow">Simple Workflow</span>
            <h2>Go Live in Three Simple Steps</h2>
            <p>From raw PDF documentation to an embedded support and ticketing assistant.</p>
          </div>

          <div className="siq-grid-3">
            {STEPS.map((step) => (
              <div key={step.num} className="siq-card">
                <div className="siq-step-num">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section id="use-cases" className="siq-section siq-section-mint">
        <div className="siq-container">
          <div className="siq-section-head">
            <span className="siq-eyebrow">Use Cases</span>
            <h2>Designed for Modern B2B Teams</h2>
            <p>Tailored for organizations supporting external customers or multiple brands.</p>
          </div>

          <div className="siq-grid-3">
            {USE_CASES.map((item) => (
              <div key={item.title} className="siq-card">
                <span className="siq-use-tag">{item.tag}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="siq-section">
        <div className="siq-container">
          <div className="siq-section-head">
            <span className="siq-eyebrow">FAQ</span>
            <h2>Frequently Asked Questions</h2>
            <p>Quick answers on workspaces, ticket escalation, and widget testing.</p>
          </div>

          <div className="siq-faq-list">
            {FAQS.map((item) => (
              <details key={item.q} className="siq-faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Developer & Contact Section */}
      <section id="contact" className="siq-contact-wrap">
        <div className="siq-container">
          <div className="siq-contact-banner">
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: 11.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: '#a7f3d0',
                  marginBottom: 6,
                }}
              >
                Built &amp; Maintained By
              </span>
              <h2 style={{ fontSize: 23, fontWeight: 800, margin: 0 }}>{CONTACT.name}</h2>
              <p style={{ fontSize: 14, color: '#d1fae5', margin: '4px 0 0' }}>
                {CONTACT.role} · {CONTACT.location}
              </p>
            </div>

            <div className="siq-contact-links">
              <a href={CONTACT.githubUrl} target="_blank" rel="noreferrer" className="siq-contact-pill">
                GitHub
              </a>
              <a href={CONTACT.repoUrl} target="_blank" rel="noreferrer" className="siq-contact-pill">
                SupportIQ Repo
              </a>
              <a href={CONTACT.portfolioUrl} target="_blank" rel="noreferrer" className="siq-contact-pill">
                Portfolio
              </a>
              <a href={`mailto:${CONTACT.email}`} className="siq-contact-pill">
                Email
              </a>
              <a href={CONTACT.linkedinUrl} target="_blank" rel="noreferrer" className="siq-contact-pill">
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="siq-footer">
        <div className="siq-container siq-footer-inner">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Logo size={30} />
            <strong style={{ color: 'var(--forest)' }}>SupportIQ</strong>
          </div>
          <span>Multi-Tenant B2B AI Customer Support &amp; Ticketing Platform</span>
        </div>
      </footer>
    </div>
  );
}