"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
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

type TransactionRow = {
  id: string;
  tranId: string;
  orderNo: string;
  orderStatus: string;
  customer: { id: string; name: string; email: string } | null;
  amount: number;
  status: string;
  method: string;
  paidAt: string | null;
  createdAt: string;
};

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<TransactionRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<"" | "Paid" | "Unpaid">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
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
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (statusFilter) params.set("status", statusFilter);

    fetch(`/api/admin/transactions?${params.toString()}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          items?: TransactionRow[];
          total?: number;
          totalPages?: number;
        } | null;
        if (!active) return;
        if (!res.ok || !json?.success) {
          setError(json?.message ?? "Could not load transactions.");
          return;
        }
        setItems(json.items ?? []);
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

  return (
    <DashboardShell
      role="admin"
      title="Transactions"
      subtitle="Review all platform payments and filter by settlement status."
    >
      {/* Status filter */}
      <div className="mb-6 flex gap-2">
        {(
          [
            { value: "", label: "All payments" },
            { value: "Paid", label: "Paid" },
            { value: "Unpaid", label: "Unpaid" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              statusFilter === tab.value
                ? "bg-ink-950 text-brand-400"
                : "border border-ink-950/15 bg-white text-ink-700 hover:border-brand-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-5">
          <ErrorBanner message={error} onRetry={() => void load()} />
        </div>
      )}

      {loading ? (
        <DashboardSkeleton cards={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-7 w-7" />}
          title="No transactions found"
          description={
            statusFilter
              ? `There are no ${statusFilter.toLowerCase()} transactions right now.`
              : "Transactions appear automatically once customers place orders."
          }
          actionLabel={statusFilter ? "Show all transactions" : undefined}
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
          <div className="overflow-hidden rounded-2xl border border-ink-950/10 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-950/10 bg-cream/60 text-[11px] font-bold tracking-wider text-ink-600 uppercase">
                    <th className="px-5 py-3.5">Transaction ID</th>
                    <th className="px-4 py-3.5">Order</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Method</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-950/5">
                  {items.map((tx) => (
                    <tr key={tx.id} className="hover:bg-cream/50">
                      <td className="px-5 py-4 font-mono text-xs font-bold text-ink-950">
                        {tx.tranId}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col items-start gap-1">
                          <span className="font-semibold text-ink-950">
                            {tx.orderNo || "—"}
                          </span>
                          {tx.orderStatus && <StatusBadge status={tx.orderStatus} />}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-ink-950">
                          {tx.customer?.name ?? "Customer"}
                        </p>
                        <p className="text-xs text-ink-600">
                          {tx.customer?.email ?? "—"}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold text-ink-700">
                        {tx.method}
                      </td>
                      <td className="px-4 py-4 text-xs text-ink-600">
                        {formatDateTime(tx.paidAt || tx.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <PaymentBadge status={tx.status} />
                      </td>
                      <td className="px-5 py-4 text-right font-bold text-ink-950">
                        {formatMoney(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
