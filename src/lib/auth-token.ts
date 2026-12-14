import { jwtDecode } from "jwt-decode";

/** Role names from a token, whether the claim holds strings or `{ authority }` objects. */
export function getTokenRoles(token: string): string[] {
  try {
    const decoded = jwtDecode(token) as any;
    const raw = decoded?.roles ?? decoded?.authorities ?? [];
    return (Array.isArray(raw) ? raw : [raw])
      .map((role: any) => (typeof role === "string" ? role : role?.authority))
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function isTokenExpired(token: string): boolean {
  try {
    const { exp } = jwtDecode(token);
    return exp !== undefined && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}
