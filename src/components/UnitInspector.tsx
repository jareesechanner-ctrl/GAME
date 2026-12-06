import React, { useState } from 'react';
import { CircleCheck, Crosshair, Flame, Info, Magnet, Shield, Sprout, Sword, Swords, Target, Zap } from 'lucide-react';
import { AbilitySpec, CombatEvent, GridCoord, SectorMutatorId, Tile, Unit } from '../types/game';
import { canTameTarget, getUnitAt } from '../utils/tactics';
import {
  ConvoyClassIcon,
  ConvoySprite,
  TerrainIcon,
  UnitClassIcon,
  UnitSprite,
} from './UnitSprite';
import { UNIT_ARCHETYPE_META, getUnitPortrait } from '../data/portraits';
import { ClanEmblem } from './ClanEmblem';
import { CLAN_PROFILES } from '../data/clans';
import { getEffectiveAbilityRange } from '../data/mutators';

interface UnitInspectorProps {
  tiles: Tile[][];
  units: Unit[];
  selectedUnitId: string | null;
  hoveredCoord: GridCoord | null;
  activeAbility: AbilitySpec | null;
  ep: number;
  mutatorId?: SectorMutatorId;
  combatLog: CombatEvent[];
  onSelectAbility: (ability: AbilitySpec | null) => void;
  onWaitUnit: (unitId: string) => void;
  onTameUnit?: (tamerId: string, targetId: string) => void;
}

const BATTLE_LOG_TONES = {
  neutral: { icon: Info, label: 'Info', className: 'text-slate-500' },
  player: { icon: Sword, label: 'Player action', className: 'text-slate-800' },
  enemy: { icon: Swords, label: 'Enemy action', className: 'text-[#b91c1c]' },
  objective: { icon: Target, label: 'Objective', className: 'text-[#c2410c] font-medium' },
  success: { icon: CircleCheck, label: 'Success', className: 'text-[#166534] font-medium' },
} satisfies Record<CombatEvent['tone'], {
  icon: typeof Info;
  label: string;
  className: string;
}>;

const TERRAIN_INFO: Record<string, { name: string; effect: string }> = {
  PLAIN: { name: 'Stone Plinth', effect: 'Standard footing with no terrain modifier.' },
  BLOSSOM: {
    name: 'Sunpetal Grove',
    effect: 'Grants +1 Armor cover and heals +1 HP to friendly constructs at turn start.',
  },
  THICKET: {
    name: 'Briar Thicket',
    effect: 'Dense tangled brush. Entering a Thicket costs 2 Move instead of 1, slowing advances.',
  },
  HIGH_GROUND: {
    name: 'High Ground',
    effect: 'Elevated sandstone ridge. Grants +1 Attack Range to abilities (min range unchanged).',
  },
  MONOLITH: {
    name: 'Ancient Monolith',
    effect: 'Impassable obstacle. Slamming a unit into it deals +2 collision damage.',
  },
  CONDUIT: {
    name: 'Resonance Conduit',
    effect: 'Generates +1 Resonance Energy (EP) at turn start when occupied by your squad.',
  },
  SHRINE: {
    name: 'Sanctuary Plinth',
    effect: 'Objective structure. Keep at least one Plinth standing until all waves clear.',
  },
  BEACON: {
    name: 'Enemy Relay Beacon',
    effect: 'Outpost strike target. Shatter all Relay Beacons to win an Offensive Strike.',
  },
  VOLATILE_POD: {
    name: 'Volatile Sunpetal Pod',
    effect: 'Detonates on hit or collision in a + blast: 2 armor-piercing dmg + 1-tile outward push!',
  },
  CHASM: {
    name: 'Abyssal Chasm',
    effect: 'Impassable void. Any unit knocked into a Chasm is destroyed instantly.',
  },
  FLAG_PEDESTAL: {
    name: 'Vault Core Pedestal',
    effect: 'Holds stolen Sunpetal Cores. Step here to pick up the Core, then return to an Extract Pad.',
  },
  EXTRACT_ZONE: {
    name: 'Squad Extraction Pad',
    effect: 'Objective extraction zone. Escorting the Supply Convoy or carrying the Vault Core onto this pad wins immediately.',
  },
  ZONE_A: {
    name: 'Control Zone A',
    effect: 'Sector Relay A. Ending movement or landing here claims Zone A for your faction.',
  },
  ZONE_B: {
    name: 'Control Zone B',
    effect: 'Sector Relay B. Ending movement or landing here claims Zone B for your faction.',
  },
  ZONE_C: {
    name: 'Control Zone C',
    effect: 'Sector Relay C. Ending movement or landing here claims Zone C for your faction.',
  },
};

