import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  AuthorizedHttpMediaProvider,
  buildDemoPreviewResponse,
  type ProviderError,
} from './src/server/mediaProvider.ts';
import { signDownloadToken, verifyDownloadToken } from './src/server/downloadToken.ts';
import { SlidingWindowRateLimiter } from './src/server/rateLimiter.ts';
import { startTempCleanupSchedule } from './src/server/tempStorage.ts';
import {
  isSafeOutboundProviderUrl,
  validateInstagramUrl,
} from './src/server/urlValidator.ts';
import type { MediaContentType } from './src/types/media.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const provider = new AuthorizedHttpMediaProvider();
const downloadLimiter = new SlidingWindowRateLimiter(20, 60_000);
const contactLimiter = new SlidingWindowRateLimiter(6, 60_000);

const VALID_EXPECTED_TYPES = new Set<MediaContentType>([
  'video',
  'reel',
  'photo',
  'story',
  'carousel',
  'profile',
  'igtv',
  'post',
]);

const DEMO_ASSET_MAP: Record<string, { file: string; downloadName: string }> = {
  'reel-cover': {
    file: 'demo_reel_cover_1796461176193.jpg',
    downloadName: 'klipkeep-demo-reel-cover.jpg',
  },
  'carousel-one': {
    file: 'demo_carousel_one_1796461177291.jpg',
    downloadName: 'klipkeep-demo-carousel-01.jpg',
  },
  'carousel-two': {
    file: 'demo_carousel_two_1796461177991.jpg',
    downloadName: 'klipkeep-demo-carousel-02.jpg',
  },
};

