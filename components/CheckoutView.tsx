"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { useSession } from "@/lib/auth";

const money = (v: number) =>
  v.toLocaleString("en-US", { style: "currency", currency: "USD" });

const PHONE_RE = /^\+?[0-9][0-9\s-]{6,18}$/;

type PlacedOrder = {
  id: string;
  orderNo: string;
  total: number;
  address: string;
};

export default function CheckoutView() {
  const { items, count, total, clearCart } = useCart();
  const session = useSession();
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "SSLCommerz">("COD");
  const [failure, setFailure] = useState<string | null>(null);
  const [failedOrderNo, setFailedOrderNo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [order, setOrder] = useState<PlacedOrder | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const address = String(form.get("address") ?? "").trim();

    if (name.length < 2) {
      setFailure("Please enter the recipient's name.");
      return;
    }
    if (!PHONE_RE.test(phone)) {
      setFailure("Enter a valid contact number.");
      return;
    }
    if (address.length < 8) {
      setFailure("Please enter a complete delivery address.");
      return;
    }

    setFailure(null);
    setFailedOrderNo(null);
    setSubmitting(true);
    setStatusText(
      paymentMethod === "SSLCommerz"
        ? "Creating your order…"
        : "Placing your order…",
    );
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          delivery: { name, phone, address },
          paymentMethod,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        requiresPayment?: boolean;
        order?: { id?: string; orderNo?: string; total?: number };
      } | null;

      // No (or an expired) session cookie — send them through sign-in first.
      if (res.status === 401 || res.status === 403) {
        router.push(`/login?next=${encodeURIComponent("/checkout")}&reason=cart`);
        return;
      }

      if (!res.ok || !json?.success || !json.order) {
        setFailure(json?.message ?? "Could not place the order. Please try again.");
        return;
      }

      // Online payment: keep the cart until SSLCommerz validates success (CHK-4).
      if (paymentMethod === "SSLCommerz" && json.order.id) {
        setStatusText("Connecting to SSLCommerz…");
        const initRes = await fetch("/api/payments/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: json.order.id }),
        });
        const initJson = (await initRes.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          gatewayURL?: string;
        } | null;

        if (!initRes.ok || !initJson?.success || !initJson.gatewayURL) {
          setFailedOrderNo(json.order.orderNo ?? null);
          setFailure(
            initJson?.message ??
              "Could not start online payment. Please try Cash on Delivery or check your SSLCommerz configuration.",
          );
          return;
        }

        window.location.assign(initJson.gatewayURL);
        return;
      }

      setOrder({
        id: json.order.id ?? "",
        orderNo: json.order.orderNo ?? "",
        total: Number(json.order.total ?? total),
        address,
      });
      clearCart(); // the backend already emptied it for COD
    } catch {
      setFailure("Could not reach the server. Is the backend running?");
    } finally {
      setSubmitting(false);
      setStatusText(null);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Confirmation                                                      */
  /* ---------------------------------------------------------------- */
  if (order) {
    return (
      <div className="bg-cream">
        <section className="bg-ink-950 pt-32 pb-14 sm:pt-36">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
            <nav className="flex items-center gap-2 text-sm text-white/55">
              <Link href="/" className="hover:text-brand-400">
                Home
              </Link>
              <span>/</span>
              <span className="text-white">Checkout</span>
            </nav>
            <h1 className="heading-grunge mt-4 font-display text-4xl text-white uppercase sm:text-5xl">
              Order <span className="text-brand-400">Confirmed</span>
            </h1>
          </div>
        </section>

        <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
          <div className="rounded-3xl border border-ink-950/10 bg-white p-8 text-center shadow-[0_2px_14px_-8px_rgba(10,14,11,0.3)]">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <CheckCircle2 className="h-9 w-9" />
            </span>
            <h2 className="mt-5 font-display text-2xl text-ink-950 uppercase">
              Thank you, your order is in
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              We&apos;ll start packing it right away. A confirmation has been
              recorded against order{" "}
              <strong className="font-bold text-ink-950">
                {order.orderNo || "—"}
              </strong>
              .
            </p>

            <dl className="mt-7 space-y-3 rounded-2xl bg-cream p-5 text-left text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-600">Total paid on delivery</dt>
                <dd className="font-bold text-ink-950">{money(order.total)}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="shrink-0 text-ink-600">Delivery address</dt>
                <dd className="text-right font-semibold text-ink-950">
                  {order.address}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-600">Payment</dt>
                <dd className="font-semibold text-ink-950">
                  Cash on Delivery
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/dashboard/customer/orders"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
              >
                Track in My Orders <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-full border border-ink-950/15 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:border-brand-500"
              >
                Continue shopping
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Empty cart                                                        */
  /* ---------------------------------------------------------------- */
  if (items.length === 0) {
    return (
      <div className="bg-cream">
        <section className="bg-ink-950 pt-32 pb-14 sm:pt-36">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
            <h1 className="heading-grunge font-display text-4xl text-white uppercase sm:text-5xl">
              Checkout
            </h1>
          </div>
        </section>
        <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink-950/20 bg-white px-6 py-16">
            <ShoppingBag className="h-10 w-10 text-brand-600" />
            <p className="font-display text-lg text-ink-950 uppercase">
              Your cart is empty
            </p>
            <p className="max-w-md text-sm text-ink-600">
              Add a few products before checking out.
            </p>
            <Link
              href="/shop"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
            >
              Browse the shop <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Delivery form                                                     */
  /* ---------------------------------------------------------------- */
  return (
    <div className="bg-cream">
      <section className="bg-ink-950 pt-32 pb-14 sm:pt-36">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <nav className="flex items-center gap-2 text-sm text-white/55">
            <Link href="/" className="hover:text-brand-400">
              Home
            </Link>
            <span>/</span>
            <Link href="/cart" className="hover:text-brand-400">
              Cart
            </Link>
            <span>/</span>
            <span className="text-white">Checkout</span>
          </nav>
          <h1 className="heading-grunge mt-4 font-display text-4xl text-white uppercase sm:text-5xl">
            Delivery <span className="text-brand-400">Details</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/60 sm:text-base">
            Tell us where to bring your groceries — then pay the rider when
            they arrive.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-3">
          <form
            onSubmit={submit}
            noValidate
            className="rounded-2xl border border-ink-950/10 bg-white p-6 lg:col-span-2"
          >
            <h2 className="font-display text-lg text-ink-950 uppercase">
              Delivery address
            </h2>

            {!session && (
              <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-brand-500/40 bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-800">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                You&apos;re checking out as a guest — sign in first so your
                order shows up in your account.
              </p>
            )}

            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-xs font-bold tracking-wider text-ink-600 uppercase"
                >
                  Recipient name
                </label>
                <div className="flex items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2.5 focus-within:border-brand-500">
                  <User className="h-4 w-4 shrink-0 text-ink-600" />
                  <input
                    id="name"
                    name="name"
                    key={session?.id ?? "anon"}
                    defaultValue={session?.name ?? ""}
                    autoComplete="name"
                    placeholder="Ayesha Rahman"
                    className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none placeholder:text-ink-600/60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-1.5 block text-xs font-bold tracking-wider text-ink-600 uppercase"
                >
                  Contact number
                </label>
                <div className="flex items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2.5 focus-within:border-brand-500">
                  <Phone className="h-4 w-4 shrink-0 text-ink-600" />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+880 1712 345678"
                    className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none placeholder:text-ink-600/60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="mb-1.5 block text-xs font-bold tracking-wider text-ink-600 uppercase"
                >
                  Delivery address
                </label>
                <div className="flex items-start gap-2 rounded-3xl border border-ink-950/15 bg-white px-4 py-3 focus-within:border-brand-500">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-600" />
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    autoComplete="street-address"
                    placeholder="House 12, Road 4, Dhanmondi, Dhaka 1205"
                    className="min-w-0 flex-1 resize-none bg-transparent text-sm text-ink-950 outline-none placeholder:text-ink-600/60"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold tracking-wider text-ink-600 uppercase">
                  Payment method
                </p>
                <div className="space-y-3">
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition ${
                      paymentMethod === "COD"
                        ? "border-brand-500 bg-brand-50"
                        : "border-ink-950/15 bg-white hover:border-brand-500/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="h-4 w-4 accent-brand-600"
                    />
                    <Banknote className="h-5 w-5 shrink-0 text-brand-700" />
                    <span className="flex-1 text-sm font-bold text-ink-950">
                      Cash on Delivery
                    </span>
                    <span className="text-xs font-semibold text-brand-700">
                      Pay the rider
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition ${
                      paymentMethod === "SSLCommerz"
                        ? "border-brand-500 bg-brand-50"
                        : "border-ink-950/15 bg-white hover:border-brand-500/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="SSLCommerz"
                      checked={paymentMethod === "SSLCommerz"}
                      onChange={() => setPaymentMethod("SSLCommerz")}
                      className="h-4 w-4 accent-brand-600"
                    />
                    <CreditCard className="h-5 w-5 shrink-0 text-brand-700" />
                    <span className="flex-1">
                      <span className="block text-sm font-bold text-ink-950">
                        Online Payment (SSLCommerz)
                      </span>
                      <span className="block text-[11px] text-ink-600">
                        Cards, bKash, Nagad & internet banking
                      </span>
                    </span>
                    <span className="text-xs font-semibold text-brand-700">
                      Secure
                    </span>
                  </label>
                </div>
                <p className="mt-2 flex items-center gap-2 text-xs text-ink-600">
                  <BadgeCheck className="h-3.5 w-3.5 text-brand-600" />
                  {paymentMethod === "SSLCommerz"
                    ? "You will be redirected to SSLCommerz to pay securely. Your cart stays safe until payment succeeds."
                    : "Pay cash upon delivery. Your order is placed immediately."}
                </p>
              </div>
            </div>

            {failure && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <div>
                  <p>{failure}</p>
                  {failedOrderNo && (
                    <p className="mt-1">
                      Pending order{" "}
                      <strong className="font-bold">{failedOrderNo}</strong> was
                      saved. You can cancel it from{" "}
                      <Link
                        href="/dashboard/customer/orders"
                        className="font-bold underline"
                      >
                        My Orders
                      </Link>
                      .
                    </p>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 font-display text-sm tracking-wide text-ink-950 uppercase transition hover:bg-brand-400 disabled:opacity-60"
            >
              {submitting
                ? (statusText ?? "Please wait…")
                : paymentMethod === "SSLCommerz"
                  ? "Proceed to SSLCommerz"
                  : "Place order"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <aside>
            <div className="rounded-2xl border border-ink-950/10 bg-white p-6 lg:sticky lg:top-[92px]">
              <h2 className="font-display text-lg text-ink-950 uppercase">
                Your order
              </h2>

              <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-ink-950/5">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-950">
                        {item.name}
                      </p>
                      <p className="text-xs text-ink-600">
                        {item.qty} × {money(item.price)}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-ink-950">
                      {money(item.price * item.qty)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="mt-5 space-y-3 border-t border-ink-950/10 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-ink-600">Items</dt>
                  <dd className="font-bold text-ink-950">{count}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-ink-600">Delivery fee</dt>
                  <dd className="text-xs font-semibold text-ink-600">
                    Added at checkout
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-ink-950/10 pt-3">
                  <dt className="font-display text-sm text-ink-950 uppercase">
                    Subtotal
                  </dt>
                  <dd className="font-display text-xl text-ink-950">
                    {money(total)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-ink-600">
                A flat delivery fee is added when the order is placed — the
                exact total is confirmed on the next screen.
              </p>

              <p className="mt-5 flex items-start gap-2 border-t border-ink-950/10 pt-4 text-xs leading-relaxed text-ink-600">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Stock is reserved the moment you place the order, so nothing
                sells out from under you.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
