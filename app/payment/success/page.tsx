import { Suspense } from "react";
import type { Metadata } from "next";
import PaymentResultView from "@/components/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Successful – GreenBasket",
  description: "Your SSLCommerz payment has been confirmed.",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink-950" />}>
      <PaymentResultView outcome="success" />
    </Suspense>
  );
}
