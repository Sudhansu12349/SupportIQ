import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  timeout: 120000,
});

const STORAGE_KEYS = {
  platform: 'supportiq_platform_key',
  companyAdmin: 'supportiq_company_admin_key',
  widget: 'supportiq_widget_key',
};

export function getStoredKeys() {
  return {
    platformKey: localStorage.getItem(STORAGE_KEYS.platform) || '',
    companyAdminKey: localStorage.getItem(STORAGE_KEYS.companyAdmin) || '',
    widgetKey: localStorage.getItem(STORAGE_KEYS.widget) || '',
  };
}

export function setStoredKey(type, value) {
  const storageKey = STORAGE_KEYS[type];
  if (!storageKey) return;
  const trimmed = (value || '').trim();
  if (trimmed) {
    localStorage.setItem(storageKey, trimmed);
  } else {
    localStorage.removeItem(storageKey);
  }
}

function companyHeaders(overrideKey) {
  const key = (overrideKey ?? getStoredKeys().companyAdminKey).trim();
  return key ? { 'X-Company-Admin-Key': key } : {};
}

function platformHeaders(overrideKey) {
  const key = (overrideKey ?? getStoredKeys().platformKey).trim();
  return key ? { 'X-Platform-Key': key } : {};
}

function widgetHeaders(overrideKey) {
  const key = (overrideKey ?? getStoredKeys().widgetKey).trim();
  return key ? { 'X-Widget-Key': key } : {};
}

// --------------------------------------------------
// Documents (Tenant-scoped if Company Admin Key is set, else default workspace)
// --------------------------------------------------

export async function fetchDocuments() {
  const headers = companyHeaders();
  const endpoint = headers['X-Company-Admin-Key'] ? '/company/documents' : '/documents';
  const { data } = await api.get(endpoint, { headers });
  return Array.isArray(data) ? data : data?.documents || [];
}

export async function fetchDocument(documentId) {
  const { data } = await api.get(`/documents/${encodeURIComponent(documentId)}`);
  return data;
}

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append('file', file);

  const headers = companyHeaders();
  const endpoint = headers['X-Company-Admin-Key']
    ? '/company/documents/upload'
    : '/documents/upload';

  const { data } = await api.post(endpoint, formData, { headers });
  return data;
}

export async function askQuestion(question, documentIds = [], sessionId = null) {
  const payload = { question };
  if (documentIds.length > 0) {
    payload.document_ids = documentIds;
  }
  if (sessionId) {
    payload.session_id = sessionId;
  }

  const headers = companyHeaders();
  const endpoint = headers['X-Company-Admin-Key'] ? '/company/chat' : '/chat';

  const { data } = await api.post(endpoint, payload, { headers });
  return data;
}

// --------------------------------------------------
// Company Admin Analytics & Support Tickets
// --------------------------------------------------

export async function fetchCompanyAnalytics(adminKey) {
  const { data } = await api.get('/company/analytics', {
    headers: companyHeaders(adminKey),
  });
  return data;
}

export async function fetchCompanyTickets(status = null, adminKey) {
  const params = status ? { status } : {};
  const { data } = await api.get('/company/tickets', {
    headers: companyHeaders(adminKey),
    params,
  });
  return Array.isArray(data) ? data : data?.tickets || [];
}

export async function updateCompanyTicketStatus(ticketId, status, adminKey) {
  const { data } = await api.patch(
    `/company/tickets/${encodeURIComponent(ticketId)}`,
    { status },
    { headers: companyHeaders(adminKey) }
  );
  return data;
}

// --------------------------------------------------
// Platform Super-Admin Endpoints
// --------------------------------------------------

export async function fetchPlatformAnalytics(platformKey) {
  const { data } = await api.get('/platform/analytics', {
    headers: platformHeaders(platformKey),
  });
  return data;
}

export async function fetchPlatformCompanies(platformKey) {
  const { data } = await api.get('/platform/companies', {
    headers: platformHeaders(platformKey),
  });
  return Array.isArray(data) ? data : data?.companies || [];
}

export async function createPlatformCompany(name, platformKey) {
  const { data } = await api.post(
    '/platform/companies',
    { name },
    { headers: platformHeaders(platformKey) }
  );
  return data;
}

export async function updatePlatformCompanyStatus(companyId, isActive, platformKey) {
  const { data } = await api.patch(
    `/platform/companies/${encodeURIComponent(companyId)}/status`,
    { is_active: isActive },
    { headers: platformHeaders(platformKey) }
  );
  return data;
}

// --------------------------------------------------
// Customer Widget Endpoints
// --------------------------------------------------

export async function sendWidgetMessage(question, sessionId = null, widgetKey) {
  const { data } = await api.post(
    '/widget/chat',
    { question, session_id: sessionId || null },
    { headers: widgetHeaders(widgetKey) }
  );
  return data;
}

export async function escalateWidgetSession(
  { sessionId, customerEmail, issueNote },
  widgetKey
) {
  const { data } = await api.post(
    '/widget/escalate',
    {
      session_id: sessionId || null,
      customer_email: customerEmail || null,
      issue_note: issueNote || null,
    },
    { headers: widgetHeaders(widgetKey) }
  );
  return data;
}

// --------------------------------------------------
// Error Formatter
// --------------------------------------------------

export function errorMessage(error) {
  const detail = error?.response?.data?.detail;

  if (typeof detail === 'string') {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || 'Invalid input').join(', ');
  }

  return error?.message || 'Something went wrong. Please try again.';
}

export default api;