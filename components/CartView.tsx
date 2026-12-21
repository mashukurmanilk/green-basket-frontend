"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { useSession } from "@/lib/auth";

const money = (v: number) =>
  v.toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function CartView() {
  const { items, count, total, removeItem, setQuantity, clearCart, error } =
    useCart();
  const session = useSession();
  const router = useRouter();

  const onCheckout = () => {
    if (!session) {
      router.push(`/login?next=${encodeURIComponent("/checkout")}&reason=cart`);
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="bg-cream">
      {/* Page header — dark band so the transparent navbar stays readable */}
      <section className="bg-ink-950 pt-32 pb-14 sm:pt-36">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <nav className="flex items-center gap-2 text-sm text-white/55">
            <Link href="/" className="hover:text-brand-400">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">Cart</span>
          </nav>
          <h1 className="heading-grunge mt-4 font-display text-4xl text-white uppercase sm:text-5xl">
            My <span className="text-brand-400">Cart</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/60 sm:text-base">
            {session
              ? "Everything below is saved to your account — sign in on any device and it follows you."
              : "Browsing as a guest. Sign in to save these items to your account."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-10">
        {!session && items.length > 0 && (
          <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-brand-500/40 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-3 text-sm leading-relaxed text-ink-900">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span>
                You&apos;re shopping as a guest.{" "}
                <strong className="font-bold">
                  Log in to save this cart
                </strong>{" "}
                — right now these items only live in this browser.
              </span>
            </p>
            <Link
              href={`/login?next=${encodeURIComponent("/cart")}&reason=cart`}
              className="shrink-0 rounded-full bg-brand-500 px-5 py-3 text-center text-sm font-bold text-ink-950 transition hover:bg-brand-400"
            >
              Log in / Register
            </Link>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-8 flex items-start gap-2.5 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm leading-relaxed text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
            <span>{error.message}</span>
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink-950/20 bg-white px-6 py-24 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <ShoppingBag className="h-8 w-8" />
            </span>
            <p className="font-display text-xl text-ink-950 uppercase">
              Your cart is empty
            </p>
            <p className="max-w-md text-sm text-ink-600">
              Fill it up with fresh produce, dairy and pantry staples from
              stores near you.
            </p>
            <Link
              href="/shop"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
            >
              Start shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Line items */}
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold tracking-[0.2em] text-ink-600 uppercase">
                  {count} {count === 1 ? "item" : "items"} in your basket
                </p>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-bold text-ink-600 uppercase transition hover:text-red-600"
                >
                  Clear cart
                </button>
              </div>

              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-ink-950/10 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-ink-950/5 sm:h-20 sm:w-20">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 80px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-ink-600">
                        <ShoppingBag className="h-6 w-6" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    {item.store && (
                      <p className="truncate text-[11px] font-bold tracking-wider text-brand-600 uppercase">
                        {item.store}
                      </p>
                    )}
                    <h2 className="mt-1 truncate font-display text-base text-ink-950 uppercase">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-xs text-ink-600">
                      {money(item.price)} per {item.unit}
                    </p>
                  </div>

                  {/* Quantity stepper */}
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
                      <span className="min-w-8 text-center text-sm font-bold text-ink-950">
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

                    <p className="min-w-24 text-right font-display text-base text-ink-950">
                      {money(item.price * item.qty)}
                    </p>

                    <button
                      type="button"
                      aria-label={`Remove ${item.name} from cart`}
                      onClick={() => removeItem(item.id)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink-950/10 text-ink-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Summary */}
            <aside className="lg:col-span-1">
              <div className="rounded-2xl border border-ink-950/10 bg-white p-6 shadow-[0_2px_14px_-8px_rgba(10,14,11,0.3)] lg:sticky lg:top-[92px]">
                <h2 className="font-display text-lg text-ink-950 uppercase">
                  Order summary
                </h2>

                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-600">Total quantity</dt>
                    <dd className="font-bold text-ink-950">{count}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-600">Subtotal</dt>
                    <dd className="font-bold text-ink-950">{money(total)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-ink-950/10 pt-3">
                    <dt className="font-display text-sm text-ink-950 uppercase">
                      Total
                    </dt>
                    <dd className="font-display text-xl text-ink-950">
                      {money(total)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={onCheckout}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </button>

                <Link
                  href="/shop"
                  className="mt-3 block text-center text-sm font-semibold text-ink-600 transition hover:text-brand-600"
                >
                  Continue shopping
                </Link>

                <p className="mt-5 flex items-start gap-2 border-t border-ink-950/10 pt-4 text-xs leading-relaxed text-ink-600">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  Delivery is calculated at checkout and orders from a single
                  store are delivered together.
                </p>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
