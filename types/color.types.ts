export interface AdminColor {
  id: string;
  name: string;
  hex: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface CreateAdminColorPayload {
  name: string;
  hex: string;
}

export type UpdateAdminColorPayload = Partial<CreateAdminColorPayload>;