const SITEMAP_PATHS = [
  '/',
  '/instagram-video-downloader',
  '/instagram-reels-downloader',
  '/instagram-photo-downloader',
  '/instagram-story-downloader',
  '/instagram-carousel-downloader',
  '/instagram-profile-downloader',
  '/instagram-story-viewer',
  '/instagram-igtv-downloader',
  '/privacy',
  '/terms',
  '/contact',
];

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function getBaseUrl(req: express.Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && envUrl.startsWith('http') && !envUrl.includes('MY_APP_URL')) {
    return envUrl;
  }
  const proto =
    typeof req.headers['x-forwarded-proto'] === 'string'
      ? req.headers['x-forwarded-proto'].split(',')[0].trim()
      : req.protocol;
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  startTempCleanupSchedule();

  // Security headers (iframe-compatible; avoids X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  // Provider configuration status (never exposes credentials)
  app.get('/api/provider-status', (_req, res) => {
    const configured = provider.isConfigured();
    res.json({
      configured,
      providerName: configured ? provider.name : null,
      demoModeAvailable: true,
    });
  });

  // Main media resolution endpoint
  app.post('/api/download', async (req, res) => {
    const clientIp = getClientIp(req);
    const rateDecision = downloadLimiter.check(clientIp);
    res.setHeader('X-RateLimit-Remaining', String(rateDecision.remaining));

    if (!rateDecision.allowed) {
      res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
      res.status(429).json({
        status: 'error',
        code: 'RATE_LIMITED',
        message: `Too many requests. Please wait ${rateDecision.retryAfterSeconds} seconds before trying again.`,
        retryAfterSeconds: rateDecision.retryAfterSeconds,
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({
        status: 'error',
        code: 'BAD_REQUEST',
        message: 'Invalid request payload.',
      });
      return;
    }

    const rawUrl = typeof body.url === 'string' ? body.url : '';
    const isDemoRequested = body.demo === true;
    const expectedType =
      typeof body.expectedType === 'string' &&
      VALID_EXPECTED_TYPES.has(body.expectedType as MediaContentType)
        ? (body.expectedType as MediaContentType)
        : undefined;

    const validation = validateInstagramUrl(rawUrl);
    if (!validation.ok) {
      res.status(400).json({
        status: 'error',
        code: validation.code,
        message: validation.message,
      });
      return;
    }

    // Explicitly requested Demo Mode returns clearly labeled sample assets
    if (isDemoRequested) {
      const demoPayload = buildDemoPreviewResponse(validation, expectedType);
      res.status(200).json(demoPayload);
      return;
    }

    // Honest API-not-configured response when no authorized provider is configured.
    // Use HTTP 200 with structured status:'not_configured' so reverse proxies (Nginx/Cloud Run)
    // never intercept a 503 status and replace the JSON payload with an HTML error page.
    if (!provider.isConfigured()) {
      let embedUrl: string | undefined;
      if (
        validation.shortcode &&
        /^[A-Za-z0-9_-]{5,64}$/.test(validation.shortcode) &&
        (validation.detectedType === 'post' ||
          validation.detectedType === 'reel' ||
          validation.detectedType === 'igtv')
      ) {
        const embedSegment =
          validation.detectedType === 'reel'
            ? 'reel'
            : validation.detectedType === 'igtv'
            ? 'tv'
            : 'p';
        embedUrl = `https://www.instagram.com/${embedSegment}/${validation.shortcode}/embed/captioned/`;
      }

      res.status(200).json({
        status: 'not_configured',
        code: 'PROVIDER_NOT_CONFIGURED',
        detectedType: validation.detectedType,
        normalizedUrl: validation.normalizedUrl,
        shortcode: validation.shortcode,
        embedUrl,
        message:
          'Preview loaded via Instagram’s official embed player. Direct MP4/JPG file downloads require configuring an authorized media provider key in server Secrets—KlipKeep never scrapes private accounts or fakes downloads.',
        configGuide: {
          envVars: ['MEDIA_PROVIDER_API_URL', 'MEDIA_PROVIDER_API_KEY'],
          documentationNote:
            'Set MEDIA_PROVIDER_API_URL (HTTPS endpoint) and MEDIA_PROVIDER_API_KEY in server environment secrets. Credentials are never sent to the browser.',
        },
      });
      return;
    }

    const parsedTimeout = Number(process.env.MEDIA_PROVIDER_TIMEOUT_MS);
    const timeoutMs =
      Number.isFinite(parsedTimeout) && parsedTimeout >= 5_000
        ? Math.min(35_000, parsedTimeout)
        : 25_000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const result = await provider.resolveMedia(
        validation,
        expectedType,
        controller.signal
      );

      // Wrap authorized HTTPS media & thumbnail URLs with short-lived server-signed proxy tokens
      // so thumbnails never fail CORP/hotlink headers and MP4/JPG files save cleanly as attachments.
      const signInlineThumb = (thumbUrl: string, fallbackName: string): string => {
        if (thumbUrl && isSafeOutboundProviderUrl(thumbUrl)) {
          const token = signDownloadToken(thumbUrl, fallbackName);
          return `/api/download/file?token=${encodeURIComponent(token)}&inline=1`;
        }
        return thumbUrl;
      };

      const proxiedResult = {
        ...result,
        thumbnailUrl: signInlineThumb(result.thumbnailUrl, 'preview.jpg'),
        items: result.items.map((item) => ({
          ...item,
          thumbnailUrl: signInlineThumb(item.thumbnailUrl, `preview-${item.index}.jpg`),
          formats: item.formats.map((fmt) => {
            if (isSafeOutboundProviderUrl(fmt.downloadUrl)) {
              const token = signDownloadToken(fmt.downloadUrl, fmt.filename);
              return {
                ...fmt,
                downloadUrl: `/api/download/file?token=${encodeURIComponent(token)}`,
              };
            }
            return fmt;
          }),
        })),
      };

      res.status(200).json(proxiedResult);
    } catch (err) {
      const providerErr = err as Partial<ProviderError>;
      const rawStatus =
        typeof providerErr.httpStatus === 'number' ? providerErr.httpStatus : 422;
      // Map 502/503/504 upstream statuses to 422 so edge proxies do not overwrite our JSON error body
      const safeStatus = rawStatus >= 500 ? 422 : rawStatus;
      const code = providerErr.code || 'PROVIDER_ERROR';
      const message =
        typeof providerErr.message === 'string' && providerErr.message.length > 0
          ? providerErr.message
          : 'Unable to process this request right now. Please try again later.';

      res.status(safeStatus).json({
        status: 'error',
        code,
        message,
      });
    } finally {
      clearTimeout(timer);
    }
  });

  // Signed authorized media download & thumbnail proxy (prevents arbitrary URL proxying / SSRF)
  app.get('/api/download/file', async (req, res) => {
    const clientIp = getClientIp(req);
    const rateDecision = downloadLimiter.check(clientIp);
    if (!rateDecision.allowed) {
      res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
      res.status(429).json({
        status: 'error',
        code: 'RATE_LIMITED',
        message: 'Too many download requests. Please wait a moment and retry.',
      });
      return;
    }

    const token = typeof req.query.token === 'string' ? req.query.token : '';
    const isInline = req.query.inline === '1';
    const payload = verifyDownloadToken(token);
    if (!payload || !isSafeOutboundProviderUrl(payload.url)) {
      res.status(403).json({
        status: 'error',
        code: 'INVALID_URL',
        message: 'Download link is invalid or has expired. Please request the media again.',
      });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30_000);
    const maxBytes = 150 * 1024 * 1024; // 150 MB safety cap

    try {
      // Follow up to 3 HTTPS redirects safely, re-checking every hop against SSRF rules
      let currentUrl = payload.url;
      let upstream: Response | null = null;
      for (let hop = 0; hop < 4; hop++) {
        if (!isSafeOutboundProviderUrl(currentUrl)) {
          res.status(403).json({
            status: 'error',
            code: 'INVALID_URL',
            message: 'Blocked unsafe redirect target.',
          });
          return;
        }
        const resp = await fetch(currentUrl, {
          method: 'GET',
          redirect: 'manual',
          headers: { 'User-Agent': 'KlipKeep-Authorized-Downloader/1.0' },
          signal: controller.signal,
        });
        if (resp.status >= 300 && resp.status < 400) {
          const location = resp.headers.get('location');
          if (!location) break;
          currentUrl = new URL(location, currentUrl).toString();
          continue;
        }
        upstream = resp;
        break;
      }

      if (!upstream || !upstream.ok || !upstream.body) {
        res.status(422).json({
          status: 'error',
          code: 'MEDIA_UNAVAILABLE',
          message: 'Authorized media stream could not be retrieved from the provider.',
        });
        return;
      }

      const contentLengthHeader = upstream.headers.get('content-length');
      const declaredLength = contentLengthHeader ? Number(contentLengthHeader) : 0;
      if (declaredLength > maxBytes) {
        res.status(413).json({
          status: 'error',
          code: 'PROVIDER_ERROR',
          message: 'File exceeds the maximum supported download size.',
        });
        return;
      }

      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      res.setHeader('Content-Type', contentType);
      if (isInline && contentType.startsWith('image/')) {
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Cache-Control', 'private, max-age=300');
      } else {
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${payload.filename}"`
        );
        res.setHeader('Cache-Control', 'no-store');
      }
      if (declaredLength > 0) {
        res.setHeader('Content-Length', String(declaredLength));
      }

      const reader = upstream.body.getReader();
      let streamedBytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          streamedBytes += value.byteLength;
          if (streamedBytes > maxBytes) {
            controller.abort();
            res.destroy();
            return;
          }
          res.write(Buffer.from(value));
        }
      }
      res.end();
    } catch {
      if (!res.headersSent) {
        res.status(422).json({
          status: 'error',
          code: 'PROVIDER_TIMEOUT',
          message: 'Download stream timed out or was interrupted. Please try again.',
        });
      } else {
        res.end();
      }
    } finally {
      clearTimeout(timer);
    }
  });

  // Safe local demo asset download endpoint with strict path confinement
  app.get('/api/demo-asset/:assetId', (req, res) => {
    const assetEntry = DEMO_ASSET_MAP[req.params.assetId];
    if (!assetEntry) {
      res.status(404).json({
        status: 'error',
        code: 'MEDIA_UNAVAILABLE',
        message: 'Sample asset not found.',
      });
      return;
    }

    const baseDir = IS_PRODUCTION
      ? path.resolve(__dirname, 'dist', 'src', 'assets', 'images')
      : path.resolve(__dirname, 'src', 'assets', 'images');
    const resolvedFile = path.resolve(baseDir, assetEntry.file);

    if (!resolvedFile.startsWith(baseDir + path.sep) || !fs.existsSync(resolvedFile)) {
      res.status(404).json({
        status: 'error',
        code: 'MEDIA_UNAVAILABLE',
        message: 'Sample asset file is unavailable.',
      });
      return;
    }

    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${assetEntry.downloadName}"`
    );
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(resolvedFile);
  });

  // Validated Contact Form submission endpoint
  app.post('/api/contact', (req, res) => {
    const clientIp = getClientIp(req);
    const rateDecision = contactLimiter.check(clientIp);
    if (!rateDecision.allowed) {
      res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
      res.status(429).json({
        status: 'error',
        message: `Please wait ${rateDecision.retryAfterSeconds} seconds before sending another message.`,
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const topic = typeof body?.topic === 'string' ? body.topic.trim() : 'General Inquiry';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({
        status: 'error',
        message: 'Please enter your name (2–100 characters).',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email) || email.length > 160) {
      res.status(400).json({
        status: 'error',
        message: 'Please provide a valid email address.',
      });
      return;
    }

    if (message.length < 10 || message.length > 2500) {
      res.status(400).json({
        status: 'error',
        message: 'Please provide a message between 10 and 2,500 characters.',
      });
      return;
    }

    const referenceId = `KK-${Date.now().toString(36).toUpperCase()}`;
    res.status(200).json({
      status: 'ok',
      referenceId,
      topic,
      message: 'Your inquiry has been received. Our support team reviews messages within 1–2 business days.',
    });
  });

  // Dynamic sitemap.xml for SEO
  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const lastMod = new Date().toISOString().split('T')[0];
    const urls = SITEMAP_PATHS.map((routePath) => {
      const priority = routePath === '/' ? '1.0' : routePath.startsWith('/instagram-') ? '0.9' : '0.5';
      return `  <url>
    <loc>${baseUrl}${routePath}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
    }).join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`);
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  // Handle unknown /api/* routes cleanly as JSON (Express 4 & 5 compatible)
  app.use('/api', (_req, res) => {
    res.status(404).json({
      status: 'error',
      code: 'BAD_REQUEST',
      message: 'API endpoint not found.',
    });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Global safe error handler (never leaks stack traces)
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const isSyntaxError =
        err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400;
      if (isSyntaxError) {
        res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Malformed JSON body.',
        });
        return;
      }
      res.status(500).json({
        status: 'error',
        code: 'PROVIDER_ERROR',
        message: 'An unexpected server error occurred. Please try again.',
      });
    }
  );

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KlipKeep server listening on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
