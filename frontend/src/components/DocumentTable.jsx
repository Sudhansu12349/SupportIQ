import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';

function categoryBadgeClass(category) {
  switch (category) {
    case 'Warranty':
      return 'badge badge-blue';
    case 'Returns':
      return 'badge badge-green';
    case 'Guide':
      return 'badge badge-amber';
    case 'Policy':
      return 'badge badge-purple';
    default:
      return 'badge badge-gray';
  }
}

function statusBadgeClass(status) {
  if (status === 'Processing') return 'badge badge-blue';
  if (status === 'Failed') return 'badge badge-gray';
  return 'badge badge-green';
}

export default function DocumentTable() {
  const { documents, docsLoading, openSourceViewer, setActivePage } = useApp();
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  const counts = useMemo(() => {
    const policies = documents.filter(
      (d) => d.category === 'Policy' || d.category === 'Warranty' || d.category === 'Returns'
    ).length;
    const guides = documents.filter((d) => d.category === 'Guide').length;
    const others = documents.length - policies - guides;
    return { all: documents.length, policies, guides, others };
  }, [documents]);

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      if (activeTab === 'policies') {
        const isPolicy = ['Policy', 'Warranty', 'Returns'].includes(doc.category);
        if (!isPolicy) return false;
      } else if (activeTab === 'guides' && doc.category !== 'Guide') {
        return false;
      } else if (
        activeTab === 'others' &&
        ['Policy', 'Warranty', 'Returns', 'Guide'].includes(doc.category)
      ) {
        return false;
      }

      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q)
      );
    });
  }, [documents, activeTab, search]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allVisibleSelected =
    filteredDocs.length > 0 && filteredDocs.every((d) => selectedIds.includes(d.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredDocs.map((d) => d.id));
    }
  };

  return (
    <div className="card">
      <div className="table-toolbar">
        <div className="tabs-row">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Documents ({counts.all})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'policies' ? 'active' : ''}`}
            onClick={() => setActiveTab('policies')}
          >
            Policies ({counts.policies})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'guides' ? 'active' : ''}`}
            onClick={() => setActiveTab('guides')}
          >
            Guides ({counts.guides})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'others' ? 'active' : ''}`}
            onClick={() => setActiveTab('others')}
          >
            Others ({counts.others})
          </button>
        </div>

        <div className="search-box">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#84959c" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 36 }}>
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  aria-label="Select all documents"
                />
              </th>
              <th>Name</th>
              <th>Size / Pages</th>
              <th>Category</th>
              <th>Status</th>
              <th>Uploaded On</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {docsLoading && documents.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>
                  Loading documents from backend...
                </td>
              </tr>
            ) : filteredDocs.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>
                  {documents.length === 0
                    ? 'No documents uploaded yet. Drag a PDF above to get started.'
                    : 'No documents match your current filter.'}
                </td>
              </tr>
            ) : (
              filteredDocs.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(doc.id)}
                      onChange={() => toggleSelect(doc.id)}
                      aria-label={`Select ${doc.name}`}
                    />
                  </td>

                  <td>
                    <div className="doc-name-cell">
                      <span className="pdf-icon-badge">PDF</span>
                      <span title={doc.name}>{doc.name}</span>
                    </div>
                  </td>

                  <td style={{ color: 'var(--text-secondary)' }}>
                    {doc.pages ? `${doc.pages} pages` : doc.fileSize}
                  </td>

                  <td>
                    <span className={categoryBadgeClass(doc.category)}>{doc.category}</span>
                  </td>

                  <td>
                    <span className={statusBadgeClass(doc.status)}>
                      {doc.isReady ? '✓ ' : '• '}
                      {doc.status}
                    </span>
                  </td>

                  <td style={{ color: 'var(--text-secondary)' }}>{doc.uploadedAt}</td>

                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Inspect Document Details"
                        onClick={() =>
                          openSourceViewer({
                            documentId: doc.id,
                            filename: doc.name,
                            page: 1,
                            snippet: '',
                          })
                        }
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Ask Questions in Chat"
                        onClick={() => setActivePage('chat')}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}