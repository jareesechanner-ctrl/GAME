import React, { useState } from 'react';
import { ArrowLeft, HeartHandshake, Swords, Shield, Trash2 } from 'lucide-react';
import { CompanionRecord } from '../types/game';
import {
  BOND_PERK_TRACK,
  BOND_UPGRADE_COSTS,
  deriveOffspringVoice,
} from '../data/campaign';
import {
  VOICE_EFFECT_LABELS,
  resolveCompanionPreview,
} from '../data/missions';
import { UnitSprite } from './UnitSprite';
import { UNIT_PORTRAITS } from '../data/portraits';

interface KennelViewProps {
  kennel: CompanionRecord[];
  deployedIds: string[];
  sunpetals: number;
  onToggleDeploy: (companionId: string) => void;
  onUpgradeBond: (companionId: string, level: number, choice: 'A' | 'B') => void;
  onSetLoadoutSlot: (
    companionId: string,
    slotIndex: 0 | 1 | 2,
    mode: 'DEFAULT' | 'ALT'
  ) => void;
  onReleaseCompanion: (companionId: string) => void;
  onBreedCompanions: (parentAId: string, parentBId: string) => void;
  onBack: () => void;
}

export const KennelView: React.FC<KennelViewProps> = ({
  kennel,
  deployedIds,
  sunpetals,
  onToggleDeploy,
  onUpgradeBond,
  onSetLoadoutSlot,
  onReleaseCompanion,
  onBreedCompanions,
  onBack,
}) => {
  const [selectedId, setSelectedId] = useState<string>(kennel[0]?.id ?? '');
  const [parentAId, setParentAId] = useState<string>(kennel[0]?.id ?? '');
  const [parentBId, setParentBId] = useState<string>(kennel[1]?.id ?? '');
  const [confirmReleaseId, setConfirmReleaseId] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const selected = kennel.find((c) => c.id === selectedId) ?? kennel[0];
  const selectedPreview = selected ? resolveCompanionPreview(selected) : null;
  const parentA = kennel.find((c) => c.id === parentAId) ?? kennel[0];
  const parentB = kennel.find((c) => c.id === parentBId) ?? kennel[1] ?? kennel[0];

  const canBreed =
    Boolean(parentA && parentB) &&
    parentA!.id !== parentB!.id &&
    parentA!.family === parentB!.family &&
    parentA!.cooldownSeasons === 0 &&
    parentB!.cooldownSeasons === 0 &&
    kennel.length < 6 &&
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
            <span>Back to Basin Map</span>
          </button>
          <div className="text-xs font-mono tabular-nums text-slate-700">
            Kennel {kennel.length}/6 · Deployed {deployedIds.length}/3 · Sunpetals {sunpetals}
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
                          Bond Lv {comp.bondLevel}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {comp.pilotName} · {comp.family} · {comp.voice} Voice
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
                        : comp.origin}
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
        </section>

        {/* Right: Effective Stats, Skill Loadout, Bond Progression & Breeding Hearth */}
        <aside className="lg:col-span-5 space-y-5">
          {selected && selectedPreview && (
            <>
              {/* Bond Progression & Live Effective Stats */}
              <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono text-slate-500">
                      {selected.origin} · {selected.family}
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
