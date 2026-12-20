"use client";

import { useSyncExternalStore } from "react";

/**
 * Renders the current year. The value comes from an external store so the
 * read never happens during prerendering (`new Date()` is unstable there);
 * the server renders the build year and the client corrects it after
 * hydration if needed.
 */
let cachedYear: number | null = null;
const getYear = () => (cachedYear ??= new Date().getFullYear());
const subscribe = () => () => {};
const getBuildYear = () => 2026;

export default function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, getYear, getBuildYear);
  return <>{year}</>;
}
