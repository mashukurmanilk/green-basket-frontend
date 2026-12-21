"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Search,
  Store,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  ConfirmModal,
  DashboardSkeleton,
  EmptyState,
  ErrorBanner,
} from "@/components/dashboard/ui";
import { formatDate } from "@/lib/format";

type ManagerRow = {
  id: string;
  name: string;
  email: string;
  photoURL: string;
  isActive: boolean;
  createdAt: string;
  store: { id: string; name: string; address: string } | null;
};

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<ManagerRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toggleTarget, setToggleTarget] = useState<ManagerRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    const query = params.toString();

    fetch(`/api/admin/managers${query ? `?${query}` : ""}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          items?: ManagerRow[];
        } | null;
        if (!active) return;
        if (!res.ok || !json?.success) {
          setError(json?.message ?? "Could not load store managers.");
          return;
        }
        setManagers(json.items ?? []);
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
  }, [q, refreshKey]);

  const setManagerActive = async (manager: ManagerRow, isActive: boolean) => {
    setBusyId(manager.id);
    setError(null);
    setToast(null);
    try {
      const res = await fetch(
        `/api/admin/managers/${encodeURIComponent(manager.id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive }),
        },
      );
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.success) {
        setError(json?.message ?? "Could not update manager status.");
        return;
      }

      setToast(
        `${manager.name} has been ${isActive ? "activated" : "deactivated"}.`,
      );
      setToggleTarget(null);
      await load();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell
      role="admin"
      title="Manage Managers"
      subtitle="Activate or deactivate store managers. Deactivated managers cannot log in and their products are hidden publicly."
    >
      {/* Search bar */}
      <div className="mb-6 flex max-w-md items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2.5 focus-within:border-brand-500">
        <Search className="h-4 w-4 shrink-0 text-ink-600" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search managers by name or email…"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none"
        />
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
      ) : managers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="No store managers found"
          description={
            q.trim()
              ? "Try a different name or email search."
              : "Store managers who register will appear here automatically."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-ink-950/10 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink-950/10 bg-cream/60 text-[11px] font-bold tracking-wider text-ink-600 uppercase">
                  <th className="px-5 py-3.5">Manager</th>
                  <th className="px-4 py-3.5">Store</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-950/5">
                {managers.map((manager) => {
                  const busy = busyId === manager.id;
                  return (
                    <tr key={manager.id} className="hover:bg-cream/50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {manager.photoURL && /^https?:\/\//.test(manager.photoURL) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={manager.photoURL}
                              alt={manager.name}
                              className="h-10 w-10 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                              {manager.name.trim().charAt(0).toUpperCase() || "?"}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-bold text-ink-950">
                              {manager.name}
                            </p>
                            <p className="truncate text-xs text-ink-600">
                              {manager.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 font-semibold text-ink-900">
                          <Store className="h-3.5 w-3.5 text-brand-600" />
                          {manager.store?.name ?? "No store linked"}
                        </div>
                        {manager.store?.address && (
                          <p className="mt-0.5 text-xs text-ink-600">
                            {manager.store.address}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 text-ink-600">
                        {formatDate(manager.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            manager.isActive
                              ? "border-brand-200 bg-brand-50 text-brand-800"
                              : "border-red-200 bg-red-50 text-red-700"
                          }`}
                        >
                          {manager.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        {manager.isActive ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setToggleTarget(manager)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                          >
                            {busy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <UserX className="h-3.5 w-3.5" />
                            )}
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void setManagerActive(manager, true)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-1.5 text-xs font-bold text-ink-950 transition hover:bg-brand-400 disabled:opacity-50"
                          >
                            {busy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5" />
                            )}
                            Activate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={toggleTarget !== null}
        title="Deactivate Store Manager?"
        description={`${toggleTarget?.name ?? ""} will immediately lose access to login and protected APIs, and products from ${toggleTarget?.store?.name ?? "their store"} will be hidden from public listings.`}
        confirmLabel="Deactivate"
        destructive
        busy={toggleTarget !== null && busyId === toggleTarget.id}
        onConfirm={() => {
          if (toggleTarget) void setManagerActive(toggleTarget, false);
        }}
        onClose={() => setToggleTarget(null)}
      />
    </DashboardShell>
  );
}
