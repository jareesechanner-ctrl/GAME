import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Gift,
  HeartHandshake,
  Lock,
  RotateCcw,
  Scale,
  Shield,
  Sparkles,
  Swords,
  Unlock,
  Wind,
} from 'lucide-react';
import {
  CampaignSubView,
  ClanId,
  CouncilFront,
  DefenseHistoryEntry,
  HearthEncounterSpec,
  ReconState,
  StrikeDoctrine,
  TerritoryNode,
} from '../types/game';
import { CLAN_PROFILES, getHollowCourtAdaptation } from '../data/clans';
import { ACT_STORY_EVENTS } from '../data/campaign';
import { SECTOR_MUTATORS, resolveTerritoryMutatorId } from '../data/mutators';
import {
  BASIN_MAP_IMAGE,
  BOSS_PORTRAITS,
  CLAN_COMMANDER_PORTRAITS,
  CLAN_LEADER_SHEETS,
  CLAN_PEOPLE_BANNERS,
  getBattlemapForMission,
} from '../data/portraits';
import { ClanEmblem } from './ClanEmblem';

interface CampaignMapProps {
  season: number;
  sunpetals: number;
  shards: number;
  territories: TerritoryNode[];
  grudge: Record<ClanId, number>;
  clanFavor?: Record<ClanId, number>;
  defenseHistory: DefenseHistoryEntry[];
  subView: CampaignSubView;
  councilFronts: CouncilFront[];
  selectedFront: CouncilFront | null;
  recon: ReconState;
  selectedDoctrine: StrikeDoctrine | null;
  drillsCompletedCount?: number;
  kennelCount?: number;
  activeSeasonEncounter?: HearthEncounterSpec | null;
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
  finalChoice: 'RESEED' | 'HARVEST' | null;
  onReturnTitle: () => void;
  onOpenBaseCamp: (tab?: 'DRILLS' | 'CHRONICLE') => void;
  onResetCampaign?: () => void;
  onOpenKennel: () => void;
  onOpenRelations?: () => void;
  onBackToMap?: () => void;
  onGiftShards?: (clanId: ClanId, shardAmount: 2 | 4) => void;
  onOpenCouncil: () => void;
  onOpenEncounter?: () => void;
  onPlanAttack: (territory: TerritoryNode) => void;
  onSelectFront: (front: CouncilFront) => void;
  onSelectDoctrine: (doctrine: StrikeDoctrine) => void;
  onBuyReconTier: (tier: 1 | 2 | 3 | 4, cost: number) => void;
  onProceedToPrebase: () => void;
  onReinforceTerritory: (territoryId: string) => void;
  onFinishSpoils: () => void;
  onChooseEpilogue: (choice: 'RESEED' | 'HARVEST') => void;
}

const RIVAL_CLAN_IDS: ClanId[] = [
  'CINDER_PACK',
  'PRISM_AERIE',
  'STONEHIDE_BASTION',
  'HOLLOW_COURT',
];

const ALLIED_CLAN_IDS: ClanId[] = [
  'ROOTWRIGHT_GUILD',
  'SUNKEN_LANTERNS',
  'DRIFT_WEAVERS',
];

function getClanStandingMeta(
  grudgeVal: number,
  favorVal: number,
  isAllied: boolean
): {
  tierLabel: string;
  toneClass: string;
  netThreatMod: number;
  summaryText: string;
} {
  if (isAllied) {
    if (favorVal >= 60) {
      return {
        tierLabel: 'Sworn Pact',
        toneClass: 'text-[#1b4332]',
        netThreatMod: -Math.min(2, Math.floor(favorVal / 25)),
        summaryText: 'Deep alliance; generous Shard gifts reinforce borders.',
      };
    }
    if (favorVal >= 30) {
      return {
        tierLabel: 'Trusted Ally',
        toneClass: 'text-[#0d9488]',
        netThreatMod: -1,
        summaryText: 'Steadfast Basin friend supplying Hearth recruits and stone.',
      };
    }
    return {
      tierLabel: 'Cordial Pact',
      toneClass: 'text-[#3b7197]',
      netThreatMod: 0,
      summaryText: 'Friendly guild open to mutual aid and border support.',
    };
  }

  const grudgePenalty = Math.floor(grudgeVal / 25);
  const favorRelief = Math.min(2, Math.floor(favorVal / 25));
  const netThreatMod = grudgePenalty - favorRelief;
  const netScore = favorVal - grudgeVal;

  if (netScore <= -50) {
    return {
      tierLabel: 'Blood Feud',
      toneClass: 'text-[#b91c1c]',
      netThreatMod,
      summaryText: 'High hostility amplifies raid intensity (+Threat on fronts).',
    };
  }
  if (netScore <= -20) {
    return {
      tierLabel: 'Hostile',
      toneClass: 'text-[#ea580c]',
      netThreatMod,
      summaryText: 'Elevated tension along borders; Shard offerings ease raids.',
    };
  }
  if (netScore < 15) {
    return {
      tierLabel: 'Wary',
      toneClass: 'text-slate-700',
      netThreatMod,
      summaryText: 'Guarded standoff with no extra aggression penalty.',
    };
  }
  if (netScore < 40) {
    return {
      tierLabel: 'Cordial',
      toneClass: 'text-[#0d9488]',
      netThreatMod,
      summaryText: 'Diplomatic goodwill softens border raids (-Threat relief).',
    };
  }
  return {
    tierLabel: 'Truce Pact',
    toneClass: 'text-[#1b4332]',
    netThreatMod,
    summaryText: 'Strong goodwill actively dampens aggression across claimed sectors.',
  };
}

