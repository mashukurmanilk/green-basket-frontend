import { CreditCard, Search, ShoppingCart, Truck } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { steps } from "@/lib/data";

const ICONS = {
  search: Search,
  cart: ShoppingCart,
  card: CreditCard,
  truck: Truck,
} as const;

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-28 bg-cream py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow="Our Steps"
          title="How GreenBasket Works"
          subtitle="Four simple steps between opening the app and unpacking fresh groceries at your door."
        />

        <div className="relative mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Dashed connector (desktop only) */}
          <div className="absolute top-16 right-[12%] left-[12%] hidden border-t-2 border-dashed border-brand-500/40 lg:block" />

          {steps.map(({ no, title, text, icon }, i) => {
            const Icon = ICONS[icon as keyof typeof ICONS];
            return (
              <Reveal key={no} delay={i * 0.1} className="relative">
                <article className="group h-full rounded-2xl border border-ink-950/10 bg-white p-6 text-center transition duration-300 hover:-translate-y-1.5 hover:border-brand-500/50 hover:shadow-[0_24px_40px_-28px_rgba(10,14,11,0.5)]">
                  <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-950 text-brand-400 transition group-hover:bg-brand-500 group-hover:text-ink-950">
                    <Icon className="h-7 w-7" />
                    <span className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 font-display text-xs text-ink-950">
                      {no}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-base text-ink-950 uppercase">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">
                    {text}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
