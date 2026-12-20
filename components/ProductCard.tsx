"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Check, Plus, ShoppingCart, Star } from "lucide-react";
import { useCart } from "@/lib/cart";
import { isAuthenticated, restoreSession } from "@/lib/auth";
import type { Product } from "@/lib/data";

const money = (v: number) =>
  v.toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, lastAddedId, error } = useCart();
  const justAdded = lastAddedId === product.id;
  const cartError = error && error.id === product.id ? error.message : null;
  const router = useRouter();
  const pathname = usePathname();

  const price = product.discountPrice ?? product.price;

  /** Guests are never allowed to add items — they are sent to sign in first. */
  const addToCart = async () => {
    // Cold start: localStorage may still be empty while the session cookie is
    // valid, so give the cookie a chance to restore the session first.
    if (!isAuthenticated()) await restoreSession();

    if (!isAuthenticated()) {
      router.push(`/login?next=${encodeURIComponent(pathname)}&reason=cart`);
      return;
    }
    addItem({
      id: product.id,
      name: product.name,
      store: product.store,
      unit: product.unit,
      price,
      image: product.image,
    });
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ink-950/10 bg-white shadow-[0_2px_14px_-8px_rgba(10,14,11,0.3)] transition duration-300 hover:-translate-y-1.5 hover:border-brand-500/40 hover:shadow-[0_24px_40px_-24px_rgba(10,14,11,0.45)]">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-950/5">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {product.discount ? (
          <span className="absolute top-3 left-3 rounded-full bg-brand-500 px-2.5 py-1 text-xs font-bold text-ink-950">
            -{product.discount}%
          </span>
        ) : null}

        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
            product.inStock
              ? "bg-white/90 text-brand-700"
              : "bg-ink-950/85 text-white"
          }`}
        >
          {product.inStock ? "In stock" : "Out of stock"}
        </span>

        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink-950/45">
            <span className="rounded-full border border-white/40 px-4 py-1.5 text-xs font-bold tracking-widest text-white uppercase">
              Currently unavailable
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold tracking-wider uppercase">
          <span className="truncate text-brand-600">{product.store}</span>
          <span className="shrink-0 text-ink-600">{product.category}</span>
        </div>

        <h3 className="mt-2 font-display text-base leading-snug text-ink-950 uppercase">
          {product.name}
        </h3>

        <div className="mt-2 flex items-center gap-2 text-xs text-ink-600">
          <span className="flex gap-0.5 text-brand-500">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < Math.round(product.rating) ? "fill-current" : "opacity-30"
                }`}
              />
            ))}
          </span>
          <span className="font-semibold text-ink-900">
            {product.rating.toFixed(1)}
          </span>
          <span>({product.reviews})</span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-2 border-t border-ink-950/10 pt-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg text-ink-950">
                {money(price)}
              </span>
              {product.discountPrice && (
                <span className="text-sm text-ink-600 line-through">
                  {money(product.price)}
                </span>
              )}
            </div>
            <span className="text-xs text-ink-600">per {product.unit}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={addToCart}
          className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition ${
            !product.inStock
              ? "cursor-not-allowed bg-ink-950/10 text-ink-600"
              : justAdded
                ? "bg-ink-950 text-brand-400"
                : "bg-brand-500 text-ink-950 hover:bg-brand-400"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" /> Added
            </>
          ) : product.inStock ? (
            <>
              <Plus className="h-4 w-4" /> Add to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" /> Notify Me
            </>
          )}
        </button>

        {cartError && (
          <p
            role="alert"
            className="mt-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-700"
          >
            {cartError}
          </p>
        )}
      </div>
    </article>
  );
}
