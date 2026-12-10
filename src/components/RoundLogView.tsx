import { useState } from 'react';
import { Download, RotateCcw, Trash2, Trophy } from 'lucide-react';
import type { GameType, PlayedRecord } from '../types';
import type { Translations } from '../i18n';

interface RoundLogViewProps {
  records: PlayedRecord[];
  t: Translations;
  onUndoRecord: (recordId: string) => void;
  onResetSession: () => void;
}

export function RoundLogView({
  records,
  t,
  onUndoRecord,
  onResetSession,
}: RoundLogViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const gameLabel = (gameType: GameType) => {
    switch (gameType) {
      case 'mystery':
        return t.gameMystery;
      case 'knowledge':
        return t.gameKnowledge;
      case 'quick_thinking':
        return t.gameQuickThinking;
      case 'funny':
        return t.gameFunny;
      case 'sales_challenge':
        return t.gameSalesChallenge;
    }
  };

  const handleExportCsv = () => {
    if (records.length === 0) return;
    const header = [
      t.colIndex,
      t.colParticipant,
      t.colGame,
      t.colChallengeOrResult,
      t.colTime,
    ];
    const rows = records.map((r, idx) => {
      const playerCell =
        r.kind === 'solo'
          ? r.participantName
          : `${r.managerName} ${t.vsLabel} ${r.salesName}`;
      const gameCell =
        r.kind === 'solo' ? gameLabel(r.gameType) : t.gameSalesChallenge;
      const resultCell =
        r.kind === 'solo'
          ? `${r.promptTitle}: ${r.promptText}`
          : r.winnerSide === 'manager'
          ? t.winnerManagerTag
          : r.winnerSide === 'sales'
          ? t.winnerSalesTag
          : t.winnerTieTag;

      return [
        String(records.length - idx),
        `"${playerCell.replace(/"/g, '""')}"`,
        `"${gameCell.replace(/"/g, '""')}"`,
        `"${resultCell.replace(/"/g, '""')}"`,
        `"${new Date(r.playedAt).toLocaleString()}"`,
      ];
    });

    const csvContent =
      '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `axp-games-log-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
            {t.historyTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8]">{t.historySubtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={records.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#101522] px-4 py-2.5 text-xs font-semibold text-[#F3D37A] transition-colors hover:bg-[#D4AF37]/10 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>{t.exportCsv}</span>
          </button>

          <button
            type="button"
            disabled={records.length === 0}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#101522] px-4 py-2.5 text-xs font-semibold text-[#E2E8F0] transition-colors hover:border-red-500/40 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            <span>{t.resetSession}</span>
          </button>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#101522] px-6 py-20 text-center">
          <Trophy className="h-10 w-10 text-[#D4AF37]/60" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#F8FAFC]">
            {t.historyEmptyTitle}
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-[#94A3B8]">{t.historyEmptySub}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/8 bg-[#101522]">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-[#0C101B] text-xs font-semibold text-[#94A3B8]">
                  <th className="px-5 py-3.5 text-start w-14">{t.colIndex}</th>
                  <th className="px-5 py-3.5 text-start">{t.colParticipant}</th>
                  <th className="px-5 py-3.5 text-start">{t.colGame}</th>
                  <th className="px-5 py-3.5 text-start">{t.colChallengeOrResult}</th>
                  <th className="px-5 py-3.5 text-start">{t.colTime}</th>
                  <th className="px-5 py-3.5 text-end">{t.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {records.map((rec, idx) => (
                  <tr key={rec.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-4 font-mono-num text-xs text-[#94A3B8]">
                      {String(records.length - idx).padStart(2, '0')}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#F8FAFC]">
                      {rec.kind === 'solo' ? (
                        rec.participantName
                      ) : (
                        <span>
                          {rec.managerName}{' '}
                          <span className="text-xs font-normal text-[#94A3B8]">
                            {t.vsLabel}
                          </span>{' '}
                          {rec.salesName}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#CBD5E1]">
                      {rec.kind === 'solo' ? gameLabel(rec.gameType) : t.gameSalesChallenge}
                    </td>
                    <td className="px-5 py-4">
                      {rec.kind === 'solo' ? (
                        <div>
                          <p className="text-xs font-bold text-[#F3D37A]">{rec.promptTitle}</p>
                          <p className="mt-0.5 text-xs text-[#CBD5E1] line-clamp-2">
                            {rec.promptText}
                          </p>
                        </div>
                      ) : (
                        <span
                          className={`text-xs font-bold ${
                            rec.winnerSide === 'manager'
                              ? 'text-[#F3D37A]'
                              : rec.winnerSide === 'sales'
                              ? 'text-sky-300'
                              : 'text-[#CBD5E1]'
                          }`}
                        >
                          {rec.winnerSide === 'manager'
                            ? t.winnerManagerTag
                            : rec.winnerSide === 'sales'
                            ? t.winnerSalesTag
                            : t.winnerTieTag}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono-num text-xs text-[#94A3B8] whitespace-nowrap">
                      {new Date(rec.playedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-4 text-end">
                      <button
                        type="button"
                        onClick={() => onUndoRecord(rec.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#D4AF37]/40 hover:text-[#F8FAFC] whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{t.undoRecord}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#101522] p-7 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
              {t.resetConfirmTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              {t.resetConfirmMessage}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-[#E2E8F0] transition-colors hover:bg-white/5"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetSession();
                  setConfirmOpen(false);
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500"
              >
                {t.confirmReset}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
