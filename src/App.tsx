import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Brain,
  Briefcase,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Smile,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type {
  AppView,
  DrawPhase,
  GamePrompt,
  GameType,
  GroupFilter,
  Language,
  MysterySubCategory,
  Participant,
  ParticipantGroup,
  PlayedRecord,
  RosterFilter,
  SalesMatchup,
} from './types';
import {
  DEFAULT_PARTICIPANTS,
  GAME_PROMPTS,
  SALES_CHALLENGE_RULES,
  type SalesRuleItem,
} from './data/gamesData';
import type { ParsedExcelSyncData } from './utils/excelSync';
import { translations } from './i18n';
import { BrandLogo } from './components/BrandLogo';
import { NamesWheel } from './components/NamesWheel';
import { ChallengeRevealModal } from './components/ChallengeRevealModal';
import { PromptsDirectoryModal } from './components/PromptsDirectoryModal';
import { SalesChallengeArena } from './components/SalesChallengeArena';
import { RosterSidebar } from './components/RosterSidebar';
import { RoundLogView } from './components/RoundLogView';
import { SettingsView } from './components/SettingsView';
import stageBackdrop from './assets/images/axp_stage_backdrop_1796570303744.jpg';

const PARTICIPANTS_STORAGE_KEY = 'axp_games_participants_v1';
const PROMPTS_STORAGE_KEY = 'axp_games_prompts_v1';
const SALES_RULES_STORAGE_KEY = 'axp_games_sales_rules_v1';
const RECORDS_STORAGE_KEY = 'axp_games_records_v1';
const USED_PROMPTS_STORAGE_KEY = 'axp_games_used_prompts_v1';
const LOGO_STORAGE_KEY = 'axp_games_logo_v1';
const TITLE_STORAGE_KEY = 'axp_games_title_v1';
const LANG_STORAGE_KEY = 'axp_games_lang_v1';
const DEFAULT_EVENT_TITLE = 'AXP New Year Celebration';

function loadStoredParticipants(): Participant[] {
  try {
    const raw = localStorage.getItem(PARTICIPANTS_STORAGE_KEY);
    if (!raw) return DEFAULT_PARTICIPANTS;
    const parsed = JSON.parse(raw) as Participant[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PARTICIPANTS;
  } catch {
    return DEFAULT_PARTICIPANTS;
  }
}

function loadStoredRecords(): PlayedRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PlayedRecord[]) : [];
  } catch {
    return [];
  }
}

