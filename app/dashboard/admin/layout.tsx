import type { ReactNode } from "react";
import RoleGuard from "@/components/RoleGuard";

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuard allowedRoles={["admin"]}>{children}</RoleGuard>;
}
