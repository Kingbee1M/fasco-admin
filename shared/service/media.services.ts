import { apiSlice } from "@/utils/apiSlice";
import { handleServiceError } from "@/lib/errorBoundary";
import { extractMediaIdAndUrl } from "@/utils/media.util";
import type { ExtractedMediaRef, MediaUploadResponse } from "@/types/media.types";

export const mediaApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    uploadMedia: builder.mutation<MediaUploadResponse, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file);

        return {
          url: "/media/upload",
          method: "POST",
          body: formData,
        };
      },
      async onQueryStarted(file, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          console.log("Upload media error:", error);
          handleServiceError(error, `uploadMedia(${file.name})`);
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const { useUploadMediaMutation } = mediaApi;

export async function uploadMediaAndExtractRef(
  triggerUpload: (file: File) => { unwrap: () => Promise<MediaUploadResponse> },
  file: File
): Promise<ExtractedMediaRef> {
  const response = await triggerUpload(file).unwrap();
  const extracted = extractMediaIdAndUrl(response);

  if (!extracted) {
    throw new Error("Media upload succeeded but response did not include id and url.");
  }

  return extracted;
}
