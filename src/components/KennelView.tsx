import React, { useState } from 'react';
import { ArrowLeft, HeartHandshake, Swords, Shield, Trash2, Sprout, Sparkles } from 'lucide-react';
import { AdoptionCandidate, CompanionRecord } from '../types/game';
import {
  BOND_PERK_TRACK,
  BOND_UPGRADE_COSTS,
  deriveOffspringVoice,
} from '../data/campaign';
import {
  GROWTH_STAGE_META,
  VOICE_EFFECT_LABELS,
  resolveCompanionPreview,
} from '../data/missions';
import { CLAN_PROFILES } from '../data/clans';
import { ClanEmblem } from './ClanEmblem';
import { UnitSprite } from './UnitSprite';
import {
  BREEDING_LINEAGE_IMAGE,
  TAME_VS_PRIZE_IMAGE,
  UNIT_ARCHETYPE_META,
  UNIT_PORTRAITS,
  WILD_SANCTUARY_LINEUP,
} from '../data/portraits';

interface KennelViewProps {
  season: number;
  kennel: CompanionRecord[];
  deployedIds: string[];
  sunpetals: number;
  adoptionCandidates: AdoptionCandidate[];
  onToggleDeploy: (companionId: string) => void;
  onUpgradeBond: (companionId: string, level: number, choice: 'A' | 'B') => void;
  onSetLoadoutSlot: (
    companionId: string,
    slotIndex: 0 | 1 | 2,
    mode: 'DEFAULT' | 'ALT'
  ) => void;
  onAdoptCandidate: (candidate: AdoptionCandidate) => void;
  onNurtureGrowth: (companionId: string) => void;
  onReleaseCompanion: (companionId: string) => void;
  onBreedCompanions: (parentAId: string, parentBId: string) => void;
  backLabel?: string;
  onBack: () => void;
}

