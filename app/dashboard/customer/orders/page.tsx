"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  MapPin,
  Store,
  XCircle,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  ConfirmModal,
  DashboardSkeleton,
  EmptyState,
  ErrorBanner,
  OrderProgress,
  PaginationBar,
  PaymentBadge,
  StatusBadge,
} from "@/components/dashboard/ui";
import { formatDateTime, formatMoney } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/rbac";

type OrderItem = {
  name: string;
  qty: number;
  unit: string;
  price: number;
  discountPrice?: number | null;
  imageUrl?: string;
};

type CustomerOrder = {
  id: string;
  orderNo: string;
  storeName: string;
  items: OrderItem[];
  pricing: { subtotal: number; discount: number; delivery: number; total: number };
  total: number;
  delivery: { name: string; phone: string; address: string };
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  canCancel: boolean;
  createdAt: string;
};

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CustomerOrder | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (statusFilter) params.set("status", statusFilter);

    fetch(`/api/orders/my?${params.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          items?: CustomerOrder[];
          total?: number;
          totalPages?: number;
        } | null;
        if (!active) return;
        if (!res.ok || !json?.success) {
          setError(json?.message ?? "Could not load your orders.");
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

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setError(null);
    setToast(null);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(cancelTarget.id)}/cancel`,
        { method: "PATCH" },
      );
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.success) {
        setError(json?.message ?? "Could not cancel the order.");
        return;
      }

      setToast(`Order ${cancelTarget.orderNo} cancelled.`);
      setCancelTarget(null);
      await load();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardShell
      role="user"
      title="My Orders"
      subtitle="Review past purchases, track live delivery status, or cancel pending orders."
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
          title={statusFilter ? `No ${statusFilter.toLowerCase()} orders` : "No orders yet"}
          description={
            statusFilter
              ? "Try switching the status filter to see your other orders."
              : "Browse our fresh groceries and place your first order today."
          }
          actionLabel={statusFilter ? "Show all orders" : "Browse shop"}
          actionHref={statusFilter ? undefined : "/shop"}
          onAction={
            statusFilter
              ? () => {
                  setStatusFilter("");
                  setPage(1);
                }
              : undefined
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-ink-950/10 bg-white p-5 shadow-[0_2px_14px_-10px_rgba(10,14,11,0.28)] sm:p-6"
              >
                <div className="flex flex-col gap-4 border-b border-ink-950/10 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base text-ink-950 uppercase sm:text-lg">
                        {order.orderNo}
                      </h2>
                      <StatusBadge status={order.status} />
                      <PaymentBadge status={order.paymentStatus} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-600">
                      <span className="inline-flex items-center gap-1 font-semibold text-ink-900">
                        <Store className="h-3.5 w-3.5 text-brand-600" />
                        {order.storeName || "Store"}
                      </span>
                      <span>{formatDateTime(order.createdAt)}</span>
                      <span>{order.paymentMethod}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                    <p className="font-display text-xl text-ink-950">
                      {formatMoney(order.total)}
                    </p>
                    {order.canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(order)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="py-4">
                  <OrderProgress status={order.status} />
                </div>

                {/* Items + delivery */}
                <div className="grid gap-4 pt-2 lg:grid-cols-3">
                  <ul className="divide-y divide-ink-950/5 lg:col-span-2">
                    {order.items.map((item, idx) => (
                      <li
                        key={`${order.id}-${idx}`}
                        className="flex items-center justify-between gap-3 py-2 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-10 w-10 shrink-0 rounded-lg object-cover bg-cream"
                            />
                          ) : (
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cream text-xs font-bold text-ink-600">
                              {item.qty}×
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink-950">
                              {item.name}
                            </p>
                            <p className="text-xs text-ink-600">
                              {item.qty} × {item.unit}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-bold text-ink-950">
                          {formatMoney((item.discountPrice ?? item.price) * item.qty)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="rounded-xl bg-cream p-4 text-xs text-ink-700">
                    <p className="mb-2 flex items-center gap-1.5 font-bold text-ink-950 uppercase">
                      <MapPin className="h-3.5 w-3.5 text-brand-600" />
                      Delivery
                    </p>
                    <p className="font-semibold text-ink-950">
                      {order.delivery?.name}
                    </p>
                    <p className="mt-0.5">{order.delivery?.phone}</p>
                    <p className="mt-0.5 leading-relaxed">
                      {order.delivery?.address}
                    </p>
                    <div className="mt-3 space-y-1 border-t border-ink-950/10 pt-2">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatMoney(order.pricing.subtotal)}</span>
                      </div>
                      {order.pricing.discount > 0 && (
                        <div className="flex justify-between text-brand-700">
                          <span>Discount</span>
                          <span>−{formatMoney(order.pricing.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Delivery</span>
                        <span>{formatMoney(order.pricing.delivery)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            total={total}
            onChange={setPage}
          />
        </>
      )}

      <ConfirmModal
        open={cancelTarget !== null}
        title="Cancel this order?"
        description={`Order ${cancelTarget?.orderNo ?? ""} will be cancelled and its reserved stock will be returned to the store. This action cannot be undone.`}
        confirmLabel="Cancel Order"
        destructive
        busy={cancelling}
        onConfirm={() => void confirmCancel()}
        onClose={() => setCancelTarget(null)}
      />
    </DashboardShell>
  );
}
