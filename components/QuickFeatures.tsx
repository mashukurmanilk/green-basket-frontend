import { CreditCard, Leaf, ShieldCheck, Truck } from "lucide-react";
import Reveal from "./Reveal";

const FEATURES = [
  {
    icon: Leaf,
    title: "Farm-Fresh Produce",
    text: "Hand-picked daily from local farms and vetted grocery stores.",
  },
  {
    icon: CreditCard,
    title: "Best Market Prices",
    text: "Real discounts on everyday essentials — no hidden charges.",
  },
  {
    icon: Truck,
    title: "Same-Day Delivery",
    text: "Pick a delivery slot and track your order to the door.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Checkout",
    text: "SSLCommerz payments or Cash on Delivery, your choice.",
  },
];

export default function QuickFeatures() {
  return (
    <section className="bg-cream">
      <div className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08}>
              <article className="group flex h-full items-start gap-4 rounded-2xl border border-ink-950/10 bg-white p-5 shadow-[0_2px_14px_-10px_rgba(10,14,11,0.4)] transition duration-300 hover:-translate-y-1.5 hover:border-brand-500/40 hover:shadow-[0_22px_36px_-26px_rgba(10,14,11,0.5)]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-ink-950">
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-display text-sm text-ink-950 uppercase sm:text-base">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                    {text}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
