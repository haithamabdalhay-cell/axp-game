import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RefreshCw,
  RotateCw,
  Sparkles,
  X,
} from 'lucide-react';
import type { GamePrompt, Language, Participant } from '../types';
import type { Translations } from '../i18n';
import { BrandLogo } from './BrandLogo';
import { playWinFanfare } from '../utils/sound';

interface ChallengeRevealModalProps {
  participant: Participant | null;
  prompt: GamePrompt | null;
  categoryLabel: string;
  isOpen: boolean;
  muted: boolean;
  lang: Language;
  logoUrl: string | null;
  t: Translations;
  onDrawAnotherCard: () => void;
  onSpinAgain: () => void;
  onCompleteTurn: () => void;
  onClose: () => void;
}

export function ChallengeRevealModal({
  participant,
  prompt,
  categoryLabel,
  isOpen,
  muted,
  lang,
  logoUrl,
  t,
  onDrawAnotherCard,
  onSpinAgain,
  onCompleteTurn,
  onClose,
}: ChallengeRevealModalProps) {
  useEffect(() => {
    if (!isOpen || !participant || !prompt) return;

    playWinFanfare(muted);

    const colors = prompt.isJoker
      ? ['#F3D37A', '#D4AF37', '#F59E0B', '#FFFFFF']
      : ['#D4AF37', '#F3D37A', '#FFF6D6', '#4ADE80', '#FFFFFF'];

    confetti({
      particleCount: 70,
      spread: 76,
      origin: { y: 0.56 },
      colors,
      disableForReducedMotion: true,
    });
  }, [isOpen, participant, prompt, muted]);

  if (!isOpen || !participant || !prompt) return null;

  const groupLabel =
    participant.group === 'manager'
      ? t.groupManagerLabel
      : participant.group === 'sales'
      ? t.groupSalesLabel
      : t.groupGuestLabel;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="challenge-modal-player"
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[#D4AF37]/55 bg-[#101522] p-7 sm:p-10 shadow-2xl">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-44"
          style={{
            background:
              'radial-gradient(ellipse at top, rgba(212, 175, 55, 0.24) 0%, rgba(16, 21, 34, 0) 72%)',
          }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeModal}
          className="absolute end-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#080B12]/80 text-[#E2E8F0] transition-colors hover:border-[#D4AF37]/50 hover:text-[#FFFFFF]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-4">
            <BrandLogo logoUrl={logoUrl} size="sm" />
          </div>

          {/* Unboxed typographic metadata kicker */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[#CBD5E1]">
            <span className="text-[#F3D37A]">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{groupLabel}</span>
            {prompt.isJoker && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t.jokerBadgeLabel}</span>
                </span>
              </>
            )}
          </div>

          <h2
            id="challenge-modal-player"
            className="mt-2.5 font-display text-3xl sm:text-5xl font-extrabold text-[#FFFFFF] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {participant.name}
          </h2>

          {/* Drawn Challenge / Question Card (No timer, pure stage clarity) */}
          <div
            className={`mt-6 w-full rounded-xl border px-6 py-6 sm:px-8 sm:py-7 ${
              prompt.isJoker
                ? 'border-amber-400/55 bg-amber-500/10'
                : 'border-[#D4AF37]/40 bg-[#080B12]/95'
            }`}
          >
            <p className="text-xs sm:text-sm font-bold tracking-wide text-[#F3D37A]">
              {lang === 'ar' ? prompt.titleAr : prompt.title}
              {lang === 'ar' && (
                <span className="ms-2 font-normal text-[#94A3B8]">· {prompt.title}</span>
              )}
            </p>

            {lang === 'ar' ? (
              <div className="mt-3 space-y-2.5">
                <p
                  className="font-display text-xl sm:text-2xl font-bold text-[#FFFFFF] leading-relaxed"
                  style={{ textWrap: 'balance' }}
                >
                  {prompt.textAr}
                </p>
                <p
                  dir="ltr"
                  className="text-sm sm:text-base font-medium text-[#CBD5E1] leading-relaxed"
                >
                  {prompt.text}
                </p>
              </div>
            ) : (
              <p
                dir="ltr"
                className="mt-3 font-display text-xl sm:text-3xl font-bold text-[#FFFFFF] leading-snug"
                style={{ textWrap: 'balance' }}
              >
                {prompt.text}
              </p>
            )}
          </div>

          {/* Primary & Secondary Stage Controls */}
          <div className="mt-7 flex w-full flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onCompleteTurn}
              className="gold-cta inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-extrabold whitespace-nowrap"
            >
              <Check className="h-4 w-4" />
              <span>{t.completeTurnBtn}</span>
              {lang === 'ar' ? (
                <ArrowLeft className="h-4 w-4" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onDrawAnotherCard}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#080B12] px-5 py-3.5 text-sm font-semibold text-[#F3D37A] transition-colors hover:bg-[#D4AF37]/12 whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{t.drawAnotherCardBtn}</span>
            </button>

            <button
              type="button"
              onClick={onSpinAgain}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#080B12] px-5 py-3.5 text-sm font-semibold text-[#E2E8F0] transition-colors hover:border-[#D4AF37]/40 hover:text-[#FFFFFF] whitespace-nowrap"
            >
              <RotateCw className="h-4 w-4" />
              <span>{t.spinAgainForPlayerBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
