import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export default function UploadDropzone({ externalInputRef }) {
  const internalRef = useRef(null);
  const inputRef = externalInputRef || internalRef;

  const { handleUploadDocument, showToast } = useApp();
  const [dragging, setDragging] = useState(false);
  const [uploadingName, setUploadingName] = useState(null);

  const processFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    for (const file of files) {
      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        showToast(`"${file.name}" is not a PDF file.`, 'error');
        continue;
      }
      if (file.size > MAX_SIZE_BYTES) {
        showToast(`"${file.name}" exceeds the 50 MB limit.`, 'error');
        continue;
      }

      setUploadingName(file.name);
      try {
        await handleUploadDocument(file);
      } catch {
        // Error toast already shown by AppContext
      }
    }

    setUploadingName(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (!uploadingName) {
      processFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      className={`dropzone ${dragging ? 'dragging' : ''}`}
      onClick={() => !uploadingName && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => processFiles(e.target.files)}
      />

      <div className="dropzone-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>

      {uploadingName ? (
        <>
          <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--emerald-700)' }}>
            Uploading & indexing “{uploadingName}”...
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            Please wait while the document is processed by the backend.
          </div>
        </>
      ) : (
        <>
          <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>
            Drag & drop PDF files here, or click to browse
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            Supports PDF files (max 50 MB per file)
          </div>
        </>
      )}
    </div>
  );
}