import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { fetchDocuments, uploadDocument, errorMessage } from '../api';
import { normalizeDocuments } from '../utils/normalizers';
import { INITIAL_RECENT_QUERIES } from '../utils/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [activePage, setActivePage] = useState('landing');
  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState(null);
  const [backendHealthy, setBackendHealthy] = useState(null);

  const [recentQueries, setRecentQueries] = useState(INITIAL_RECENT_QUERIES);
  const [totalQueriesCount, setTotalQueriesCount] = useState(324);

  const [viewerTarget, setViewerTarget] = useState(null);
  const [pendingChatPrompt, setPendingChatPrompt] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  }, []);

  const checkBackendHealth = useCallback(async () => {
    try {
      await api.get('/health');
      setBackendHealthy(true);
    } catch {
      setBackendHealthy(false);
    }
  }, []);

  const refreshDocuments = useCallback(
    async (silent = false) => {
      setDocsLoading(true);
      setDocsError(null);
      try {
        const raw = await fetchDocuments();
        const normalized = normalizeDocuments(raw);
        setDocuments(normalized);
        setBackendHealthy(true);
        return normalized;
      } catch (err) {
        const msg = errorMessage(err);
        setDocsError(msg);
        if (!silent) showToast(`Could not load documents: ${msg}`, 'error');
        return [];
      } finally {
        setDocsLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    refreshDocuments(true);
    checkBackendHealth();
  }, [refreshDocuments, checkBackendHealth]);

  const handleUploadDocument = useCallback(
    async (file) => {
      try {
        const result = await uploadDocument(file);
        showToast(`Uploaded "${file.name}" successfully.`);
        const updatedList = await refreshDocuments(true);

        const uploadedId =
          result?.document_id ||
          result?.id ||
          result?.document?.document_id ||
          updatedList.find((d) => d.name === file.name)?.id ||
          null;

        return { result, uploadedId };
      } catch (err) {
        const msg = errorMessage(err);
        showToast(msg, 'error');
        throw err;
      }
    },
    [refreshDocuments, showToast]
  );

  const recordQuery = useCallback((question) => {
    setTotalQueriesCount((c) => c + 1);
    setRecentQueries((prev) => [
      { id: `q-${Date.now()}`, question, timeAgo: 'Just now' },
      ...prev.slice(0, 7),
    ]);
  }, []);

  const openSourceViewer = useCallback((target) => {
    setViewerTarget(target);
    setActivePage('viewer');
  }, []);

  const openChatWithPrompt = useCallback((question) => {
    setPendingChatPrompt(question);
    setActivePage('chat');
  }, []);

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        documents,
        docsLoading,
        docsError,
        backendHealthy,
        checkBackendHealth,
        refreshDocuments,
        handleUploadDocument,
        recentQueries,
        totalQueriesCount,
        recordQuery,
        viewerTarget,
        openSourceViewer,
        pendingChatPrompt,
        setPendingChatPrompt,
        openChatWithPrompt,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className={`toast ${toast.type}`} role="status">
          <span>{toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}