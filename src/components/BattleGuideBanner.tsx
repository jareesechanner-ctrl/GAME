import React, { useState } from 'react';
import { ChevronRight, X, Target, Swords, Crown, Wind, AlertTriangle } from 'lucide-react';
import {
  BattleStoryBeat,
  ObjectiveShiftSpec,
  OperationType,
  SectorMutatorId,
  TrainingDrillSpec,
  UnitClass,
} from '../types/game';
import { UNIT_PORTRAITS, getStorySpeakerPortrait } from '../data/portraits';
import { SECTOR_MUTATORS } from '../data/mutators';
import { UnitSprite } from './UnitSprite';

interface DialogueStep {
  speaker: string;
  unitClass: UnitClass;
  portraitSrc?: string;
  line: string;
}

interface BattleGuideBannerProps {
  isPrebase: boolean;
  activeDrill?: TrainingDrillSpec | null;
  activeStoryBeat?: BattleStoryBeat | null;
  activeObjectiveShift?: ObjectiveShiftSpec | null;
  onDismissStoryBeat?: () => void;
  isBossEncounter?: boolean;
  operationType?: OperationType;
  mutatorId?: SectorMutatorId;
  turn: number;
  totalTurns: number;
  shrinesRemaining: number;
  shrinesTotal: number;
  shrineHpTotal: number;
  beaconsRemaining?: number;
  beaconsTotal?: number;
  beaconHpTotal?: number;
  zonesPlayer?: number;
  zonesEnemy?: number;
  zonesTotal?: number;
  flagCarriedBy?: string | null;
  convoyHp?: number;
  convoyMaxHp?: number;
  convoyActive?: boolean;
  enemiesRemaining: number;
  remainingFp?: number;
}

const PREBASE_BY_MODE: Record<OperationType, DialogueStep[]> = {
  DEFENSE: [
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Before raiders arrive, fortify and trap the lanes! Guard glowing amber Plinths with "Plinth Shield", raise Monolith pillars, or arm Ember Mines & Sunpetal Snares in Columns B–F.',
    },
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'To move our squad first, select "Reposition Squad", click one of us, then click any blue tile in Columns A–C. Click "Begin Battle" when ready.',
    },
  ],
  ASSAULT: [
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'We are going on the offensive! Spend Strike Prep Points to seed Ember Mines or Sunpetal Snares into mid-field lanes, and position us in Columns A–C for an opening breach.',
    },
    {
      speaker: 'Tarin · Kestrel Scout',
      unitClass: 'KESTREL',
      line: 'Target those crimson Enemy Relay Beacons on the eastern edge—shatter every Beacon before Turn 5 ends to win the raid!',
    },
  ],
  CAPTURE_FLAG: [
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'Vault Heist ready! Position our fastest runners toward the right of Columns A–C and plant traps along the return corridor before launching.',
    },
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'One construct grabs the Core Crate on the eastern Vault Pedestal and carries it back onto any blue Extraction Pad in Column A.',
    },
  ],
  ZONE_CONTROL: [
    {
      speaker: 'Tarin · Kestrel Scout',
      unitClass: 'KESTREL',
      line: 'Three Sector Relays (A, B, C) are live! Spread our squad across top, mid, and bottom lanes in Columns A–C, and mine Zone approaches to deny enemy captures.',
    },
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Hold all 3 zones at turn end for an instant lock, or control more zones than the enemy when Turn 5 finishes!',
    },
  ],
  BATTLE_ROYALE: [
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'Crucible Storm is destabilizing the perimeter! Deploy near the center lanes and plant Mines on inner choke points so foes get slammed into the storm.',
    },
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Outer edges collapse first on Turn 2. Keep moving inward and shove enemies out of the safe ring!',
    },
  ],
  ESCORT_CONVOY: [
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Our armored Supply Convoy stages on the western road! Plant Snares and Mines ahead of the bridge to blunt interceptors before launching.',
    },
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'You command the Convoy directly—guide it east onto any blue Extract Pad in Column H while clearing blockers!',
    },
  ],
};

