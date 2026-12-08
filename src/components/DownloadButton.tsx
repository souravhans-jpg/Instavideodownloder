import { ArrowDownToLine, Loader2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface DownloadButtonProps {
  loading: boolean;
  disabled?: boolean;
  label?: string;
}

export function DownloadButton({
  loading,
  disabled = false,
  label,
}: DownloadButtonProps) {
  const { t } = useLanguage();

  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3 text-base font-semibold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
    >
      {loading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
          <span>{t.downloader.processing}</span>
        </>
      ) : (
        <>
          <ArrowDownToLine className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{label || t.downloader.download}</span>
        </>
      )}
    </button>
  );
}
