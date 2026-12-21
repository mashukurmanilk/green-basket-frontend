"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { useSession } from "@/lib/auth";

export default function CustomerProfilePage() {
  const session = useSession();

  return (
    <DashboardShell
      role="user"
      title="My Profile"
      subtitle="Update your name, avatar photo, and account password."
    >
      <ProfileForm key={session?.id ?? "profile"} />
    </DashboardShell>
  );
}
