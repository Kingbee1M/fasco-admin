import { apiSlice } from "@/utils/apiSlice";
import { handleServiceError } from "@/lib/errorBoundary";
import type {
  AdminProduct,
  CreateAdminProductPayload,
  DeleteAdminProductResponse,
  GetAdminProductByIdParams,
  ListAdminProductsParams,
  UpdateAdminProductPayload,
} from "@/types/product.types";

export const productApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProducts: builder.query<AdminProduct[], ListAdminProductsParams | void>({
      query: (params) => ({
        url: "/admin/products",
        method: "GET",
        params:
          params?.includeDeleted !== undefined
            ? { includeDeleted: params.includeDeleted }
            : undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Products" as const, id })),
              { type: "Products" as const, id: "LIST" },
            ]
          : [{ type: "Products" as const, id: "LIST" }],
      async onQueryStarted(params, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          console.log("Get admin products error:", error);
          handleServiceError(error, `getAdminProducts(${JSON.stringify(params ?? {})})`);
        }
      },
    }),

    getAdminProductById: builder.query<AdminProduct, GetAdminProductByIdParams>({
      query: ({ id, includeDeleted }) => ({
        url: `/admin/products/${encodeURIComponent(id)}`,
        method: "GET",
        params:
          includeDeleted !== undefined ? { includeDeleted } : undefined,
      }),
      providesTags: (_result, _error, { id }) => [{ type: "Products", id }],
      async onQueryStarted({ id, includeDeleted }, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          console.log("Get admin product by ID error:", error);
          handleServiceError(error, `getAdminProductById(${id}, ${String(includeDeleted)})`);
        }
      },
    }),

    createAdminProduct: builder.mutation<AdminProduct, CreateAdminProductPayload>({
      query: (body) => ({
        url: "/admin/products",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }),
      invalidatesTags: [{ type: "Products", id: "LIST" }],
      async onQueryStarted(body, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          handleServiceError(error, `createAdminProduct(${body.sku})`);
        }
      },
    }),

    updateAdminProduct: builder.mutation<
      AdminProduct,
      { id: string; body: UpdateAdminProductPayload }
    >({
      query: ({ id, body }) => ({
        url: `/admin/products/${encodeURIComponent(id)}`,
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Products", id },
        { type: "Products", id: "LIST" },
      ],
      async onQueryStarted({ id }, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          handleServiceError(error, `updateAdminProduct(${id})`);
        }
      },
    }),

    deleteAdminProduct: builder.mutation<DeleteAdminProductResponse, string>({
      query: (id) => ({
        url: `/admin/products/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Products", id },
        { type: "Products", id: "LIST" },
      ],
      async onQueryStarted(id, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          handleServiceError(error, `deleteAdminProduct(${id})`);
        }
      },
    }),

    restoreAdminProduct: builder.mutation<AdminProduct, string>({
      query: (id) => ({
        url: `/admin/products/${encodeURIComponent(id)}/restore`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Products", id },
        { type: "Products", id: "LIST" },
      ],
      async onQueryStarted(id, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          handleServiceError(error, `restoreAdminProduct(${id})`);
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetAdminProductsQuery,
  useLazyGetAdminProductsQuery,
  useGetAdminProductByIdQuery,
  useLazyGetAdminProductByIdQuery,
  useCreateAdminProductMutation,
  useUpdateAdminProductMutation,
  useDeleteAdminProductMutation,
  useRestoreAdminProductMutation,
} = productApi;
