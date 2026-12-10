import { CheckCircle2, CircleOff, Search, Trophy } from 'lucide-react';
import type { GroupFilter, Participant, RosterFilter } from '../types';
import type { Translations } from '../i18n';

interface RosterSidebarProps {
  participants: Participant[];
  playedIds: Set<string>;
  searchQuery: string;
  filter: RosterFilter;
  groupFilter: GroupFilter;
  isAnimating: boolean;
  t: Translations;
  onSearchChange: (q: string) => void;
  onFilterChange: (f: RosterFilter) => void;
  onGroupFilterChange: (g: GroupFilter) => void;
  onToggleActive: (id: string) => void;
}

export function RosterSidebar({
  participants,
  playedIds,
  searchQuery,
  filter,
  groupFilter,
  isAnimating,
  t,
  onSearchChange,
  onFilterChange,
  onGroupFilterChange,
  onToggleActive,
}: RosterSidebarProps) {
  const activePool = participants.filter((p) => p.active);
  const playedCount = activePool.filter((p) => playedIds.has(p.id)).length;
  const remainingCount = activePool.length - playedCount;

  const filtered = participants.filter((p) => {
    const isPlayed = playedIds.has(p.id);
    if (filter === 'remaining' && (!p.active || isPlayed)) return false;
    if (filter === 'played' && !isPlayed) return false;

    if (groupFilter !== 'all' && p.group !== groupFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return p.name.toLowerCase().includes(q);
    }
    return true;
  });

  const groupLabel = (group: Participant['group']) => {
    if (group === 'manager') return t.groupManagerLabel;
    if (group === 'sales') return t.groupSalesLabel;
    return t.groupGuestLabel;
  };

  return (
    <aside className="flex h-full max-h-[calc(100vh-100px)] flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#101522]">
      <div className="border-b border-white/12 bg-[#0B101C] px-4 py-4 space-y-3">
        <div className="space-y-2">
          <h2 className="font-display text-base font-bold text-[#FFFFFF]">
            {t.rosterTitle}
          </h2>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/12 bg-[#101522] px-3.5 py-2.5 text-sm font-bold">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-[#CBD5E1]">{t.remainingCountLabel}</span>
              <span className="font-mono-num text-base text-[#F3D37A]">{remainingCount}</span>
            </div>
            <span className="text-white/25" aria-hidden="true">
              |
            </span>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-[#CBD5E1]">{t.playedCountLabel}</span>
              <span className="font-mono-num text-base text-[#4ADE80]">{playedCount}</span>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#CBD5E1]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-white/15 bg-[#101522] py-2 ps-9 pe-3 text-sm text-[#FFFFFF] placeholder-[#CBD5E1]/70 outline-none transition-colors focus:border-[#F3D37A]"
          />
        </div>

        {/* Status Tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#101522] p-1">
          {(
            [
              { id: 'remaining', label: t.filterRemaining, count: remainingCount },
              { id: 'all', label: t.filterAll, count: participants.length },
              { id: 'played', label: t.filterPlayed, count: playedCount },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onFilterChange(tab.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-b-2 border-[#F3D37A] bg-[#1E2B44] text-[#FFFFFF]'
                    : 'border-b-2 border-transparent text-[#CBD5E1] hover:bg-white/[0.05] hover:text-[#FFFFFF]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`font-mono-num text-xs ${active ? 'text-[#F3D37A]' : 'text-[#CBD5E1]/80'}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Team Group Tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#101522] p-1">
          {(
            [
              { id: 'all', label: t.groupAll },
              { id: 'manager', label: t.groupManagers },
              { id: 'sales', label: t.groupSales },
            ] as const
          ).map((tab) => {
            const active = groupFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onGroupFilterChange(tab.id)}
                className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#D4AF37]/20 text-[#F3D37A]'
                    : 'text-[#94A3B8] hover:text-[#FFFFFF]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-[#94A3B8]">{t.clickToToggleHint}</p>
      </div>

      {/* Scrollable Roster List */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        {filtered.length === 0 ? (
          <div className="flex h-36 flex-col items-center justify-center px-4 text-center">
            <p className="text-sm text-[#CBD5E1]">{t.noParticipantsFound}</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {filtered.map((person, index) => {
              const isPlayed = playedIds.has(person.id);

              return (
                <li key={person.id}>
                  <button
                    type="button"
                    disabled={isAnimating}
                    onClick={() => onToggleActive(person.id)}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-start transition-colors ${
                      !person.active
                        ? 'border border-white/5 bg-[#080B12]/50 text-[#64748B] opacity-60 hover:opacity-85'
                        : isPlayed
                        ? 'border border-emerald-500/25 bg-[#0D1624] text-[#E2E8F0] hover:bg-[#142033]'
                        : 'border border-white/8 bg-[#0B101C]/80 text-[#F8FAFC] hover:border-[#D4AF37]/35 hover:bg-[#161F32]'
                    } ${isAnimating ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`font-mono-num text-xs font-bold shrink-0 w-6 text-center ${
                          !person.active
                            ? 'text-[#64748B]'
                            : isPlayed
                            ? 'text-emerald-300'
                            : 'text-[#CBD5E1]'
                        }`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-current">
                          {person.name}
                        </p>
                        <p className="text-[11px] text-[#94A3B8]">
                          {groupLabel(person.group)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                      {!person.active ? (
                        <span className="inline-flex items-center gap-1 text-[#94A3B8]">
                          <CircleOff className="h-3.5 w-3.5" />
                          <span>{t.statusInactive}</span>
                        </span>
                      ) : isPlayed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <Trophy className="h-3.5 w-3.5" />
                          <span>{t.statusPlayed}</span>
                        </span>
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-[#D4AF37]/80" />
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
