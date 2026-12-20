import { Suspense } from "react";
import type { Metadata } from "next";
import ShopView from "@/components/ShopView";

export const metadata: Metadata = {
  title: "Shop Groceries – GreenBasket",
  description:
    "Browse all grocery products from partner stores on GreenBasket and filter by category.",
};

function ShopFallback() {
  return (
    <div className="bg-cream">
      <div className="bg-ink-950 pt-32 pb-14 sm:pt-36" />
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 xl:grid-cols-4 lg:px-10">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse overflow-hidden rounded-2xl border border-ink-950/10 bg-white"
          >
            <div className="aspect-[4/3] bg-ink-950/10" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-2/3 rounded bg-ink-950/10" />
              <div className="h-4 w-4/5 rounded bg-ink-950/10" />
              <div className="h-9 rounded-full bg-ink-950/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopFallback />}>
      <ShopView />
    </Suspense>
  );
}
