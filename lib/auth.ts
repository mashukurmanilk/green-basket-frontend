"use client";

import { useSyncExternalStore } from "react";

/**
 * Client-side session store.
 *
 * The source of truth is the httpOnly `gb_session` cookie minted by
 * `lib/session.ts` (signed with `jsonwebtoken`); this store is only the
 * reactive mirror that components render from, seeded from localStorage for an
 * instant first paint and reconciled with `/api/auth/me` via
 * `restoreSession()`. `setSession()` runs after a successful sign-in /
 * registration and `logOut()` after sign-out — every consumer below (navbar,
 * cart guard, …) reacts automatically.
 */
export type Role = "user" | "manager" | "admin";

export type Session = {
  id: string;
  name: string;
  email: string;
  photo?: string;
  role: Role;
};

const STORAGE_KEY = "greencart:session:v1";

/** Stable empty snapshot shared by the server and the first client render. */
const EMPTY: Session | null = null;

let snapshot: Session | null = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function commit(next: Session | null) {
  snapshot = next;
  try {
    if (next) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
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
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as Session).email === "string" &&
      typeof (parsed as Session).id === "string"
    ) {
      snapshot = parsed as Session;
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

const getSnapshot = () => snapshot;
const getServerSnapshot = () => EMPTY;

// Keep the session in sync across browser tabs.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    try {
      const parsed: unknown = event.newValue ? JSON.parse(event.newValue) : null;
      snapshot =
        parsed &&
        typeof parsed === "object" &&
        typeof (parsed as Session).email === "string" &&
        typeof (parsed as Session).id === "string"
          ? (parsed as Session)
          : (EMPTY as Session | null);
      notify();
    } catch {
      /* ignore corrupted storage */
    }
  });
}

/** Reactive session for components (navbar avatar, etc.). */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Non-reactive check for event handlers, e.g. the add-to-cart guard. */
export function isAuthenticated(): boolean {
  if (typeof window !== "undefined") hydrate();
  return snapshot !== null;
}

/** Store a session after a successful sign-in / registration. */
export function setSession(session: Session): void {
  commit(session);
}

/** Drop the session on logout. */
export function clearSession(): void {
  commit(null);
}

/**
 * Reconcile the mirror with the httpOnly cookie after a page load: the cookie
 * is what actually authenticates requests, so a missing/expired one clears the
 * local copy and a fresh one overwrites stale profile data.
 */
export async function restoreSession(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json().catch(() => null)) as { user?: Session } | null;
      const user = json?.user;
      if (user && user.email && user.id) {
        if (
          snapshot?.id !== user.id ||
          snapshot.name !== user.name ||
          snapshot.email !== user.email ||
          snapshot.role !== user.role ||
          snapshot.photo !== user.photo
        ) {
          commit(user);
        }
      }
      return;
    }
    if (res.status === 401 && snapshot) commit(null);
  } catch {
    /* offline — keep whatever mirror we already have */
  }
}

/** Ask the server to clear the session cookie, then drop the local copy. */
export async function logOut(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    /* the cookie is httpOnly — the local copy is all we can clear */
  }
  commit(null);
}
