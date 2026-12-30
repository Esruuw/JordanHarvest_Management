export type NavPage =
  | 'dashboard'
  | 'groups'
  | 'basket'
  | 'tunnel'
  | 'register-harvest'
  | 'harvest-history'
  | 'pending-processing'
  | 'register-cleaning'
  | 'processing-history'
  | 'rejection-disposal'
  | 'reports'
  | 'users-audit'
  | 'role-access';

export const NAV_PAGE_ORDER: NavPage[] = [
  'dashboard',
  'groups',
  'basket',
  'tunnel',
  'register-harvest',
  'harvest-history',
  'pending-processing',
  'register-cleaning',
  'processing-history',
  'rejection-disposal',
  'reports',
  'role-access',
  'users-audit',
];

const PAGE_PERMISSIONS: Partial<Record<NavPage, string[]>> = {
  dashboard: ['Dashboard & production reports'],
  groups: ['View groups and baskets', 'Manage groups'],
  basket: ['View groups and baskets', 'Manage baskets'],
  tunnel: ['View groups and baskets', 'Manage baskets', 'Register harvest'],
  'register-harvest': ['Register harvest'],
  'harvest-history': ['View harvest history'],
  'pending-processing': ['Pending processing'],
  'register-cleaning': ['Register cleaning'],
  'processing-history': ['View processing history'],
  'rejection-disposal': ['Rejection and disposal'],
  reports: ['Dashboard & production reports'],
  'users-audit': ['Users and role assignment', 'Audit logs'],
};

export function canAccessPage(
  page: NavPage,
  hasRole: (...roles: string[]) => boolean,
  hasPermission: (...permissions: string[]) => boolean,
): boolean {
  if (page === 'role-access') {
    return hasRole('System Administrator');
  }

  const requiredPermissions = PAGE_PERMISSIONS[page];
  if (!requiredPermissions) {
    return false;
  }

  return hasPermission(...requiredPermissions);
}
