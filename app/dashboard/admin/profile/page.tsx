"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { useSession } from "@/lib/auth";

export default function AdminProfilePage() {
  const session = useSession();

  return (
    <DashboardShell
      role="admin"
      title="Admin Profile"
      subtitle="Manage your administrator account details and password."
    >
      <ProfileForm key={session?.id ?? "profile"} />
    </DashboardShell>
  );
}
