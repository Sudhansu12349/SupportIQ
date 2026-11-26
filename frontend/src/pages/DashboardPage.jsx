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
import { QUERY_TREND_7D, QUERY_TREND_30D } from '../utils/mockData';

export default function DashboardPage() {
  const {
    documents,
    authKeys,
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
    : range === '7d'
      ? QUERY_TREND_7D
      : QUERY_TREND_30D;

  const groundedLabel = isLiveTenant ? `${companyAnalytics.grounded_rate}%` : '92.6%';
  const groundedDelta = isLiveTenant
    ? `${companyAnalytics.open_tickets_count} open ticket${companyAnalytics.open_tickets_count === 1 ? '' : 's'}`
    : 'Demo baseline';

  const widgetKey = authKeys.widgetKey || 'pk_live_YOUR_WIDGET_KEY';
  const embedSnippet = `<iframe src="${window.location.origin}/widget?key=${widgetKey}&embed=1" width="400" height="600" style="border:none;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.14);"></iframe>`;

  const handleQuickAsk = (e) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    openChatWithPrompt(quickPrompt.trim());
    setQuickPrompt('');
  };

  const copyEmbedCode = () => {
    navigator.clipboard.writeText(embedSnippet);
    showToast('Widget embed snippet copied to clipboard.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            {isLiveTenant
              ? `Live telemetry for workspace ${companyAnalytics.company_id}.`
              : 'Demo workspace overview. Connect a Company Admin Key in Settings for live tenant telemetry.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            className="badge"
            style={{
              background: backendHealthy === false ? '#fef2f2' : '#d1fae5',
              color: backendHealthy === false ? '#991b1b' : '#047857',
              padding: '7px 13px',
            }}
          >
            <span
              className={`live-dot ${backendHealthy ? 'pulse' : ''}`}
              style={{ background: backendHealthy === false ? '#ef4444' : '#10b981' }}
            />
            {backendHealthy === false ? 'Backend Offline' : isLiveTenant ? 'Live Tenant' : 'Demo Mode'}
          </span>

          <button type="button" className="btn btn-primary" onClick={() => setActivePage('uploads')}>
            + Upload PDF
          </button>
        </div>
      </div>

      {/* Quick Ask Command Banner */}
      <div className="quick-ask-banner">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em' }}>
              Ask Your Policy Knowledge Base
            </div>
            <div style={{ fontSize: 13.5, color: '#a7f3d0', marginTop: 2 }}>
              Jump straight into grounded multi-document RAG answers with citations.
            </div>
          </div>
          <span style={{ fontSize: 12.5, color: '#cbd5e1' }}>
            {processedCount} of {documents.length} PDFs ready
          </span>
        </div>

        <form className="quick-ask-form" onSubmit={handleQuickAsk}>
          <input
            type="text"
            placeholder="e.g., What is the warranty period and what exclusions apply?"
            value={quickPrompt}
            onChange={(e) => setQuickPrompt(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '9px 18px' }}>
            Ask AI →
          </button>
        </form>
      </div>

      {/* KPI Row */}
      <div className="stats-grid">
        <StatCard
          label="Total Documents"
          value={documents.length}
          delta={`${processedCount} ready for RAG`}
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
          delta={isLiveTenant ? 'Scoped to company' : 'Default workspace'}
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
      <div className="grid-2-asym" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Query Trend {isLiveTenant ? '(Live)' : ''}</h2>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid var(--border-subtle)',
                fontSize: 13,
                background: '#ffffff',
                color: 'var(--text-primary)',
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
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    fontSize: 13,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="queries"
                  stroke="#10b981"
                  strokeWidth={2.6}
                  fill="url(#queryTrendFill)"
                  dot={{ r: 4, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Queries</h2>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '4px 8px', fontSize: 13, color: 'var(--brand-dark)' }}
              onClick={() => setActivePage('analytics')}
            >
              View Analytics →
            </button>
          </div>

          <div>
            {recentQueries.length === 0 ? (
              <div style={{ padding: '16px 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                No queries logged yet for this company. Send a message in the Customer Widget to see live logs.
              </div>
            ) : (
              recentQueries.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="query-row"
                  onClick={() => openChatWithPrompt(item.question)}
                  title="Run this query in Chat"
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
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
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

      {/* Website Widget Embed Snippet Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Website Widget Embed Code</h2>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
              Paste this iframe into any client website to embed their isolated SupportIQ assistant.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-outline" onClick={() => setActivePage('widget')}>
              Preview Widget
            </button>
            <button type="button" className="btn btn-primary" onClick={copyEmbedCode}>
              Copy Snippet
            </button>
          </div>
        </div>
        <pre
          style={{
            margin: 0,
            padding: '12px 14px',
            borderRadius: 10,
            background: '#0f172a',
            color: '#e2e8f0',
            fontSize: 12.5,
            overflowX: 'auto',
          }}
        >
          {embedSnippet}
        </pre>
      </div>

      {/* Live Library Snapshot */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recently Uploaded PDFs</h2>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '4px 8px', fontSize: 13, color: 'var(--brand-dark)' }}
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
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
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 11,
                  padding: '12px 14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  background: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span className="pdf-icon-badge">PDF</span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 13.5,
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