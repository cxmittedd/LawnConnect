// This flag must come from the protected user_roles table, not profile metadata.
export function dashboardDestination(isAdmin: boolean): string {
  return isAdmin ? '/admin/dashboard' : '/dashboard';
}