export const KennelView: React.FC<KennelViewProps> = ({
  season,
  kennel,
  deployedIds,
  sunpetals,
  adoptionCandidates,
  onToggleDeploy,
  onUpgradeBond,
  onSetLoadoutSlot,
  onAdoptCandidate,
  onNurtureGrowth,
  onReleaseCompanion,
  onBreedCompanions,
  backLabel = 'Back to Basin Map',
  onBack,
}) => {
  const [selectedId, setSelectedId] = useState<string>(kennel[0]?.id ?? '');
  const [parentAId, setParentAId] = useState<string>(kennel[0]?.id ?? '');
  const [parentBId, setParentBId] = useState<string>(kennel[1]?.id ?? '');
  const [confirmReleaseId, setConfirmReleaseId] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const selected = kennel.find((c) => c.id === selectedId) ?? kennel[0];
  const selectedPreview = selected ? resolveCompanionPreview(selected) : null;
  const selectedGrowthSpec = selectedPreview
    ? GROWTH_STAGE_META[selectedPreview.growthStage]
    : null;
  const parentA = kennel.find((c) => c.id === parentAId) ?? kennel[0];
  const parentB = kennel.find((c) => c.id === parentBId) ?? kennel[1] ?? kennel[0];

  const canBreed =
    Boolean(parentA && parentB) &&
    parentA!.id !== parentB!.id &&
    parentA!.family === parentB!.family &&
    parentA!.cooldownSeasons === 0 &&
    parentB!.cooldownSeasons === 0 &&
    kennel.length < 9 &&
    sunpetals >= 4;

  const nextLevel = selected ? selected.bondLevel + 1 : 99;
  const nextPerkSpec = BOND_PERK_TRACK.find((p) => p.level === nextLevel);
  const nextCost = selected ? BOND_UPGRADE_COSTS[selected.bondLevel] ?? 0 : 0;

  const childVoice =
    parentA && parentB
      ? deriveOffspringVoice(parentA.voice, parentB.voice)
      : 'Standard';

  return (
    <div className="min-h-screen bg-[#f5efe6] text-slate-900 flex flex-col">
      <header className="w-full border-b border-slate-300 bg-[#faf6f0]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#ea580c] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>
          <div className="text-xs font-mono tabular-nums text-slate-700">
            Kennel {kennel.length}/9 · Deployed {deployedIds.length}/3 · Sunpetals {sunpetals}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Kennel Roster */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Kennel &amp; Active Squad
            </h1>
            <span className="text-xs font-mono text-slate-500">
              Select 3 for deployment · Customize skills &amp; Bond perks
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {kennel.map((comp) => {
              const isDeployed = deployedIds.includes(comp.id);
              const isSelected = comp.id === selected?.id;
              const preview = resolveCompanionPreview(comp);
              const hpBonus = preview.maxHp - comp.baseHp;
              const moveBonus = preview.moveRange - comp.baseMove;
              const armorBonus = preview.armor - comp.baseArmor;
              const archetype = UNIT_ARCHETYPE_META[comp.unitClass];
              const clanOriginLabel = comp.recruitedClan
                ? CLAN_PROFILES[comp.recruitedClan]?.name
                : comp.origin;

              return (
                <div
                  key={comp.id}
                  onClick={() => {
                    setSelectedId(comp.id);
                    if (confirmReleaseId && confirmReleaseId !== comp.id) {
                      setConfirmReleaseId(null);
                    }
                  }}
                  className={`p-4 rounded-xl border bg-white transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#ea580c] ring-1 ring-[#ea580c]'
                      : 'border-slate-300 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 rounded-lg bg-[#faf6f0] border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                      {!imgErrors[comp.id] ? (
                        <img
                          src={UNIT_PORTRAITS[comp.unitClass]}
                          alt={comp.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgErrors((prev) => ({ ...prev, [comp.id]: true }))
                          }
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <UnitSprite unitClass={comp.unitClass} className="w-10 h-10" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900 truncate">
                          {comp.name}
                        </h3>
                        <span className="text-xs font-mono tabular-nums text-[#1b4332] font-semibold shrink-0">
                          Stage {preview.growthStage}/3 · Bond {comp.bondLevel}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {archetype.classTitle} · {comp.family} · {preview.growthLabel} · {comp.voice}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-800 mt-1.5">
                        HP {preview.maxHp}
                        {hpBonus > 0 ? (
                          <span className="text-[#1b4332]"> (+{hpBonus})</span>
                        ) : null}{' '}
                        · Move {preview.moveRange}
                        {moveBonus > 0 ? (
                          <span className="text-[#1b4332]"> (+{moveBonus})</span>
                        ) : null}{' '}
                        · Armor {preview.armor}
                        {armorBonus > 0 ? (
                          <span className="text-[#1b4332]"> (+{armorBonus})</span>
                        ) : null}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 truncate">
                        Loadout: {preview.abilities.map((a) => a.name).join(' · ')}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-slate-500 truncate">
                      {comp.cooldownSeasons > 0
                        ? `Hearth Cooldown (${comp.cooldownSeasons} season)`
                        : `${clanOriginLabel} · ${comp.pilotName}`}
                    </span>
                    <button
                      type="button"
                      disabled={comp.cooldownSeasons > 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleDeploy(comp.id);
                      }}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 ${
                        isDeployed
                          ? 'bg-[#1b4332] text-white'
                          : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      {isDeployed ? 'Deployed' : 'Deploy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Construct Adoption Sanctuary */}
          <div className="pt-2 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sprout className="w-4 h-4 text-[#1b4332]" />
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Basin Adoption Sanctuary (Season {season})
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-500">
                Adopt Sprout constructs from allied guilds &amp; wandering strays ({kennel.length}/9 berths)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8 rounded-lg border border-slate-300 bg-white overflow-hidden flex flex-col">
                <img
                  src={WILD_SANCTUARY_LINEUP}
                  alt="Ligne-claire lineup of wild Ridge Boar, River Otter, and Moss-Stone Stag constructs"
                  referrerPolicy="no-referrer"
                  className="w-full flex-1 aspect-[16/9] object-contain bg-[#faf6f0] p-1.5"
                />
                <div className="px-2.5 py-1.5 text-[11px] font-mono text-slate-600 border-t border-slate-200 truncate">
                  Wild Basin Constructs · Ridge Boar, River Otter &amp; Moss-Stone Stag
                </div>
              </div>
              <div className="sm:col-span-4 rounded-lg border border-slate-300 bg-white overflow-hidden flex flex-col">
                <img
                  src={TAME_VS_PRIZE_IMAGE}
                  alt="Wild Tame construct compared with armored Rival Prize capture"
                  referrerPolicy="no-referrer"
                  className="w-full flex-1 aspect-[16/9] sm:aspect-auto object-cover bg-[#faf6f0]"
                />
                <div className="px-2.5 py-1.5 text-[11px] font-mono text-slate-600 border-t border-slate-200 truncate">
                  Wild Tame vs. Rival Prize
                </div>
              </div>
            </div>

            {adoptionCandidates.length === 0 ? (
              <div className="p-4 rounded-xl border border-slate-300 bg-white text-xs text-slate-600">
                All seasonal Sanctuary Sprouts have already joined your Kennel. You can also tame Wild or Rival Prize constructs on Basin battlefields, or pair matching families at the Breeding Hearth.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {adoptionCandidates.map((cand) => {
                  const candArchetype = UNIT_ARCHETYPE_META[cand.unitClass];
                  const clanName = CLAN_PROFILES[cand.clanId]?.name ?? cand.clanId;
                  const canAfford = sunpetals >= cand.costSunpetals;
                  const hasRoom = kennel.length < 9;

                  return (
                    <div
                      key={cand.id}
                      className="p-4 rounded-xl border border-slate-300 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-lg bg-[#faf6f0] border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                          {!imgErrors[cand.id] ? (
                            <img
                              src={UNIT_PORTRAITS[cand.unitClass]}
                              alt={cand.name}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setImgErrors((prev) => ({ ...prev, [cand.id]: true }))
                              }
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <UnitSprite unitClass={cand.unitClass} className="w-10 h-10" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <ClanEmblem clanId={cand.clanId} className="w-4 h-4 shrink-0" />
                            <h3 className="font-display text-base font-bold text-slate-900">
                              {cand.name}
                            </h3>
                            <span className="text-xs font-mono text-[#1b4332] font-semibold">
                              {candArchetype.classTitle}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-600">
                            {clanName} · {cand.family} · {cand.voice} Voice · Stage 1 Sprout (HP {Math.max(5, cand.baseHp - 1)} · Move {cand.baseMove} · Armor {cand.baseArmor})
                          </div>
                          <p className="text-xs text-slate-600 leading-snug">
                            {cand.storyBlurb}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford || !hasRoom}
                        onClick={() => onAdoptCandidate(cand)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {!hasRoom
                          ? 'Kennel Full (9/9)'
                          : `Adopt (${cand.costSunpetals} Sunpetals)`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right: Effective Stats, Skill Loadout, Bond Progression & Breeding Hearth */}
        <aside className="lg:col-span-5 space-y-5">
          {selected && selectedPreview && selectedGrowthSpec && (
            <>
              {/* Bond Progression & Live Effective Stats */}
              <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono text-slate-500">
                      {selected.recruitedClan ? CLAN_PROFILES[selected.recruitedClan].name : selected.origin} · {selected.family} · {UNIT_ARCHETYPE_META[selected.unitClass].classTitle}
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                      {selected.name} · Bond Lv {selected.bondLevel}/5
                    </h2>
                  </div>
                  <Shield className="w-5 h-5 text-[#1b4332] shrink-0 mt-1" />
                </div>

                {/* Computed Battle Stat Summary */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                    <div className="text-[11px] text-slate-500">Battle HP</div>
                    <div className="text-base font-mono font-bold tabular-nums text-slate-900">
                      {selectedPreview.maxHp}
                      <span className="text-[11px] font-normal text-slate-500 ml-1">
                        (Base {selected.baseHp})
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                    <div className="text-[11px] text-slate-500">Move</div>
                    <div className="text-base font-mono font-bold tabular-nums text-slate-900">
                      {selectedPreview.moveRange}
                      <span className="text-[11px] font-normal text-slate-500 ml-1">
                        (Base {selected.baseMove})
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                    <div className="text-[11px] text-slate-500">Armor</div>
                    <div className="text-base font-mono font-bold tabular-nums text-slate-900">
                      {selectedPreview.armor}
                      <span className="text-[11px] font-normal text-slate-500 ml-1">
                        (Base {selected.baseArmor})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Voice Trait & Unlocked Perks */}
                <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 text-xs space-y-1.5">
                  <div className="text-slate-800">
                    <span className="font-semibold text-slate-900">
                      {selected.voice} Voice:
                    </span>{' '}
                    {selectedPreview.voiceEffect}
                  </div>
                  {selectedPreview.unlockedPerkLabels.length > 0 && (
                    <div className="pt-1.5 border-t border-slate-200 space-y-0.5 text-slate-700">
                      <div className="font-semibold text-[#1b4332]">
                        Active Bond Perks
                      </div>
                      {selectedPreview.unlockedPerkLabels.map((perkText) => (
                        <div key={perkText} className="text-[11px] leading-snug">
                          {perkText}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Growth & Awakening Stage */}
                <div className="p-3 rounded-lg bg-[#f0fdf4] border border-[#bbf7d0] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#1b4332]">
                      <Sparkles className="w-3.5 h-3.5" />
                      Growth Stage {selectedPreview.growthStage}/3 · {selectedPreview.growthLabel}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600">
                      Battles {selectedPreview.battlesFought}/{selectedGrowthSpec.battlesNeeded}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700 leading-snug">
                    {selectedGrowthSpec.nextHint}
                  </p>
                  {selectedPreview.growthStage < 3 && (
                    <button
                      type="button"
                      disabled={sunpetals < selectedGrowthSpec.nurtureCost}
                      onClick={() => onNurtureGrowth(selected.id)}
                      className="w-full py-1.5 px-3 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] disabled:opacity-45 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Nurture to Next Stage ({selectedGrowthSpec.nurtureCost} Sunpetals)
                    </button>
                  )}
                </div>

                {/* Next Bond Level Upgrade */}
                {nextPerkSpec ? (
                  <div className="space-y-2.5">
                    <div className="text-xs font-mono text-[#ea580c] font-semibold">
                      Next Upgrade: Level {nextPerkSpec.level} ({nextCost} Sunpetals)
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {(['A', 'B'] as const).map((side) => {
                        const opt =
                          side === 'A' ? nextPerkSpec.optionA : nextPerkSpec.optionB;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={sunpetals < nextCost}
                            onClick={() =>
                              onUpgradeBond(selected.id, nextPerkSpec.level, side)
                            }
                            className="text-left p-3 rounded-lg border border-slate-200 bg-[#faf6f0] hover:border-[#ea580c] disabled:opacity-45 transition-colors cursor-pointer"
                          >
                            <div className="text-sm font-semibold text-slate-900">
                              {opt.label}
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              {opt.effectSummary}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-[#f0fdf4] border border-[#bbf7d0] text-xs text-[#1b4332] font-medium">
                    Maximum Bond Level 5 reached.
                  </div>
                )}

                {/* Safe Release Construct Controls */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    {kennel.length <= 3
                      ? 'Minimum 3 constructs required in Kennel'
                      : 'Free a berth for new captures or Breeding Hearth'}
                  </span>
                  {confirmReleaseId === selected.id ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onReleaseCompanion(selected.id);
                          setConfirmReleaseId(null);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-white bg-[#b91c1c] hover:bg-[#991b1b] rounded-md whitespace-nowrap cursor-pointer"
                      >
                        Confirm Release
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReleaseId(null)}
                        className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={kennel.length <= 3}
                      onClick={() => setConfirmReleaseId(selected.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-[#fef2f2] hover:text-[#b91c1c] disabled:opacity-40 disabled:cursor-not-allowed rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Release</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Combat Skill Loadout Swapper */}
              <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-3.5">
                <div className="flex items-center gap-2">
                  <Swords className="w-4 h-4 text-[#ea580c]" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Combat Skill Loadout
                    </h3>
                    <div className="text-xs text-slate-500">
                      Swap each slot before battle · Bond &amp; Voice bonuses update live
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {([0, 1, 2] as const).map((slotIdx) => {
                    const defAb = selectedPreview.defaultAbilities[slotIdx];
                    const altAb = selectedPreview.altAbilities[slotIdx];
                    const activeMode: 'DEFAULT' | 'ALT' =
                      selected.slotChoices?.[slotIdx] === 'ALT' ? 'ALT' : 'DEFAULT';
                    const activeAb = activeMode === 'ALT' ? altAb : defAb;

                    return (
                      <div
                        key={slotIdx}
                        className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono uppercase tracking-wide text-slate-500">
                            Slot {slotIdx + 1}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onSetLoadoutSlot(selected.id, slotIdx, 'DEFAULT')
                              }
                              className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                                activeMode === 'DEFAULT'
                                  ? 'bg-[#1b4332] text-white'
                                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {defAb.name}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onSetLoadoutSlot(selected.id, slotIdx, 'ALT')
                              }
                              className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                                activeMode === 'ALT'
                                  ? 'bg-[#ea580c] text-white'
                                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {altAb.name}
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-700">
                          <span>EP {activeAb.epCost}</span>
                          <span>
                            Rng {activeAb.minRange}–{activeAb.maxRange}
                          </span>
                          {activeAb.damage > 0 && (
                            <span>Dmg {activeAb.damage}</span>
                          )}
                          {activeAb.pushDistance > 0 && (
                            <span>Push {activeAb.pushDistance}</span>
                          )}
                          {activeAb.pullDistance ? (
                            <span>Pull {activeAb.pullDistance}</span>
                          ) : null}
                          {activeAb.healAmount ? (
                            <span>Heal {activeAb.healAmount}</span>
                          ) : null}
                          {activeAb.ignoreArmor && <span>Armor-Pierce</span>}
                        </div>
                        <p className="text-xs text-slate-600 leading-snug">
                          {activeAb.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Deterministic Breeding Hearth */}
          <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-[#ea580c]" />
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Breeding Hearth
                </h2>
                <div className="text-xs text-slate-500">
                  Deterministic inheritance · Cost 4 Sunpetals · Parents rest 1 season
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#faf6f0] overflow-hidden">
              <img
                src={BREEDING_LINEAGE_IMAGE}
                alt="Deterministic breeding lineage showing Parent A Body and Parent B Gait combining into an offspring construct"
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/9] object-contain bg-[#f6efe2] p-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  Parent A (Body HP)
                </label>
                <select
                  value={parentA?.id ?? ''}
                  onChange={(e) => setParentAId(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#faf6f0] border border-slate-300 rounded-lg"
                >
                  {kennel.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.family})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  Parent B (Gait Move)
                </label>
                <select
                  value={parentB?.id ?? ''}
                  onChange={(e) => setParentBId(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#faf6f0] border border-slate-300 rounded-lg"
                >
                  {kennel.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.family})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {parentA && parentB && (
              <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 text-xs space-y-1">
                <div className="font-semibold text-slate-900">
                  Deterministic Offspring Preview
                </div>
                {parentA.id === parentB.id || parentA.family !== parentB.family ? (
                  <p className="text-[#b91c1c]">
                    Select two distinct constructs of the same family ({parentA.family}) to pair.
                  </p>
                ) : (
                  <div className="font-mono tabular-nums text-slate-700 space-y-0.5">
                    <div>
                      Body (Parent A): {parentA.baseHp} HP · Gait (Parent B):{' '}
                      {parentB.baseMove} Move · Armor:{' '}
                      {Math.max(parentA.baseArmor, parentB.baseArmor)}
                    </div>
                    <div>
                      Voice ({childVoice}): {VOICE_EFFECT_LABELS[childVoice]}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={!canBreed}
              onClick={() => {
                if (parentA && parentB) {
                  onBreedCompanions(parentA.id, parentB.id);
                }
              }}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Pair at Hearth (4 Sunpetals)
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
};
