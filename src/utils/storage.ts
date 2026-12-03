import {
  CampaignSubView,
  ClanId,
  CompanionRecord,
  CouncilFront,
  DefenseHistoryEntry,
  Difficulty,
  ReconState,
  StrikeDoctrine,
  TerritoryNode,
  TrialAttemptTelemetry,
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
