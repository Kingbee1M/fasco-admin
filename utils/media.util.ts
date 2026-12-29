import type { ExtractedMediaRef, MediaUploadResponse } from "@/types/media.types";

export function extractMediaIdAndUrl(
  response: MediaUploadResponse | null | undefined
): ExtractedMediaRef | null {
  const payload = response?.payload;
  if (!payload?.id || !payload?.url) {
    return null;
  }

  return {
    id: payload.id,
    url: payload.url,
  };
}
