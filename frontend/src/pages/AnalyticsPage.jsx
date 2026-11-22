import React, { useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import { ANALYTICS_DATA } from '../utils/mockData';

export default function AnalyticsPage({ defaultTab = 'usage' }) {
  const { totalQueriesCount } = useApp();
  const [tab, setTab] = useState(defaultTab);

  const kpis = ANALYTICS_DATA[tab]?.kpis || ANALYTICS_DATA.usage.kpis;
  const categories = ANALYTICS_DATA.usage.categories;
  const qualityTrend = ANALYTICS_DATA.usage.qualityTrend;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">
            Insights into usage, retrieval quality, and answer evaluation metrics.
          </p>
        </div>

        <div className="tabs-row" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          {[
            { id: 'usage', label: 'Usage' },
            { id: 'retrieval', label: 'Retrieval' },
            { id: 'evaluation', label: 'Evaluation' },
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

      {/* KPI Row */}
      <div className="stats-grid">
        {kpis.map((kpi, idx) => (
          <StatCard
            key={kpi.label}
            label={kpi.label}
            value={tab === 'usage' && idx === 0 ? totalQueriesCount : kpi.value}
            delta={`↑ ${kpi.delta}`}
            tone={kpi.tone}
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            }
          />
        ))}
      </div>

      {/* Bottom Charts */}
      <div className="grid-2-equal">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Queries by Category</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ width: 210, height: 210, position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={90}
                    paddingAngle={2.5}
                  >
                    {categories.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => `${v}%`}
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
                  {totalQueriesCount}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Queries</span>
              </div>
            </div>

            <div style={{ flex: 1, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {categories.map((cat) => (
                <div
                  key={cat.name}
                  style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13.5 }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: cat.color,
                      flexShrink: 0,
                    }}
                  />
                  <span>
                    {cat.name} <strong>({cat.value}%)</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Answer Quality Trend</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12.5, fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#10b981' }} />
                Relevance
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#0284c7' }} />
                Faithfulness
              </span>
            </div>
          </div>

          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={qualityTrend} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[70, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v) => `${v}%`}
                  contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13 }}
                />
                <Line
                  type="monotone"
                  dataKey="relevance"
                  name="Relevance"
                  stroke="#10b981"
                  strokeWidth={2.6}
                  dot={{ r: 4, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="faithfulness"
                  name="Faithfulness"
                  stroke="#0284c7"
                  strokeWidth={2.6}
                  dot={{ r: 4, fill: '#0284c7', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}