const TURN_1_BY_MODE: Record<OperationType, DialogueStep[]> = {
  DEFENSE: [
    {
      speaker: 'Tarin · Kestrel Scout',
      unitClass: 'KESTREL',
      line: 'Objective: keep at least one Sanctuary Plinth standing until the final turn! Dashed red lines show where each enemy will strike when the turn ends.',
    },
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'Look for glowing orange Volatile Pods on the stone—shoot them or slam an enemy into them for a + blast! Each construct also carries a Trap or Pull skill.',
    },
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Watch the terrain: perch Tarin on High Ground tiles for +1 Attack Range, and lure heavy Cinder beasts into Thickets (2x move cost) to stall them short of our Plinths!',
    },
  ],
  ASSAULT: [
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'Strike Objective: shatter every crimson Enemy Relay Beacon before the turn clock expires! Shoot Beacons directly, slam foes into them, or chain Volatile Pods.',
    },
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Use Vine Lure to yank defenders into Chasms or onto Ember Mines and Sunpetal Snares—any enemy caught in a Snare loses its telegraphed attack!',
    },
  ],
  CAPTURE_FLAG: [
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'Heist Objective: sprint onto the eastern Core Pedestal to seize the Sunpetal Core, then step onto any blue Extraction Pad (Col A) to win immediately!',
    },
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Protect whoever holds the CORE badge—if a carrier falls, the Core drops right onto the stone! Use pushes and Snares to clear the escape route.',
    },
  ],
  ZONE_CONTROL: [
    {
      speaker: 'Tarin · Kestrel Scout',
      unitClass: 'KESTREL',
      line: 'Zone Control Objective: step onto hexes A, B, and C to flip them blue for our squad. Knocking an enemy onto a zone also contests it—or pull them off with Vine Lure!',
    },
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'Locking 3/3 Zones at turn resolution wins right away; otherwise hold strictly more zones than the enemy when Turn 5 closes.',
    },
  ],
  BATTLE_ROYALE: [
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'Crucible Objective: eliminate all rival constructs while the Abyssal Storm closes inward! Next turn, every dashed amber "CLOSING" edge turns lethal (-2 dmg).',
    },
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Push enemies into active red-violet "STORM -2" tiles for instant armor-piercing Storm burns, and grab center Blossom cover early!',
    },
  ],
  ESCORT_CONVOY: [
    {
      speaker: 'Sora · Lynx Warden',
      unitClass: 'LYNX',
      line: 'Escort Objective: move the Supply Convoy (Move 2) eastward onto any blue Extraction Pad (Col H) before Turn 5 ends! If the Convoy is destroyed, the run fails.',
    },
    {
      speaker: 'Kael · Ailurus Strider',
      unitClass: 'AILURUS',
      line: 'Enemies lock onto the Convoy first—use Brace Convoy for a free Shield +1 HP, and Cargo Ram or Aegis Bash to shove interceptors aside!',
    },
  ],
};

const TURN_2_DIALOGUE: DialogueStep[] = [
  {
    speaker: 'Sora · Lynx Warden',
    unitClass: 'LYNX',
    line: 'Watch amber "IN:" markers for next-turn reinforcements! Try dropping an Ember Charge (3 dmg + Mark) or Sunpetal Snare (cancels enemy attacks) right in their landing lane.',
  },
  {
    speaker: 'Tarin · Kestrel Scout',
    unitClass: 'KESTREL',
    line: 'When you press End Turn, you can resolve normally or place an optional Forecast Wager: predict outcomes accurately for +1 Bonus EP!',
  },
];

