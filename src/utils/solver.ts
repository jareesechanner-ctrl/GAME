import {
  AbilityTag,
  MissionConfig,
  SolverPlanResult,
  Tile,
  TrialCaseSpec,
  Unit,
} from '../types/game';
import {
  applyTileEntryEffects,
  countControlledZones,
  executeSingleEnemyIntent,
  getFlagStatus,
  getReachableTiles,
  getTargetableTiles,
  resolvePlayerAbility,
  totalBeaconHp,
  totalShrineHp,
} from './tactics';
import { ABILITY_LABELS } from '../data/trialCases';

interface BeamState {
  units: Unit[];
  tiles: Tile[][];
  ep: number;
  actions: string[];
  score: number;
}

function cloneUnits(units: Unit[]): Unit[] {
  return units.map((u) => ({
    ...u,
    intent: u.intent ? { ...u.intent } : u.intent,
  }));
}

function cloneTiles(tiles: Tile[][]): Tile[][] {
  return tiles.map((row) => row.map((t) => ({ ...t })));
}

function simulateEnemyResolution(
  unitsIn: Unit[],
  tilesIn: Tile[][],
  turn: number
): {
  plinthHp: number;
  beaconHp: number;
  enemiesAlive: number;
  playerHp: number;
  zoneDelta: number;
  flagBonus: number;
  stormPenalty: number;
} {
  let workingUnits = cloneUnits(unitsIn);
  let workingTiles = cloneTiles(tilesIn);

  const acting = workingUnits.filter(
    (u) => u.faction === 'ENEMY' && u.hp > 0 && u.intent
  );
  for (const enemy of acting) {
    const res = executeSingleEnemyIntent(enemy.id, workingUnits, workingTiles, turn);
    workingUnits = res.units;
    workingTiles = res.tiles;
  }

  const zones = countControlledZones(workingTiles);
  const flag = getFlagStatus(workingUnits, workingTiles);
  const stormPenalty = workingUnits
    .filter((u) => u.faction === 'PLAYER' && u.hp > 0)
    .reduce((acc, u) => {
      const st = workingTiles[u.y]?.[u.x]?.stormState;
      return acc + (st === 'ACTIVE' ? 40 : st === 'WARNING' ? 8 : 0);
    }, 0);

  return {
    plinthHp: totalShrineHp(workingTiles),
    beaconHp: totalBeaconHp(workingTiles),
    enemiesAlive: workingUnits.filter((u) => u.faction === 'ENEMY' && u.hp > 0)
      .length,
    playerHp: workingUnits
      .filter((u) => u.faction === 'PLAYER' && u.hp > 0)
      .reduce((acc, u) => acc + u.hp, 0),
    zoneDelta: zones.player - zones.enemy,
    flagBonus: flag.extracted ? 400 : flag.carrier ? 90 : 0,
    stormPenalty,
  };
}

function scoreOutcome(
  sim: ReturnType<typeof simulateEnemyResolution>,
  collisionsAdded: number,
  ep: number
): number {
  return (
    sim.plinthHp * 100 -
    sim.beaconHp * 60 +
    sim.zoneDelta * 90 +
    sim.flagBonus -
    sim.stormPenalty -
    sim.enemiesAlive * 35 +
    sim.playerHp * 3 +
    collisionsAdded * 12 +
    ep * 2
  );
}

function coordLabel(x: number, y: number): string {
  return `${String.fromCharCode(65 + x)}${y + 1}`;
}

/**
 * Deterministic Beam-Search Solver:
 * (a) finds the highest-scoring legal 1-turn squad plan,
 * (b) flags dominated / passive lines,
 * (c) identifies concrete failure modes from current enemy telegraphs.
 */
