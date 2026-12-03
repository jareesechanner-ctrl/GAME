import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  DoorOpen,
  Flame,
  Lightbulb,
  Lock,
  Play,
  Shield,
  Sparkles,
  Sprout,
  Swords,
  TowerControl,
} from 'lucide-react';
import {
  CompanionRecord,
  HearthEncounterSpec,
  StoryDialogueLine,
  StorySpeaker,
  TrainingDrillSpec,
} from '../types/game';
import { CAMPAIGN_STORY_CHAPTERS, TRAINING_DRILLS } from '../data/trainingDrills';
import { CLAN_PROFILES } from '../data/clans';
import { resolveCompanionPreview } from '../data/missions';
import {
  BASE_CAMP_PANORAMA,
  CLAN_LEADER_SHEETS,
  CLAN_PEOPLE_BANNERS,
  HOLLOW_ENVOY_PORTRAIT,
  PLINTH_STATES_SHEET,
  TERRAIN_TILES_SHEET,
  UNIT_ARCHETYPE_META,
  UNIT_PORTRAITS,
  VFX_SHEET_IMAGE,
  getBattlemapForMission,
} from '../data/portraits';
import { UnitSprite } from './UnitSprite';

export type CampStationId = 'DRILLS' | 'MODELS' | 'CHRONICLE' | 'STABLES' | 'DISPATCH';

interface BaseCampViewProps {
  season: number;
  hasSavedCampaign: boolean;
  finalChoice: 'RESEED' | 'HARVEST' | null;
  sunpetals?: number;
  shards?: number;
  kennel?: CompanionRecord[];
  deployedIds?: string[];
  adoptionCandidatesCount?: number;
  activeSeasonEncounter?: HearthEncounterSpec | null;
  completedDrillIds: string[];
  drillBestGrades: Record<string, 'OPTIMAL' | 'CLEARED'>;
  claimedDrillBonusIds: string[];
  initialTab?: CampStationId;
  onLaunchDrill: (drill: TrainingDrillSpec) => void;
  onToggleDeploy?: (companionId: string) => void;
  onOpenKennel?: () => void;
  onOpenTrialMode?: () => void;
  onEnterCampaign: () => void;
  onBack: () => void;
}

interface CampStationPin {
  id: CampStationId;
  name: string;
  landmarkLabel: string;
  xPct: number;
  yPct: number;
  summary: string;
  badgeText: string;
}

const SpeakerPortrait: React.FC<{ speaker: StorySpeaker; name: string }> = ({
  speaker,
  name,
}) => {
  const [imgErr, setImgErr] = useState(false);

  if (speaker === 'VAEL' || imgErr) {
    return (
      <div
        className="w-11 h-11 rounded-full bg-[#1b4332] border-2 border-[#d97706] flex items-center justify-center shrink-0 shadow-xs"
        title={name}
      >
        <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" aria-hidden="true">
          <path
            d="M16 4 L25 10 V19 C25 23.5 21 26.5 16 28 C11 26.5 7 23.5 7 19 V10 L16 4 Z"
            fill="#faf6f0"
            stroke="#d97706"
            strokeWidth="1.8"
          />
          <circle cx="16" cy="15" r="4" fill="#ea580c" />
          <path d="M12 21 H20" stroke="#1b4332" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  const src =
    speaker === 'KAEL'
      ? UNIT_PORTRAITS.AILURUS
      : speaker === 'SORA'
      ? UNIT_PORTRAITS.LYNX
      : speaker === 'TARIN'
      ? UNIT_PORTRAITS.KESTREL
      : HOLLOW_ENVOY_PORTRAIT;

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgErr(true)}
      className="w-11 h-11 rounded-full object-cover object-top border-2 border-slate-300 bg-white shrink-0 shadow-xs"
    />
  );
};

