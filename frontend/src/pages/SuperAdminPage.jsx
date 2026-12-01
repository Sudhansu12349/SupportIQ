import React, { useState, useEffect, useCallback } from 'react';
import {
  fetchPlatformAnalytics,
  fetchPlatformCompanies,
  createPlatformCompany,
  updatePlatformCompanyStatus,
  errorMessage,
} from '../api';
import { useApp } from '../context/AppContext';
import Logo from '../components/logo';

const SCOPED_STYLES = `
  .siq-admin {
    --bg-page: #f6fdf9;
    --bg-mint: #ecfdf5;
    --bg-mint-deep: #d1fae5;
    --border-sage: #bcebd4;
    --primary: #059669;
    --primary-hover: #047857;
    --forest: #064e3b;
    --slate: #475569;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: var(--forest);
    background: var(--bg-page);
    min-height: 100vh;
  }

  .siq-admin * {
    box-sizing: border-box;
  }

  .siq-admin-nav {
    background: #ffffff;
    border-bottom: 1px solid var(--border-sage);
    position: sticky;
    top: 0;
    z-index: 20;
  }

  .siq-admin-nav-inner {
    max-width: 1140px;
    margin: 0 auto;
    padding: 0 24px;
    height: 68px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .siq-admin-container {
    max-width: 1140px;
    margin: 0 auto;
    padding: 32px 24px 64px;
  }

  .siq-admin-badge {
    background: var(--bg-mint-deep);
    color: var(--primary-hover);
    border: 1px solid var(--border-sage);
    font-size: 11.5px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 999px;
  }

  .siq-admin-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 9px 16px;
    border-radius: 10px;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border-sage);
    background: #ffffff;
    color: var(--forest);
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .siq-admin-btn:hover {
    background: var(--bg-mint);
    border-color: #6ee7b7;
  }

  .siq-admin-btn-primary {
    background: linear-gradient(135deg, #059669 0%, #10b981 100%);
    color: #ffffff;
    border-color: #059669;
    box-shadow: 0 4px 14px rgba(16, 185, 129, 0.22);
  }

  .siq-admin-btn-primary:hover {
    background: linear-gradient(135deg, #047857 0%, #059669 100%);
  }

  .siq-admin-btn-danger {
    background: #fef2f2;
    color: #991b1b;
    border-color: #fecaca;
  }

  .siq-admin-btn-danger:hover {
    background: #fee2e2;
  }

  .siq-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 18px;
    margin-bottom: 28px;
  }

  .siq-kpi-card {
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 16px;
    padding: 20px 22px;
    box-shadow: 0 6px 18px rgba(6, 78, 59, 0.04);
  }

  .siq-kpi-label {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--slate);
    margin-bottom: 6px;
  }

  .siq-kpi-value {
    font-size: 28px;
    font-weight: 800;
    color: var(--forest);
    line-height: 1.15;
  }

  .siq-panel {
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 18px;
    padding: 24px;
    margin-bottom: 24px;
    box-shadow: 0 6px 20px rgba(6, 78, 59, 0.04);
  }

  .siq-input {
    padding: 10px 13px;
    border-radius: 10px;
    border: 1px solid var(--border-sage);
    background: #f9fffc;
    font-size: 14px;
    color: var(--forest);
    outline: none;
  }

  .siq-input:focus {
    border-color: var(--primary);
    background: #ffffff;
  }

  .siq-cred-box {
    margin-top: 18px;
    background: var(--bg-mint);
    border: 1px solid #6ee7b7;
    border-radius: 14px;
    padding: 18px;
  }

  .siq-cred-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: #ffffff;
    border: 1px solid var(--border-sage);
    border-radius: 10px;
    padding: 10px 12px;
    margin-top: 10px;
    font-size: 13px;
  }

  .siq-table-wrap {
    overflow-x: auto;
  }

  .siq-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
  }

  .siq-table th {
    text-align: left;
    padding: 12px 14px;
    background: var(--bg-mint);
    color: var(--forest);
    font-weight: 700;
    border-bottom: 1px solid var(--border-sage);
  }

  .siq-table td {
    padding: 14px;
    border-bottom: 1px solid #e6f9ef;
    vertical-align: middle;
  }

  .siq-status-active {
    display: inline-block;
    background: var(--bg-mint-deep);
    color: var(--primary-hover);
    font-size: 11.5px;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 999px;
  }

  .siq-status-inactive {
    display: inline-block;
    background: #fef2f2;
    color: #991b1b;
    font-size: 11.5px;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 999px;
  }

  @media (max-width: 860px) {
    .siq-kpi-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
`;
function extractTenantKeys(payload) {
  if (!payload || typeof payload !== 'object') {
    return { name: '', adminKey: '', widgetKey: '' };
  }

  const allStrings = [];
  const flatFields = {};

  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string') {
        if (!(k in flatFields)) flatFields[k] = v;
        allStrings.push(v);
      } else if (v && typeof v === 'object') {
        walk(v);
      }
    }
  };

  walk(payload);

  const adminKey =
    flatFields.company_admin_key ||
    flatFields.admin_key ||
    flatFields.admin_api_key ||
    flatFields.company_admin_api_key ||
    flatFields.secret_key ||
    flatFields.sk_key ||
    allStrings.find((s) => s.startsWith('sk_')) ||
    '';

  const widgetKey =
    flatFields.widget_key ||
    flatFields.public_widget_key ||
    flatFields.widget_api_key ||
    flatFields.public_key ||
    flatFields.pk_key ||
    allStrings.find((s) => s.startsWith('pk_')) ||
    '';

  const name = flatFields.name || flatFields.company_name || 'New Workspace';

  return { name, adminKey, widgetKey };
}
export default function SuperAdminPage() {
  const { authKeys, saveAuthKey, setActivePage, showToast } = useApp();

  const [keyInput, setKeyInput] = useState(authKeys.platformKey || '');
  const [authError, setAuthError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [analytics, setAnalytics] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [newCompanyName, setNewCompanyName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createdTenant, setCreatedTenant] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const loadPlatformData = useCallback(
    async (platformKey, rethrow = false) => {
      setLoading(true);
      try {
        const [analyticsRes, companiesRes] = await Promise.all([
          fetchPlatformAnalytics(platformKey),
          fetchPlatformCompanies(platformKey),
        ]);
        setAnalytics(analyticsRes);
        setCompanies(companiesRes);
      } catch (err) {
        if (rethrow) throw err;
        showToast(errorMessage(err), 'error');
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (authKeys.platformKey) {
      loadPlatformData(authKeys.platformKey);
    }
  }, [authKeys.platformKey, loadPlatformData]);

  const handleUnlockAdmin = async (e) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setAuthError('Platform Super-Admin Key is required.');
      return;
    }

    setAuthError('');
    setVerifying(true);
    try {
      await loadPlatformData(trimmed, true);
      saveAuthKey('platform', trimmed);
      showToast('Super-Admin portal unlocked.');
    } catch (err) {
      saveAuthKey('platform', '');
      setAuthError(errorMessage(err) || 'Invalid Super-Admin key.');
    } finally {
      setVerifying(false);
    }
  };

  const handleLockAdmin = () => {
    saveAuthKey('platform', '');
    setAnalytics(null);
    setCompanies([]);
    setCreatedTenant(null);
    setKeyInput('');
    showToast('Super-Admin session locked.');
    setActivePage('landing');
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    const trimmedName = newCompanyName.trim();
    if (!trimmedName) return;

    setCreating(true);
    try {
      const created = await createPlatformCompany(trimmedName, authKeys.platformKey);
      setCreatedTenant(created);
      setNewCompanyName('');
      showToast(`Created workspace for "${trimmedName}".`);
      await loadPlatformData(authKeys.platformKey);
    } catch (err) {
      showToast(errorMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (company) => {
    const id = company.id ?? company.company_id;
    const currentActive = company.is_active !== false;
    setTogglingId(id);
    try {
      await updatePlatformCompanyStatus(id, !currentActive, authKeys.platformKey);
      showToast(
        `${company.name || 'Workspace'} ${!currentActive ? 'activated' : 'suspended'}.`
      );
      await loadPlatformData(authKeys.platformKey);
    } catch (err) {
      showToast(errorMessage(err), 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const copyText = (text, label) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard.`);
  };

  // Super-Admin Platform Key Gate
  if (!authKeys.platformKey) {
    return (
      <div
        className="siq-admin"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          background:
            'radial-gradient(circle at 80% 20%, rgba(167, 243, 208, 0.5) 0%, transparent 45%), linear-gradient(180deg, #ecfdf5 0%, #ffffff 100%)',
        }}
      >
        <style>{SCOPED_STYLES}</style>
        <div
          style={{
            width: '100%',
            maxWidth: 430,
            background: '#ffffff',
            border: '1px solid #bcebd4',
            borderRadius: 20,
            padding: 32,
            boxShadow: '0 20px 44px rgba(6, 78, 59, 0.09)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Logo size={36} />
              <span style={{ fontSize: 19, fontWeight: 800 }}>SupportIQ</span>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('landing')}
              style={{
                background: 'none',
                border: 'none',
                color: '#059669',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ← Back to Home
            </button>
          </div>

          <span className="siq-admin-badge">Platform Governance</span>
          <h1 style={{ fontSize: 23, fontWeight: 800, margin: '12px 0 6px' }}>
            Super-Admin Portal
          </h1>
          <p style={{ fontSize: 13.5, color: '#475569', margin: '0 0 22px' }}>
            Enter your Platform Master Key to provision company workspaces and manage tenant access.
          </p>

          {authError && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#991b1b',
                fontSize: 13,
                padding: '10px 12px',
                borderRadius: 10,
                marginBottom: 16,
              }}
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleUnlockAdmin}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              Platform Key <span style={{ color: '#64748b', fontWeight: 500 }}>(X-Platform-Key)</span>
            </label>
            <input
              type="password"
              className="siq-input"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Enter platform admin key..."
              required
              style={{ width: '100%', marginBottom: 18 }}
            />

            <button
              type="submit"
              disabled={verifying}
              className="siq-admin-btn siq-admin-btn-primary"
              style={{ width: '100%', padding: '12px 18px', fontSize: 14.5 }}
            >
              {verifying ? 'Verifying Key...' : 'Unlock Super-Admin Portal →'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredCompanies = companies.filter((c) => {
    const q = searchQuery.toLowerCase();
    const name = (c.name || '').toLowerCase();
    const id = String(c.id ?? c.company_id ?? '').toLowerCase();
    return name.includes(q) || id.includes(q);
  });

  const activeCount = companies.filter((c) => c.is_active !== false).length;

  return (
    <div className="siq-admin">
      <style>{SCOPED_STYLES}</style>

      {/* Top Navigation */}
      <header className="siq-admin-nav">
        <div className="siq-admin-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Logo size={36} />
            <strong style={{ fontSize: 19 }}>SupportIQ</strong>
            <span className="siq-admin-badge">Super-Admin Portal</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="siq-admin-btn"
              onClick={() => setActivePage('landing')}
            >
              ← Landing Page
            </button>
            <button
              type="button"
              className="siq-admin-btn siq-admin-btn-danger"
              onClick={handleLockAdmin}
            >
              Lock Portal
            </button>
          </div>
        </div>
      </header>

      <main className="siq-admin-container">
        {/* Page Heading */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 4px' }}>
            Multi-Tenant Control Plane
          </h1>
          <p style={{ fontSize: 14, color: '#475569', margin: 0 }}>
            Provision isolated company workspaces, distribute keys, and monitor platform activity.
          </p>
        </div>

        {/* Platform Metrics */}
        <div className="siq-kpi-grid">
          <div className="siq-kpi-card">
            <div className="siq-kpi-label">Total Workspaces</div>
            <div className="siq-kpi-value">
              {analytics?.total_companies ?? companies.length}
            </div>
          </div>
          <div className="siq-kpi-card">
            <div className="siq-kpi-label">Active Tenants</div>
            <div className="siq-kpi-value">
              {analytics?.active_companies ?? activeCount}
            </div>
          </div>
          <div className="siq-kpi-card">
            <div className="siq-kpi-label">Indexed Documents</div>
            <div className="siq-kpi-value">{analytics?.total_documents ?? '—'}</div>
          </div>
          <div className="siq-kpi-card">
            <div className="siq-kpi-label">Total Queries</div>
            <div className="siq-kpi-value">{analytics?.total_queries ?? '—'}</div>
          </div>
        </div>

        {/* Provision New Workspace */}
        <section className="siq-panel">
          <h2 style={{ fontSize: 17.5, fontWeight: 800, margin: '0 0 6px' }}>
            Provision New Company Workspace
          </h2>
          <p style={{ fontSize: 13.5, color: '#475569', margin: '0 0 16px' }}>
            Generate an isolated tenant workspace with its own Company Admin Key and Public Widget Key.
          </p>

          <form
            onSubmit={handleCreateCompany}
            style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}
          >
            <input
              type="text"
              className="siq-input"
              placeholder="e.g., Acme Cloud Technologies"
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              required
              style={{ flex: '1 1 280px' }}
            />
            <button
              type="submit"
              disabled={creating}
              className="siq-admin-btn siq-admin-btn-primary"
            >
              {creating ? 'Creating Workspace...' : '+ Create Workspace'}
            </button>
          </form>

          {createdTenant && (() => {
            const { name, adminKey, widgetKey } = extractTenantKeys(createdTenant);
            return (
              <div className="siq-cred-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14, color: '#064e3b' }}>
                    ✓ Workspace Created: {name}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setCreatedTenant(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#475569',
                      fontSize: 12.5,
                      cursor: 'pointer',
                    }}
                  >
                    Dismiss
                  </button>
                </div>
                <p style={{ fontSize: 12.5, color: '#047857', margin: '4px 0 0' }}>
                  Copy and share these credentials with the company workspace administrator:
                </p>

                {adminKey && (
                  <div className="siq-cred-row">
                    <div>
                      <span style={{ fontWeight: 700, marginRight: 8 }}>Company Admin Key:</span>
                      <code>{adminKey}</code>
                    </div>
                    <button
                      type="button"
                      className="siq-admin-btn"
                      onClick={() => copyText(adminKey, 'Company Admin Key')}
                    >
                      Copy
                    </button>
                  </div>
                )}

                {widgetKey && (
                  <div className="siq-cred-row">
                    <div>
                      <span style={{ fontWeight: 700, marginRight: 8 }}>Public Widget Key:</span>
                      <code>{widgetKey}</code>
                    </div>
                    <button
                      type="button"
                      className="siq-admin-btn"
                      onClick={() => copyText(widgetKey, 'Public Widget Key')}
                    >
                      Copy
                    </button>
                  </div>
                )}

                {!adminKey && !widgetKey && (
                  <div
                    style={{
                      marginTop: 10,
                      padding: 10,
                      borderRadius: 8,
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#991b1b',
                      fontSize: 12,
                      fontFamily: 'monospace',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-all',
                    }}
                  >
                    No sk_ or pk_ keys found in backend response: {JSON.stringify(createdTenant)}
                  </div>
                )}
              </div>
            );
          })()}
        </section>

        {/* Tenant Directory Table */}
        <section className="siq-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17.5, fontWeight: 800, margin: 0 }}>
                Company Workspaces ({companies.length})
              </h2>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="siq-input"
                placeholder="Search workspace..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: 220 }}
              />
              <button
                type="button"
                className="siq-admin-btn"
                onClick={() => loadPlatformData(authKeys.platformKey)}
                disabled={loading}
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          </div>

          <div className="siq-table-wrap">
            <table className="siq-table">
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>Status</th>
                  <th>Documents</th>
                  <th>Queries</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: '#64748b' }}>
                      {loading ? 'Loading workspaces...' : 'No company workspaces found.'}
                    </td>
                  </tr>
                ) : (
                  filteredCompanies.map((company) => {
                    const id = company.id ?? company.company_id;
                    const isActive = company.is_active !== false;
                    return (
                      <tr key={id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{company.name}</div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>ID: {id}</div>
                        </td>
                        <td>
                          {isActive ? (
                            <span className="siq-status-active">Active</span>
                          ) : (
                            <span className="siq-status-inactive">Suspended</span>
                          )}
                        </td>
                        <td>{company.document_count ?? company.documents_count ?? '—'}</td>
                        <td>{company.query_count ?? company.queries_count ?? '—'}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            disabled={togglingId === id}
                            className={`siq-admin-btn ${isActive ? 'siq-admin-btn-danger' : ''}`}
                            onClick={() => handleToggleStatus(company)}
                          >
                            {togglingId === id
                              ? 'Updating...'
                              : isActive
                              ? 'Suspend'
                              : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}