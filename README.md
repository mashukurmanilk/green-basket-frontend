# GreenBasket — Frontend

A modern, fully responsive grocery e-commerce front-end for **GreenBasket**, built with Next.js (App Router), Tailwind CSS v4, and Framer Motion. The landing page follows a dark, high-contrast "market" design (lime-green accents on near-black) with an animated hero slider, live product grid, offers, testimonials, FAQ, and newsletter — inspired by the dcfarm demo theme.

## Purpose

Give GreenBasket shoppers a fast, animated storefront to browse fresh grocery categories, discover featured products and discounts, and reach the cart/login flows — while the product data can be swapped to a real backend (MongoDB API) through a single environment variable.

## Live URL

- **Local:** [http://localhost:3000](http://localhost:3000)
- **Deployed:** _replace with your Vercel/Netlify URL after deploying_ (e.g. `https://green-basket-frontend.vercel.app`)

## Key Features

- **Hero slider** — 3 grocery-themed slides with autoplay, progress bar, prev/next controls, dots, and smooth Framer Motion transitions.
- **Sticky pill navbar** — logo, center pill navigation with category dropdown, search overlay, mobile menu, and live cart badge.
- **Featured products** — dynamically loaded product cards (API-first with built-in fallback data), skeleton loaders, category/search filtering, and working **Add to Cart**.
- **Special discounts** — coupon-style offer cards with copy-to-clipboard codes.
- **Why Choose GreenBasket** — benefit grid with animated counters/reveal effects.
- **Additional sections** — About, How It Works, Categories, Testimonials, FAQ (accordion), and Newsletter.
- **Cart** — persistent `localStorage` cart store (`useSyncExternalStore`) shared between navbar, hero, and product cards.
- **Auth & Shop routes** — `/login` (tabbed Login/Register with password validation) and `/shop` (search + category filtering).
- **Consistent heading style** — shared `SectionHeading` component (grunge display font, uppercase, leaf eyebrow) used across every section.
- **Modern footer** — brand blurb, link columns, contact info, newsletter, and social icons including the **X** logo.
- **Responsive** — mobile-first breakpoints for phones, tablets, laptops, and wide screens; back-to-top button and reduced-motion friendly animations.

## Environment Variables

Create a `.env.local` (see `.env.example`) for any local overrides:

| Key                  | Required | Description                                                                 |
| -------------------- | -------- | --------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | No      | Base URL of the products API. When unset or unreachable, the site falls back to the bundled sample product catalog. |

> All client-visible configuration is prefixed with `NEXT_PUBLIC_`. MongoDB/database credentials belong on the **backend** only and must never be exposed to the browser — keep them in the server's `.env` (not in this repo).

## Getting Started

```bash
npm install
npm run dev      # development server on http://localhost:3000
npm run lint     # ESLint
npm run build    # production build
npm run start    # serve the production build
```

## npm Packages Used

| Package         | Purpose                                     |
| --------------- | ------------------------------------------- |
| `next`          | App Router framework, routing, image/font optimization |
| `react` / `react-dom` | UI rendering                        |
| `framer-motion` | Viewport reveals, slider transitions, hover motion |
| `tailwindcss`   | Utility-first styling (v4, CSS-first config) |
| `lucide-react`  | Icon set                                    |
| `eslint` / `eslint-config-next` | Linting                    |
| `typescript`    | Type safety                                 |
| `playwright`    | Dev-only tooling used for screenshot verification |

## Project Structure

```
app/            # App Router pages: layout, page.tsx, /shop, /login, globals.css
components/     # Navbar, Hero, section components, ProductCard, Footer, ...
lib/            # data (products/categories/content), cart store, hooks
public/         # Static assets
```
