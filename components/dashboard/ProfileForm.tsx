"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { setSession, useSession, type Session } from "@/lib/auth";
import { roleLabel } from "@/lib/rbac";

/**
 * Shared profile editor for Customer, Store Manager and Admin dashboards
 * (CUS-2, MGR-5, ADM-4). Uses PATCH /api/users/me which updates MongoDB and
 * re-mints the httpOnly session cookie.
 */
export default function ProfileForm() {
  const session = useSession();

  const [name, setName] = useState(session?.name ?? "");
  const [photoURL, setPhotoURL] = useState(session?.photo ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Keep local draft aligned if session changes (keyed by session id on wrapper).
  const avatarPreview = photoURL.trim();
  const initials = (name || session?.name || "?")
    .trim()
    .charAt(0)
    .toUpperCase();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = name.trim();
    const trimmedPhoto = photoURL.trim();

    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters long.");
      return;
    }
    if (trimmedPhoto && !/^https?:\/\//.test(trimmedPhoto)) {
      setError("Photo URL must start with http:// or https://");
      return;
    }
    if (password) {
      if (password.length < 6) {
        setError("New password must be at least 6 characters long.");
        return;
      }
      if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
        setError("New password needs at least one uppercase and one lowercase letter.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Password confirmation does not match.");
        return;
      }
    }

    setSaving(true);
    try {
      const payload: Record<string, string> = {
        name: trimmedName,
        photoURL: trimmedPhoto,
      };
      if (password) payload.password = password;

      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        user?: Session;
      } | null;

      if (!res.ok || !json?.success) {
        setError(json?.message ?? "Could not update your profile.");
        return;
      }

      if (json.user) setSession(json.user);
      setPassword("");
      setConfirmPassword("");
      setSuccess(json.message ?? "Profile updated successfully.");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!session) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Identity summary */}
      <div className="rounded-2xl border border-ink-950/10 bg-white p-6 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-brand-200 bg-brand-500 text-3xl font-bold text-ink-950">
          {avatarPreview && /^https?:\/\//.test(avatarPreview) ? (
            // Plain <img> so users can paste any external avatar host URL.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarPreview}
              alt={name || session.name}
              className="h-full w-full object-cover"
            />
          ) : (
            initials
          )}
        </div>

        <h2 className="mt-4 font-display text-xl text-ink-950 uppercase">
          {session.name}
        </h2>
        <p className="mt-1 truncate text-sm text-ink-600">{session.email}</p>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800 uppercase">
          <ShieldCheck className="h-3.5 w-3.5" />
          {roleLabel(session.role)}
        </span>
      </div>

      {/* Edit form */}
      <form
        onSubmit={onSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-ink-950/10 bg-white p-6 lg:col-span-2"
      >
        <div>
          <h2 className="font-display text-lg text-ink-950 uppercase">
            Account details
          </h2>
          <p className="mt-1 text-xs text-ink-600">
            Changes sync immediately across your session and dashboard.
          </p>
        </div>

        <div>
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-xs font-bold tracking-wider text-ink-600 uppercase"
          >
            Full name
          </label>
          <div className="flex items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2.5 focus-within:border-brand-500">
            <User className="h-4 w-4 shrink-0 text-ink-600" />
            <input
              id="profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-1.5 block text-xs font-bold tracking-wider text-ink-600 uppercase"
          >
            Email (read-only)
          </label>
          <div className="flex items-center gap-2 rounded-full border border-ink-950/10 bg-cream px-4 py-2.5">
            <Mail className="h-4 w-4 shrink-0 text-ink-600" />
            <input
              id="profile-email"
              value={session.email}
              disabled
              className="min-w-0 flex-1 bg-transparent text-sm text-ink-600 outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-photo"
            className="mb-1.5 block text-xs font-bold tracking-wider text-ink-600 uppercase"
          >
            Photo URL
          </label>
          <div className="flex items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2.5 focus-within:border-brand-500">
            <ImageIcon className="h-4 w-4 shrink-0 text-ink-600" />
            <input
              id="profile-photo"
              type="url"
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none"
            />
          </div>
        </div>

        <div className="border-t border-ink-950/10 pt-5">
          <p className="mb-4 text-xs font-bold tracking-wider text-ink-600 uppercase">
            Change password (optional)
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-password"
                className="mb-1.5 block text-xs font-semibold text-ink-600"
              >
                New password
              </label>
              <div className="flex items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2.5 focus-within:border-brand-500">
                <Lock className="h-4 w-4 shrink-0 text-ink-600" />
                <input
                  id="profile-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="profile-confirm-password"
                className="mb-1.5 block text-xs font-semibold text-ink-600"
              >
                Confirm new password
              </label>
              <div className="flex items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2.5 focus-within:border-brand-500">
                <Lock className="h-4 w-4 shrink-0 text-ink-600" />
                <input
                  id="profile-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs text-brand-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            {success}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-ink-950 transition hover:bg-brand-400 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
