import { Info, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { DownloadSuccessResponse } from '../types/media';
import { MediaResultCard } from './MediaResultCard';

interface MediaPreviewProps {
  result: DownloadSuccessResponse;
  onReset: () => void;
  onExitDemo?: () => void;
}

export function MediaPreview({
  result,
  onReset,
  onExitDemo,
}: MediaPreviewProps) {
  const { t } = useLanguage();
  const isMultiple = result.items.length > 1;

  return (
    <section
      aria-label="Downloadable media preview"
      className="mt-8 text-left space-y-5"
    >
      {/* Explicit Demo Mode Notice Banner */}
      {result.isDemo && (
        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-slate-900">
                {t.downloader.demoBannerTitle}
              </p>
              <p className="text-xs leading-relaxed text-slate-700">
                {t.downloader.demoBannerBody}
              </p>
            </div>
          </div>
          {onExitDemo && (
            <button
              type="button"
              onClick={onExitDemo}
              className="inline-flex items-center justify-center min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-amber-300 hover:bg-amber-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.downloader.exitDemo}
            </button>
          )}
        </div>
      )}

      {/* Result Metadata Header */}
      <div className="p-5 sm:p-6 bg-slate-50 border border-slate-200/90 rounded-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200/80">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-900">
                @{result.author.username}
              </span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{result.mediaType}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {result.items.length}{' '}
                {result.items.length === 1 ? 'item' : 'items'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{result.providerName}</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
              {result.caption}
            </p>
            <p className="text-xs font-mono text-slate-400 truncate">
              {result.normalizedUrl}
            </p>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.downloader.reset}</span>
          </button>
        </div>

        {/* Media Result Cards Grid */}
        <div
          className={
            isMultiple
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
              : 'max-w-md mx-auto'
          }
        >
          {result.items.map((item) => (
            <MediaResultCard
              key={item.id}
              item={item}
              totalItems={result.items.length}
              isDemo={result.isDemo}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
