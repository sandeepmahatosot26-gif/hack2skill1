const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `Request failed (${res.status})`);
    error.code = data.error;
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  checkHealth: () => request('/health'),
  fetchProblems: () => request('/runs/problems'),
  fetchRuns: (limit = 20) => request(`/runs?limit=${limit}`),
  createRun: (payload = {}) =>
    request('/runs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getRun: (id) => request(`/runs/${id}`),
  submitAnswer: (id, { answer, requestHint = false }) =>
    request(`/runs/${id}/answer`, {
      method: 'POST',
      body: JSON.stringify({ answer, requestHint }),
    }),
  showSolution: (id) =>
    request(`/runs/${id}/show-solution`, {
      method: 'POST',
    }),
  completeRun: (id) =>
    request(`/runs/${id}/complete`, {
      method: 'POST',
    }),
};
