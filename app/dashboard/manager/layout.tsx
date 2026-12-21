import type { ReactNode } from "react";
import RoleGuard from "@/components/RoleGuard";

export default function ManagerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuard allowedRoles={["manager"]}>{children}</RoleGuard>;
}
