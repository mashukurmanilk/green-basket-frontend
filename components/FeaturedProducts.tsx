"use client";

import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useProducts } from "@/lib/use-products";

function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-ink-950/10 bg-white">
      <div className="aspect-[4/3] bg-ink-950/10" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-2/3 rounded bg-ink-950/10" />
        <div className="h-4 w-4/5 rounded bg-ink-950/10" />
        <div className="h-3 w-1/2 rounded bg-ink-950/10" />
        <div className="h-9 rounded-full bg-ink-950/10" />
      </div>
    </div>
  );
}

export default function FeaturedProducts() {
  const { products, loading } = useProducts(8);

  return (
    <section id="featured" className="scroll-mt-28 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="What's Fresh"
            title="Featured Products"
            subtitle="Hand-picked from partner stores, restocked every morning."
            align="left"
            className="md:max-w-xl"
          />
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 rounded-full border border-ink-950/20 px-6 py-3 text-sm font-bold text-ink-950 transition hover:border-brand-500 hover:bg-brand-500"
          >
            View All Products
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-12 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink-950/20 bg-cream px-6 py-16 text-center">
            <PackageSearch className="h-10 w-10 text-brand-600" />
            <p className="font-display text-lg text-ink-950 uppercase">
              No products available yet
            </p>
            <p className="max-w-md text-sm text-ink-600">
              Stores are still stocking their shelves. Check back shortly or
              browse the full catalogue.
            </p>
            <Link
              href="/shop"
              className="mt-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
            >
              Go to Shop
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 8).map((product, i) => (
              <Reveal key={product.id} delay={(i % 4) * 0.07}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
