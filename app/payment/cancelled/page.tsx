import { Suspense } from "react";
import type { Metadata } from "next";
import PaymentResultView from "@/components/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Cancelled – GreenBasket",
  description: "Your SSLCommerz payment was cancelled.",
};

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink-950" />}>
      <PaymentResultView outcome="cancelled" />
    </Suspense>
  );
}
