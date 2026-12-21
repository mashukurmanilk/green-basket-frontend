"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  MapPin,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { logOut, restoreSession, useSession } from "@/lib/auth";
import { dashboardPathForRole, roleLabel } from "@/lib/rbac";
import { useCategories } from "@/lib/use-categories";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

function LogoMark() {
  return (
    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-brand-400 bg-ink-950">
      <svg viewBox="0 0 24 24" className="h-6 w-6 text-brand-400" fill="none">
        <path
          d="M12 21c-4.5 0-7-2.8-7-7 0-4.2 3.4-8.5 9-11 .3-.1.6.2.5.5C13.4 6.9 12 9 12 11c0 1.4.6 2.4 1.6 3M12 21c4.5 0 7-2.8 7-7 0-1.6-.5-3.2-1.3-4.6"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M12 21v-6"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function SessionAvatar({ name }: { name: string }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[11px] font-bold text-ink-950">
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const session = useSession();
  const { categories } = useCategories();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const dashboardHref = session ? dashboardPathForRole(session.role) : "/login";

  const onHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The cookie is httpOnly — reconcile the rendered session with it on load.
  useEffect(() => {
    void restoreSession();
  }, []);

  const handleLogout = async () => {
    closeOverlays();
    await logOut();
    router.push("/");
    router.refresh();
  };

  useEffect(() => {
    document.body.style.overflow = searchOpen || mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [searchOpen, mobileOpen]);

  const closeOverlays = () => {
    setMobileOpen(false);
    setCategoriesOpen(false);
    setProfileOpen(false);
    setSearchOpen(false);
  };

  const resolveHref = (href: string) => {
    if (href.startsWith("#")) return onHome ? href : `/${href}`;
    return href;
  };

  const submitSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-white/5 bg-ink-950/95 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.6)] backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
          {/* Brand */}
          <Link href="/" className="group flex items-center gap-3">
            <LogoMark />
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg tracking-wide text-white uppercase sm:text-xl">
                GreenBasket
              </span>
              <span className="mt-1 text-[10px] font-semibold tracking-[0.3em] text-brand-400 uppercase">
                Fresh Groceries
              </span>
            </span>
          </Link>

          {/* Center pill navigation (desktop) */}
          <nav
            className="hidden items-center gap-1 rounded-full border border-white/10 bg-black/55 p-1.5 pl-2 backdrop-blur-md lg:flex"
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              aria-label="Browse categories"
              aria-expanded={categoriesOpen}
              onClick={() => setCategoriesOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-ink-950 transition hover:bg-brand-400"
            >
              <LayoutGrid className="h-4 w-4" strokeWidth={2.5} />
            </button>

            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={resolveHref(link.href)}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive(link.href)
                    ? "text-brand-400"
                    : "text-white/85 hover:text-brand-400"
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-500"
                  />
                )}
              </Link>
            ))}

            {session && (
              <Link
                href={dashboardHref}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive("/dashboard")
                    ? "text-brand-400"
                    : "text-white/85 hover:text-brand-400"
                }`}
              >
                Dashboard
              </Link>
            )}

            <button
              type="button"
              aria-label="Search products"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-ink-950 transition hover:bg-brand-400"
            >
              <Search className="h-4 w-4" strokeWidth={2.5} />
            </button>

            {/* Categories dropdown */}
            <AnimatePresence>
              {categoriesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute top-full left-1/2 mt-3 w-[min(560px,90vw)] -translate-x-1/2 rounded-2xl border border-white/10 bg-ink-900 p-4 shadow-2xl"
                >
                  <p className="mb-3 px-1 text-xs font-bold tracking-[0.2em] text-brand-400 uppercase">
                    Shop by category
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat.name}
                        href={`/shop?category=${encodeURIComponent(cat.name)}`}
                        onClick={closeOverlays}
                        className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-white/85 transition hover:bg-white/5 hover:text-brand-400"
                      >
                        {cat.name}
                        <span className="text-xs text-white/40">
                          {cat.count}
                        </span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/cart"
              onClick={closeOverlays}
              aria-label={`Cart with ${count} items`}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-brand-400 hover:text-brand-400"
            >
              <ShoppingBag className="h-5 w-5" />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-ink-950"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {session ? (
              <div
                className="relative hidden sm:block"
                onMouseLeave={() => setProfileOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  aria-expanded={profileOpen}
                  aria-label="Open profile menu"
                  className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-sm font-semibold text-white transition hover:border-brand-400"
                >
                  <SessionAvatar name={session.name} />
                  <span className="max-w-24 truncate">
                    {session.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-white/60 transition ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-white/10 bg-ink-900 p-2 shadow-2xl"
                    >
                      <div className="border-b border-white/10 px-3 py-2.5">
                        <p className="truncate text-sm font-bold text-white">
                          {session.name}
                        </p>
                        <p className="truncate text-xs text-white/50">
                          {session.email}
                        </p>
                        <span className="mt-1.5 inline-flex rounded-full bg-brand-500/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-brand-400 uppercase">
                          {roleLabel(session.role)}
                        </span>
                      </div>

                      <div className="py-1.5">
                        <Link
                          href={dashboardHref}
                          onClick={closeOverlays}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-white/85 transition hover:bg-white/5 hover:text-brand-400"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </Link>
                        {session.role === "user" && (
                          <Link
                            href="/dashboard/customer/orders"
                            onClick={closeOverlays}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-white/85 transition hover:bg-white/5 hover:text-brand-400"
                          >
                            <ClipboardList className="h-4 w-4" />
                            My Orders
                          </Link>
                        )}
                        <Link
                          href={`${dashboardHref}/profile`}
                          onClick={closeOverlays}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-white/85 transition hover:bg-white/5 hover:text-brand-400"
                        >
                          <User className="h-4 w-4" />
                          Profile
                        </Link>
                      </div>

                      <div className="border-t border-white/10 pt-1.5">
                        <button
                          type="button"
                          onClick={() => void handleLogout()}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/15"
                        >
                          <LogOut className="h-4 w-4" />
                          Log out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={closeOverlays}
                className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-brand-400 hover:bg-brand-500 hover:text-ink-950 sm:flex"
              >
                Log In
                <User className="h-4 w-4 text-brand-400 group-hover:text-ink-950" />
              </Link>
            )}

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-ink-950/95 backdrop-blur-md lg:hidden"
          >
            <div className="flex items-center justify-between px-4 py-4 sm:px-6">
              <span className="font-display text-lg tracking-wide text-white uppercase">
                GreenBasket
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 px-4 sm:px-6">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <Link
                    href={resolveHref(link.href)}
                    onClick={closeOverlays}
                    className={`block border-b border-white/10 py-4 font-display text-2xl uppercase ${
                      isActive(link.href)
                        ? "text-brand-400"
                        : "text-white hover:text-brand-400"
                    }`}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-3 px-4 sm:px-6">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(true);
                }}
                className="flex items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3.5 font-semibold text-ink-950"
              >
                <Search className="h-4 w-4" /> Search products
              </button>
              {session ? (
                <>
                  <div className="flex items-center justify-between gap-3 rounded-full border border-white/20 px-5 py-3.5 text-sm font-semibold text-white">
                    <span className="flex min-w-0 items-center gap-2">
                      <SessionAvatar name={session.name} />
                      <span className="truncate">{session.name}</span>
                    </span>
                    <span className="shrink-0 text-xs text-brand-400">
                      {roleLabel(session.role)}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={closeOverlays}
                    className="flex items-center justify-center gap-2 rounded-full border border-brand-400/50 bg-white/5 px-5 py-3.5 font-semibold text-white"
                  >
                    <LayoutDashboard className="h-4 w-4 text-brand-400" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3.5 font-semibold text-ink-950"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={closeOverlays}
                  className="flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3.5 font-semibold text-white"
                >
                  <User className="h-4 w-4 text-brand-400" /> Log In
                </Link>
              )}
              <div className="mt-4 flex flex-col gap-2 text-sm text-white/70">
                <a
                  href="tel:+18005550199"
                  className="flex items-center gap-2 hover:text-brand-400"
                >
                  <Phone className="h-4 w-4 text-brand-400" /> +1 (800)
                  555-0199
                </a>
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-brand-400" /> 1247 Market
                  Street, Green City
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-start justify-center bg-ink-950/85 px-4 pt-32 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <motion.form
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={submitSearch}
              className="flex w-full max-w-2xl items-center gap-3 rounded-full border border-white/15 bg-ink-900 p-2 pl-6 shadow-2xl"
            >
              <Search className="h-5 w-5 shrink-0 text-brand-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search fruits, dairy, pantry staples…"
                className="min-w-0 flex-1 bg-transparent py-3 text-white outline-none placeholder:text-white/40"
              />
              <button
                type="submit"
                className="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
              >
                Search
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
