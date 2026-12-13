// Browser client for the PHP API on the same origin (/api, see api/).
// Every change is sent as JSON with X-Requested-With, which the API requires
// as its cross-site request forgery check.

export type ApiUser = {
  email: string;
  displayName: string;
  locale: "es" | "en";
  createdAt: number;
};

// Error codes the API answers with, plus the two the client adds itself.
export type ApiErrorCode =
  | "invalid_field"
  | "password_too_short"
  | "bad_credentials"
  | "email_not_verified"
  | "invalid_token"
  | "too_many_attempts"
  | "not_signed_in"
  | "nothing_to_change"
  | "no_pet"
  | "already_adopted"
  | "cooldown"
  | "too_tired"
  | "unavailable"
  | "server_error";

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | {
      ok: false;
      status: number;
      error: ApiErrorCode;
      field?: string;
      retryAfter?: number;
    };

export async function api<T = unknown>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: `/api/${string}`,
  body?: Record<string, unknown>,
): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "X-Requested-With": "fetch",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    return { ok: false, status: 0, error: "unavailable" };
  }
  const json = response.headers.get("content-type")?.includes("json")
    ? await response.json().catch(() => undefined)
    : undefined;
  if (response.ok)
    return { ok: true, status: response.status, data: json as T };
  // Without PHP (the static preview) /api answers with an HTML error page.
  if (!json?.error)
    return { ok: false, status: response.status, error: "unavailable" };
  return {
    ok: false,
    status: response.status,
    error: json.error,
    field: json.field,
    retryAfter: json.retryAfter,
  };
}

// The API sets "pet=1" next to the HttpOnly session cookie. It holds no data;
// it only spares visitors without an account a request on every page.
export const SESSION_HINT = "pet";

export function hasSessionHint(cookie = globalThis.document?.cookie ?? "") {
  return cookie.split(/;\s*/).includes(`${SESSION_HINT}=1`);
}

// Account links carry their one-time token in the fragment (#t=...), which
// never reaches the server or a Referer header. Read it once, then drop it
// from the address bar.
export function takeFragmentToken(): string | undefined {
  const token = new URLSearchParams(location.hash.slice(1)).get("t");
  if (token)
    history.replaceState(null, "", location.pathname + location.search);
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : undefined;
}
