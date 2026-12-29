import type { AdminProduct, ProductMediaAsset } from "@/types/product.types";

export interface CollectionThemeColor {
  id: string;
  name: string;
  hex: string;
}

export interface AdminCollectionTheme {
  id: string;
  name: string;
  themeColorId: string;
  themeColor: CollectionThemeColor;
  createdAt: string;
  deletedAt: string | null;
}

export interface CreateCollectionThemePayload {
  name: string;
  themeColorId: string;
}

export interface AdminCollection {
  id: string;
  title: string;
  description: string;
  coverImage: ProductMediaAsset;
  themeId: string;
  theme: AdminCollectionTheme;
  productsCount: number;
  products: AdminProduct[];
  createdAt: string;
  deletedAt: string | null;
}

export interface CreateAdminCollectionPayload {
  title: string;
  description: string;
  coverImage: string;
  themeId: string;
  productIds: string[];
}

export type UpdateAdminCollectionPayload = Partial<CreateAdminCollectionPayload>;

export interface AdminCollectionsParams {
  includeDeleted?: boolean;
}

export interface GetAdminCollectionParams extends AdminCollectionsParams {
  id: string;
}

export interface AssignCollectionProductsPayload {
  id: string;
  productIds: string[];
}

export interface RemoveCollectionProductPayload {
  id: string;
  productId: string;
}

export interface DeleteCollectionResponse {
  deleted: boolean;
  id: string;
}
