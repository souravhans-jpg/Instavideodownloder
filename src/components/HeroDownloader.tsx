import { Play } from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import {
  TOOL_SWITCHER_TABS,
  type DownloaderPageConfig,
} from '../data/pagesConfig';
import { validateInstagramUrl } from '../server/urlValidator';
import { requestMediaDownload } from '../services/downloadApi';
import type {
  DownloadErrorResponse,
  DownloadSuccessResponse,
  ProviderNotConfiguredResponse,
} from '../types/media';
import { DownloadButton } from './DownloadButton';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';
import { MediaPreview } from './MediaPreview';
import { URLInput } from './URLInput';

interface HeroDownloaderProps {
  page: DownloaderPageConfig;
}

export function HeroDownloader({ page }: HeroDownloaderProps) {
  const { t } = useLanguage();
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DownloadSuccessResponse | null>(null);
  const [notConfigured, setNotConfigured] =
    useState<ProviderNotConfiguredResponse | null>(null);
  const [error, setError] = useState<DownloadErrorResponse | null>(null);
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  // Reset form state cleanly when switching tool pages
  useEffect(() => {
    abortRef.current?.abort();
    setUrlInput('');
    setLoading(false);
    setResult(null);
    setNotConfigured(null);
    setError(null);
    setClipboardNotice(null);
  }, [page.slug]);

  const liveValidation = useMemo(() => {
    if (!urlInput.trim()) return null;
    return validateInstagramUrl(urlInput);
  }, [urlInput]);

  async function executeRequest(targetUrl: string, useDemoMode: boolean) {
    setClipboardNotice(null);
    setError(null);
    setNotConfigured(null);
    setResult(null);

    const validation = validateInstagramUrl(targetUrl);
    if (!validation.ok) {
      setError({
        status: 'error',
        code: validation.code,
        message: validation.message,
      });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    try {
      const response = await requestMediaDownload({
        url: validation.normalizedUrl,
        expectedType: page.expectedType,
        demo: useDemoMode,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      if (response.status === 'ok') {
        setResult(response);
      } else if (response.status === 'not_configured') {
        setNotConfigured(response);
      } else {
        setError(response);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      setError({
        status: 'error',
        code: 'PROVIDER_ERROR',
        message:
          'Network error while contacting the KlipKeep API. Please check your connection and try again.',
      });
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void executeRequest(urlInput, false);
  }

  function handleLaunchDemo() {
    const demoUrl =
      liveValidation && liveValidation.ok
        ? liveValidation.normalizedUrl
        : page.sampleUrl;
    setUrlInput(demoUrl);
    void executeRequest(demoUrl, true);
  }

  function handleReset() {
    abortRef.current?.abort();
    setUrlInput('');
    setLoading(false);
    setResult(null);
    setNotConfigured(null);
    setError(null);
    setClipboardNotice(null);
  }

  function handleCancelLoading() {
    abortRef.current?.abort();
    setLoading(false);
  }

  return (
    <section className="relative bg-white border-b border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-14 sm:pt-14 sm:pb-20 text-center">
        {/* Interactive Tool Switcher Tabs */}
        <nav
          aria-label="Instagram downloader tools"
          className="inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 bg-slate-100 rounded-xl mb-8"
        >
          {TOOL_SWITCHER_TABS.map((tab) => {
            const isActive = page.slug === tab.slug;
            return (
              <Link
                key={tab.slug}
                to={tab.slug}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {/* Headline & Subtitle */}
        <div className="max-w-3xl mx-auto space-y-4">
          <h1
            className="font-bold tracking-tight text-slate-950 leading-[1.12]"
            style={{ fontSize: 'clamp(2.1rem, 4vw, 3.25rem)' }}
          >
            {page.headline}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {page.subtitle}
          </p>
        </div>

        {/* Downloader Form Card */}
        <div className="mt-9 max-w-3xl mx-auto">
          <div className="p-3 sm:p-4 bg-white border border-slate-200/90 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col sm:flex-row items-stretch gap-3"
            >
              <URLInput
                value={urlInput}
                onChange={(next) => {
                  setUrlInput(next);
                  setClipboardNotice(null);
                  if (error) setError(null);
                }}
                onPasteSuccess={() => setClipboardNotice(null)}
                onClipboardError={(msg) => setClipboardNotice(msg)}
                onClear={handleReset}
                placeholder={page.inputPlaceholder}
                disabled={loading}
                hasError={Boolean(error)}
              />
              <DownloadButton loading={loading} />
            </form>

            {/* Quiet inline feedback line below input */}
            <div className="mt-3 px-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="text-left">
                {clipboardNotice ? (
                  <span className="text-amber-700 font-medium">
                    {clipboardNotice}
                  </span>
                ) : liveValidation && liveValidation.ok ? (
                  <span>
                    {t.downloader.detectedLabel}:{' '}
                    <strong className="font-semibold text-slate-800 capitalize">
                      {liveValidation.detectedType}
                    </strong>{' '}
                    <span aria-hidden="true">·</span> Ready to check
                  </span>
                ) : (
                  <span>{page.supportedFormatsSummary}</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleLaunchDemo}
                disabled={loading}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.downloader.tryDemo}</span>
              </button>
            </div>
          </div>

          {/* Unboxed Trust & Authorization Line */}
          <p className="mt-5 text-xs sm:text-sm text-slate-500">
            {t.downloader.trustLine}
          </p>
        </div>

        {/* Dynamic States: Loading, Preview / Provider Setup, or Resolved MediaPreview */}
        <div className="max-w-4xl mx-auto">
          {loading && (
            <LoadingState
              normalizedUrl={
                liveValidation && liveValidation.ok
                  ? liveValidation.normalizedUrl
                  : undefined
              }
              detectedType={
                liveValidation && liveValidation.ok
                  ? liveValidation.detectedType
                  : undefined
              }
              onCancel={handleCancelLoading}
            />
          )}

          {!loading && (error || notConfigured) && (
            <ErrorState
              error={error ?? undefined}
              notConfigured={notConfigured ?? undefined}
              onRetry={() => void executeRequest(urlInput, false)}
              onReset={handleReset}
              onLaunchDemo={handleLaunchDemo}
            />
          )}

          {!loading && result && (
            <MediaPreview
              result={result}
              onReset={handleReset}
              onExitDemo={result.isDemo ? handleReset : undefined}
            />
          )}
        </div>
      </div>
    </section>
  );
}
