"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { clearSession, isAuthenticated, useSession } from "./auth";

export type CartItem = {
  id: string;
  name: string;
  store: string;
  unit: string;
  price: number;
  image: string;
  qty: number;
};

/** A rejected server-side cart mutation, surfaced under the product card. */
export type CartError = { id: string; message: string };

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  lastAddedId: string | null;
  error: CartError | null;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
  clearError: () => void;
};

const STORAGE_KEY = "greencart:cart:v1";

/** Stable empty snapshot shared by the server and the first client render. */
const EMPTY: CartItem[] = [];

let snapshot: CartItem[] = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

const getSnapshot = () => snapshot;
const getServerSnapshot = () => EMPTY;

function notify() {
  listeners.forEach((listener) => listener());
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    /* storage unavailable */
  }
}

function commit(next: CartItem[]) {
  snapshot = next;
  persist();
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
    if (Array.isArray(parsed) && parsed.length > 0) {
      snapshot = parsed as CartItem[];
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

// Keep the cart in sync across browser tabs.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    try {
      const parsed: unknown = event.newValue ? JSON.parse(event.newValue) : [];
      snapshot = Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY;
      notify();
    } catch {
      /* ignore corrupted storage */
    }
  });
}

/* ------------------------------------------------------------------ */
/* Server sync — the database is the source of truth once signed in    */
/* ------------------------------------------------------------------ */

type FetchResult = {
  ok: boolean;
  status: number;
  data: Record<string, unknown> | null;
};

