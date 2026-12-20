"use client";

import { useSyncExternalStore } from "react";

/**
 * Lightweight client-side session store.
 *
 * Nothing writes to it yet — the sign-in / sign-up forms are UI-only until the
 * authentication API is connected. When it lands, call `setSession()` on a
 * successful response and `clearSession()` on logout; every consumer below
 * (navbar, cart guard, …) reacts automatically.
 */
export type Session = {
  name: string;
  email: string;
  photo?: string;
  role: "user" | "manager";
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
      typeof (parsed as Session).email === "string"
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
        parsed && typeof parsed === "object"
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