export const CampaignMap: React.FC<CampaignMapProps> = ({
  season,
  sunpetals,
  shards,
  territories,
  grudge,
  clanFavor = {
    SUNPETAL_KIN: 100,
    CINDER_PACK: 0,
    PRISM_AERIE: 0,
    STONEHIDE_BASTION: 0,
    HOLLOW_COURT: 0,
    ROOTWRIGHT_GUILD: 25,
    SUNKEN_LANTERNS: 15,
    DRIFT_WEAVERS: 15,
  },
  defenseHistory,
  subView,
  councilFronts,
  selectedFront,
  recon,
  selectedDoctrine,
  drillsCompletedCount = 0,
  kennelCount = 3,
  activeSeasonEncounter = null,
  lastSpoilsReport,
  finalChoice,
  onReturnTitle,
  onOpenBaseCamp,
  onResetCampaign,
  onOpenKennel,
  onOpenRelations,
  onBackToMap,
  onGiftShards,
  onOpenCouncil,
  onOpenEncounter,
  onPlanAttack,
  onSelectFront,
  onSelectDoctrine,
  onBuyReconTier,
  onProceedToPrebase,
  onReinforceTerritory,
  onFinishSpoils,
  onChooseEpilogue,
}) => {
  const [focusedTerritoryId, setFocusedTerritoryId] = useState<string>(
    territories[0]?.id ?? ''
  );
  const [mapImgError, setMapImgError] = useState(false);
  const [portraitErrors, setPortraitErrors] = useState<Record<string, boolean>>({});
  const [giftFeedback, setGiftFeedback] = useState<{
    clanId: ClanId;
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const act: 1 | 2 | 3 = season <= 4 ? 1 : season <= 8 ? 2 : 3;
  const actStory = ACT_STORY_EVENTS[act];
  const focusedTerritory =
    territories.find((t) => t.id === focusedTerritoryId) ?? territories[0];
  const focusedMutator = focusedTerritory
    ? SECTOR_MUTATORS[resolveTerritoryMutatorId(focusedTerritory)]
    : null;
  const reconMutator = selectedFront
    ? (() => {
        const node = territories.find((t) => t.id === selectedFront.territoryId);
        const mId =
          selectedFront.mutatorId ?? (node ? resolveTerritoryMutatorId(node) : undefined);
        return mId ? SECTOR_MUTATORS[mId] : null;
      })()
    : null;
  const ownedCount = territories.filter((t) => t.status === 'OWNED').length;

  return (
    <div className="min-h-screen bg-[#f5efe6] text-slate-900 flex flex-col">
      {/* Campaign Top Header */}
      <header className="w-full border-b border-slate-300 bg-[#faf6f0]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={onReturnTitle}
              className="font-display text-xl font-bold tracking-tight text-slate-900 hover:text-[#ea580c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ironbloom
            </button>
            <div className="hidden lg:flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600">
              <span className="font-semibold text-[#1b4332]">
                Season {Math.min(season, 12)} / 12
              </span>
              <span aria-hidden="true">·</span>
              <span>Act {act}</span>
              <span aria-hidden="true">·</span>
              <span>Sunpetals: {sunpetals}</span>
              <span aria-hidden="true">·</span>
              <span>Shards: {shards}</span>
              <span aria-hidden="true">·</span>
              <span>Held: {ownedCount}/12</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {onResetCampaign && (
              !confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  title="Start a fresh Season 1 campaign"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#b91c1c] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Run</span>
                </button>
              ) : (
                <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#fef2f2] border border-[#fecaca] rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetCampaign();
                    }}
                    className="font-semibold text-[#b91c1c] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )
            )}
            <button
              type="button"
              onClick={() => onOpenBaseCamp('DRILLS')}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Base Camp ({drillsCompletedCount}/8)
            </button>
            <button
              type="button"
              onClick={onOpenKennel}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kennel &amp; Hearth ({kennelCount}/9)
            </button>
            {onOpenRelations && (subView === 'MAP' || subView === 'RELATIONS') && (
              <button
                type="button"
                onClick={() => (subView === 'RELATIONS' ? onBackToMap?.() : onOpenRelations())}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  subView === 'RELATIONS'
                    ? 'bg-[#1b4332] text-white border-[#1b4332]'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Scale className="w-3.5 h-3.5 shrink-0" />
                <span>{subView === 'RELATIONS' ? 'Basin Map' : 'Clan Relations'}</span>
              </button>
            )}
            {(subView === 'MAP' || subView === 'RELATIONS') && (
              <button
                type="button"
                onClick={onOpenCouncil}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Convene Council
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 space-y-6">
        {/* Act Story Strip */}
        <section className="bg-white border border-slate-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-mono text-[#1b4332] font-semibold">
                {actStory.title}
              </span>
              <button
                type="button"
                onClick={() => onOpenBaseCamp('CHRONICLE')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#3b7197] hover:underline cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Read Story Chronicle</span>
              </button>
            </div>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
              {actStory.body}
            </p>
          </div>
          <button
            type="button"
            onClick={() => (subView === 'RELATIONS' ? onBackToMap?.() : onOpenRelations?.())}
            title="Inspect Clan Relations & Gift Shards"
            className="flex flex-wrap items-center gap-4 shrink-0 text-xs font-mono tabular-nums text-slate-600 border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-4 hover:text-slate-900 cursor-pointer text-left"
          >
            {(['CINDER_PACK', 'PRISM_AERIE', 'STONEHIDE_BASTION'] as ClanId[]).map(
              (cid) => (
                <div key={cid} className="flex items-center gap-1.5">
                  <ClanEmblem clanId={cid} className="w-5 h-5" />
                  <span>
                    G{grudge[cid] ?? 0} / F{clanFavor[cid] ?? 0}
                  </span>
                </div>
              )
            )}
            <span className="font-sans font-semibold text-[#3b7197] underline-offset-2 hover:underline whitespace-nowrap">
              {subView === 'RELATIONS' ? 'View Basin Map' : 'Clan Relations →'}
            </span>
          </button>
        </section>

        {(subView === 'MAP' || subView === 'RELATIONS') && onOpenRelations && onBackToMap && (
          <div
            className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg"
            role="tablist"
            aria-label="Campaign view mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'MAP'}
              onClick={onBackToMap}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === 'MAP'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Basin Territory Map (12 Sanctuaries)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'RELATIONS'}
              onClick={onOpenRelations}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === 'RELATIONS'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Scale className="w-3.5 h-3.5 shrink-0 text-[#ea580c]" />
              <span>Clan Relations &amp; Shard Diplomacy</span>
            </button>
          </div>
        )}

        {/* SUBVIEW 1: 12-TERRITORY BASIN MAP */}
        {subView === 'MAP' && (
          <>
            {activeSeasonEncounter && onOpenEncounter && (
              <section className="bg-[#fffbeb] border border-[#f59e0b] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={activeSeasonEncounter.portraitSrc}
                    alt={activeSeasonEncounter.characterName}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover object-top border border-[#f59e0b] bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#b45309] font-semibold">
                      <ClanEmblem
                        clanId={activeSeasonEncounter.clanId}
                        className="w-4 h-4 shrink-0"
                      />
                      <span>
                        Hearth Visitor · {activeSeasonEncounter.characterName} ({CLAN_PROFILES[activeSeasonEncounter.clanId].name})
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 truncate">
                      {activeSeasonEncounter.title}
                    </h3>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenKennel}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Adopt &amp; Grow ({kennelCount}/9)
                  </button>
                  <button
                    type="button"
                    onClick={onOpenEncounter}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#b45309] hover:bg-[#92400e] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Meet Envoy &amp; Choose
                  </button>
                </div>
              </section>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white border border-slate-300 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Basin Territory Map (12 Sanctuaries)
                </h2>
                <span className="text-xs font-mono text-slate-500">
                  Click any node to inspect Garrison vs. Threat
                </span>
              </div>

              {/* Stylized Basin Map */}
              <div className="relative w-full aspect-[16/9] bg-[#ebe3d5] border border-slate-300 rounded-lg overflow-hidden">
                {!mapImgError && (
                  <img
                    src={BASIN_MAP_IMAGE}
                    alt="Illustrated coastal Basin map showing Sunpetal Reach, Shattered Causeway, and Heart of the Grove"
                    referrerPolicy="no-referrer"
                    onError={() => setMapImgError(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-[#f5efe6]/20 pointer-events-none" />
                <svg
                  viewBox="0 0 1000 560"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {/* Act Region Dividers */}
                  <line x1="435" y1="20" x2="435" y2="540" stroke="#1e293b" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="6 6" />
                  <line x1="710" y1="20" x2="710" y2="540" stroke="#1e293b" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="6 6" />
                  <rect x="92" y="14" width="216" height="24" rx="4" fill="#faf6f0" fillOpacity="0.88" />
                  <text x="200" y="31" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="700">
                    ACT I · SUNPETAL REACH
                  </text>
                  <rect x="444" y="14" width="256" height="24" rx="4" fill="#faf6f0" fillOpacity="0.88" />
                  <text x="572" y="31" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="700">
                    ACT II · SHATTERED CAUSEWAY
                  </text>
                  <rect x="735" y="14" width="240" height="24" rx="4" fill="#faf6f0" fillOpacity="0.88" />
                  <text x="855" y="31" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="700">
                    ACT III · HEART OF THE GROVE
                  </text>
                </svg>

                {territories.map((node) => {
                  const isFocused = node.id === focusedTerritory?.id;
                  const statusColor =
                    node.status === 'OWNED'
                      ? 'border-[#1b4332] bg-[#f0fdf4]'
                      : node.status === 'THREATENED'
                      ? 'border-[#ea580c] bg-[#fff7ed]'
                      : node.status === 'LOST'
                      ? 'border-[#b91c1c] bg-[#fef2f2]'
                      : 'border-[#3b7197] bg-white';

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setFocusedTerritoryId(node.id)}
                      style={{
                        left: `${node.xPct}%`,
                        top: `${node.yPct}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg border-2 shadow-xs transition-transform cursor-pointer text-left min-w-[104px] ${statusColor} ${
                        isFocused ? 'ring-2 ring-slate-900 scale-105 z-10' : 'hover:scale-105'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <ClanEmblem clanId={node.clanId} className="w-4 h-4 shrink-0" />
                        <span className="text-[10px] font-mono font-bold tabular-nums text-slate-700">
                          G{node.garrison} / T{node.threat}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-900 truncate mt-0.5">
                        {node.name}
                      </div>
                      <div className="text-[9px] font-mono text-slate-500">
                        {node.status}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Territory Inspector */}
            {focusedTerritory && (
              <aside className="lg:col-span-4 bg-white border border-slate-300 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-mono text-slate-500">
                      Act {focusedTerritory.act} · {focusedTerritory.status}
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                      {focusedTerritory.name}
                    </h3>
                  </div>
                  <ClanEmblem clanId={focusedTerritory.clanId} className="w-8 h-8" />
                </div>

                <div className="text-xs space-y-2 text-slate-600">
                  <div className="flex justify-between">
                    <span>Claimant / Raider</span>
                    <span className="font-semibold text-slate-900">
                      {CLAN_PROFILES[focusedTerritory.clanId].name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Terrain Template</span>
                    <span className="font-semibold text-slate-900">
                      {focusedTerritory.terrainLabel}
                    </span>
                  </div>
                  <div className="flex justify-between font-mono tabular-nums">
                    <span>Yield per Season</span>
                    <span className="text-slate-900">
                      +{focusedTerritory.sunpetalYield} Sunpetals · +{focusedTerritory.shardYield} Shards
                    </span>
                  </div>
                  {focusedMutator && (
                    <div className="pt-2 border-t border-slate-200 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Wind
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: focusedMutator.accentColor }}
                          />
                          Sector Condition
                        </span>
                        <span
                          className="font-semibold"
                          style={{ color: focusedMutator.accentColor }}
                        >
                          {focusedMutator.name} ({focusedMutator.shortTag})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-snug">
                        {focusedMutator.shiftRule}
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-[#faf6f0] border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className="font-semibold text-slate-800">
                      Upkeep Formula: Garrison vs. Threat
                    </span>
                    <span
                      className={
                        focusedTerritory.garrison >= focusedTerritory.threat
                          ? 'text-[#1b4332] font-bold'
                          : 'text-[#b91c1c] font-bold'
                      }
                    >
                      {focusedTerritory.garrison} vs {focusedTerritory.threat}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    If this territory is threatened and left unchosen at Council, it holds only if
                    Garrison ≥ Threat.
                  </p>
                  {focusedTerritory.status === 'OWNED' && (
                    <button
                      type="button"
                      disabled={sunpetals < 3}
                      onClick={() => onReinforceTerritory(focusedTerritory.id)}
                      className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] disabled:opacity-45 rounded-lg transition-colors cursor-pointer"
                    >
                      Fortify Garrison +1 (3 Sunpetals)
                    </button>
                  )}
                </div>

                {(focusedTerritory.hasWildConstruct || focusedTerritory.hasPrizeConstruct) && (
                  <div className="text-xs text-[#b45309] bg-[#fffbeb] border border-[#fde68a] rounded-lg p-3">
                    {focusedTerritory.hasPrizeConstruct
                      ? 'Rival Prize construct sighted here: reduce below half HP and Tame (1 EP) to steal it.'
                      : 'Wild construct spotted here: move adjacent and spend 1 EP to Tame it.'}
                  </div>
                )}

                <div className="space-y-2.5">
                  {focusedTerritory.status !== 'OWNED' && (
                    <button
                      type="button"
                      onClick={() => onPlanAttack(focusedTerritory)}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#b91c1c] hover:bg-[#991b1b] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Survey &amp; Plan Attack on {focusedTerritory.name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onOpenCouncil}
                    className={`w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                      focusedTerritory.status === 'OWNED'
                        ? 'text-white bg-[#ea580c] hover:bg-[#c2410c]'
                        : 'text-slate-800 bg-[#faf6f0] border border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span>Convene Season {season} Council</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </aside>
            )}
          </div>
          </>
        )}

        {/* SUBVIEW 1B: CLAN RELATIONS & SHARD DIPLOMACY */}
        {subView === 'RELATIONS' && (
          <section className="space-y-6">
            {/* Diplomacy Header & Comparative Spectrum */}
            <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="space-y-1 max-w-2xl">
                  <div className="text-xs font-mono font-semibold text-[#1b4332]">
                    Basin Diplomacy &amp; Threat Relief · Season {Math.min(12, season)} / 12
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    Clan Relations &amp; Shard Gifting
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Every <span className="font-mono font-semibold text-[#b91c1c]">25 Grudge</span>{' '}
                    adds +1 Threat on clan raids, while every{' '}
                    <span className="font-mono font-semibold text-[#1b4332]">25 Favor</span>{' '}
                    grants -1 Threat relief (up to -2). Gift excess Recon Shards to calm rival
                    houses and lower active sector Threat levels.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="px-3.5 py-2 rounded-lg bg-[#faf6f0] border border-slate-300 text-right">
                    <div className="text-[11px] text-slate-500">Available Shards</div>
                    <div className="text-lg font-mono font-bold tabular-nums text-[#3b7197]">
                      {shards} Shards
                    </div>
                  </div>
                  {onBackToMap && (
                    <button
                      type="button"
                      onClick={onBackToMap}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:bg-slate-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Return to Map</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 7-Clan Comparative Standing Bar Matrix */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xs font-mono font-semibold text-slate-600">
                    Basin Standing Ledger (Grudge vs. Favor across 7 Clans)
                  </h3>
                  <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#b91c1c] inline-block" />
                      Grudge (Aggression)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#1b4332] inline-block" />
                      Favor (Goodwill)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[...RIVAL_CLAN_IDS, ...ALLIED_CLAN_IDS].map((cid) => {
                    const isAllied = ALLIED_CLAN_IDS.includes(cid);
                    const g = grudge[cid] ?? 0;
                    const f = clanFavor[cid] ?? 0;
                    const meta = getClanStandingMeta(g, f, isAllied);
                    const clan = CLAN_PROFILES[cid];
                    return (
                      <div
                        key={cid}
                        className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <ClanEmblem clanId={cid} className="w-5 h-5 shrink-0" />
                            <span className="text-xs font-semibold text-slate-900 truncate">
                              {clan.name}
                            </span>
                          </div>
                          <span className={`text-[11px] font-semibold shrink-0 ${meta.toneClass}`}>
                            {meta.tierLabel}
                          </span>
                        </div>

                        <div className="space-y-1">
                          {!isAllied && (
                            <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums">
                              <span className="w-11 text-slate-500 shrink-0">Grudge</span>
                              <div className="flex-1 h-1.5 bg-slate-200 rounded-xs overflow-hidden">
                                <div
                                  className="h-full bg-[#b91c1c] transition-all duration-200"
                                  style={{ width: `${Math.min(100, g)}%` }}
                                />
                              </div>
                              <span className="w-7 text-right text-slate-800">{g}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums">
                            <span className="w-11 text-slate-500 shrink-0">Favor</span>
                            <div className="flex-1 h-1.5 bg-slate-200 rounded-xs overflow-hidden">
                              <div
                                className="h-full bg-[#1b4332] transition-all duration-200"
                                style={{ width: `${Math.min(100, f)}%` }}
                              />
                            </div>
                            <span className="w-7 text-right text-slate-800">{f}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Rival Basin Houses (Gift Shards to Lower Grudge & Sector Threat) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Rival Basin Houses · Lower Aggression &amp; Sector Threat
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  Direct shard tributes reduce Grudge, raise Favor, and lower Threat on claimed sectors
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {RIVAL_CLAN_IDS.map((cid) => {
                  const clan = CLAN_PROFILES[cid];
                  const g = grudge[cid] ?? 0;
                  const f = clanFavor[cid] ?? 0;
                  const meta = getClanStandingMeta(g, f, false);
                  const clanTerritories = territories.filter((t) => t.clanId === cid);
                  const reducibleTerritories = clanTerritories.filter(
                    (t) => t.status !== 'LOST' && t.threat > 1
                  );
                  const canGiftSmall =
                    shards >= 2 && (g > 0 || f < 100 || reducibleTerritories.length > 0);
                  const canGiftGrand =
                    shards >= 4 && (g > 0 || f < 100 || reducibleTerritories.length > 0);
                  const portraitSrc = CLAN_COMMANDER_PORTRAITS[cid];
                  const hasFeedback = giftFeedback?.clanId === cid;

                  return (
                    <article
                      key={cid}
                      className="bg-white border border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
                          <div className="flex items-center gap-3 min-w-0">
                            {!portraitErrors[cid] && portraitSrc ? (
                              <img
                                src={portraitSrc}
                                alt={`${clan.name} envoy portrait`}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setPortraitErrors((prev) => ({ ...prev, [cid]: true }))
                                }
                                className="w-12 h-12 rounded-xl object-cover object-top border border-slate-300 bg-[#faf6f0] shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl border border-slate-300 bg-[#faf6f0] flex items-center justify-center shrink-0">
                                <ClanEmblem clanId={cid} className="w-8 h-8" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <ClanEmblem clanId={cid} className="w-4 h-4 shrink-0" />
                                <span className="text-xs font-mono text-slate-500 truncate">
                                  {clan.style}
                                </span>
                              </div>
                              <h4 className="font-display text-xl font-bold text-slate-900 truncate">
                                {clan.name}
                              </h4>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className={`text-xs font-semibold ${meta.toneClass}`}>
                              {meta.tierLabel}
                            </div>
                            <div className="text-[11px] font-mono tabular-nums text-slate-600 mt-0.5">
                              Threat Mod:{' '}
                              <span
                                className={
                                  meta.netThreatMod > 0
                                    ? 'text-[#b91c1c] font-bold'
                                    : meta.netThreatMod < 0
                                    ? 'text-[#1b4332] font-bold'
                                    : 'text-slate-700 font-semibold'
                                }
                              >
                                {meta.netThreatMod > 0
                                  ? `+${meta.netThreatMod}`
                                  : meta.netThreatMod}
                              </span>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {clan.actIntro} {meta.summaryText}
                        </p>

                        {/* Grudge & Favor Dual Bars */}
                        <div className="p-3.5 rounded-lg bg-[#faf6f0] border border-slate-200 space-y-2.5">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-[#b91c1c]">
                                <Swords className="w-3.5 h-3.5 shrink-0" />
                                Grudge (Aggression)
                              </span>
                              <span className="text-slate-900 font-bold">{g} / 100</span>
                            </div>
                            <div className="h-2.5 bg-slate-200 rounded-xs overflow-hidden">
                              <div
                                className="h-full bg-[#b91c1c] transition-all duration-200"
                                style={{ width: `${Math.min(100, g)}%` }}
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1b4332]">
                                <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
                                Favor (Goodwill)
                              </span>
                              <span className="text-slate-900 font-bold">{f} / 100</span>
                            </div>
                            <div className="h-2.5 bg-slate-200 rounded-xs overflow-hidden">
                              <div
                                className="h-full bg-[#1b4332] transition-all duration-200"
                                style={{ width: `${Math.min(100, f)}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Sector Threat Breakdown */}
                        <div className="space-y-1.5">
                          <div className="text-xs font-mono font-semibold text-slate-600">
                            Sector Presence ({clanTerritories.length} Territories)
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {clanTerritories.map((node) => (
                              <div
                                key={node.id}
                                className="px-2.5 py-1.5 rounded-md bg-[#faf6f0] border border-slate-200 flex items-center justify-between gap-2 text-xs"
                              >
                                <span className="font-medium text-slate-800 truncate">
                                  {node.name}
                                </span>
                                <span className="font-mono tabular-nums text-slate-700 shrink-0">
                                  G{node.garrison} · T{node.threat}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {hasFeedback && (
                          <div className="p-2.5 rounded-lg bg-[#f0fdf4] border border-[#86efac] text-xs text-[#1b4332] font-medium">
                            {giftFeedback.text}
                          </div>
                        )}
                      </div>

                      {/* Gift Actions */}
                      <div className="pt-3 border-t border-slate-200 space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            disabled={!canGiftSmall || !onGiftShards}
                            onClick={() => {
                              onGiftShards?.(cid, 2);
                              setGiftFeedback({
                                clanId: cid,
                                text: `Envoy Offering sent to ${clan.name}: -25 Grudge, +15 Favor, and -1 Threat on highest-threat sector.`,
                              });
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#3b7197] hover:bg-[#2c5877] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5 shrink-0" />
                            <span>Gift 2 Shards</span>
                          </button>

                          <button
                            type="button"
                            disabled={!canGiftGrand || !onGiftShards}
                            onClick={() => {
                              onGiftShards?.(cid, 4);
                              setGiftFeedback({
                                clanId: cid,
                                text: `Grand Tribute sent to ${clan.name}: -50 Grudge, +30 Favor, and -1 Threat across all clan sectors.`,
                              });
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5 shrink-0" />
                            <span>Gift 4 Shards</span>
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500 flex flex-wrap justify-between gap-2">
                          <span>2 Shards: -25 Grudge · +15 Favor · -1 top Threat</span>
                          <span>4 Shards: -50 Grudge · +30 Favor · -1 all Threat</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Allied Guilds & Nomads (Gift Shards for Favor & Border Garrison Aid) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Allied Basin Guilds · Pact Favor &amp; Border Aid
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  Gift excess Shards to strengthen allied pacts and reinforce vulnerable borders
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {ALLIED_CLAN_IDS.map((cid) => {
                  const clan = CLAN_PROFILES[cid];
                  const f = clanFavor[cid] ?? 0;
                  const meta = getClanStandingMeta(0, f, true);
                  const portraitSrc = CLAN_COMMANDER_PORTRAITS[cid];
                  const hasFeedback = giftFeedback?.clanId === cid;

                  return (
                    <article
                      key={cid}
                      className="bg-white border border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
                          <div className="flex items-center gap-3 min-w-0">
                            {!portraitErrors[cid] && portraitSrc ? (
                              <img
                                src={portraitSrc}
                                alt={`${clan.name} envoy portrait`}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setPortraitErrors((prev) => ({ ...prev, [cid]: true }))
                                }
                                className="w-11 h-11 rounded-xl object-cover object-top border border-slate-300 bg-[#faf6f0] shrink-0"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-xl border border-slate-300 bg-[#faf6f0] flex items-center justify-center shrink-0">
                                <ClanEmblem clanId={cid} className="w-7 h-7" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="text-[11px] font-mono text-slate-500 truncate">
                                {clan.style}
                              </div>
                              <h4 className="font-display text-lg font-bold text-slate-900 truncate">
                                {clan.name}
                              </h4>
                            </div>
                          </div>
                          <span className={`text-xs font-semibold shrink-0 ${meta.toneClass}`}>
                            {meta.tierLabel}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">{clan.actIntro}</p>

                        <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1b4332]">
                              <Shield className="w-3.5 h-3.5 shrink-0" />
                              Alliance Favor
                            </span>
                            <span className="font-bold text-slate-900">{f} / 100</span>
                          </div>
                          <div className="h-2 bg-slate-200 rounded-xs overflow-hidden">
                            <div
                              className="h-full bg-[#1b4332] transition-all duration-200"
                              style={{ width: `${Math.min(100, f)}%` }}
                            />
                          </div>
                        </div>

                        {hasFeedback && (
                          <div className="p-2.5 rounded-lg bg-[#f0fdf4] border border-[#86efac] text-xs text-[#1b4332] font-medium">
                            {giftFeedback.text}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-200 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={shards < 2 || !onGiftShards}
                            onClick={() => {
                              onGiftShards?.(cid, 2);
                              setGiftFeedback({
                                clanId: cid,
                                text: `${clan.name} received 2 Shards: +20 Favor and +1 Garrison sent to your most exposed border.`,
                              });
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5 shrink-0" />
                            <span>Gift 2</span>
                          </button>
                          <button
                            type="button"
                            disabled={shards < 4 || !onGiftShards}
                            onClick={() => {
                              onGiftShards?.(cid, 4);
                              setGiftFeedback({
                                clanId: cid,
                                text: `${clan.name} received 4 Shards: +40 Favor, +1 Garrison on 2 borders, and -1 Act Threat.`,
                              });
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#3b7197] hover:bg-[#2c5877] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5 shrink-0" />
                            <span>Gift 4</span>
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          2 Shards: +20 Favor · +1 Garrison · 4 Shards: +40 Favor · +2 Garrisons · -1 Act Threat
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* SUBVIEW 2: COUNCIL (3 FRONT CARDS) */}
        {subView === 'COUNCIL' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Season {season} Council · Choose One Front
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  You can personally deploy to only one front this season. Unchosen threatened
                  territories are resolved by Garrison vs. Threat during Upkeep.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {councilFronts.map((front) => {
                const clan = CLAN_PROFILES[front.clanId];
                const node = territories.find((t) => t.id === front.territoryId);
                const frontMutatorId =
                  front.mutatorId ?? (node ? resolveTerritoryMutatorId(node) : undefined);
                const frontMutator = frontMutatorId ? SECTOR_MUTATORS[frontMutatorId] : null;
                const battlemap = getBattlemapForMission(
                  front.terrainTemplateId,
                  front.operationType
                );
                const commanderImg =
                  front.isBossFront && front.bossId
                    ? BOSS_PORTRAITS[front.bossId]
                    : CLAN_COMMANDER_PORTRAITS[front.clanId];
                return (
                  <div
                    key={front.territoryId}
                    className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                      front.isBossFront
                        ? 'border-[#b91c1c] ring-1 ring-[#f59e0b]'
                        : 'border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden border border-slate-300 mb-3 bg-slate-900">
                        <img
                          src={battlemap.src}
                          alt={battlemap.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                        {front.isBossFront && (
                          <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#991b1b] border border-[#f59e0b] text-[#fef3c7] text-[10px] font-mono font-bold">
                            ACT FINALE BOSS
                          </div>
                        )}
                        <div className="absolute top-2 right-2 flex items-center gap-1.5">
                          <img
                            src={commanderImg}
                            alt={`${clan.name} commander`}
                            referrerPolicy="no-referrer"
                            className={`rounded-full object-cover object-top border-2 shadow-sm bg-white ${
                              front.isBossFront
                                ? 'w-11 h-11 border-[#f59e0b]'
                                : 'w-9 h-9 border-white'
                            }`}
                          />
                        </div>
                        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-xs text-white">
                          <span className="font-mono font-semibold truncate">
                            {front.bossTitle ?? battlemap.label}
                          </span>
                          <span className="font-mono font-bold text-[#fca5a5] shrink-0">
                            Threat {front.threat}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        <ClanEmblem clanId={front.clanId} className="w-6 h-6" />
                        <span className="text-xs font-semibold text-slate-700">
                          {clan.name}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold text-slate-900">
                        {node?.name ?? front.territoryId}
                      </h3>
                      <div className="text-xs font-medium mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={
                            front.isBossFront ||
                            front.operationType === 'ASSAULT' ||
                            front.operationType === 'BATTLE_ROYALE'
                              ? 'text-[#b91c1c] font-semibold'
                              : front.operationType === 'ZONE_CONTROL'
                              ? 'text-[#1d4ed8] font-semibold'
                              : front.operationType === 'CAPTURE_FLAG'
                              ? 'text-[#c2410c] font-semibold'
                              : 'text-[#1b4332] font-semibold'
                          }
                        >
                          {front.isBossFront
                            ? `Boss Encounter · ${
                                front.operationType === 'ZONE_CONTROL'
                                  ? 'Zone Control A·B·C'
                                  : 'Defense Stand'
                              }`
                            : front.operationType === 'ASSAULT'
                            ? 'Offensive Strike'
                            : front.operationType === 'CAPTURE_FLAG'
                            ? 'Capture Flag · Vault Heist'
                            : front.operationType === 'ZONE_CONTROL'
                            ? 'Zone Control A·B·C'
                            : front.operationType === 'BATTLE_ROYALE'
                            ? 'Battle Royale · Storm Ring'
                            : 'Defense Stand'}
                        </span>
                        <span className="text-slate-400" aria-hidden="true">·</span>
                        <span className="text-slate-500">
                          {front.terrainLabel} · {clan.style}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                        {front.storyHook}
                      </p>

                      {frontMutator && (
                        <div className="mt-2.5 p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200 text-xs space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="inline-flex items-center gap-1 font-semibold"
                              style={{ color: frontMutator.accentColor }}
                            >
                              <Wind className="w-3.5 h-3.5 shrink-0" />
                              {frontMutator.name}
                            </span>
                            <span className="font-mono text-[11px] text-slate-600">
                              {frontMutator.shortTag}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 leading-snug">
                            {frontMutator.weatherCycleLabel} · {frontMutator.tacticalTip}
                          </div>
                        </div>
                      )}

                      {front.isBossFront && front.bossRewardSummary && (
                        <div className="mt-2.5 p-2.5 rounded-lg bg-[#fff7ed] border border-[#fdba74] text-xs text-[#9a3412]">
                          Boss Spoils: {front.bossRewardSummary}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-200 space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-700">
                        <span>Yield: +{front.sunpetalYield} Sunpetals</span>
                        <span>+{front.shardYield} Shards</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectFront(front)}
                        className={`w-full py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-colors cursor-pointer ${
                          front.isBossFront ||
                          front.operationType === 'ASSAULT' ||
                          front.operationType === 'BATTLE_ROYALE'
                            ? 'bg-[#b91c1c] hover:bg-[#991b1b]'
                            : front.operationType === 'ZONE_CONTROL'
                            ? 'bg-[#2563eb] hover:bg-[#1d4ed8]'
                            : 'bg-[#ea580c] hover:bg-[#c2410c]'
                        }`}
                      >
                        {front.isBossFront
                          ? 'Confront Act Boss & Recon'
                          : front.operationType === 'ASSAULT'
                          ? 'Survey & Plan Strike'
                          : front.operationType === 'CAPTURE_FLAG'
                          ? 'Plan Vault Heist'
                          : front.operationType === 'ZONE_CONTROL'
                          ? 'Survey Zones & Recon'
                          : front.operationType === 'BATTLE_ROYALE'
                          ? 'Scout Crucible Ring'
                          : 'Select Front & Recon'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* SUBVIEW 3: RECON & STRIKE SURVEY */}
        {subView === 'RECON' && selectedFront && (
          <section className="space-y-5">
            <div className="bg-white border border-slate-300 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={
                    selectedFront.isBossFront && selectedFront.bossId
                      ? BOSS_PORTRAITS[selectedFront.bossId]
                      : CLAN_COMMANDER_PORTRAITS[selectedFront.clanId]
                  }
                  alt={
                    selectedFront.bossTitle ??
                    `${CLAN_PROFILES[selectedFront.clanId].name} commander`
                  }
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover object-top border border-slate-300 bg-white shrink-0"
                />
                <ClanEmblem clanId={selectedFront.clanId} className="w-9 h-9 shrink-0" />
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    {selectedFront.isBossFront
                      ? 'Act Finale Boss Reconnaissance'
                      : selectedFront.operationType === 'ASSAULT'
                      ? 'Offensive Strike Survey'
                      : selectedFront.operationType === 'CAPTURE_FLAG'
                      ? 'Vault Heist Reconnaissance'
                      : selectedFront.operationType === 'ZONE_CONTROL'
                      ? 'Tri-Sector Zone Survey'
                      : selectedFront.operationType === 'BATTLE_ROYALE'
                      ? 'Crucible Storm Survey'
                      : 'Defensive Reconnaissance'}{' '}
                    · Seed #{selectedFront.seed} · Shards Available: {shards}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {selectedFront.bossTitle
                      ? `${selectedFront.bossTitle} · `
                      : `${CLAN_PROFILES[selectedFront.clanId].name} · `}
                    {territories.find((t) => t.id === selectedFront.territoryId)?.name ??
                      selectedFront.territoryId}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onProceedToPrebase}
                className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors cursor-pointer ${
                  selectedFront.operationType === 'ASSAULT' ||
                  selectedFront.operationType === 'BATTLE_ROYALE'
                    ? 'bg-[#b91c1c] hover:bg-[#991b1b]'
                    : selectedFront.operationType === 'ZONE_CONTROL'
                    ? 'bg-[#2563eb] hover:bg-[#1d4ed8]'
                    : 'bg-[#1b4332] hover:bg-[#143326]'
                }`}
              >
                <span>
                  {selectedFront.operationType === 'ASSAULT'
                    ? 'Proceed to Strike & Trap Prep'
                    : selectedFront.operationType === 'CAPTURE_FLAG'
                    ? 'Proceed to Heist Prep'
                    : selectedFront.operationType === 'ZONE_CONTROL'
                    ? 'Proceed to Zone Relay Prep'
                    : selectedFront.operationType === 'BATTLE_ROYALE'
                    ? 'Proceed to Crucible Prep'
                    : 'Proceed to Defense & Trap Prep'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {reconMutator && (
              <div className="bg-[#faf6f0] border border-slate-300 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Wind
                      className="w-4 h-4 shrink-0"
                      style={{ color: reconMutator.accentColor }}
                    />
                    <span
                      className="font-bold uppercase tracking-wide"
                      style={{ color: reconMutator.accentColor }}
                    >
                      Sector Condition: {reconMutator.name}
                    </span>
                    <span className="font-mono text-slate-600">
                      ({reconMutator.shortTag} · {reconMutator.weatherCycleLabel})
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {reconMutator.staticRule} {reconMutator.shiftRule}
                  </p>
                </div>
                <div className="sm:max-w-xs text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2 shrink-0">
                  Field Note: {reconMutator.tacticalTip}
                </div>
              </div>
            )}

            {(CLAN_LEADER_SHEETS[selectedFront.clanId] ||
              CLAN_PEOPLE_BANNERS[selectedFront.clanId]) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CLAN_LEADER_SHEETS[selectedFront.clanId] && (
                  <div className="bg-white border border-slate-300 rounded-xl overflow-hidden">
                    <img
                      src={CLAN_LEADER_SHEETS[selectedFront.clanId]}
                      alt={`${CLAN_PROFILES[selectedFront.clanId].name} commander and flagship construct`}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[5/2] object-cover bg-[#faf6f0]"
                    />
                    <div className="px-3.5 py-2 text-xs font-mono text-slate-600 border-t border-slate-200">
                      {CLAN_PROFILES[selectedFront.clanId].name} · Field Leadership &amp; Flagship Chassis
                    </div>
                  </div>
                )}
                {CLAN_PEOPLE_BANNERS[selectedFront.clanId] && (
                  <div className="bg-white border border-slate-300 rounded-xl overflow-hidden">
                    <img
                      src={CLAN_PEOPLE_BANNERS[selectedFront.clanId]}
                      alt={`${CLAN_PROFILES[selectedFront.clanId].name} clan folk`}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[5/2] object-cover bg-[#faf6f0]"
                    />
                    <div className="px-3.5 py-2 text-xs font-mono text-slate-600 border-t border-slate-200">
                      {CLAN_PROFILES[selectedFront.clanId].name} · Clan Roles &amp; Banner Folk
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedFront.operationType === 'ASSAULT' && (
              <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Offensive Strike Plan (Choose Opening Doctrine)
                  </h3>
                  <span className="text-xs font-mono text-[#b91c1c]">
                    Objective: Shatter 2 Enemy Relay Beacons within 5 turns
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'AMBUSH_MINES' as StrikeDoctrine,
                      title: 'Trap Sabotage',
                      desc: 'Gain +2 extra Prep Points to seed Ember Mines & Sunpetal Snares into mid-field lanes.',
                    },
                    {
                      id: 'VANGUARD_SURGE' as StrikeDoctrine,
                      title: 'Vanguard Surge',
                      desc: 'Begin Turn 1 with +1 Bonus EP and +1 Move Range for all squad constructs on Turn 1.',
                    },
                    {
                      id: 'SABOTAGE_VOLLEY' as StrikeDoctrine,
                      title: 'Breach Salvo',
                      desc: 'Opening barrage cracks Enemy Beacons (-1 HP each) and Marks the lead defender (+1 dmg).',
                    },
                  ].map((doc) => {
                    const active = (selectedDoctrine ?? 'AMBUSH_MINES') === doc.id;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => onSelectDoctrine(doc.id)}
                        className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#b91c1c] bg-[#fef2f2] ring-1 ring-[#b91c1c]'
                            : 'border-slate-200 bg-[#faf6f0] hover:border-slate-400'
                        }`}
                      >
                        <div className="text-sm font-semibold text-slate-900">
                          {doc.title}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {doc.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tier 1 */}
              <div className="bg-white border border-slate-300 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    {recon.tier1Units ? (
                      <Unlock className="w-4 h-4 text-[#1b4332]" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400" />
                    )}
                    Tier 1 · Unit Types
                  </div>
                  {!recon.tier1Units && (
                    <button
                      type="button"
                      disabled={shards < 1}
                      onClick={() => onBuyReconTier(1, 1)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#3b7197] hover:bg-[#2c5877] disabled:opacity-45 rounded-lg cursor-pointer"
                    >
                      Reveal (1 Shard)
                    </button>
                  )}
                </div>
                {recon.tier1Units ? (
                  <div className="text-sm text-slate-700 space-y-1">
                    <p>
                      Expected chassis:{' '}
                      <span className="font-semibold">
                        {CLAN_PROFILES[selectedFront.clanId].unitPool.join(', ')}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      Targeting rule: {CLAN_PROFILES[selectedFront.clanId].targetPriorityLabel}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Locked. Reveals the enemy construct families active on this front.
                  </p>
                )}
              </div>

              {/* Tier 2 */}
              <div className="bg-white border border-slate-300 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    {recon.tier2Weights ? (
                      <Unlock className="w-4 h-4 text-[#1b4332]" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400" />
                    )}
                    Tier 2 · Approach-Edge Weights
                  </div>
                  {!recon.tier2Weights && (
                    <button
                      type="button"
                      disabled={shards < 2}
                      onClick={() => onBuyReconTier(2, 2)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#3b7197] hover:bg-[#2c5877] disabled:opacity-45 rounded-lg cursor-pointer"
                    >
                      Reveal (2 Shards)
                    </button>
                  )}
                </div>
                {recon.tier2Weights ? (
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono text-[#b45309]">
                      Tendencies, not guarantees
                    </div>
                    {CLAN_PROFILES[selectedFront.clanId].approachWeights.map((w) => (
                      <div key={w.label} className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-700">
                          <span>{w.label}</span>
                          <span className="font-mono tabular-nums">{w.weight}%</span>
                        </div>
                        <div className="h-2 bg-slate-200 rounded-xs overflow-hidden">
                          <div
                            className="h-full bg-[#ea580c]"
                            style={{ width: `${w.weight}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Locked. Reveals weighted approach-edge probabilities (tendencies, not guarantees).
                  </p>
                )}
              </div>

              {/* Tier 3 */}
              <div className="bg-white border border-slate-300 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    {recon.tier3Timing ? (
                      <Unlock className="w-4 h-4 text-[#1b4332]" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400" />
                    )}
                    Tier 3 · Wave Timing
                  </div>
                  {!recon.tier3Timing && (
                    <button
                      type="button"
                      disabled={shards < 3}
                      onClick={() => onBuyReconTier(3, 3)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#3b7197] hover:bg-[#2c5877] disabled:opacity-45 rounded-lg cursor-pointer"
                    >
                      Reveal (3 Shards)
                    </button>
                  )}
                </div>
                {recon.tier3Timing ? (
                  <p className="text-sm text-slate-700">
                    {CLAN_PROFILES[selectedFront.clanId].waveTimingLabel}. Incoming wave markers
                    on Veteran difficulty will also reveal their unit classes early.
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Locked. Reveals wave arrival turns and early Veteran edge markers.
                  </p>
                )}
              </div>

              {/* Tier 4 */}
              <div className="bg-white border border-slate-300 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    {recon.tier4CounterHabit ? (
                      <Unlock className="w-4 h-4 text-[#1b4332]" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400" />
                    )}
                    Tier 4 · Leader Counter-Habit
                  </div>
                  {!recon.tier4CounterHabit && (
                    <button
                      type="button"
                      disabled={shards < 3}
                      onClick={() => onBuyReconTier(4, 3)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#3b7197] hover:bg-[#2c5877] disabled:opacity-45 rounded-lg cursor-pointer"
                    >
                      Reveal (3 Shards)
                    </button>
                  )}
                </div>
                {recon.tier4CounterHabit ? (
                  <p className="text-sm text-slate-700">
                    {selectedFront.clanId === 'HOLLOW_COURT'
                      ? getHollowCourtAdaptation(defenseHistory).counterLabel
                      : CLAN_PROFILES[selectedFront.clanId].counterHabit}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Locked. Reveals the opposing leader&apos;s counter-habit or Hollow Court adaptation.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* SUBVIEW 4: SPOILS & UPKEEP */}
        {subView === 'SPOILS' && lastSpoilsReport && (
          <section className="max-w-2xl mx-auto bg-white border border-slate-300 rounded-xl p-6 space-y-5">
            <div>
              <div className="text-xs font-mono text-slate-500">
                Season Upkeep &amp; Territory Formula
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                Spoils &amp; Border Resolution
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                <div className="text-xl font-mono font-bold tabular-nums text-[#1b4332]">
                  +{lastSpoilsReport.gainedSunpetals}
                </div>
                <div className="text-xs text-slate-600">Sunpetals Collected</div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                <div className="text-xl font-mono font-bold tabular-nums text-[#3b7197]">
                  +{lastSpoilsReport.gainedShards}
                </div>
                <div className="text-xs text-slate-600">Shards Collected</div>
              </div>
            </div>

            {lastSpoilsReport.bossRewardNote && (
              <div className="p-3.5 rounded-lg bg-[#fff7ed] border border-[#fb923c]">
                <div className="text-xs font-mono font-bold text-[#9a3412]">
                  ACT FINALE BOSS REWARD
                </div>
                <p className="text-xs text-slate-800 mt-1 leading-relaxed">
                  {lastSpoilsReport.bossRewardNote}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-800">
                Unchosen Threatened Territories (Held if Garrison ≥ Threat)
              </div>
              {lastSpoilsReport.territoryResolutions.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No other owned territories were threatened this season.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {lastSpoilsReport.territoryResolutions.map((r) => (
                    <div
                      key={r.territoryName}
                      className="px-4 py-2.5 flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-slate-800">
                        {r.territoryName}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600">
                        Garrison {r.garrison} vs Threat {r.threat}
                      </span>
                      <span
                        className={`font-semibold ${
                          r.held ? 'text-[#1b4332]' : 'text-[#b91c1c]'
                        }`}
                      >
                        {r.held ? 'Held' : 'Lost'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onFinishSpoils}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors cursor-pointer"
              >
                Advance to Season {Math.min(12, season + 1)}
              </button>
            </div>
          </section>
        )}

        {/* SUBVIEW 5: ACT III EPILOGUE CHOICE */}
        {subView === 'EPILOGUE' && (
          <section className="max-w-3xl mx-auto bg-white border border-slate-300 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-xs font-mono text-[#1b4332]">
              <Sparkles className="w-4 h-4" />
              Season 12 Complete · The Fate of the Great Bloom
            </div>
            <h2 className="font-display text-3xl font-bold text-slate-900">
              {finalChoice
                ? finalChoice === 'RESEED'
                  ? 'Epilogue: The Shared Light'
                  : 'Epilogue: Crown of the Last Bloom'
                : 'Reseed or Harvest'}
            </h2>

            {!finalChoice ? (
              <>
                <p className="text-sm text-slate-600 leading-relaxed">
                  The Hollow Court revealed the Bloom can only endure if Plinths are offered back to
                  the root. Choose how the Sunpetal Kin closes the Twelfth Season.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => onChooseEpilogue('RESEED')}
                    className="text-left p-5 rounded-xl border border-slate-300 bg-[#f0fdf4] hover:border-[#1b4332] transition-colors cursor-pointer"
                  >
                    <div className="font-display text-lg font-bold text-[#1b4332]">
                      Reseed (Alliance)
                    </div>
                    <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                      Share the remaining Plinth light across all clans so the Great Bloom regrows
                      beneath the Basin together.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChooseEpilogue('HARVEST')}
                    className="text-left p-5 rounded-xl border border-slate-300 bg-[#fff7ed] hover:border-[#ea580c] transition-colors cursor-pointer"
                  >
                    <div className="font-display text-lg font-bold text-[#c2410c]">
                      Harvest (Dominion)
                    </div>
                    <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                      Draw every remaining Plinth into Sunpetal Kin&apos;s vaults, securing total
                      control over the Basin&apos;s surviving constructs.
                    </p>
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-slate-700 leading-relaxed">
                  {finalChoice === 'RESEED'
                    ? 'By Warden decree, the Sunpetal Kin opens its gates. Outriders, Aerie spotters, and Bastion keepers lower their spears as orange blossoms root along every fractured stone plinth.'
                    : 'Every surviving Sanctuary Plinth channels its light inward to Sunpetal Gate. Your constructs stand unmatched across the Basin, guardians of a fiercely concentrated flame.'}
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onReturnTitle}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1b4332] rounded-lg cursor-pointer"
                  >
                    Return to Title Menu
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
