import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Clock, Store, Users } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { img } from "@/lib/data";

const CHECKS = [
  "Quality checks before every dispatch",
  "120+ partner stores and farms",
  "Same-day delivery slots city-wide",
  "Secure payments with SSLCommerz",
];

const STATS = [
  { icon: Store, value: "120+", label: "Partner Stores" },
  { icon: Users, value: "5K+", label: "Happy Customers" },
  { icon: Clock, value: "24/7", label: "Customer Support" },
];

export default function About() {
  return (
    <section id="about" className="scroll-mt-28 bg-white py-20 sm:py-24">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
        {/* Images */}
        <Reveal className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image
              src={img("photo-1560493676-04071c5f467b", 1200)}
              alt="Rows of fresh crops growing on a partner farm"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 to-transparent" />
          </div>

          {/* Secondary image */}
          <div className="absolute -right-3 -bottom-8 hidden w-44 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:block lg:-right-6 lg:w-56">
            <Image
              src={img("photo-1488459716781-31db52582fe9", 600)}
              alt="Fresh produce on display at a local market"
              width={224}
              height={160}
              className="h-32 w-full object-cover lg:h-40"
            />
          </div>

          {/* Floating badge */}
          <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl bg-brand-500 px-5 py-4 shadow-xl lg:left-8">
            <BadgeCheck className="h-9 w-9 text-ink-950" />
            <div className="leading-tight">
              <p className="font-display text-xl text-ink-950 uppercase">
                100% Fresh
              </p>
              <p className="text-xs font-semibold text-ink-950/70">
                Guaranteed or replaced
              </p>
            </div>
          </div>
        </Reveal>

        {/* Copy */}
        <div>
          <SectionHeading
            eyebrow="About Us"
            title="Groceries Done Right, From Farm To Doorstep"
            align="left"
            className="lg:mx-0"
          />

          <Reveal delay={0.1}>
            <p className="mt-5 text-base leading-relaxed text-ink-600 sm:text-lg">
              GreenBasket is a smart grocery marketplace that connects you with
              grocery stores around the corner. Browse live catalogues, compare
              prices across stores, and fill one cart with everything your
              kitchen needs.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-600 sm:text-lg">
              Store managers handle inventory and confirm your order in real
              time, while our riders deliver it in the slot you picked — so the
              produce that reaches your door is as fresh as it was on the shelf.
            </p>

            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {CHECKS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm font-medium text-ink-900 sm:text-base">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500">
                    <svg viewBox="0 0 20 20" className="h-3 w-3 text-ink-950" fill="none">
                      <path
                        d="M4 10.5 8 14.5 16 6"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-6">
              {STATS.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink-950 text-brand-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="leading-tight">
                    <p className="font-display text-xl text-ink-950">{value}</p>
                    <p className="text-xs text-ink-600">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="rounded-full bg-brand-500 px-7 py-3.5 font-display text-sm tracking-wide text-ink-950 uppercase transition hover:bg-brand-600 hover:text-white"
              >
                Shop Now
              </Link>
              <Link
                href="#how"
                className="rounded-full border border-ink-950/20 px-7 py-3.5 font-display text-sm tracking-wide text-ink-950 uppercase transition hover:border-ink-950 hover:bg-ink-950 hover:text-white"
              >
                How It Works
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
