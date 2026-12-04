// This flag must come from the protected user_roles table, not profile metadata.
export function dashboardDestination(isAdmin: boolean): string {
  return isAdmin ? '/admin/dashboard' : '/dashboard';
}

export function signInDestination(isAdmin: boolean, nextPath: string): string {
  return nextPath === '/dashboard' ? dashboardDestination(isAdmin) : nextPath;
}