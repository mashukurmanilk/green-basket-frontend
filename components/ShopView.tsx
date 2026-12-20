"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PackageSearch, Search } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { useCategories } from "@/lib/use-categories";
import { useProducts } from "@/lib/use-products";

function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-ink-950/10 bg-white">
      <div className="aspect-[4/3] bg-ink-950/10" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-2/3 rounded bg-ink-950/10" />
        <div className="h-4 w-4/5 rounded bg-ink-950/10" />
        <div className="h-9 rounded-full bg-ink-950/10" />
      </div>
    </div>
  );
}

export default function ShopView() {
  const params = useSearchParams();
  const initialCategory = params.get("category") ?? "All";
  const query = (params.get("q") ?? "").trim().toLowerCase();

  const [active, setActive] = useState(initialCategory);
  const { products, loading } = useProducts(24);
  const { categories } = useCategories();

  const chips = [
    "All",
    ...categories.map((c) => c.name),
    // A category deep-linked from elsewhere stays visible even before the
    // API list arrives (or when it is unavailable).
    ...(active !== "All" && !categories.some((c) => c.name === active)
      ? [active]
      : []),
  ];

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = active === "All" || p.category === active;
      const matchesQuery =
        query.length === 0 ||
        p.name.toLowerCase().includes(query) ||
        p.store.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [products, active, query]);

  return (
    <div className="bg-cream">
      {/* Page header */}
      <section className="bg-ink-950 pt-32 pb-14 sm:pt-36">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <nav className="flex items-center gap-2 text-sm text-white/55">
            <Link href="/" className="hover:text-brand-400">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">Shop</span>
          </nav>
          <h1 className="heading-grunge mt-4 font-display text-4xl text-white uppercase sm:text-5xl">
            Shop <span className="text-brand-400">Groceries</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/60 sm:text-base">
            Every product below comes straight from partner store catalogues —
            filter by category or search for exactly what you need.
          </p>

          {query && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-white">
              <Search className="h-4 w-4 text-brand-400" />
              Results for “{params.get("q")}”
            </p>
          )}
        </div>
      </section>

      {/* Filters */}
      <section className="sticky top-[68px] z-30 border-b border-ink-950/10 bg-cream/95 backdrop-blur">
        <div className="no-scrollbar mx-auto flex max-w-[1400px] gap-2 overflow-x-auto px-4 py-4 sm:px-6 lg:px-10">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setActive(chip)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                active === chip
                  ? "bg-brand-500 text-ink-950"
                  : "border border-ink-950/15 bg-white text-ink-900 hover:border-brand-500"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </section>

      {/* Grid */}
      <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-10">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink-950/20 bg-white px-6 py-20 text-center">
            <PackageSearch className="h-10 w-10 text-brand-600" />
            <p className="font-display text-lg text-ink-950 uppercase">
              No products found
            </p>
            <p className="max-w-md text-sm text-ink-600">
              Nothing matches this filter yet. Try another category or clear
              your search.
            </p>
            <button
              type="button"
              onClick={() => setActive("All")}
              className="mt-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
            >
              Show all products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product, i) => (
              <Reveal key={product.id} delay={(i % 4) * 0.06}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
