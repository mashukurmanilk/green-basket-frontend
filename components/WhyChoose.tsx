import { Leaf, ShieldCheck, Tag, Truck } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { benefits } from "@/lib/data";

const ICONS = {
  leaf: Leaf,
  tag: Tag,
  truck: Truck,
  shield: ShieldCheck,
} as const;

export default function WhyChoose() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHeading
          eyebrow="Why GreenBasket"
          title="Why Choose GreenBasket"
          subtitle="The four promises behind every order we pick, pack and deliver."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ title, text, icon }, i) => {
            const Icon = ICONS[icon as keyof typeof ICONS];
            return (
              <Reveal key={title} delay={i * 0.08}>
                <article className="group relative h-full overflow-hidden rounded-2xl border border-ink-950/10 bg-cream p-6 transition duration-300 hover:-translate-y-1.5 hover:border-brand-500/50 hover:bg-white hover:shadow-[0_24px_40px_-28px_rgba(10,14,11,0.5)]">
                  <span className="absolute -top-6 -right-4 font-display text-7xl text-ink-950/5 select-none">
                    0{i + 1}
                  </span>
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-950 text-brand-400 transition group-hover:bg-brand-500 group-hover:text-ink-950">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="relative mt-5 font-display text-base text-ink-950 uppercase">
                    {title}
                  </h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-ink-600">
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