export const BattleGuideBanner: React.FC<BattleGuideBannerProps> = ({
  isPrebase,
  activeDrill = null,
  activeStoryBeat = null,
  activeObjectiveShift = null,
  onDismissStoryBeat,
  isBossEncounter = false,
  operationType = 'DEFENSE',
  mutatorId,
  turn,
  totalTurns,
  shrinesRemaining,
  shrinesTotal,
  shrineHpTotal,
  beaconsRemaining = 0,
  beaconsTotal = 0,
  beaconHpTotal = 0,
  zonesPlayer = 0,
  zonesEnemy = 0,
  zonesTotal = 3,
  flagCarriedBy = null,
  convoyHp = 0,
  convoyMaxHp = 9,
  convoyActive = false,
  enemiesRemaining,
  remainingFp = 0,
}) => {
  const [stepIdxByPhase, setStepIdxByPhase] = useState<Record<string, number>>({});
  const [dismissedPhases, setDismissedPhases] = useState<Record<string, boolean>>({});
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const drillDialogueSteps: DialogueStep[] = activeDrill
    ? [
        {
          speaker: `Camp Mentor · ${activeDrill.modelName}`,
          unitClass: 'LYNX',
          line: activeDrill.tacticalClue,
        },
        ...(activeDrill.preDialogue.length > 0
          ? [
              {
                speaker: `${activeDrill.preDialogue[0].speakerName} · ${activeDrill.preDialogue[0].roleLabel}`,
                unitClass: (
                  activeDrill.preDialogue[0].speaker === 'KAEL'
                    ? 'AILURUS'
                    : activeDrill.preDialogue[0].speaker === 'TARIN'
                    ? 'KESTREL'
                    : 'LYNX'
                ) as UnitClass,
                line: activeDrill.preDialogue[0].text,
              },
            ]
          : []),
      ]
    : [];

  const phaseKey = activeDrill
    ? `DRILL_${activeDrill.id}_T${turn}`
    : isPrebase
    ? `PREBASE_${operationType}`
    : turn === 1
    ? `TURN_1_${operationType}`
    : turn === 2
    ? 'TURN_2'
    : 'NONE';

  const steps = activeDrill
    ? turn === 1
      ? drillDialogueSteps
      : []
    : isPrebase
    ? PREBASE_BY_MODE[operationType]
    : turn === 1
    ? TURN_1_BY_MODE[operationType]
    : turn === 2
    ? TURN_2_DIALOGUE
    : [];

  const currentIdx = stepIdxByPhase[phaseKey] ?? 0;
  const activeStep = steps[currentIdx];
  const showDialogue =
    !activeStoryBeat && steps.length > 0 && !dismissedPhases[phaseKey];

  const baseObjectiveLabel = activeDrill
    ? `Drill ${activeDrill.order}/8 (${activeDrill.modelName}): ${activeDrill.tacticalGoal}`
    : isPrebase
    ? operationType === 'ASSAULT'
      ? `Strike Prep: Spend ${remainingFp} Prep Pts on traps & position squad in Columns A–C`
      : operationType === 'CAPTURE_FLAG'
      ? `Heist Prep: Spend ${remainingFp} Prep Pts on escape traps & stage runners in Columns A–C`
      : operationType === 'ESCORT_CONVOY'
      ? `Escort Prep: Spend ${remainingFp} Prep Pts on bridge traps & stage defenders around the Convoy`
      : operationType === 'ZONE_CONTROL'
      ? `Relay Prep: Spend ${remainingFp} Prep Pts on choke traps & align lanes in Columns A–C`
      : operationType === 'BATTLE_ROYALE'
      ? `Crucible Prep: Spend ${remainingFp} Prep Pts & stage squad away from outer storm edge`
      : `Setup Objective: Spend ${remainingFp} Fortification Pts & position squad in Columns A–C`
    : operationType === 'ASSAULT'
    ? `Strike Objective: Destroy all Enemy Relay Beacons before Turn ${totalTurns} ends`
    : operationType === 'CAPTURE_FLAG'
    ? `Heist Objective: Seize the eastern Vault Core & extract to a blue Extract Pad by Turn ${totalTurns}`
    : operationType === 'ESCORT_CONVOY'
    ? `Escort Objective: Guide the Supply Convoy onto an East Extract Pad (Col H) before Turn ${totalTurns} ends`
    : operationType === 'ZONE_CONTROL'
    ? `Zone Control: Claim all 3 Zones (A·B·C) at turn end, or hold more zones at Turn ${totalTurns}`
    : operationType === 'BATTLE_ROYALE'
    ? `Battle Royale: Eliminate all rival constructs inside the shrinking Storm Ring`
    : `Battle Objective: Keep ≥1 Sanctuary Plinth alive for ${totalTurns} turns (or defeat all foes)`;

  const objectiveLabel =
    !isPrebase && activeObjectiveShift
      ? activeObjectiveShift.kind === 'EMERGENCY_CONVOY_RESCUE'
        ? `${baseObjectiveLabel} · OR Escort Salvage Convoy to East Extract (Col H)`
        : activeObjectiveShift.kind === 'CORE_EJECTION_EXTRACT'
        ? `${baseObjectiveLabel} · OR Extract Ejected Core at West Pads (Col A)`
        : activeObjectiveShift.kind === 'CONVOY_AMBUSH_REROUTE'
        ? `${baseObjectiveLabel} (Relief Pad Open at H1)`
        : baseObjectiveLabel
      : baseObjectiveLabel;

  return (
    <div className="space-y-2.5 mb-3">
      {/* Always-visible Crisp Battle Objective Strip */}
      <div className="bg-white border border-slate-300 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {isBossEncounter ? (
            <Crown className="w-4 h-4 text-[#b91c1c] shrink-0" />
          ) : operationType === 'ASSAULT' || operationType === 'BATTLE_ROYALE' ? (
            <Swords className="w-4 h-4 text-[#b91c1c] shrink-0" />
          ) : (
            <Target className="w-4 h-4 text-[#ea580c] shrink-0" />
          )}
          <div className="text-xs sm:text-sm font-semibold text-slate-900">
            {isBossEncounter && !isPrebase ? `Act Boss Encounter · ${objectiveLabel}` : objectiveLabel}
          </div>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600 flex items-center gap-3">
          {operationType === 'ASSAULT' ? (
            <span className="font-semibold text-[#b91c1c]">
              Beacons: {beaconsRemaining}/{beaconsTotal} ({beaconHpTotal} HP)
            </span>
          ) : operationType === 'CAPTURE_FLAG' ? (
            <span className="font-semibold text-[#c2410c]">
              Core: {flagCarriedBy ? `Carried (${flagCarriedBy})` : 'In Vault / Ground'}
            </span>
          ) : operationType === 'ESCORT_CONVOY' ? (
            <span className="font-semibold text-[#b45309]">
              Convoy: {convoyActive ? `${convoyHp}/${convoyMaxHp} HP` : 'Destroyed'}
            </span>
          ) : operationType === 'ZONE_CONTROL' ? (
            <span className="font-semibold text-[#1d4ed8]">
              Zones: Squad {zonesPlayer} · Foe {zonesEnemy} ({zonesTotal} Total)
            </span>
          ) : operationType === 'BATTLE_ROYALE' ? (
            <span className="font-semibold text-[#b91c1c]">
              Storm Ring: {turn === 1 ? 'Outer Closing' : turn === 2 ? 'Ring 1 Active' : turn === 3 ? 'Ring 2 Active' : 'Core Showdown'}
            </span>
          ) : (
            <span>
              Plinths: {shrinesRemaining}/{shrinesTotal} ({shrineHpTotal} HP)
              {convoyActive ? ` · Convoy ${convoyHp}/${convoyMaxHp} HP` : ''}
            </span>
          )}
          {!isPrebase && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                Turn {turn}/{totalTurns}
              </span>
              <span aria-hidden="true">·</span>
              <span>Foes: {enemiesRemaining}</span>
            </>
          )}
        </div>
      </div>

      {/* Active Mid-Battle Objective Shift Alert Strip */}
      {!isPrebase && activeObjectiveShift && (
        <div className="bg-[#fff7ed] border border-[#f59e0b] rounded-xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-3.5 h-3.5 text-[#b45309] shrink-0" />
            <span className="font-bold text-[#9a3412] whitespace-nowrap">
              {activeObjectiveShift.title}
            </span>
            <span className="text-slate-700 truncate">
              — {activeObjectiveShift.announcement}
            </span>
          </div>
          <span className="font-mono text-[11px] font-semibold text-[#b45309] whitespace-nowrap">
            Active Shift · Turn {activeObjectiveShift.triggerTurn}+
          </span>
        </div>
      )}

      {/* Active Sector Mutator & Multi-Turn Weather Shift Bar */}
      {mutatorId && !activeDrill && (() => {
        const spec = SECTOR_MUTATORS[mutatorId];
        const phaseStatus = isPrebase
          ? `${spec.weatherCycleLabel} · Turn 1 warnings shown on board`
          : turn % 2 === 1
          ? 'Telegraph Active -> Weather Shift Fires Start of Next Turn'
          : 'Weather Shift Triggered This Turn';
        return (
          <div className="bg-[#faf6f0] border border-slate-300 rounded-xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Wind
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: spec.accentColor }}
              />
              <span className="font-bold whitespace-nowrap" style={{ color: spec.accentColor }}>
                Sector Condition · {spec.name} ({spec.shortTag})
              </span>
              <span className="text-slate-600 hidden md:inline truncate">
                — {spec.staticRule}
              </span>
            </div>
            <div className="font-mono text-[11px] font-semibold text-slate-700 whitespace-nowrap">
              {phaseStatus}
            </div>
          </div>
        );
      })()}

      {/* Scripted In-Battle Story & Boss Event Strip */}
      {!isPrebase && activeStoryBeat && (
        <div className="bg-[#fff7ed] border border-[#fb923c] rounded-xl p-3 flex items-center gap-3.5 shadow-xs">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg border border-[#ea580c] bg-white overflow-hidden shrink-0 flex items-center justify-center">
            {!imgErrors[activeStoryBeat.id] ? (
              <img
                src={getStorySpeakerPortrait(activeStoryBeat.portraitType)}
                alt={activeStoryBeat.speakerName}
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgErrors((prev) => ({ ...prev, [activeStoryBeat.id]: true }))
                }
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <UnitSprite unitClass="HOUND" className="w-10 h-10" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#9a3412]">
                {activeStoryBeat.speakerName} · {activeStoryBeat.roleLabel}
              </span>
              <span className="text-[11px] font-mono text-[#c2410c] font-semibold">
                {activeStoryBeat.trigger === 'BOSS_HALF_HP'
                  ? 'Boss Phase Shift'
                  : activeStoryBeat.trigger === 'OBJECTIVE_SHIFT'
                  ? 'Mid-Battle Objective Shift'
                  : 'Battle Chronicle'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-800 leading-snug mt-0.5">
              {activeStoryBeat.line}
            </p>
          </div>
          {onDismissStoryBeat && (
            <button
              type="button"
              onClick={onDismissStoryBeat}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue
            </button>
          )}
        </div>
      )}

      {/* Guided Companion Dialogue for Prebase, Round 1, and Round 2 */}
      {showDialogue && activeStep && (
        <div className="relative mt-2 bg-slate-950/95 border-2 border-slate-500/80 rounded-xl px-4 py-3 flex items-center gap-3.5 shadow-md text-slate-100">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg border-2 border-[#fdba74]/70 bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center">
            {!imgErrors[activeStep.unitClass] ? (
              <img
                src={UNIT_PORTRAITS[activeStep.unitClass]}
                alt={activeStep.speaker}
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgErrors((prev) => ({ ...prev, [activeStep.unitClass]: true }))
                }
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <UnitSprite unitClass={activeStep.unitClass} className="w-10 h-10" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-block px-3 py-0.5 text-xs font-display font-bold text-white bg-[#c2410c]"
                style={{
                  clipPath: 'polygon(0 0, 92% 0, 100% 100%, 0% 100%)',
                }}
              >
                {activeStep.speaker}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {currentIdx + 1}/{steps.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-100 leading-snug mt-1">
              {activeStep.line}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {currentIdx < steps.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setStepIdxByPhase((prev) => ({ ...prev, [phaseKey]: currentIdx + 1 }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setDismissedPhases((prev) => ({ ...prev, [phaseKey]: true }))
                }
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Got it
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setDismissedPhases((prev) => ({ ...prev, [phaseKey]: true }))
              }
              aria-label="Close guide"
              className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
