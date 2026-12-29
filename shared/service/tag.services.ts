import { apiSlice } from "@/utils/apiSlice";
import { handleServiceError } from "@/lib/errorBoundary";
import type {
  AdminTag,
  CreateAdminTagPayload,
  DeleteAdminTagResponse,
  UpdateAdminTagPayload,
} from "@/types/tag.types";

export const tagApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminTags: builder.query<AdminTag[], void>({
      query: () => ({ url: "/admin/tags", method: "GET" }),
      providesTags: (result) => result
        ? [...result.map(({ id }) => ({ type: "Tags" as const, id })), { type: "Tags" as const, id: "LIST" }]
        : [{ type: "Tags" as const, id: "LIST" }],
      async onQueryStarted(_arg, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, "getAdminTags()"); }
      },
    }),
    createAdminTag: builder.mutation<AdminTag, CreateAdminTagPayload>({
      query: (body) => ({ url: "/admin/tags", method: "POST", body }),
      invalidatesTags: [{ type: "Tags", id: "LIST" }],
      async onQueryStarted(body, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `createAdminTag(${body.tagName})`); }
      },
    }),
    updateAdminTag: builder.mutation<AdminTag, { id: string; body: UpdateAdminTagPayload }>({
      query: ({ id, body }) => ({ url: `/admin/tags/${encodeURIComponent(id)}`, method: "PATCH", body }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Tags", id }, { type: "Tags", id: "LIST" }],
      async onQueryStarted({ id, body }, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `updateAdminTag(${id}, ${body.tagName ?? ""})`); }
      },
    }),
    deleteAdminTag: builder.mutation<DeleteAdminTagResponse, string>({
      query: (id) => ({ url: `/admin/tags/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [{ type: "Tags", id }, { type: "Tags", id: "LIST" }],
      async onQueryStarted(id, { queryFulfilled }) {
        try { await queryFulfilled; }
        catch (error) { handleServiceError(error, `deleteAdminTag(${id})`); }
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetAdminTagsQuery,
  useCreateAdminTagMutation,
  useUpdateAdminTagMutation,
  useDeleteAdminTagMutation,
} = tagApi;
