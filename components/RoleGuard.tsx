"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ArrowRight, Lock, ShieldAlert } from "lucide-react";
import { restoreSession, useSessionState } from "@/lib/auth";
import { dashboardPathForRole, roleLabel, type Role } from "@/lib/rbac";

type RoleGuardProps = {
  allowedRoles: readonly Role[];
  children: ReactNode;
};

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="h-11 w-11 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
        <p className="font-display text-sm tracking-[0.2em] text-ink-600 uppercase">
          Restoring session…
        </p>
      </div>
    </div>
  );
}

/**
 * Client-side RBAC guard (AUTH-6, AUTH-7, AUTH-8).
 *
 * Waits for `/api/auth/me` hydration before deciding to redirect so reloading
 * a private route never bounces an authenticated user back to `/login`.
 */
export default function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { session, status } = useSessionState();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    void restoreSession();
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      const next = pathname || "/dashboard";
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [status, pathname, router]);

  if (status === "loading" || (status === "unauthenticated" && !session)) {
    return <LoadingScreen />;
  }

  if (!session) {
    return <LoadingScreen />;
  }

  if (!allowedRoles.includes(session.role)) {
    const homePath = dashboardPathForRole(session.role);
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-20">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white p-8 text-center shadow-2xl sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-display text-2xl text-ink-950 uppercase">
            Access Restricted
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-600">
            You are signed in as{" "}
            <strong className="font-bold text-ink-950">
              {roleLabel(session.role)}
            </strong>
            . This workspace requires{" "}
            <strong className="font-bold text-ink-950">
              {allowedRoles.map(roleLabel).join(" or ")}
            </strong>{" "}
            privileges.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href={homePath}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-ink-950 transition hover:bg-brand-400"
            >
              Go to my dashboard <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-ink-950/15 px-6 py-3 text-sm font-bold text-ink-950 transition hover:border-brand-500"
            >
              <Lock className="h-4 w-4 text-ink-600" />
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
