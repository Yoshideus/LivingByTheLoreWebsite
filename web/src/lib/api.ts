/** Base URL for the HTTP API (Lambda). Empty uses same-origin `/api/*` (Vite proxy in dev). */
export function apiUrl(path: string): string {
  const raw = import.meta.env.VITE_API_BASE ?? "";
  const base = raw.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  if (!base) return `/api${p}`;
  return `${base}${p}`;
}
