const API_URL = (import.meta.env.VITE_API_URL ?? "")
  .replace(/\/api\/?$/, "")
  .replace(/\/$/, "");

export function getApiAssetUrl(path: string | null | undefined): string {
  if (!path?.trim()) {
    return "";
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${API_URL}/${path.replace(/^\/+/, "")}`;
}
