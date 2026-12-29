export interface AdminTag {
  id: string;
  tagName: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface CreateAdminTagPayload {
  tagName: string;
}

export type UpdateAdminTagPayload = Partial<CreateAdminTagPayload>;

export interface DeleteAdminTagResponse {
  deleted: boolean;
  id: string;
}
