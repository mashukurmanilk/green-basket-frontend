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
- **Cart** — server-backed cart while signed in (kept in sync through `/api/cart/*` proxies, persisted in MongoDB), with a `localStorage` guest/offline cache and a one-time upload of the guest cart at sign-in.
- **Auth & Shop routes** — `/login` (tabbed Login/Register with password validation, wired to the backend) and `/shop` (search + category filtering).
- **Real authentication** — register/login proxy through `app/api/auth/*` to the GreenBasket API; the session is a signed JWT cookie validated against the backend on every page load (see [Authentication](#authentication)).
- **Consistent heading style** — shared `SectionHeading` component (grunge display font, uppercase, leaf eyebrow) used across every section.
- **Modern footer** — brand blurb, link columns, contact info, newsletter, and social icons including the **X** logo.
- **Responsive** — mobile-first breakpoints for phones, tablets, laptops, and wide screens; back-to-top button and reduced-motion friendly animations.

## Environment Variables

Create a `.env.local` (see `.env.example`) for any local overrides:

| Key                  | Required | Description                                                                 |
| -------------------- | -------- | --------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | No      | Base URL of the **backend** API, e.g. `http://localhost:8000/api` (used for products, categories, auth and cart). When unset or unreachable, the site falls back to the bundled sample product catalog. |
| `JWT_SECRET`         | For auth | Server-side secret that signs/verifies the `gb_session` cookie. Never add a `NEXT_PUBLIC_` prefix to it. |

> All client-visible configuration is prefixed with `NEXT_PUBLIC_`. MongoDB/database credentials belong on the **backend** only and must never be exposed to the browser — the frontend talks to the database exclusively through the backend API.

## Authentication

The browser never handles a raw token. Sign-in flows through same-origin route handlers, and the backend validates every session:

```
AuthCard ──POST /api/auth/login ──▶ app/api/auth/login ──▶ backend /api/auth/login (MongoDB)
                                       │  backend returns a JWT
                                       ▼
                              httpOnly cookie: gb_session  (frontend JWT wrapping the backend JWT)
                                       │
Navbar ──GET /api/auth/me ◀── app/api/auth/me ── verifies cookie, then GET /auth/me (Bearer)
                                    ├── 401/403 from the backend → session destroyed
                                    ├── backend unreachable      → 503 (client keeps localStorage mirror)
                                    └── profile/role changed     → cookie re-signed with fresh data
```

- `lib/session.ts` — signs/verifies the `gb_session` cookie (`getSession`, `createSession`, `destroySession`); the claims carry the backend JWT (`token`) used for all server-side calls.
- `lib/api.ts` — server-side client for the backend plus the API-user → `Session` mapping.
- `app/api/auth/{login,register,logout,me}/route.ts` — the four endpoints the UI calls.
- `app/api/cart/*` + `lib/proxy.ts` — authenticated cart proxies (server as source of truth; the session cookie is destroyed on a 401/403 from the backend).
- `lib/auth.ts` — the client store components render from (`useSession`, `restoreSession`, `logOut`); it mirrors the cookie into `localStorage` for a fast first paint and reconciles against `/api/auth/me` on every page load.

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
| `jsonwebtoken`  | Signs and verifies the httpOnly session cookie (server-side) |
| `eslint` / `eslint-config-next` | Linting                    |
| `typescript`    | Type safety                                 |
| `playwright`    | Dev-only tooling used for screenshot verification |

## Project Structure

```
app/            # App Router pages: layout, page.tsx, /shop, /login, globals.css
app/api/auth/   # Route handlers: login, register, logout, me (cookie session)
app/api/cart/   # Route handlers: cart, items, items/[productId] (server-backed cart)
components/     # Navbar, Hero, section components, ProductCard, Footer, ...
lib/            # data (products/categories/content), cart/auth stores, session/api/proxy helpers
public/         # Static assets
```