function renderAbilityIcon(ability: AbilitySpec) {
  if (ability.placeTrap === 'EMBER_MINE') {
    return <Flame className="w-4 h-4 text-[#dc2626] shrink-0" />;
  }
  if (ability.placeTrap === 'ROOT_SNARE') {
    return <Sprout className="w-4 h-4 text-[#1b4332] shrink-0" />;
  }
  if (ability.pullDistance && ability.pullDistance > 0) {
    return <Magnet className="w-4 h-4 text-[#ea580c] shrink-0" />;
  }
  if (ability.healAmount || ability.shieldShrine) {
    return <Shield className="w-4 h-4 text-[#059669] shrink-0" />;
  }
  if (ability.maxRange >= 3) {
    return <Crosshair className="w-4 h-4 text-[#0284c7] shrink-0" />;
  }
  if (ability.epCost > 0) {
    return <Zap className="w-4 h-4 text-[#ea580c] shrink-0" />;
  }
  return <Swords className="w-4 h-4 text-[#3b7197] shrink-0" />;
}

export const UnitInspector: React.FC<UnitInspectorProps> = ({
  tiles,
  units,
  selectedUnitId,
  hoveredCoord,
  activeAbility,
  ep,
  mutatorId,
  combatLog,
  onSelectAbility,
  onWaitUnit,
  onTameUnit,
}) => {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [showVectorMode, setShowVectorMode] = useState<boolean>(false);

  const selectedUnit = units.find((u) => u.id === selectedUnitId) ?? null;
  const hoveredUnit = hoveredCoord
    ? getUnitAt(units, hoveredCoord.x, hoveredCoord.y) ?? null
    : null;
  const inspectedUnit = hoveredUnit ?? selectedUnit;

  const inspectedTile = hoveredCoord
    ? tiles[hoveredCoord.y]?.[hoveredCoord.x]
    : selectedUnit
    ? tiles[selectedUnit.y]?.[selectedUnit.x]
    : null;

  const unitMeta = inspectedUnit ? UNIT_ARCHETYPE_META[inspectedUnit.unitClass] : null;
  const unitTile = inspectedUnit ? tiles[inspectedUnit.y]?.[inspectedUnit.x] : null;
  const groveBonus = unitTile?.terrain === 'BLOSSOM' ? 1 : 0;
  const onHighGround = unitTile?.terrain === 'HIGH_GROUND';
  const onThicket = unitTile?.terrain === 'THICKET';
  const totalArmor = inspectedUnit ? inspectedUnit.armor + groveBonus : 0;

  return (
    <aside className="flex flex-col gap-4">
      {/* Unit & Ability Panel */}
      <div className="bg-white border border-slate-300 rounded-xl p-5">
        {inspectedUnit && unitMeta ? (
          <div>
            {/* Immersive Portrait & Construct Crest Header */}
            <div className="pb-4 border-b border-slate-200 space-y-3">
              <div
                className={`relative w-full h-40 rounded-xl border-2 overflow-hidden flex items-center justify-center ${
                  unitMeta.frameBgClass
                } ${
                  inspectedUnit.faction === 'PLAYER'
                    ? 'border-[#3b7197]'
                    : inspectedUnit.isWild || inspectedUnit.isPrize
                    ? 'border-[#b45309]'
                    : 'border-[#b91c1c]'
                }`}
              >
                {inspectedUnit.isConvoy ? (
                  <div className="flex flex-col items-center justify-center gap-1 p-3">
                    <ConvoySprite className="w-24 h-24" />
                    <span className="text-[11px] font-mono font-semibold text-[#b45309]">
                      Armored Caravan · Escort to East Extract
                    </span>
                  </div>
                ) : !showVectorMode &&
                !imgErrors[`${inspectedUnit.unitClass}-${inspectedUnit.isPrize ? 'P' : 'N'}-${inspectedUnit.clanId ?? 'S'}`] ? (
                  <img
                    src={getUnitPortrait(inspectedUnit)}
                    alt={`${inspectedUnit.name} — ${unitMeta.classTitle}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrors((prev) => ({
                        ...prev,
                        [`${inspectedUnit.unitClass}-${inspectedUnit.isPrize ? 'P' : 'N'}-${inspectedUnit.clanId ?? 'S'}`]:
                          true,
                      }))
                    }
                    className="w-full h-full object-contain p-1.5"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1.5 p-3">
                    <UnitSprite unitClass={inspectedUnit.unitClass} className="w-24 h-24" />
                    <span className="text-[11px] font-mono text-slate-500">
                      {unitMeta.classTitle}
                    </span>
                  </div>
                )}

                {/* Top-Left Stylized Class Crest */}
                <div
                  className="absolute top-2 left-2 w-8 h-8 rounded-lg bg-[#faf6f0]/95 border border-slate-300 flex items-center justify-center shadow-xs"
                  title={
                    inspectedUnit.isConvoy
                      ? 'Supply Convoy · Escort Objective'
                      : `${unitMeta.classTitle} · ${unitMeta.roleTag}`
                  }
                >
                  {inspectedUnit.isConvoy ? (
                    <ConvoyClassIcon className="w-5 h-5" />
                  ) : (
                    <UnitClassIcon unitClass={inspectedUnit.unitClass} className="w-5 h-5" />
                  )}
                </div>

                {/* Top-Right Clan Emblem or Portrait/Icon Switch */}
                <div className="absolute top-2 right-2 flex items-center gap-1.5">
                  {inspectedUnit.clanId && (
                    <div
                      className="w-8 h-8 rounded-lg bg-[#faf6f0]/95 border border-slate-300 flex items-center justify-center shadow-xs"
                      title={CLAN_PROFILES[inspectedUnit.clanId].name}
                    >
                      <ClanEmblem clanId={inspectedUnit.clanId} className="w-5 h-5" />
                    </div>
                  )}
                  {!inspectedUnit.isConvoy && (
                    <button
                      type="button"
                      onClick={() => setShowVectorMode((v) => !v)}
                      className="px-2 py-1 text-[11px] font-semibold text-slate-700 bg-[#faf6f0]/95 hover:bg-white border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                    >
                      {showVectorMode ? 'Art' : 'Icon'}
                    </button>
                  )}
                </div>

                {/* Bottom-Right Coordinate */}
                <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-mono tabular-nums">
                  {String.fromCharCode(65 + inspectedUnit.x)}
                  {inspectedUnit.y + 1}
                </div>
              </div>

              {/* Unit Identity & Clean Metadata */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-slate-900 truncate">
                    {inspectedUnit.name}
                  </h2>
                  <span
                    className={`text-xs font-mono font-semibold shrink-0 ${
                      inspectedUnit.isConvoy
                        ? 'text-[#b45309]'
                        : inspectedUnit.faction === 'PLAYER'
                        ? 'text-[#3b7197]'
                        : 'text-[#b91c1c]'
                    }`}
                  >
                    {inspectedUnit.isConvoy
                      ? 'Escort Convoy'
                      : inspectedUnit.faction === 'PLAYER'
                      ? 'Squad'
                      : 'Hostile'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 mt-0.5">
                  <span>{inspectedUnit.pilotName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-800">
                    {inspectedUnit.isConvoy ? 'Escort Target (Extract Col H)' : unitMeta.roleTag}
                  </span>
                  {inspectedUnit.voiceLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{inspectedUnit.voiceLabel} Voice</span>
                    </>
                  )}
                  {inspectedUnit.isBoss && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-[#991b1b]">
                        Act Boss ({inspectedUnit.bossTitle ?? 'Sovereign'})
                      </span>
                    </>
                  )}
                  {inspectedUnit.isWild && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#1b4332]">Wild (Tameable)</span>
                    </>
                  )}
                  {inspectedUnit.isPrize && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#b91c1c]">
                        Rival Prize (Tame &lt;50% HP)
                      </span>
                    </>
                  )}
                </div>

                {/* Vitality Bar + Armor + Move */}
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-slate-200 rounded-xs overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          inspectedUnit.faction === 'PLAYER'
                            ? 'bg-[#3b7197]'
                            : 'bg-[#dc2626]'
                        }`}
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, (inspectedUnit.hp / inspectedUnit.maxHp) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-mono font-semibold tabular-nums text-slate-800">
                      {inspectedUnit.hp}/{inspectedUnit.maxHp} HP
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-700">
                    <span>
                      Armor: {totalArmor}
                      {groveBonus > 0 ? ' (incl. +1 Grove)' : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Move: {inspectedUnit.moveRange}
                      {onThicket ? ' (Thicket)' : ''}
                    </span>
                    {onHighGround && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#b45309] font-semibold">
                          +1 Range (High Ground)
                        </span>
                      </>
                    )}
                    {inspectedUnit.shielded && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0284c7] font-semibold">Shielded</span>
                      </>
                    )}
                    {inspectedUnit.marked && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#ea580c] font-semibold">Marked (+1 Dmg)</span>
                      </>
                    )}
                    {inspectedUnit.carryingFlag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#c2410c] font-semibold">Carrying Vault Core</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Enemy Telegraphed Intent Notice */}
            {inspectedUnit.faction === 'ENEMY' && inspectedUnit.intent && (
              <div className="mt-4 p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca]">
                <div className="text-xs font-semibold text-[#991b1b]">
                  Telegraphed Attack: {inspectedUnit.intent.label}
                </div>
                <div className="text-xs font-mono tabular-nums text-[#b91c1c] mt-1">
                  Target {String.fromCharCode(65 + inspectedUnit.intent.targetX)}
                  {inspectedUnit.intent.targetY + 1} · {inspectedUnit.intent.damage} Damage
                  {inspectedUnit.intent.pushDistance > 0
                    ? ` · Push ${inspectedUnit.intent.pushDistance}`
                    : ''}
                </div>
                {inspectedUnit.intent.splashCoords &&
                  inspectedUnit.intent.splashCoords.length > 0 && (
                    <div className="text-[11px] font-mono tabular-nums text-[#c2410c] mt-1">
                      Splash ({inspectedUnit.intent.splashCoords.length} tiles ·{' '}
                      {inspectedUnit.bossId === 'PRISM_ARCHON'
                        ? inspectedUnit.intent.damage
                        : Math.max(1, inspectedUnit.intent.damage - 1)}{' '}
                      dmg):{' '}
                      {inspectedUnit.intent.splashCoords
                        .map((c) => `${String.fromCharCode(65 + c.x)}${c.y + 1}`)
                        .join(', ')}
                    </div>
                  )}
              </div>
            )}

            {/* Player Unit Abilities */}
            {selectedUnit &&
              inspectedUnit.id === selectedUnit.id &&
              selectedUnit.faction === 'PLAYER' && (
                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Construct Actions</span>
                    <span className="font-mono tabular-nums">
                      {selectedUnit.hasMoved ? 'Moved' : 'Can Move'} ·{' '}
                      {selectedUnit.hasActed ? 'Acted' : 'Ready'}
                    </span>
                  </div>

                  {selectedUnit.abilities.map((ability, idx) => {
                    const isActive = activeAbility?.id === ability.id;
                    const canAfford = ep >= ability.epCost;
                    const disabled = selectedUnit.hasActed || !canAfford;
                    const effectiveMaxRange = getEffectiveAbilityRange(
                      ability.maxRange,
                      mutatorId,
                      unitTile?.terrain
                    );
                    const rangeReduced = effectiveMaxRange < ability.maxRange;
                    const rangeBoosted = effectiveMaxRange > ability.maxRange;

                    return (
                      <button
                        key={ability.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => onSelectAbility(isActive ? null : ability)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#ea580c] ${
                          isActive
                            ? 'border-[#ea580c] bg-[#fff7ed]'
                            : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                            {renderAbilityIcon(ability)}
                            <span>
                              {idx + 1}. {ability.name}
                            </span>
                          </span>
                          <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                            {ability.epCost > 0 ? `${ability.epCost} EP` : 'Free'} ·{' '}
                            <span
                              className={
                                rangeBoosted
                                  ? 'text-[#b45309] font-semibold'
                                  : rangeReduced
                                  ? 'text-[#c2410c] font-semibold'
                                  : ''
                              }
                            >
                              Rng{' '}
                              {ability.minRange === effectiveMaxRange
                                ? effectiveMaxRange
                                : `${ability.minRange}-${effectiveMaxRange}`}
                              {rangeBoosted ? ' (+1 High)' : rangeReduced ? ' (Ash)' : ''}
                            </span>
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {ability.description}
                        </p>
                      </button>
                    );
                  })}

                  {/* Adjacent Wild or Prize Tame Action */}
                  {onTameUnit &&
                    units
                      .filter(
                        (u) => u.faction === 'ENEMY' && u.hp > 0 && (u.isWild || u.isPrize)
                      )
                      .map((target) => {
                        const check = canTameTarget(selectedUnit, target, ep);
                        if (
                          Math.abs(selectedUnit.x - target.x) +
                            Math.abs(selectedUnit.y - target.y) !==
                          1
                        ) {
                          return null;
                        }
                        return (
                          <button
                            key={`tame-${target.id}`}
                            type="button"
                            disabled={!check.ok}
                            onClick={() => onTameUnit(selectedUnit.id, target.id)}
                            className="w-full py-2 px-4 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] disabled:opacity-45 rounded-lg transition-colors cursor-pointer"
                          >
                            {check.ok
                              ? `Tame ${target.name} (1 EP)`
                              : `Tame Unavailable: ${check.reason}`}
                          </button>
                        );
                      })}

                  {!selectedUnit.hasActed && (
                    <button
                      type="button"
                      onClick={() => onWaitUnit(selectedUnit.id)}
                      className="w-full py-2 px-4 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                    >
                      Hold Position
                    </button>
                  )}
                </div>
              )}
          </div>
        ) : (
          <div className="py-4 text-center">
            <p className="text-sm font-medium text-slate-700">
              Select a Construct on the Board
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Click any slate-blue squad unit to view movement tiles and abilities, or hover enemies
              to inspect their portraits and telegraphed strikes.
            </p>
          </div>
        )}

        {/* Tile Terrain & Trap Info with Stylized Terrain Emblem */}
        {inspectedTile && (
          <div className="mt-4 pt-3.5 border-t border-slate-200 flex items-start gap-3">
            <TerrainIcon terrain={inspectedTile.terrain} className="w-8 h-8 shrink-0" />
            <div className="text-xs">
              <div className="font-semibold text-slate-800">
                Tile {String.fromCharCode(65 + inspectedTile.x)}
                {inspectedTile.y + 1} · {TERRAIN_INFO[inspectedTile.terrain].name}
                {inspectedTile.terrain === 'SHRINE' &&
                  ` (${inspectedTile.shrineHp}/${inspectedTile.shrineMaxHp} HP${
                    inspectedTile.shrineShielded ? ' · Shielded' : ''
                  })`}
                {inspectedTile.terrain === 'BEACON' &&
                  ` (${inspectedTile.beaconHp}/${inspectedTile.beaconMaxHp} HP)`}
                {inspectedTile.hasFlag && ' (Vault Core Present)'}
                {inspectedTile.zoneOwner && ` (Owner: ${inspectedTile.zoneOwner})`}
              </div>
              <p className="text-slate-500 mt-0.5 leading-relaxed">
                {TERRAIN_INFO[inspectedTile.terrain].effect}
              </p>
              {inspectedTile.stormState === 'ACTIVE' && (
                <p className="text-[#b91c1c] font-medium mt-1">
                  Active Abyssal Storm: Deals 2 armor-piercing dmg on push-in or turn resolution!
                </p>
              )}
              {inspectedTile.stormState === 'WARNING' && (
                <p className="text-[#b45309] font-medium mt-1">
                  Storm Closing Next Turn: Ring swallows this tile next round.
                </p>
              )}
              {inspectedTile.trap && (
                <p className="text-[#b91c1c] font-medium mt-1">
                  Trap Armed:{' '}
                  {inspectedTile.trap === 'EMBER_MINE'
                    ? 'Ember Mine (3 armor-piercing dmg + Mark on entry)'
                    : 'Sunpetal Snare (1 dmg, roots & cancels enemy attack)'}
                </p>
              )}
              {inspectedTile.hazardWarning === 'RIFT_OPEN' && (
                <p className="text-[#6d28d9] font-medium mt-1">
                  Abyssal Fissure Warning: Opens into a lethal Chasm at turn shift (2 dmg + emergency knock-off).
                </p>
              )}
              {inspectedTile.hazardWarning === 'ASH_SQUALL' && (
                <p className="text-[#c2410c] font-medium mt-1">
                  Cinder Squall Lane: Erupts at turn shift for 1 dmg + 1-tile West push.
                </p>
              )}
              {inspectedTile.hazardWarning === 'CONDUIT_SURGE' && (
                <p className="text-[#0369a1] font-medium mt-1">
                  Overcharged Arc Warning: Discharges 1 Shock dmg + 1-tile knockback at turn shift.
                </p>
              )}
              {inspectedTile.hazardWarning === 'SPORE_POD' && (
                <p className="text-[#15803d] font-medium mt-1">
                  Spore Pod Sprout: Blooms into a Volatile Pod at turn shift.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Concise Tactical Log */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-sm font-semibold text-slate-900">Battle Log</h3>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            Recent Actions
          </span>
        </div>
        <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
          {combatLog.length === 0 ? (
            <p className="text-xs text-slate-400">Awaiting first tactical order.</p>
          ) : (
            combatLog.slice(0, 12).map((evt) => {
              const { icon: Icon, label, className } = BATTLE_LOG_TONES[evt.tone];
              return (
                <div key={evt.id} data-combat-tone={evt.tone}
                  className="flex items-start gap-2 text-xs leading-relaxed">
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400">
                    T{evt.turn}
                  </span>
                  <Icon aria-hidden="true" className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${className}`} />
                  <span className={className}>
                    <span className="sr-only">{label}: </span>
                    {evt.text}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
};
