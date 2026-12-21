"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { useCart } from "@/lib/cart";

type Outcome = "success" | "failed" | "cancelled";

export default function PaymentResultView({ outcome }: { outcome: Outcome }) {
  const params = useSearchParams();
  const { clearCart } = useCart();

  const tranId = params.get("tranId") ?? "";
  const orderId = params.get("orderId") ?? "";
  const status = params.get("status") ?? "";
  const reason = params.get("reason") ?? "";
  const verifying = outcome === "success" && status === "verifying";

  // Mirror the backend's cart clearing on confirmed online payment (CHK-4).
  useEffect(() => {
    if (outcome === "success" && status === "paid") {
      clearCart();
    }
  }, [outcome, status, clearCart]);

  const config =
    outcome === "success"
      ? verifying
        ? {
            heading: "Payment Verifying",
            accent: "Verifying",
            title: "We're confirming your payment",
            body: "Your redirect succeeded, and we are waiting for SSLCommerz IPN confirmation. Check My Orders in a moment for the updated status.",
            icon: <Clock className="h-9 w-9 text-amber-600" />,
            iconBg: "bg-amber-50",
          }
        : {
            heading: "Payment Successful",
            accent: "Successful",
            title: "Thank you, your order is paid!",
            body: "SSLCommerz confirmed your payment and your order has been marked Confirmed so the store can start preparing it.",
            icon: <CheckCircle2 className="h-9 w-9 text-brand-600" />,
            iconBg: "bg-brand-50",
          }
      : outcome === "cancelled"
        ? {
            heading: "Payment Cancelled",
            accent: "Cancelled",
            title: "You cancelled the payment",
            body: "No charge was completed. Your order was cancelled and reserved stock was returned — your items are still in your cart if you'd like to try again.",
            icon: <AlertTriangle className="h-9 w-9 text-amber-600" />,
            iconBg: "bg-amber-50",
          }
        : {
            heading: "Payment Failed",
            accent: "Failed",
            title: "We couldn't process your payment",
            body:
              reason === "processing_error"
                ? "Something went wrong while verifying the transaction with SSLCommerz. If you were charged, please check My Orders or contact support with the transaction ID below."
                : "Your order was cancelled and reserved stock was restored. Your cart items are still available so you can retry or choose Cash on Delivery.",
            icon: <XCircle className="h-9 w-9 text-red-600" />,
            iconBg: "bg-red-50",
          };

  return (
    <div className="bg-cream">
      <section className="bg-ink-950 pt-32 pb-14 sm:pt-36">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <nav className="flex items-center gap-2 text-sm text-white/55">
            <Link href="/" className="hover:text-brand-400">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">Payment</span>
          </nav>
          <h1 className="heading-grunge mt-4 font-display text-4xl text-white uppercase sm:text-5xl">
            Payment <span className="text-brand-400">{config.accent}</span>
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-ink-950/10 bg-white p-8 text-center shadow-[0_2px_14px_-8px_rgba(10,14,11,0.3)] sm:p-10">
          <span
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${config.iconBg}`}
          >
            {config.icon}
          </span>

          <h2 className="mt-5 font-display text-2xl text-ink-950 uppercase">
            {config.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">
            {config.body}
          </p>

          {(tranId || orderId) && (
            <dl className="mt-7 space-y-2 rounded-2xl bg-cream p-5 text-left text-sm">
              {tranId && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-600">Transaction ID</dt>
                  <dd className="font-mono text-xs font-bold text-ink-950">
                    {tranId}
                  </dd>
                </div>
              )}
              {orderId && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-600">Order reference</dt>
                  <dd className="font-mono text-xs font-bold text-ink-950">
                    {orderId}
                  </dd>
                </div>
              )}
              {status && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-600">Status</dt>
                  <dd className="font-bold text-ink-950 capitalize">{status}</dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            {outcome === "success" ? (
              <>
                <Link
                  href="/dashboard/customer/orders"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
                >
                  View My Orders <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center rounded-full border border-ink-950/15 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:border-brand-500"
                >
                  Continue shopping
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/checkout"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
                >
                  Try checkout again <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard/customer/orders"
                  className="inline-flex items-center justify-center rounded-full border border-ink-950/15 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:border-brand-500"
                >
                  My Orders
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
