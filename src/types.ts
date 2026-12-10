export type Language = 'ar' | 'en';

export type GameType =
  | 'mystery'
  | 'knowledge'
  | 'quick_thinking'
  | 'funny'
  | 'sales_challenge';

export type MysterySubCategory =
  | 'all'
  | 'light_funny'
  | 'icebreakers_2026'
  | 'team_interaction'
  | 'joker';

export type ParticipantGroup = 'manager' | 'sales' | 'guest';

export type RosterFilter = 'remaining' | 'all' | 'played';

export type GroupFilter = 'all' | 'manager' | 'sales';

export type AppView = 'stage' | 'history' | 'settings';

export type SalesChallengeVariant = 'standard' | 'karaoke';

export type DrawPhase = 'idle' | 'spinning' | 'revealed';

export interface Participant {
  id: string;
  name: string;
  group: ParticipantGroup;
  active: boolean;
}

export interface GamePrompt {
  id: string;
  gameType: Exclude<GameType, 'sales_challenge'>;
  subCategory?: Exclude<MysterySubCategory, 'all'>;
  title: string;
  titleAr: string;
  text: string;
  textAr: string;
  isJoker?: boolean;
}

export interface SalesMatchup {
  manager: Participant;
  salesMember: Participant;
  variant: SalesChallengeVariant;
}

export interface SoloTurnRecord {
  kind: 'solo';
  id: string;
  participantId: string;
  participantName: string;
  participantGroup: ParticipantGroup;
  gameType: Exclude<GameType, 'sales_challenge'>;
  subCategory?: Exclude<MysterySubCategory, 'all'>;
  promptId: string;
  promptTitle: string;
  promptText: string;
  playedAt: string;
}

export interface SalesRoundRecord {
  kind: 'sales';
  id: string;
  managerId: string;
  managerName: string;
  salesId: string;
  salesName: string;
  winnerSide: 'manager' | 'sales' | 'tie';
  variant: SalesChallengeVariant;
  playedAt: string;
}

export type PlayedRecord = SoloTurnRecord | SalesRoundRecord;
