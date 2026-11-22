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

function SettingsView() {
  const { checkBackendHealth } = useApp();
  const [healthStatus, setHealthStatus] = useState(null);
  const [checking, setChecking] = useState(false);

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
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Backend API configuration and live health diagnostics.</p>
        </div>
      </div>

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