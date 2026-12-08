import type {
  DownloadSuccessResponse,
  MediaContentType,
  MediaItem,
} from '../types/media.ts';
import type { ValidatedInstagramUrl } from './urlValidator.ts';
import { isSafeClientMediaUrl, isSafeOutboundProviderUrl } from './urlValidator.ts';

export interface ProviderError extends Error {
  code:
    | 'PROVIDER_TIMEOUT'
    | 'MEDIA_UNAVAILABLE'
    | 'PRIVATE_OR_RESTRICTED'
    | 'PROVIDER_ERROR';
  httpStatus: number;
}

export interface MediaProviderAdapter {
  readonly name: string;
  isConfigured(): boolean;
  resolveMedia(
    request: ValidatedInstagramUrl,
    expectedType: MediaContentType | undefined,
    signal: AbortSignal
  ): Promise<DownloadSuccessResponse>;
}

function createProviderError(
  message: string,
  code: ProviderError['code'],
  httpStatus: number
): ProviderError {
  const err = new Error(message) as ProviderError;
  err.code = code;
  err.httpStatus = httpStatus;
  return err;
}

/**
 * Adapter for a legitimate, authorized third-party or Meta Graph media provider.
 * Configured strictly through server-side environment variables:
 *   MEDIA_PROVIDER_API_URL        (HTTPS endpoint of your authorized media API)
 *   MEDIA_PROVIDER_API_KEY        (Bearer key or RapidAPI key)
 *   MEDIA_PROVIDER_METHOD         (Optional: POST or GET, default POST)
 *   MEDIA_PROVIDER_URL_PARAM      (Optional: query parameter name for GET requests, default "url")
 *   MEDIA_PROVIDER_RAPIDAPI_HOST  (Optional: X-RapidAPI-Host header if using a RapidAPI provider)
 *   MEDIA_PROVIDER_NAME           (Optional display name)
 *   MEDIA_PROVIDER_TIMEOUT_MS     (Optional, default 12000)
 *   META_OEMBED_ACCESS_TOKEN      (Optional: Official Meta Graph API App Access Token for public oEmbed metadata)
 */
export class AuthorizedHttpMediaProvider implements MediaProviderAdapter {
  readonly name: string;

  constructor() {
    const rawName = (process.env.MEDIA_PROVIDER_NAME || '').trim();
    this.name =
      rawName.length >= 2 && /[a-zA-Z]/.test(rawName)
        ? rawName
        : 'Authorized Media Provider';
  }

