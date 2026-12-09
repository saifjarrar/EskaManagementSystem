import { UserRole } from './login-response.model';

export const ROLE_PERMISSIONS = {
  dashboard: ['ESKA', 'Admin'],
  profile: ['ESKA', 'Admin', 'Normal'],
  users: ['ESKA', 'Admin'],
  groups: ['ESKA'],
  companies: ['ESKA'],
  reports: ['ESKA'],
} as const satisfies Record<string, readonly UserRole[]>;