export function solveBoardTurn(
  unitsIn: Unit[],
  tilesIn: Tile[][],
  epIn: number,
  turn: number
): SolverPlanResult {
  const initialOutcome = simulateEnemyResolution(unitsIn, tilesIn, turn);
  const currentPlinthHp = totalShrineHp(tilesIn);

  // Detect immediate failure modes if no action is taken
  const failureModes: string[] = [];
  for (const enemy of unitsIn) {
    if (enemy.faction !== 'ENEMY' || enemy.hp <= 0 || !enemy.intent) continue;
    const tTile = tilesIn[enemy.intent.targetY]?.[enemy.intent.targetX];
    if (tTile?.terrain === 'SHRINE' && !tTile.shrineShielded) {
      failureModes.push(
        `${enemy.name} at ${coordLabel(enemy.x, enemy.y)} threatens Plinth ${coordLabel(
          tTile.x,
          tTile.y
        )} for ${enemy.intent.damage} dmg.`
      );
    }
  }

  const readyUnits = unitsIn.filter(
    (u) => u.faction === 'PLAYER' && u.hp > 0 && (!u.hasMoved || !u.hasActed)
  );

  let beams: BeamState[] = [
    {
      units: cloneUnits(unitsIn),
      tiles: cloneTiles(tilesIn),
      ep: epIn,
      actions: [],
      score: 0,
    },
  ];

  for (const readyUnit of readyUnits) {
    const nextBeams: BeamState[] = [];

    for (const beam of beams) {
      const unit = beam.units.find((u) => u.id === readyUnit.id && u.hp > 0);
      if (!unit) continue;

      const movePositions = unit.hasMoved
        ? [{ x: unit.x, y: unit.y }]
        : [{ x: unit.x, y: unit.y }, ...getReachableTiles(unit, beam.tiles, beam.units)];

      // Option 0: Wait / Hold
      const candidateBranches: BeamState[] = [];
      const waitOutcome = simulateEnemyResolution(beam.units, beam.tiles, turn);
      candidateBranches.push({
        units: cloneUnits(beam.units),
        tiles: cloneTiles(beam.tiles),
        ep: beam.ep,
        actions: [...beam.actions, `${unit.name}: Hold`],
        score: scoreOutcome(waitOutcome, 0, beam.ep),
      });

      for (const pos of movePositions) {
        const movedTiles = cloneTiles(beam.tiles);
        const movedUnits = cloneUnits(beam.units).map((u) =>
          u.id === unit.id ? { ...u, x: pos.x, y: pos.y, hasMoved: true } : u
        );
        const movedUnit = movedUnits.find((u) => u.id === unit.id)!;
        if (pos.x !== unit.x || pos.y !== unit.y) {
          applyTileEntryEffects(movedUnit, movedTiles[pos.y][pos.x], movedTiles, turn, [], []);
        }
        if (movedUnit.hp <= 0) continue;

        if (!movedUnit.hasActed) {
          for (const ability of movedUnit.abilities) {
            if (beam.ep < ability.epCost) continue;
            const targets = getTargetableTiles(
              movedUnit,
              ability,
              movedTiles,
              movedUnits
            );

            for (const tgt of targets) {
              const res = resolvePlayerAbility(
                movedUnit.id,
                ability,
                tgt.x,
                tgt.y,
                movedUnits,
                movedTiles,
                turn
              );
              const nextEp = beam.ep - ability.epCost;
              const sim = simulateEnemyResolution(res.units, res.tiles, turn);
              const stepScore = scoreOutcome(sim, res.collisionsAdded, nextEp);

              const movePart =
                pos.x !== unit.x || pos.y !== unit.y
                  ? `Move ${coordLabel(pos.x, pos.y)} -> `
                  : '';
              candidateBranches.push({
                units: res.units,
                tiles: res.tiles,
                ep: nextEp,
                actions: [
                  ...beam.actions,
                  `${unit.name}: ${movePart}${ability.name} (${coordLabel(
                    tgt.x,
                    tgt.y
                  )})`,
                ],
                score: stepScore,
              });
            }
          }
        }
      }

      candidateBranches.sort((a, b) => b.score - a.score);
      nextBeams.push(...candidateBranches.slice(0, 6));
    }

    nextBeams.sort((a, b) => b.score - a.score);
    beams = nextBeams.slice(0, 10);
  }

  const bestBeam = beams[0];
  const bestOutcome = bestBeam
    ? simulateEnemyResolution(bestBeam.units, bestBeam.tiles, turn)
    : initialOutcome;

  const initialEnemies = unitsIn.filter((u) => u.faction === 'ENEMY' && u.hp > 0).length;
  const bestKills = Math.max(0, initialEnemies - bestOutcome.enemiesAlive);

  const dominatedNotes: string[] = [];
  if (bestOutcome.plinthHp > initialOutcome.plinthHp) {
    dominatedNotes.push(
      `Holding position loses ${currentPlinthHp - initialOutcome.plinthHp} Plinth HP; active disruption saves ${
        bestOutcome.plinthHp - initialOutcome.plinthHp
      } Plinth HP.`
    );
  }
  if (bestKills > 0) {
    dominatedNotes.push(
      `Passive trades miss ${bestKills} guaranteed construct elimination${
        bestKills > 1 ? 's' : ''
      } this turn.`
    );
  }

  const worstCasePlinthLoss = unitsIn
    .filter((u) => u.faction === 'ENEMY' && u.hp > 0)
    .reduce((acc, u) => acc + (u.abilities[0]?.damage ?? 2), 0);

  return {
    bestPlinthHp: bestOutcome.plinthHp,
    bestKills,
    bestActionSummary: bestBeam?.actions.join(' | ') ?? 'Hold position',
    dominatedNotes,
    failureModes,
    worstCasePlinthLoss,
  };
}

export interface CoverageReport {
  totalCases: number;
  tagCounts: Record<AbilityTag, number>;
  missingTags: AbilityTag[];
}

export function auditAbilityCoverage(
  missions: MissionConfig[],
  trialCases: TrialCaseSpec[]
): CoverageReport {
  const allTags = Object.keys(ABILITY_LABELS) as AbilityTag[];
  const tagCounts = {} as Record<AbilityTag, number>;
  for (const tag of allTags) tagCounts[tag] = 0;

  for (const m of missions) {
    for (const tag of m.abilityTags ?? []) {
      tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
    }
  }
  for (const tc of trialCases) {
    for (const tag of tc.abilityTags) {
      tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
    }
  }

  const missingTags = allTags.filter((t) => tagCounts[t] === 0);
  return {
    totalCases: missions.length + trialCases.length,
    tagCounts,
    missingTags,
  };
}
