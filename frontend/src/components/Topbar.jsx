import React from 'react';
import { useApp } from '../context/AppContext';
import Logo from './logo';

export default function Topbar({ onToggleSidebar }) {
  const { documents, activeCompanyName, setActivePage, showToast } = useApp();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="hamburger-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
          title="Open Menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          onClick={() => setActivePage('dashboard')}
        >
          <Logo size={32} />
          <span style={{ fontWeight: 800, fontSize: 17, color: '#064e3b', letterSpacing: '-0.02em' }}>
            SupportIQ
          </span>
          {activeCompanyName && (
            <span className="topbar-workspace-pill">{activeCompanyName}</span>
          )}
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="btn btn-outline"
          style={{ padding: '7px 13px', fontSize: 13 }}
          onClick={() => setActivePage('widget')}
        >
          Test Widget
        </button>

        <button
          type="button"
          className="topbar-icon-btn"
          title="Knowledge Base Status"
          onClick={() =>
            showToast(`${documents.length} document(s) currently indexed in your workspace.`)
          }
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </button>

        <div className="topbar-user">
          <span className="avatar-circle">SR</span>
          <span>Sudhansu Raj</span>
        </div>
      </div>
    </header>
  );
}