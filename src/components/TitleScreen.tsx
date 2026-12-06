import { EnvironmentDrill } from './EnvironmentDrill';
import React, { useState } from 'react';
import { Shield, Swords, Compass, ArrowRight, RotateCcw } from 'lucide-react';
import { Difficulty, MissionConfig } from '../types/game';
import { MISSIONS } from '../data/missions';
import {
  BATTLE_BACKDROPS_TRIO,
  HERO_CITADEL_IMAGE,
  PILOT_PORTRAITS,
  PilotId,
  TERRAIN_TILES_SHEET,
  UNIT_PORTRAITS,
  UNIT_TURNAROUND_SHEETS,
  getBattlemapForMission,
} from '../data/portraits';
import { formatSavedTimestamp } from '../utils/storage';
import { UnitSprite } from './UnitSprite';

interface TitleScreenProps {
  selectedMissionId: string;
  onSelectMission: (id: string) => void;
  difficulty: Difficulty;
  onSelectDifficulty: (diff: Difficulty) => void;
  completedMissionIds: string[];
  hasSavedCampaign: boolean;
  savedSeason?: number;
  savedAt?: number | null;
  drillsCompletedCount?: number;
  onStartCampaign: () => void;
  onStartFreshCampaign?: () => void;
  onOpenBaseCamp: () => void;
  onOpenTrialMode: () => void;
  onStartSkirmish: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedMissionId,
  onSelectMission,
  difficulty,
  onSelectDifficulty,
  completedMissionIds,
  hasSavedCampaign,
  savedSeason = 1,
  savedAt = null,
  drillsCompletedCount = 0,
  onStartCampaign,
  onStartFreshCampaign,
  onOpenBaseCamp,
  onOpenTrialMode,
  onStartSkirmish,
}) => {
  const [drillOpen, setDrillOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [img1Error, setImg1Error] = useState(false);
  const [img2Error, setImg2Error] = useState(false);
  const [squadImgErrors, setSquadImgErrors] = useState<Record<string, boolean>>({});
  const [confirmFresh, setConfirmFresh] = useState(false);

  const selectedMission: MissionConfig =
    MISSIONS.find((m) => m.id === selectedMissionId) ?? MISSIONS[0];
  const savedTimeLabel = formatSavedTimestamp(savedAt);

  if (drillOpen) return <EnvironmentDrill onBack={() => setDrillOpen(false)} />;

  return (
    <div className="min-h-screen bg-[#f5efe6] text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="w-full border-b border-slate-300 bg-[#faf6f0]/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Ironbloom
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#sectors"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Sectors
            </a>
            <a
              href="#constructs"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Constructs
            </a>
            <a
              href="#tactics"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Tactics
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenBaseCamp}
              className="hidden sm:inline-flex px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-[#ea580c] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Base Camp ({drillsCompletedCount}/8)
            </button>
            <button
              type="button"
              onClick={onStartCampaign}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b4332]"
            >
              {hasSavedCampaign ? `Resume (S${Math.min(12, savedSeason)})` : 'Start Campaign'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="max-w-7xl mx-auto px-6 pt-10 pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Premise & Mode Entry */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-sm font-semibold text-[#1b4332] mb-3">
                  Turn-Based Construct Tactics · Blood &amp; Stone Edition
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08] text-balance mb-5">
                  Defend the Great Bloom across twelve seasons.
                </h1>
                <p className="text-base text-slate-700 leading-relaxed max-w-xl mb-7">
                  Lead Kael&apos;s Ailurus Strider, Sora&apos;s Lynx Warden, and Tarin&apos;s
                  Kestrel Scout across Sunpetal Reach, Shattered Causeway, and Heart of the Grove.
                  Train on eight tactical models at Base Camp, then outthink rival clans.
                </p>

                {/* Primary Mode Launches */}
                <div className="border-t border-slate-300 pt-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onStartCampaign}
                      className="inline-flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {hasSavedCampaign
                          ? `Resume Campaign · Season ${Math.min(12, savedSeason)}`
                          : 'Play 12-Season Campaign'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={onOpenBaseCamp}
                      className="px-4 py-3 text-sm font-semibold text-slate-900 bg-white border border-slate-300 hover:border-[#ea580c] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Base Camp &amp; Drills ({drillsCompletedCount}/8)
                    </button>

                    <button
                      type="button"
                      onClick={onOpenTrialMode}
                      className="px-4 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#3b7197] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Trial Mode
                    </button>

                    <button
                      type="button"
                      onClick={() => setDrillOpen(true)}
                      className="px-4 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-[#1b4332] rounded-lg transition-colors"
                    >
                      Environmental Combat Drill
                    </button>
                  </div>

                  {hasSavedCampaign && onStartFreshCampaign && (
                    <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-[#faf6f0] border border-slate-300 text-xs">
                      <span className="font-mono text-slate-600">
                        Campaign Progress Auto-Saved · Season {Math.min(12, savedSeason)}/12
                        {savedTimeLabel ? ` (${savedTimeLabel})` : ''}
                      </span>
                      {!confirmFresh ? (
                        <button
                          type="button"
                          onClick={() => setConfirmFresh(true)}
                          className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-[#b91c1c] cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>New Campaign</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmFresh(false);
                              onStartFreshCampaign();
                            }}
                            className="font-semibold text-[#b91c1c] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            Confirm Fresh Season 1
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmFresh(false)}
                            className="text-slate-500 hover:text-slate-800 cursor-pointer whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Quick Skirmish Controls */}
                  <div className="bg-white border border-slate-300 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-mono text-slate-500 block">
                          Standalone Skirmish Sector
                        </span>
                        <div className="text-sm font-semibold text-slate-900">
                          {selectedMission.sectorCode} · {selectedMission.title}
                        </div>
                      </div>

                      <div
                        className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg"
                        role="group"
                        aria-label="Difficulty"
                      >
                        {(['Standard', 'Veteran'] as Difficulty[]).map((diff) => (
                          <button
                            key={diff}
                            type="button"
                            onClick={() => onSelectDifficulty(diff)}
                            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              difficulty === diff
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {diff}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {selectedMission.totalTurns} Turns · 3 Constructs · {selectedMission.startingEp} EP
                      </span>
                      <button
                        type="button"
                        onClick={onStartSkirmish}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Launch Skirmish
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Ironbloom Citadel Hero & Construct Turnarounds */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="bg-white border border-slate-300 rounded-xl overflow-hidden flex flex-col">
                <div className="relative aspect-[16/9] w-full bg-[#faf6f0] overflow-hidden">
                  {!heroImgError ? (
                    <img
                      src={HERO_CITADEL_IMAGE}
                      alt="Ironbloom coastal citadel overlooking the sea with construct walkers crossing the causeway bridge"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-xs font-mono text-slate-500">
                      Ironbloom Coastal Citadel
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs text-white">
                    <span className="font-display font-bold text-sm">
                      Ironbloom Citadel · Sunpetal Reach
                    </span>
                    <span className="font-mono text-[11px] text-amber-200">
                      12 Sanctuaries · 8 Clans
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 flex-1">
                <div className="bg-white border border-slate-300 rounded-xl overflow-hidden flex flex-col">
                  <div className="relative aspect-[4/3] bg-[#faf6f0] flex items-center justify-center overflow-hidden p-1">
                    {!img1Error ? (
                      <img
                        src={UNIT_TURNAROUND_SHEETS.AILURUS ?? UNIT_PORTRAITS.AILURUS}
                        alt="Kael and the armored Ailurus Strider construct sheet"
                        referrerPolicy="no-referrer"
                        onError={() => setImg1Error(true)}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="p-4 flex flex-col items-center justify-center text-center bg-slate-50 w-full h-full">
                        <UnitSprite unitClass="AILURUS" className="w-16 h-16 mb-2" />
                        <span className="text-xs font-semibold text-slate-800">
                          Ailurus Strider
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="px-3.5 py-2.5 border-t border-slate-200 bg-white">
                    <div className="text-sm font-semibold text-slate-900">
                      Kael &amp; Ailurus Strider
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Outrider Vanguard · Shard Volley
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-300 rounded-xl overflow-hidden flex flex-col">
                  <div className="relative aspect-[4/3] bg-[#faf6f0] flex items-center justify-center overflow-hidden p-1">
                    {!img2Error ? (
                      <img
                        src={UNIT_TURNAROUND_SHEETS.LYNX ?? UNIT_PORTRAITS.LYNX}
                        alt="Sora and the mossy Lynx Warden construct sheet"
                        referrerPolicy="no-referrer"
                        onError={() => setImg2Error(true)}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="p-4 flex flex-col items-center justify-center text-center bg-slate-50 w-full h-full">
                        <UnitSprite unitClass="LYNX" className="w-16 h-16 mb-2" />
                        <span className="text-xs font-semibold text-slate-800">
                          Lynx Warden
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="px-3.5 py-2.5 border-t border-slate-200 bg-white">
                    <div className="text-sm font-semibold text-slate-900">
                      Sora &amp; Lynx Warden
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Sanctuary Guardian · Sunpetal Mend
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sector Selection Row */}
        <section id="sectors" className="border-t border-slate-300 bg-[#faf6f0]">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Quick Skirmish Sectors
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {completedMissionIds.length} / {MISSIONS.length} Cleared
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {MISSIONS.map((mission) => {
                const isSelected = mission.id === selectedMissionId;
                const isCleared = completedMissionIds.includes(mission.id);
                const battlemap = getBattlemapForMission(
                  mission.terrainTemplateId,
                  mission.operationType,
                  mission.id
                );
                const modeLabel =
                  mission.operationType === 'ASSAULT'
                    ? 'Assault'
                    : mission.operationType === 'CAPTURE_FLAG'
                    ? 'Capture Flag'
                    : mission.operationType === 'ESCORT_CONVOY'
                    ? 'Escort Convoy'
                    : mission.operationType === 'ZONE_CONTROL'
                    ? 'Zone Control'
                    : mission.operationType === 'BATTLE_ROYALE'
                    ? 'Battle Royale'
                    : 'Defense';
                return (
                  <button
                    key={mission.id}
                    type="button"
                    onClick={() => onSelectMission(mission.id)}
                    className={`text-left overflow-hidden rounded-xl border transition-colors cursor-pointer flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b7197] ${
                      isSelected
                        ? 'border-[#ea580c] bg-white ring-1 ring-[#ea580c]'
                        : 'border-slate-300 bg-white/80 hover:border-slate-400'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full bg-slate-900 overflow-hidden border-b border-slate-200">
                      <img
                        src={battlemap.src}
                        alt={battlemap.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-white">
                        <span>{battlemap.label}</span>
                        <span>{isCleared ? 'Cleared' : `${mission.totalTurns}T`}</span>
                      </div>
                    </div>
                    <div className="p-4 flex-1">
                      <div className="text-xs font-mono text-slate-500 mb-1 flex items-center justify-between gap-2">
                        <span>
                          {mission.sectorCode} · {modeLabel}
                        </span>
                        {mission.objectiveShift && (
                          <span className="text-[#b45309] font-semibold">Shift T{mission.objectiveShift.triggerTurn}</span>
                        )}
                      </div>
                      <div className="font-display text-base font-bold text-slate-900 mb-1">
                        {mission.title}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {mission.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tactical Rules & Construct Roster */}
        <section id="tactics" className="border-t border-slate-300 bg-[#f5efe6]">
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-6">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Core Tactical Rules
              </h2>

              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-300 flex items-center justify-center shrink-0 text-[#ea580c]">
                    <Swords className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      01. Displace &amp; Collide
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed mt-1">
                      Collision, slam, and Chasm damage bypass Armor and Grove cover. A 2-tile push
                      blocked after tile 1 moves 1 tile and triggers impact damage.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-300 flex items-center justify-center shrink-0 text-[#3b7197]">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      02. Recon &amp; Prebase Defense
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed mt-1">
                      Spend Shards to reveal enemy unit types, approach weights, wave timing, and
                      counter-habits. Fortify Plinths and raise Monoliths before Battle begins.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-300 flex items-center justify-center shrink-0 text-[#1b4332]">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      03. Kennel, Taming &amp; Hearth
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed mt-1">
                      Tame wild or weakened Prize constructs (1 EP, adjacent), choose Bond sidegrade
                      perks, and breed deterministic offspring at the Hearth.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-lg border border-slate-300 bg-white overflow-hidden">
                  <img
                    src={TERRAIN_TILES_SHEET}
                    alt="Isometric Basin terrain tiles including forest, water, chasm, and sanctum stone"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/7] object-cover bg-[#faf6f0]"
                  />
                  <div className="px-2.5 py-1.5 text-[11px] font-mono text-slate-600 border-t border-slate-200">
                    Basin Terrain Tiles
                  </div>
                </div>
                <div className="rounded-lg border border-slate-300 bg-white overflow-hidden">
                  <img
                    src={BATTLE_BACKDROPS_TRIO}
                    alt="Sunpetal Terraces, Cinder Ridge, and Heartgrove Ruins battle biomes"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/7] object-cover bg-[#faf6f0]"
                  />
                  <div className="px-2.5 py-1.5 text-[11px] font-mono text-slate-600 border-t border-slate-200">
                    Three Act Battle Biomes
                  </div>
                </div>
              </div>
            </div>

            <div id="constructs" className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
                Squad Constructs
              </h2>
              <div className="divide-y divide-slate-200 border border-slate-300 rounded-xl bg-white">
                {[
                  {
                    unitClass: 'AILURUS' as const,
                    pilotId: 'KAEL' as PilotId,
                    name: 'Ailurus Strider',
                    pilot: 'Kael · Outrider Vanguard',
                    stats: '8 HP · 1 Armor · 4 Move',
                    desc: 'Agile striker specializing in Kinetic Ram knockbacks and mid-range Shard Volleys.',
                  },
                  {
                    unitClass: 'LYNX' as const,
                    pilotId: 'SORA' as PilotId,
                    name: 'Lynx Warden',
                    pilot: 'Sora · Blossom Keeper',
                    stats: '10 HP · 1 Armor · 3 Move',
                    desc: 'Armored sanctuary guardian that pushes foes 2 tiles with Aegis Bash and shields Plinths.',
                  },
                  {
                    unitClass: 'KESTREL' as const,
                    pilotId: 'TARIN' as PilotId,
                    name: 'Kestrel Scout',
                    pilot: 'Tarin · Recon Spotter',
                    stats: '6 HP · 0 Armor · 4 Move',
                    desc: 'Long-range recon unit firing armor-ignoring Prism Bolts that refresh +1 Mark.',
                  },
                ].map((item) => (
                  <div key={item.unitClass} className="p-5 flex items-start gap-4">
                    <div className="relative w-28 h-20 shrink-0">
                      <div className="w-28 h-20 rounded-lg bg-[#faf6f0] border border-slate-300 overflow-hidden flex items-center justify-center p-1">
                        {!squadImgErrors[item.unitClass] ? (
                          <img
                            src={UNIT_TURNAROUND_SHEETS[item.unitClass] ?? UNIT_PORTRAITS[item.unitClass]}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setSquadImgErrors((prev) => ({ ...prev, [item.unitClass]: true }))
                            }
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <UnitSprite unitClass={item.unitClass} className="w-12 h-12" />
                        )}
                      </div>
                      {/* Human partner pose, pinned to the construct portrait */}
                      <img
                        src={PILOT_PORTRAITS[item.pilotId]}
                        alt={`${item.pilot.split(' · ')[0]} pilot`}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="absolute -bottom-1 -right-4 h-16 w-auto object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] pointer-events-none"
                      />
                    </div>
                    <div className="flex-1 min-w-0 pl-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-base font-semibold text-slate-900">
                          {item.name}
                        </h3>
                        <span className="text-xs font-mono tabular-nums text-slate-500">
                          {item.stats}
                        </span>
                      </div>
                      <div className="text-xs text-[#3b7197] font-medium mt-0.5">
                        {item.pilot}
                      </div>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
