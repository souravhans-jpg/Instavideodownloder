export type MediaContentType =
  | 'video'
  | 'reel'
  | 'photo'
  | 'story'
  | 'carousel'
  | 'profile'
  | 'igtv'
  | 'post';

export interface MediaFormatOption {
  id: string;
  label: string;
  quality: string;
  format: 'MP4' | 'JPG' | 'WEBP' | 'PNG' | 'M4A' | 'MP3';
  fileSize?: string;
  dimensions?: string;
  downloadUrl: string;
  filename: string;
}

export interface MediaItem {
  id: string;
  index: number;
  kind: 'video' | 'image';
  title: string;
  thumbnailUrl: string;
  previewUrl?: string;
  duration?: string;
  dimensions?: string;
  formats: MediaFormatOption[];
}

export interface DownloadSuccessResponse {
  status: 'ok';
  isDemo: boolean;
  providerName: string;
  mediaType: MediaContentType;
  normalizedUrl: string;
  author: {
    username: string;
    displayName: string;
  };
  caption: string;
  publishedAt?: string;
  thumbnailUrl: string;
  items: MediaItem[];
}

export interface ProviderNotConfiguredResponse {
  status: 'not_configured';
  code: 'PROVIDER_NOT_CONFIGURED';
  detectedType: MediaContentType;
  normalizedUrl: string;
  shortcode?: string;
  embedUrl?: string;
  message: string;
  configGuide: {
    envVars: string[];
    documentationNote: string;
  };
}

export interface DownloadErrorResponse {
  status: 'error';
  code:
    | 'INVALID_URL'
    | 'UNSUPPORTED_DOMAIN'
    | 'UNSUPPORTED_PATH'
    | 'RATE_LIMITED'
    | 'PROVIDER_TIMEOUT'
    | 'MEDIA_UNAVAILABLE'
    | 'PRIVATE_OR_RESTRICTED'
    | 'PROVIDER_ERROR'
    | 'BAD_REQUEST';
  message: string;
  retryAfterSeconds?: number;
}

export type DownloadApiResponse =
  | DownloadSuccessResponse
  | ProviderNotConfiguredResponse
  | DownloadErrorResponse;

export interface ProviderStatusResponse {
  configured: boolean;
  providerName: string | null;
  demoModeAvailable: boolean;
}
