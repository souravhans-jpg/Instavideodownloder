import { Loader2, X } from 'lucide-react';

interface LoadingStateProps {
  normalizedUrl?: string;
  detectedType?: string;
  onCancel?: () => void;
}

export function LoadingState({
  normalizedUrl,
  detectedType,
  onCancel,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-6 p-6 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
          <Loader2 className="w-5 h-5 text-rose-600 animate-spin" aria-hidden="true" />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-semibold text-slate-900">
            Validating link and requesting authorized media metadata…
          </p>
          <p className="text-xs text-slate-500 truncate">
            {detectedType ? `Detected ${detectedType} · ` : ''}
            {normalizedUrl || 'Contacting server API'}
          </p>
        </div>
      </div>

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Cancel</span>
        </button>
      )}
    </div>
  );
}
