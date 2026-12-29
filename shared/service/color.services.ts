import { apiSlice } from "@/utils/apiSlice";
import { handleServiceError } from "@/lib/errorBoundary";
import type {
  AdminColor,
  CreateAdminColorPayload,
  UpdateAdminColorPayload,
} from "@/types/color.types";

export const colorApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminColors: builder.query<AdminColor[], void>({
      query: () => ({
        url: "/admin/colors",
        method: "GET",
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Colors" as const, id })),
              { type: "Colors" as const, id: "LIST" },
            ]
          : [{ type: "Colors" as const, id: "LIST" }],
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          console.log("Get admin colors error:", error);
          handleServiceError(error, "getAdminColors()");
        }
      },
    }),

    getAdminColorById: builder.query<AdminColor, string>({
      query: (id) => ({
        url: `/admin/colors/${encodeURIComponent(id)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Colors", id }],
      async onQueryStarted(id, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          console.log("Get admin color by ID error:", error);
          handleServiceError(error, `getAdminColorById(${id})`);
        }
      },
    }),

    createAdminColor: builder.mutation<AdminColor, CreateAdminColorPayload>({
      query: (body) => ({
        url: "/admin/colors",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }),
      invalidatesTags: [{ type: "Colors", id: "LIST" }],
      async onQueryStarted(body, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          handleServiceError(error, `createAdminColor(${body.name})`);
        }
      },
    }),

    updateAdminColor: builder.mutation<
      AdminColor,
      { id: string; body: UpdateAdminColorPayload }
    >({
      query: ({ id, body }) => ({
        url: `/admin/colors/${encodeURIComponent(id)}`,
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Colors", id },
        { type: "Colors", id: "LIST" },
      ],
      async onQueryStarted({ id, body }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          colorApi.util.updateQueryData("getAdminColors", undefined, (draft) => {
            const target = draft.find((c) => c.id === id);
            if (!target) return;
            if (body.name !== undefined) target.name = body.name;
            if (body.hex !== undefined) target.hex = body.hex;
          })
        );
        try {
          await queryFulfilled;
        } catch (error) {
          patchResult.undo();
          handleServiceError(error, `updateAdminColor(${id})`);
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetAdminColorsQuery,
  useLazyGetAdminColorsQuery,
  useGetAdminColorByIdQuery,
  useLazyGetAdminColorByIdQuery,
  useCreateAdminColorMutation,
  useUpdateAdminColorMutation,
} = colorApi;
