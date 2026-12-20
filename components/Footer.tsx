"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import CopyrightYear from "@/components/CopyrightYear";
import { useProducts } from "@/lib/use-products";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About Us", href: "/#about" },
  { label: "How It Works", href: "/#how" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
];

/** Brand glyphs (lucide no longer ships social icons). */
const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  X: (
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  ),
  Facebook: (
    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.77-3.89 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 16.99 22 12z" />
  ),
  Instagram: (
    <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9A5.5 5.5 0 0 1 16.5 22h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.75-3.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z" />
  ),
  YouTube: (
    <path d="M23.5 6.9a3 3 0 0 0-2.1-2.1C19.5 4.3 12 4.3 12 4.3s-7.5 0-9.4.5A3 3 0 0 0 .5 6.9 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.1 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.1zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
  ),
};

export default function Footer() {
  // "Fresh Today" comes from the backend catalogue like every other section.
  const { products, loading } = useProducts(3);
  const latest = products.slice(0, 3);

  return (
    <footer className="bg-ink-950 text-white">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-4 lg:gap-8 lg:px-10">
        {/* Brand */}
        <div>
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-brand-400 bg-ink-950">
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-brand-400" fill="none">
                <path
                  d="M12 21c-4.5 0-7-2.8-7-7 0-4.2 3.4-8.5 9-11 .3-.1.6.2.5.5C13.4 6.9 12 9 12 11c0 1.4.6 2.4 1.6 3M12 21c4.5 0 7-2.8 7-7 0-1.6-.5-3.2-1.3-4.6"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <path d="M12 21v-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg tracking-wide uppercase">
                GreenBasket
              </span>
              <span className="mt-1 text-[10px] font-semibold tracking-[0.3em] text-brand-400 uppercase">
                Fresh Groceries
              </span>
            </span>
          </Link>

          <p className="mt-4 text-sm leading-relaxed text-white/60">
            A smart grocery marketplace connecting you with local stores —
            browse, compare and get fresh groceries delivered in the slot you
            choose.
          </p>

          <div className="mt-5 flex gap-3">
            {[
              { label: "X", href: "https://x.com" },
              { label: "Facebook", href: "https://facebook.com" },
              { label: "Instagram", href: "https://instagram.com" },
              { label: "YouTube", href: "https://youtube.com" },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-brand-500 hover:bg-brand-500 hover:text-ink-950"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="currentColor"
                  aria-hidden
                >
                  {SOCIAL_ICONS[social.label]}
                </svg>
              </a>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="font-display text-sm tracking-wider text-brand-400 uppercase">
            Our Links
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-white/65">
            {QUICK_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition hover:text-brand-400 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-display text-sm tracking-wider text-brand-400 uppercase">
            Contact Us
          </h3>
          <ul className="mt-5 space-y-4 text-sm text-white/65">
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span>
                <a href="tel:+18005550199" className="block hover:text-brand-400">
                  +1 (800) 555-0199
                </a>
                <a href="tel:+18005550100" className="block hover:text-brand-400">
                  +1 (800) 555-0100
                </a>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span>
                <a href="mailto:hello@greencart.example" className="block hover:text-brand-400">
                  hello@greencart.example
                </a>
                <a href="mailto:help@greencart.example" className="block hover:text-brand-400">
                  help@greencart.example
                </a>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span>
                1247 Market Street, Green City
                <br />
                Open daily, 7am – 11pm
              </span>
            </li>
          </ul>
        </div>

        {/* Latest products */}
        <div>
          <h3 className="font-display text-sm tracking-wider text-brand-400 uppercase">
            Fresh Today
          </h3>
          <ul className="mt-5 space-y-4">
            {loading && latest.length === 0
              ? Array.from({ length: 3 }).map((_, i) => (
                  <li key={`skeleton-${i}`} className="flex animate-pulse items-center gap-3">
                    <span className="h-14 w-14 shrink-0 rounded-lg bg-white/10" />
                    <span className="flex-1 space-y-2">
                      <span className="block h-3 w-2/3 rounded bg-white/10" />
                      <span className="block h-3 w-1/3 rounded bg-white/10" />
                    </span>
                  </li>
                ))
              : latest.map((product) => (
              <li key={product.id}>
                <Link href="/shop" className="group flex items-center gap-3">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white/10">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="56px"
                      className="object-cover transition group-hover:scale-110"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-white group-hover:text-brand-400">
                      {product.name}
                    </span>
                    <span className="text-xs text-white/50">
                      {product.store}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/50 sm:px-6 md:flex-row lg:px-10">
          <p>
            Copyright © <CopyrightYear /> GreenBasket. All rights reserved.
          </p>
          <div className="flex gap-5">
            <Link href="/" className="transition hover:text-brand-400">
              Privacy Policy
            </Link>
            <Link href="/" className="transition hover:text-brand-400">
              Terms of Service
            </Link>
            <Link href="/" className="transition hover:text-brand-400">
              Legal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
