const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
export async function request(path = '', options = {}) {
    const response = await fetch(`${base}/tasks${path}`, options);
    if (!response.ok) { const error = await response.json().catch(() => ({})); throw new Error(error.message || `Request failed (${response.status})`); }
    return response.status === 204 ? null : response.json();
}
export function fileUrl(id, download = false) { return `${base}/tasks/${encodeURIComponent(id)}/file${download ? '?download=1' : ''}`; }
