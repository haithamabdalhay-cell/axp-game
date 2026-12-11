import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Mic2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Timer,
  Trophy,
  UserCheck,
} from 'lucide-react';
import type {
  Language,
  Participant,
  SalesChallengeVariant,
  SalesMatchup,
} from '../types';
import type { Translations } from '../i18n';
import type { SalesRuleItem } from '../data/gamesData';
import { playCountdownChime, playTickSound, playWinFanfare } from '../utils/sound';

interface SalesChallengeArenaProps {
  managers: Participant[];
  salesMembers: Participant[];
  rules: SalesRuleItem[];
  playedManagerIds: Set<string>;
  playedSalesIds: Set<string>;
  muted: boolean;
  lang: Language;
  t: Translations;
  onRecordRound: (
    matchup: SalesMatchup,
    winnerSide: 'manager' | 'sales' | 'tie'
  ) => void;
}

const FIVE_MINUTES_SEC = 5 * 60;

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function pickRandomFromPool(
  pool: Participant[],
  playedIds: Set<string>,
  excludeId?: string
): Participant | null {
  const active = pool.filter((p) => p.active && p.id !== excludeId);
  const candidates = active.length > 0 ? active : pool.filter((p) => p.active);
  if (candidates.length === 0) return null;

  const unplayed = candidates.filter((p) => !playedIds.has(p.id));
  const source = unplayed.length > 0 ? unplayed : candidates;
  return source[Math.floor(Math.random() * source.length)];
}

