export const QUERY_TREND_7D = [
  { date: 'Nov 16', queries: 20 },
  { date: 'Nov 17', queries: 28 },
  { date: 'Nov 18', queries: 41 },
  { date: 'Nov 19', queries: 38 },
  { date: 'Nov 20', queries: 52 },
  { date: 'Nov 21', queries: 51 },
  { date: 'Nov 22', queries: 67 },
];

export const QUERY_TREND_30D = [
  { date: 'Wk 1', queries: 64 },
  { date: 'Wk 2', queries: 82 },
  { date: 'Wk 3', queries: 78 },
  { date: 'Wk 4', queries: 100 },
];

export const INITIAL_RECENT_QUERIES = [
  { id: 'q-1', question: 'What is the warranty period?', timeAgo: '2 min ago' },
  { id: 'q-2', question: 'Does it cover manufacturing defects?', timeAgo: '12 min ago' },
  { id: 'q-3', question: 'What is the return policy?', timeAgo: '27 min ago' },
  { id: 'q-4', question: 'Is water damage covered?', timeAgo: '1 hr ago' },
];

export const ANALYTICS_DATA = {
  usage: {
    kpis: [
      { label: 'Total Queries', value: '324', delta: '+18% from last 7 days', tone: 'teal' },
      { label: 'Answer Relevance', value: '92.6%', delta: '+3.4%', tone: 'green' },
      { label: 'Citation Accuracy', value: '89.8%', delta: '+2.1%', tone: 'purple' },
      { label: 'Faithfulness', value: '86.4%', delta: '+2.7%', tone: 'amber' },
    ],
    categories: [
      { name: 'Warranty', value: 36, color: '#10b981' },
      { name: 'Returns & Refunds', value: 24, color: '#06b6d4' },
      { name: 'Product Support', value: 16, color: '#0284c7' },
      { name: 'Usage & Setup', value: 14, color: '#6366f1' },
      { name: 'Others', value: 10, color: '#f59e0b' },
    ],
    qualityTrend: [
      { date: 'Nov 16', relevance: 86, faithfulness: 82 },
      { date: 'Nov 17', relevance: 87, faithfulness: 84 },
      { date: 'Nov 18', relevance: 89, faithfulness: 85 },
      { date: 'Nov 19', relevance: 89, faithfulness: 86 },
      { date: 'Nov 20', relevance: 90, faithfulness: 87 },
      { date: 'Nov 21', relevance: 92, faithfulness: 89 },
      { date: 'Nov 22', relevance: 94, faithfulness: 91 },
    ],
  },
  retrieval: {
    kpis: [
      { label: 'Hybrid Recall@5', value: '94.2%', delta: '+4.1%', tone: 'teal' },
      { label: 'Avg Latency', value: '1.18s', delta: '-14% faster', tone: 'green' },
      { label: 'BM25 + Dense Hit', value: '91.0%', delta: '+2.8%', tone: 'purple' },
      { label: 'Empty Retrievals', value: '1.8%', delta: '-0.9%', tone: 'amber' },
    ],
  },
  evaluation: {
    kpis: [
      { label: 'Groundedness', value: '93.1%', delta: '+2.4%', tone: 'teal' },
      { label: 'Context Precision', value: '90.5%', delta: '+3.0%', tone: 'green' },
      { label: 'Hallucination Rate', value: '2.1%', delta: '-1.3%', tone: 'purple' },
      { label: 'Positive Feedback', value: '95.4%', delta: '+1.9%', tone: 'amber' },
    ],
  },
};

export const FALLBACK_VIEWER_CONTENT = {
  filename: 'Portronics Policy.pdf',
  totalPages: 24,
  page: 3,
  heading: 'Warranty Policy',
  sections: [
    {
      title: '1. Warranty Period',
      highlighted:
        'All Portronics products are covered by a 12-month (1 year) warranty from the date of purchase against manufacturing defects.',
    },
    {
      title: '2. What is Not Covered',
      bullets: [
        'Physical damage due to misuse.',
        'Water or liquid damage.',
        'Normal wear and tear.',
        'Repair by unauthorized service providers.',
      ],
    },
  ],
};