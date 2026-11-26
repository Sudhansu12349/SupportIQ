import React, { useState } from 'react';
import api, { errorMessage } from './api';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import DocumentsPage from './pages/DocumentsPage';
import ChatPage from './pages/ChatPage';
import SourceViewerPage from './pages/SourceViewerPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SuperAdminPage from './pages/SuperAdminPage';
import WidgetPage from './pages/WidgetPage';

function SettingsView() {
  const {
    checkBackendHealth,
    authKeys,
    saveAuthKey,
    refreshDocuments,
    refreshCompanyWorkspace,
    setActivePage,
    showToast,
  } = useApp();

  const [companyKeyInput, setCompanyKeyInput] = useState(authKeys.companyAdminKey || '');
  const [widgetKeyInput, setWidgetKeyInput] = useState(authKeys.widgetKey || '');
  const [healthStatus, setHealthStatus] = useState(null);
  const [checking, setChecking] = useState(false);

  const handleSaveWorkspaceKeys = async (e) => {
    e.preventDefault();
    saveAuthKey('companyAdmin', companyKeyInput);
    saveAuthKey('widget', widgetKeyInput);
    showToast('Workspace API keys updated.');
    await refreshDocuments(true);
    await refreshCompanyWorkspace(true);
  };

  const checkHealth = async () => {
    setChecking(true);
    try {
      const { data } = await api.get('/health');
      setHealthStatus({ ok: true, data });
      checkBackendHealth();
    } catch (err) {
      setHealthStatus({ ok: false, error: errorMessage(err) });
      checkBackendHealth();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Workspace & API Settings</h1>
          <p className="page-subtitle">
            Connect a Company Admin API Key to manage tenant documents, analytics, and tickets.
          </p>
        </div>
      </div>

      {/* Tenant API Key Switcher */}
      <form onSubmit={handleSaveWorkspaceKeys} className="card" style={{ maxWidth: 640, marginBottom: 20 }}>
        <h3 className="card-title" style={{ marginBottom: 12 }}>
          Active Tenant Workspace Credentials
        </h3>

        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
          Company Admin Key (<code>X-Company-Admin-Key</code>)
        </label>
        <input
          type="password"
          value={companyKeyInput}
          onChange={(e) => setCompanyKeyInput(e.target.value)}
          placeholder="sk_live_... (Leave blank for default demo workspace)"
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 13.5,
            marginBottom: 14,
          }}
        />

        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
          Widget Public Key (<code>X-Widget-Key</code>)
        </label>
        <input
          type="text"
          value={widgetKeyInput}
          onChange={(e) => setWidgetKeyInput(e.target.value)}
          placeholder="pk_live_..."
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 13.5,
            marginBottom: 16,
          }}
        />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">
            Save Workspace Keys
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setActivePage('widget')}
          >
            Open Customer Widget
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setActivePage('super-admin')}
          >
            Open Super-Admin Portal
          </button>
        </div>
      </form>

      {/* Health Diagnostics */}
      <div className="card" style={{ maxWidth: 640 }}>
        <h3 className="card-title" style={{ marginBottom: 12 }}>
          FastAPI Backend Connection
        </h3>
        <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Active Base URL:{' '}
          <strong>{import.meta.env.VITE_API_BASE_URL || '(same origin / Vite proxy)'}</strong>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={checkHealth}
          disabled={checking}
        >
          {checking ? 'Checking /health...' : 'Test GET /health'}
        </button>

        {healthStatus && (
          <pre
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 10,
              background: healthStatus.ok ? 'var(--emerald-50)' : '#fef2f2',
              color: healthStatus.ok ? '#047857' : '#991b1b',
              border: `1px solid ${healthStatus.ok ? '#a7f3d0' : '#fecaca'}`,
              fontSize: 12.5,
              overflowX: 'auto',
            }}
          >
            {healthStatus.ok
              ? JSON.stringify(healthStatus.data, null, 2)
              : `Error: ${healthStatus.error}`}
          </pre>
        )}
      </div>
    </div>
  );
}

function AppRouter() {
  const { activePage } = useApp();

  if (activePage === 'landing') {
    return <LandingPage />;
  }

  if (activePage === 'widget') {
    return <WidgetPage />;
  }

  if (activePage === 'super-admin') {
    return <SuperAdminPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'uploads':
      case 'documents':
        return <DocumentsPage />;
      case 'chat':
        return <ChatPage />;
      case 'viewer':
        return <SourceViewerPage />;
      case 'analytics':
        return <AnalyticsPage key="analytics-usage" defaultTab="usage" />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Topbar />
        <main className="page-content">{renderPage()}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}