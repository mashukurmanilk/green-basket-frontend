"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { testimonials } from "@/lib/data";

const AUTOPLAY_MS = 7000;

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % testimonials.length),
      AUTOPLAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused]);

  const active = testimonials[index];
  const go = (dir: number) =>
    setIndex((i) => (i + dir + testimonials.length) % testimonials.length);

  return (
    <section
      id="testimonials"
      className="scroll-mt-28 bg-cream py-20 sm:py-24"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow="Our Testimonial"
          title="What Our Customers Say"
          subtitle="Real feedback from shoppers, families and store managers using GreenBasket every week."
        />

        <div className="relative mx-auto mt-14 max-w-4xl">
          <Quote
            className="absolute -top-6 -left-2 h-16 w-16 text-brand-500/25 sm:-left-10"
            aria-hidden
          />

          <div className="relative min-h-[320px] rounded-3xl border border-ink-950/10 bg-white p-7 shadow-[0_24px_50px_-40px_rgba(10,14,11,0.6)] sm:min-h-[300px] sm:p-10">
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.name}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <div className="flex gap-1 text-brand-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>

                <blockquote className="mt-5 text-lg leading-relaxed text-ink-900 sm:text-xl">
                  “{active.quote}”
                </blockquote>

                <figcaption className="mt-7 flex items-center gap-4">
                  <Image
                    src={active.avatar}
                    alt={active.name}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-full border-2 border-brand-500 object-cover"
                  />
                  <div>
                    <p className="font-display text-sm text-ink-950 uppercase sm:text-base">
                      {active.name}
                    </p>
                    <p className="text-sm text-ink-600">{active.role}</p>
                  </div>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="mt-7 flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => go(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-950/20 text-ink-950 transition hover:border-brand-500 hover:bg-brand-500"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              {testimonials.map((t, i) => (
                <button
                  key={t.name}
                  type="button"
                  aria-label={`Testimonial ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === index
                      ? "w-8 bg-brand-500"
                      : "w-2 bg-ink-950/20 hover:bg-ink-950/40"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => go(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-950/20 text-ink-950 transition hover:border-brand-500 hover:bg-brand-500"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
