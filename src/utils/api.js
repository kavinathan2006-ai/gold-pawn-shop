// During local development Vite proxies /api to the backend. This avoids a
// browser-origin mismatch between localhost and 127.0.0.1.
const API_URL = import.meta.env.VITE_API_URL || "/api";
export async function api(path, { token, method = "GET", body } = {}) { const response = await fetch(`${API_URL}${path}`, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); const result = await response.json().catch(() => ({})); if (!response.ok) throw new Error(result.message || "Request failed."); return result; }
