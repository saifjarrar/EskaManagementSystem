import type { UserRole } from './login-response.model';

export type FeaturePermission =
  | 'dashboard'
  | 'profile'
  | 'users'
  | 'groups'
  | 'companies'
  | 'reports';

// Shared UI policy; the backend remains responsible for enforcing API permissions.
export const ROLE_PERMISSIONS: Record<FeaturePermission, readonly UserRole[]> = {
  dashboard: ['ESKA', 'Admin'],
  profile: ['ESKA', 'Admin', 'Normal'],
  users: ['ESKA', 'Admin'],
  groups: ['ESKA', 'Admin'],
  companies: ['ESKA'],
  reports: ['ESKA'],
};