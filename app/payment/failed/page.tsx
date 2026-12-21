import { Suspense } from "react";
import type { Metadata } from "next";
import PaymentResultView from "@/components/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Failed – GreenBasket",
  description: "Your SSLCommerz payment could not be completed.",
};

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink-950" />}>
      <PaymentResultView outcome="failed" />
    </Suspense>
  );
}
