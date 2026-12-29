import { apiSlice } from "@/utils/apiSlice";
import type { AdminProduct } from "@/types/product.types";

export interface AdminProductLikes {
  productId: string;
  totalLikes: number;
  users: {
    likeId: string;
    profileId: string | null;
    likedAt: string;
  }[];
}

interface SavedProductRecord {
  savedId: string;
  savedAt: string;
  product: AdminProduct;
}

export const engagementApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProductLikes: builder.query<AdminProductLikes, string>({
      query: (productId) => ({
        url: `/admin/products/${encodeURIComponent(productId)}/likes`,
        method: "GET",
      }),
    }),
    getSavedProducts: builder.query<AdminProduct[], void>({
      query: () => ({
        url: "/products/saved/me",
        method: "GET",
      }),
      transformResponse: (savedProducts: SavedProductRecord[]) =>
        savedProducts
          .map(({ product }) => product)
          .filter((product) => !product.deletedAt),
    }),
  }),
  overrideExisting: true,
});

export const {
  useLazyGetAdminProductLikesQuery,
  useGetSavedProductsQuery,
} = engagementApi;
