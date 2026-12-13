const rawBaseUrl = (import.meta.env.VITE_API_URL || '').trim();

// Normalize optional VITE_API_URL (e.g., https://buidai.onrender.com) while preserving
// relative /api paths in local dev so Vite's localhost proxy remains intact.
export const API_BASE_URL = rawBaseUrl
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '');

export function apiUrl(path) {
  if (!path) return API_BASE_URL || '';
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

export function apiFetch(path, options = {}) {
  return fetch(apiUrl(path), options);
}
