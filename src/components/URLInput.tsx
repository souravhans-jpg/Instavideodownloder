import { ClipboardPaste, Link2, X } from 'lucide-react';
import { useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface URLInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  onPasteSuccess?: (pastedValue: string) => void;
  onClipboardError?: (message: string) => void;
  onClear: () => void;
  placeholder: string;
  disabled?: boolean;
  hasError?: boolean;
  inputId?: string;
}

export function URLInput({
  value,
  onChange,
  onPasteSuccess,
  onClipboardError,
  onClear,
  placeholder,
  disabled = false,
  hasError = false,
  inputId = 'instagram-url-input',
}: URLInputProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  async function handlePasteClick() {
    if (disabled) return;
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
      inputRef.current?.focus();
      onClipboardError?.(t.downloader.clipboardDenied);
      return;
    }

    try {
      const clipText = (await navigator.clipboard.readText()).trim();
      if (!clipText) {
        inputRef.current?.focus();
        onClipboardError?.(t.downloader.clipboardEmpty);
        return;
      }
      onChange(clipText);
      onPasteSuccess?.(clipText);
    } catch {
      inputRef.current?.focus();
      onClipboardError?.(t.downloader.clipboardDenied);
    }
  }

  return (
    <div
      className={`relative flex-1 flex items-center bg-white rounded-xl border transition-colors ${
        hasError
          ? 'border-rose-400 ring-2 ring-rose-100'
          : 'border-slate-300 focus-within:border-rose-600 focus-within:ring-2 focus-within:ring-rose-100'
      }`}
    >
      <label htmlFor={inputId} className="sr-only">
        Instagram URL
      </label>
      <Link2
        className="w-5 h-5 text-slate-400 ml-3.5 shrink-0"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={inputId}
        type="text"
        inputMode="url"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={hasError}
        className="w-full min-w-0 min-h-[52px] px-3 py-3 text-base text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none disabled:opacity-60"
      />

      <div className="flex items-center gap-1 pr-2 shrink-0">
        {value.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              onClear();
              inputRef.current?.focus();
            }}
            disabled={disabled}
            aria-label={t.downloader.clear}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.downloader.clear}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void handlePasteClick()}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 hover:text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.downloader.paste}</span>
          </button>
        )}
      </div>
    </div>
  );
}
