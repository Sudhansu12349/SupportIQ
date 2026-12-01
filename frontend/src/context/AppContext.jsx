import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, {
  fetchDocuments,
  uploadDocument,
  fetchCompanyAnalytics,
  fetchCompanyTickets,
  updateCompanyTicketStatus,
  getStoredKeys,
  setStoredKey,
  errorMessage,
} from '../api';
import { normalizeDocuments } from '../utils/normalizers';

const AppContext = createContext(null);
const COMPANY_NAME_STORAGE_KEY = 'supportiq_active_company_name';

function detectInitialPage() {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/widget')) return 'widget';
  if (path.startsWith('/super-admin')) return 'super-admin';
  if (path.startsWith('/admin')) return 'dashboard';
  return 'landing';
}

export function AppProvider({ children }) {
  const [activePage, setActivePageState] = useState(detectInitialPage);
  const [authKeys, setAuthKeys] = useState(getStoredKeys);
  const [activeCompanyName, setActiveCompanyNameState] = useState(() => {
    try {
      return localStorage.getItem(COMPANY_NAME_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState(null);
  const [backendHealthy, setBackendHealthy] = useState(null);

  const [companyAnalytics, setCompanyAnalytics] = useState(null);
  const [companyTickets, setCompanyTickets] = useState([]);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [recentQueries, setRecentQueries] = useState([]);
  const [totalQueriesCount, setTotalQueriesCount] = useState(0);

  const [viewerTarget, setViewerTarget] = useState(null);
  const [pendingChatPrompt, setPendingChatPrompt] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  }, []);

  const setActiveCompanyName = useCallback((name) => {
    const trimmed = (name || '').trim();
    setActiveCompanyNameState(trimmed);
    try {
      if (trimmed) {
        localStorage.setItem(COMPANY_NAME_STORAGE_KEY, trimmed);
      } else {
        localStorage.removeItem(COMPANY_NAME_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const setActivePage = useCallback((page) => {
    setActivePageState(page);
    if (page === 'widget') {
      window.history.replaceState({}, '', '/widget' + window.location.search);
    } else if (page === 'super-admin') {
      window.history.replaceState({}, '', '/super-admin');
    } else if (page === 'landing' || page === 'workspace-login') {
      window.history.replaceState({}, '', '/');
    } else if (window.location.pathname === '/widget' || window.location.pathname === '/super-admin') {
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const saveAuthKey = useCallback((type, value) => {
    setStoredKey(type, value);
    setAuthKeys(getStoredKeys());
  }, []);

  const lockWorkspace = useCallback(() => {
    setStoredKey('companyAdmin', '');
    setStoredKey('widget', '');
    setAuthKeys(getStoredKeys());
    setActiveCompanyName('');
    setDocuments([]);
    setCompanyAnalytics(null);
    setCompanyTickets([]);
    setRecentQueries([]);
    setTotalQueriesCount(0);
    setViewerTarget(null);
  }, [setActiveCompanyName]);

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

  const refreshCompanyWorkspace = useCallback(
    async (silent = true, rethrowError = false) => {
      const currentKeys = getStoredKeys();
      const adminKey = currentKeys.companyAdminKey || authKeys.companyAdminKey;

      if (!adminKey) {
        setCompanyAnalytics(null);
        setCompanyTickets([]);
        return;
      }
      try {
        const [analyticsData, ticketsData] = await Promise.all([
          fetchCompanyAnalytics(adminKey),
          fetchCompanyTickets(null, adminKey),
        ]);
        setCompanyAnalytics(analyticsData);
        setCompanyTickets(ticketsData);
        const resolvedName =
          analyticsData?.company_name ||
          analyticsData?.name ||
          analyticsData?.company?.name ||
          '';
        if (resolvedName) {
          setActiveCompanyName(resolvedName);
        }
        if (typeof analyticsData?.total_queries === 'number') {
          setTotalQueriesCount(analyticsData.total_queries);
        }
        if (Array.isArray(analyticsData?.recent_queries)) {
          setRecentQueries(
            analyticsData.recent_queries.map((q) => ({
              id: `q-${q.id}`,
              question: q.question,
              timeAgo: q.timeAgo || 'Recently',
              grounded: q.grounded,
            }))
          );
        }
      } catch (err) {
        if (!silent) showToast(errorMessage(err), 'error');
        if (rethrowError) throw err;
      }
    },
    [authKeys.companyAdminKey, setActiveCompanyName, showToast]
  );

  useEffect(() => {
    checkBackendHealth();
    const isWorkspacePage =
      activePage !== 'widget' &&
      activePage !== 'landing' &&
      activePage !== 'workspace-login' &&
      activePage !== 'super-admin';

    if (isWorkspacePage && authKeys.companyAdminKey) {
      refreshDocuments(true);
      refreshCompanyWorkspace(true);
    }
  }, [
    activePage,
    authKeys.companyAdminKey,
    checkBackendHealth,
    refreshDocuments,
    refreshCompanyWorkspace,
  ]);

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

  const handleUpdateTicketStatus = useCallback(
    async (ticketId, status) => {
      try {
        await updateCompanyTicketStatus(ticketId, status, authKeys.companyAdminKey);
        showToast(`Ticket marked as ${status}.`);
        await refreshCompanyWorkspace(true);
      } catch (err) {
        showToast(errorMessage(err), 'error');
      }
    },
    [authKeys.companyAdminKey, refreshCompanyWorkspace, showToast]
  );

  const recordQuery = useCallback((question) => {
    setTotalQueriesCount((c) => c + 1);
    setRecentQueries((prev) => [
      { id: `q-${Date.now()}`, question, timeAgo: 'Just now' },
      ...prev.slice(0, 7),
    ]);
  }, []);

  const openSourceViewer = useCallback(
    (target) => {
      setViewerTarget(target);
      setActivePage('viewer');
    },
    [setActivePage]
  );

  const openChatWithPrompt = useCallback(
    (question) => {
      setPendingChatPrompt(question);
      setActivePage('chat');
    },
    [setActivePage]
  );

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        authKeys,
        saveAuthKey,
        lockWorkspace,
        activeCompanyName,
        setActiveCompanyName,
        documents,
        docsLoading,
        docsError,
        backendHealthy,
        checkBackendHealth,
        refreshDocuments,
        refreshCompanyWorkspace,
        companyAnalytics,
        companyTickets,
        analyticsError,
        handleUpdateTicketStatus,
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