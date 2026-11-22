
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 120000,
});

// Fetch all uploaded documents
export async function fetchDocuments() {
  const { data } = await api.get('/documents');

  // Backend returns: { total_documents, documents: [...] }
  return Array.isArray(data) ? data : data?.documents || [];
}

// Fetch metadata for one document
export async function fetchDocument(documentId) {
  const { data } = await api.get(
    `/documents/${encodeURIComponent(documentId)}`
  );

  return data;
}

// Upload a PDF
export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post('/documents/upload', formData);

  return data;
}

// Ask a question using selected document IDs
export async function askQuestion(question, documentIds = []) {
  const payload = { question };

  // An empty array is intentionally omitted.
  // The backend then uses its default Portronics policy.
  if (documentIds.length > 0) {
    payload.document_ids = documentIds;
  }

  const { data } = await api.post('/chat', payload);

  return data;
}

// Convert API errors into readable messages
export function errorMessage(error) {
  const detail = error?.response?.data?.detail;

  if (typeof detail === 'string') {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg || 'Invalid input')
      .join(', ');
  }

  return error?.message || 'Something went wrong. Please try again.';
}

export default api;
