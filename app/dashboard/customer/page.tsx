"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  ShoppingBag,
  User,
  XCircle,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  DashboardSkeleton,
  EmptyState,
  ErrorBanner,
  PaymentBadge,
  StatCard,
  StatusBadge,
} from "@/components/dashboard/ui";
import { useSession } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { formatDate, formatMoney } from "@/lib/format";

type RecentOrder = {
  id: string;
  orderNo: string;
  storeName: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  total: number;
  createdAt: string;
  items: { name: string; qty: number; imageUrl?: string }[];
};

type CustomerStats = {
  total: number;
  pending: number;
  completed: number;
  cancelled: number;
  recentOrders: RecentOrder[];
};

export default function CustomerOverviewPage() {
  const session = useSession();
  const { count: cartCount } = useCart();

  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/customer/stats", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          stats?: CustomerStats;
        } | null;
        if (!active) return;
        if (!res.ok || !json?.success || !json.stats) {
          setError(json?.message ?? "Could not load your dashboard summary.");
          return;
        }
        setStats(json.stats);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Could not reach the server. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <DashboardShell
      role="user"
      title={`Welcome, ${session?.name?.split(" ")[0] ?? "Shopper"}`}
      subtitle="Track your orders, manage your cart, and keep your profile up to date."
    >
      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={() => void load()} />
        </div>
      )}

      {loading ? (
        <DashboardSkeleton cards={4} />
      ) : (
        <div className="space-y-8">
          {/* KPI Stats (CUS-1) */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={stats?.total ?? 0}
              hint="All-time orders placed"
              icon={<ClipboardList className="h-5 w-5" />}
              tone="default"
            />
            <StatCard
              label="Active Orders"
              value={stats?.pending ?? 0}
              hint="Pending through out for delivery"
              icon={<Clock className="h-5 w-5" />}
              tone="amber"
            />
            <StatCard
              label="Completed"
              value={stats?.completed ?? 0}
              hint="Delivered to your door"
              icon={<CheckCircle2 className="h-5 w-5" />}
              tone="brand"
            />
            <StatCard
              label="Cancelled"
              value={stats?.cancelled ?? 0}
              hint="Cancelled before dispatch"
              icon={<XCircle className="h-5 w-5" />}
              tone="red"
            />
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/shop"
              className="group flex items-center justify-between rounded-2xl border border-ink-950/10 bg-ink-950 p-5 text-white transition hover:border-brand-400"
            >
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-brand-400 uppercase">
                  Fresh groceries
                </p>
                <p className="mt-1 font-display text-lg uppercase">Browse Shop</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-ink-950 transition group-hover:translate-x-0.5">
                <ArrowRight className="h-5 w-5" />
              </span>
            </Link>

            <Link
              href="/dashboard/customer/cart"
              className="group flex items-center justify-between rounded-2xl border border-ink-950/10 bg-white p-5 transition hover:border-brand-500"
            >
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
                  In your basket
                </p>
                <p className="mt-1 font-display text-lg text-ink-950 uppercase">
                  {cartCount} {cartCount === 1 ? "Item" : "Items"} in Cart
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <ShoppingBag className="h-5 w-5" />
              </span>
            </Link>

            <Link
              href="/dashboard/customer/profile"
              className="group flex items-center justify-between rounded-2xl border border-ink-950/10 bg-white p-5 transition hover:border-brand-500 sm:col-span-2 lg:col-span-1"
            >
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
                  Account
                </p>
                <p className="mt-1 font-display text-lg text-ink-950 uppercase">
                  Edit Profile
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-950/5 text-ink-900">
                <User className="h-5 w-5" />
              </span>
            </Link>
          </div>

          {/* Recent Orders */}
          <section className="rounded-2xl border border-ink-950/10 bg-white p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg text-ink-950 uppercase">
                  Recent Orders
                </h2>
                <p className="mt-0.5 text-xs text-ink-600">
                  Your 5 latest orders and live delivery status.
                </p>
              </div>
              <Link
                href="/dashboard/customer/orders"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 uppercase hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {!stats || stats.recentOrders.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-7 w-7" />}
                title="No orders yet"
                description="Once you place your first grocery order, you'll be able to track its progress right here."
                actionLabel="Start shopping"
                actionHref="/shop"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink-950/10 text-[11px] font-bold tracking-wider text-ink-600 uppercase">
                      <th className="py-3 pr-4">Order</th>
                      <th className="py-3 pr-4">Store</th>
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">Payment</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-950/5">
                    {stats.recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-cream/60">
                        <td className="py-3.5 pr-4 font-bold text-ink-950">
                          {order.orderNo}
                        </td>
                        <td className="py-3.5 pr-4 text-ink-700">
                          {order.storeName || "—"}
                        </td>
                        <td className="py-3.5 pr-4 text-ink-600">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <PaymentBadge status={order.paymentStatus} />
                        </td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="py-3.5 text-right font-bold text-ink-950">
                          {formatMoney(order.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