export function SalesChallengeArena({
  managers,
  salesMembers,
  rules,
  playedManagerIds,
  playedSalesIds,
  muted,
  lang,
  t,
  onRecordRound,
}: SalesChallengeArenaProps) {
  const [variant, setVariant] = useState<SalesChallengeVariant>('standard');
  const [matchup, setMatchup] = useState<SalesMatchup | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(FIVE_MINUTES_SEC);
  const [timerRunning, setTimerRunning] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [lastOutcomeBanner, setLastOutcomeBanner] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!timerRunning) {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playWinFanfare(muted);
          return 0;
        }
        const next = prev - 1;
        if (next === 60) {
          playCountdownChime(muted, 2);
        } else if (next <= 5 && next > 0) {
          playCountdownChime(muted, 1);
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerRunning, muted]);

  const handleDrawMatchup = () => {
    const manager = pickRandomFromPool(managers, playedManagerIds, matchup?.manager.id);
    const salesMember = pickRandomFromPool(salesMembers, playedSalesIds, matchup?.salesMember.id);
    if (!manager || !salesMember) return;

    playTickSound(muted, 1.15);
    setTimerRunning(false);
    setSecondsLeft(FIVE_MINUTES_SEC);
    setLastOutcomeBanner(null);
    setMatchup({ manager, salesMember, variant });
  };

  const handleRerollManager = () => {
    if (!matchup) return;
    const manager = pickRandomFromPool(managers, playedManagerIds, matchup.manager.id);
    if (!manager) return;
    playTickSound(muted, 1.05);
    setMatchup({ ...matchup, manager });
  };

  const handleRerollSales = () => {
    if (!matchup) return;
    const salesMember = pickRandomFromPool(salesMembers, playedSalesIds, matchup.salesMember.id);
    if (!salesMember) return;
    playTickSound(muted, 1.05);
    setMatchup({ ...matchup, salesMember });
  };

  const handleSelectWinner = (winnerSide: 'manager' | 'sales' | 'tie') => {
    if (!matchup) return;
    setTimerRunning(false);

    const activeMatchup: SalesMatchup = { ...matchup, variant };
    onRecordRound(activeMatchup, winnerSide);

    if (winnerSide !== 'tie') {
      playWinFanfare(muted);
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#F3D37A', '#4ADE80', '#FFFFFF'],
        disableForReducedMotion: true,
      });
    }

    const msg =
      winnerSide === 'manager'
        ? `${t.winnerManagerTag}: ${matchup.manager.name}`
        : winnerSide === 'sales'
        ? `${t.winnerSalesTag}: ${matchup.salesMember.name}`
        : `${t.winnerTieTag}: ${matchup.manager.name} ${t.vsLabel} ${matchup.salesMember.name}`;

    setLastOutcomeBanner(msg);
    setMatchup(null);
    setSecondsLeft(FIVE_MINUTES_SEC);
  };

  const canDraw =
    managers.some((m) => m.active) && salesMembers.some((s) => s.active);

  const isLowTime = secondsLeft > 0 && secondsLeft <= 60;
  const isTimeUp = secondsLeft === 0;

  return (
    <div className="flex w-full flex-col gap-5">
      {/* Arena Header & Variant Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1
            className="font-display text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]"
            style={{ textWrap: 'balance' }}
          >
            {t.salesArenaTitle}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#CBD5E1]">{t.salesArenaSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-xl border border-white/10 bg-[#080B12] p-1">
            <button
              type="button"
              onClick={() => setVariant('standard')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                variant === 'standard'
                  ? 'bg-[#D4AF37]/20 text-[#F3D37A]'
                  : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
              }`}
            >
              {t.salesVariantStandard}
            </button>
            <button
              type="button"
              onClick={() => setVariant('karaoke')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                variant === 'karaoke'
                  ? 'bg-[#D4AF37]/20 text-[#F3D37A]'
                  : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
              }`}
            >
              <Mic2 className="h-3.5 w-3.5" />
              <span>{t.salesVariantKaraoke}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setRulesOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#080B12] px-3.5 py-2 text-xs font-bold text-[#E2E8F0] transition-colors hover:border-[#D4AF37]/50 hover:text-[#F3D37A] whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>{rulesOpen ? t.rulesToggleHide : t.rulesToggleShow}</span>
            {rulesOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Optional Karaoke Variant Banner */}
      {variant === 'karaoke' && (
        <div className="flex items-center gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-3 text-xs sm:text-sm font-medium text-[#F8DF8E]">
          <Mic2 className="h-4 w-4 shrink-0 text-[#F3D37A]" />
          <span>{t.karaokeNote}</span>
        </div>
      )}

      {/* Last Round Outcome Confirmation */}
      {lastOutcomeBanner && !matchup && (
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-emerald-400/45 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-300">
          <Trophy className="h-4 w-4 text-[#F3D37A]" />
          <span>{lastOutcomeBanner}</span>
        </div>
      )}

      {/* Dual Matchup Stage Cards */}
      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-11">
        {/* Corner 1: Manager (Playing Sales) */}
        <div className="md:col-span-5 flex flex-col justify-between rounded-2xl border border-[#D4AF37]/35 bg-[#080B12]/90 p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3D37A]">
                <Briefcase className="h-3.5 w-3.5" />
                <span>{t.managerCornerTitle}</span>
              </span>
              {matchup && (
                <button
                  type="button"
                  onClick={handleRerollManager}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-[#D4AF37]/45 hover:text-[#F3D37A] whitespace-nowrap"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>{t.rerollSideBtn}</span>
                </button>
              )}
            </div>

            <div className="mt-4 min-h-[76px] flex items-center">
              {matchup ? (
                <h2
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {matchup.manager.name}
                </h2>
              ) : (
                <p className="text-sm text-[#94A3B8]">{t.matchupPlaceholderManager}</p>
              )}
            </div>
          </div>

          <p className="mt-4 border-t border-white/8 pt-3 text-xs text-[#CBD5E1]">
            {t.managerRoleSubtitle}
          </p>
        </div>

        {/* Center VS & Draw Matchup Trigger */}
        <div className="md:col-span-1 flex flex-row md:flex-col items-center justify-center gap-3 py-1">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/55 bg-[#101522] font-display text-sm font-extrabold text-[#F3D37A]">
            {t.vsLabel}
          </div>
        </div>

        {/* Corner 2: Sales Member (Playing Client) */}
        <div className="md:col-span-5 flex flex-col justify-between rounded-2xl border border-sky-400/35 bg-[#080B12]/90 p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300">
                <UserCheck className="h-3.5 w-3.5" />
                <span>{t.salesCornerTitle}</span>
              </span>
              {matchup && (
                <button
                  type="button"
                  onClick={handleRerollSales}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-sky-400/50 hover:text-sky-300 whitespace-nowrap"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>{t.rerollSideBtn}</span>
                </button>
              )}
            </div>

            <div className="mt-4 min-h-[76px] flex items-center">
              {matchup ? (
                <h2
                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {matchup.salesMember.name}
                </h2>
              ) : (
                <p className="text-sm text-[#94A3B8]">{t.matchupPlaceholderSales}</p>
              )}
            </div>
          </div>

          <p className="mt-4 border-t border-white/8 pt-3 text-xs text-[#CBD5E1]">
            {t.salesRoleSubtitle}
          </p>
        </div>
      </div>

      {/* Draw Matchup CTA + 5-Minute Stage Countdown Timer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-center rounded-2xl border border-white/10 bg-[#080B12]/85 p-5">
        {/* Draw Matchup Button */}
        <div className="lg:col-span-4 flex justify-center lg:justify-start">
          <button
            type="button"
            disabled={!canDraw}
            onClick={handleDrawMatchup}
            className="gold-cta inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 font-display text-sm sm:text-base font-extrabold whitespace-nowrap"
          >
            <Shuffle className="h-4 w-4" />
            <span>{t.drawMatchupBtn}</span>
          </button>
        </div>

        {/* 05:00 Stage Timer */}
        <div className="lg:col-span-8 flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-4">
          <div className="flex items-center gap-3">
            <Timer
              className={`h-6 w-6 ${
                isTimeUp
                  ? 'text-red-400'
                  : isLowTime
                  ? 'text-amber-300'
                  : 'text-[#D4AF37]'
              }`}
            />
            <span
              className={`font-mono-num text-4xl sm:text-5xl font-bold tracking-tight ${
                isTimeUp
                  ? 'text-red-400'
                  : isLowTime
                  ? 'text-amber-300'
                  : 'text-[#FFFFFF]'
              }`}
            >
              {formatClock(secondsLeft)}
            </span>
            {isTimeUp && (
              <span className="text-xs font-bold text-red-300">{t.timerFinished}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {timerRunning ? (
              <button
                type="button"
                onClick={() => setTimerRunning(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>{t.timerPause}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={secondsLeft === 0}
                onClick={() => setTimerRunning(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-40 whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{t.timerStart}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(FIVE_MINUTES_SEC);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#101522] px-3.5 py-2.5 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-[#D4AF37]/40 hover:text-[#FFFFFF] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.timerReset}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Host Verdict & Winner Selection Bar */}
      {matchup && (
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#080B12]/90 p-5 text-center">
          <p className="text-xs font-bold tracking-wide text-[#F3D37A]">{t.judgeTitle}</p>
          <div className="mt-3.5 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleSelectWinner('manager')}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-5 py-3 text-sm font-bold text-[#F3D37A] transition-colors hover:bg-[#D4AF37]/25 whitespace-nowrap"
            >
              <Trophy className="h-4 w-4" />
              <span>{t.managerWinsBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectWinner('sales')}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-sky-400/50 bg-sky-500/15 px-5 py-3 text-sm font-bold text-sky-200 transition-colors hover:bg-sky-500/25 whitespace-nowrap"
            >
              <Trophy className="h-4 w-4" />
              <span>{t.salesWinsBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectWinner('tie')}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#101522] px-4 py-3 text-xs font-semibold text-[#CBD5E1] transition-colors hover:text-[#FFFFFF] whitespace-nowrap"
            >
              <span>{t.tieRoundBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Official Sales Challenge Rules */}
      {rulesOpen && (
        <div className="rounded-2xl border border-white/10 bg-[#080B12]/90 p-5 sm:p-6">
          <h3 className="font-display text-base font-bold text-[#F3D37A]">
            {t.rulesModalTitle}
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {rules.map((rule, idx) => (
              <div
                key={rule.id}
                className="rounded-xl border border-white/8 bg-[#101522]/85 p-4"
              >
                <p className="text-xs font-bold text-[#F3D37A]">
                  {String(idx + 1).padStart(2, '0')} · {lang === 'ar' ? rule.titleAr : rule.titleEn}
                </p>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#E2E8F0]">
                  {lang === 'ar' ? rule.descAr : rule.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
