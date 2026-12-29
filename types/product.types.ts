export interface ProductMediaAsset {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
}

export interface ProductVariation {
  color: boolean;
  colorValues: string[];
  size: boolean;
  sizeValues: string[];
}

export interface ProductColor {
  id: string;
  name: string;
  hex: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface ProductTag {
  id: string;
  tagName: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface AdminProduct {
  id: string;
  sku: string;
  title: string;
  description: string;
  priceInKobo: number;
  numberInStock: number;
  coverImage: ProductMediaAsset;
  gallery: ProductMediaAsset[];
  variation: ProductVariation;
  colorVariantNames: string[];
  colors: ProductColor[];
  tags: ProductTag[];
  createdBy: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface CreateAdminProductPayload {
  sku: string;
  title: string;
  description: string;
  priceInKobo: number;
  numberInStock: number;
  coverImage: string;
  gallery: string[];
  variation: ProductVariation;
  colorIds: string[];
  tagIds: string[];
}

export type UpdateAdminProductPayload = Partial<CreateAdminProductPayload>;

export interface DeleteAdminProductResponse {
  deleted: boolean;
  id: string;
}

export interface ListAdminProductsParams {
  includeDeleted?: boolean;
}

export interface GetAdminProductByIdParams {
  id: string;
  includeDeleted?: boolean;
}
