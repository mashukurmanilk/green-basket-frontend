"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type CartItem = {
  id: string;
  name: string;
  store: string;
  unit: string;
  price: number;
  image: string;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  lastAddedId: string | null;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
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

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  const addItem = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    const existing = snapshot.find((p) => p.id === item.id);
    commit(
      existing
        ? snapshot.map((p) =>
            p.id === item.id ? { ...p, qty: p.qty + qty } : p,
          )
        : [...snapshot, { ...item, qty }],
    );
    setLastAddedId(item.id);
    window.setTimeout(() => setLastAddedId(null), 1600);
  }, []);

  const removeItem = useCallback((id: string) => {
    commit(snapshot.filter((p) => p.id !== id));
  }, []);

  const setQuantity = useCallback((id: string, qty: number) => {
    commit(
      qty <= 0
        ? snapshot.filter((p) => p.id !== id)
        : snapshot.map((p) => (p.id === id ? { ...p, qty } : p)),
    );
  }, []);

  const clearCart = useCallback(() => commit(EMPTY), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    return {
      items,
      count,
      total,
      lastAddedId,
      addItem,
      removeItem,
      setQuantity,
      clearCart,
    };
  }, [items, lastAddedId, addItem, removeItem, setQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
