import type { Role } from "./types"

/** Стартовая страница после входа / с логотипа для ролей без доступа к дашборду. */
export function defaultAppPath(role: Role): string {
  if (role === "courier" || role === "manager") return "/dashboard/orders"
  if (role === "storage_manager") return "/dashboard/pickup"
  return "/dashboard"
}

export function canViewDashboard(role: Role): boolean {
  return role === "admin" || role === "senior_manager"
}
