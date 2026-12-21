"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Package,
  PackageCheck,
  PackageX,
  Store,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  DashboardSkeleton,
  EmptyState,
  ErrorBanner,
  MiniBarChart,
  PaymentBadge,
  StatCard,
  StatusBadge,
} from "@/components/dashboard/ui";
import { formatDate, formatMoney } from "@/lib/format";

type ManagerStats = {
  products: {
    total: number;
    available: number;
    lowStock: number;
    outOfStock: number;
    inactive: number;
  };
  orders: {
    total: number;
    pending: number;
    completed: number;
    cancelled: number;
    byStatus: Record<string, number>;
  };
  totalSales: number;
  paidOrders: number;
  topProducts: {
    productId: string;
    name: string;
    unitsSold: number;
    revenue: number;
  }[];
  recentOrders: {
    id: string;
    orderNo: string;
    customer: { name: string; photoURL?: string } | null;
    total: number;
    itemCount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }[];
};

export default function ManagerOverviewPage() {
  const [stats, setStats] = useState<ManagerStats | null>(null);
  const [storeName, setStoreName] = useState<string>("My Store");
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
    fetch("/api/manager/stats", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          stats?: ManagerStats;
          store?: { id: string; name: string };
        } | null;
        if (!active) return;
        if (!res.ok || !json?.success || !json.stats) {
          setError(json?.message ?? "Could not load store overview.");
          return;
        }
        setStats(json.stats);
        if (json.store?.name) setStoreName(json.store.name);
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

  const orderStatusData = stats
    ? Object.entries(stats.orders.byStatus).map(([label, value]) => ({
        label,
        value,
      }))
    : [];

  const topProductData =
    stats?.topProducts.map((p) => ({
      label: p.name,
      value: p.unitsSold,
      hint: `${p.unitsSold} sold · ${formatMoney(p.revenue)}`,
    })) ?? [];

  return (
    <DashboardShell
      role="manager"
      title={storeName}
      subtitle="Monitor your inventory health, fulfill orders, and track store sales."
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
          {/* Store action banner */}
          <div className="flex flex-col gap-4 rounded-2xl bg-ink-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-ink-950">
                <Store className="h-6 w-6" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] text-brand-400 uppercase">
                  Active Storefront
                </p>
                <p className="mt-0.5 font-display text-xl uppercase">{storeName}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/manager/products"
                className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-xs font-bold text-ink-950 uppercase transition hover:bg-brand-400"
              >
                Manage Products <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/manager/orders"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-bold text-white uppercase transition hover:border-brand-400 hover:text-brand-400"
              >
                Manage Orders
              </Link>
            </div>
          </div>

          {/* Product KPIs (MGR-1) */}
          <section>
            <h2 className="mb-3 text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
              Inventory Breakdown
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Products"
                value={stats?.products.total ?? 0}
                hint={`${stats?.products.inactive ?? 0} hidden / inactive`}
                icon={<Package className="h-5 w-5" />}
                tone="default"
              />
              <StatCard
                label="Available"
                value={stats?.products.available ?? 0}
                hint="Healthy stock levels"
                icon={<PackageCheck className="h-5 w-5" />}
                tone="brand"
              />
              <StatCard
                label="Low Stock"
                value={stats?.products.lowStock ?? 0}
                hint="5 or fewer units left"
                icon={<AlertTriangle className="h-5 w-5" />}
                tone="amber"
              />
              <StatCard
                label="Out of Stock"
                value={stats?.products.outOfStock ?? 0}
                hint="Restock needed"
                icon={<PackageX className="h-5 w-5" />}
                tone="red"
              />
            </div>
          </section>

          {/* Order & Sales KPIs */}
          <section>
            <h2 className="mb-3 text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
              Orders & Revenue
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Orders"
                value={stats?.orders.total ?? 0}
                hint={`${stats?.orders.cancelled ?? 0} cancelled`}
                icon={<ClipboardList className="h-5 w-5" />}
                tone="default"
              />
              <StatCard
                label="Pending / Active"
                value={stats?.orders.pending ?? 0}
                hint="Require fulfillment"
                icon={<Clock className="h-5 w-5" />}
                tone="amber"
              />
              <StatCard
                label="Completed Orders"
                value={stats?.orders.completed ?? 0}
                hint="Delivered to customers"
                icon={<CheckCircle2 className="h-5 w-5" />}
                tone="brand"
              />
              <StatCard
                label="Total Sales (Paid)"
                value={formatMoney(stats?.totalSales ?? 0)}
                hint={`${stats?.paidOrders ?? 0} paid order(s)`}
                icon={<DollarSign className="h-5 w-5" />}
                tone="blue"
              />
            </div>
          </section>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <MiniBarChart
              title="Orders by Status"
              subtitle="Live count from your store's order pipeline."
              data={orderStatusData}
              emptyText="No orders received yet."
            />
            <MiniBarChart
              title="Top Selling Products"
              subtitle="Ranked by total units sold (excluding cancelled orders)."
              data={topProductData}
              emptyText="No sales data yet."
            />
          </div>

          {/* Recent orders */}
          <section className="rounded-2xl border border-ink-950/10 bg-white p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg text-ink-950 uppercase">
                  Recent Store Orders
                </h2>
                <p className="mt-0.5 text-xs text-ink-600">
                  Latest orders placed at {storeName}.
                </p>
              </div>
              <Link
                href="/dashboard/manager/orders"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 uppercase hover:underline"
              >
                Manage all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {!stats || stats.recentOrders.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-7 w-7" />}
                title="No orders yet"
                description="When customers order items from your store, they'll appear here for confirmation and dispatch."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-ink-950/10 text-[11px] font-bold tracking-wider text-ink-600 uppercase">
                      <th className="py-3 pr-4">Order</th>
                      <th className="py-3 pr-4">Customer</th>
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
                          {order.customer?.name ?? "Customer"}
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
