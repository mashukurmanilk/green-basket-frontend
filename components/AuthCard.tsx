"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Image as ImageIcon,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { setSession, type Session } from "@/lib/auth";
import { dashboardPathForRole, safeReturnPath } from "@/lib/rbac";

type Mode = "login" | "register";

type Errors = Partial<Record<"name" | "email" | "photo" | "password", string>>;

function GoogleButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-center gap-3 rounded-full border border-ink-950/15 bg-white px-5 py-3 text-sm font-bold text-ink-950 transition hover:border-brand-500 hover:bg-brand-50"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
        />
      </svg>
      {label}
    </button>
  );
}

function Field({
  id,
  label,
  icon: Icon,
  error,
  ...inputProps
}: {
  id: string;
  label: string;
  icon: typeof Mail;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-bold tracking-wider text-ink-600 uppercase"
      >
        {label}
      </label>
      <div
        className={`flex items-center gap-2 rounded-full border bg-white px-4 py-2.5 transition focus-within:border-brand-500 ${
          error ? "border-red-400" : "border-ink-950/15"
        }`}
      >
        <Icon className="h-4 w-4 shrink-0 text-ink-600" />
        <input
          id={id}
          className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none placeholder:text-ink-600/60"
          {...inputProps}
        />
        {error && <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />}
      </div>
      {error && <p className="mt-1 pl-4 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function AuthCard() {
  const params = useSearchParams();
  const router = useRouter();
  const next = params.get("next");
  const reason = params.get("reason");
  const gatedByCart = reason === "cart";

  const [mode, setMode] = useState<Mode>("login");
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setNotice(null);
    setFailure(null);
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const nextErrors: Errors = {};

    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();
    const photo = String(form.get("photo") ?? "").trim();
    const role = String(form.get("role") ?? "user") === "manager" ? "manager" : "user";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (mode === "register") {
      if (name.length < 2) nextErrors.name = "Please enter your full name.";
      if (photo && !/^https?:\/\//.test(photo)) {
        nextErrors.photo = "Photo URL must start with http:// or https://";
      }
      if (!/[A-Z]/.test(password)) {
        nextErrors.password = "Must contain at least one uppercase letter.";
      } else if (!/[a-z]/.test(password)) {
        nextErrors.password = "Must contain at least one lowercase letter.";
      } else if (password.length < 6) {
        nextErrors.password = "Must be at least 6 characters long.";
      }
    } else if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    setFailure(null);
    setNotice(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, photoURL: photo, password, role };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        needsLogin?: boolean;
        user?: Session;
      } | null;

      if (!res.ok || !json?.success) {
        setFailure(json?.message ?? "Something went wrong. Please try again.");
        return;
      }

      if (!json.user) {
        // Account created but the follow-up sign-in failed — switch to log in.
        setNotice(json.message ?? "Registration successful — log in to continue.");
        switchMode("login");
        return;
      }

      setSession(json.user);
      router.push(safeReturnPath(next, dashboardPathForRole(json.user.role)));
      router.refresh();
    } catch {
      setFailure("Could not reach the server. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-4 pt-36 pb-24 sm:px-6">
      {/* Ambient brand glow so the dark backdrop isn't flat */}
      <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />

      {/* Centered, wider form card */}
      <div className="relative mx-auto w-full max-w-2xl">
        {/* Form card */}
        <div className="rounded-3xl border border-white/10 bg-white p-6 shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)] sm:p-9 lg:p-12">
          <div className="flex rounded-full border border-ink-950/10 bg-cream p-1">
            {(["login", "register"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`relative flex-1 rounded-full py-2.5 text-sm font-bold transition ${
                  mode === m ? "text-ink-950" : "text-ink-600 hover:text-ink-950"
                }`}
              >
                {mode === m && (
                  <motion.span
                    layoutId="auth-tab"
                    className="absolute inset-0 rounded-full bg-brand-500"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="relative">
                  {m === "login" ? "Log In" : "Register"}
                </span>
              </button>
            ))}
          </div>

          {gatedByCart && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex items-start gap-2.5 rounded-2xl border border-brand-500/40 bg-brand-50 px-4 py-3 text-sm leading-relaxed text-brand-800"
            >
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span>
                <strong className="font-bold">
                  Log in to add items to your cart.
                </strong>{" "}
                Guests can browse the whole catalogue, but checking out needs an
                account.
                {next && next !== "/" && (
                  <>
                    {" "}
                    You&apos;ll come back to{" "}
                    <span className="font-semibold">{next}</span> right after.
                  </>
                )}
              </span>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              <h1 className="mt-9 font-display text-2xl text-ink-950 uppercase">
                {mode === "login" ? "Welcome back" : "Create an account"}
              </h1>
              <p className="mt-3 text-sm text-ink-600">
                {mode === "login"
                  ? "Log in to continue shopping with GreenBasket."
                  : "Register as a Normal User or a Store Manager."}
              </p>

              <form onSubmit={submit} noValidate className="mt-9 space-y-6">
                {mode === "register" && (
                  <Field
                    id="name"
                    label="Full Name"
                    icon={User}
                    name="name"
                    placeholder="Ayesha Rahman"
                    autoComplete="name"
                    error={errors.name}
                  />
                )}

                <Field
                  id="email"
                  label="Email"
                  icon={Mail}
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  error={errors.email}
                />

                {mode === "register" && (
                  <Field
                    id="photo"
                    label="Photo URL (optional)"
                    icon={ImageIcon}
                    type="url"
                    name="photo"
                    placeholder="https://example.com/photo.jpg"
                    error={errors.photo}
                  />
                )}

                <Field
                  id="password"
                  label="Password"
                  icon={Lock}
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  error={errors.password}
                />

                {mode === "register" && (
                  <div>
                    <label
                      htmlFor="role"
                      className="mb-1.5 block text-xs font-bold tracking-wider text-ink-600 uppercase"
                    >
                      Role
                    </label>
                    <select
                      id="role"
                      name="role"
                      defaultValue="user"
                      className="w-full rounded-full border border-ink-950/15 bg-white px-4 py-3 text-sm text-ink-950 outline-none transition focus:border-brand-500"
                    >
                      <option value="user">Normal User</option>
                      <option value="manager">Store Manager</option>
                    </select>
                  </div>
                )}

                {mode === "login" && (
                  <div className="text-right">
                    <Link
                      href="/login"
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}

                {mode === "register" && (
                  <ul className="grid gap-1.5 text-xs text-ink-600">
                    {[
                      "At least one uppercase letter",
                      "At least one lowercase letter",
                      "At least 6 characters long",
                    ].map((rule) => (
                      <li key={rule} className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
                        {rule}
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 font-display text-sm tracking-wide text-ink-950 uppercase transition hover:bg-brand-400 disabled:opacity-60"
                >
                  {submitting
                    ? "Please wait…"
                    : mode === "login"
                      ? "Log In"
                      : "Register"}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </button>

                {failure && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    {failure}
                  </motion.p>
                )}

                {notice && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-brand-500/40 bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-800"
                  >
                    {notice}
                  </motion.p>
                )}
              </form>

              <div className="my-9 flex items-center gap-3 text-xs text-ink-600">
                <span className="h-px flex-1 bg-ink-950/10" />
                OR
                <span className="h-px flex-1 bg-ink-950/10" />
              </div>

              <GoogleButton
                label={mode === "login" ? "Log in with Google" : "Sign up with Google"}
              />

              <p className="mt-6 text-center text-sm text-ink-600">
                {mode === "login" ? (
                  <>
                    New to GreenBasket?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("register")}
                      className="font-bold text-brand-600 hover:underline"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-bold text-brand-600 hover:underline"
                    >
                      Log in
                    </button>
                  </>
                )}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
