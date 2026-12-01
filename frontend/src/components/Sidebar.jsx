import React from 'react';
import { useApp } from '../context/AppContext';
import Logo from './logo';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    id: 'chat',
    label: 'AI Chat',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    id: 'uploads',
    label: 'Knowledge Base',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    id: 'analytics',
    label: 'Analytics & Tickets',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Workspace Settings',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const {
    activePage,
    setActivePage,
    backendHealthy,
    documents,
    activeCompanyName,
    companyTickets,
    lockWorkspace,
    showToast,
  } = useApp();

  const openTicketsCount = companyTickets.filter((t) => t.status === 'open').length;

  const handleNavigate = (page) => {
    setActivePage(page);
    onClose?.();
  };

  const handleExitWorkspace = () => {
    lockWorkspace();
    showToast('Workspace locked.');
    onClose?.();
    setActivePage('landing');
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Workspace Navigation">
        <div className="sidebar-header">
          <div
            className="sidebar-brand"
            onClick={() => handleNavigate('landing')}
            title="Back to Landing Page"
          >
            <Logo size={34} />
            <div className="sidebar-brand-text">
              <div className="sidebar-brand-title">SupportIQ</div>
              <div className="sidebar-brand-sub">
                {activeCompanyName || 'Company Workspace'}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activePage === item.id ||
              (activePage === 'viewer' && item.id === 'uploads') ||
              (activePage === 'documents' && item.id === 'uploads');

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavigate(item.id)}
                style={{ justifyContent: 'space-between' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  {item.icon}
                  <span className="nav-label">{item.label}</span>
                </span>
                {item.id === 'analytics' && openTicketsCount > 0 && (
                  <span
                    style={{
                      background: isActive ? '#ffffff' : '#ef4444',
                      color: isActive ? '#047857' : '#ffffff',
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '1px 7px',
                      borderRadius: 999,
                    }}
                  >
                    {openTicketsCount}
                  </span>
                )}
              </button>
            );
          })}

          <div className="sidebar-section-label">Customer Experience</div>

          <button
            type="button"
            className="nav-item"
            onClick={() => handleNavigate('widget')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            <span className="nav-label">Customer Widget</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#064e3b' }}>
            <span
              className={`live-dot ${backendHealthy ? 'pulse' : ''}`}
              style={{ background: backendHealthy === false ? '#ef4444' : '#10b981' }}
            />
            <span>{backendHealthy === false ? 'API Offline' : 'Workspace Connected'}</span>
          </div>
          <div style={{ marginTop: 4, color: '#475569', fontSize: 12 }}>
            {documents.length} PDF{documents.length === 1 ? '' : 's'} indexed
          </div>

          <button
            type="button"
            onClick={handleExitWorkspace}
            style={{
              marginTop: 12,
              width: '100%',
              padding: '8px 10px',
              borderRadius: 9,
              border: '1px solid #fecaca',
              background: '#fef2f2',
              color: '#991b1b',
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Lock / Exit Workspace
          </button>
        </div>
      </aside>
    </>
  );
}