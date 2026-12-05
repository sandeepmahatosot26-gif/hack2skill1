const API_BASE = '/api';
const DEFAULT_TIMEOUT_MS = 25000;

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw new Error('Network error. Unable to reach the server.');
  } finally {
    clearTimeout(timer);
  }
}

async function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const maxAttempts = method === 'GET' ? 2 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}${path}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
        ...options,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (attempt < maxAttempts && res.status >= 502) {
          continue;
        }
        const error = new Error(data.message || `Request failed (${res.status})`);
        error.code = data.error;
        error.status = res.status;
        throw error;
      }
      return data;
    } catch (err) {
      if (attempt < maxAttempts && !err.status) {
        continue;
      }
      throw err;
    }
  }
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
