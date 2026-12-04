import {
  BasinPillars,
  CampaignSubView,
  CarryoverStores,
  ClanId,
  CompanionRecord,
  CouncilFront,
  DecreeLogEntry,
  DefenseHistoryEntry,
  Difficulty,
  ModelUsageTier,
  QuestChoiceLogEntry,
  ReconState,
  SettlementSupplyState,
  StrikeDoctrine,
  TerritoryNode,
  TrackedModelId,
  TrialAttemptTelemetry,
  WrongFixCarryoverPenalty,
} from '../types/game';

export const SAVE_STORAGE_KEY = 'ironbloom_save_v1';

export interface PersistedGameState {
  version: 1;
  savedAt: number;
  hasSavedCampaign: boolean;
  difficulty: Difficulty;
  selectedMissionId: string;
  completedMissionIds: string[];
  season: number;
  sunpetals: number;
  shards: number;
  territories: TerritoryNode[];
  grudge: Record<ClanId, number>;
  clanFavor?: Record<ClanId, number>;
  kennel: CompanionRecord[];
  deployedIds: string[];
  defenseHistory: DefenseHistoryEntry[];
  finalChoice: 'RESEED' | 'HARVEST' | null;
  campaignSubView: CampaignSubView;
  councilFronts: CouncilFront[];
  selectedFront: CouncilFront | null;
  recon: ReconState;
  selectedDoctrine: StrikeDoctrine;
  lastSpoilsReport: {
    gainedSunpetals: number;
    gainedShards: number;
    bossRewardNote?: string;
    territoryResolutions: Array<{
      territoryName: string;
      garrison: number;
      threat: number;
      held: boolean;
    }>;
  } | null;
  completedDrillIds: string[];
  drillBestGrades: Record<string, 'OPTIMAL' | 'CLEARED'>;
  claimedDrillBonusIds: string[];
  visitedEncounterIds?: string[];
  pillars?: BasinPillars;
  storyFlags?: string[];
  seenDecreeIds?: string[];
  decreeLog?: DecreeLogEntry[];
  seasonDecreesResolved?: number;
  currentChapter?: 1 | 2 | 3 | 4 | 5;
  questSeed?: number;
  carryoverStores?: CarryoverStores;
  completedQuestIds?: string[];
  completedChapterReignsIds?: string[];
  wrongFixPenalties?: WrongFixCarryoverPenalty[];
  modelMastery?: Record<TrackedModelId, ModelUsageTier>;
  questLog?: QuestChoiceLogEntry[];
  settlement?: SettlementSupplyState;
  resolvedTerritoryRequests?: Record<string, string>;
  trialTelemetry: TrialAttemptTelemetry[];
}

export function loadPersistedState(): Partial<PersistedGameState> | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedGameState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedGameState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / private browsing errors gracefully
  }
}

export function clearPersistedCampaign(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const existing = loadPersistedState();
    if (!existing) return;
    const cleaned: Partial<PersistedGameState> = {
      ...existing,
      hasSavedCampaign: false,
      season: 1,
      sunpetals: 8,
      shards: 4,
      finalChoice: null,
      campaignSubView: 'MAP',
      councilFronts: [],
      selectedFront: null,
      lastSpoilsReport: null,
      defenseHistory: [],
      visitedEncounterIds: [],
      pillars: { bloom: 50, folk: 50, vanguard: 50, stores: 50 },
      storyFlags: [],
      seenDecreeIds: [],
      decreeLog: [],
      seasonDecreesResolved: 0,
      currentChapter: 1,
      questSeed: Date.now() % 100000,
      carryoverStores: { reserve: 4, contacts: [], intel: 1, standing: 0 },
      completedQuestIds: [],
      completedChapterReignsIds: [],
      wrongFixPenalties: [],
      modelMastery: {
        SYSTEMS_THINKING: 'UNSEEN',
        FIRST_PRINCIPLES: 'UNSEEN',
        ROOT_CAUSE_AUDIT: 'UNSEEN',
        MODE_CLASSIFICATION: 'UNSEEN',
        EVIDENCE_FIRST: 'UNSEEN',
        SECOND_ORDER_RISK: 'UNSEEN',
        MARGIN_OF_SAFETY: 'UNSEEN',
      },
      questLog: [],
      settlement: undefined,
      resolvedTerritoryRequests: {},
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage errors
  }
}

export function formatSavedTimestamp(ts: number | null | undefined): string {
  if (!ts) return '';
  try {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}