  private getEndpointUrl(): string {
    let raw = (process.env.MEDIA_PROVIDER_API_URL || '').trim();
    // Unwrap accidental Markdown link syntax: [text](https://...)
    const mdMatch = raw.match(/\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/i);
    if (mdMatch && mdMatch[1]) {
      raw = mdMatch[1].trim();
    }
    // Strip wrapping quotes or angle brackets
    raw = raw.replace(/^["'<]+|["'>]+$/g, '').trim();
    return raw;
  }

  private getApiKey(): string {
    return (process.env.MEDIA_PROVIDER_API_KEY || '').trim();
  }

  private getUrlParamName(): string {
    const raw = (process.env.MEDIA_PROVIDER_URL_PARAM || '').trim();
    // Must be a valid alphabetical parameter identifier (guards against placeholder values like "1")
    return /^[a-zA-Z][a-zA-Z0-9_-]{0,30}$/.test(raw) ? raw : 'url';
  }

  private getMetaOembedToken(): string {
    return (process.env.META_OEMBED_ACCESS_TOKEN || '').trim();
  }

  private hasCustomProvider(): boolean {
    const endpoint = this.getEndpointUrl();
    const apiKey = this.getApiKey();
    if (!endpoint || apiKey.length < 8) {
      return false;
    }
    if (
      endpoint.includes('MY_MEDIA_PROVIDER') ||
      apiKey.includes('MY_MEDIA_PROVIDER')
    ) {
      return false;
    }
    return isSafeOutboundProviderUrl(endpoint);
  }

  private hasMetaOembed(): boolean {
    const token = this.getMetaOembedToken();
    return token.length >= 12 && !token.includes('MY_META_');
  }

  isConfigured(): boolean {
    return this.hasCustomProvider() || this.hasMetaOembed();
  }

  private async resolveViaMetaOembed(
    request: ValidatedInstagramUrl,
    signal: AbortSignal
  ): Promise<DownloadSuccessResponse> {
    const token = this.getMetaOembedToken();
    const oembedUrl = new URL('https://graph.facebook.com/v20.0/instagram_oembed');
    oembedUrl.searchParams.set('url', request.normalizedUrl);
    oembedUrl.searchParams.set('access_token', token);

    let response: Response;
    try {
      response = await fetch(oembedUrl.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw createProviderError(
          'Meta oEmbed API timed out. Please try again.',
          'PROVIDER_TIMEOUT',
          504
        );
      }
      throw createProviderError(
        'Unable to reach Meta oEmbed API.',
        'PROVIDER_ERROR',
        502
      );
    }

    if (response.status === 401 || response.status === 403) {
      throw createProviderError(
        'Meta oEmbed access was denied. Verify your META_OEMBED_ACCESS_TOKEN permissions or ensure the post is public.',
        'PRIVATE_OR_RESTRICTED',
        403
      );
    }

    if (response.status === 404) {
      throw createProviderError(
        'This Instagram post could not be found publicly.',
        'MEDIA_UNAVAILABLE',
        404
      );
    }

    if (!response.ok) {
      throw createProviderError(
        'Meta oEmbed API returned an unexpected error.',
        'PROVIDER_ERROR',
        502
      );
    }

    const data = (await response.json()) as Record<string, unknown>;
    const thumb =
      typeof data.thumbnail_url === 'string' && isSafeClientMediaUrl(data.thumbnail_url)
        ? data.thumbnail_url
        : '';
    const authorName =
      typeof data.author_name === 'string' && data.author_name.trim()
        ? data.author_name.trim()
        : request.username || 'creator';
    const title =
      typeof data.title === 'string' && data.title.trim()
        ? data.title.trim()
        : `Public Instagram ${request.detectedType}`;
    const width = typeof data.thumbnail_width === 'number' ? data.thumbnail_width : undefined;
    const height = typeof data.thumbnail_height === 'number' ? data.thumbnail_height : undefined;
    const dimensions = width && height ? `${width} × ${height}` : undefined;

    if (!thumb) {
      throw createProviderError(
        'Meta oEmbed returned no public thumbnail media for this link.',
        'MEDIA_UNAVAILABLE',
        404
      );
    }

    return {
      status: 'ok',
      isDemo: false,
      providerName: 'Meta Official oEmbed API',
      mediaType: request.detectedType,
      normalizedUrl: request.normalizedUrl,
      author: {
        username: authorName,
        displayName: authorName,
      },
      caption: title,
      thumbnailUrl: thumb,
      items: [
        {
          id: 'meta-oembed-1',
          index: 1,
          kind: 'image',
          title,
          thumbnailUrl: thumb,
          dimensions,
          formats: [
            {
              id: 'oembed-thumb',
              label: 'Download Preview Thumbnail (JPG)',
              quality: dimensions ? `Official Preview (${dimensions})` : 'Official Preview',
              format: 'JPG',
              dimensions,
              downloadUrl: thumb,
              filename: `klipkeep-${authorName.replace(/[^a-zA-Z0-9._-]/g, '_')}-preview.jpg`,
            },
          ],
        },
      ],
    };
  }

  async resolveMedia(
    request: ValidatedInstagramUrl,
    expectedType: MediaContentType | undefined,
    signal: AbortSignal
  ): Promise<DownloadSuccessResponse> {
    if (!this.isConfigured()) {
      throw createProviderError(
        'No authorized media provider is currently configured on this server.',
        'PROVIDER_ERROR',
        503
      );
    }

    if (!this.hasCustomProvider() && this.hasMetaOembed()) {
      return this.resolveViaMetaOembed(request, signal);
    }

    const endpoint = this.getEndpointUrl();
    const apiKey = this.getApiKey();
    const method = (process.env.MEDIA_PROVIDER_METHOD || 'POST').trim().toUpperCase() === 'GET'
      ? 'GET'
      : 'POST';
    const rapidApiHost = (process.env.MEDIA_PROVIDER_RAPIDAPI_HOST || '').trim();
    const urlParamName = this.getUrlParamName();

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'User-Agent': 'KlipKeep-Authorized-Adapter/1.0',
    };

    if (rapidApiHost) {
      headers['X-RapidAPI-Key'] = apiKey;
      headers['X-RapidAPI-Host'] = rapidApiHost;
    } else {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    let targetUrl = endpoint;
    let body: string | undefined;

    if (method === 'GET') {
      const parsedEndpoint = new URL(endpoint);
      parsedEndpoint.searchParams.set(urlParamName, request.normalizedUrl);
      targetUrl = parsedEndpoint.toString();
    } else {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify({
        url: request.normalizedUrl,
        detectedType: request.detectedType,
        expectedType: expectedType ?? request.detectedType,
        authorizedOnly: true,
      });
    }

    let response: Response;
    try {
      response = await fetch(targetUrl, {
        method,
        headers,
        body,
        signal,
      });

      // Fallback when a RapidAPI endpoint path like /downloadReel returns 404 ("Endpoint does not exist"):
      // retry once against the standard /download path on the same validated host.
      if (response.status === 404 && rapidApiHost) {
        const errText = await response.clone().text().catch(() => '');
        const parsedEp = new URL(endpoint);
        if (
          /does not exist/i.test(errText) &&
          parsedEp.pathname.toLowerCase() !== '/download'
        ) {
          const fallbackUrl = new URL('/download', parsedEp.origin);
          if (method === 'GET') {
            fallbackUrl.searchParams.set(urlParamName, request.normalizedUrl);
          }
          response = await fetch(fallbackUrl.toString(), {
            method,
            headers,
            body,
            signal,
          });
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw createProviderError(
          'The authorized media provider took too long to respond. Please try again in a moment.',
          'PROVIDER_TIMEOUT',
          504
        );
      }
      throw createProviderError(
        'Could not reach the configured media provider endpoint.',
        'PROVIDER_ERROR',
        502
      );
    }

    if (response.status === 403 || response.status === 401) {
      throw createProviderError(
        'This media cannot be accessed or your provider API key is not authorized/subscribed. Verify your MEDIA_PROVIDER_API_KEY and subscription in Settings → Secrets.',
        'PRIVATE_OR_RESTRICTED',
        403
      );
    }

    if (response.status === 404) {
      const notFoundText = await response.text().catch(() => '');
      if (/does not exist/i.test(notFoundText)) {
        throw createProviderError(
          'The configured MEDIA_PROVIDER_API_URL path does not exist on your provider host. Update MEDIA_PROVIDER_API_URL in Settings → Secrets to match your API dashboard endpoint.',
          'PROVIDER_ERROR',
          422
        );
      }
      throw createProviderError(
        'The requested Instagram media could not be found or is no longer available publicly.',
        'MEDIA_UNAVAILABLE',
        404
      );
    }

    if (!response.ok) {
      throw createProviderError(
        'The configured media provider returned an unexpected error. Please verify your provider status and try again.',
        'PROVIDER_ERROR',
        502
      );
    }

    const rawData = (await response.json()) as Record<string, unknown>;

    // Handle provider-level logical errors (e.g., { success: false, message: "..." })
    const nestedData =
      rawData.data && typeof rawData.data === 'object' && !Array.isArray(rawData.data)
        ? (rawData.data as Record<string, unknown>)
        : null;
    const root = nestedData ?? rawData;

    if (rawData.success === false || root.error === true) {
      const apiMsg =
        typeof rawData.message === 'string' && rawData.message.trim()
          ? rawData.message.trim()
          : 'The media provider could not retrieve this post.';
      throw createProviderError(apiMsg, 'MEDIA_UNAVAILABLE', 404);
    }

    const topThumbnail = [
      root.thumbnailUrl,
      root.thumbnail,
      root.thumb,
      rawData.thumbnailUrl,
      rawData.thumbnail,
    ].find((v): v is string => typeof v === 'string' && isSafeClientMediaUrl(v)) || '';

    const rawItems = Array.isArray(root.items)
      ? root.items
      : Array.isArray(root.medias)
      ? root.medias
      : Array.isArray(root.media)
      ? root.media
      : Array.isArray(root.result)
      ? root.result
      : Array.isArray(rawData.data)
      ? rawData.data
      : [];

    const formatDuration = (val: unknown): string | undefined => {
      if (typeof val === 'string' && val.trim() && val.trim() !== '0') return val.trim();
      if (typeof val === 'number' && val > 0) {
        const mins = Math.floor(val / 60);
        const secs = Math.floor(val % 60);
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
      return undefined;
    };

    const normalizeExtension = (
      ext: unknown,
      typeHint: unknown,
      urlHint: string
    ): 'MP4' | 'JPG' | 'WEBP' | 'PNG' | 'M4A' | 'MP3' => {
      const e = typeof ext === 'string' ? ext.trim().toLowerCase().replace(/^\./, '') : '';
      if (e === 'mp4') return 'MP4';
      if (e === 'm4a') return 'M4A';
      if (e === 'mp3') return 'MP3';
      if (e === 'jpg' || e === 'jpeg') return 'JPG';
      if (e === 'webp') return 'WEBP';
      if (e === 'png') return 'PNG';
      if (typeHint === 'audio') return 'M4A';
      if (typeHint === 'video' || urlHint.includes('.mp4')) return 'MP4';
      return 'JPG';
    };

    const shortcodeSlug = (
      typeof root.shortcode === 'string' && root.shortcode.trim()
        ? root.shortcode.trim()
        : request.shortcode || 'media'
    ).replace(/[^a-zA-Z0-9_-]/g, '');

    const validatedItems: MediaItem[] = [];
    const audioOnlyFormats: MediaItem['formats'] = [];

    for (let i = 0; i < rawItems.length; i++) {
      const entry = rawItems[i] as Record<string, unknown>;
      const rawFormats = Array.isArray(entry.formats) ? entry.formats : [];
      const formats: MediaItem['formats'] = rawFormats
        .map((fmt, fIdx) => {
          const f = fmt as Record<string, unknown>;
          const downloadUrl = typeof f.downloadUrl === 'string' ? f.downloadUrl : '';
          if (!isSafeClientMediaUrl(downloadUrl)) return null;
          const formatStr = normalizeExtension(f.format, entry.type, downloadUrl);
          return {
            id: typeof f.id === 'string' ? f.id : `fmt-${i}-${fIdx}`,
            label: typeof f.label === 'string' ? f.label : `Download ${formatStr}`,
            quality: typeof f.quality === 'string' ? f.quality : 'Original',
            format: formatStr,
            fileSize: typeof f.fileSize === 'string' ? f.fileSize : undefined,
            dimensions: typeof f.dimensions === 'string' ? f.dimensions : undefined,
            downloadUrl,
            filename:
              typeof f.filename === 'string'
                ? f.filename.replace(/[^a-zA-Z0-9._-]/g, '_')
                : `klipkeep-${shortcodeSlug}-${i + 1}.${formatStr.toLowerCase()}`,
          };
        })
        .filter((f): f is NonNullable<typeof f> => f !== null);

      // Support flat media provider items ({ url / download_url / video_url / image_url / extension / quality / resolution })
      if (formats.length === 0) {
        const directUrl = [
          entry.downloadUrl,
          entry.download_url,
          entry.video_url,
          entry.image_url,
          entry.url,
        ].find((v): v is string => typeof v === 'string' && isSafeClientMediaUrl(v));

        if (directUrl) {
          const isAudioOnly = entry.type === 'audio' || entry.kind === 'audio';
          const fmt = normalizeExtension(
            entry.extension,
            entry.type || entry.kind,
            directUrl
          );
          const qualityLabel =
            typeof entry.quality === 'string' && entry.quality.trim()
              ? entry.quality.trim()
              : isAudioOnly
              ? 'Audio Track'
              : 'Original HD';
          const dims =
            typeof entry.resolution === 'string' && entry.resolution.trim()
              ? entry.resolution.trim().replace('x', ' × ')
              : typeof entry.dimensions === 'string'
              ? entry.dimensions
              : undefined;

          const option = {
            id: typeof entry.id === 'string' ? `fmt-${entry.id}` : `fmt-${i}-0`,
            label: isAudioOnly
              ? `Download Audio (${fmt})`
              : fmt === 'MP4'
              ? 'Download Video (MP4)'
              : `Download Photo (${fmt})`,
            quality: qualityLabel,
            format: fmt,
            fileSize: typeof entry.fileSize === 'string' ? entry.fileSize : undefined,
            dimensions: dims,
            downloadUrl: directUrl,
            filename: `klipkeep-${shortcodeSlug}${isAudioOnly ? '-audio' : `-${i + 1}`}.${fmt.toLowerCase()}`,
          };

          if (isAudioOnly) {
            audioOnlyFormats.push(option);
            continue;
          }

          formats.push(option);
        }
      }

      if (formats.length === 0) continue;

      const thumbCandidate =
        [entry.thumbnailUrl, entry.thumbnail, entry.thumb, entry.image_url].find(
          (v): v is string => typeof v === 'string' && isSafeClientMediaUrl(v)
        ) || topThumbnail;

      const isVideo =
        entry.kind === 'video' ||
        entry.type === 'video' ||
        formats[0].format === 'MP4';

      const itemTitle =
        typeof entry.title === 'string' && entry.title.trim()
          ? entry.title.trim()
          : typeof root.title === 'string' && root.title.trim() && rawItems.length <= 2
          ? root.title.trim().split('\n')[0].slice(0, 90)
          : isVideo
          ? `Instagram Video ${validatedItems.length + 1}`
          : `Instagram Photo ${validatedItems.length + 1}`;

      validatedItems.push({
        id: typeof entry.id === 'string' ? entry.id : `item-${validatedItems.length + 1}`,
        index: validatedItems.length + 1,
        kind: isVideo ? 'video' : 'image',
        title: itemTitle,
        thumbnailUrl: thumbCandidate,
        previewUrl:
          typeof entry.previewUrl === 'string' && isSafeClientMediaUrl(entry.previewUrl)
            ? entry.previewUrl
            : undefined,
        duration: formatDuration(entry.duration ?? root.duration),
        dimensions:
          formats[0].dimensions ||
          (typeof entry.dimensions === 'string' ? entry.dimensions : undefined),
        formats,
      });
    }

    // Attach companion audio-only tracks (e.g. M4A 65kbps) as selectable formats on the primary video card
    if (audioOnlyFormats.length > 0) {
      if (validatedItems.length > 0) {
        validatedItems[0].formats.push(...audioOnlyFormats);
      } else {
        validatedItems.push({
          id: 'audio-1',
          index: 1,
          kind: 'video',
          title:
            typeof root.title === 'string' && root.title.trim()
              ? root.title.trim().split('\n')[0].slice(0, 90)
              : 'Instagram Audio Track',
          thumbnailUrl: topThumbnail,
          formats: audioOnlyFormats,
        });
      }
    }

    // Handle single-object provider responses ({ download_url / video_url / url })
    if (validatedItems.length === 0) {
      const topUrl = [
        root.downloadUrl,
        root.download_url,
        root.video_url,
        root.image_url,
      ].find((v): v is string => typeof v === 'string' && isSafeClientMediaUrl(v));

      if (topUrl) {
        const isVideo = typeof root.video_url === 'string' || topUrl.includes('.mp4');
        const fmt: 'MP4' | 'JPG' = isVideo ? 'MP4' : 'JPG';
        validatedItems.push({
          id: 'item-1',
          index: 1,
          kind: isVideo ? 'video' : 'image',
          title:
            typeof root.title === 'string' && root.title.trim()
              ? root.title.trim().split('\n')[0].slice(0, 90)
              : 'Authorized Instagram Media',
          thumbnailUrl: topThumbnail,
          formats: [
            {
              id: 'fmt-1',
              label: isVideo ? 'Download Video (MP4)' : 'Download Photo (JPG)',
              quality: 'Original HD',
              format: fmt,
              fileSize: undefined,
              dimensions: undefined,
              downloadUrl: topUrl,
              filename: `klipkeep-${shortcodeSlug}.${fmt.toLowerCase()}`,
            },
          ],
        });
      }
    }

    if (validatedItems.length === 0) {
      throw createProviderError(
        'The provider returned no downloadable media items for this URL.',
        'MEDIA_UNAVAILABLE',
        404
      );
    }

    const ownerObj = (root.owner ?? {}) as Record<string, unknown>;
    const authorObj =
      root.author && typeof root.author === 'object'
        ? (root.author as Record<string, unknown>)
        : {};
    const authorString = typeof root.author === 'string' ? root.author.trim() : '';

    const resolvedUsername =
      (typeof ownerObj.username === 'string' && ownerObj.username.trim()) ||
      (typeof authorObj.username === 'string' && authorObj.username.trim()) ||
      request.username ||
      'creator';

    const resolvedDisplayName =
      (typeof ownerObj.full_name === 'string' && ownerObj.full_name.trim()) ||
      authorString ||
      (typeof authorObj.displayName === 'string' && authorObj.displayName.trim()) ||
      resolvedUsername;

    const resolvedType: MediaContentType =
      validatedItems.length > 1
        ? 'carousel'
        : ((typeof root.mediaType === 'string'
            ? root.mediaType
            : request.detectedType) as MediaContentType);

    const captionText =
      (typeof root.title === 'string' && root.title.trim()) ||
      (typeof root.caption === 'string' && root.caption.trim()) ||
      'Authorized public media ready to save.';

    return {
      status: 'ok',
      isDemo: false,
      providerName: this.name,
      mediaType: resolvedType,
      normalizedUrl: request.normalizedUrl,
      author: {
        username: resolvedUsername,
        displayName: resolvedDisplayName,
      },
      caption: captionText,
      publishedAt:
        typeof root.publishedAt === 'string' ? root.publishedAt : undefined,
      thumbnailUrl: topThumbnail || validatedItems[0].thumbnailUrl,
      items: validatedItems,
    };
  }
}

/**
 * Generates clearly-labeled Demo Mode preview data using bundled local sample assets.
 * Only invoked when the user explicitly opts into Interactive Demo Mode.
 */
export function buildDemoPreviewResponse(
  validated: ValidatedInstagramUrl,
  expectedType?: MediaContentType
): DownloadSuccessResponse {
  const effectiveType: MediaContentType =
    expectedType && expectedType !== 'post'
      ? expectedType
      : validated.detectedType === 'post'
      ? 'carousel'
      : validated.detectedType;

  const handle = validated.username || 'studio.archival';

  if (effectiveType === 'carousel') {
    return {
      status: 'ok',
      isDemo: true,
      providerName: 'Demo Preview Mode (Sample Data)',
      mediaType: 'carousel',
      normalizedUrl: validated.normalizedUrl,
      author: {
        username: handle,
        displayName: 'Archival Visual Studio (Demo)',
      },
      caption:
        'Sample 3-slide carousel preview demonstrating multi-item gallery inspection, format selection, and individual item downloads.',
      publishedAt: 'Sample Preview',
      thumbnailUrl: '/src/assets/images/demo_carousel_one_1796461177291.jpg',
      items: [
        {
          id: 'demo-slide-1',
          index: 1,
          kind: 'image',
          title: 'Slide 1 — Morning Studio Flatlay (Sample)',
          thumbnailUrl: '/src/assets/images/demo_carousel_one_1796461177291.jpg',
          dimensions: '1440 × 1080',
          formats: [
            {
              id: 'slide-1-hd',
              label: 'Download Original JPG',
              quality: '1440p Original',
              format: 'JPG',
              fileSize: '420 KB',
              dimensions: '1440 × 1080',
              downloadUrl: '/api/demo-asset/carousel-one',
              filename: 'klipkeep-demo-carousel-01.jpg',
            },
          ],
        },
        {
          id: 'demo-slide-2',
          index: 2,
          kind: 'image',
          title: 'Slide 2 — Coastal Pavilion at Dusk (Sample)',
          thumbnailUrl: '/src/assets/images/demo_carousel_two_1796461177991.jpg',
          dimensions: '1440 × 1080',
          formats: [
            {
              id: 'slide-2-hd',
              label: 'Download Original JPG',
              quality: '1440p Original',
              format: 'JPG',
              fileSize: '395 KB',
              dimensions: '1440 × 1080',
              downloadUrl: '/api/demo-asset/carousel-two',
              filename: 'klipkeep-demo-carousel-02.jpg',
            },
          ],
        },
        {
          id: 'demo-slide-3',
          index: 3,
          kind: 'image',
          title: 'Slide 3 — Mediterranean Steps (Sample)',
          thumbnailUrl: '/src/assets/images/demo_reel_cover_1796461176193.jpg',
          dimensions: '1440 × 1080',
          formats: [
            {
              id: 'slide-3-hd',
              label: 'Download Original JPG',
              quality: '1440p Original',
              format: 'JPG',
              fileSize: '450 KB',
              dimensions: '1440 × 1080',
              downloadUrl: '/api/demo-asset/reel-cover',
              filename: 'klipkeep-demo-carousel-03.jpg',
            },
          ],
        },
      ],
    };
  }

  const isVideoLike =
    effectiveType === 'reel' ||
    effectiveType === 'video' ||
    effectiveType === 'igtv';

  const thumbPath =
    effectiveType === 'photo'
      ? '/src/assets/images/demo_carousel_one_1796461177291.jpg'
      : effectiveType === 'profile' || effectiveType === 'story'
      ? '/src/assets/images/demo_carousel_two_1796461177991.jpg'
      : '/src/assets/images/demo_reel_cover_1796461176193.jpg';

  const assetSlug =
    effectiveType === 'photo'
      ? 'carousel-one'
      : effectiveType === 'profile' || effectiveType === 'story'
      ? 'carousel-two'
      : 'reel-cover';

  return {
    status: 'ok',
    isDemo: true,
    providerName: 'Demo Preview Mode (Sample Data)',
    mediaType: effectiveType,
    normalizedUrl: validated.normalizedUrl,
    author: {
      username: handle,
      displayName: 'Archival Visual Studio (Demo)',
    },
    caption: `Sample ${effectiveType} preview demonstrating format options, metadata display, and download progress handling. Connect an authorized media provider to resolve live Instagram URLs.`,
    publishedAt: 'Sample Preview',
    thumbnailUrl: thumbPath,
    items: [
      {
        id: `demo-${effectiveType}-1`,
        index: 1,
        kind: isVideoLike ? 'video' : 'image',
        title: `Sample ${effectiveType.toUpperCase()} Asset (Demo Mode)`,
        thumbnailUrl: thumbPath,
        duration: isVideoLike ? '00:28' : undefined,
        dimensions: '1080 × 1350',
        formats: isVideoLike
          ? [
              {
                id: 'demo-cover-hd',
                label: 'Download Sample Cover (JPG)',
                quality: '1080p HD Sample',
                format: 'JPG',
                fileSize: '450 KB',
                dimensions: '1440 × 1080',
                downloadUrl: `/api/demo-asset/${assetSlug}`,
                filename: `klipkeep-demo-${effectiveType}-sample.jpg`,
              },
            ]
          : [
              {
                id: 'demo-photo-hd',
                label: 'Download Sample Photo (JPG)',
                quality: 'Original HD Sample',
                format: 'JPG',
                fileSize: '420 KB',
                dimensions: '1440 × 1080',
                downloadUrl: `/api/demo-asset/${assetSlug}`,
                filename: `klipkeep-demo-${effectiveType}-sample.jpg`,
              },
            ],
      },
    ],
  };
}
