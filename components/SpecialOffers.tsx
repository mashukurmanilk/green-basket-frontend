"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Percent, Tag } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useProducts } from "@/lib/use-products";

const money = (v: number) =>
  v.toLocaleString("en-US", { style: "currency", currency: "USD" });

function OfferSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-white/5">
      <div className="aspect-[16/10] bg-white/10" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/2 rounded bg-white/10" />
        <div className="h-5 w-3/4 rounded bg-white/10" />
        <div className="h-9 rounded-full bg-white/10" />
      </div>
    </div>
  );
}

export default function SpecialOffers() {
  const { products, loading } = useProducts(12);
  const offers = products.filter((p) => p.discountPrice).slice(0, 4);

  return (
    <section
      id="offers"
      className="relative scroll-mt-28 overflow-hidden bg-ink-950 py-20 sm:py-24"
    >
      {/* subtle glow */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 -bottom-32 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Special Offers"
            title="Today's Discount Deals"
            subtitle="Limited-time markdowns on the items our shoppers buy most."
            tone="dark"
            align="left"
            className="md:max-w-xl"
          />
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:border-brand-500 hover:bg-brand-500 hover:text-ink-950"
          >
            All Offers
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <OfferSkeleton key={i} />
            ))}
          </div>
        ) : offers.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-white/20 px-6 py-14 text-center">
            <Percent className="mx-auto h-10 w-10 text-brand-400" />
            <p className="mt-3 font-display text-lg text-white uppercase">
              No active discounts right now
            </p>
            <p className="mt-1 text-sm text-white/60">
              New deals are added every week — browse the full catalogue meanwhile.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map((product, i) => {
              const price = product.discountPrice ?? product.price;
              return (
                <Reveal key={product.id} delay={i * 0.08}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition duration-300 hover:-translate-y-1.5 hover:border-brand-500/60">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-ink-950">
                        <Percent className="h-3.5 w-3.5" />
                        {product.discount}% OFF
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-[11px] font-bold tracking-wider text-brand-400 uppercase">
                        {product.store}
                      </span>
                      <h3 className="mt-1.5 font-display text-base text-white uppercase">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-white/50">
                        per {product.unit} · {product.category}
                      </p>

                      <div className="mt-4 flex items-baseline gap-3">
                        <span className="font-display text-2xl text-brand-400">
                          {money(price)}
                        </span>
                        <span className="text-sm text-white/50 line-through">
                          {money(product.price)}
                        </span>
                      </div>

                      <Link
                        href="/shop"
                        className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
                      >
                        <Tag className="h-4 w-4" /> Shop Now
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
