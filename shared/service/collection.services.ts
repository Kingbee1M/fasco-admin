import { apiSlice } from "@/utils/apiSlice";
import { handleServiceError } from "@/lib/errorBoundary";
import type {
  AdminCollection,
  AdminCollectionTheme,
  AdminCollectionsParams,
  AssignCollectionProductsPayload,
  CreateAdminCollectionPayload,
  CreateCollectionThemePayload,
  DeleteCollectionResponse,
  GetAdminCollectionParams,
  RemoveCollectionProductPayload,
  UpdateAdminCollectionPayload,
} from "@/types/collection.types";

export const collectionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminCollectionThemes: builder.query<AdminCollectionTheme[], void>({
      query: () => ({ url: "/admin/themes", method: "GET" }),
      providesTags: (result) => result
        ? [...result.map(({ id }) => ({ type: "CollectionThemes" as const, id })), { type: "CollectionThemes" as const, id: "LIST" }]
        : [{ type: "CollectionThemes" as const, id: "LIST" }],
      async onQueryStarted(_arg, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, "getAdminCollectionThemes()"); }
      },
    }),
    createAdminCollectionTheme: builder.mutation<AdminCollectionTheme, CreateCollectionThemePayload>({
      query: (body) => ({ url: "/admin/themes", method: "POST", body }),
      invalidatesTags: [{ type: "CollectionThemes", id: "LIST" }],
      async onQueryStarted(body, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `createAdminCollectionTheme(${body.name})`); }
      },
    }),
    deleteAdminCollectionTheme: builder.mutation<DeleteCollectionResponse, string>({
      query: (id) => ({ url: `/admin/themes/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [{ type: "CollectionThemes", id }, { type: "CollectionThemes", id: "LIST" }],
      async onQueryStarted(id, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `deleteAdminCollectionTheme(${id})`); }
      },
    }),
    getAdminCollections: builder.query<AdminCollection[], AdminCollectionsParams | void>({
      query: (params) => ({
        url: "/admin/collections",
        method: "GET",
        params: params?.includeDeleted !== undefined ? { includeDeleted: params.includeDeleted } : undefined,
      }),
      providesTags: (result) => result
        ? [...result.map(({ id }) => ({ type: "Collections" as const, id })), { type: "Collections" as const, id: "LIST" }]
        : [{ type: "Collections" as const, id: "LIST" }],
      async onQueryStarted(params, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `getAdminCollections(${String(params?.includeDeleted ?? false)})`); }
      },
    }),
    getAdminCollectionById: builder.query<AdminCollection, GetAdminCollectionParams>({
      query: ({ id, includeDeleted }) => ({
        url: `/admin/collections/${encodeURIComponent(id)}`,
        method: "GET",
        params: includeDeleted !== undefined ? { includeDeleted } : undefined,
      }),
      providesTags: (_result, _error, { id }) => [{ type: "Collections", id }],
      async onQueryStarted({ id }, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `getAdminCollectionById(${id})`); }
      },
    }),
    createAdminCollection: builder.mutation<AdminCollection, CreateAdminCollectionPayload>({
      query: (body) => ({ url: "/admin/collections", method: "POST", body }),
      invalidatesTags: [{ type: "Collections", id: "LIST" }],
      async onQueryStarted(body, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `createAdminCollection(${body.title})`); }
      },
    }),
    updateAdminCollection: builder.mutation<AdminCollection, { id: string; body: UpdateAdminCollectionPayload }>({
      query: ({ id, body }) => ({ url: `/admin/collections/${encodeURIComponent(id)}`, method: "PATCH", body }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Collections", id }, { type: "Collections", id: "LIST" }],
      async onQueryStarted({ id }, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `updateAdminCollection(${id})`); }
      },
    }),
    deleteAdminCollection: builder.mutation<DeleteCollectionResponse, string>({
      query: (id) => ({ url: `/admin/collections/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [{ type: "Collections", id }, { type: "Collections", id: "LIST" }],
      async onQueryStarted(id, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `deleteAdminCollection(${id})`); }
      },
    }),
    assignProductsToCollection: builder.mutation<AdminCollection, AssignCollectionProductsPayload>({
      query: ({ id, productIds }) => ({ url: `/admin/collections/${encodeURIComponent(id)}/products`, method: "POST", body: { productIds } }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Collections", id }, { type: "Collections", id: "LIST" }],
      async onQueryStarted({ id }, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `assignProductsToCollection(${id})`); }
      },
    }),
    removeProductFromCollection: builder.mutation<AdminCollection, RemoveCollectionProductPayload>({
      query: ({ id, productId }) => ({ url: `/admin/collections/${encodeURIComponent(id)}/products/${encodeURIComponent(productId)}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Collections", id }, { type: "Collections", id: "LIST" }],
      async onQueryStarted({ id, productId }, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `removeProductFromCollection(${id}, ${productId})`); }
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetAdminCollectionThemesQuery,
  useCreateAdminCollectionThemeMutation,
  useDeleteAdminCollectionThemeMutation,
  useGetAdminCollectionsQuery,
  useGetAdminCollectionByIdQuery,
  useCreateAdminCollectionMutation,
  useUpdateAdminCollectionMutation,
  useDeleteAdminCollectionMutation,
  useAssignProductsToCollectionMutation,
  useRemoveProductFromCollectionMutation,
} = collectionApi;
