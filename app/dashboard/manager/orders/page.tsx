"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ClipboardList, Loader2, MapPin } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  DashboardSkeleton,
  EmptyState,
  ErrorBanner,
  PaginationBar,
  PaymentBadge,
  StatusBadge,
} from "@/components/dashboard/ui";
import { formatDateTime, formatMoney } from "@/lib/format";
import { ORDER_STATUSES, STATUS_TRANSITIONS } from "@/lib/rbac";

type ManagerOrder = {
  id: string;
  orderNo: string;
  customer: { id: string; name: string; photoURL?: string } | null;
  items: { name: string; qty: number; unit: string; imageUrl?: string }[];
  itemCount: number;
  total: number;
  delivery: { name: string; phone: string; address: string };
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
};

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (statusFilter) params.set("status", statusFilter);

    fetch(`/api/manager/orders?${params.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          items?: ManagerOrder[];
          total?: number;
          totalPages?: number;
        } | null;
        if (!active) return;
        if (!res.ok || !json?.success) {
          setError(json?.message ?? "Could not load store orders.");
          return;
        }
        setOrders(json.items ?? []);
        setTotal(json.total ?? 0);
        setTotalPages(json.totalPages ?? 1);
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
  }, [page, statusFilter, refreshKey]);

  const updateStatus = async (order: ManagerOrder, nextStatus: string) => {
    setUpdatingId(order.id);
    setError(null);
    setToast(null);
    try {
      const res = await fetch(
        `/api/manager/orders/${encodeURIComponent(order.id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.success) {
        setError(json?.message ?? "Could not update order status.");
        return;
      }

      setToast(`Order ${order.orderNo} updated to ${nextStatus}.`);
      await load();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <DashboardShell
      role="manager"
      title="Manage Orders"
      subtitle="Process orders for your store along the allowed fulfillment workflow."
    >
      {/* Status filter pills */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => {
            setStatusFilter("");
            setPage(1);
          }}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
            statusFilter === ""
              ? "bg-ink-950 text-brand-400"
              : "border border-ink-950/15 bg-white text-ink-700 hover:border-brand-500"
          }`}
        >
          All
        </button>
        {ORDER_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setStatusFilter(status);
              setPage(1);
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              statusFilter === status
                ? "bg-ink-950 text-brand-400"
                : "border border-ink-950/15 bg-white text-ink-700 hover:border-brand-500"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {toast && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3 text-sm font-semibold text-brand-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
          {toast}
        </div>
      )}

      {error && (
        <div className="mb-5">
          <ErrorBanner message={error} onRetry={() => void load()} />
        </div>
      )}

      {loading ? (
        <DashboardSkeleton cards={3} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-7 w-7" />}
          title={statusFilter ? `No ${statusFilter.toLowerCase()} orders` : "No store orders yet"}
          description="Orders containing your store's products will appear here for processing."
        />
      ) : (
        <>
          <div className="space-y-4">
            {orders.map((order) => {
              const allowedNext = STATUS_TRANSITIONS[order.status] ?? [];
              const isBusy = updatingId === order.id;

              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-ink-950/10 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-4 border-b border-ink-950/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base text-ink-950 uppercase sm:text-lg">
                          {order.orderNo}
                        </h2>
                        <StatusBadge status={order.status} />
                        <PaymentBadge status={order.paymentStatus} />
                      </div>
                      <p className="mt-1.5 text-xs text-ink-600">
                        Customer:{" "}
                        <strong className="text-ink-950">
                          {order.customer?.name ?? "Customer"}
                        </strong>{" "}
                        · {formatDateTime(order.createdAt)} · {order.paymentMethod}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-display text-xl text-ink-950">
                        {formatMoney(order.total)}
                      </p>

                      {allowedNext.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {allowedNext.map((nextStatus) => {
                            const isCancel = nextStatus === "Cancelled";
                            return (
                              <button
                                key={nextStatus}
                                type="button"
                                disabled={isBusy}
                                onClick={() => void updateStatus(order, nextStatus)}
                                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition disabled:opacity-50 ${
                                  isCancel
                                    ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                    : "bg-brand-500 text-ink-950 hover:bg-brand-400"
                                }`}
                              >
                                {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                                Mark {nextStatus}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink-600">
                          Final state
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                      <p className="mb-2 text-[11px] font-bold tracking-wider text-ink-600 uppercase">
                        Items ({order.itemCount})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {order.items.map((item, idx) => (
                          <span
                            key={`${order.id}-${idx}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-ink-950/10 bg-cream px-3 py-1 text-xs font-semibold text-ink-900"
                          >
                            <span className="font-bold text-brand-700">
                              {item.qty}×
                            </span>
                            {item.name}
                            <span className="text-ink-600">({item.unit})</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-cream p-3.5 text-xs text-ink-700">
                      <p className="mb-1 flex items-center gap-1 font-bold text-ink-950 uppercase">
                        <MapPin className="h-3.5 w-3.5 text-brand-600" />
                        Ship to
                      </p>
                      <p className="font-semibold text-ink-950">
                        {order.delivery?.name}
                      </p>
                      <p>{order.delivery?.phone}</p>
                      <p className="mt-0.5 leading-relaxed">
                        {order.delivery?.address}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            total={total}
            onChange={setPage}
          />
        </>
      )}
    </DashboardShell>
  );
}
