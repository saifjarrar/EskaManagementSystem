export type UserRole = 'ESKA' | 'Admin' | 'Normal';

export interface LoginResponse {
  token: string;
  username: string;
  name: string;
  role: UserRole;
  tokenExpiration: string;
  requiresPasswordChange: boolean;
}
