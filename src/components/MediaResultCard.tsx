import {
  AlertCircle,
  ArrowDownToLine,
  Check,
  Film,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { downloadFileWithProgress } from '../services/downloadApi';
import type { MediaItem } from '../types/media';

interface MediaResultCardProps {
  item: MediaItem;
  totalItems: number;
  isDemo: boolean;
}

export function MediaResultCard({
  item,
  totalItems,
  isDemo,
}: MediaResultCardProps) {
  const [selectedFormatId, setSelectedFormatId] = useState(
    item.formats[0]?.id ?? ''
  );
  const [imageFailed, setImageFailed] = useState(false);
  const [downloadState, setDownloadState] = useState<
    'idle' | 'downloading' | 'completed' | 'failed'
  >('idle');
  const [progress, setProgress] = useState<number | null>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedFormat =
    item.formats.find((fmt) => fmt.id === selectedFormatId) ?? item.formats[0];

  async function handleDownload() {
    if (!selectedFormat || downloadState === 'downloading') return;
    setDownloadState('downloading');
    setProgress(5);
    setErrorMessage(null);

    try {
      await downloadFileWithProgress(
        selectedFormat.downloadUrl,
        selectedFormat.filename,
        (pct) => setProgress(pct)
      );
      setDownloadState('completed');
    } catch {
      setDownloadState('failed');
      setErrorMessage('Transfer interrupted. Check your connection and retry.');
    }
  }

  const indexFormatted = String(item.index).padStart(2, '0');

  return (
    <article className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-slate-300">
      {/* Media Thumbnail */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        {!imageFailed && item.thumbnailUrl ? (
          <img
            src={item.thumbnailUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400 p-4 text-center">
            {item.kind === 'video' ? (
              <Film className="w-8 h-8" aria-hidden="true" />
            ) : (
              <ImageIcon className="w-8 h-8" aria-hidden="true" />
            )}
            <span className="text-xs font-medium text-slate-500">
              {item.title}
            </span>
          </div>
        )}

        {/* Measured bottom scrim for legibility when overlay info exists */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent flex items-end justify-between px-3.5 pb-2.5 text-xs text-white/95 font-medium">
          <span className="font-mono tabular-nums">
            {totalItems > 1 ? `Slide ${indexFormatted}/${String(totalItems).padStart(2, '0')}` : item.kind === 'video' ? 'Video' : 'Photo'}
          </span>
          {item.duration && (
            <span className="font-mono tabular-nums">{item.duration}</span>
          )}
        </div>
      </div>

      {/* Details & Download Actions */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <h4 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
            {item.title}
          </h4>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-mono tabular-nums">
            <span>{selectedFormat?.format || 'FILE'}</span>
            {selectedFormat?.quality && (
              <>
                <span aria-hidden="true">·</span>
                <span>{selectedFormat.quality}</span>
              </>
            )}
            {(selectedFormat?.dimensions || item.dimensions) && (
              <>
                <span aria-hidden="true">·</span>
                <span>{selectedFormat?.dimensions || item.dimensions}</span>
              </>
            )}
            {selectedFormat?.fileSize && (
              <>
                <span aria-hidden="true">·</span>
                <span>{selectedFormat.fileSize}</span>
              </>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {item.formats.length > 1 && (
            <div>
              <label
                htmlFor={`format-${item.id}`}
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Format &amp; quality
              </label>
              <select
                id={`format-${item.id}`}
                value={selectedFormatId}
                onChange={(e) => {
                  setSelectedFormatId(e.target.value);
                  setDownloadState('idle');
                  setErrorMessage(null);
                }}
                className="w-full min-h-[40px] px-3 py-2 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-rose-600"
              >
                {item.formats.map((fmt) => (
                  <option key={fmt.id} value={fmt.id}>
                    {fmt.quality} ({fmt.format}
                    {fmt.fileSize ? ` · ${fmt.fileSize}` : ''})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Download Progress Bar */}
          {downloadState === 'downloading' && (
            <div className="space-y-1" role="status" aria-live="polite">
              <div className="flex items-center justify-between text-xs text-slate-600 font-mono tabular-nums">
                <span>Saving file…</span>
                <span>{progress !== null ? `${progress}%` : 'Streaming'}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-600 transition-transform duration-150 origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0.08, (progress ?? 50) / 100)})`,
                  }}
                />
              </div>
            </div>
          )}

          {downloadState === 'failed' && errorMessage && (
            <div className="flex items-start gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={downloadState === 'downloading' || !selectedFormat}
            className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
              downloadState === 'completed'
                ? 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                : downloadState === 'failed'
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {downloadState === 'downloading' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Downloading…</span>
              </>
            ) : downloadState === 'completed' ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>{isDemo ? 'Sample Saved · Save Again' : 'Saved · Download Again'}</span>
              </>
            ) : downloadState === 'failed' ? (
              <>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Retry Download</span>
              </>
            ) : (
              <>
                <ArrowDownToLine className="w-4 h-4" aria-hidden="true" />
                <span>{selectedFormat?.label || 'Download'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
