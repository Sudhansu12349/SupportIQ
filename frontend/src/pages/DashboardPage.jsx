import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import { formatFileSize } from '../utils/normalizers';

export default function DashboardPage() {
  const {
    documents,
    authKeys,
    activeCompanyName,
    companyAnalytics,
    totalQueriesCount,
    recentQueries,
    backendHealthy,
    setActivePage,
    openChatWithPrompt,
    openSourceViewer,
    showToast,
  } = useApp();

  const [range, setRange] = useState('7d');
  const [quickPrompt, setQuickPrompt] = useState('');

  const isLiveTenant = Boolean(authKeys.companyAdminKey && companyAnalytics);
  const processedCount = documents.filter((d) => d.isReady).length;
  const totalBytes = useMemo(
    () => documents.reduce((acc, doc) => acc + (Number(doc.fileSizeBytes) || 0), 0),
    [documents]
  );

  const chartData = isLiveTenant
    ? range === '7d'
      ? companyAnalytics.trend_7d || []
      : companyAnalytics.trend_30d || []
    : [];

  const groundedLabel = isLiveTenant ? `${companyAnalytics.grounded_rate}%` : '—';
  const groundedDelta = isLiveTenant
    ? `${companyAnalytics.open_tickets_count} open ticket${companyAnalytics.open_tickets_count === 1 ? '' : 's'}`
    : 'Connect admin key';

  // Always prefer the real Company Name, never raw company_id
  const displayCompanyName =
    activeCompanyName ||
    companyAnalytics?.company_name ||
    companyAnalytics?.name ||
    'Company Workspace';

  const embedSnippet = authKeys.widgetKey
    ? `<script src="${window.location.origin}/widget.js" data-widget-key="${authKeys.widgetKey}"${
        companyAnalytics?.company_id ? ` data-company-id="${companyAnalytics.company_id}"` : ''
      } async></script>`
    : '';

  const handleQuickAsk = (e) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    openChatWithPrompt(quickPrompt.trim());
    setQuickPrompt('');
  };

  const copyEmbedScript = () => {
    if (!embedSnippet) return;
    navigator.clipboard.writeText(embedSnippet);
    showToast('Widget embed script copied to clipboard.');
  };

  return (
    <div className="fade-up">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <span
            className="badge badge-green"
            style={{ marginBottom: 8, padding: '4px 10px', fontSize: 11.5 }}
          >
            <span
              className={`live-dot ${backendHealthy ? 'pulse' : ''}`}
              style={{ background: backendHealthy === false ? '#ef4444' : '#10b981' }}
            />
            {backendHealthy === false
              ? 'Backend Offline'
              : isLiveTenant
              ? 'Live Tenant Workspace'
              : 'Workspace Active'}
          </span>
          <h1 className="page-title" style={{ color: '#064e3b' }}>
            {displayCompanyName}
          </h1>
          <p className="page-subtitle">
            Manage indexed PDF guides, monitor live customer queries, and handle escalated tickets.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={() => setActivePage('analytics')}>
            View Tickets
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setActivePage('uploads')}>
            + Upload PDF
          </button>
        </div>
      </div>

      {/* Company Name & Embed Script Bar */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 20,
          padding: '16px 20px',
          background: 'linear-gradient(135deg, #f0fdf6 0%, #ffffff 100%)',
          borderColor: '#bcebd4',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: '#059669',
            }}
          >
            Active Organization
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, color: '#064e3b', marginTop: 2 }}>
            {displayCompanyName}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {embedSnippet && (
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '7px 12px', fontSize: 12.5 }}
              onClick={copyEmbedScript}
              title={embedSnippet}
            >
              Copy Embed Script
            </button>
          )}

          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '7px 14px', fontSize: 12.5 }}
            onClick={() => setActivePage('widget')}
          >
            Launch Widget →
          </button>
        </div>
      </div>

      {/* Quick Ask Command Banner */}
      <div className="quick-ask-banner">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: '-0.015em' }}>
              Test Your Knowledge Base Instantly
            </div>
            <div style={{ fontSize: 13.5, color: '#d1fae5', marginTop: 3 }}>
              Ask any customer question to inspect grounded answers and exact PDF page citations.
            </div>
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              background: 'rgba(255, 255, 255, 0.14)',
              border: '1px solid rgba(167, 243, 208, 0.35)',
              color: '#ecfdf5',
              padding: '5px 12px',
              borderRadius: 999,
            }}
          >
            {processedCount} of {documents.length} PDFs Ready
          </span>
        </div>

        <form className="quick-ask-form" onSubmit={handleQuickAsk}>
          <input
            type="text"
            placeholder="e.g., What is the warranty period and what exclusions apply?"
            value={quickPrompt}
            onChange={(e) => setQuickPrompt(e.target.value)}
          />
          <button
            type="submit"
            className="btn"
            style={{
              background: '#ffffff',
              color: '#064e3b',
              fontWeight: 700,
              padding: '9px 18px',
            }}
          >
            Ask AI →
          </button>
        </form>
      </div>

      {/* KPI Row */}
      <div className="stats-grid">
        <StatCard
          label="Total Documents"
          value={documents.length}
          delta={`${processedCount} ready for search`}
          tone="green"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          }
        />

        <StatCard
          label="Storage Indexed"
          value={totalBytes > 0 ? formatFileSize(totalBytes) : '0 KB'}
          delta="Scoped to workspace"
          tone="teal"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
            </svg>
          }
        />

        <StatCard
          label="Total Queries"
          value={totalQueriesCount}
          delta={isLiveTenant ? `Avg ${companyAnalytics.avg_latency_ms} ms` : 'Live counter'}
          tone="purple"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          }
        />

        <StatCard
          label="Grounded Rate"
          value={groundedLabel}
          delta={groundedDelta}
          tone="amber"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          }
        />
      </div>

      {/* Main Analytics + Queries Grid */}
      <div className="grid-2-asym" style={{ marginBottom: 22 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Query Activity {isLiveTenant ? '(Live)' : ''}</h2>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              style={{
                padding: '6px 11px',
                borderRadius: 9,
                border: '1px solid #bcebd4',
                fontSize: 13,
                background: '#f6fdf9',
                color: '#064e3b',
                fontWeight: 600,
              }}
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>

          <div style={{ width: '100%', height: 245 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="queryTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#a7f3d0" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2f3ea" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #bcebd4',
                    fontSize: 13,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="queries"
                  stroke="#059669"
                  strokeWidth={2.6}
                  fill="url(#queryTrendFill)"
                  dot={{ r: 4, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Customer Queries</h2>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '4px 8px', fontSize: 13, color: '#059669' }}
              onClick={() => setActivePage('analytics')}
            >
              View All →
            </button>
          </div>

          <div>
            {recentQueries.length === 0 ? (
              <div style={{ padding: '20px 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                No queries logged yet. Test your Customer Widget to see real-time query logs here.
              </div>
            ) : (
              recentQueries.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="query-row"
                  onClick={() => openChatWithPrompt(item.question)}
                  title="Run this query in AI Chat"
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: item.grounded === false ? '#f59e0b' : '#10b981',
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontWeight: 500,
                      }}
                    >
                      {item.question}
                    </span>
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
                    {item.timeAgo}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Live Library Snapshot */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Indexed Knowledge Base</h2>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '4px 8px', fontSize: 13, color: '#059669' }}
            onClick={() => setActivePage('uploads')}
          >
            Manage All ({documents.length}) →
          </button>
        </div>

        {documents.length === 0 ? (
          <div style={{ padding: '18px 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            No PDFs uploaded yet. Click <strong>+ Upload PDF</strong> to index your first policy document.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 12,
            }}
          >
            {documents.slice(0, 6).map((doc) => (
              <div
                key={doc.id}
                onClick={() =>
                  openSourceViewer({
                    documentId: doc.id,
                    filename: doc.name,
                    page: 1,
                    snippet: '',
                  })
                }
                style={{
                  border: '1px solid #d1eae0',
                  borderRadius: 12,
                  padding: '13px 15px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  background: '#f7fefb',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span className="pdf-icon-badge">PDF</span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 13.5,
                        color: '#064e3b',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={doc.name}
                    >
                      {doc.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {doc.fileSize} · {doc.status}
                    </div>
                  </div>
                </div>
                <span className="badge badge-green">{doc.category}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}