const DialogueBlock: React.FC<{ lines: StoryDialogueLine[] }> = ({ lines }) => (
  <div className="space-y-3">
    {lines.map((line, idx) => (
      <div
        key={idx}
        className="flex items-start gap-3 p-3.5 rounded-xl bg-[#faf6f0] border border-slate-200"
      >
        <SpeakerPortrait speaker={line.speaker} name={line.speakerName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-2 text-xs">
            <span className="font-semibold text-slate-900">{line.speakerName}</span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-500">{line.roleLabel}</span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed mt-1">{line.text}</p>
        </div>
      </div>
    ))}
  </div>
);

export const BaseCampView: React.FC<BaseCampViewProps> = ({
  season,
  hasSavedCampaign,
  finalChoice,
  sunpetals = 6,
  shards = 4,
  kennel = [],
  deployedIds = [],
  adoptionCandidatesCount = 0,
  activeSeasonEncounter = null,
  completedDrillIds,
  drillBestGrades,
  claimedDrillBonusIds,
  initialTab = 'DRILLS',
  onLaunchDrill,
  onToggleDeploy,
  onOpenKennel,
  onOpenTrialMode,
  onEnterCampaign,
  onBack,
}) => {
  const [activeStation, setActiveStation] = useState<CampStationId>(initialTab);
  const [mapImgErr, setMapImgErr] = useState(false);
  const [unitImgErrs, setUnitImgErrs] = useState<Record<string, boolean>>({});

  const firstUntrained =
    TRAINING_DRILLS.find((d) => !completedDrillIds.includes(d.id)) ?? TRAINING_DRILLS[0];
  const [selectedDrillId, setSelectedDrillId] = useState<string>(firstUntrained.id);
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    CAMPAIGN_STORY_CHAPTERS[0].id
  );

  const act: 1 | 2 | 3 = season <= 4 ? 1 : season <= 8 ? 2 : 3;

  const stations: CampStationPin[] = [
    {
      id: 'DRILLS',
      name: 'Proving Grounds',
      landmarkLabel: 'West Tents & Sand Yard',
      xPct: 19,
      yPct: 62,
      badgeText: `${completedDrillIds.length}/8 Drills`,
      summary:
        'Sand-table proving yard where Kael, Sora, and Tarin drill the 8 tactical models on live micro-boards. First-time clears grant +1 Recon Shard.',
    },
    {
      id: 'CHRONICLE',
      name: 'Central Hearth',
      landmarkLabel: 'Inner Keep Bonfire',
      xPct: 50,
      yPct: 50,
      badgeText: activeSeasonEncounter ? `Visitor · Act ${act}` : `Act ${act} Chronicle`,
      summary:
        'Gather around the hearth fire inside Sunpetal Keep to review campaign chapters, clan envoys, and the folk atlas across the Basin.',
    },
    {
      id: 'MODELS',
      name: 'Academy Watchtower',
      landmarkLabel: 'East Recon Tower',
      xPct: 78,
      yPct: 43,
      badgeText: '8 Models Guide',
      summary:
        'Study how each strategic thinking model works in real-world engineering, teams, and daily life—paired with Ironbloom board mechanics.',
    },
    {
      id: 'STABLES',
      name: 'Construct Stables',
      landmarkLabel: 'Northeast Paddock',
      xPct: 86,
      yPct: 18,
      badgeText: kennel.length > 0 ? `Squad ${deployedIds.length}/3` : 'Kennel Yard',
      summary:
        'Inspect active field constructs, swap who deploys in your 3-unit squad, check Growth Stages, or enter the Kennel & Breeding Hearth.',
    },
    {
      id: 'DISPATCH',
      name: 'War Gate & Trail',
      landmarkLabel: 'South Keep Arch',
      xPct: 42,
      yPct: 76,
      badgeText: hasSavedCampaign ? `Season ${Math.min(12, season)}/12` : 'Basin Gate',
      summary:
        'Review expedition readiness at the main keep gate before marching into the 12-Season Basin Campaign or entering Trial Assessment.',
    },
  ];

  const activePin = stations.find((s) => s.id === activeStation) ?? stations[0];

  const selectedDrill =
    TRAINING_DRILLS.find((d) => d.id === selectedDrillId) ?? TRAINING_DRILLS[0];
  const isDrillCleared = completedDrillIds.includes(selectedDrill.id);
  const drillGrade = drillBestGrades[selectedDrill.id];
  const bonusClaimed = claimedDrillBonusIds.includes(selectedDrill.id);
  const drillBattlemap = getBattlemapForMission(
    selectedDrill.mission.terrainTemplateId,
    selectedDrill.mission.operationType,
    selectedDrill.mission.id
  );

  const selectedChapter =
    CAMPAIGN_STORY_CHAPTERS.find((c) => c.id === selectedChapterId) ??
    CAMPAIGN_STORY_CHAPTERS[0];

  const isChapterUnlocked = (unlockSeason: number, requiresEpilogue?: boolean) => {
    if (unlockSeason === 0) return true;
    if (requiresEpilogue) return Boolean(finalChoice) || season > 12;
    if (!hasSavedCampaign && unlockSeason === 1) return true;
    return season >= unlockSeason;
  };

  const chapters = [1, 2, 3] as const;

  const stationButtonIcon = (id: CampStationId) => {
    switch (id) {
      case 'DRILLS':
        return <Swords className="w-3.5 h-3.5 shrink-0" />;
      case 'MODELS':
        return <TowerControl className="w-3.5 h-3.5 shrink-0" />;
      case 'CHRONICLE':
        return <Flame className="w-3.5 h-3.5 shrink-0" />;
      case 'STABLES':
        return <Sprout className="w-3.5 h-3.5 shrink-0" />;
      case 'DISPATCH':
        return <DoorOpen className="w-3.5 h-3.5 shrink-0" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f5efe6] text-slate-900 flex flex-col">
      {/* Header */}
      <header className="w-full border-b border-slate-300 bg-[#faf6f0] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#ea580c] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div
            className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg overflow-x-auto"
            role="tablist"
            aria-label="Sunpetal Base Camp stations"
          >
            {stations.map((st) => {
              const selected = activeStation === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveStation(st.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {stationButtonIcon(st.id)}
                  <span>{st.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onEnterCampaign}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{hasSavedCampaign ? `Campaign (Season ${season})` : 'Enter Campaign'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Interactive Sunpetal Keep Ground Map + Selected Station Briefing */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Keep Map */}
          <div className="lg:col-span-8 bg-white border border-slate-300 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  Sunpetal Base &amp; Hearth Keep Map
                </h1>
              </div>
              <span className="text-xs font-mono text-slate-500">
                Click any camp landmark to visit &amp; interact
              </span>
            </div>

            <div className="relative w-full aspect-[16/9] bg-[#ebe3d5] border border-slate-300 rounded-lg overflow-hidden">
              {!mapImgErr ? (
                <img
                  src={BASE_CAMP_PANORAMA}
                  alt="Interactive map of Sunpetal Base Camp showing Proving Grounds, Central Hearth, Academy Watchtower, Construct Stables, and War Gate"
                  referrerPolicy="no-referrer"
                  onError={() => setMapImgErr(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-[#ebe3d5] flex items-center justify-center text-xs font-mono text-slate-500">
                  Sunpetal Base Camp Grounds
                </div>
              )}

              {/* Subtle connecting keep trails overlay */}
              <svg
                viewBox="0 0 1000 560"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <path
                  d="M 190 347 L 420 426 L 500 280 L 780 241 L 860 101"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="2.5"
                  strokeOpacity="0.45"
                  strokeDasharray="7 6"
                />
                <path
                  d="M 190 347 L 500 280"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="2"
                  strokeOpacity="0.35"
                  strokeDasharray="6 6"
                />
              </svg>

              {/* Clickable Landmark Stations */}
              {stations.map((st) => {
                const isSelected = st.id === activeStation;
                const highlightHearth = st.id === 'CHRONICLE' && Boolean(activeSeasonEncounter);

                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveStation(st.id)}
                    style={{
                      left: `${st.xPct}%`,
                      top: `${st.yPct}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg border-2 shadow-sm transition-transform cursor-pointer text-left min-w-[118px] max-w-[162px] ${
                      isSelected
                        ? 'border-[#ea580c] bg-white ring-2 ring-slate-900 scale-105 z-10'
                        : highlightHearth
                        ? 'border-[#d97706] bg-[#fffbeb]/95 hover:scale-105'
                        : 'border-slate-700 bg-[#faf6f0]/95 hover:border-[#ea580c] hover:scale-105'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={
                          isSelected
                            ? 'text-[#ea580c]'
                            : highlightHearth
                            ? 'text-[#b45309]'
                            : 'text-[#1b4332]'
                        }
                      >
                        {stationButtonIcon(st.id)}
                      </span>
                      <span className="text-[10px] font-mono font-bold tabular-nums text-slate-600 truncate">
                        {st.badgeText}
                      </span>
                    </div>
                    <div className="text-xs font-display font-bold text-slate-900 truncate mt-0.5">
                      {st.name}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {st.landmarkLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Landmark Briefing & Live Camp Metrics */}
          <aside className="lg:col-span-4 bg-white border border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="pb-3 border-b border-slate-200">
                <div className="text-xs font-mono text-[#1b4332] font-semibold">
                  Selected Station · {activePin.landmarkLabel}
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                  {activePin.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">
                  {activePin.summary}
                </p>
              </div>

              {/* Camp Status Readout */}
              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                  <div className="text-lg font-mono font-bold tabular-nums text-[#ea580c]">
                    {completedDrillIds.length}/8
                  </div>
                  <div className="text-[11px] text-slate-600">Models Trained</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                  <div className="text-lg font-mono font-bold tabular-nums text-[#1b4332]">
                    +{claimedDrillBonusIds.length}
                  </div>
                  <div className="text-[11px] text-slate-600">Camp Shards</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                  <div className="text-lg font-mono font-bold tabular-nums text-slate-900">
                    {kennel.length > 0 ? `${deployedIds.length}/3 · ${kennel.length}` : '3/3'}
                  </div>
                  <div className="text-[11px] text-slate-600">Squad · Kennel</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                  <div className="text-lg font-mono font-bold tabular-nums text-[#3b7197]">
                    {sunpetals} · {shards}
                  </div>
                  <div className="text-[11px] text-slate-600">Petals · Shards</div>
                </div>
              </div>

              {activeSeasonEncounter && (
                <div className="p-3 rounded-lg bg-[#fffbeb] border border-[#f59e0b] text-xs space-y-1">
                  <div className="font-semibold text-[#b45309]">
                    Envoy at Central Hearth: {activeSeasonEncounter.characterName}
                  </div>
                  <p className="text-slate-700 leading-snug">
                    {activeSeasonEncounter.title} ({CLAN_PROFILES[activeSeasonEncounter.clanId].name})
                  </p>
                </div>
              )}
            </div>

            {/* Quick Action for Selected Station */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              {activeStation === 'DRILLS' && (
                <button
                  type="button"
                  onClick={() => onLaunchDrill(selectedDrill)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>
                    {isDrillCleared
                      ? `Replay: ${selectedDrill.title}`
                      : `Start Drill: ${selectedDrill.title}`}
                  </span>
                </button>
              )}

              {activeStation === 'MODELS' && (
                <button
                  type="button"
                  onClick={() => setActiveStation('DRILLS')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Swords className="w-4 h-4" />
                  <span>Test Models in Proving Grounds</span>
                </button>
              )}

              {activeStation === 'CHRONICLE' && (
                <button
                  type="button"
                  onClick={onEnterCampaign}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {hasSavedCampaign
                      ? `Resume Season ${Math.min(12, season)} Story`
                      : 'Begin Campaign Story'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {activeStation === 'STABLES' && onOpenKennel && (
                <button
                  type="button"
                  onClick={onOpenKennel}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sprout className="w-4 h-4" />
                  <span>Open Full Kennel &amp; Breeding Hearth</span>
                </button>
              )}

              {activeStation === 'DISPATCH' && (
                <button
                  type="button"
                  onClick={onEnterCampaign}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {hasSavedCampaign
                      ? `March to Season ${Math.min(12, season)}`
                      : 'March to Season 1'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </aside>
        </section>

        {/* Active Landmark Workspace */}
        {activeStation === 'DRILLS' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Chapters I–III Drill Selector */}
            <aside className="lg:col-span-5 space-y-4">
              {chapters.map((chapNum) => {
                const chapterDrills = TRAINING_DRILLS.filter((d) => d.chapter === chapNum);
                const chapTitle = chapterDrills[0]?.chapterTitle ?? `Chapter ${chapNum}`;
                return (
                  <div
                    key={chapNum}
                    className="bg-white border border-slate-300 rounded-xl p-4 space-y-2.5"
                  >
                    <h2 className="text-xs font-mono font-semibold text-slate-500">
                      {chapTitle}
                    </h2>
                    <div className="space-y-2">
                      {chapterDrills.map((drill) => {
                        const cleared = completedDrillIds.includes(drill.id);
                        const optimal = drillBestGrades[drill.id] === 'OPTIMAL';
                        const active = drill.id === selectedDrill.id;
                        return (
                          <button
                            key={drill.id}
                            type="button"
                            onClick={() => setSelectedDrillId(drill.id)}
                            className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? 'border-[#ea580c] bg-[#fff7ed] ring-1 ring-[#ea580c]'
                                : 'border-slate-200 bg-[#faf6f0] hover:border-slate-400'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {drill.title}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-mono shrink-0 ${
                                  optimal
                                    ? 'text-[#1b4332] font-semibold'
                                    : cleared
                                    ? 'text-[#3b7197] font-semibold'
                                    : 'text-slate-400'
                                }`}
                              >
                                {cleared && <CheckCircle2 className="w-3.5 h-3.5" />}
                                <span>
                                  {optimal ? 'Optimal' : cleared ? 'Cleared' : 'Untrained'}
                                </span>
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              {drill.modelName} · {drill.subtitle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </aside>

            {/* Right: Selected Drill Academy Lesson, Real-Life Guide & Launch */}
            <section className="lg:col-span-7 bg-white border border-slate-300 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pb-4 border-b border-slate-200">
                <div className="sm:col-span-5 relative aspect-[4/3] rounded-lg overflow-hidden border border-slate-300 bg-slate-900">
                  <img
                    src={drillBattlemap.src}
                    alt={drillBattlemap.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono text-white">
                    <span>{drillBattlemap.label}</span>
                    <span>{selectedDrill.mission.totalTurns}T</span>
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
                    <span className="text-[#ea580c] font-semibold">
                      Model: {selectedDrill.modelName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedDrill.mission.startingEp} Starting EP</span>
                    {selectedDrill.requiresForecast && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#3b7197] font-semibold">Includes Forecast</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {selectedDrill.title}
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {selectedDrill.storyHook}
                  </p>
                </div>
              </div>

              {/* Academy Lesson */}
              <div className="rounded-xl border border-slate-300 bg-[#faf6f0] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                  <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#1b4332]">
                    <Lightbulb className="w-4 h-4 text-[#ea580c]" />
                    <span>
                      Academy Concept · {selectedDrill.modelName} ({selectedDrill.subtitle})
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 mb-1">
                      What This Model Means
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {selectedDrill.coreConcept}
                    </p>
                    <p className="text-xs font-mono text-[#9a3412] mt-1.5">
                      Ask yourself: &ldquo;{selectedDrill.keyQuestion}&rdquo;
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                    <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1b4332]">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Real-Life Application</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {selectedDrill.realLifeApplication}
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b91c1c]">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Common Pitfall</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {selectedDrill.commonPitfall}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-mono font-semibold text-slate-500">
                  Base Camp Briefing Dialogue
                </div>
                <DialogueBlock lines={selectedDrill.preDialogue} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-[#f8fafc] border border-slate-200">
                  <div className="text-xs font-semibold text-slate-900 mb-1">
                    Drill Objective
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedDrill.tacticalGoal}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#fff7ed] border border-[#fed7aa]">
                  <div className="text-xs font-semibold text-[#9a3412] mb-1">
                    In Ironbloom (How to Play It)
                  </div>
                  <p className="text-xs text-[#7c2d12] leading-relaxed">
                    {selectedDrill.tacticalClue}
                  </p>
                </div>
              </div>

              {isDrillCleared && (
                <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#1b4332]">
                    <span>Model Mastered · {selectedDrill.modelName}</span>
                    <span>{drillGrade === 'OPTIMAL' ? 'Optimal Execution' : 'Drill Cleared'}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedDrill.howItWorks}
                  </p>
                  <p className="text-xs text-[#1b4332] font-medium leading-relaxed">
                    Campaign Transfer: {selectedDrill.campaignTransferTip}
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {bonusClaimed
                    ? 'Camp readiness reward collected (+1 Recon Shard).'
                    : 'First clear awards +1 Recon Shard for your Campaign.'}
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchDrill(selectedDrill)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>{isDrillCleared ? 'Replay Drill' : 'Launch Training Drill'}</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {activeStation === 'MODELS' && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {TRAINING_DRILLS.map((drill) => {
                const cleared = completedDrillIds.includes(drill.id);
                const optimal = drillBestGrades[drill.id] === 'OPTIMAL';
                return (
                  <article
                    key={drill.id}
                    className="bg-white border border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
                        <div>
                          <div className="text-xs font-mono text-slate-500">
                            {String(drill.order).padStart(2, '0')}. {drill.chapterTitle}
                          </div>
                          <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                            {drill.modelName} · {drill.subtitle}
                          </h2>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-mono shrink-0 ${
                            optimal
                              ? 'text-[#1b4332] font-semibold'
                              : cleared
                              ? 'text-[#3b7197] font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {cleared && <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>{optimal ? 'Optimal' : cleared ? 'Cleared' : 'Untrained'}</span>
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-slate-900">
                          Core Principle
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {drill.coreConcept}
                        </p>
                        <p className="text-xs font-mono text-[#9a3412] pt-0.5">
                          Key Question: &ldquo;{drill.keyQuestion}&rdquo;
                        </p>
                      </div>

                      <div className="p-3.5 rounded-lg bg-[#faf6f0] border border-slate-200 space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1b4332]">
                          <Briefcase className="w-3.5 h-3.5" />
                          <span>Real-Life Application</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {drill.realLifeApplication}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="font-semibold text-[#b91c1c]">Pitfall to Avoid</div>
                          <p className="text-slate-600 leading-relaxed">
                            {drill.commonPitfall}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="font-semibold text-slate-900">
                            On the Ironbloom Board
                          </div>
                          <p className="text-slate-600 leading-relaxed">{drill.howItWorks}</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                      <span className="text-xs font-mono text-slate-500">
                        Scenario: {drill.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => onLaunchDrill(drill)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{cleared ? 'Replay Drill' : 'Train in Drill'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Board &amp; Sanctuary Field Sheets
                </h2>
                <span className="text-xs font-mono text-slate-500">
                  Visual grammar for Terrain, Plinth Resilience &amp; Tactical Strikes
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-lg border border-slate-200 bg-[#faf6f0] overflow-hidden">
                  <img
                    src={TERRAIN_TILES_SHEET}
                    alt="Basin isometric terrain tiles"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[5/2] object-cover"
                  />
                  <div className="px-3 py-1.5 text-xs font-medium text-slate-700 border-t border-slate-200">
                    Terrain &amp; Cover Tiles
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-[#faf6f0] overflow-hidden">
                  <img
                    src={PLINTH_STATES_SHEET}
                    alt="Five sanctuary plinth states from dormant to overcharged and shattered"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[5/2] object-cover"
                  />
                  <div className="px-3 py-1.5 text-xs font-medium text-slate-700 border-t border-slate-200">
                    Sanctuary Plinth States
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-[#faf6f0] overflow-hidden">
                  <img
                    src={VFX_SHEET_IMAGE}
                    alt="Kinetic wind, pulse beam, ember detonation, and ward circle tactical effects"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[5/2] object-cover"
                  />
                  <div className="px-3 py-1.5 text-xs font-medium text-slate-700 border-t border-slate-200">
                    Strike &amp; Hazard VFX
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeStation === 'CHRONICLE' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <aside className="lg:col-span-4 space-y-2.5">
                {CAMPAIGN_STORY_CHAPTERS.map((chap) => {
                  const unlocked = isChapterUnlocked(chap.unlockSeason, chap.requiresEpilogue);
                  const active = chap.id === selectedChapter.id;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      onClick={() => unlocked && setSelectedChapterId(chap.id)}
                      disabled={!unlocked}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                        active
                          ? 'border-[#1b4332] bg-white ring-1 ring-[#1b4332]'
                          : 'border-slate-300 bg-white/80 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 mb-1">
                        <span>{chap.subtitle}</span>
                        {unlocked ? (
                          <BookOpen className="w-3.5 h-3.5 text-[#1b4332]" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </div>
                      <div className="font-display text-base font-bold text-slate-900">
                        {chap.title}
                      </div>
                      {!unlocked && (
                        <div className="text-xs text-slate-500 mt-1">
                          {chap.requiresEpilogue
                            ? 'Unlocks after Season 12 Final Choice'
                            : `Unlocks at Campaign Season ${chap.unlockSeason}`}
                        </div>
                      )}
                    </button>
                  );
                })}
              </aside>

              <section className="lg:col-span-8 bg-white border border-slate-300 rounded-xl p-6 space-y-5">
                <div className="pb-4 border-b border-slate-200">
                  <div className="text-xs font-mono text-[#1b4332] font-semibold">
                    {selectedChapter.subtitle}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                    {selectedChapter.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">
                    {selectedChapter.summary}
                  </p>
                </div>

                <DialogueBlock lines={selectedChapter.lines} />

                <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveStation('DRILLS')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:border-slate-400 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-[#ea580c]" />
                    <span>Visit Proving Grounds</span>
                  </button>
                  <button
                    type="button"
                    onClick={onEnterCampaign}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    <span>
                      {hasSavedCampaign
                        ? `Continue Season ${season} Campaign`
                        : 'Begin 12-Season Campaign'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            </div>

            {/* Basin Clans & Peoples Visual Field Atlas */}
            <section className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Basin Clans &amp; Folk Field Atlas
                </h2>
                <span className="text-xs font-mono text-slate-500">
                  Sunpetal Kin &amp; the Four Rival Houses across the Basin
                </span>
              </div>

              {CLAN_PEOPLE_BANNERS.SUNPETAL_KIN && (
                <div className="rounded-lg border border-slate-200 bg-[#faf6f0] overflow-hidden">
                  <img
                    src={CLAN_PEOPLE_BANNERS.SUNPETAL_KIN}
                    alt="Sunpetal Kin clan roles including scouts, keepers, elders, wardens, smiths, and apprentices"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[5/1] object-cover"
                  />
                  <div className="px-3 py-1.5 text-xs font-semibold text-[#1b4332] border-t border-slate-200">
                    Sunpetal Kin · Defenders of the Great Bloom
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(
                  [
                    {
                      id: 'CINDER_PACK' as const,
                      title: 'Cinder Pack · Alpha Leader & Scorched Hound',
                    },
                    {
                      id: 'PRISM_AERIE' as const,
                      title: 'Prism Aerie · Lens-Maker, Great Eagle & Drone',
                    },
                    {
                      id: 'STONEHIDE_BASTION' as const,
                      title: 'Stonehide Bastion · Elder Mason & Tortoise',
                    },
                    {
                      id: 'HOLLOW_COURT' as const,
                      title: 'Hollow Court · Masked Courtier & Chimera',
                    },
                  ] as const
                ).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-slate-200 bg-[#faf6f0] overflow-hidden"
                  >
                    {CLAN_LEADER_SHEETS[entry.id] && (
                      <img
                        src={CLAN_LEADER_SHEETS[entry.id]}
                        alt={entry.title}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[5/2] object-cover"
                      />
                    )}
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-800 border-t border-slate-200">
                      {entry.title}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeStation === 'STABLES' && (
          <section className="bg-white border border-slate-300 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="text-xs font-mono text-[#1b4332] font-semibold">
                  Construct Stables &amp; Active Squad ({deployedIds.length}/3 Deployed ·{' '}
                  {kennel.length}/9 Berths)
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                  Camp Construct Roster
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Inspect your bonded constructs stationed at Sunpetal Keep, toggle who rides into
                  battle, or enter the full Kennel for Bond upgrades, Adoptions, and Breeding.
                </p>
              </div>
              {onOpenKennel && (
                <button
                  type="button"
                  onClick={onOpenKennel}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sprout className="w-4 h-4" />
                  <span>
                    Open Kennel &amp; Hearth
                    {adoptionCandidatesCount > 0
                      ? ` (${adoptionCandidatesCount} Sprouts)`
                      : ''}
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kennel.map((comp) => {
                const isDeployed = deployedIds.includes(comp.id);
                const preview = resolveCompanionPreview(comp);
                const archetype = UNIT_ARCHETYPE_META[comp.unitClass];
                const clanOriginLabel = comp.recruitedClan
                  ? CLAN_PROFILES[comp.recruitedClan]?.name
                  : comp.origin;

                return (
                  <div
                    key={comp.id}
                    className={`p-4 rounded-xl border bg-[#faf6f0] flex flex-col justify-between gap-3 ${
                      isDeployed ? 'border-[#1b4332] ring-1 ring-[#1b4332]/40' : 'border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-lg bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                        {!unitImgErrs[comp.id] ? (
                          <img
                            src={UNIT_PORTRAITS[comp.unitClass]}
                            alt={comp.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setUnitImgErrs((prev) => ({ ...prev, [comp.id]: true }))
                            }
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <UnitSprite unitClass={comp.unitClass} className="w-10 h-10" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-base font-bold text-slate-900 truncate">
                            {comp.name}
                          </h3>
                          <span className="text-[11px] font-mono font-semibold text-[#1b4332] shrink-0">
                            Bond {comp.bondLevel}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {archetype.classTitle} · {preview.growthLabel}
                        </div>
                        <div className="text-xs font-mono tabular-nums text-slate-800 mt-1">
                          HP {preview.maxHp} · Move {preview.moveRange} · Armor {preview.armor}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 truncate">
                          Skills: {preview.abilities.map((a) => a.name).join(' · ')}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-500 truncate">
                        {comp.cooldownSeasons > 0
                          ? `Resting (${comp.cooldownSeasons}S)`
                          : `${clanOriginLabel} · ${comp.pilotName}`}
                      </span>
                      {onToggleDeploy && (
                        <button
                          type="button"
                          disabled={comp.cooldownSeasons > 0}
                          onClick={() => onToggleDeploy(comp.id)}
                          className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 ${
                            isDeployed
                              ? 'bg-[#1b4332] text-white'
                              : 'bg-white border border-slate-300 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          {isDeployed ? 'Deployed' : 'Deploy'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activeStation === 'DISPATCH' && (
          <section className="bg-white border border-slate-300 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="text-xs font-mono text-[#ea580c] font-semibold">
                  War Gate &amp; Basin Trail · Season {Math.min(12, season)} / 12 (Act {act})
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                  Expedition Readiness &amp; Departure
                </h2>
                <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                  Inspect your camp supplies, training bonuses, and active 3-construct vanguard
                  before riding out across the Basin.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {onOpenTrialMode && (
                  <button
                    type="button"
                    onClick={onOpenTrialMode}
                    className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:border-[#3b7197] rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Open Trial Mode
                  </button>
                )}
                <button
                  type="button"
                  onClick={onEnterCampaign}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {hasSavedCampaign
                      ? `Continue Season ${Math.min(12, season)} Campaign`
                      : 'Launch 12-Season Campaign'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#faf6f0] border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#1b4332]">
                  <Shield className="w-4 h-4" />
                  <span>Active Vanguard ({deployedIds.length}/3)</span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-700">
                  {kennel
                    .filter((c) => deployedIds.includes(c.id))
                    .map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{c.name}</span>
                        <span className="font-mono text-slate-500">
                          {UNIT_ARCHETYPE_META[c.unitClass].shortCode} · Bond {c.bondLevel}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#faf6f0] border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#ea580c]">
                  <Sparkles className="w-4 h-4" />
                  <span>Academy Readiness</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {completedDrillIds.length}/8 tactical model drills completed (+
                  {claimedDrillBonusIds.length} Recon Shards banked for Campaign scouting).
                </p>
                {completedDrillIds.length < 8 && (
                  <button
                    type="button"
                    onClick={() => setActiveStation('DRILLS')}
                    className="text-xs font-semibold text-[#ea580c] hover:underline cursor-pointer"
                  >
                    Return to Proving Grounds for remaining Shards
                  </button>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#faf6f0] border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#3b7197]">
                  <Compass className="w-4 h-4" />
                  <span>Current Treasury &amp; Season</span>
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-800 space-y-1">
                  <div>Sunpetals: {sunpetals}</div>
                  <div>Recon Shards: {shards}</div>
                  <div>
                    Campaign Stage: Season {Math.min(12, season)} · Act {act}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
