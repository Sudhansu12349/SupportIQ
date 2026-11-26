import React, { useState, useEffect, useCallback } from 'react';
import {
  fetchPlatformAnalytics,
  fetchPlatformCompanies,
  createPlatformCompany,
  updatePlatformCompanyStatus,
  errorMessage,
} from '../api';
import { useApp } from '../context/AppContext';

export default function SuperAdminPage() {
  const { authKeys, saveAuthKey, setActivePage, showToast } = useApp();
  const [keyInput, setKeyInput] = useState(authKeys.platformKey || '');
  const [analytics, setAnalytics] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);

  const [newCompanyName, setNewCompanyName] = useState('');
  const [creating, setCreating] = useState(false);
  const [newlyCreated, setNewlyCreated] = useState(null);

  const loadPlatformData = useCallback(
    async (keyToUse) => {
      const effectiveKey = (keyToUse ?? authKeys.platformKey).trim();
      if (!effectiveKey) return;
      setLoading(true);
      try {
        const [analyticsRes, companiesRes] = await Promise.all([
          fetchPlatformAnalytics(effectiveKey),
          fetchPlatformCompanies(effectiveKey),
        ]);
        setAnalytics(analyticsRes);
        setCompanies(companiesRes);
      } catch (err) {
        showToast(errorMessage(err), 'error');
      } finally {
        setLoading(false);
      }
    },
    [authKeys.platformKey, showToast]
  );

  useEffect(() => {
    if (authKeys.platformKey) {
      loadPlatformData(authKeys.platformKey);
    }
  }, [authKeys.platformKey, loadPlatformData]);

  const handleSaveKey = (e) => {
    e.preventDefault();
    saveAuthKey('platform', keyInput);
    loadPlatformData(keyInput);
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    const trimmed = newCompanyName.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      const created = await createPlatformCompany(trimmed, authKeys.platformKey);
      setNewlyCreated(created);
      setNewCompanyName('');
      showToast(`Created tenant "${created.name}". Copy the Admin API Key now.`);
      await loadPlatformData();
    } catch (err) {
      showToast(errorMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (company) => {
    try {
      await updatePlatformCompanyStatus(
        company.company_id,
        !company.is_active,
        authKeys.platformKey
      );
      showToast(
        `${company.name} is now ${!company.is_active ? 'active' : 'suspended'}.`
      );
      await loadPlatformData();
    } catch (err) {
      showToast(errorMessage(err), 'error');
    }
  };

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard.`);
  };

  const switchIntoCompanyAdmin = (adminKey, widgetKey) => {
    saveAuthKey('companyAdmin', adminKey);
    if (widgetKey) saveAuthKey('widget', widgetKey);
    setActivePage('dashboard');
    showToast('Switched into Company Admin workspace.');
  };

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '28px 24px' }}>
      <div
        className="page-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1 className="page-title">SupportIQ Platform Super-Admin</h1>
          <p className="page-subtitle">
            Onboard client workspaces, issue tenant API keys, and monitor global RAG telemetry.
          </p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => setActivePage('dashboard')}
        >
          Back to Company Workspace
        </button>
      </div>

      {/* Platform Key Auth Bar */}
      <form
        onSubmit={handleSaveKey}
        className="card"
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: 20,
        }}
      >
        <input
          type="password"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          placeholder="Paste SUPPORTIQ_ADMIN_KEY (X-Platform-Key)"
          style={{
            flex: 1,
            minWidth: 260,
            padding: '10px 14px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 13.5,
          }}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Loading...' : 'Connect Platform Key'}
        </button>
      </form>

      {/* Global KPI Cards */}
      {analytics && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 14,
            marginBottom: 22,
          }}
        >
          <div className="card">
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Active Companies</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>
              {analytics.active_companies} / {analytics.total_companies}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Total Documents</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>
              {analytics.total_documents}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Total Queries</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>
              {analytics.total_queries}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Platform Grounded</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>
              {analytics.platform_grounded_rate}%
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Open Tickets</div>
            <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>
              {analytics.total_open_tickets}
            </div>
          </div>
        </div>
      )}

      {/* Create New Tenant Company */}
      {authKeys.platformKey && (
        <div className="card" style={{ marginBottom: 22 }}>
          <h3 className="card-title" style={{ marginBottom: 12 }}>
            Onboard New Client Company
          </h3>
          <form onSubmit={handleCreateCompany} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input
              type="text"
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              placeholder="e.g., Acme Corp"
              style={{
                flex: 1,
                minWidth: 240,
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 13.5,
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : '+ Create Company & Generate Keys'}
            </button>
          </form>

          {newlyCreated && (
            <div
              style={{
                marginTop: 16,
                padding: 16,
                borderRadius: 10,
                background: '#ecfdf5',
                border: '1px solid #6ee7b7',
              }}
            >
              <div style={{ fontWeight: 700, color: '#065f46', marginBottom: 6 }}>
                Save "{newlyCreated.name}" Admin Key Now — Shown Only Once
              </div>
              <div style={{ fontSize: 13, marginBottom: 8, wordBreak: 'break-all' }}>
                <strong>Company Admin Key:</strong>{' '}
                <code>{newlyCreated.admin_api_key}</code>{' '}
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '3px 8px', fontSize: 12, marginLeft: 6 }}
                  onClick={() => copyText(newlyCreated.admin_api_key, 'Admin Key')}
                >
                  Copy
                </button>
              </div>
              <div style={{ fontSize: 13, marginBottom: 12, wordBreak: 'break-all' }}>
                <strong>Widget Public Key:</strong>{' '}
                <code>{newlyCreated.widget_public_key}</code>{' '}
                <button
                  type="button"
                  className="btn"
                  style={{ padding: '3px 8px', fontSize: 12, marginLeft: 6 }}
                  onClick={() => copyText(newlyCreated.widget_public_key, 'Widget Key')}
                >
                  Copy
                </button>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  switchIntoCompanyAdmin(
                    newlyCreated.admin_api_key,
                    newlyCreated.widget_public_key
                  )
                }
              >
                Open {newlyCreated.name} Admin Dashboard
              </button>
            </div>
          )}
        </div>
      )}

      {/* Registered Companies Table */}
      {companies.length > 0 && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>
            Registered Tenant Workspaces ({companies.length})
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '10px 8px' }}>Company</th>
                  <th style={{ padding: '10px 8px' }}>Admin Prefix</th>
                  <th style={{ padding: '10px 8px' }}>Widget Public Key</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c.company_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 600 }}>
                      {c.name}
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                        {c.company_id}
                      </div>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <code>{c.admin_key_prefix}...</code>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <code>{c.widget_public_key}</code>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <span
                        style={{
                          padding: '3px 8px',
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 600,
                          background: c.is_active ? '#dcfce7' : '#fee2e2',
                          color: c.is_active ? '#166534' : '#991b1b',
                        }}
                      >
                        {c.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td style={{ padding: '10px 8px', display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: '5px 10px', fontSize: 12 }}
                        onClick={() => {
                          saveAuthKey('widget', c.widget_public_key);
                          setActivePage('widget');
                        }}
                      >
                        Launch Widget
                      </button>
                      <button
                        type="button"
                        className="btn"
                        style={{ padding: '5px 10px', fontSize: 12 }}
                        onClick={() => handleToggleStatus(c)}
                      >
                        {c.is_active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}