import type { ReactNode } from "react";
import RoleGuard from "@/components/RoleGuard";

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuard allowedRoles={["user"]}>{children}</RoleGuard>;
}
