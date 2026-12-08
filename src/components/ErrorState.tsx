import {
  AlertCircle,
  Clock,
  ExternalLink,
  Lock,
  Play,
  RotateCcw,
  ServerCog,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type {
  DownloadErrorResponse,
  ProviderNotConfiguredResponse,
} from '../types/media';

interface ErrorStateProps {
  error?: DownloadErrorResponse;
  notConfigured?: ProviderNotConfiguredResponse;
  onRetry?: () => void;
  onReset: () => void;
  onLaunchDemo?: () => void;
}

function isOfficialInstagramEmbedUrl(url?: string): url is string {
  if (!url) return false;
  return /^https:\/\/www\.instagram\.com\/(p|reel|tv)\/[A-Za-z0-9_-]{5,64}\/embed\/captioned\/$/.test(
    url
  );
}

export function ErrorState({
  error,
  notConfigured,
  onRetry,
  onReset,
  onLaunchDemo,
}: ErrorStateProps) {
  const { t } = useLanguage();

  if (notConfigured) {
    const safeEmbedUrl = isOfficialInstagramEmbedUrl(notConfigured.embedUrl)
      ? notConfigured.embedUrl
      : null;

    return (
      <div
        role="region"
        aria-label="Instagram preview and provider setup"
        className="mt-6 p-5 sm:p-6 bg-slate-50 border border-slate-200 rounded-2xl text-left space-y-5"
      >
        <div
          className={
            safeEmbedUrl
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
              : 'space-y-5'
          }
        >
          {/* Official Instagram Post / Reel Live Embed Preview */}
          {safeEmbedUrl && (
            <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800 capitalize">
                  Live {notConfigured.detectedType} Preview
                </span>
                <a
                  href={notConfigured.normalizedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700 font-medium transition-colors whitespace-nowrap"
                >
                  <span>Open on Instagram</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="bg-white">
                <iframe
                  src={safeEmbedUrl}
                  title="Official Instagram post preview"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                  sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation allow-forms"
                  className="w-full h-[520px] border-0 bg-white"
                />
              </div>
            </div>
          )}

          {/* Download Action & Provider Configuration Panel */}
          <div className={safeEmbedUrl ? 'lg:col-span-6 space-y-5' : 'space-y-5'}>
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <ServerCog className="w-5 h-5 text-slate-700" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <h3 className="text-base font-semibold text-slate-900">
                  Video Preview Ready · Connect API to Unlock Direct Download
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {notConfigured.message}
                </p>
              </div>
            </div>

            {/* Explicit Download Option Status */}
            <div className="p-4 bg-white border border-slate-200/90 rounded-xl space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-800">
                  Direct File Download
                </span>
                <span className="font-mono text-slate-500">
                  MP4 / JPG · Provider API Needed
                </span>
              </div>
              <button
                type="button"
                disabled
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-400 bg-slate-100 border border-slate-200 rounded-xl cursor-not-allowed"
              >
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Download Video (MP4) — Add API Key in Secrets</span>
              </button>
              <p className="text-xs text-slate-500 leading-relaxed">
                Once you add your authorized media API key in{' '}
                <strong className="text-slate-700">Settings → Secrets</strong>,
                this button automatically unlocks direct MP4 and JPG saving with
                live progress tracking.
              </p>
            </div>

            <div className="p-4 bg-white border border-slate-200/90 rounded-xl space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-500">
                <span className="font-semibold text-slate-700">Validated URL:</span>
                <span className="font-mono text-slate-800 break-all">
                  {notConfigured.normalizedUrl}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Type:{' '}
                  <strong className="text-slate-800 capitalize">
                    {notConfigured.detectedType}
                  </strong>
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="font-semibold text-slate-800">
                  Add either option in Settings → Secrets (server-side only):
                </p>
                <div className="space-y-1 text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-700">1. Authorized Media API / RapidAPI: </span>
                    <code className="font-mono text-slate-900">
                      MEDIA_PROVIDER_API_URL
                    </code>
                    {' · '}
                    <code className="font-mono text-slate-900">
                      MEDIA_PROVIDER_API_KEY
                    </code>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-700">2. Official Meta oEmbed: </span>
                    <code className="font-mono text-slate-900">
                      META_OEMBED_ACCESS_TOKEN
                    </code>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {onLaunchDemo && (
                <button
                  type="button"
                  onClick={onLaunchDemo}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>{t.downloader.tryDemo}</span>
                </button>
              )}
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Re-check API</span>
                </button>
              )}
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.downloader.reset}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!error) return null;

  const isPrivate = error.code === 'PRIVATE_OR_RESTRICTED';
  const isRateLimited = error.code === 'RATE_LIMITED';
  const isTimeout = error.code === 'PROVIDER_TIMEOUT';

  const Icon = isPrivate
    ? Lock
    : isRateLimited || isTimeout
    ? Clock
    : error.code === 'UNSUPPORTED_DOMAIN'
    ? ShieldAlert
    : AlertCircle;

  const titleByCode: Record<DownloadErrorResponse['code'], string> = {
    INVALID_URL: 'Invalid Instagram link',
    UNSUPPORTED_DOMAIN: 'Unsupported website domain',
    UNSUPPORTED_PATH: 'Unsupported Instagram URL format',
    RATE_LIMITED: 'Rate limit reached',
    PROVIDER_TIMEOUT: 'Request timed out',
    MEDIA_UNAVAILABLE: 'Media unavailable',
    PRIVATE_OR_RESTRICTED: 'Private or restricted account',
    PROVIDER_ERROR: 'Unable to retrieve media',
    BAD_REQUEST: 'Invalid request',
  };

  return (
    <div
      role="alert"
      className="mt-6 p-5 bg-rose-50/60 border border-rose-200 rounded-2xl text-left flex flex-col sm:flex-row sm:items-start justify-between gap-4"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-white border border-rose-200 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-rose-600" aria-hidden="true" />
        </div>
        <div className="space-y-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">
            {titleByCode[error.code]}
          </h3>
          <p className="text-sm leading-relaxed text-slate-700">
            {error.message}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onRetry &&
          error.code !== 'INVALID_URL' &&
          error.code !== 'UNSUPPORTED_DOMAIN' &&
          error.code !== 'UNSUPPORTED_PATH' && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.downloader.retry}</span>
            </button>
          )}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{t.downloader.clear}</span>
        </button>
      </div>
    </div>
  );
}
