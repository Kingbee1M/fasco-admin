export interface MediaUploadPayload {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
}

export interface MediaUploadResponse {
  status: number;
  success: boolean;
  message: string;
  payload: MediaUploadPayload;
  timestamp: string;
}

export interface ExtractedMediaRef {
  id: string;
  url: string;
}
