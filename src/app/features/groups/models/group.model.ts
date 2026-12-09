export interface Group {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  companyId: number;
  companyName: string;
}

export interface CreateGroupRequest {
  name: string;
  description: string;
  companyId: number | null;
}

export interface UpdateGroupRequest extends CreateGroupRequest {
  isActive: boolean;
}
