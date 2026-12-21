"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { restoreSession, useSessionState } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/rbac";

/**
 * `/dashboard` — routes authenticated users directly to their role workspace
 * (Customer / Store Manager / Admin) and sends guests to `/login`.
 */
export default function DashboardRedirectPage() {
  const { session, status } = useSessionState();
  const router = useRouter();

  useEffect(() => {
    void restoreSession();
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?next=%2Fdashboard");
    } else if (status === "authenticated" && session) {
      router.replace(dashboardPathForRole(session.role));
    }
  }, [status, session, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="h-11 w-11 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
        <p className="font-display text-sm tracking-[0.2em] text-ink-600 uppercase">
          Opening your dashboard…
        </p>
      </div>
    </div>
  );
}
