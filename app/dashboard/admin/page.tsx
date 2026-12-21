"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  DollarSign,
  Package,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  DashboardSkeleton,
  ErrorBanner,
  MiniBarChart,
  StatCard,
} from "@/components/dashboard/ui";
import { formatMoney, formatShortDay } from "@/lib/format";

type AdminStats = {
  totalCustomers: number;
  totalManagers: number;
  totalAdmins: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  ordersPerDay: { date: string; count: number }[];
  lowStockProducts: number;
  outOfStockProducts: number;
};

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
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
    fetch("/api/admin/stats", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          stats?: AdminStats;
        } | null;
        if (!active) return;
        if (!res.ok || !json?.success || !json.stats) {
          setError(json?.message ?? "Could not load platform analytics.");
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

  const dailyData =
    stats?.ordersPerDay.map((entry) => ({
      label: formatShortDay(entry.date),
      value: entry.count,
      hint: `${entry.count} order${entry.count === 1 ? "" : "s"}`,
    })) ?? [];

  const breakdownData = stats
    ? [
        { label: "Active / Pending", value: stats.pendingOrders },
        { label: "Delivered", value: stats.deliveredOrders },
        { label: "Cancelled", value: stats.cancelledOrders },
      ]
    : [];

  return (
    <DashboardShell
      role="admin"
      title="Admin Overview"
      subtitle="Platform-wide users, stores, orders, and paid payment revenue."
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
          {/* Platform Entities (ADM-1) */}
          <section>
            <h2 className="mb-3 text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
              Marketplace Directory
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Customers"
                value={stats?.totalCustomers ?? 0}
                hint="Registered shopper accounts"
                icon={<Users className="h-5 w-5" />}
                tone="default"
              />
              <StatCard
                label="Store Managers"
                value={stats?.totalManagers ?? 0}
                hint={`${stats?.totalAdmins ?? 0} admin account(s)`}
                icon={<UserCheck className="h-5 w-5" />}
                tone="blue"
              />
              <StatCard
                label="Stores"
                value={stats?.totalStores ?? 0}
                hint="Auto-provisioned on signup"
                icon={<Store className="h-5 w-5" />}
                tone="brand"
              />
              <StatCard
                label="Products"
                value={stats?.totalProducts ?? 0}
                hint={`${stats?.lowStockProducts ?? 0} low · ${stats?.outOfStockProducts ?? 0} out`}
                icon={<Package className="h-5 w-5" />}
                tone="amber"
              />
            </div>
          </section>

          {/* Orders & Revenue */}
          <section>
            <h2 className="mb-3 text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
              Orders & Revenue
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Orders"
                value={stats?.totalOrders ?? 0}
                hint={`${stats?.cancelledOrders ?? 0} cancelled`}
                icon={<ClipboardList className="h-5 w-5" />}
                tone="default"
              />
              <StatCard
                label="Pending / Active"
                value={stats?.pendingOrders ?? 0}
                hint="Orders currently in progress"
                icon={<Clock className="h-5 w-5" />}
                tone="amber"
              />
              <StatCard
                label="Delivered Orders"
                value={stats?.deliveredOrders ?? 0}
                hint="Completed successfully"
                icon={<CheckCircle2 className="h-5 w-5" />}
                tone="brand"
              />
              <StatCard
                label="Total Revenue"
                value={formatMoney(stats?.totalRevenue ?? 0)}
                hint="From Paid payments only"
                icon={<DollarSign className="h-5 w-5" />}
                tone="brand"
              />
            </div>
          </section>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <MiniBarChart
              title="Orders per Day (Last 14 Days)"
              subtitle="Daily order volume aggregated from MongoDB."
              data={dailyData}
              emptyText="No orders recorded in the last 14 days."
            />
            <MiniBarChart
              title="Order Status Breakdown"
              subtitle="Distribution of active, delivered, and cancelled orders."
              data={breakdownData}
              emptyText="No orders yet."
            />
          </div>

          {/* Alerts + Quick links */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/dashboard/admin/managers"
              className="group flex items-center justify-between rounded-2xl border border-ink-950/10 bg-ink-950 p-5 text-white transition hover:border-brand-400"
            >
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-brand-400 uppercase">
                  Governance
                </p>
                <p className="mt-1 font-display text-lg uppercase">
                  Manage Managers
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-ink-950 transition group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/dashboard/admin/transactions"
              className="group flex items-center justify-between rounded-2xl border border-ink-950/10 bg-white p-5 transition hover:border-brand-500"
            >
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
                  Finance
                </p>
                <p className="mt-1 font-display text-lg text-ink-950 uppercase">
                  View Transactions
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <CreditCard className="h-5 w-5" />
              </span>
            </Link>

            <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:col-span-2 lg:col-span-1">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-amber-800 uppercase">
                  Stock Watch
                </p>
                <p className="mt-1 text-sm font-bold text-amber-950">
                  {stats?.lowStockProducts ?? 0} low stock ·{" "}
                  {stats?.outOfStockProducts ?? 0} out of stock
                </p>
              </div>
              <AlertTriangle className="h-6 w-6 shrink-0 text-amber-600" />
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
