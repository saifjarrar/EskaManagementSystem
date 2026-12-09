import type { UserRole } from './login-response.model';

export type FeaturePermission =
  | 'dashboard'
  | 'profile'
  | 'users'
  | 'groups'
  | 'companies'
  | 'reports';

export const ROLE_PERMISSIONS: Record<FeaturePermission, readonly UserRole[]> = {
  dashboard: ['ESKA', 'Admin'],
  profile: ['ESKA', 'Admin', 'Normal'],
  users: ['ESKA', 'Admin'],
  groups: ['ESKA'],
  companies: ['ESKA'],
  reports: ['ESKA'],
};