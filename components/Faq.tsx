"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { faqs } from "@/lib/data";

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-28 bg-white py-20 sm:py-24">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-10">
        <div>
          <SectionHeading
            eyebrow="Our FAQ"
            title="Get Every Single Answer Here"
            subtitle="Everything shoppers ask before placing their first GreenBasket order."
            align="left"
            className="lg:mx-0"
          />

          <Reveal delay={0.1}>
            <div className="mt-8 rounded-2xl bg-ink-950 p-6 text-white">
              <p className="font-display text-sm tracking-wide text-brand-400 uppercase">
                Still curious?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                Our support team answers in minutes, every day from 7am to
                11pm.
              </p>
              <a
                href="mailto:help@greencart.example"
                className="mt-4 inline-flex rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
              >
                Talk to us
              </a>
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col gap-3">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={item.q} delay={i * 0.05}>
                <div
                  className={`rounded-2xl border transition ${
                    isOpen
                      ? "border-brand-500/60 bg-brand-50"
                      : "border-ink-950/10 bg-cream hover:border-ink-950/25"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                  >
                    <span className="flex items-start gap-3 font-display text-sm text-ink-950 uppercase sm:text-base">
                      <span className="text-brand-600">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {item.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                        isOpen
                          ? "bg-brand-500 text-ink-950"
                          : "bg-ink-950/10 text-ink-950"
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-sm leading-relaxed text-ink-600 sm:px-6 sm:text-base">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
