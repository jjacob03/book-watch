const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5211";
const TOKEN_STORAGE_KEY = "book-watch:token";

export function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || `Request failed with status ${status}`);
    this.status = status;
    this.body = body;
  }
}

/**
 * Thin typed-ish fetch wrapper: attaches the JWT, base URL, and JSON handling so callers
 * in api/*.js just describe the endpoint. `body` may be a plain object (sent as JSON) or a
 * FormData instance (sent as-is, for file upload endpoints).
 */
export async function apiFetch(path, { method = "GET", body, isFormData = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    setToken(null);
  }

  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const errorBody = contentType.includes("application/json") ? await response.json().catch(() => null) : null;
    throw new ApiError(response.status, errorBody);
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json") ? response.json() : null;
}
