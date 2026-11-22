import React from 'react';
import { useApp } from '../context/AppContext';

export default function Topbar() {
  const { documents, showToast } = useApp();

  return (
    <header className="topbar">
      <button
        type="button"
        className="topbar-icon-btn"
        title="Notifications"
        onClick={() =>
          showToast(`${documents.length} document(s) currently indexed in your knowledge base.`)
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
    </header>
  );
}