/** Call one of the Next-side cart proxies; network failures normalise to 0. */
async function request(path: string, init?: RequestInit): Promise<FetchResult> {
  try {
    const res = await fetch(path, {
      ...init,
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/** Map the backend's populated cart payload onto the local cart shape. */
function mapServerCart(cart: unknown): CartItem[] {
  const record = cart && typeof cart === "object" ? (cart as Record<string, unknown>) : null;
  const rawItems = Array.isArray(record?.items) ? record.items : [];
  const items: CartItem[] = [];

  for (const raw of rawItems) {
    const entry = raw as Record<string, unknown>;
    const product = entry?.product as Record<string, unknown> | undefined;
    if (!product) continue;

    const id = typeof entry.productId === "string" ? entry.productId : "";
    if (!id) continue;

    const store = product.store as Record<string, unknown> | null | undefined;
    items.push({
      id,
      name: typeof product.name === "string" ? product.name : "Item",
      store: typeof store?.name === "string" ? store.name : "",
      unit: typeof product.unit === "string" ? product.unit : "1 unit",
      price: Number(entry.unitPrice ?? product.price ?? 0),
      image: typeof product.imageUrl === "string" ? product.imageUrl : "",
      qty: Number(entry.qty ?? 1),
    });
  }

  return items;
}

/**
 * Pull the account's cart out of the database and make it the local
 * snapshot. A cart that only exists locally (items stored before this
 * feature, or written while the API was down) is pushed up first so nothing
 * the user already added is lost; if the server still has nothing afterwards
 * the local copy is kept rather than wiped.
 */
export async function syncCartFromServer(): Promise<void> {
  const res = await request("/api/cart");

  if (res.status === 401 || res.status === 403) {
    clearSession();
    commit(EMPTY);
    return;
  }
  if (!res.ok) return; // backend unreachable — keep whatever we have locally

  let serverItems = mapServerCart(res.data?.cart);

  if (serverItems.length === 0 && snapshot.length > 0) {
    for (const item of snapshot) {
      const added = await request("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({ productId: item.id, qty: item.qty }),
      });
      if (!added.ok) break; // e.g. a sample-product id or the single-store rule
    }

    const again = await request("/api/cart");
    if (again.ok) serverItems = mapServerCart(again.data?.cart);
    if (serverItems.length === 0) return;
  }

  commit(serverItems);
}

/** Serialise mutations so rapid clicks cannot reorder the server cart. */
let queue: Promise<unknown> = Promise.resolve();

function enqueue(task: () => Promise<void>): void {
  queue = queue.then(task, task);
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const session = useSession();
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [error, setError] = useState<CartError | null>(null);

  const sessionKey = session?.id ?? null;
  const prevSessionKey = useRef<string | null | undefined>(undefined);

  // Signing in pulls the account's cart out of the database; signing out
  // hides the local copy (the server keeps it for the next login).
  useEffect(() => {
    const previous = prevSessionKey.current;
    prevSessionKey.current = sessionKey;
    if (sessionKey) {
      if (previous !== sessionKey) void syncCartFromServer();
    } else if (previous) {
      commit(EMPTY);
    }
  }, [sessionKey]);

  const flashAdded = useCallback((id: string) => {
    setLastAddedId(id);
    window.setTimeout(() => setLastAddedId(null), 1600);
  }, []);

  /** Adopt the authoritative cart the server returns after a mutation. */
  const applyServer = useCallback((res: FetchResult): boolean => {
    if (res.status === 401 || res.status === 403) {
      clearSession(); // expired/revoked — the effect above drops the cart
      return false;
    }
    if (!res.ok) return false;
    commit(mapServerCart(res.data?.cart));
    return true;
  }, []);

  const failWith = useCallback((id: string, res: FetchResult) => {
    if (res.status === 401 || res.status === 403) return; // session already dropped
    const message =
      typeof res.data?.message === "string" && res.data.message
        ? res.data.message
        : "Could not reach the server. Is the backend running?";
    setError({ id, message });
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "qty">, qty = 1) => {
      setError(null);

      // Guests keep the local-only cart (the product card blocks them
      // anyway); signed-in writes go straight to the database.
      if (!isAuthenticated()) {
        const existing = snapshot.find((p) => p.id === item.id);
        commit(
          existing
            ? snapshot.map((p) => (p.id === item.id ? { ...p, qty: p.qty + qty } : p))
            : [...snapshot, { ...item, qty }],
        );
        flashAdded(item.id);
        return;
      }

      enqueue(async () => {
        const res = await request("/api/cart/items", {
          method: "POST",
          body: JSON.stringify({ productId: item.id, qty }),
        });
        if (applyServer(res)) flashAdded(item.id);
        else failWith(item.id, res);
      });
    },
    [applyServer, failWith, flashAdded],
  );

  const removeItem = useCallback(
    (id: string) => {
      setError(null);

      if (!isAuthenticated()) {
        commit(snapshot.filter((p) => p.id !== id));
        return;
      }

      enqueue(async () => {
        const res = await request(`/api/cart/items/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        if (!applyServer(res)) failWith(id, res);
      });
    },
    [applyServer, failWith],
  );

  const setQuantity = useCallback(
    (id: string, qty: number) => {
      setError(null);

      if (!isAuthenticated()) {
        commit(
          qty <= 0
            ? snapshot.filter((p) => p.id !== id)
            : snapshot.map((p) => (p.id === id ? { ...p, qty } : p)),
        );
        return;
      }

      enqueue(async () => {
        const res =
          qty <= 0
            ? await request(`/api/cart/items/${encodeURIComponent(id)}`, {
                method: "DELETE",
              })
            : await request(`/api/cart/items/${encodeURIComponent(id)}`, {
                method: "PATCH",
                body: JSON.stringify({ qty }),
              });
        if (!applyServer(res)) failWith(id, res);
      });
    },
    [applyServer, failWith],
  );

  const clearCart = useCallback(() => {
    setError(null);

    if (!isAuthenticated()) {
      commit(EMPTY);
      return;
    }

    enqueue(async () => {
      const res = await request("/api/cart", { method: "DELETE" });
      if (!applyServer(res)) failWith("", res);
    });
  }, [applyServer, failWith]);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    return {
      items,
      count,
      total,
      lastAddedId,
      error,
      addItem,
      removeItem,
      setQuantity,
      clearCart,
      clearError,
    };
  }, [items, lastAddedId, error, addItem, removeItem, setQuantity, clearCart, clearError]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
