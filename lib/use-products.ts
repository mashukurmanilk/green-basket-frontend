"use client";

import { useEffect, useState } from "react";
import { fetchProducts, type Product } from "./data";

/**
 * Loads products from the backend (or sample data as a fallback) and
 * exposes a loading state so sections can render skeleton loaders.
 */
export function useProducts(limit = 12) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    fetchProducts(limit).then((result) => {
      if (!alive) return;
      setProducts(result.products);
      setLoading(false);
    });

    return () => {
      alive = false;
    };
  }, [limit]);

  return { products, loading };
}
