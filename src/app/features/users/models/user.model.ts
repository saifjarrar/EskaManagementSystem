export type ManagedUserRole = 'ESKA' | 'Admin' | 'Normal';

export interface User {
  id: number;
  name: string;
  email: string;
  phoneNumber: string | null;
  isActive: boolean;
  isAdmin: boolean;
  systemUser: boolean;
  companyId: number | null;
  companyName: string | null;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  phoneNumber: string | null;
  password: string;
  isAdmin: boolean;
  systemUser: boolean;
  companyId: number | null;
}

export interface UpdateUserRequest {
  name: string;
  email: string;
  phoneNumber: string | null;
  isActive: boolean;
  isAdmin: boolean;
  systemUser: boolean;
  companyId: number | null;
}

export interface CompanyOption {
  id: number;
  name: string;
}
