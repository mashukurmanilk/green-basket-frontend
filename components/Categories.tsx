"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useCategories } from "@/lib/use-categories";

export default function Categories() {
  const { categories } = useCategories();

  return (
    <section className="bg-cream py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow="What We Stock"
          title="Shop By Category"
          subtitle="Everything a kitchen runs on, organised the way you actually shop."
        />

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, i) => (
            <Reveal key={cat.name} delay={(i % 3) * 0.08}>
              <Link
                href={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative block aspect-[16/11] overflow-hidden rounded-2xl"
              >
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent transition group-hover:from-ink-950/90" />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                  <div>
                    <span className="rounded-full bg-brand-500 px-3 py-1 text-[11px] font-bold text-ink-950">
                      {cat.count} items
                    </span>
                    <h3 className="mt-2.5 font-display text-lg text-white uppercase sm:text-xl">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-white/70 sm:text-sm">
                      {cat.blurb}
                    </p>
                  </div>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-ink-950">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
