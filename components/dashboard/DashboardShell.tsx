"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Store,
  User,
  Users,
  X,
} from "lucide-react";
import { logOut, useSession } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { roleLabel, type Role } from "@/lib/rbac";

type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  badge?: number;
};

function getNavItems(role: Role, cartCount: number): NavItem[] {
  if (role === "admin") {
    return [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
      { label: "Manage Managers", href: "/dashboard/admin/managers", icon: Users },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
      { label: "Profile", href: "/dashboard/admin/profile", icon: User },
    ];
  }
  if (role === "manager") {
    return [
      { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard, exact: true },
      { label: "My Store", href: "/dashboard/manager/products", icon: Package },
      { label: "Manage Orders", href: "/dashboard/manager/orders", icon: ClipboardList },
      { label: "Profile", href: "/dashboard/manager/profile", icon: User },
    ];
  }
  return [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard, exact: true },
    { label: "My Orders", href: "/dashboard/customer/orders", icon: ClipboardList },
    {
      label: "My Cart",
      href: "/dashboard/customer/cart",
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : undefined,
    },
    { label: "Profile", href: "/dashboard/customer/profile", icon: User },
  ];
}

function LogoMark() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-brand-400 bg-ink-950">
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-brand-400" fill="none">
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

function Avatar({ name, photo }: { name: string; photo?: string }) {
  if (photo && /^https?:\/\//.test(photo)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photo}
        alt={name}
        className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-brand-400/50"
      />
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-ink-950">
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export default function DashboardShell({
  role,
  title,
  subtitle,
  children,
}: {
  role: Role;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  const { count } = useCart();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const items = getNavItems(role, count);

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logOut();
    router.push("/");
    router.refresh();
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-ink-950 text-white">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <LogoMark />
          <div className="leading-none">
            <p className="font-display text-base tracking-wide text-white uppercase">
              GreenBasket
            </p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.22em] text-brand-400 uppercase">
              {roleLabel(role)}
            </p>
          </div>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Role nav */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.22em] text-white/40 uppercase">
          Workspace
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                active
                  ? "bg-brand-500 text-ink-950 shadow-sm"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active
                      ? "bg-ink-950 text-brand-400"
                      : "bg-brand-500 text-ink-950"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="pt-5">
          <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.22em] text-white/40 uppercase">
            Storefront
          </p>
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/65 transition hover:bg-white/10 hover:text-white"
          >
            <Store className="h-4 w-4 shrink-0" />
            Home
          </Link>
          <Link
            href="/shop"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/65 transition hover:bg-white/10 hover:text-white"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            Browse Shop
          </Link>
        </div>
      </nav>

      {/* Bottom user card */}
      <div className="border-t border-white/10 p-4">
        {session && (
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
            <Avatar name={session.name} photo={session.photo} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {session.name}
              </p>
              <p className="truncate text-[11px] text-white/50">
                {session.email}
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition hover:border-red-400/60 hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-64 lg:shrink-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex bg-ink-950/75 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 max-w-[85vw] shadow-2xl"
            >
              {renderSidebarContent(() => setSidebarOpen(false))}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-40 border-b border-ink-950/10 bg-white/95 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open sidebar"
                onClick={() => setSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink-950/15 bg-cream text-ink-950 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg text-ink-950 uppercase sm:text-2xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-ink-600 sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/shop"
                className="hidden items-center gap-1.5 rounded-full border border-ink-950/15 bg-cream px-4 py-2 text-xs font-bold text-ink-950 transition hover:border-brand-500 sm:inline-flex"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-brand-600" />
                Shop
              </Link>
              {session && (
                <Link
                  href={`/dashboard/${role === "user" ? "customer" : role}/profile`}
                  className="inline-flex items-center gap-2 rounded-full border border-ink-950/10 bg-cream py-1 pr-3 pl-1 transition hover:border-brand-500"
                >
                  <Avatar name={session.name} photo={session.photo} />
                  <span className="hidden text-xs font-bold text-ink-950 sm:inline">
                    {session.name.split(" ")[0]}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Page body */}
        <div className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}
