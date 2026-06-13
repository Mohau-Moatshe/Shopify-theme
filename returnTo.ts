// Remembers the last collection/category page the user was browsing so the
// product page back button can return them there with a meaningful label.

const KEY = "pawbond:returnTo";

export type ReturnTo = { path: string; label: string };

export function setReturnTo(value: ReturnTo) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function getReturnTo(): ReturnTo | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ReturnTo;
    if (!parsed?.path || !parsed?.label) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Derive a friendly back-label from a pathname + search string. */
export function deriveReturnLabel(pathname: string, search: string): string {
  const params = new URLSearchParams(search);
  const category = params.get("category");
  if (pathname.startsWith("/shop")) {
    return category && category !== "All" ? `Back to ${category}` : "Back to shop";
  }
  if (pathname.startsWith("/categories")) return "Back to categories";
  return "Back";
}
