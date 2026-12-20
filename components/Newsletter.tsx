"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BellRing, Check, Mail, Send } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "done">("idle");

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      return;
    }
    setStatus("done");
    setEmail("");
  };

  return (
    <section id="contact" className="scroll-mt-28 bg-cream pb-20 sm:pb-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl bg-ink-950 px-6 py-14 sm:px-12 lg:px-16 lg:py-16">
          {/* decorative */}
          <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />

          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 font-display text-xs tracking-[0.28em] text-brand-400 uppercase sm:text-sm">
                <span className="h-px w-6 bg-brand-400" />
                Newsletter
                <BellRing className="h-4 w-4" />
              </span>
              <h2 className="heading-grunge mt-4 font-display text-3xl leading-[1.05] text-white uppercase sm:text-4xl lg:text-5xl">
                Join Us & Get Special Offers
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65 sm:text-base">
                Weekly deal round-ups, restock alerts for your favourites and
                seasonal recipe boxes — straight to your inbox.
              </p>
            </div>

            <div>
              {status === "done" ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-3 rounded-2xl border border-brand-500/50 bg-brand-500/10 px-5 py-5 text-white"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-ink-950">
                    <Check className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-sm uppercase">
                      You&apos;re on the list
                    </p>
                    <p className="text-sm text-white/70">
                      Watch your inbox for this week&apos;s deals.
                    </p>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/5 p-3 backdrop-blur sm:flex-row sm:items-center">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <span className="hidden pl-2 text-brand-400 sm:block">
                      <Mail className="h-5 w-5" />
                    </span>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (status === "error") setStatus("idle");
                      }}
                      placeholder="you@example.com"
                      className="min-w-0 flex-1 bg-transparent px-2 py-3 text-white outline-none placeholder:text-white/40"
                    />
                    <button
                      type="submit"
                      className="flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-display text-sm tracking-wide text-ink-950 uppercase transition hover:bg-brand-400"
                    >
                      Subscribe <Send className="h-4 w-4" />
                    </button>
                  </div>
                  <p
                    className={`mt-3 text-sm ${
                      status === "error" ? "text-brand-300" : "text-white/50"
                    }`}
                  >
                    {status === "error"
                      ? "Please enter a valid email address."
                      : "No spam, unsubscribe anytime."}
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
