"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ORDER_PROGRESS_STEPS } from "@/lib/rbac";

/* ------------------------------------------------------------------ */
/* Stat Card                                                           */
/* ------------------------------------------------------------------ */

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  tone?: "default" | "brand" | "amber" | "red" | "blue";
};

const ICON_TONES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-ink-950/5 text-ink-950",
  brand: "bg-brand-100 text-brand-700",
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-sky-100 text-sky-700",
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "brand",
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col justify-between rounded-2xl border border-ink-950/10 bg-white p-5 shadow-[0_2px_14px_-10px_rgba(10,14,11,0.3)] transition hover:border-brand-500/40"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold tracking-[0.14em] text-ink-600 uppercase">
          {label}
        </p>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ICON_TONES[tone]}`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-4">
        <p className="font-display text-2xl text-ink-950 sm:text-3xl">{value}</p>
        {hint && <p className="mt-1 text-xs text-ink-600">{hint}</p>}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Status & Payment Badges                                             */
/* ------------------------------------------------------------------ */

const ORDER_BADGE_CLASSES: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  Confirmed: "bg-sky-50 text-sky-800 border-sky-200",
  Processing: "bg-indigo-50 text-indigo-800 border-indigo-200",
  "Ready for Delivery": "bg-violet-50 text-violet-800 border-violet-200",
  "Out for Delivery": "bg-cyan-50 text-cyan-800 border-cyan-200",
  Delivered: "bg-brand-50 text-brand-800 border-brand-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

export function StatusBadge({ status }: { status: string }) {
  const cls =
    ORDER_BADGE_CLASSES[status] ?? "bg-ink-950/5 text-ink-700 border-ink-950/10";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}

export function PaymentBadge({ status }: { status: string }) {
  const paid = status === "Paid";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${
        paid
          ? "border-brand-200 bg-brand-50 text-brand-800"
          : "border-amber-200 bg-amber-50 text-amber-800"
      }`}
    >
      {status}
    </span>
  );
}

export function StockBadge({ stock, threshold = 5 }: { stock: number; threshold?: number }) {
  if (stock <= 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
        Out of stock
      </span>
    );
  }
  if (stock <= threshold) {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
        Low ({stock})
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
      In stock ({stock})
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Order Progress Bar                                                  */
/* ------------------------------------------------------------------ */

export function OrderProgress({ status }: { status: string }) {
  if (status === "Cancelled") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
        This order was cancelled.
      </div>
    );
  }

  const activeIndex = ORDER_PROGRESS_STEPS.indexOf(
    status as (typeof ORDER_PROGRESS_STEPS)[number],
  );

  return (
    <div className="grid grid-cols-6 gap-1.5">
      {ORDER_PROGRESS_STEPS.map((step, idx) => {
        const done = activeIndex >= idx;
        return (
          <div key={step} className="flex flex-col gap-1">
            <span
              className={`h-1.5 rounded-full transition-colors ${
                done ? "bg-brand-500" : "bg-ink-950/10"
              }`}
            />
            <span
              className={`hidden truncate text-[10px] font-semibold sm:block ${
                idx === activeIndex
                  ? "text-brand-700"
                  : done
                    ? "text-ink-900"
                    : "text-ink-600/50"
              }`}
              title={step}
            >
              {step === "Ready for Delivery"
                ? "Ready"
                : step === "Out for Delivery"
                  ? "Out"
                  : step}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Skeletons, Empty, Error                                             */
/* ------------------------------------------------------------------ */

export function DashboardSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: cards }).map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-ink-950/5 bg-white p-5"
          >
            <div className="h-3 w-24 rounded bg-ink-950/10" />
            <div className="mt-8 h-8 w-20 rounded bg-ink-950/10" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-ink-950/5 bg-white p-5">
        <div className="h-4 w-40 rounded bg-ink-950/10" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 w-full rounded-xl bg-ink-950/5" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink-950/20 bg-white px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        {icon}
      </span>
      <p className="font-display text-lg text-ink-950 uppercase">{title}</p>
      <p className="max-w-md text-sm text-ink-600">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
        >
          {actionLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
    >
      <span className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
        {message}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-full border border-red-300 bg-white px-4 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
        >
          Retry
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pagination                                                          */
/* ------------------------------------------------------------------ */

export function PaginationBar({
  page,
  totalPages,
  total,
  onChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onChange: (next: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-950/10 bg-white px-4 py-3 text-sm">
      <p className="text-xs font-semibold text-ink-600">
        Page <strong className="text-ink-950">{page}</strong> of{" "}
        <strong className="text-ink-950">{totalPages}</strong> · {total} total
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-full border border-ink-950/15 px-3 py-1.5 text-xs font-bold text-ink-950 transition hover:border-brand-500 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-full border border-ink-950/15 px-3 py-1.5 text-xs font-bold text-ink-950 transition hover:border-brand-500 disabled:opacity-40"
        >
          Next <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mini Bar Chart (zero-dependency SVG/CSS animated bars)              */
/* ------------------------------------------------------------------ */

export function MiniBarChart({
  title,
  subtitle,
  data,
  emptyText = "No data yet.",
}: {
  title: string;
  subtitle?: string;
  data: { label: string; value: number; hint?: string }[];
  emptyText?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-2xl border border-ink-950/10 bg-white p-5">
      <div className="mb-5">
        <h2 className="font-display text-base text-ink-950 uppercase">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-ink-600">{subtitle}</p>}
      </div>

      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-600">{emptyText}</p>
      ) : (
        <div className="space-y-3">
          {data.map((item) => {
            const pct = Math.max(item.value > 0 ? 6 : 0, Math.round((item.value / max) * 100));
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-ink-900">
                    {item.label}
                  </span>
                  <span className="shrink-0 font-bold text-ink-950">
                    {item.hint ?? item.value}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-ink-950/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="h-full rounded-full bg-brand-500"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Confirm Modal                                                       */
/* ------------------------------------------------------------------ */

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-sm"
          onClick={busy ? undefined : onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-ink-950/10 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg text-ink-950 uppercase">
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink-600 transition hover:bg-ink-950/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              {description}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="rounded-full border border-ink-950/15 px-5 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-cream"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={busy}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition disabled:opacity-60 ${
                  destructive
                    ? "bg-red-600 text-white hover:bg-red-500"
                    : "bg-brand-500 text-ink-950 hover:bg-brand-400"
                }`}
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
