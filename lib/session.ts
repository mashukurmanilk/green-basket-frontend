/**
 * Server-side session handling backed by `jsonwebtoken`.
 *
 * The browser never sees the token: after a successful sign-in against the
 * GreenBasket API we mint our own short-lived JWT — carrying the API's own
 * token as a claim — and keep it in an httpOnly cookie (`gb_session`). Route
 * handlers under `app/api/auth/*` read it back with `verifySession()`, and
 * everything that talks to the API on the user's behalf (`/api/auth/me`,
 * `/api/cart/*`) forwards the embedded API token as a `Bearer` header, so
 * every session is ultimately verified by the backend against the database.
 * A tampered or expired token simply verifies to `null`, so callers can
 * treat "no session" and "bad session" the same way.
 *
 * This module imports `next/headers`, so it may only be used from server
 * components, server actions and route handlers.
 */

import jwt from "jsonwebtoken";
import { cookies, headers } from "next/headers";

/** httpOnly cookie that carries the signed session token. */
export const SESSION_COOKIE = "gb_session";

const ISSUER = "greenbasket-web";
const SESSION_TTL = "7d";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // seconds, mirrors SESSION_TTL

/** Claims embedded in the session JWT (a trimmed copy of the API user). */
export type SessionClaims = {
  sub: string;
  name: string;
  email: string;
  photo?: string;
  role: "user" | "manager" | "admin";
  /** The GreenBasket API's own JWT — presented to the backend as Bearer. */
  token: string;
};

function sessionSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "JWT_SECRET is not set — add it to .env so sessions can be signed.",
    );
  }
  return secret;
}

/** Sign a new session token for an authenticated user. */
export function signSession(claims: SessionClaims): string {
  return jwt.sign(
    {
      name: claims.name,
      email: claims.email,
      photo: claims.photo,
      role: claims.role,
      token: claims.token,
    },
    sessionSecret(),
    {
      subject: claims.sub,
      issuer: ISSUER,
      expiresIn: SESSION_TTL,
    },
  );
}

/**
 * Verify a session token. Returns the claims when the signature, expiry,
 * issuer and embedded API token all check out, otherwise `null`.
 */
export function verifySession(token: string): SessionClaims | null {
  try {
    const payload = jwt.verify(token, sessionSecret(), { issuer: ISSUER }) as jwt.JwtPayload;
    const { sub, name, email, photo, role, token: apiToken } = payload;

    if (typeof sub !== "string" || typeof name !== "string" || typeof email !== "string") {
      return null;
    }
    if (role !== "user" && role !== "manager" && role !== "admin") return null;
    if (typeof apiToken !== "string" || apiToken.length === 0) return null;

    return {
      sub,
      name,
      email,
      photo: typeof photo === "string" && photo ? photo : undefined,
      role,
      token: apiToken,
    };
  } catch {
    return null;
  }
}

/** Read the session for the current request, if there is a valid one. */
export async function getSession(): Promise<SessionClaims | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return token ? verifySession(token) : null;
}

/**
 * The API token of the signed-in user, ready to be forwarded as a Bearer
 * header — `null` when there is no valid session.
 */
export async function getSessionToken(): Promise<string | null> {
  const claims = await getSession();
  return claims?.token ?? null;
}

/**
 * `Secure` cookies are dropped by browsers on a plain http origin, so a
 * production build served over `http://localhost` (the usual local setup)
 * must not set the flag — only a real https deployment should.
 */
async function isSecureOrigin(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") return false;
  const host = (await headers()).get("host") ?? "";
  return !/^(localhost|127\.0\.0\.1|\[::1\])(:|$)/i.test(host);
}

/** Persist a freshly signed session as an httpOnly cookie. */
export async function createSession(claims: SessionClaims): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, signSession(claims), {
    httpOnly: true,
    sameSite: "lax",
    secure: await isSecureOrigin(),
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

/** Remove the session cookie (sign-out). */
export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
