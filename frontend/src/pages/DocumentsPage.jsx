import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import UploadDropzone from '../components/UploadDropzone';
import DocumentTable from '../components/DocumentTable';

export default function DocumentsPage() {
  const fileInputRef = useRef(null);
  const { refreshDocuments, docsLoading, docsError, setActivePage } = useApp();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Uploads & Library</h1>
          <p className="page-subtitle">
            Upload policy PDFs, track indexed files, and inspect document metadata.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={docsLoading}
            onClick={() => refreshDocuments(false)}
          >
            {docsLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setActivePage('chat')}
          >
            Go to Chat →
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            + Upload PDF
          </button>
        </div>
      </div>

      {docsError && (
        <div
          className="card"
          style={{
            marginBottom: 16,
            background: '#fef2f2',
            borderColor: '#fecaca',
            color: '#991b1b',
            fontSize: 13.5,
          }}
        >
          Backend connection error: {docsError}
        </div>
      )}

      <UploadDropzone externalInputRef={fileInputRef} />
      <DocumentTable />
    </div>
  );
}