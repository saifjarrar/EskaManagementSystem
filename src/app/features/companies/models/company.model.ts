export interface Company {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
}

export interface CreateCompanyRequest {
  name: string;
  email: string;
  phoneNumber: string;
}

export interface UpdateCompanyRequest extends CreateCompanyRequest {
  isActive: boolean;
}
