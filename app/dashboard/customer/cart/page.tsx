"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/dashboard/ui";
import { useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";

export default function CustomerCartPage() {
  const { items, count, total, setQuantity, removeItem, clearCart, error } =
    useCart();

  return (
    <DashboardShell
      role="user"
      title="My Cart"
      subtitle="Review items in your basket, adjust quantities, and proceed to checkout."
    >
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
          <span>{error.message}</span>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          title="Your cart is empty"
          description="Add fresh produce, dairy, and pantry essentials from the shop to start an order."
          actionLabel="Browse shop"
          actionHref="/shop"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
                {count} {count === 1 ? "item" : "items"} in basket
              </p>
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-bold text-ink-600 uppercase hover:text-red-600"
              >
                Clear cart
              </button>
            </div>

            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-ink-950/10 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-ink-600">
                      <ShoppingBag className="h-5 w-5" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  {item.store && (
                    <p className="truncate text-[11px] font-bold tracking-wider text-brand-600 uppercase">
                      {item.store}
                    </p>
                  )}
                  <h2 className="truncate font-display text-base text-ink-950 uppercase">
                    {item.name}
                  </h2>
                  <p className="text-xs text-ink-600">
                    {formatMoney(item.price)} / {item.unit}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 rounded-full border border-ink-950/15 bg-cream p-1">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => setQuantity(item.id, item.qty - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-ink-950 transition hover:bg-white"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-7 text-center text-sm font-bold text-ink-950">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => setQuantity(item.id, item.qty + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-ink-950 transition hover:bg-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="min-w-20 text-right font-display text-base text-ink-950">
                    {formatMoney(item.price * item.qty)}
                  </p>

                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-950/10 text-ink-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside>
            <div className="rounded-2xl border border-ink-950/10 bg-white p-6">
              <h2 className="font-display text-lg text-ink-950 uppercase">
                Order Summary
              </h2>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-600">Items</dt>
                  <dd className="font-bold text-ink-950">{count}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-600">Subtotal</dt>
                  <dd className="font-bold text-ink-950">{formatMoney(total)}</dd>
                </div>
                <div className="flex justify-between border-t border-ink-950/10 pt-3">
                  <dt className="font-display text-sm text-ink-950 uppercase">
                    Estimated Total
                  </dt>
                  <dd className="font-display text-xl text-ink-950">
                    {formatMoney(total)}
                  </dd>
                </div>
              </dl>
              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="mt-3 block text-center text-xs font-bold text-ink-600 uppercase hover:text-brand-700"
              >
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </DashboardShell>
  );
}
