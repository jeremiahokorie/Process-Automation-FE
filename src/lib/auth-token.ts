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

/** Whose token this is: the login response has no user id. */
export function getTokenEmail(token: string): string {
  try {
    return (jwtDecode(token) as any).email?.toLowerCase() ?? "";
  } catch {
    return "";
  }
}

/** The permissions held at sign-in; `GET /auth/me` has the current ones. */
export function getTokenPermissions(token: string): string[] {
  try {
    return (jwtDecode(token) as any).permissions ?? [];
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
