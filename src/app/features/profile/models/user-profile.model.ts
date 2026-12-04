export interface UserProfile {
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