function loadStoredUsedPrompts(): string[] {
  try {
    const raw = localStorage.getItem(USED_PROMPTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function loadStoredPrompts(): GamePrompt[] {
  try {
    const raw = localStorage.getItem(PROMPTS_STORAGE_KEY);
    if (!raw) return GAME_PROMPTS;
    const parsed = JSON.parse(raw) as GamePrompt[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : GAME_PROMPTS;
  } catch {
    return GAME_PROMPTS;
  }
}

function loadStoredSalesRules(): SalesRuleItem[] {
  try {
    const raw = localStorage.getItem(SALES_RULES_STORAGE_KEY);
    if (!raw) return SALES_CHALLENGE_RULES;
    const parsed = JSON.parse(raw) as SalesRuleItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SALES_CHALLENGE_RULES;
  } catch {
    return SALES_CHALLENGE_RULES;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'ar' || saved === 'en' ? saved : 'en';
    } catch {
      return 'en';
    }
  });
  const [activeView, setActiveView] = useState<AppView>('stage');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [muted, setMuted] = useState(false);

  const [participants, setParticipants] = useState<Participant[]>(() =>
    loadStoredParticipants()
  );
  const [prompts, setPrompts] = useState<GamePrompt[]>(() => loadStoredPrompts());
  const [salesRules, setSalesRules] = useState<SalesRuleItem[]>(() =>
    loadStoredSalesRules()
  );
  const [records, setRecords] = useState<PlayedRecord[]>(() => loadStoredRecords());
  const [usedPromptIdsList, setUsedPromptIdsList] = useState<string[]>(() =>
    loadStoredUsedPrompts()
  );

  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LOGO_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [eventTitle, setEventTitle] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(TITLE_STORAGE_KEY);
      return saved && saved.trim().length > 0 ? saved : DEFAULT_EVENT_TITLE;
    } catch {
      return DEFAULT_EVENT_TITLE;
    }
  });

  // Stage game & wheel state
  const [gameType, setGameType] = useState<GameType>('mystery');
  const [mysterySub, setMysterySub] = useState<MysterySubCategory>('all');
  const [drawPhase, setDrawPhase] = useState<DrawPhase>('idle');
  const [spinTrigger, setSpinTrigger] = useState(0);
  const [targetParticipant, setTargetParticipant] = useState<Participant | null>(null);
  const [drawnPrompt, setDrawnPrompt] = useState<GamePrompt | null>(null);
  const [challengeModalOpen, setChallengeModalOpen] = useState(false);
  const [promptsModalOpen, setPromptsModalOpen] = useState(false);

  // Sidebar filters
  const [searchQuery, setSearchQuery] = useState('');
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('remaining');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(PARTICIPANTS_STORAGE_KEY, JSON.stringify(participants));
    } catch {
      // Ignore
    }
  }, [participants]);

  useEffect(() => {
    try {
      localStorage.setItem(PROMPTS_STORAGE_KEY, JSON.stringify(prompts));
    } catch {
      // Ignore
    }
  }, [prompts]);

  useEffect(() => {
    try {
      localStorage.setItem(SALES_RULES_STORAGE_KEY, JSON.stringify(salesRules));
    } catch {
      // Ignore
    }
  }, [salesRules]);

  useEffect(() => {
    try {
      localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(USED_PROMPTS_STORAGE_KEY, JSON.stringify(usedPromptIdsList));
    } catch {
      // Ignore
    }
  }, [usedPromptIdsList]);

  useEffect(() => {
    try {
      localStorage.setItem(TITLE_STORAGE_KEY, eventTitle);
    } catch {
      // Ignore
    }
  }, [eventTitle]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const usedPromptIds = useMemo(
    () => new Set(usedPromptIdsList),
    [usedPromptIdsList]
  );

  // IDs of participants who already played in solo turns or sales rounds
  const playedIds = useMemo(() => {
    const set = new Set<string>();
    records.forEach((rec) => {
      if (rec.kind === 'solo') {
        set.add(rec.participantId);
      } else {
        set.add(rec.managerId);
        set.add(rec.salesId);
      }
    });
    return set;
  }, [records]);

  const playedManagerIds = useMemo(() => {
    const set = new Set<string>();
    records.forEach((rec) => {
      if (rec.kind === 'sales') set.add(rec.managerId);
    });
    return set;
  }, [records]);

  const playedSalesIds = useMemo(() => {
    const set = new Set<string>();
    records.forEach((rec) => {
      if (rec.kind === 'sales') set.add(rec.salesId);
    });
    return set;
  }, [records]);

  const managers = useMemo(
    () => participants.filter((p) => p.group === 'manager'),
    [participants]
  );

  const salesMembers = useMemo(
    () => participants.filter((p) => p.group === 'sales'),
    [participants]
  );

  // Active pool for the Names Wheel (respects active status + sidebar group filter)
  const activeWheelCandidates = useMemo(() => {
    return participants.filter((p) => {
      if (!p.active) return false;
      if (groupFilter !== 'all' && p.group !== groupFilter) return false;
      return true;
    });
  }, [participants, groupFilter]);

  const wheelPool = useMemo(() => {
    const remaining = activeWheelCandidates.filter((p) => !playedIds.has(p.id));
    return remaining.length > 0 ? remaining : activeWheelCandidates;
  }, [activeWheelCandidates, playedIds]);

  // Active prompt deck for the selected solo game category
  const activeDeck = useMemo(() => {
    if (gameType === 'sales_challenge') return [];
    return prompts.filter((prompt) => {
      if (prompt.gameType !== gameType) return false;
      if (gameType === 'mystery' && mysterySub !== 'all') {
        return prompt.subCategory === mysterySub;
      }
      return true;
    });
  }, [prompts, gameType, mysterySub]);

  const unusedDeckCount = useMemo(
    () => activeDeck.filter((p) => !usedPromptIds.has(p.id)).length,
    [activeDeck, usedPromptIds]
  );

  const activeCategoryLabel = useMemo(() => {
    if (gameType === 'knowledge') return t.gameKnowledge;
    if (gameType === 'quick_thinking') return t.gameQuickThinking;
    if (gameType === 'funny') return t.gameFunny;
    if (gameType === 'sales_challenge') return t.gameSalesChallenge;

    const subMap: Record<MysterySubCategory, string> = {
      all: t.subAll,
      light_funny: t.subLightFunny,
      icebreakers_2026: t.subIcebreakers,
      team_interaction: t.subTeamInteraction,
      joker: t.subJoker,
    };
    return `${t.gameMystery} · ${subMap[mysterySub]}`;
  }, [gameType, mysterySub, t]);

  const drawRandomPrompt = useCallback(
    (excludePromptId?: string): GamePrompt | null => {
      if (activeDeck.length === 0) return null;
      const available = activeDeck.filter(
        (p) => !usedPromptIds.has(p.id) && p.id !== excludePromptId
      );

      if (available.length > 0) {
        return available[Math.floor(Math.random() * available.length)];
      }

      // Deck exhausted: reshuffle active deck by clearing only this deck's IDs
      const activeDeckIds = new Set(activeDeck.map((d) => d.id));
      setUsedPromptIdsList((prev) => prev.filter((id) => !activeDeckIds.has(id)));
      const fallbackPool = activeDeck.filter((p) => p.id !== excludePromptId);
      const pool = fallbackPool.length > 0 ? fallbackPool : activeDeck;
      return pool[Math.floor(Math.random() * pool.length)];
    },
    [activeDeck, usedPromptIds]
  );

  const handleSpinWheel = useCallback(() => {
    if (drawPhase === 'spinning' || wheelPool.length === 0 || gameType === 'sales_challenge') {
      return;
    }
    const chosen = wheelPool[Math.floor(Math.random() * wheelPool.length)];
    setTargetParticipant(chosen);
    setDrawnPrompt(null);
    setChallengeModalOpen(false);
    setDrawPhase('spinning');
    setSpinTrigger((prev) => prev + 1);
  }, [drawPhase, wheelPool, gameType]);

  const handleWheelSpinComplete = useCallback(() => {
    const prompt = drawRandomPrompt();
    if (prompt) {
      setDrawnPrompt(prompt);
      setUsedPromptIdsList((prev) => (prev.includes(prompt.id) ? prev : [...prev, prompt.id]));
    }
    setDrawPhase('revealed');
    setChallengeModalOpen(true);
  }, [drawRandomPrompt]);

  const handleDrawAnotherCard = () => {
    const nextPrompt = drawRandomPrompt(drawnPrompt?.id);
    if (!nextPrompt) return;
    setDrawnPrompt(nextPrompt);
    setUsedPromptIdsList((prev) =>
      prev.includes(nextPrompt.id) ? prev : [...prev, nextPrompt.id]
    );
  };

  const handleSpinAgainFromModal = () => {
    setChallengeModalOpen(false);
    setDrawnPrompt(null);
    setDrawPhase('idle');
    window.setTimeout(() => {
      if (wheelPool.length === 0 || gameType === 'sales_challenge') return;
      const chosen = wheelPool[Math.floor(Math.random() * wheelPool.length)];
      setTargetParticipant(chosen);
      setDrawPhase('spinning');
      setSpinTrigger((prev) => prev + 1);
    }, 80);
  };

  const handleCompleteTurn = () => {
    if (targetParticipant && drawnPrompt && gameType !== 'sales_challenge') {
      const record: PlayedRecord = {
        kind: 'solo',
        id: `solo-${targetParticipant.id}-${Date.now()}`,
        participantId: targetParticipant.id,
        participantName: targetParticipant.name,
        participantGroup: targetParticipant.group,
        gameType,
        subCategory: drawnPrompt.subCategory,
        promptId: drawnPrompt.id,
        promptTitle: lang === 'ar' ? drawnPrompt.titleAr : drawnPrompt.title,
        promptText: lang === 'ar' ? drawnPrompt.textAr : drawnPrompt.text,
        playedAt: new Date().toISOString(),
      };
      setRecords((prev) => [record, ...prev]);
    }
    setChallengeModalOpen(false);
    setTargetParticipant(null);
    setDrawnPrompt(null);
    setDrawPhase('idle');
  };

  const handleRecordSalesRound = (
    matchup: SalesMatchup,
    winnerSide: 'manager' | 'sales' | 'tie'
  ) => {
    const record: PlayedRecord = {
      kind: 'sales',
      id: `sales-${matchup.manager.id}-${matchup.salesMember.id}-${Date.now()}`,
      managerId: matchup.manager.id,
      managerName: matchup.manager.name,
      salesId: matchup.salesMember.id,
      salesName: matchup.salesMember.name,
      winnerSide,
      variant: matchup.variant,
      playedAt: new Date().toISOString(),
    };
    setRecords((prev) => [record, ...prev]);
  };

  const handleReshuffleActiveDeck = () => {
    const activeIds = new Set(activeDeck.map((d) => d.id));
    setUsedPromptIdsList((prev) => prev.filter((id) => !activeIds.has(id)));
  };

  const handleToggleParticipantActive = (id: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  const handleAddParticipant = (name: string, group: ParticipantGroup) => {
    const newEntry: Participant = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      group,
      active: true,
    };
    setParticipants((prev) => [...prev, newEntry]);
  };

  const handleImportNames = (names: string[], group: ParticipantGroup) => {
    const newEntries: Participant[] = names.map((name, idx) => ({
      id: `imp-${Date.now()}-${idx}`,
      name,
      group,
      active: true,
    }));
    setParticipants((prev) => [...prev, ...newEntries]);
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
  };

  const handleRestoreDefaultRoster = () => {
    setParticipants(DEFAULT_PARTICIPANTS);
  };

  const handleApplyExcelData = (data: ParsedExcelSyncData) => {
    if (data.participants && data.participants.length > 0) {
      setParticipants(data.participants);
    }
    if (data.prompts && data.prompts.length > 0) {
      setPrompts(data.prompts);
      setUsedPromptIdsList([]);
    }
    if (data.salesRules && data.salesRules.length > 0) {
      setSalesRules(data.salesRules);
    }
  };

  const handleRestoreDefaultContent = () => {
    setPrompts(GAME_PROMPTS);
    setSalesRules(SALES_CHALLENGE_RULES);
    setUsedPromptIdsList([]);
  };

  const handleUndoRecord = (recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
  };

  const handleResetSession = () => {
    setRecords([]);
    setUsedPromptIdsList([]);
    setTargetParticipant(null);
    setDrawnPrompt(null);
    setChallengeModalOpen(false);
    setDrawPhase('idle');
  };

  const handleUploadLocalLogo = (dataUrl: string) => {
    setCustomLogoUrl(dataUrl);
    try {
      localStorage.setItem(LOGO_STORAGE_KEY, dataUrl);
    } catch {
      // Ignore
    }
  };

  const handleClearLocalLogo = () => {
    setCustomLogoUrl(null);
    try {
      localStorage.removeItem(LOGO_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const isSpinning = drawPhase === 'spinning';
  const displayEventTitle = eventTitle.trim() || DEFAULT_EVENT_TITLE;

  const gameModes: { id: GameType; label: string; Icon: typeof Sparkles }[] = [
    { id: 'mystery', label: t.gameMystery, Icon: Sparkles },
    { id: 'knowledge', label: t.gameKnowledge, Icon: Brain },
    { id: 'quick_thinking', label: t.gameQuickThinking, Icon: Zap },
    { id: 'funny', label: t.gameFunny, Icon: Smile },
    { id: 'sales_challenge', label: t.gameSalesChallenge, Icon: Briefcase },
  ];

  const mysterySubs: { id: MysterySubCategory; label: string }[] = [
    { id: 'all', label: t.subAll },
    { id: 'light_funny', label: t.subLightFunny },
    { id: 'icebreakers_2026', label: t.subIcebreakers },
    { id: 'team_interaction', label: t.subTeamInteraction },
    { id: 'joker', label: t.subJoker },
  ];

  return (
    <div className="relative min-h-screen w-full bg-[#080B12] text-[#F8FAFC] flex flex-col">
      {/* Subtle Ambient Architectural Stage Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <img
          src={stageBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-[0.14]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080B12]/80 via-[#080B12]/90 to-[#080B12]" />
      </div>

      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080B12]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-5 py-3 sm:px-7">
          <button
            type="button"
            onClick={() => setActiveView('stage')}
            className="shrink-0 focus-visible:outline-none"
            aria-label="AXP Group"
          >
            <BrandLogo logoUrl={customLogoUrl} size="sm" />
          </button>

          <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={() => setActiveView('stage')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'stage'
                  ? 'border-[#D4AF37] text-[#F3D37A]'
                  : 'border-transparent text-[#CBD5E1] hover:text-[#FFFFFF]'
              }`}
            >
              {t.navStage}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('history')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'history'
                  ? 'border-[#D4AF37] text-[#F3D37A]'
                  : 'border-transparent text-[#CBD5E1] hover:text-[#FFFFFF]'
              }`}
            >
              {t.navHistory}
              {records.length > 0 && (
                <span className="ms-1.5 font-mono-num text-xs text-[#F3D37A]">
                  ({records.length})
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('settings')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'settings'
                  ? 'border-[#D4AF37] text-[#F3D37A]'
                  : 'border-transparent text-[#CBD5E1] hover:text-[#FFFFFF]'
              }`}
            >
              {t.navSettings}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center rounded-lg border border-white/15 bg-[#101522] p-0.5 text-xs font-bold"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`rounded-md px-2.5 sm:px-3 py-1.5 transition-colors whitespace-nowrap ${
                  lang === 'ar'
                    ? 'bg-[#D4AF37] text-[#080B12]'
                    : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
                }`}
              >
                عربي
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-2.5 sm:px-3 py-1.5 transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#D4AF37] text-[#080B12]'
                    : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? t.soundOff : t.soundOn}
              title={muted ? t.soundOff : t.soundOn}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#101522] text-[#E2E8F0] transition-colors hover:border-[#D4AF37]/50 hover:text-[#F3D37A]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
              title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#101522] text-[#E2E8F0] transition-colors hover:border-[#D4AF37]/50 hover:text-[#F3D37A]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-[1600px] flex-1 px-4 py-4 sm:px-6">
        {activeView === 'stage' && (
          <div className="min-h-[calc(100vh-92px)] flex flex-col lg:flex-row gap-5 items-stretch">
            {/* Primary Interactive Stage */}
            <section className="flex-1 min-w-0 flex flex-col justify-between rounded-2xl border border-[#D4AF37]/25 bg-[#101522]/92 px-5 py-4 sm:px-7 sm:py-5">
              {/* Game Type Selector Toolbar */}
              <div className="space-y-3 border-b border-white/10 pb-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#080B12] p-1">
                    {gameModes.map(({ id, label, Icon }) => {
                      const active = gameType === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={isSpinning}
                          onClick={() => {
                            setGameType(id);
                            setChallengeModalOpen(false);
                            setDrawPhase('idle');
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#D4AF37]/22 text-[#F3D37A]'
                              : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
                          } ${isSpinning ? 'cursor-not-allowed opacity-50' : ''}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {gameType !== 'sales_challenge' && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#CBD5E1] whitespace-nowrap">
                        {t.deckRemainingLabel}:{' '}
                        <span className="font-mono-num font-bold text-[#F3D37A]">
                          {unusedDeckCount}/{activeDeck.length}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setPromptsModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#080B12] px-3 py-2 text-xs font-bold text-[#F3D37A] transition-colors hover:bg-[#D4AF37]/15 whitespace-nowrap"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>{t.previewPromptsBtn}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Mystery Intro Sub-Category Tabs */}
                {gameType === 'mystery' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {mysterySubs.map((sub) => {
                      const active = mysterySub === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          disabled={isSpinning}
                          onClick={() => setMysterySub(sub.id)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#F3D37A]'
                              : 'border-white/10 bg-[#080B12]/70 text-[#CBD5E1] hover:border-white/25 hover:text-[#FFFFFF]'
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Stage Centerpiece: Either Names Wheel (01-04) OR Sales Challenge Arena (05) */}
              {gameType === 'sales_challenge' ? (
                <div className="my-4 flex-1 flex items-center">
                  <SalesChallengeArena
                    managers={managers}
                    salesMembers={salesMembers}
                    rules={salesRules}
                    playedManagerIds={playedManagerIds}
                    playedSalesIds={playedSalesIds}
                    muted={muted}
                    lang={lang}
                    t={t}
                    onRecordRound={handleRecordSalesRound}
                  />
                </div>
              ) : (
                <>
                  {/* Stage Status Header */}
                  <div className="mt-4 flex flex-col items-center justify-center text-center min-h-[68px]">
                    <p className="text-xs font-bold tracking-wider text-[#F3D37A]">
                      {displayEventTitle} · {activeCategoryLabel}
                    </p>
                    <h1
                      className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#FFFFFF]"
                      style={{ textWrap: 'balance' }}
                    >
                      {isSpinning
                        ? t.stageSpinningSubtitle
                        : wheelPool.length === 0
                        ? t.noActiveParticipants
                        : t.stageReadyTitle}
                    </h1>
                    {!isSpinning && wheelPool.length > 0 && (
                      <p className="mt-0.5 text-xs sm:text-sm text-[#CBD5E1]">
                        {t.stageReadySubtitle}
                      </p>
                    )}
                  </div>

                  {/* Dominant Names Wheel */}
                  <div className="my-2 flex flex-1 items-center justify-center">
                    <NamesWheel
                      participants={wheelPool}
                      targetParticipantId={targetParticipant?.id || null}
                      spinTrigger={spinTrigger}
                      isSpinning={isSpinning}
                      muted={muted}
                      logoUrl={customLogoUrl}
                      hoverHint={t.wheelHoverHint}
                      previewLabel={t.wheelPreviewLabel}
                      onSpinClick={handleSpinWheel}
                      onComplete={handleWheelSpinComplete}
                    />
                  </div>

                  {/* Primary Spin CTA */}
                  <div className="flex flex-col items-center border-t border-white/10 pt-4">
                    <button
                      type="button"
                      disabled={isSpinning || wheelPool.length === 0}
                      onClick={handleSpinWheel}
                      className="gold-cta inline-flex min-w-[260px] items-center justify-center gap-2.5 rounded-xl px-8 py-3.5 font-display text-base font-extrabold whitespace-nowrap"
                    >
                      {isSpinning ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Play className="h-5 w-5 fill-current" />
                      )}
                      <span>{isSpinning ? t.spinningNow : t.spinWheelBtn}</span>
                    </button>
                  </div>
                </>
              )}
            </section>

            {/* Participants Roster Sidebar */}
            <div className="w-full lg:w-[300px] xl:w-[320px] shrink-0">
              <RosterSidebar
                participants={participants}
                playedIds={playedIds}
                searchQuery={searchQuery}
                filter={rosterFilter}
                groupFilter={groupFilter}
                isAnimating={isSpinning}
                t={t}
                onSearchChange={setSearchQuery}
                onFilterChange={setRosterFilter}
                onGroupFilterChange={setGroupFilter}
                onToggleActive={handleToggleParticipantActive}
              />
            </div>
          </div>
        )}

        {activeView === 'history' && (
          <div className="py-2">
            <RoundLogView
              records={records}
              t={t}
              onUndoRecord={handleUndoRecord}
              onResetSession={handleResetSession}
            />
          </div>
        )}

        {activeView === 'settings' && (
          <div className="py-2">
            <SettingsView
              t={t}
              participants={participants}
              prompts={prompts}
              salesRules={salesRules}
              customLogoUrl={customLogoUrl}
              eventTitle={eventTitle}
              onAddParticipant={handleAddParticipant}
              onImportNames={handleImportNames}
              onToggleActive={handleToggleParticipantActive}
              onRemoveParticipant={handleRemoveParticipant}
              onRestoreDefaultRoster={handleRestoreDefaultRoster}
              onApplyExcelData={handleApplyExcelData}
              onRestoreDefaultContent={handleRestoreDefaultContent}
              onUploadLocalLogo={handleUploadLocalLogo}
              onClearLocalLogo={handleClearLocalLogo}
              onEventTitleChange={setEventTitle}
            />
          </div>
        )}
      </main>

      {/* Auto-Drawn Challenge Reveal Modal (No Timer) */}
      <ChallengeRevealModal
        participant={targetParticipant}
        prompt={drawnPrompt}
        categoryLabel={activeCategoryLabel}
        isOpen={challengeModalOpen}
        muted={muted}
        lang={lang}
        logoUrl={customLogoUrl}
        t={t}
        onDrawAnotherCard={handleDrawAnotherCard}
        onSpinAgain={handleSpinAgainFromModal}
        onCompleteTurn={handleCompleteTurn}
        onClose={() => {
          setChallengeModalOpen(false);
          setDrawPhase('idle');
        }}
      />

      {/* Active Game Deck Directory Modal */}
      <PromptsDirectoryModal
        prompts={activeDeck}
        usedPromptIds={usedPromptIds}
        categoryLabel={activeCategoryLabel}
        isOpen={promptsModalOpen}
        lang={lang}
        t={t}
        onReshuffle={handleReshuffleActiveDeck}
        onClose={() => setPromptsModalOpen(false)}
      />
    </div>
  );
}
