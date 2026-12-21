/**
 * Shared RBAC helpers and order-status state machine matching the backend
 * (`src/utils/constants.js` and `src/models/User.js`).
 */

export type Role = "user" | "manager" | "admin";

export const ROLE_LABELS: Record<Role, string> = {
  user: "Customer",
  manager: "Store Manager",
  admin: "Admin",
};

export const ROLE_HOME: Record<Role, string> = {
  user: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
};

export function dashboardPathForRole(role: Role): string {
  return ROLE_HOME[role] ?? "/dashboard/customer";
}

export function roleLabel(role: Role): string {
  return ROLE_LABELS[role] ?? "Customer";
}

export function hasRole(role: Role | undefined | null, allowed: readonly Role[]): boolean {
  return Boolean(role && allowed.includes(role));
}

/**
 * Only allow relative internal redirect targets so `?next=` cannot bounce
 * users to an external origin or protocol-relative URL.
 */
export function safeReturnPath(raw: string | null | undefined, fallback: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return fallback;
  return raw;
}

/* ------------------------------------------------------------------ */
/* Order status state machine (SRS §2.4)                               */
/* ------------------------------------------------------------------ */

export const ORDER_STATUS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  READY: "Ready for Delivery",
  OUT: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const ORDER_STATUSES: readonly OrderStatus[] = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PROCESSING,
  ORDER_STATUS.READY,
  ORDER_STATUS.OUT,
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELLED,
];

export const ORDER_PROGRESS_STEPS: readonly OrderStatus[] = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PROCESSING,
  ORDER_STATUS.READY,
  ORDER_STATUS.OUT,
  ORDER_STATUS.DELIVERED,
];

export const STATUS_TRANSITIONS: Record<string, readonly OrderStatus[]> = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.PROCESSING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.READY],
  [ORDER_STATUS.READY]: [ORDER_STATUS.OUT],
  [ORDER_STATUS.OUT]: [ORDER_STATUS.DELIVERED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
};

export const TERMINAL_ORDER_STATUSES: readonly string[] = [
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELLED,
];
