import type {
  DownloadApiResponse,
  MediaContentType,
  ProviderStatusResponse,
} from '../types/media';

export interface DownloadRequestParams {
  url: string;
  expectedType?: MediaContentType;
  demo?: boolean;
  signal?: AbortSignal;
}

export async function fetchProviderStatus(): Promise<ProviderStatusResponse> {
  const response = await fetch('/api/provider-status', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    return {
      configured: false,
      providerName: null,
      demoModeAvailable: true,
    };
  }
  return (await response.json()) as ProviderStatusResponse;
}

export async function requestMediaDownload(
  params: DownloadRequestParams
): Promise<DownloadApiResponse> {
  const response = await fetch('/api/download', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      url: params.url,
      expectedType: params.expectedType,
      demo: params.demo === true,
    }),
    signal: params.signal,
  });

  const rawText = await response.text();
  try {
    const data = JSON.parse(rawText) as DownloadApiResponse;
    if (data && typeof data === 'object' && 'status' in data) {
      return data;
    }
  } catch {
    // Fall through to structured error below
  }

  return {
    status: 'error',
    code: 'PROVIDER_ERROR',
    message: 'The server returned an unexpected response format. Please try again.',
  };
}

export interface ContactPayload {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactResponse {
  status: 'ok' | 'error';
  referenceId?: string;
  message: string;
}

export async function submitContactForm(
  payload: ContactPayload
): Promise<ContactResponse> {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as ContactResponse;
  return data;
}

/**
 * Downloads a file with live progress reporting via Fetch ReadableStream when CORS allows,
 * falling back cleanly to a direct anchor download if cross-origin streaming is restricted.
 */
export async function downloadFileWithProgress(
  url: string,
  filename: string,
  onProgress: (percent: number | null) => void
): Promise<void> {
  onProgress(5);
  try {
    const response = await fetch(url, { method: 'GET' });
    if (!response.ok) {
      throw new Error(`Download failed (${response.status})`);
    }

    const totalHeader = response.headers.get('content-length');
    const totalBytes = totalHeader ? Number(totalHeader) : 0;

    if (!response.body) {
      const blob = await response.blob();
      triggerBlobDownload(blob, filename);
      onProgress(100);
      return;
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let receivedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        receivedBytes += value.byteLength;
        if (totalBytes > 0) {
          onProgress(Math.min(99, Math.round((receivedBytes / totalBytes) * 100)));
        } else {
          onProgress(null);
        }
      }
    }

    const blobParts = chunks.map(
      (chunk) => chunk.buffer.slice(chunk.byteOffset, chunk.byteOffset + chunk.byteLength) as ArrayBuffer
    );
    const blob = new Blob(blobParts, {
      type: response.headers.get('content-type') || 'application/octet-stream',
    });
    triggerBlobDownload(blob, filename);
    onProgress(100);
  } catch (err) {
    // Fallback for cross-origin authorized CDN links that do not expose CORS headers
    if (url.startsWith('https://') || url.startsWith('http://')) {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener noreferrer';
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      a.remove();
      onProgress(100);
      return;
    }
    throw err;
  }
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
