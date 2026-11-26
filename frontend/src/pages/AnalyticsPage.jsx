import React, { useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import { ANALYTICS_DATA, QUERY_TREND_7D } from '../utils/mockData';

export default function AnalyticsPage({ defaultTab = 'overview' }) {
  const {
    authKeys,
    companyAnalytics,
    companyTickets,
    handleUpdateTicketStatus,
    refreshCompanyWorkspace,
    totalQueriesCount,
    setActivePage,
  } = useApp();

  const [tab, setTab] = useState(defaultTab === 'usage' ? 'overview' : defaultTab);
  const isLive = Boolean(authKeys.companyAdminKey && companyAnalytics);

  const openTickets = companyTickets.filter((t) => t.status === 'open');
  const knowledgeGaps = companyAnalytics?.knowledge_gaps || [];
  const trendData = isLive ? companyAnalytics.trend_7d || [] : QUERY_TREND_7D;

  const pieData = isLive
    ? [
        { name: 'Grounded Answers', value: companyAnalytics.grounded_queries || 0, color: '#10b981' },
        { name: 'Unanswered / Gaps', value: companyAnalytics.unanswered_queries_count || 0, color: '#f59e0b' },
      ]
    : ANALYTICS_DATA.usage.categories;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics & Support Tickets</h1>
          <p className="page-subtitle">
            {isLive
              ? 'Live RAG groundedness, unanswered knowledge gaps, and escalated customer tickets.'
              : 'Connect a Company Admin Key in Settings to view live tenant analytics and tickets.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isLive && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => refreshCompanyWorkspace(false)}
            >
              Refresh Live Data
            </button>
          )}
          <div className="tabs-row" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'gaps', label: `Knowledge Gaps (${knowledgeGaps.length})` },
              { id: 'tickets', label: `Tickets (${openTickets.length} Open)` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`tab-btn ${tab === item.id ? 'active' : ''}`}
                style={{ padding: '8px 12px' }}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="stats-grid">
        <StatCard
          label="Total Queries"
          value={isLive ? companyAnalytics.total_queries : totalQueriesCount}
          delta={isLive ? 'All-time company logs' : 'Demo mode'}
          tone="green"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          }
        />
        <StatCard
          label="Grounded Rate"
          value={isLive ? `${companyAnalytics.grounded_rate}%` : '92.6%'}
          delta={isLive ? `${companyAnalytics.grounded_queries} answered` : 'Demo baseline'}
          tone="teal"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          }
        />
        <StatCard
          label="Avg Latency"
          value={isLive ? `${companyAnalytics.avg_latency_ms} ms` : '1,120 ms'}
          delta="Hybrid RAG + Rerank"
          tone="purple"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
        />
        <StatCard
          label="Open Escalations"
          value={isLive ? companyAnalytics.open_tickets_count : 0}
          delta={`${companyTickets.length} total tickets`}
          tone="amber"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          }
        />
      </div>

      {/* TAB 1: Overview Charts */}
      {tab === 'overview' && (
        <div className="grid-2-equal">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                {isLive ? 'Grounded vs. Unanswered Queries' : 'Queries by Category'}
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ width: 210, height: 210, position: 'relative' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={62}
                      outerRadius={90}
                      paddingAngle={2.5}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13 }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <span style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.1 }}>
                    {isLive ? companyAnalytics.total_queries : totalQueriesCount}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Queries</span>
                </div>
              </div>

              <div style={{ flex: 1, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {pieData.map((item) => (
                  <div
                    key={item.name}
                    style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13.5 }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: item.color,
                        flexShrink: 0,
                      }}
                    />
                    <span>
                      {item.name} <strong>({item.value}{isLive ? '' : '%'})</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">7-Day Query Volume</h2>
            </div>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13 }} />
                  <Area
                    type="monotone"
                    dataKey="queries"
                    stroke="#0284c7"
                    fill="#bae6fd"
                    strokeWidth={2.4}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Knowledge Gaps */}
      {tab === 'gaps' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Unanswered Customer Questions (Knowledge Gaps)</h2>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                Questions that fell below the reranker confidence threshold — upload PDFs covering these topics.
              </div>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setActivePage('uploads')}>
              + Upload Missing Policy
            </button>
          </div>

          {!isLive ? (
            <div style={{ padding: '16px 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Connect a Company Admin Key in <strong>Settings</strong> to track live unanswered questions.
            </div>
          ) : knowledgeGaps.length === 0 ? (
            <div style={{ padding: '16px 0', fontSize: 13.5, color: '#047857' }}>
              No knowledge gaps detected yet — all logged customer queries were grounded.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '10px 8px' }}>Customer Question</th>
                  <th style={{ padding: '10px 8px' }}>Times Asked</th>
                  <th style={{ padding: '10px 8px' }}>Last Asked</th>
                </tr>
              </thead>
              <tbody>
                {knowledgeGaps.map((gap, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 500 }}>{gap.question}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <span className="badge" style={{ background: '#fef3c7', color: '#92400e' }}>
                        {gap.count}x
                      </span>
                    </td>
                    <td style={{ padding: '10px 8px', color: 'var(--text-secondary)' }}>
                      {gap.timeAgo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 3: Escalated Support Tickets */}
      {tab === 'tickets' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Escalated Support Tickets ({companyTickets.length})</h2>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                AI-summarized handoffs created when end-users escalate from the website widget.
              </div>
            </div>
          </div>

          {!isLive ? (
            <div style={{ padding: '16px 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Connect a Company Admin Key in <strong>Settings</strong> to manage your company&apos;s ticket queue.
            </div>
          ) : companyTickets.length === 0 ? (
            <div style={{ padding: '16px 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              No escalation tickets yet. Trigger one from the <strong>Customer Widget</strong> to test the workflow.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {companyTickets.map((ticket) => (
                <div
                  key={ticket.ticket_id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: 16,
                    background: ticket.status === 'open' ? '#fffbeb' : '#f8fafc',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 16,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <strong>{ticket.ticket_id}</strong>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: 999,
                          fontSize: 11.5,
                          fontWeight: 700,
                          background: ticket.status === 'open' ? '#fef3c7' : '#dcfce7',
                          color: ticket.status === 'open' ? '#92400e' : '#166534',
                        }}
                      >
                        {ticket.status.toUpperCase()}
                      </span>
                      {ticket.customer_email && (
                        <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                          {ticket.customer_email}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.55, color: '#0f172a' }}>
                      {ticket.summary}
                    </div>
                  </div>

                  <button
                    type="button"
                    className={ticket.status === 'open' ? 'btn btn-primary' : 'btn btn-outline'}
                    onClick={() =>
                      handleUpdateTicketStatus(
                        ticket.ticket_id,
                        ticket.status === 'open' ? 'resolved' : 'open'
                      )
                    }
                  >
                    {ticket.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}