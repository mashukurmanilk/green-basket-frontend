<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project shape

- Single Next.js 16.5.3 App Router app (no workspaces/monorepo): `app/` routes, `components/` UI, `lib/` data + client stores. Path alias `@/*` → repo root (tsconfig).
- Requirement doc lives **outside** the repo at `d:\projects\green-basket\Assignment-10_CAT_0007.md` (3 hero sliders, featured products with Add to Cart, ≥2 sections, responsive, README, env-var config, **≥20 meaningful commits**). Check it before deciding something is unnecessary.
- Entry: `app/page.tsx` composes the landing page sections in order; `app/layout.tsx` wires fonts, metadata, `CartProvider`, `Navbar`, `Footer`, `BackToTop`.

## Commands

```bash
npm run dev      # dev server (rewrites the AGENTS.md marker blocks above)
npm run build    # production build — also runs the TypeScript check
npm run start    # serve the build (default :3000)
npm run lint     # eslint (flat config, eslint-config-next)
npx tsc --noEmit # standalone typecheck (no npm script; ~30s)
```

- No test suite exists. Verification is visual: `SHOT_DIR=<dir> node _shot.mjs` (Playwright screenshots of every section, shop, login, mobile).
- Order before committing: `npm run lint` → `npm run build`. Both must pass; all four routes (`/`, `/shop`, `/login`, `/_not-found`) prerender static.
- `npm run start` fails silently if the port is occupied — kill the old listener first (`netstat -ano | findstr :3000`).

## Next.js 16 gotchas (this project hits all of them)

- `cacheComponents: true` in `next.config.ts`: any component calling `useSearchParams()` must be inside a `<Suspense>` boundary in its page, or the build errors/falls back. Working examples: `app/login/page.tsx`, `app/shop/page.tsx`.
- `next.config.ts` is **not** hot-reloaded. After editing `images.remotePatterns`, restart the server or you keep the old allowlist.
- Image hosts are allowlisted exactly: `images.unsplash.com`, `plus.unsplash.com`, `randomuser.me`, `www.pinterest.com`, `cdn.dummyjson.com` (product photos). A *subdomain difference* (`www.` vs bare) fails the check. Also: a Pinterest **pin page URL returns HTML**, not an image — allowlisting it still yields a broken `next/image`; use a direct image URL instead.
- `new Date()` cannot run during prerender → dynamic year lives in `components/CopyrightYear.tsx` (client, `useSyncExternalStore` with a build-time server snapshot).
- `lucide-react@1.x` no longer exports brand icons (Facebook/Instagram/X) — the footer socials are hand-written inline SVGs in `components/Footer.tsx`.

## Styling conventions

- Tailwind **v4, CSS-first**: there is no `tailwind.config`. Design tokens are in `app/globals.css` `@theme` — `brand-50…900` (lime greens), `ink-600…950` (near-black), `cream`. Use these, not arbitrary hex.
- Fonts: Archivo Black → `font-display` / `.heading-grunge`; Inter → default `font-sans`. Both registered in `app/layout.tsx` via `next/font/google`.
- Section headings must stay consistent: use `components/SectionHeading.tsx` (uppercase display + leaf eyebrow) for every new section.
- The navbar is **transparent at the top with white text** and only gets a dark background after scroll. Every page therefore needs a dark band behind it (hero, `bg-ink-950` page headers, login backdrop). Put a light background on a page and the navbar disappears.

## Data and client state

- `lib/data.ts`: `fetchProducts()` / `fetchCategories()` read `NEXT_PUBLIC_API_URL` and **silently fall back to `sampleProducts`** on any error/empty env. Seeing sample data + skeletons is normal — don't debug a "missing" API. Categories are DB-driven everywhere (`useCategories()` with static fallback + curated per-slug images/blurbs in this file). Only env var in use (see `.env.example`); credentials belong to the backend, never this repo.
- `lib/cart.tsx` (cart) and `lib/auth.ts` (session) are module-level `useSyncExternalStore` stores, **not** React context state. Follow that pattern for new shared client state — `react-hooks/set-state-in-effect` is enforced by lint, so hydrate inside `subscribe()` instead of `useEffect`. The cart is **server-backed while signed in** (mirrored to `/api/cart/*` proxies, MongoDB is the source of truth); localStorage is only the guest/offline cache, cleared on sign-out.
- Auth is **wired to the backend**: `components/AuthCard.tsx` POSTs to `/api/auth/{login,register}` → route handlers in `app/api/auth/*` call the Express API (`NEXT_PUBLIC_API_URL`) and mint an httpOnly `gb_session` cookie (`lib/session.ts`, secret = `JWT_SECRET` in `.env`) that **wraps the backend's own JWT**. `/api/auth/me` re-validates that token against the backend on every page load (401/403 → session destroyed, backend down → 503, client keeps its localStorage mirror). Cart calls go through `lib/proxy.ts` `proxyAuthed()` (session required → Bearer forwarded → cookie destroyed on 401/403). `lib/auth.ts` stays the client mirror (`useSession`/`restoreSession`/`logOut`); `lib/api.ts` is the server-side backend client — never import it from a client component. Database credentials are only ever read by the backend.

## Repo hygiene

- Keep the two `<!-- BEGIN:… -->` marker blocks in this file intact and committed; `next dev` regenerates them.
- Verification scripts (`_shot.mjs`) and screenshots belong outside the final diff — screenshots go to a temp dir via `SHOT_DIR`, never into `public/`.
