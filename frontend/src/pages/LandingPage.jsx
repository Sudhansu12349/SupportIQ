import React from 'react';
import { useApp } from '../context/AppContext';
import Logo from '../components/logo';

// Edit your contact details here anytime
const CONTACT = {
  name: 'Sudhansu Raj',
  role: 'AI / Backend Engineer · Creator of SupportIQ',
  location: 'Bhopal, India',
  githubUrl: 'https://github.com/Sudhansu12349',
  repoUrl: 'https://github.com/Sudhansu12349/SupportIQ',
  portfolioUrl: 'https://Sudhansu12349.github.io',
  email: 'sudhansuraj@example.com', // Replace with your email
  linkedinUrl: 'https://linkedin.com/in/your-handle', // Replace with your LinkedIn
};

const STEPS = [
  {
    num: '1',
    title: 'Upload Policy PDFs',
    desc: 'Drop warranty docs, return policies, or manuals into Uploads or directly inside Chat.',
  },
  {
    num: '2',
    title: 'Hybrid RAG Retrieval',
    desc: 'Semantic vector search combined with keyword matching locates exact clauses across files.',
  },
  {
    num: '3',
    title: 'Verified Cited Answers',
    desc: 'Every response streams smoothly with clickable document sources you can inspect instantly.',
  },
];

const FEATURES = [
  {
    title: 'Grounded Answers',
    sub: 'with Page Citations',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    title: 'Multi-Document',
    sub: 'RAG Queries',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 12 12 17 22 12" />
        <polyline points="2 17 12 22 22 17" />
      </svg>
    ),
  },
  {
    title: 'Inline Chat Upload',
    sub: 'Zero Tab Switching',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    title: 'Accurate &',
    sub: 'Traceable Context',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
];

export default function LandingPage() {
  const { setActivePage, documents } = useApp();

  return (
    <div className="landing-page">
      {/* Top Navbar */}
      <nav className="landing-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <Logo size={38} />
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.025em', color: '#0f172a' }}>
            SupportIQ
          </span>
        </div>

        <div className="landing-links">
          <button type="button" className="btn btn-ghost" onClick={() => setActivePage('dashboard')}>
            Dashboard
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setActivePage('uploads')}>
            Uploads ({documents.length})
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setActivePage('analytics')}>
            Analytics
          </button>
          <a href="#contact" className="btn btn-ghost">
            Contact
          </a>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="btn btn-outline" onClick={() => setActivePage('dashboard')}>
            Workspace
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setActivePage('chat')}>
            Launch Chat →
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div>
          <span className="badge badge-green" style={{ padding: '6px 14px', fontSize: 12.5 }}>
            <span className="live-dot pulse" />
            AI-Powered Policy & Support Assistant
          </span>

          <h1 className="landing-h1">
            Turn Your Policy Documents into{' '}
            <span className="gradient-text">Instant Answers</span>
          </h1>

          <p style={{ fontSize: 16.5, color: 'var(--text-secondary)', maxWidth: 520, marginBottom: 28 }}>
            Upload warranty terms, refund rules, or support manuals and ask natural questions. Get
            fast, context-aware answers backed by verifiable citations.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '13px 24px', fontSize: 15 }}
              onClick={() => setActivePage('chat')}
            >
              Try SupportIQ →
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '13px 22px', fontSize: 15 }}
              onClick={() => setActivePage('dashboard')}
            >
              Open Dashboard
            </button>
          </div>
        </div>

        {/* Layered Product Preview Card */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              position: 'absolute',
              inset: -16,
              borderRadius: 28,
              background: 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(6,182,212,0.06) 55%, transparent 75%)',
              pointerEvents: 'none',
            }}
          />

          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 440,
              position: 'relative',
              padding: 24,
              borderColor: '#a7f3d0',
              boxShadow: '0 22px 50px rgba(9, 13, 22, 0.12)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="badge badge-blue">Portronics Policy.pdf</span>
                <span className="badge badge-green">Warranty Terms.pdf</span>
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#059669' }}>RAG LIVE</span>
            </div>

            <div
              style={{
                background: 'var(--brand-gradient)',
                color: '#ffffff',
                borderRadius: '14px 14px 4px 14px',
                padding: '11px 15px',
                fontWeight: 600,
                fontSize: 13.5,
                marginBottom: 14,
                marginLeft: 32,
              }}
            >
              What is the warranty period and what does it cover?
            </div>

            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: '14px 16px',
                fontSize: 13.5,
                color: '#0f172a',
                lineHeight: 1.65,
              }}
            >
              Covered for <span className="highlight-mark">12 months (1 year)</span> from the date
              of purchase against <span className="highlight-mark">manufacturing defects</span>.
              Physical damage and liquid damage are excluded.
              <div
                style={{
                  marginTop: 12,
                  paddingTop: 10,
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  color: '#047857',
                  fontWeight: 600,
                }}
              >
                <span>✓ Cited: Portronics Policy.pdf · Page 3</span>
                <span>92.6% match</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="steps-section">
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
            From Raw PDFs to Grounded Answers in Seconds
          </h2>
        </div>

        <div className="steps-grid">
          {STEPS.map((step) => (
            <div key={step.num} className="step-card">
              <div className="step-num">{step.num}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{step.title}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Strip */}
      <section className="feature-strip">
        {FEATURES.map((f) => (
          <div key={f.title} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="stat-icon green" style={{ width: 42, height: 42 }}>
              {f.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{f.title}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{f.sub}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Developer & Contact Section */}
      <section id="contact" className="contact-section">
        <div className="contact-banner">
          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: 11.5,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#6ee7b7',
                marginBottom: 8,
              }}
            >
              Built & Maintained By
            </span>
            <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
              {CONTACT.name}
            </h2>
            <p style={{ fontSize: 14, color: '#cbd5e1', marginTop: 4 }}>
              {CONTACT.role} · {CONTACT.location}
            </p>
          </div>

          <div className="contact-links">
            <a
              href={CONTACT.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="contact-pill"
            >
              GitHub
            </a>
            <a
              href={CONTACT.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="contact-pill"
            >
              SupportIQ Repo
            </a>
            <a
              href={CONTACT.portfolioUrl}
              target="_blank"
              rel="noreferrer"
              className="contact-pill"
            >
              Portfolio
            </a>
            <a href={`mailto:${CONTACT.email}`} className="contact-pill">
              Email
            </a>
            <a
              href={CONTACT.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="contact-pill"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}