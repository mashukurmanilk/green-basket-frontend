"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { useSession } from "@/lib/auth";

export default function ManagerProfilePage() {
  const session = useSession();

  return (
    <DashboardShell
      role="manager"
      title="Manager Profile"
      subtitle="Update your personal account details and password."
    >
      <ProfileForm key={session?.id ?? "profile"} />
    </DashboardShell>
  );
}
