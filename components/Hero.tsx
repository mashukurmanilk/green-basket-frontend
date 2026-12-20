"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  Leaf,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Star,
  Tag,
  Truck,
} from "lucide-react";
import { img } from "@/lib/data";

type Slide = {
  id: string;
  eyebrow: string;
  titleTop: string;
  titleBottom: string;
  highlights: string[];
  image: string;
  cta: string;
  chips: { icon: typeof Sprout; title: string; sub: string }[];
};

const SLIDES: Slide[] = [
  {
    id: "fresh",
    eyebrow: "Fresh & Premium",
    titleTop: "Farm Fresh",
    titleBottom: "Grocery",
    highlights: ["100% Organic", "Locally Sourced", "Daily Restock"],
    image: img("photo-1542838132-92c53300491e", 1920),
    cta: "Shop Fresh Groceries",
    chips: [
      { icon: Sprout, title: "Farm Fresh", sub: "From local farms" },
      { icon: BadgeCheck, title: "Verified Quality", sub: "Lab tested" },
      { icon: Tag, title: "Best Prices", sub: "Price match" },
    ],
  },
  {
    id: "essentials",
    eyebrow: "Everyday Essentials",
    titleTop: "Daily Needs",
    titleBottom: "Best Prices",
    highlights: ["Dairy & Bakery", "Pantry Staples", "Snacks & Drinks"],
    image:"https://plus.unsplash.com/premium_photo-1665669263531-cdcbe18e7fe4?q=80&w=1225&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D", 
    // img("photo-1543168256-418811576931", 1920),
    cta: "Explore This Week's Deals",
    chips: [
      { icon: Truck, title: "Same-Day Delivery", sub: "City-wide slots" },
      { icon: ShieldCheck, title: "Secure Payment", sub: "SSLCommerz" },
      { icon: RotateCcw, title: "Easy Returns", sub: "24h policy" },
    ],
  },
  {
    id: "delivery",
    eyebrow: "From Farm To Door",
    titleTop: "Order In",
    titleBottom: "Minutes",
    highlights: ["Live Tracking", "Flexible Slots", "24/7 Support"],
    image:img("photo-1560493676-04071c5f467b", 1920),
    cta: "Start Your Order",
    chips: [
      { icon: Clock, title: "On-Time Slots", sub: "Pick your hour" },
      { icon: Leaf, title: "Eco Packing", sub: "Zero plastic" },
      { icon: Headphones, title: "24/7 Support", sub: "Real humans" },
    ],
  },
];

const AVATARS = [
  "https://randomuser.me/api/portraits/women/44.jpg",
  "https://randomuser.me/api/portraits/men/32.jpg",
  "https://randomuser.me/api/portraits/women/68.jpg",
];

const AUTOPLAY_MS = 6000;

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % SLIDES.length),
      AUTOPLAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused]);

  const slide = SLIDES[index];
  const go = (dir: number) =>
    setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length);

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[760px] flex-col overflow-hidden bg-ink-950 text-white lg:min-h-[92vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slide backgrounds */}
      {SLIDES.map((s, i) => (
        <div
          key={s.id}
          aria-hidden={i !== index}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={s.image}
            alt=""
            fill
            sizes="100vw"
            preload={i === 0}
            className={`object-cover transition-transform ease-out ${
              i === index ? "scale-105" : "scale-100"
            }`}
            style={{ transitionDuration: "7000ms" }}
          />
        </div>
      ))}

      {/* Scrims: dark on the left for readability, dark at the bottom bar */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/70" />

      <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-4 pt-28 pb-16 sm:px-6 lg:px-10 lg:pt-36 lg:pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-4xl"
          >
            {/* Eyebrow */}
            <div className="mb-4 flex items-center gap-3 text-brand-400">
              <span className="h-px w-8 bg-brand-400" />
              <span className="font-display text-sm tracking-[0.25em] uppercase sm:text-base">
                {slide.eyebrow}
              </span>
              <Leaf className="h-5 w-5" />
            </div>

            {/* Title */}
            <h1 className="heading-grunge font-display text-[clamp(2.5rem,7.5vw,6.25rem)] leading-[0.88] tracking-tight uppercase">
              <span className="block text-white">{slide.titleTop}</span>
              <span className="block text-brand-400">{slide.titleBottom}</span>
            </h1>

            {/* Highlights */}
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium text-white/85 sm:text-base">
              {slide.highlights.map((h, i) => (
                <span key={h} className="flex items-center gap-3">
                  {i > 0 && (
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                  )}
                  {h}
                </span>
              ))}
            </div>

            {/* Stats */}
            <div className="mt-7 flex flex-wrap items-center gap-8">
              <div>
                <p className="font-display text-3xl sm:text-4xl">4.9</p>
                <div className="mt-1 flex gap-1 text-brand-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-1 text-xs text-white/60 sm:text-sm">
                  Customer Rating
                </p>
              </div>

              <div className="h-14 w-px bg-white/20" />

              <div>
                <p className="font-display text-3xl sm:text-4xl">5K+</p>
                <div className="mt-1 flex -space-x-3">
                  {AVATARS.map((src) => (
                    <Image
                      key={src}
                      src={src}
                      alt="Happy GreenBasket customer"
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-full border-2 border-ink-950 object-cover"
                    />
                  ))}
                </div>
                <p className="mt-1 text-xs text-white/60 sm:text-sm">
                  Satisfied Customers
                </p>
              </div>
            </div>

            {/* Feature chips */}
            <div className="mt-10 flex flex-wrap gap-3">
              {slide.chips.map(({ icon: Icon, title, sub }) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm transition hover:border-brand-400/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-sm font-bold text-white">
                      {title}
                    </span>
                    <span className="block text-xs text-white/55">{sub}</span>
                  </span>
                </div>
              ))}
            </div>

            {/* Slider controls */}
            <div className="mt-10 flex items-center gap-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() => go(-1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-brand-400 hover:text-brand-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => go(1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-brand-400 hover:text-brand-400"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === index
                        ? "w-8 bg-brand-500"
                        : "w-3 bg-white/30 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom bar: contact + CTA */}
      <div className="relative border-t border-white/10 bg-ink-950/70 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-white/80">
              Get in Touch:
            </span>
            <a
              href="https://maps.google.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Our location"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-ink-950 transition hover:bg-brand-400"
            >
              <MapPin className="h-5 w-5" />
            </a>
            <a
              href="tel:+18005550199"
              aria-label="Call us"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-ink-950 transition hover:bg-brand-400"
            >
              <Phone className="h-5 w-5" />
            </a>
            <span className="hidden text-sm text-white/60 sm:inline">
              Mon – Sun, 7am – 11pm
            </span>
          </div>

          <Link
            href="/shop"
            className="group flex items-center gap-3 rounded-full bg-brand-500 px-7 py-3.5 font-display text-sm tracking-wide text-ink-950 uppercase transition hover:bg-brand-400 sm:text-base"
          >
            {slide.cta}
            <ShoppingBag className="h-5 w-5 transition-transform group-hover:rotate-6" />
            <ArrowRight className="hidden h-4 w-4 transition-transform group-hover:translate-x-1 sm:block" />
          </Link>
        </div>

        {/* Autoplay progress */}
        <motion.div
          key={`${index}-${paused}`}
          initial={{ width: "0%" }}
          animate={{ width: paused ? "0%" : "100%" }}
          transition={{ duration: paused ? 0.2 : AUTOPLAY_MS / 1000, ease: "linear" }}
          className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-500"
        />
      </div>
    </section>
  );
}
