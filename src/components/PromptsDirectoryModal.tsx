import { Layers, RotateCcw, X } from 'lucide-react';
import type { GamePrompt, Language } from '../types';
import type { Translations } from '../i18n';

interface PromptsDirectoryModalProps {
  prompts: GamePrompt[];
  usedPromptIds: Set<string>;
  categoryLabel: string;
  isOpen: boolean;
  lang: Language;
  t: Translations;
  onReshuffle: () => void;
  onClose: () => void;
}

export function PromptsDirectoryModal({
  prompts,
  usedPromptIds,
  categoryLabel,
  isOpen,
  lang,
  t,
  onReshuffle,
  onClose,
}: PromptsDirectoryModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompts-directory-title"
    >
      <div className="relative flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#101522] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#080B12] text-[#D4AF37]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 id="prompts-directory-title" className="font-display text-lg font-bold text-[#F8FAFC]">
                {t.promptsModalTitle} · {categoryLabel}
              </h2>
              <p className="text-xs text-[#94A3B8]">{t.promptsModalSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReshuffle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/35 bg-[#080B12] px-3 py-2 text-xs font-semibold text-[#F3D37A] transition-colors hover:bg-[#D4AF37]/15 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.reshuffleDeckBtn}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeModal}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#080B12] text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {prompts.map((item, idx) => {
              const isUsed = usedPromptIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border px-4 py-3.5 transition-colors ${
                    isUsed
                      ? 'border-white/5 bg-[#080B12]/50 opacity-60'
                      : 'border-white/10 bg-[#080B12]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#F3D37A]">
                      {String(idx + 1).padStart(2, '0')} · {lang === 'ar' ? item.titleAr : item.title}
                    </span>
                    {isUsed && <span className="text-[#94A3B8]">{t.statusPlayed}</span>}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#F8FAFC]">
                    {lang === 'ar' ? item.textAr : item.text}
                  </p>
                  {lang === 'ar' && (
                    <p dir="ltr" className="mt-1 text-xs text-[#94A3B8]">
                      {item.text}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
