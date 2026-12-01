import React, { useState } from 'react';
import api, { errorMessage } from './api';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Logo from './components/logo';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import DocumentsPage from './pages/DocumentsPage';
import ChatPage from './pages/ChatPage';
import SourceViewerPage from './pages/SourceViewerPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SuperAdminPage from './pages/SuperAdminPage';
import WidgetPage from './pages/WidgetPage';

//  WorkspaceLoginView:
// Inside WorkspaceLoginView:
function WorkspaceLoginView() {
  const {
    authKeys,
    saveAuthKey,
    lockWorkspace,
    refreshDocuments,
    refreshCompanyWorkspace,
    setActivePage,
    showToast,
  } = useApp();

  const [adminKey, setAdminKey] = useState(authKeys.companyAdminKey || '');
  const [widgetKey, setWidgetKey] = useState(authKeys.widgetKey || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleUnlockWorkspace = async (e) => {
    e.preventDefault();
    const trimmedAdmin = adminKey.trim();
    const trimmedWidget = widgetKey.trim();

    if (!trimmedAdmin || !trimmedWidget) {
      setError('Both Company Admin Key and Public Widget Key are required.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      saveAuthKey('companyAdmin', trimmedAdmin);
      saveAuthKey('widget', trimmedWidget);

      // Pass rethrowError = true so invalid admin keys trigger the catch block
      await refreshCompanyWorkspace(true, true);
      await refreshDocuments(true);

      showToast('Company workspace unlocked.');
      setActivePage('dashboard');
    } catch (err) {
      lockWorkspace();
      setError(errorMessage(err) || 'Invalid workspace credentials. Please check your keys.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        background:
          'radial-gradient(circle at 15% 20%, rgba(167, 243, 208, 0.5) 0%, transparent 45%), linear-gradient(180deg, #ecfdf5 0%, #f7fefb 60%, #ffffff 100%)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          background: '#ffffff',
          border: '1px solid #bcebd4',
          borderRadius: 20,
          padding: 32,
          boxShadow: '0 20px 44px rgba(6, 78, 59, 0.09)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Logo size={36} />
            <span style={{ fontSize: 19, fontWeight: 800, color: '#064e3b' }}>SupportIQ</span>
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

        <span
          style={{
            display: 'inline-block',
            background: '#d1fae5',
            color: '#047857',
            fontSize: 11.5,
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: 999,
            marginBottom: 10,
          }}
        >
          Tenant Workspace Access
        </span>

        <h1 style={{ fontSize: 23, fontWeight: 800, color: '#064e3b', margin: '0 0 6px' }}>
          Open Company Workspace
        </h1>
        <p style={{ fontSize: 13.5, color: '#475569', margin: '0 0 22px', lineHeight: 1.55 }}>
          Enter your organization&apos;s Admin Key and Public Widget Key to access your documents,
          tickets, and widget preview.
        </p>

        {error && (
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
            {error}
          </div>
        )}

        <form onSubmit={handleUnlockWorkspace}>
          <label
            style={{
              display: 'block',
              fontSize: 13,
              fontWeight: 700,
              color: '#064e3b',
              marginBottom: 6,
            }}
          >
            Company Admin Key <span style={{ color: '#64748b', fontWeight: 500 }}>(X-Company-Admin-Key)</span>
          </label>
          <input
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="sk_live_..."
            required
            style={{
              width: '100%',
              padding: '11px 13px',
              borderRadius: 10,
              border: '1px solid #bcebd4',
              background: '#f8fffc',
              fontSize: 14,
              marginBottom: 16,
              outline: 'none',
            }}
          />

          <label
            style={{
              display: 'block',
              fontSize: 13,
              fontWeight: 700,
              color: '#064e3b',
              marginBottom: 6,
            }}
          >
            Public Widget Key <span style={{ color: '#64748b', fontWeight: 500 }}>(X-Widget-Key)</span>
          </label>
          <input
            type="text"
            value={widgetKey}
            onChange={(e) => setWidgetKey(e.target.value)}
            placeholder="pk_live_..."
            required
            style={{
              width: '100%',
              padding: '11px 13px',
              borderRadius: 10,
              border: '1px solid #bcebd4',
              background: '#f8fffc',
              fontSize: 14,
              marginBottom: 20,
              outline: 'none',
            }}
          />

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '12px 18px',
              borderRadius: 11,
              border: '1px solid #059669',
              background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              color: '#ffffff',
              fontSize: 14.5,
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 6px 18px rgba(16, 185, 129, 0.25)',
            }}
          >
            {submitting ? 'Verifying Workspace...' : 'Enter Company Workspace →'}
          </button>
        </form>

        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: '1px solid #e6f9ef',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12.5,
            color: '#475569',
          }}
        >
          <span>Need new workspace keys?</span>
          <button
            type="button"
            onClick={() => setActivePage('super-admin')}
            style={{
              background: 'none',
              border: 'none',
              color: '#059669',
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Open Admin Portal →
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsView() {
  const {
    checkBackendHealth,
    authKeys,
    saveAuthKey,
    lockWorkspace,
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
    saveAuthKey('companyAdmin', companyKeyInput.trim());
    saveAuthKey('widget', widgetKeyInput.trim());
    showToast('Workspace API keys updated.');
    await refreshDocuments(true);
    await refreshCompanyWorkspace(true);
  };

  const handleLockWorkspace = () => {
    lockWorkspace();
    showToast('Workspace locked.');
    setActivePage('landing');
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
          <h1 className="page-title">Workspace &amp; API Settings</h1>
          <p className="page-subtitle">
            Manage your active Company Admin Key and Public Widget Key or switch workspaces.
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
          placeholder="sk_live_..."
          required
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
          required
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
            Update Keys
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setActivePage('widget')}
          >
            Test Customer Widget
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleLockWorkspace}
            style={{ color: '#991b1b', borderColor: '#fecaca', background: '#fef2f2' }}
          >
            Lock / Exit Workspace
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
  const { activePage, authKeys } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (activePage === 'landing') {
    return <LandingPage />;
  }

  if (activePage === 'super-admin') {
    return <SuperAdminPage />;
  }

  const hasWorkspaceCredentials = Boolean(
    authKeys?.companyAdminKey?.trim() && authKeys?.widgetKey?.trim()
  );

  if (activePage === 'workspace-login' || !hasWorkspaceCredentials) {
    return <WorkspaceLoginView />;
  }

  if (activePage === 'widget') {
    return <WidgetPage />;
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
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Topbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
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