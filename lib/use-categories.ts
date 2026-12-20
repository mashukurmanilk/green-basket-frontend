"use client";

import { useEffect, useState } from "react";
import { categories as staticCategories, fetchCategories, type Category } from "./data";

/**
 * Category list for the shop filters and navigation, loaded from the
 * backend (seeded categories + live product counts) with the bundled static
 * list as the initial value and offline fallback — so server and client
 * render the same thing on hydration either way.
 */
export function useCategories() {
  const [list, setList] = useState<Category[]>(staticCategories);
  const [source, setSource] = useState<"api" | "fallback">("fallback");

  useEffect(() => {
    let alive = true;

    fetchCategories().then((result) => {
      if (!alive) return;
      setList(result.categories);
      setSource(result.source);
    });

    return () => {
      alive = false;
    };
  }, []);

  return { categories: list, source };
}
