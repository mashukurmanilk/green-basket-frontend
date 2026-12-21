"use client";

import { useSyncExternalStore } from "react";
import type { Role } from "@/lib/rbac";

export type { Role };

/**
 * Client-side session store.
 *
 * The source of truth is the httpOnly `gb_session` cookie minted by
 * `lib/session.ts` (signed with `jsonwebtoken`); this store is only the
 * reactive mirror that components render from, seeded from localStorage for an
 * instant first paint and reconciled with `/api/auth/me` via
 * `restoreSession()`.
 *
 * `status` starts as `"loading"` so private route guards wait for hydration
 * and `/api/auth/me` before redirecting to `/login` (AUTH-7).
 */
export type Session = {
  id: string;
  name: string;
  email: string;
  photo?: string;
  role: Role;
};

export type SessionStatus = "loading" | "authenticated" | "unauthenticated";

export type SessionState = {
  session: Session | null;
  status: SessionStatus;
};

const STORAGE_KEY = "greencart:session:v1";

/** Stable empty snapshots shared by the server and the first client render. */
const EMPTY_SESSION: Session | null = null;
const INITIAL_STATE: SessionState = { session: EMPTY_SESSION, status: "loading" };

let stateSnapshot: SessionState = INITIAL_STATE;
let hydrated = false;
let inflightRestore: Promise<Session | null> | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function isValidRole(value: unknown): value is Role {
  return value === "user" || value === "manager" || value === "admin";
}

function parseSession(raw: unknown): Session | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Record<string, unknown>;
  if (
    typeof candidate.id !== "string" ||
    typeof candidate.name !== "string" ||
    typeof candidate.email !== "string" ||
    !isValidRole(candidate.role)
  ) {
    return null;
  }
  const photo =
    typeof candidate.photo === "string" && candidate.photo
      ? candidate.photo
      : undefined;
  return photo
    ? {
        id: candidate.id,
        name: candidate.name,
        email: candidate.email,
        role: candidate.role,
        photo,
      }
    : {
        id: candidate.id,
        name: candidate.name,
        email: candidate.email,
        role: candidate.role,
      };
}

function commit(next: Session | null, status: SessionStatus) {
  const prev = stateSnapshot;
  const sameSession =
    prev.session?.id === next?.id &&
    prev.session?.name === next?.name &&
    prev.session?.email === next?.email &&
    prev.session?.role === next?.role &&
    prev.session?.photo === next?.photo;

  if (sameSession && prev.status === status) return;

  stateSnapshot = { session: next, status };
  try {
    if (next) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else if (status === "unauthenticated") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    /* storage unavailable */
  }
  notify();
}

/** Read localStorage once, after hydration, from the store subscription. */
function hydrate() {
  if (hydrated) return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = parseSession(JSON.parse(raw));
    if (parsed) {
      stateSnapshot = { session: parsed, status: "authenticated" };
      notify();
    }
  } catch {
    /* ignore corrupted storage */
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") hydrate();
  return () => {
    listeners.delete(listener);
  };
}

const getSessionSnapshot = () => stateSnapshot.session;
const getServerSessionSnapshot = () => EMPTY_SESSION;

const getStateSnapshot = () => stateSnapshot;
const getServerStateSnapshot = () => INITIAL_STATE;

// Keep the session in sync across browser tabs.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    try {
      const parsed = event.newValue ? parseSession(JSON.parse(event.newValue)) : null;
      stateSnapshot = parsed
        ? { session: parsed, status: "authenticated" }
        : { session: null, status: "unauthenticated" };
      notify();
    } catch {
      /* ignore corrupted storage */
    }
  });
}

/** Reactive session for components (navbar avatar, etc.). */
export function useSession(): Session | null {
  return useSyncExternalStore(
    subscribe,
    getSessionSnapshot,
    getServerSessionSnapshot,
  );
}

/** Reactive session + loading status for private routes and role guards. */
export function useSessionState(): SessionState {
  return useSyncExternalStore(subscribe, getStateSnapshot, getServerStateSnapshot);
}

/** Non-reactive check for event handlers, e.g. the add-to-cart guard. */
export function isAuthenticated(): boolean {
  if (typeof window !== "undefined") hydrate();
  return stateSnapshot.session !== null;
}

/** Store a session after a successful sign-in / registration / profile edit. */
export function setSession(session: Session): void {
  commit(session, "authenticated");
}

/** Drop the session on logout or 401/403. */
export function clearSession(): void {
  commit(null, "unauthenticated");
}

/**
 * Reconcile the mirror with the httpOnly cookie after a page load: the cookie
 * is what actually authenticates requests, so a missing/expired one clears the
 * local copy and a fresh one overwrites stale profile data.
 */
export async function restoreSession(): Promise<Session | null> {
  if (typeof window === "undefined") return null;
  hydrate();
  if (inflightRestore) return inflightRestore;

  inflightRestore = (async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json().catch(() => null)) as { user?: unknown } | null;
        const user = parseSession(json?.user);
        if (user) {
          commit(user, "authenticated");
          return user;
        }
        commit(null, "unauthenticated");
        return null;
      }
      if (res.status === 401 || res.status === 403) {
        commit(null, "unauthenticated");
        return null;
      }
      // 5xx / backend unreachable: preserve a known local mirror if present.
      const fallback = stateSnapshot.session;
      commit(fallback, fallback ? "authenticated" : "unauthenticated");
      return fallback;
    } catch {
      const fallback = stateSnapshot.session;
      commit(fallback, fallback ? "authenticated" : "unauthenticated");
      return fallback;
    } finally {
      inflightRestore = null;
    }
  })();

  return inflightRestore;
}

/** Ask the server to clear the session cookie, then drop the local copy. */
export async function logOut(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    /* the cookie is httpOnly — the local copy is all we can clear */
  }
  commit(null, "unauthenticated");
}
