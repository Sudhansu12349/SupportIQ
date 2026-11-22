function inferCategory(filename = '') {
  const lower = filename.toLowerCase();
  if (lower.includes('warranty')) return 'Warranty';
  if (lower.includes('return') || lower.includes('refund')) return 'Returns';
  if (lower.includes('guide') || lower.includes('onboard') || lower.includes('manual')) {
    return 'Guide';
  }
  if (lower.includes('policy')) return 'Policy';
  return 'Other';
}

export function formatFileSize(bytes) {
  if (bytes == null || Number.isNaN(Number(bytes))) return '—';
  const num = Number(bytes);
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateTime(value) {
  if (!value) return 'Recently uploaded';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function toTimestampMs(value) {
  if (!value) return 0;
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

export function normalizeDocument(raw, index = 0) {
  if (!raw || typeof raw !== 'object') {
    return {
      id: `doc-${index}`,
      name: String(raw || `Document_${index + 1}.pdf`),
      savedFilename: null,
      pages: null,
      fileSize: '—',
      category: 'Policy',
      status: 'Uploaded',
      isReady: true,
      uploadedAt: 'Recently uploaded',
      uploadedAtMs: 0,
      _index: index,
      fileUrl: null,
      raw,
    };
  }

  const name =
    raw.original_filename ||
    raw.filename ||
    raw.file_name ||
    raw.name ||
    raw.title ||
    `Document_${index + 1}.pdf`;

  const id = raw.document_id || raw.id || raw.doc_id || name;

  const rawStatus = (raw.status || 'uploaded').toString().toLowerCase();
  let status = 'Uploaded';
  let isReady = true;

  if (rawStatus === 'processing' || rawStatus === 'pending' || rawStatus === 'indexing') {
    status = 'Processing';
    isReady = false;
  } else if (rawStatus === 'processed' || rawStatus === 'indexed' || rawStatus === 'ready') {
    status = 'Processed';
    isReady = true;
  } else if (rawStatus === 'failed' || rawStatus === 'error') {
    status = 'Failed';
    isReady = false;
  } else {
    status = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
    isReady = true;
  }

  const rawDate = raw.uploaded_at || raw.created_at;

  return {
    id: String(id),
    name,
    savedFilename: raw.saved_filename || null,
    pages: raw.pages ?? raw.page_count ?? raw.num_pages ?? null,
    fileSize: formatFileSize(raw.file_size),
    fileSizeBytes: raw.file_size ?? null,
    category: raw.category || inferCategory(name),
    status,
    isReady,
    uploadedAt: formatDateTime(rawDate),
    uploadedAtMs: toTimestampMs(rawDate),
    _index: index,
    fileUrl: raw.file_url || raw.url || raw.pdf_url || null,
    raw,
  };
}

export function normalizeDocuments(list = []) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item, idx) => normalizeDocument(item, idx))
    .sort((a, b) => {
      if (b.uploadedAtMs !== a.uploadedAtMs) {
        return b.uploadedAtMs - a.uploadedAtMs;
      }
      return b._index - a._index;
    });
}

export function normalizeChatResponse(data) {
  if (!data) {
    return { answer: 'No response received from server.', sources: [] };
  }

  if (typeof data === 'string') {
    return { answer: data, sources: [] };
  }

  const answer =
    data.answer ||
    data.response ||
    data.message ||
    data.output ||
    'No answer text returned.';

  const rawSources =
    data.sources ||
    data.citations ||
    data.references ||
    data.retrieved_chunks ||
    data.context ||
    [];

  const sources = Array.isArray(rawSources)
    ? rawSources.map((src, idx) => {
        if (typeof src === 'string') {
          return {
            id: `src-${idx}`,
            documentId: src,
            filename: src,
            page: 1,
            snippet: '',
          };
        }

        const filename =
          src.original_filename ||
          src.filename ||
          src.document_name ||
          src.source ||
          src.doc_name ||
          src.document_id ||
          `Source ${idx + 1}`;

        return {
          id: src.id || `${filename}-${idx}`,
          documentId: src.document_id || src.doc_id || filename,
          filename,
          page: src.page ?? src.page_number ?? src.page_no ?? 1,
          snippet: src.snippet || src.text || src.content || src.chunk || '',
          score: src.score ?? src.relevance_score ?? null,
        };
      })
    : [];

  return { answer, sources, raw: data };
}