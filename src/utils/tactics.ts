import {
  AbilitySpec,
  BanterTrigger,
  BossSplashPattern,
  CombatEvent,
  EnemyIntent,
  Faction,
  FloatingPopup,
  GridCoord,
  MissionConfig,
  OperationType,
  SectorMutatorId,
  TerrainType,
  Tile,
  Unit,
} from '../types/game';
import { getEffectiveAbilityRange } from '../data/mutators';
import { createSeededRng } from './rng';
import { boardDistance, boardNeighbors, hexPushVector, isHexBoard, stepOnBoard } from './boardGeometry';
import { resolveTerrainTarget } from './environmentDrill';

export interface BanterCue {
  unitId: string;
  x: number;
  y: number;
  trigger: BanterTrigger;
}

export const GRID_COLS = 8;
export const GRID_ROWS = 6;

let eventSeq = 1;

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${eventSeq++}`;
}

export function isZoneTerrain(terrain: TerrainType): boolean {
  return terrain === 'ZONE_A' || terrain === 'ZONE_B' || terrain === 'ZONE_C';
}

export function updateBattleRoyaleStormTiles(tiles: Tile[][], turn: number): void {
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      const tile = tiles[y]?.[x];
      if (!tile) continue;
      const ringDepth = Math.min(x, GRID_COLS - 1 - x, y, GRID_ROWS - 1 - y);
      if (turn <= 1) {
        tile.stormState = ringDepth === 0 ? 'WARNING' : 'SAFE';
      } else if (turn === 2) {
        tile.stormState =
          ringDepth === 0 ? 'ACTIVE' : ringDepth === 1 ? 'WARNING' : 'SAFE';
      } else if (turn === 3) {
        const isInnerRim = ringDepth >= 2 && (x === 2 || x === 5);
        tile.stormState =
          ringDepth <= 1 ? 'ACTIVE' : isInnerRim ? 'WARNING' : 'SAFE';
      } else {
        const isInnerRim = ringDepth >= 2 && (x === 2 || x === 5);
        tile.stormState =
          ringDepth <= 1 || isInnerRim ? 'ACTIVE' : 'SAFE';
      }
    }
  }
}

export function buildGridFromMission(mission: MissionConfig): Tile[][] {
  const charMap: Record<string, TerrainType> = {
    '.': 'PLAIN',
    B: 'BLOSSOM',
    T: 'THICKET',
    H: 'HIGH_GROUND',
    M: 'MONOLITH',
    C: 'CONDUIT',
    S: 'SHRINE',
    X: 'CHASM',
    E: 'BEACON',
    P: 'VOLATILE_POD',
    F: 'FLAG_PEDESTAL',
    Z: 'EXTRACT_ZONE',
    '1': 'ZONE_A',
    '2': 'ZONE_B',
    '3': 'ZONE_C',
  };

  const grid: Tile[][] = mission.terrainRows.map((rowStr, y) =>
    rowStr.split('').map((ch, x) => {
      const terrain = charMap[ch] ?? 'PLAIN';
      if (terrain === 'SHRINE') {
        return {
          x,
          y,
          terrain,
          shrineHp: 4,
          shrineMaxHp: 4,
          shrineShielded: false,
        };
      }
      if (terrain === 'BEACON') {
        return {
          x,
          y,
          terrain,
          beaconHp: 4,
          beaconMaxHp: 4,
        };
      }
      if (terrain === 'FLAG_PEDESTAL') {
        return {
          x,
          y,
          terrain,
          hasFlag: true,
        };
      }
      if (isZoneTerrain(terrain)) {
        return {
          x,
          y,
          terrain,
          zoneOwner: 'NEUTRAL',
        };
      }
      return { x, y, terrain };
    })
  );

  if (mission.operationType === 'BATTLE_ROYALE') {
    updateBattleRoyaleStormTiles(grid, 1);
  }

  if (mission.hexGrid && grid[0]?.[0]) grid[0][0].hex = true;
  return grid;
}

export function telegraphMutatorHazards(
  tiles: Tile[][],
  mutatorId: SectorMutatorId | undefined,
  turn: number,
  seed: number
): void {
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      if (tiles[y]?.[x]) {
        tiles[y][x].hazardWarning = undefined;
      }
    }
  }

  if (!mutatorId || turn % 2 === 0) return;

  if (mutatorId === 'OVERCHARGED_CONDUITS') {
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (tiles[y]?.[x]?.terrain === 'CONDUIT') {
          for (const [dx, dy] of dirs) {
            const nx = x + dx;
            const ny = y + dy;
            if (inBounds(nx, ny) && isWalkableTerrain(tiles[ny][nx].terrain)) {
              tiles[ny][nx].hazardWarning = 'CONDUIT_SURGE';
            }
          }
        }
      }
    }
    return;
  }

  if (mutatorId === 'ASH_WINDS') {
    const rows = turn === 1 ? [1, 4] : [2, 3];
    for (const ry of rows) {
      for (let x = 2; x <= 6; x++) {
        const t = tiles[ry]?.[x];
        if (t && isWalkableTerrain(t.terrain)) {
          t.hazardWarning = 'ASH_SQUALL';
        }
      }
    }
    return;
  }

  if (mutatorId === 'SHIFTING_RIFT_TILES' || mutatorId === 'BLOOM_SPORE_SURGE') {
    const rng = createSeededRng(seed + turn * 409);
    const candidates: Tile[] = [];
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 2; x <= 6; x++) {
        const t = tiles[y]?.[x];
        if (
          t &&
          t.terrain === 'PLAIN' &&
          !t.trap &&
          !t.hasFlag &&
          !t.tempRiftOpened
        ) {
          candidates.push(t);
        }
      }
    }
    const targetCount = Math.min(2, candidates.length);
    for (let i = 0; i < targetCount; i++) {
      const idx = rng.int(0, candidates.length - 1);
      const picked = candidates.splice(idx, 1)[0];
      if (picked) {
        picked.hazardWarning =
          mutatorId === 'SHIFTING_RIFT_TILES' ? 'RIFT_OPEN' : 'SPORE_POD';
      }
    }
  }
}

export function inBounds(x: number, y: number): boolean {
  return x >= 0 && x < GRID_COLS && y >= 0 && y < GRID_ROWS;
}

export function manhattan(x1: number, y1: number, x2: number, y2: number): number {
  return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

export function isWalkableTerrain(terrain: TerrainType): boolean {
  return (
    terrain === 'PLAIN' ||
    terrain === 'BLOSSOM' ||
    terrain === 'THICKET' ||
    terrain === 'HIGH_GROUND' ||
    terrain === 'CONDUIT' ||
    terrain === 'FLAG_PEDESTAL' ||
    terrain === 'EXTRACT_ZONE' ||
    terrain === 'ZONE_A' ||
    terrain === 'ZONE_B' ||
    terrain === 'ZONE_C'
  );
}

export function getTerrainMoveCost(terrain: TerrainType): number {
  return terrain === 'THICKET' ? 2 : 1;
}

export function getUnitAt(units: Unit[], x: number, y: number): Unit | undefined {
  return units.find((u) => u.hp > 0 && u.x === x && u.y === y);
}

function findMovementPaths(unit: Unit, tiles: Tile[][], units: Unit[]) {
  const destinations = new Map<string, GridCoord>();
  const previous = new Map<string, GridCoord>();
  if (unit.hasMoved || unit.rooted) return { destinations, previous };

  const bestDist = new Map<string, number>();
  const queue: Array<{ x: number; y: number; dist: number }> = [
    { x: unit.x, y: unit.y, dist: 0 },
  ];
  bestDist.set(`${unit.x},${unit.y}`, 0);

  const hex = isHexBoard(tiles);

  while (queue.length > 0) {
    queue.sort((a, b) => a.dist - b.dist);
    const cur = queue.shift()!;
    const curKey = `${cur.x},${cur.y}`;
    if (cur.dist > (bestDist.get(curKey) ?? Infinity)) continue;

    if (cur.dist > 0 && !getUnitAt(units, cur.x, cur.y)) {
      destinations.set(curKey, { x: cur.x, y: cur.y });
    }
    if (cur.dist >= unit.moveRange) continue;

    for (const { x: nx, y: ny } of boardNeighbors(hex, cur.x, cur.y)) {
      if (!inBounds(nx, ny)) continue;
      const nextTile = tiles[ny][nx];
      if (!isWalkableTerrain(nextTile.terrain)) continue;

      const blocker = getUnitAt(units, nx, ny);
      if (blocker && blocker.faction !== unit.faction) continue;

      const stepCost = getTerrainMoveCost(nextTile.terrain);
      const nextDist = cur.dist + stepCost;
      if (nextDist > unit.moveRange) continue;

      const key = `${nx},${ny}`;
      if (!bestDist.has(key) || bestDist.get(key)! > nextDist) {
        bestDist.set(key, nextDist);
        previous.set(key, { x: cur.x, y: cur.y });
        queue.push({ x: nx, y: ny, dist: nextDist });
      }
    }
  }

  return { destinations, previous };
}

export function getReachableTiles(unit: Unit, tiles: Tile[][], units: Unit[]): GridCoord[] {
  return Array.from(findMovementPaths(unit, tiles, units).destinations.values());
}

export function getMovementRoute(unit: Unit, destination: GridCoord, tiles: Tile[][], units: Unit[]): GridCoord[] {
  const { destinations, previous } = findMovementPaths(unit, tiles, units);
  const key = `${destination.x},${destination.y}`;
  if (!destinations.has(key)) return [];

  const route = [destination];
  let parent = previous.get(key);
  while (parent) {
    route.push(parent);
    parent = previous.get(`${parent.x},${parent.y}`);
  }
  return route.reverse();
}

export function getTargetableTiles(
  unit: Unit,
  ability: AbilitySpec,
  tiles: Tile[][],
  units: Unit[],
  mutatorId?: SectorMutatorId
): GridCoord[] {
  if (unit.hasActed) return [];

  const attackerTerrain = tiles[unit.y]?.[unit.x]?.terrain;
  const effMaxRange = getEffectiveAbilityRange(
    ability.maxRange,
    mutatorId,
    attackerTerrain
  );
  const targets: GridCoord[] = [];
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      const d = boardDistance(isHexBoard(tiles), unit.x, unit.y, x, y);
      if (d < ability.minRange || d > effMaxRange) continue;

      const occupant = getUnitAt(units, x, y);
      const tile = tiles[y][x];

      if (ability.environmentEffect) {
        if (resolveTerrainTarget(ability.environmentEffect, tile, tiles[y][x + 1], !!occupant)) {
          targets.push({ x, y });
        }
      } else if (ability.placeTrap) {
        if (isWalkableTerrain(tile.terrain) && !occupant && !tile.trap) {
          targets.push({ x, y });
        }
      } else if (ability.healAmount) {
        const validAlly = occupant && occupant.faction === 'PLAYER';
        const validShrine =
          ability.shieldShrine && tile.terrain === 'SHRINE' && (tile.shrineHp ?? 0) > 0;
        if (validAlly || validShrine) {
          targets.push({ x, y });
        }
      } else {
        const validEnemy = occupant && occupant.faction === 'ENEMY';
        const validBeacon = tile.terrain === 'BEACON' && (tile.beaconHp ?? 0) > 0;
        const validPod = tile.terrain === 'VOLATILE_POD';
        if (validEnemy || validBeacon || validPod) {
          targets.push({ x, y });
        }
      }
    }
  }
  return targets;
}

export function computePushVector(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  hex = false
): GridCoord {
  if (hex) return hexPushVector(fromX, fromY, toX, toY);
  const dx = toX - fromX;
  const dy = toY - fromY;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return { x: dx >= 0 ? 1 : -1, y: 0 };
  }
  return { x: 0, y: dy >= 0 ? 1 : -1 };
}

export function computePullVector(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  hex = false
): GridCoord {
  const push = computePushVector(fromX, fromY, toX, toY, hex);
  return { x: -push.x, y: -push.y };
}

export interface PushPreview {
  finalX: number;
  finalY: number;
  collisionType:
    | 'NONE'
    | 'MONOLITH'
    | 'UNIT'
    | 'SHRINE'
    | 'BEACON'
    | 'VOLATILE_POD'
    | 'CHASM'
    | 'EDGE';
  collisionCoord?: GridCoord;
  bonusDamage: number;
  instantKill: boolean;
}

export function previewPush(
  target: Unit,
  dx: number,
  dy: number,
  distance: number,
  tiles: Tile[][],
  units: Unit[]
): PushPreview {
  let curX = target.x;
  let curY = target.y;
  const hex = isHexBoard(tiles);

  for (let step = 0; step < distance; step++) {
    const { x: nx, y: ny } = stepOnBoard(hex, curX, curY, dx, dy);

    if (!inBounds(nx, ny)) {
      return {
        finalX: curX,
        finalY: curY,
        collisionType: 'EDGE',
        bonusDamage: 1,
        instantKill: false,
      };
    }

    const nextTile = tiles[ny][nx];
    if (nextTile.terrain === 'CHASM') {
      return {
        finalX: nx,
        finalY: ny,
        collisionType: 'CHASM',
        collisionCoord: { x: nx, y: ny },
        bonusDamage: 0,
        instantKill: true,
      };
    }

    if (nextTile.terrain === 'VOLATILE_POD') {
      return {
        finalX: curX,
        finalY: curY,
        collisionType: 'VOLATILE_POD',
        collisionCoord: { x: nx, y: ny },
        bonusDamage: 0,
        instantKill: false,
      };
    }

    if (nextTile.terrain === 'MONOLITH') {
      return {
        finalX: curX,
        finalY: curY,
        collisionType: 'MONOLITH',
        collisionCoord: { x: nx, y: ny },
        bonusDamage: 2,
        instantKill: false,
      };
    }

    if (nextTile.terrain === 'SHRINE') {
      return {
        finalX: curX,
        finalY: curY,
        collisionType: 'SHRINE',
        collisionCoord: { x: nx, y: ny },
        bonusDamage: 1,
        instantKill: false,
      };
    }

    if (nextTile.terrain === 'BEACON') {
      return {
        finalX: curX,
        finalY: curY,
        collisionType: 'BEACON',
        collisionCoord: { x: nx, y: ny },
        bonusDamage: 1,
        instantKill: false,
      };
    }

    const blockingUnit = getUnitAt(units, nx, ny);
    if (blockingUnit && blockingUnit.id !== target.id) {
      return {
        finalX: curX,
        finalY: curY,
        collisionType: 'UNIT',
        collisionCoord: { x: nx, y: ny },
        bonusDamage: 1,
        instantKill: false,
      };
    }

    curX = nx;
    curY = ny;
  }

  return {
    finalX: curX,
    finalY: curY,
    collisionType: 'NONE',
    bonusDamage: 0,
    instantKill: false,
  };
}

/**
 * Triggers any trap present on a tile when a unit enters or is displaced onto it.
 * Mutates the passed `unit` and `tile` directly inside simulation copies.
 */
export function applyTrapOnTile(
  unit: Unit,
  tile: Tile,
  turn: number,
  popups: FloatingPopup[],
  events: CombatEvent[],
  banterCuesOut?: BanterCue[]
): { killsAdded: number } {
  if (!tile.trap || unit.hp <= 0) return { killsAdded: 0 };

  const trapType = tile.trap;
  tile.trap = undefined;
  tile.trapOwner = undefined;
  let killsAdded = 0;

  if (trapType === 'EMBER_MINE') {
    if (unit.shielded) {
      unit.shielded = false;
      popups.push({
        id: makeId('pop'),
        x: unit.x,
        y: unit.y,
        text: 'Mine! Shield Broken',
        tone: 'shield',
      });
    } else {
      unit.hp = Math.max(0, unit.hp - 3);
      if (unit.hp > 0) unit.marked = true;
      popups.push({
        id: makeId('pop'),
        x: unit.x,
        y: unit.y,
        text: 'Ember Mine -3!',
        tone: 'damage',
      });
      if (unit.hp === 0 && unit.faction === 'ENEMY') {
        killsAdded++;
        unit.intent = null;
      } else if (unit.hp > 0 && banterCuesOut) {
        banterCuesOut.push({
          unitId: unit.id,
          x: unit.x,
          y: unit.y,
          trigger: 'TAKING_DAMAGE',
        });
      }
    }
    events.push({
      id: makeId('evt'),
      turn,
      text: `${unit.name} triggered an Ember Mine (3 dmg${unit.hp > 0 ? ', Marked' : ', destroyed'})!`,
      tone: unit.faction === 'ENEMY' ? 'player' : 'enemy',
    });
  } else if (trapType === 'ROOT_SNARE') {
    if (unit.shielded) {
      unit.shielded = false;
      popups.push({
        id: makeId('pop'),
        x: unit.x,
        y: unit.y,
        text: 'Snare! Shield Broken',
        tone: 'shield',
      });
    } else {
      unit.hp = Math.max(0, unit.hp - 1);
      if (unit.hp > 0) {
        unit.rooted = true;
        unit.intent = null;
        if (banterCuesOut) {
          banterCuesOut.push({
            unitId: unit.id,
            x: unit.x,
            y: unit.y,
            trigger: 'TAKING_DAMAGE',
          });
        }
      }
      popups.push({
        id: makeId('pop'),
        x: unit.x,
        y: unit.y,
        text: unit.hp > 0 ? 'Snared! Halted' : 'Snared -1!',
        tone: 'push',
      });
      if (unit.hp === 0 && unit.faction === 'ENEMY') {
        killsAdded++;
        unit.intent = null;
      }
    }
    events.push({
      id: makeId('evt'),
      turn,
      text: `${unit.name} stepped into a Sunpetal Snare — rooted and attack canceled!`,
      tone: unit.faction === 'ENEMY' ? 'player' : 'enemy',
    });
  }

  return { killsAdded };
}

export function handleCarrierDroppedFlag(
  unit: Unit,
  tiles: Tile[][],
  popups: FloatingPopup[],
  events: CombatEvent[],
  turn: number
): void {
  if (!unit.carryingFlag) return;
  unit.carryingFlag = false;

  let dropTile = tiles[unit.y]?.[unit.x];
  if (!dropTile || !isWalkableTerrain(dropTile.terrain)) {
    outer: for (let r = 1; r <= 6; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = unit.x + dx;
          const ny = unit.y + dy;
          if (inBounds(nx, ny) && isWalkableTerrain(tiles[ny][nx].terrain)) {
            dropTile = tiles[ny][nx];
            break outer;
          }
        }
      }
    }
  }

  if (dropTile) {
    dropTile.hasFlag = true;
    popups.push({
      id: makeId('pop'),
      x: dropTile.x,
      y: dropTile.y,
      text: 'Core Dropped!',
      tone: 'push',
    });
    events.push({
      id: makeId('evt'),
      turn,
      text: `${unit.name} dropped the Sunpetal Core at ${String.fromCharCode(65 + dropTile.x)}${
        dropTile.y + 1
      }!`,
      tone: 'objective',
    });
  }
}

export function applyTileEntryEffects(
  unit: Unit,
  tile: Tile,
  tiles: Tile[][],
  turn: number,
  popups: FloatingPopup[],
  events: CombatEvent[],
  banterCuesOut?: BanterCue[],
  onDisplaced = false
): { killsAdded: number } {
  let killsAdded = 0;

  if (tile.trap && unit.hp > 0) {
    const trapRes = applyTrapOnTile(unit, tile, turn, popups, events, banterCuesOut);
    killsAdded += trapRes.killsAdded;
  }

  if (onDisplaced && tile.stormState === 'ACTIVE' && unit.hp > 0) {
    if (unit.shielded) {
      unit.shielded = false;
      popups.push({
        id: makeId('pop'),
        x: unit.x,
        y: unit.y,
        text: 'Storm! Shield Broken',
        tone: 'shield',
      });
    } else {
      unit.hp = Math.max(0, unit.hp - 2);
      popups.push({
        id: makeId('pop'),
        x: unit.x,
        y: unit.y,
        text: 'Storm -2!',
        tone: 'damage',
      });
      if (unit.hp === 0 && unit.faction === 'ENEMY') {
        killsAdded++;
        unit.intent = null;
      } else if (unit.hp > 0 && banterCuesOut) {
        banterCuesOut.push({
          unitId: unit.id,
          x: unit.x,
          y: unit.y,
          trigger: 'TAKING_DAMAGE',
        });
      }
    }
    events.push({
      id: makeId('evt'),
      turn,
      text: `${unit.name} was slammed into the Abyssal Storm (2 dmg)!`,
      tone: unit.faction === 'ENEMY' ? 'player' : 'enemy',
    });
  }

  if (unit.hp <= 0) {
    handleCarrierDroppedFlag(unit, tiles, popups, events, turn);
    return { killsAdded };
  }

  if (unit.isConvoy && tile.terrain === 'EXTRACT_ZONE') {
    popups.push({
      id: makeId('pop'),
      x: unit.x,
      y: unit.y,
      text: 'Convoy Extracted!',
      tone: 'heal',
    });
    events.push({
      id: makeId('evt'),
      turn,
      text: `${unit.name} reached the Extraction Pad safely!`,
      tone: 'objective',
    });
  }

  if (unit.faction === 'PLAYER' && !unit.isConvoy && tile.hasFlag && !unit.carryingFlag) {
    tile.hasFlag = false;
    unit.carryingFlag = true;
    popups.push({
      id: makeId('pop'),
      x: unit.x,
      y: unit.y,
      text: 'Core Seized!',
      tone: 'heal',
    });
    events.push({
      id: makeId('evt'),
      turn,
      text: `${unit.name} seized the Sunpetal Vault Core! Extract onto Columns A–B.`,
      tone: 'objective',
    });
    if (banterCuesOut) {
      banterCuesOut.push({
        unitId: unit.id,
        x: unit.x,
        y: unit.y,
        trigger: 'SUPPORT_OR_TRAP',
      });
    }
  }

  if (isZoneTerrain(tile.terrain) && tile.zoneOwner !== unit.faction) {
    tile.zoneOwner = unit.faction;
    const letter =
      tile.terrain === 'ZONE_A' ? 'A' : tile.terrain === 'ZONE_B' ? 'B' : 'C';
    popups.push({
      id: makeId('pop'),
      x: unit.x,
      y: unit.y,
      text: `Zone ${letter} Claimed!`,
      tone: unit.faction === 'PLAYER' ? 'shield' : 'damage',
    });
    events.push({
      id: makeId('evt'),
      turn,
      text: `${unit.name} claimed Control Zone ${letter}!`,
      tone: unit.faction === 'PLAYER' ? 'player' : 'enemy',
    });
    if (unit.faction === 'PLAYER' && banterCuesOut) {
      banterCuesOut.push({
        unitId: unit.id,
        x: unit.x,
        y: unit.y,
        trigger: 'SUPPORT_OR_TRAP',
      });
    }
  }

  return { killsAdded };
}

/**
 * Triggers a Volatile Pod chain blast (+ pattern, 2 armor-piercing dmg + 1-tile knockback).
 */
export function detonateVolatilePod(
  startX: number,
  startY: number,
  units: Unit[],
  tiles: Tile[][],
  turn: number,
  popups: FloatingPopup[],
  events: CombatEvent[]
): { collisionsAdded: number; killsAdded: number } {
  const queue: GridCoord[] = [{ x: startX, y: startY }];
  const seen = new Set<string>();
  let collisionsAdded = 0;
  let killsAdded = 0;

  while (queue.length > 0) {
    const pod = queue.shift()!;
    const key = `${pod.x},${pod.y}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const podTile = tiles[pod.y]?.[pod.x];
    if (!podTile || podTile.terrain !== 'VOLATILE_POD') continue;

    podTile.terrain = 'PLAIN';
    collisionsAdded++;

    popups.push({
      id: makeId('pop'),
      x: pod.x,
      y: pod.y,
      text: 'Pod Blast!',
      tone: 'destroy',
    });
    events.push({
      id: makeId('evt'),
      turn,
      text: `Volatile Pod at ${String.fromCharCode(65 + pod.x)}${pod.y + 1} detonated in a chain blast!`,
      tone: 'objective',
    });

    for (const { x: nx, y: ny } of boardNeighbors(isHexBoard(tiles), pod.x, pod.y)) {
      if (!inBounds(nx, ny)) continue;

      const nTile = tiles[ny][nx];
      if (nTile.terrain === 'VOLATILE_POD') {
        queue.push({ x: nx, y: ny });
        continue;
      }

      if (nTile.terrain === 'BEACON' && (nTile.beaconHp ?? 0) > 0) {
        nTile.beaconHp = Math.max(0, (nTile.beaconHp ?? 4) - 2);
        popups.push({
          id: makeId('pop'),
          x: nx,
          y: ny,
          text: nTile.beaconHp === 0 ? 'Beacon Shattered!' : 'Blast -2',
          tone: nTile.beaconHp === 0 ? 'destroy' : 'damage',
        });
        if (nTile.beaconHp === 0) {
          nTile.terrain = 'PLAIN';
        }
      } else if (nTile.terrain === 'SHRINE' && (nTile.shrineHp ?? 0) > 0) {
        if (nTile.shrineShielded) {
          nTile.shrineShielded = false;
          popups.push({
            id: makeId('pop'),
            x: nx,
            y: ny,
            text: 'Shield Blocked!',
            tone: 'shield',
          });
        } else {
          nTile.shrineHp = Math.max(0, (nTile.shrineHp ?? 4) - 2);
          popups.push({
            id: makeId('pop'),
            x: nx,
            y: ny,
            text: 'Plinth -2',
            tone: 'damage',
          });
        }
      }

      const adjUnit = getUnitAt(units, nx, ny);
      if (adjUnit) {
        if (adjUnit.shielded) {
          adjUnit.shielded = false;
          popups.push({
            id: makeId('pop'),
            x: adjUnit.x,
            y: adjUnit.y,
            text: 'Shield Broken',
            tone: 'shield',
          });
        } else {
          adjUnit.hp = Math.max(0, adjUnit.hp - 2);
          popups.push({
            id: makeId('pop'),
            x: adjUnit.x,
            y: adjUnit.y,
            text: '-2 Blast',
            tone: 'damage',
          });
          if (adjUnit.hp === 0 && adjUnit.faction === 'ENEMY') {
            killsAdded++;
            adjUnit.intent = null;
          }
        }

        if (adjUnit.hp > 0) {
          const direction = computePushVector(pod.x, pod.y, nx, ny, isHexBoard(tiles));
          const pushRes = previewPush(adjUnit, direction.x, direction.y, 1, tiles, units);
          const movedX = pushRes.finalX - adjUnit.x;
          const movedY = pushRes.finalY - adjUnit.y;
          if (pushRes.instantKill) {
            adjUnit.x = pushRes.finalX;
            adjUnit.y = pushRes.finalY;
            adjUnit.hp = 0;
            adjUnit.intent = null;
            if (adjUnit.faction === 'ENEMY') killsAdded++;
            popups.push({
              id: makeId('pop'),
              x: adjUnit.x,
              y: adjUnit.y,
              text: 'Chasm Fall!',
              tone: 'destroy',
            });
          } else {
            adjUnit.x = pushRes.finalX;
            adjUnit.y = pushRes.finalY;
            if (adjUnit.intent && (movedX !== 0 || movedY !== 0)) {
              adjUnit.intent = {
                ...adjUnit.intent,
                targetX: adjUnit.intent.targetX + movedX,
                targetY: adjUnit.intent.targetY + movedY,
                splashCoords: adjUnit.intent.splashCoords?.map((c) => ({
                  x: c.x + movedX,
                  y: c.y + movedY,
                })),
              };
            }
            const trapRes = applyTileEntryEffects(
              adjUnit,
              tiles[adjUnit.y][adjUnit.x],
              tiles,
              turn,
              popups,
              events,
              undefined,
              true
            );
            killsAdded += trapRes.killsAdded;
          }
        }
      }
    }
  }

  return { collisionsAdded, killsAdded };
}

export interface ActionResolution {
  units: Unit[];
  tiles: Tile[][];
  popups: FloatingPopup[];
  events: CombatEvent[];
  banterCues: BanterCue[];
  collisionsAdded: number;
  killsAdded: number;
  didCollide: boolean;
  didHeal: boolean;
}

export function resolvePlayerAbility(
  attackerId: string,
  ability: AbilitySpec,
  targetX: number,
  targetY: number,
  unitsIn: Unit[],
  tilesIn: Tile[][],
  turn: number
): ActionResolution {
  const units = unitsIn.map((u) => ({
    ...u,
    intent: u.intent
      ? {
          ...u.intent,
          splashCoords: u.intent.splashCoords
            ? u.intent.splashCoords.map((c) => ({ ...c }))
            : undefined,
        }
      : u.intent,
  }));
  const tiles = tilesIn.map((row) => row.map((t) => ({ ...t })));
  const popups: FloatingPopup[] = [];
  const events: CombatEvent[] = [];
  const banterCues: BanterCue[] = [];
  let collisionsAdded = 0;
  let killsAdded = 0;
  let didCollide = false;
  let didHeal = false;

  const attacker = units.find((u) => u.id === attackerId);
  if (!attacker) {
    return { units, tiles, popups, events, banterCues, collisionsAdded, killsAdded, didCollide, didHeal };
  }

  const targetTile = tiles[targetY]?.[targetX];
  if (!targetTile) {
    return { units, tiles, popups, events, banterCues, collisionsAdded, killsAdded, didCollide, didHeal };
  }
  if (ability.environmentEffect) {
    const valid = getTargetableTiles(attacker, ability, tiles, units).some(
      ({ x, y }) => x === targetX && y === targetY
    );
    const effect = valid
      ? resolveTerrainTarget(ability.environmentEffect, targetTile, tiles[targetY][targetX + 1],
        !!getUnitAt(units, targetX, targetY))
      : null;
    if (effect) {
      attacker.hasActed = true;
      tiles[effect.tile.y][effect.tile.x] = effect.tile;
      popups.push({ id: makeId('pop'), x: effect.tile.x, y: effect.tile.y, text: effect.label, tone: 'push' });
      events.push({ id: makeId('evt'), turn, text: `${attacker.name}: ${effect.label}.`, tone: 'player' });
    }
    return { units, tiles, popups, events, banterCues, collisionsAdded, killsAdded, didCollide, didHeal };
  }
  attacker.hasActed = true;

  // Trap Deployment Ability
  if (ability.placeTrap) {
    if (isWalkableTerrain(targetTile.terrain) && !getUnitAt(units, targetX, targetY)) {
      targetTile.trap = ability.placeTrap;
      targetTile.trapOwner = 'PLAYER';
      const label =
        ability.placeTrap === 'EMBER_MINE' ? 'Ember Mine' : 'Sunpetal Snare';
      popups.push({
        id: makeId('pop'),
        x: targetX,
        y: targetY,
        text: `${label} Set`,
        tone: 'push',
      });
      events.push({
        id: makeId('evt'),
        turn,
        text: `${attacker.name} deployed a ${label} at ${String.fromCharCode(
          65 + targetX
        )}${targetY + 1}.`,
        tone: 'player',
      });
      banterCues.push({
        unitId: attacker.id,
        x: attacker.x,
        y: attacker.y,
        trigger: 'SUPPORT_OR_TRAP',
      });
    }
    return { units, tiles, popups, events, banterCues, collisionsAdded, killsAdded, didCollide, didHeal };
  }

  // Support / Heal / Shield ability
  if (ability.healAmount) {
    didHeal = true;
    const targetCoords: GridCoord[] = [{ x: targetX, y: targetY }];
    if (ability.aoeHealShield) {
      for (const { x: nx, y: ny } of boardNeighbors(isHexBoard(tiles), attacker.x, attacker.y)) {
        if (inBounds(nx, ny) && !targetCoords.some((c) => c.x === nx && c.y === ny)) {
          targetCoords.push({ x: nx, y: ny });
        }
      }
    }

    let appliedAny = false;
    for (const coord of targetCoords) {
      const ally = getUnitAt(units, coord.x, coord.y);
      const cTile = tiles[coord.y][coord.x];
      if (ally && ally.faction === 'PLAYER') {
        const before = ally.hp;
        ally.hp = Math.min(ally.maxHp, ally.hp + ability.healAmount);
        const healed = ally.hp - before;
        ally.shielded = true;
        appliedAny = true;
        popups.push({
          id: makeId('pop'),
          x: coord.x,
          y: coord.y,
          text: healed > 0 ? `+${healed} HP · Shield` : 'Shielded',
          tone: 'heal',
        });
        events.push({
          id: makeId('evt'),
          turn,
          text: `${attacker.name} mended ${ally.name} (+${healed} HP, Shield active).`,
          tone: 'player',
        });
      } else if (cTile.terrain === 'SHRINE' && ability.shieldShrine) {
        cTile.shrineShielded = true;
        if ((cTile.shrineHp ?? 0) < (cTile.shrineMaxHp ?? 4)) {
          cTile.shrineHp = Math.min(
            cTile.shrineMaxHp ?? 4,
            (cTile.shrineHp ?? 0) + 1
          );
        }
        appliedAny = true;
        popups.push({
          id: makeId('pop'),
          x: coord.x,
          y: coord.y,
          text: 'Plinth Shielded',
          tone: 'shield',
        });
        events.push({
          id: makeId('evt'),
          turn,
          text: `${attacker.name} raised a Sunpetal Shield over the Sanctuary Plinth.`,
          tone: 'objective',
        });
      }
    }

    if (appliedAny) {
      banterCues.push({
        unitId: attacker.id,
        x: attacker.x,
        y: attacker.y,
        trigger: 'SUPPORT_OR_TRAP',
      });
    }

    return { units, tiles, popups, events, banterCues, collisionsAdded, killsAdded, didCollide, didHeal };
  }

  // Direct Attack on Volatile Pod
  if (targetTile.terrain === 'VOLATILE_POD') {
    didCollide = true;
    const blast = detonateVolatilePod(
      targetX,
      targetY,
      units,
      tiles,
      turn,
      popups,
      events
    );
    collisionsAdded += blast.collisionsAdded;
    killsAdded += blast.killsAdded;
    banterCues.push({
      unitId: attacker.id,
      x: attacker.x,
      y: attacker.y,
      trigger: 'CRITICAL_ATTACK',
    });
    return {
      units: units.filter((u) => u.hp > 0),
      tiles,
      popups,
      events,
      banterCues,
      collisionsAdded,
      killsAdded,
      didCollide,
      didHeal,
    };
  }

  // Direct Attack on Enemy Relay Beacon
  if (targetTile.terrain === 'BEACON' && (targetTile.beaconHp ?? 0) > 0) {
    const dmg = Math.max(1, ability.damage);
    targetTile.beaconHp = Math.max(0, (targetTile.beaconHp ?? 4) - dmg);
    popups.push({
      id: makeId('pop'),
      x: targetX,
      y: targetY,
      text: targetTile.beaconHp === 0 ? 'Beacon Shattered!' : `Beacon -${dmg}`,
      tone: targetTile.beaconHp === 0 ? 'destroy' : 'damage',
    });
    events.push({
      id: makeId('evt'),
      turn,
      text:
        targetTile.beaconHp === 0
          ? `${attacker.name} shattered the Enemy Relay Beacon at ${String.fromCharCode(
              65 + targetX
            )}${targetY + 1}!`
          : `${attacker.name} struck the Enemy Relay Beacon for ${dmg} dmg.`,
      tone: 'objective',
    });
    if (targetTile.beaconHp === 0) {
      targetTile.terrain = 'PLAIN';
      didCollide = true;
      banterCues.push({
        unitId: attacker.id,
        x: attacker.x,
        y: attacker.y,
        trigger: 'CRITICAL_ATTACK',
      });
    }
    return {
      units: units.filter((u) => u.hp > 0),
      tiles,
      popups,
      events,
      banterCues,
      collisionsAdded,
      killsAdded,
      didCollide,
      didHeal,
    };
  }

  // Offensive ability against Unit
  const target = getUnitAt(units, targetX, targetY);
  if (!target) {
    return { units, tiles, popups, events, banterCues, collisionsAdded, killsAdded, didCollide, didHeal };
  }

  const terrainArmor = targetTile.terrain === 'BLOSSOM' ? 1 : 0;
  const markBonus = target.marked ? 1 : 0;
  const ignoreArmor = ability.id === 'prism-bolt' || Boolean(ability.ignoreArmor);
  const effectiveArmor = ignoreArmor ? 0 : target.armor + terrainArmor;
  const rawDmg = Math.max(1, ability.damage + markBonus - effectiveArmor);

  if (target.shielded) {
    target.shielded = false;
    popups.push({
      id: makeId('pop'),
      x: target.x,
      y: target.y,
      text: 'Shield Broken',
      tone: 'shield',
    });
  } else {
    target.hp = Math.max(0, target.hp - rawDmg);
    popups.push({
      id: makeId('pop'),
      x: target.x,
      y: target.y,
      text: `-${rawDmg}`,
      tone: 'damage',
    });
  }

  if ((ability.id === 'prism-bolt' || ability.markTarget) && target.hp > 0) {
    target.marked = true;
  } else if (target.marked) {
    target.marked = false;
  }

  events.push({
    id: makeId('evt'),
    turn,
    text: `${attacker.name} hit ${target.name} with ${ability.name} for ${rawDmg} dmg.`,
    tone: 'player',
  });

  // Apply Push or Pull displacement if target survived
  const displacementDist = ability.pullDistance
    ? ability.pullDistance
    : ability.pushDistance;

  if (target.hp > 0 && displacementDist > 0) {
    const vec = ability.pullDistance
      ? computePullVector(attacker.x, attacker.y, target.x, target.y, isHexBoard(tiles))
      : computePushVector(attacker.x, attacker.y, target.x, target.y, isHexBoard(tiles));

    const pushRes = previewPush(
      target,
      vec.x,
      vec.y,
      displacementDist,
      tiles,
      units
    );

    const movedX = pushRes.finalX - target.x;
    const movedY = pushRes.finalY - target.y;

  if (pushRes.instantKill) {
      target.x = pushRes.finalX;
      target.y = pushRes.finalY;
      target.hp = 0;
      target.intent = null;
      didCollide = true;
      collisionsAdded++;
      killsAdded++;
      popups.push({
        id: makeId('pop'),
        x: target.x,
        y: target.y,
        text: 'Chasm Fall!',
        tone: 'destroy',
      });
      events.push({
        id: makeId('evt'),
        turn,
        text: `${target.name} was knocked into the Abyssal Chasm and destroyed!`,
        tone: 'player',
      });
      banterCues.push({
        unitId: attacker.id,
        x: attacker.x,
        y: attacker.y,
        trigger: 'CRITICAL_ATTACK',
      });
      return {
        units: units.filter((u) => u.hp > 0),
        tiles,
        popups,
        events,
        banterCues,
        collisionsAdded,
        killsAdded,
        didCollide,
        didHeal,
      };
    }

    target.x = pushRes.finalX;
    target.y = pushRes.finalY;

    // Shift enemy telegraphed intent (and boss splash coords) when displaced!
    if (target.intent && (movedX !== 0 || movedY !== 0)) {
      target.intent = {
        ...target.intent,
        targetX: target.intent.targetX + movedX,
        targetY: target.intent.targetY + movedY,
        splashCoords: target.intent.splashCoords?.map((c) => ({
          x: c.x + movedX,
          y: c.y + movedY,
        })),
      };
    }

    // Trigger any trap, zone capture, flag pickup, or active storm at destination tile
    if (movedX !== 0 || movedY !== 0) {
      const trapRes = applyTileEntryEffects(
        target,
        tiles[target.y][target.x],
        tiles,
        turn,
        popups,
        events,
        banterCues,
        true
      );
      killsAdded += trapRes.killsAdded;
    }

    if (target.hp > 0 && pushRes.collisionType !== 'NONE') {
      didCollide = true;
      collisionsAdded++;

      if (pushRes.collisionType === 'VOLATILE_POD' && pushRes.collisionCoord) {
        const blast = detonateVolatilePod(
          pushRes.collisionCoord.x,
          pushRes.collisionCoord.y,
          units,
          tiles,
          turn,
          popups,
          events
        );
        collisionsAdded += blast.collisionsAdded;
        killsAdded += blast.killsAdded;
      } else {
        target.hp = Math.max(0, target.hp - pushRes.bonusDamage);

        if (pushRes.collisionType === 'MONOLITH') {
          popups.push({
            id: makeId('pop'),
            x: target.x,
            y: target.y,
            text: `Monolith Smash -${pushRes.bonusDamage}`,
            tone: 'push',
          });
          events.push({
            id: makeId('evt'),
            turn,
            text: `${target.name} slammed into a Monolith (+${pushRes.bonusDamage} collision dmg).`,
            tone: 'player',
          });
        } else if (pushRes.collisionType === 'UNIT') {
          const blocker = getUnitAt(units, target.x + vec.x, target.y + vec.y);
          if (blocker) {
            blocker.hp = Math.max(0, blocker.hp - 1);
            popups.push({
              id: makeId('pop'),
              x: blocker.x,
              y: blocker.y,
              text: 'Impact -1',
              tone: 'push',
            });
            if (blocker.hp === 0 && blocker.faction === 'ENEMY') killsAdded++;
          }
          popups.push({
            id: makeId('pop'),
            x: target.x,
            y: target.y,
            text: 'Impact -1',
            tone: 'push',
          });
          events.push({
            id: makeId('evt'),
            turn,
            text: `${target.name} collided into ${blocker ? blocker.name : 'a construct'} (+1 dmg).`,
            tone: 'player',
          });
        } else if (pushRes.collisionType === 'EDGE') {
          popups.push({
            id: makeId('pop'),
            x: target.x,
            y: target.y,
            text: 'Wall Slam -1',
            tone: 'push',
          });
        } else if (pushRes.collisionType === 'BEACON' && pushRes.collisionCoord) {
          const bTile = tiles[pushRes.collisionCoord.y]?.[pushRes.collisionCoord.x];
          if (bTile && bTile.terrain === 'BEACON') {
            bTile.beaconHp = Math.max(0, (bTile.beaconHp ?? 4) - 1);
            if (bTile.beaconHp === 0) bTile.terrain = 'PLAIN';
          }
          popups.push({
            id: makeId('pop'),
            x: target.x,
            y: target.y,
            text: 'Beacon Slam -1',
            tone: 'push',
          });
        } else if (pushRes.collisionType === 'SHRINE') {
          const shrineTile = tiles[target.y + vec.y]?.[target.x + vec.x];
          if (shrineTile && shrineTile.terrain === 'SHRINE') {
            if (shrineTile.shrineShielded) {
              shrineTile.shrineShielded = false;
            } else {
              shrineTile.shrineHp = Math.max(0, (shrineTile.shrineHp ?? 4) - 1);
            }
          }
          popups.push({
            id: makeId('pop'),
            x: target.x,
            y: target.y,
            text: 'Plinth Slam -1',
            tone: 'push',
          });
        }
      }
    } else if (movedX !== 0 || movedY !== 0) {
      popups.push({
        id: makeId('pop'),
        x: target.x,
        y: target.y,
        text: ability.pullDistance ? 'Pulled' : 'Pushed',
        tone: 'push',
      });
    }
  }

  if (target.hp <= 0) {
    handleCarrierDroppedFlag(target, tiles, popups, events, turn);
    if (!popups.some((p) => p.text === 'Ember Mine -3!' || p.text === 'Storm -2!')) {
      killsAdded++;
      events.push({
        id: makeId('evt'),
        turn,
        text: `${target.name} was dismantled.`,
        tone: 'player',
      });
    }
  }

  const isCriticalHit =
    didCollide || killsAdded > 0 || rawDmg >= 3 || markBonus > 0;
  if (isCriticalHit) {
    banterCues.push({
      unitId: attacker.id,
      x: attacker.x,
      y: attacker.y,
      trigger: 'CRITICAL_ATTACK',
    });
  }
  if (target.hp > 0 && rawDmg > 0 && !banterCues.some((c) => c.unitId === target.id)) {
    banterCues.push({
      unitId: target.id,
      x: target.x,
      y: target.y,
      trigger: 'TAKING_DAMAGE',
    });
  }

  // Optional Whirlwind Cleave AoE hit on remaining enemies adjacent to attacker
  if (ability.aoeAdjacentCaster) {
    const hex = isHexBoard(tiles);
    for (const { x: nx, y: ny } of boardNeighbors(hex, attacker.x, attacker.y)) {
      if (!inBounds(nx, ny) || (nx === targetX && ny === targetY)) continue;
      const sweepTarget = getUnitAt(units, nx, ny);
      if (sweepTarget && sweepTarget.faction === 'ENEMY' && sweepTarget.hp > 0) {
        const sDmg = Math.max(1, ability.damage - sweepTarget.armor);
        sweepTarget.hp = Math.max(0, sweepTarget.hp - sDmg);
        popups.push({
          id: makeId('pop'),
          x: sweepTarget.x,
          y: sweepTarget.y,
          text: `Cleave -${sDmg}`,
          tone: 'damage',
        });
        events.push({
          id: makeId('evt'),
          turn,
          text: `${attacker.name}'s ${ability.name} cleaved ${sweepTarget.name} for ${sDmg} dmg.`,
          tone: 'player',
        });
        if (sweepTarget.hp > 0 && ability.pushDistance > 0) {
          const direction = computePushVector(attacker.x, attacker.y, nx, ny, hex);
          const pushRes = previewPush(sweepTarget, direction.x, direction.y, ability.pushDistance, tiles, units);
          const mX = pushRes.finalX - sweepTarget.x;
          const mY = pushRes.finalY - sweepTarget.y;
          sweepTarget.x = pushRes.finalX;
          sweepTarget.y = pushRes.finalY;
          if (pushRes.instantKill) {
            sweepTarget.hp = 0;
            sweepTarget.intent = null;
            didCollide = true;
            collisionsAdded++;
            killsAdded++;
          } else if (mX !== 0 || mY !== 0) {
            if (sweepTarget.intent) {
              sweepTarget.intent = {
                ...sweepTarget.intent,
                targetX: sweepTarget.intent.targetX + mX,
                targetY: sweepTarget.intent.targetY + mY,
                splashCoords: sweepTarget.intent.splashCoords?.map((c) => ({
                  x: c.x + mX,
                  y: c.y + mY,
                })),
              };
            }
            const tRes = applyTileEntryEffects(
              sweepTarget,
              tiles[sweepTarget.y][sweepTarget.x],
              tiles,
              turn,
              popups,
              events,
              banterCues,
              true
            );
            killsAdded += tRes.killsAdded;
          }
        }
        if (sweepTarget.hp === 0) {
          sweepTarget.intent = null;
          killsAdded++;
        }
      }
    }
  }

  return {
    units: units.filter((u) => u.hp > 0),
    tiles,
    popups,
    events,
    banterCues,
    collisionsAdded,
    killsAdded,
    didCollide,
    didHeal,
  };
}

export interface AbilityHoverPreview {
  x: number;
  y: number;
  kind: 'ATTACK' | 'POD' | 'BEACON' | 'HEAL' | 'TRAP';
  title: string;
  headline: string;
  isLethal: boolean;
  lethalCount: number;
  effects: string[];
  secondaryHits: string[];
}

export function previewPlayerAbilityHover(
  attackerId: string,
  ability: AbilitySpec,
  targetX: number,
  targetY: number,
  unitsIn: Unit[],
  tilesIn: Tile[][],
  turn = 1
): AbilityHoverPreview | null {
  const attacker = unitsIn.find((u) => u.id === attackerId && u.hp > 0);
  const tileBefore = tilesIn[targetY]?.[targetX];
  if (!attacker || !tileBefore) return null;

  const coordLabel = `${String.fromCharCode(65 + targetX)}${targetY + 1}`;

  if (ability.environmentEffect) {
    const effect = resolveTerrainTarget(ability.environmentEffect, tileBefore, tilesIn[targetY][targetX + 1],
      !!getUnitAt(unitsIn, targetX, targetY));
    if (!effect) return null;
    const destination = `${String.fromCharCode(65 + effect.tile.x)}${effect.tile.y + 1}`;
    return {
      x: targetX, y: targetY, kind: 'TRAP', title: `${ability.name} · ${destination}`,
      headline: effect.label, effects: [ability.description],
      isLethal: false, lethalCount: 0, secondaryHits: [],
    };
  }

  if (ability.placeTrap) {
    const isMine = ability.placeTrap === 'EMBER_MINE';
    return {
      x: targetX,
      y: targetY,
      kind: 'TRAP',
      title: `${ability.name} · ${coordLabel}`,
      headline: isMine ? 'Arm Ember Mine' : 'Arm Sunpetal Snare',
      isLethal: false,
      lethalCount: 0,
      effects: isMine
        ? ['3 Armor-Piercing dmg + Marked when triggered']
        : ['1 dmg + Rooted + Cancels enemy telegraph'],
      secondaryHits: [],
    };
  }

  const res = resolvePlayerAbility(
    attackerId,
    ability,
    targetX,
    targetY,
    unitsIn,
    tilesIn,
    turn
  );

  if (ability.healAmount) {
    const effects: string[] = [];
    for (const p of res.popups) {
      effects.push(`${String.fromCharCode(65 + p.x)}${p.y + 1}: ${p.text}`);
    }
    return {
      x: targetX,
      y: targetY,
      kind: 'HEAL',
      title: `${ability.name} · ${coordLabel}`,
      headline:
        effects.length > 1
          ? `Support (${effects.length} targets)`
          : effects[0] ?? 'Shield / Mend',
      isLethal: false,
      lethalCount: 0,
      effects,
      secondaryHits: [],
    };
  }

  if (tileBefore.terrain === 'VOLATILE_POD') {
    const secondaryHits: string[] = [];
    let kills = 0;
    for (const before of unitsIn) {
      if (before.hp <= 0) continue;
      const after = res.units.find((u) => u.id === before.id);
      const afterHp = after ? after.hp : 0;
      if (afterHp < before.hp || (before.shielded && after && !after.shielded)) {
        const diff = before.hp - afterHp;
        if (afterHp === 0 && before.faction === 'ENEMY') kills++;
        secondaryHits.push(
          `${before.name}: ${
            afterHp === 0
              ? 'Dismantled'
              : before.shielded && !after?.shielded
              ? 'Shield Broken'
              : `-${diff} HP (${afterHp}/${before.maxHp})`
          }`
        );
      }
    }
    for (const row of tilesIn) {
      for (const tb of row) {
        if (tb.terrain === 'BEACON' && (tb.beaconHp ?? 0) > 0) {
          const ta = res.tiles[tb.y]?.[tb.x];
          const hpA = ta?.beaconHp ?? 0;
          if (hpA < (tb.beaconHp ?? 0)) {
            secondaryHits.push(
              `Beacon ${String.fromCharCode(65 + tb.x)}${tb.y + 1}: ${
                hpA === 0 ? 'Shattered!' : `-${(tb.beaconHp ?? 0) - hpA} HP`
              }`
            );
          }
        }
      }
    }
    return {
      x: targetX,
      y: targetY,
      kind: 'POD',
      title: `${ability.name} → Volatile Pod`,
      headline: kills > 0 ? `Chain Blast · ${kills} Lethal` : 'Chain Blast (+2 AoE + Push)',
      isLethal: kills > 0,
      lethalCount: kills,
      effects: ['Detonates + pattern (2 armor-piercing dmg + 1-tile push)'],
      secondaryHits,
    };
  }

  if (tileBefore.terrain === 'BEACON' && (tileBefore.beaconHp ?? 0) > 0) {
    const beforeHp = tileBefore.beaconHp ?? 4;
    const afterTile = res.tiles[targetY]?.[targetX];
    const afterHp = afterTile?.terrain === 'BEACON' ? afterTile.beaconHp ?? 0 : 0;
    const dmg = Math.max(0, beforeHp - afterHp);
    return {
      x: targetX,
      y: targetY,
      kind: 'BEACON',
      title: `${ability.name} → Relay Beacon`,
      headline: afterHp === 0 ? `Shattered! (-${dmg} dmg)` : `Beacon HP ${beforeHp} → ${afterHp}`,
      isLethal: afterHp === 0,
      lethalCount: afterHp === 0 ? 1 : 0,
      effects: [`Direct Beacon damage: -${dmg}`],
      secondaryHits: [],
    };
  }

  const targetBefore = getUnitAt(unitsIn, targetX, targetY);
  if (!targetBefore) return null;

  const afterTarget = res.units.find((u) => u.id === targetBefore.id);
  const afterHp = afterTarget ? afterTarget.hp : 0;
  const totalLost = targetBefore.hp - afterHp;

  const terrainArmor = tileBefore.terrain === 'BLOSSOM' ? 1 : 0;
  const markBonus = targetBefore.marked ? 1 : 0;
  const ignoreArmor = ability.id === 'prism-bolt' || Boolean(ability.ignoreArmor);
  const effectiveArmor = ignoreArmor ? 0 : targetBefore.armor + terrainArmor;
  const strikeDmg = Math.max(1, ability.damage + markBonus - effectiveArmor);

  const effects: string[] = [];
  if (targetBefore.shielded && afterTarget && !afterTarget.shielded) {
    effects.push('Breaks Shield (absorbs initial strike)');
  } else {
    const mods: string[] = [];
    if (markBonus > 0) mods.push('Marked +1');
    if (ignoreArmor && targetBefore.armor + terrainArmor > 0) mods.push('Armor-Pierce');
    else if (effectiveArmor > 0) mods.push(`Armor -${effectiveArmor}`);
    effects.push(
      `Strike: -${strikeDmg} dmg${mods.length > 0 ? ` (${mods.join(', ')})` : ''}`
    );
  }

  let chasmKill = false;
  for (const p of res.popups) {
    if (p.text === 'Chasm Fall!') {
      chasmKill = true;
      effects.push('Chasm Fall: Instant Kill');
    } else if (p.text.startsWith('Monolith Smash')) {
      effects.push('Monolith Collision: +2 dmg');
    } else if (p.text === 'Wall Slam -1') {
      effects.push('Arena Edge Slam: +1 dmg');
    } else if (p.text === 'Beacon Slam -1') {
      effects.push('Beacon Collision: +1 dmg (chips Beacon)');
    } else if (p.text === 'Plinth Slam -1') {
      effects.push('Plinth Collision: +1 dmg');
    } else if (p.text === 'Pod Blast!') {
      effects.push('Volatile Pod Chain Blast: +2 dmg AoE');
    } else if (p.text === 'Ember Mine -3!') {
      effects.push('Triggers Ember Mine: -3 dmg + Mark');
    } else if (p.text.startsWith('Snared')) {
      effects.push('Triggers Sunpetal Snare: -1 dmg + Halted');
    } else if (p.text === 'Storm -2!') {
      effects.push('Slammed into Storm Ring: -2 dmg');
    }
  }

  if (
    afterTarget &&
    (afterTarget.x !== targetBefore.x || afterTarget.y !== targetBefore.y)
  ) {
    const destLabel = `${String.fromCharCode(65 + afterTarget.x)}${afterTarget.y + 1}`;
    const verb = ability.pullDistance ? 'Pulled' : 'Pushed';
    effects.push(`${verb} → ${destLabel}`);
  }

  if (targetBefore.intent) {
    if (afterHp === 0) {
      effects.push('Cancels telegraphed attack');
    } else if (!afterTarget?.intent) {
      effects.push('Rooted — cancels telegraphed attack');
    } else if (
      afterTarget.intent.targetX !== targetBefore.intent.targetX ||
      afterTarget.intent.targetY !== targetBefore.intent.targetY
    ) {
      const aimLabel = `${String.fromCharCode(65 + afterTarget.intent.targetX)}${
        afterTarget.intent.targetY + 1
      }`;
      effects.push(`Shifts enemy aim → ${aimLabel}`);
    }
  }

  const secondaryHits: string[] = [];
  let kills = afterHp === 0 && targetBefore.faction === 'ENEMY' ? 1 : 0;

  for (const before of unitsIn) {
    if (before.hp <= 0 || before.id === targetBefore.id) continue;
    const after = res.units.find((u) => u.id === before.id);
    const bAfterHp = after ? after.hp : 0;
    if (bAfterHp < before.hp || (before.shielded && after && !after.shielded)) {
      if (bAfterHp === 0 && before.faction === 'ENEMY') kills++;
      secondaryHits.push(
        `${before.name}: ${
          bAfterHp === 0
            ? 'Dismantled!'
            : before.shielded && !after?.shielded
            ? 'Shield Broken'
            : `-${before.hp - bAfterHp} HP (${bAfterHp}/${before.maxHp})`
        }`
      );
    }
  }

  const headline = chasmKill
    ? `Chasm Kill (${targetBefore.hp} → 0 HP)`
    : afterHp === 0
    ? `Dismantled! -${totalLost} dmg (${targetBefore.hp} → 0 HP)`
    : targetBefore.shielded && !afterTarget?.shielded && totalLost === 0
    ? 'Shield Broken'
    : `-${totalLost} dmg (${targetBefore.hp} → ${afterHp} HP)`;

  return {
    x: targetX,
    y: targetY,
    kind: 'ATTACK',
    title: `${ability.name} → ${targetBefore.name}`,
    headline,
    isLethal: kills > 0,
    lethalCount: kills,
    effects,
    secondaryHits,
  };
}

export interface MoveStrikeTargetPreview {
  x: number;
  y: number;
  targetName: string;
  kind: AbilityHoverPreview['kind'];
  headline: string;
  isLethal: boolean;
  hasCollision: boolean;
}

export interface MoveTilePreview {
  moveX: number;
  moveY: number;
  abilityName: string;
  tileNotes: string[];
  targets: MoveStrikeTargetPreview[];
  bestTarget?: MoveStrikeTargetPreview;
}

export function previewMoveAndStrikeOptions(
  moverId: string,
  moveX: number,
  moveY: number,
  preferredAbility: AbilitySpec | null,
  unitsIn: Unit[],
  tilesIn: Tile[][],
  ep: number,
  turn = 1,
  mutatorId?: SectorMutatorId
): MoveTilePreview | null {
  const mover = unitsIn.find((u) => u.id === moverId && u.hp > 0);
  const destTile = tilesIn[moveY]?.[moveX];
  if (!mover || !destTile) return null;

  const tileNotes: string[] = [];
  if (destTile.terrain === 'BLOSSOM') {
    tileNotes.push(
      mutatorId === 'BLOOM_SPORE_SURGE'
        ? 'Blossom: +1 Armor & +2 HP / turn'
        : 'Blossom: +1 Armor & +1 HP / turn'
    );
  } else if (destTile.terrain === 'THICKET') {
    tileNotes.push('Thicket: Dense brush (2 Move cost to enter)');
  } else if (destTile.terrain === 'HIGH_GROUND') {
    tileNotes.push('High Ground: +1 Attack Range from elevation');
  } else if (destTile.terrain === 'CONDUIT') {
    tileNotes.push(
      mutatorId === 'OVERCHARGED_CONDUITS'
        ? 'Conduit: +2 EP / turn'
        : 'Conduit: +1 EP / turn'
    );
  }
  if (destTile.hasFlag && !mover.carryingFlag) {
    tileNotes.push('Seizes Vault Core!');
  }
  if (destTile.terrain === 'EXTRACT_ZONE' && mover.carryingFlag) {
    tileNotes.push('Extracts Core — Instant Victory!');
  }
  if (isZoneTerrain(destTile.terrain) && destTile.zoneOwner !== 'PLAYER') {
    const letter =
      destTile.terrain === 'ZONE_A'
        ? 'A'
        : destTile.terrain === 'ZONE_B'
        ? 'B'
        : 'C';
    tileNotes.push(`Claims Zone ${letter}`);
  }
  if (destTile.trap === 'EMBER_MINE') {
    tileNotes.push('Warning: Armed Ember Mine (-3 dmg)');
  } else if (destTile.trap === 'ROOT_SNARE') {
    tileNotes.push('Warning: Armed Sunpetal Snare (Roots)');
  }
  if (destTile.stormState === 'ACTIVE') {
    tileNotes.push('Hazard: Active Storm (-2 dmg)');
  } else if (destTile.stormState === 'WARNING') {
    tileNotes.push('Caution: Storm closes next turn');
  }
  if (destTile.hazardWarning === 'RIFT_OPEN') {
    tileNotes.push('Mutator: Opens into Chasm next turn');
  } else if (destTile.hazardWarning === 'ASH_SQUALL') {
    tileNotes.push('Mutator: Ash Squall next turn (-1 · West)');
  } else if (destTile.hazardWarning === 'CONDUIT_SURGE') {
    tileNotes.push('Mutator: Arc Surge next turn (-1 · Push)');
  } else if (destTile.hazardWarning === 'SPORE_POD') {
    tileNotes.push('Mutator: Sprouts Volatile Pod next turn');
  }

  const chosenAbility =
    !mover.hasActed &&
    (preferredAbility && ep >= preferredAbility.epCost
      ? preferredAbility
      : mover.abilities.find((ab) => ep >= ab.epCost) ?? null);

  if (!chosenAbility || chosenAbility.placeTrap || chosenAbility.healAmount) {
    return {
      moveX,
      moveY,
      abilityName: chosenAbility ? chosenAbility.name : 'Move Only',
      tileNotes,
      targets: [],
    };
  }

  const virtualUnits = unitsIn.map((u) =>
    u.id === mover.id ? { ...u, x: moveX, y: moveY, hasActed: false } : { ...u }
  );
  const virtualMover = virtualUnits.find((u) => u.id === mover.id)!;
  const targetCoords = getTargetableTiles(
    virtualMover,
    chosenAbility,
    tilesIn,
    virtualUnits,
    mutatorId
  );

  const targets: MoveStrikeTargetPreview[] = [];
  for (const coord of targetCoords) {
    const preview = previewPlayerAbilityHover(
      mover.id,
      chosenAbility,
      coord.x,
      coord.y,
      virtualUnits,
      tilesIn,
      turn
    );
    if (!preview) continue;
    const occ = getUnitAt(virtualUnits, coord.x, coord.y);
    const targetName =
      occ?.name ??
      (tilesIn[coord.y]?.[coord.x]?.terrain === 'VOLATILE_POD'
        ? 'Volatile Pod'
        : tilesIn[coord.y]?.[coord.x]?.terrain === 'BEACON'
        ? 'Relay Beacon'
        : `${String.fromCharCode(65 + coord.x)}${coord.y + 1}`);

    const hasCollision = preview.effects.some(
      (eff) =>
        eff.includes('Collision') ||
        eff.includes('Slam') ||
        eff.includes('Chasm') ||
        eff.includes('Ember Mine') ||
        eff.includes('Snare') ||
        eff.includes('Storm') ||
        eff.includes('Pod')
    );
    targets.push({
      x: coord.x,
      y: coord.y,
      targetName,
      kind: preview.kind,
      headline: preview.headline,
      isLethal: preview.isLethal,
      hasCollision,
    });
  }

  targets.sort((a, b) => {
    if (a.isLethal !== b.isLethal) return a.isLethal ? -1 : 1;
    if (a.hasCollision !== b.hasCollision) return a.hasCollision ? -1 : 1;
    return 0;
  });

  return {
    moveX,
    moveY,
    abilityName: chosenAbility.name,
    tileNotes,
    targets,
    bestTarget: targets[0],
  };
}

export interface BoardComboHighlight {
  x: number;
  y: number;
  hazardX?: number;
  hazardY?: number;
  kind: 'LETHAL' | 'COLLISION' | 'POD' | 'MARKED';
  badge: string;
  summary: string;
}

export function findBoardComboHighlights(
  unitsIn: Unit[],
  tilesIn: Tile[][],
  selectedUnitId: string | null,
  ep: number,
  mutatorId?: SectorMutatorId
): BoardComboHighlight[] {
  const readyPlayers = unitsIn.filter(
    (u) => u.faction === 'PLAYER' && u.hp > 0 && !u.hasActed
  );
  if (readyPlayers.length === 0) return [];

  // Order selected unit first so its combos take visual precedence
  const orderedPlayers = [...readyPlayers].sort((a, b) =>
    a.id === selectedUnitId ? -1 : b.id === selectedUnitId ? 1 : 0
  );

  const byCoord = new Map<string, BoardComboHighlight>();
  const rank = (kind: BoardComboHighlight['kind']) =>
    kind === 'LETHAL' ? 4 : kind === 'POD' ? 3 : kind === 'COLLISION' ? 2 : 1;

  const setCandidate = (cand: BoardComboHighlight) => {
    const key = `${cand.x},${cand.y}`;
    const existing = byCoord.get(key);
    if (!existing || rank(cand.kind) > rank(existing.kind)) {
      byCoord.set(key, cand);
    }
  };

  for (const player of orderedPlayers) {
    const positions = [
      { x: player.x, y: player.y },
      ...(!player.hasMoved && !player.rooted
        ? getReachableTiles(player, tilesIn, unitsIn)
        : []),
    ];

    for (const ab of player.abilities) {
      if (ab.epCost > ep || ab.placeTrap || ab.healAmount || ab.environmentEffect) continue;

      // 1. Check enemies for collision / chasm / trap / marked synergies
      for (const enemy of unitsIn) {
        if (enemy.faction !== 'ENEMY' || enemy.hp <= 0) continue;

        let canReach = false;
        let sampleOrigin: GridCoord | null = null;
        for (const pos of positions) {
          const effMax = getEffectiveAbilityRange(
            ab.maxRange,
            mutatorId,
            tilesIn[pos.y]?.[pos.x]?.terrain
          );
          const d = boardDistance(isHexBoard(tilesIn), pos.x, pos.y, enemy.x, enemy.y);
          if (d >= ab.minRange && d <= effMax) {
            canReach = true;
            sampleOrigin = pos;
            break;
          }
        }
        if (!canReach || !sampleOrigin) continue;

        if ((ab.pushDistance ?? 0) > 0 || (ab.pullDistance ?? 0) > 0) {
          const isPull = (ab.pullDistance ?? 0) > 0 && ab.pushDistance === 0;
          const dist = isPull ? ab.pullDistance ?? 1 : ab.pushDistance;
          for (const pos of positions) {
            const effMax = getEffectiveAbilityRange(
              ab.maxRange,
              mutatorId,
              tilesIn[pos.y]?.[pos.x]?.terrain
            );
            const d = boardDistance(isHexBoard(tilesIn), pos.x, pos.y, enemy.x, enemy.y);
            if (d < ab.minRange || d > effMax) continue;
            const vec = isPull
              ? computePullVector(pos.x, pos.y, enemy.x, enemy.y, isHexBoard(tilesIn))
              : computePushVector(pos.x, pos.y, enemy.x, enemy.y, isHexBoard(tilesIn));
            const pushRes = previewPush(enemy, vec.x, vec.y, dist, tilesIn, unitsIn);
            const destTile = tilesIn[pushRes.finalY]?.[pushRes.finalX];

            if (pushRes.instantKill) {
              setCandidate({
                x: enemy.x,
                y: enemy.y,
                hazardX: pushRes.collisionCoord?.x,
                hazardY: pushRes.collisionCoord?.y,
                kind: 'LETHAL',
                badge: 'CHASM',
                summary: `${player.name} (${ab.name}) drops ${enemy.name} into Chasm`,
              });
              break;
            }
            if (pushRes.collisionType === 'VOLATILE_POD') {
              setCandidate({
                x: enemy.x,
                y: enemy.y,
                hazardX: pushRes.collisionCoord?.x,
                hazardY: pushRes.collisionCoord?.y,
                kind: 'POD',
                badge: 'POD SLAM',
                summary: `${player.name} slams ${enemy.name} into Volatile Pod`,
              });
              break;
            }
            if (destTile?.trap === 'EMBER_MINE') {
              setCandidate({
                x: enemy.x,
                y: enemy.y,
                hazardX: destTile.x,
                hazardY: destTile.y,
                kind: 'COLLISION',
                badge: 'MINE +3',
                summary: `${player.name} shoves ${enemy.name} onto Ember Mine`,
              });
              break;
            }
            if (destTile?.trap === 'ROOT_SNARE') {
              setCandidate({
                x: enemy.x,
                y: enemy.y,
                hazardX: destTile.x,
                hazardY: destTile.y,
                kind: 'COLLISION',
                badge: 'SNARE',
                summary: `${player.name} shoves ${enemy.name} into Sunpetal Snare`,
              });
              break;
            }
            if (
              pushRes.collisionType === 'MONOLITH' ||
              pushRes.collisionType === 'UNIT' ||
              pushRes.collisionType === 'BEACON'
            ) {
              setCandidate({
                x: enemy.x,
                y: enemy.y,
                hazardX: pushRes.collisionCoord?.x,
                hazardY: pushRes.collisionCoord?.y,
                kind: 'COLLISION',
                badge:
                  pushRes.collisionType === 'MONOLITH'
                    ? 'WALL +2'
                    : pushRes.collisionType === 'BEACON'
                    ? 'BEACON'
                    : 'BUMP +1',
                summary: `${player.name} lines up ${ab.name} collision`,
              });
              break;
            }
            if (destTile?.stormState === 'ACTIVE' || destTile?.hazardWarning) {
              setCandidate({
                x: enemy.x,
                y: enemy.y,
                hazardX: destTile.x,
                hazardY: destTile.y,
                kind: 'COLLISION',
                badge: destTile.stormState === 'ACTIVE' ? 'STORM' : 'HAZARD',
                summary: `${player.name} knocks ${enemy.name} into hazard zone`,
              });
              break;
            }
          }
        }

        if (enemy.marked) {
          setCandidate({
            x: enemy.x,
            y: enemy.y,
            kind: 'MARKED',
            badge: 'MARK +1',
            summary: `${enemy.name} is Marked (+1 dmg on ${player.name}'s ${ab.name})`,
          });
        }
      }

      // 2. Check Volatile Pods next to enemies or Beacons
      for (let py = 0; py < GRID_ROWS; py++) {
        for (let px = 0; px < GRID_COLS; px++) {
          if (tilesIn[py]?.[px]?.terrain !== 'VOLATILE_POD') continue;
          const reachableByPlayer = positions.some((pos) => {
            const effMax = getEffectiveAbilityRange(
              ab.maxRange,
              mutatorId,
              tilesIn[pos.y]?.[pos.x]?.terrain
            );
            const d = boardDistance(isHexBoard(tilesIn), pos.x, pos.y, px, py);
            return d >= ab.minRange && d <= effMax;
          });
          if (!reachableByPlayer) continue;

          let blastTargets = 0;
          for (const { x: ax, y: ay } of boardNeighbors(isHexBoard(tilesIn), px, py)) {
            if (!inBounds(ax, ay)) continue;
            const occ = getUnitAt(unitsIn, ax, ay);
            if (occ && occ.faction === 'ENEMY') blastTargets++;
            if (tilesIn[ay][ax].terrain === 'BEACON' && (tilesIn[ay][ax].beaconHp ?? 0) > 0) {
              blastTargets++;
            }
          }
          if (blastTargets >= 1) {
            setCandidate({
              x: px,
              y: py,
              kind: 'POD',
              badge: blastTargets > 1 ? `POD ×${blastTargets}` : 'POD HIT',
              summary: `Detonate Pod to blast ${blastTargets} adjacent target${blastTargets > 1 ? 's' : ''}`,
            });
          }
        }
      }
    }
  }

  return Array.from(byCoord.values());
}

export function resolveMutatorTurnShift(
  unitsIn: Unit[],
  tilesIn: Tile[][],
  mutatorId: SectorMutatorId | undefined,
  nextTurn: number,
  seed: number
): {
  units: Unit[];
  tiles: Tile[][];
  popups: FloatingPopup[];
  events: CombatEvent[];
  banterCues: BanterCue[];
  bonusEp: number;
  enemyKills: number;
} {
  const units = unitsIn.map((u) => ({ ...u }));
  const tiles = tilesIn.map((row) => row.map((t) => ({ ...t })));
  const popups: FloatingPopup[] = [];
  const events: CombatEvent[] = [];
  const banterCues: BanterCue[] = [];
  let bonusEp = 0;
  let enemyKills = 0;

  if (!mutatorId) {
    return { units, tiles, popups, events, banterCues, bonusEp, enemyKills };
  }

  // On odd turns (Turn 3, 5): seal old temporary rifts from SHIFTING_RIFT_TILES and telegraph next wave
  if (nextTurn % 2 === 1) {
    if (mutatorId === 'SHIFTING_RIFT_TILES') {
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const t = tiles[y]?.[x];
          if (t && t.tempRiftOpened && t.terrain === 'CHASM') {
            t.terrain = 'PLAIN';
            t.tempRiftOpened = false;
          }
        }
      }
    }
    telegraphMutatorHazards(tiles, mutatorId, nextTurn, seed);
    return { units, tiles, popups, events, banterCues, bonusEp, enemyKills };
  }

  // Even turns (Turn 2, 4, ...): Trigger warned hazards!
  if (mutatorId === 'SOLAR_FLARE') {
    bonusEp += 1;
    events.push({
      id: makeId('evt'),
      turn: nextTurn,
      text: `Solar Flare Turn ${nextTurn}: Squad gained +1 Bonus EP! Open Plain stone scorches exposed units (-1 HP).`,
      tone: 'objective',
    });
    for (const u of units) {
      if (u.hp <= 0) continue;
      const t = tiles[u.y]?.[u.x];
      if (t && t.terrain === 'PLAIN') {
        if (u.shielded) {
          u.shielded = false;
          popups.push({ id: makeId('pop'), x: u.x, y: u.y, text: 'Flare! Shield', tone: 'shield' });
        } else {
          u.hp = Math.max(0, u.hp - 1);
          popups.push({ id: makeId('pop'), x: u.x, y: u.y, text: 'Flare -1', tone: 'damage' });
          if (u.hp === 0) {
            if (u.faction === 'ENEMY') enemyKills++;
            u.intent = null;
            handleCarrierDroppedFlag(u, tiles, popups, events, nextTurn);
          } else {
            banterCues.push({ unitId: u.id, x: u.x, y: u.y, trigger: 'TAKING_DAMAGE' });
          }
        }
      }
    }
  } else if (mutatorId === 'SHIFTING_RIFT_TILES') {
    const dirs = [
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 0],
    ];
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = tiles[y]?.[x];
        if (!t || t.hazardWarning !== 'RIFT_OPEN') continue;
        t.hazardWarning = undefined;
        t.terrain = 'CHASM';
        t.tempRiftOpened = true;
        t.trap = undefined;
        t.trapOwner = undefined;
        popups.push({ id: makeId('pop'), x, y, text: 'Rift Opens!', tone: 'destroy' });

        const occ = getUnitAt(units, x, y);
        if (occ) {
          let safeNeighbor: GridCoord | null = null;
          for (const [dx, dy] of dirs) {
            const nx = x + dx;
            const ny = y + dy;
            if (
              inBounds(nx, ny) &&
              isWalkableTerrain(tiles[ny][nx].terrain) &&
              !getUnitAt(units, nx, ny)
            ) {
              safeNeighbor = { x: nx, y: ny };
              break;
            }
          }
          if (safeNeighbor) {
            occ.x = safeNeighbor.x;
            occ.y = safeNeighbor.y;
            occ.hp = Math.max(0, occ.hp - 2);
            popups.push({
              id: makeId('pop'),
              x: occ.x,
              y: occ.y,
              text: 'Rift Shock -2',
              tone: 'damage',
            });
          } else {
            occ.hp = 0;
            popups.push({ id: makeId('pop'), x, y, text: 'Rift Fall!', tone: 'destroy' });
          }
          if (occ.hp === 0) {
            if (occ.faction === 'ENEMY') enemyKills++;
            occ.intent = null;
            handleCarrierDroppedFlag(occ, tiles, popups, events, nextTurn);
          }
        }
      }
    }
    events.push({
      id: makeId('evt'),
      turn: nextTurn,
      text: `Shifting Rift Tiles split open across warned fissures!`,
      tone: 'objective',
    });
  } else if (mutatorId === 'BLOOM_SPORE_SURGE') {
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = tiles[y]?.[x];
        if (!t || t.hazardWarning !== 'SPORE_POD') continue;
        t.hazardWarning = undefined;
        const occ = getUnitAt(units, x, y);
        if (!occ && isWalkableTerrain(t.terrain) && !t.hasFlag) {
          t.terrain = 'VOLATILE_POD';
          t.trap = undefined;
          popups.push({ id: makeId('pop'), x, y, text: 'Spore Pod!', tone: 'push' });
        } else if (occ) {
          t.terrain = 'BLOSSOM';
          popups.push({ id: makeId('pop'), x, y, text: 'Spore Bloom!', tone: 'heal' });
        }
      }
    }
    events.push({
      id: makeId('evt'),
      turn: nextTurn,
      text: `Bloom Spore Surge sprouted fresh Volatile Pods across the arena!`,
      tone: 'objective',
    });
  } else if (mutatorId === 'ASH_WINDS') {
    const triggeredUnits = units.filter(
      (u) => u.hp > 0 && tiles[u.y]?.[u.x]?.hazardWarning === 'ASH_SQUALL'
    );
    for (const u of triggeredUnits) {
      if (u.hp <= 0) continue;
      if (u.shielded) {
        u.shielded = false;
        popups.push({ id: makeId('pop'), x: u.x, y: u.y, text: 'Squall! Shield', tone: 'shield' });
      } else {
        u.hp = Math.max(0, u.hp - 1);
        popups.push({ id: makeId('pop'), x: u.x, y: u.y, text: 'Squall -1', tone: 'damage' });
      }
      if (u.hp > 0) {
        const pushRes = previewPush(u, -1, 0, 1, tiles, units);
        u.x = pushRes.finalX;
        u.y = pushRes.finalY;
        if (pushRes.instantKill) {
          u.hp = 0;
          popups.push({ id: makeId('pop'), x: u.x, y: u.y, text: 'Gale Chasm!', tone: 'destroy' });
        }
      }
      if (u.hp === 0) {
        if (u.faction === 'ENEMY') enemyKills++;
        u.intent = null;
        handleCarrierDroppedFlag(u, tiles, popups, events, nextTurn);
      }
    }
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (tiles[y]?.[x]?.hazardWarning === 'ASH_SQUALL') {
          tiles[y][x].hazardWarning = undefined;
        }
      }
    }
    events.push({
      id: makeId('evt'),
      turn: nextTurn,
      text: `Ash Winds swept warned lanes (-1 dmg + pushed West)!`,
      tone: 'objective',
    });
  } else if (mutatorId === 'OVERCHARGED_CONDUITS') {
    const conduits: GridCoord[] = [];
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const t = tiles[y]?.[x];
        if (t?.terrain === 'CONDUIT') conduits.push({ x, y });
        if (t?.hazardWarning === 'CONDUIT_SURGE') t.hazardWarning = undefined;
      }
    }
    for (const c of conduits) {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (const [dx, dy] of dirs) {
        const tx = c.x + dx;
        const ty = c.y + dy;
        const occ = getUnitAt(units, tx, ty);
        if (!occ || occ.hp <= 0) continue;
        if (occ.shielded) {
          occ.shielded = false;
          popups.push({ id: makeId('pop'), x: tx, y: ty, text: 'Arc! Shield', tone: 'shield' });
        } else {
          occ.hp = Math.max(0, occ.hp - 1);
          popups.push({ id: makeId('pop'), x: tx, y: ty, text: 'Arc Surge -1', tone: 'push' });
          if (occ.hp > 0) {
            const pushRes = previewPush(occ, dx, dy, 1, tiles, units);
            occ.x = pushRes.finalX;
            occ.y = pushRes.finalY;
            if (pushRes.instantKill) occ.hp = 0;
          }
          if (occ.hp === 0) {
            if (occ.faction === 'ENEMY') enemyKills++;
            occ.intent = null;
            handleCarrierDroppedFlag(occ, tiles, popups, events, nextTurn);
          }
        }
      }
    }
    events.push({
      id: makeId('evt'),
      turn: nextTurn,
      text: `Overcharged Conduits discharged a 1-tile Arc Surge (-1 dmg + push)!`,
      tone: 'objective',
    });
  }

  return {
    units: units.filter((u) => u.hp > 0),
    tiles,
    popups,
    events,
    banterCues,
    bonusEp,
    enemyKills,
  };
}

export function computeBossSplashCoords(
  attackerX: number,
  attackerY: number,
  targetX: number,
  targetY: number,
  pattern: BossSplashPattern
): GridCoord[] {
  const candidates: GridCoord[] = [];
  if (pattern === 'LINE_3') {
    const dx = targetX - attackerX;
    const dy = targetY - attackerY;
    if (Math.abs(dx) >= Math.abs(dy)) {
      candidates.push({ x: targetX, y: targetY - 1 }, { x: targetX, y: targetY + 1 });
    } else {
      candidates.push({ x: targetX - 1, y: targetY }, { x: targetX + 1, y: targetY });
    }
  } else if (pattern === 'CROSS_4') {
    candidates.push(
      { x: targetX + 1, y: targetY },
      { x: targetX - 1, y: targetY },
      { x: targetX, y: targetY + 1 },
      { x: targetX, y: targetY - 1 }
    );
  } else {
    // NOVA_8: 4 orthogonal + 2 flanking diagonals around target
    candidates.push(
      { x: targetX + 1, y: targetY },
      { x: targetX - 1, y: targetY },
      { x: targetX, y: targetY + 1 },
      { x: targetX, y: targetY - 1 },
      { x: targetX - 1, y: targetY - 1 },
      { x: targetX - 1, y: targetY + 1 }
    );
  }

  const seen = new Set<string>([`${targetX},${targetY}`, `${attackerX},${attackerY}`]);
  const valid: GridCoord[] = [];
  for (const c of candidates) {
    const key = `${c.x},${c.y}`;
    if (inBounds(c.x, c.y) && !seen.has(key)) {
      seen.add(key);
      valid.push(c);
    }
  }
  return valid;
}

export function executeSingleEnemyIntent(
  enemyId: string,
  unitsIn: Unit[],
  tilesIn: Tile[][],
  turn: number
): {
  units: Unit[];
  tiles: Tile[][];
  popups: FloatingPopup[];
  events: CombatEvent[];
  banterCues: BanterCue[];
} {
  const units = unitsIn.map((u) => ({ ...u }));
  const tiles = tilesIn.map((row) => row.map((t) => ({ ...t })));
  const popups: FloatingPopup[] = [];
  const events: CombatEvent[] = [];
  const banterCues: BanterCue[] = [];

  const enemy = units.find((u) => u.id === enemyId);
  if (!enemy || enemy.hp <= 0 || !enemy.intent) {
    return { units, tiles, popups, events, banterCues };
  }

  const { targetX, targetY, damage, pushDistance, label, splashCoords = [] } = enemy.intent;
  enemy.intent = null;

  const impactPoints: Array<{ x: number; y: number; isSplash: boolean }> = [
    { x: targetX, y: targetY, isSplash: false },
  ];
  for (const sc of splashCoords) {
    if (!impactPoints.some((p) => p.x === sc.x && p.y === sc.y)) {
      impactPoints.push({ x: sc.x, y: sc.y, isSplash: true });
    }
  }

  let anyHit = false;
  for (const pt of impactPoints) {
    if (!inBounds(pt.x, pt.y)) {
      if (!pt.isSplash) {
        popups.push({
          id: makeId('pop'),
          x: enemy.x,
          y: enemy.y,
          text: 'Missed!',
          tone: 'push',
        });
        events.push({
          id: makeId('evt'),
          turn,
          text: `${enemy.name}'s ${label} missed off the edge.`,
          tone: 'neutral',
        });
      }
      continue;
    }

    const tileDmg = pt.isSplash
      ? enemy.bossId === 'PRISM_ARCHON'
        ? damage
        : Math.max(1, damage - 1)
      : damage;

    const tile = tiles[pt.y][pt.x];
    const occupant = getUnitAt(units, pt.x, pt.y);

    if (tile.terrain === 'VOLATILE_POD') {
      anyHit = true;
      detonateVolatilePod(pt.x, pt.y, units, tiles, turn, popups, events);
      continue;
    }

    if (tile.terrain === 'SHRINE' && (tile.shrineHp ?? 0) > 0) {
      anyHit = true;
      if (tile.shrineShielded) {
        tile.shrineShielded = false;
        popups.push({
          id: makeId('pop'),
          x: pt.x,
          y: pt.y,
          text: 'Shield Blocked!',
          tone: 'shield',
        });
        events.push({
          id: makeId('evt'),
          turn,
          text: `Sunpetal Shield absorbed ${enemy.name}'s ${label} on the Sanctuary Plinth.`,
          tone: 'objective',
        });
      } else {
        tile.shrineHp = Math.max(0, (tile.shrineHp ?? 4) - tileDmg);
        popups.push({
          id: makeId('pop'),
          x: pt.x,
          y: pt.y,
          text: `Plinth -${tileDmg}`,
          tone: 'damage',
        });
        events.push({
          id: makeId('evt'),
          turn,
          text: `${enemy.name} struck a Sanctuary Plinth for ${tileDmg} dmg!`,
          tone: 'enemy',
        });
        if (!pt.isSplash && tileDmg >= 3) {
          banterCues.push({
            unitId: enemy.id,
            x: enemy.x,
            y: enemy.y,
            trigger: 'CRITICAL_ATTACK',
          });
        }
      }
      continue;
    }

    if (occupant) {
      anyHit = true;
      if (occupant.shielded) {
        occupant.shielded = false;
        popups.push({
          id: makeId('pop'),
          x: pt.x,
          y: pt.y,
          text: 'Shield Blocked!',
          tone: 'shield',
        });
        events.push({
          id: makeId('evt'),
          turn,
          text: `${occupant.name}'s shield blocked ${enemy.name}'s ${label}.`,
          tone: 'player',
        });
        banterCues.push({
          unitId: occupant.id,
          x: occupant.x,
          y: occupant.y,
          trigger: 'SUPPORT_OR_TRAP',
        });
      } else {
        const coverArmor = tile.terrain === 'BLOSSOM' ? 1 : 0;
        const dmg = Math.max(1, tileDmg - occupant.armor - coverArmor);
        occupant.hp = Math.max(0, occupant.hp - dmg);
        popups.push({
          id: makeId('pop'),
          x: pt.x,
          y: pt.y,
          text: pt.isSplash ? `Splash -${dmg}` : `-${dmg}`,
          tone: 'damage',
        });
        events.push({
          id: makeId('evt'),
          turn,
          text: `${enemy.name}'s ${label}${pt.isSplash ? ' (splash)' : ''} hit ${occupant.name} for ${dmg} dmg.`,
          tone: occupant.faction === 'ENEMY' ? 'player' : 'enemy',
        });

        const activePush = pt.isSplash ? 0 : pushDistance;
        if (occupant.hp > 0 && activePush > 0) {
          const vec = computePushVector(enemy.x, enemy.y, occupant.x, occupant.y, isHexBoard(tiles));
          const pushRes = previewPush(occupant, vec.x, vec.y, activePush, tiles, units);
          occupant.x = pushRes.finalX;
          occupant.y = pushRes.finalY;
          if (pushRes.instantKill) {
            occupant.hp = 0;
          } else if (pushRes.collisionType === 'VOLATILE_POD' && pushRes.collisionCoord) {
            detonateVolatilePod(
              pushRes.collisionCoord.x,
              pushRes.collisionCoord.y,
              units,
              tiles,
              turn,
              popups,
              events
            );
          } else {
            applyTileEntryEffects(
              occupant,
              tiles[occupant.y][occupant.x],
              tiles,
              turn,
              popups,
              events,
              banterCues,
              true
            );
          }
        }

        if (occupant.hp <= 0) {
          handleCarrierDroppedFlag(occupant, tiles, popups, events, turn);
        }

        if (occupant.hp > 0 && dmg > 0 && !banterCues.some((c) => c.unitId === occupant.id)) {
          banterCues.push({
            unitId: occupant.id,
            x: occupant.x,
            y: occupant.y,
            trigger: 'TAKING_DAMAGE',
          });
        }
        if (!pt.isSplash && (dmg >= 3 || occupant.hp === 0)) {
          banterCues.push({
            unitId: enemy.id,
            x: enemy.x,
            y: enemy.y,
            trigger: 'CRITICAL_ATTACK',
          });
        }
      }
    }
  }

  if (!anyHit && inBounds(targetX, targetY)) {
    popups.push({
      id: makeId('pop'),
      x: targetX,
      y: targetY,
      text: 'Whiffed',
      tone: 'neutral' as unknown as 'push',
    });
    events.push({
      id: makeId('evt'),
      turn,
      text: `${enemy.name}'s ${label} hit empty stone.`,
      tone: 'neutral',
    });
  }

  return {
    units: units.filter((u) => u.hp > 0),
    tiles,
    popups,
    events,
    banterCues,
  };
}

export function totalShrineHp(tiles: Tile[][]): number {
  let sum = 0;
  for (const row of tiles) {
    for (const t of row) {
      if (t.terrain === 'SHRINE') {
        sum += t.shrineHp ?? 0;
      }
    }
  }
  return sum;
}

export function totalBeaconHp(tiles: Tile[][]): number {
  let sum = 0;
  for (const row of tiles) {
    for (const t of row) {
      if (t.terrain === 'BEACON') {
        sum += t.beaconHp ?? 0;
      }
    }
  }
  return sum;
}

export function countActiveBeacons(tiles: Tile[][]): { alive: number; total: number } {
  let alive = 0;
  let total = 0;
  for (const row of tiles) {
    for (const t of row) {
      if (t.terrain === 'BEACON' || (t.beaconMaxHp ?? 0) > 0) {
        total++;
        if (t.terrain === 'BEACON' && (t.beaconHp ?? 0) > 0) alive++;
      }
    }
  }
  return { alive, total };
}

export function countControlledZones(tiles: Tile[][]): {
  player: number;
  enemy: number;
  neutral: number;
  total: number;
  owners: Record<'A' | 'B' | 'C', Faction | 'NEUTRAL' | null>;
} {
  let player = 0;
  let enemy = 0;
  let neutral = 0;
  let total = 0;
  const owners: Record<'A' | 'B' | 'C', Faction | 'NEUTRAL' | null> = {
    A: null,
    B: null,
    C: null,
  };
  for (const row of tiles) {
    for (const t of row) {
      if (isZoneTerrain(t.terrain)) {
        total++;
        const owner = t.zoneOwner ?? 'NEUTRAL';
        if (owner === 'PLAYER') player++;
        else if (owner === 'ENEMY') enemy++;
        else neutral++;
        if (t.terrain === 'ZONE_A') owners.A = owner;
        if (t.terrain === 'ZONE_B') owners.B = owner;
        if (t.terrain === 'ZONE_C') owners.C = owner;
      }
    }
  }
  return { player, enemy, neutral, total, owners };
}

export function getFlagStatus(
  units: Unit[],
  tiles: Tile[][]
): {
  carrier: Unit | null;
  flagCoord: GridCoord | null;
  extracted: boolean;
} {
  const carrier =
    units.find((u) => u.faction === 'PLAYER' && u.hp > 0 && u.carryingFlag) ?? null;
  if (carrier) {
    const onExtract = tiles[carrier.y]?.[carrier.x]?.terrain === 'EXTRACT_ZONE';
    return {
      carrier,
      flagCoord: { x: carrier.x, y: carrier.y },
      extracted: onExtract,
    };
  }
  for (const row of tiles) {
    for (const t of row) {
      if (t.hasFlag) {
        return {
          carrier: null,
          flagCoord: { x: t.x, y: t.y },
          extracted: false,
        };
      }
    }
  }
  return { carrier: null, flagCoord: null, extracted: false };
}

export function getConvoyStatus(
  units: Unit[],
  tiles: Tile[][]
): {
  convoy: Unit | null;
  extracted: boolean;
  hp: number;
  maxHp: number;
} {
  const convoy = units.find((u) => u.isConvoy && u.hp > 0) ?? null;
  if (!convoy) {
    return { convoy: null, extracted: false, hp: 0, maxHp: 9 };
  }
  const onExtract = tiles[convoy.y]?.[convoy.x]?.terrain === 'EXTRACT_ZONE';
  return {
    convoy,
    extracted: onExtract,
    hp: convoy.hp,
    maxHp: convoy.maxHp,
  };
}

export function applyBattleRoyaleStormDamage(
  unitsIn: Unit[],
  tiles: Tile[][],
  turn: number
): {
  units: Unit[];
  tiles: Tile[][];
  popups: FloatingPopup[];
  events: CombatEvent[];
  banterCues: BanterCue[];
  enemyKills: number;
} {
  const units = unitsIn.map((u) => ({ ...u }));
  const nextTiles = tiles.map((row) => row.map((t) => ({ ...t })));
  const popups: FloatingPopup[] = [];
  const events: CombatEvent[] = [];
  const banterCues: BanterCue[] = [];
  let enemyKills = 0;

  for (const u of units) {
    if (u.hp <= 0) continue;
    const tile = nextTiles[u.y]?.[u.x];
    if (!tile || tile.stormState !== 'ACTIVE') continue;

    if (u.shielded) {
      u.shielded = false;
      popups.push({
        id: makeId('pop'),
        x: u.x,
        y: u.y,
        text: 'Storm! Shield Lost',
        tone: 'shield',
      });
    } else {
      u.hp = Math.max(0, u.hp - 2);
      popups.push({
        id: makeId('pop'),
        x: u.x,
        y: u.y,
        text: 'Storm -2',
        tone: 'damage',
      });
      if (u.hp === 0) {
        if (u.faction === 'ENEMY') enemyKills++;
        u.intent = null;
        handleCarrierDroppedFlag(u, nextTiles, popups, events, turn);
      } else {
        banterCues.push({
          unitId: u.id,
          x: u.x,
          y: u.y,
          trigger: 'TAKING_DAMAGE',
        });
      }
    }
    events.push({
      id: makeId('evt'),
      turn,
      text: `${u.name} took Abyssal Storm damage at ${String.fromCharCode(65 + u.x)}${u.y + 1}!`,
      tone: u.faction === 'ENEMY' ? 'player' : 'enemy',
    });
  }

  return {
    units: units.filter((u) => u.hp > 0),
    tiles: nextTiles,
    popups,
    events,
    banterCues,
    enemyKills,
  };
}

export function canTameTarget(
  playerUnit: Unit,
  target: Unit,
  ep: number
): { ok: boolean; reason?: string } {
  if (playerUnit.faction !== 'PLAYER' || playerUnit.hasActed) {
    return { ok: false, reason: 'Construct has already acted.' };
  }
  if (ep < 1) {
    return { ok: false, reason: 'Requires 1 EP to Tame.' };
  }
  if (manhattan(playerUnit.x, playerUnit.y, target.x, target.y) !== 1) {
    return { ok: false, reason: 'Must be adjacent to Tame.' };
  }
  if (target.isWild) {
    return { ok: true };
  }
  if (target.isPrize) {
    if (target.hp < target.maxHp / 2) {
      return { ok: true };
    }
    return { ok: false, reason: 'Reduce Prize below half HP first.' };
  }
  return { ok: false, reason: 'Only Wild or Prize constructs can be Tamed.' };
}

export function resolveTameTarget(
  tamerId: string,
  targetId: string,
  unitsIn: Unit[],
  turn: number
): {
  units: Unit[];
  tamedUnit: Unit | null;
  popups: FloatingPopup[];
  events: CombatEvent[];
} {
  const units = unitsIn.map((u) => ({ ...u }));
  const tamer = units.find((u) => u.id === tamerId);
  const target = units.find((u) => u.id === targetId);
  const popups: FloatingPopup[] = [];
  const events: CombatEvent[] = [];

  if (!tamer || !target) {
    return { units, tamedUnit: null, popups, events };
  }

  tamer.hasActed = true;
  target.hp = 0;
  target.intent = null;

  popups.push({
    id: makeId('pop'),
    x: target.x,
    y: target.y,
    text: target.isPrize ? 'Prize Stolen!' : 'Tamed!',
    tone: 'heal',
  });

  events.push({
    id: makeId('evt'),
    turn,
    text: target.isPrize
      ? `${tamer.name} captured rival Prize ${target.name}! Clan Grudge increased.`
      : `${tamer.name} tamed wild ${target.name} for the Kennel.`,
    tone: 'objective',
  });

  return {
    units: units.filter((u) => u.hp > 0),
    tamedUnit: target,
    popups,
    events,
  };
}

export function moveAndTelegraphEnemies(
  unitsIn: Unit[],
  tiles: Tile[][],
  turn = 1,
  trapPopupsOut?: FloatingPopup[],
  trapEventsOut?: CombatEvent[],
  trapBanterOut?: BanterCue[],
  operationType: OperationType = 'DEFENSE',
  mutatorId?: SectorMutatorId,
  holdStartingPositions = false
): Unit[] {
  const units = unitsIn.map((u) => ({ ...u, rooted: false }));
  const hex = isHexBoard(tiles);

  const shrines: Array<GridCoord & { hp: number }> = [];
  const zonesToContest: GridCoord[] = [];
  let flagCoord: GridCoord | null = null;

  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      const tile = tiles[y][x];
      if (tile.terrain === 'SHRINE' && (tile.shrineHp ?? 0) > 0) {
        shrines.push({ x, y, hp: tile.shrineHp ?? 4 });
      }
      if (isZoneTerrain(tile.terrain) && tile.zoneOwner !== 'ENEMY') {
        zonesToContest.push({ x, y });
      }
      if (tile.hasFlag) {
        flagCoord = { x, y };
      }
    }
  }

  for (const enemy of units) {
    if (enemy.faction !== 'ENEMY' || enemy.hp <= 0) continue;

    const ability = enemy.abilities[0];
    const playerUnits = units.filter((u) => u.faction === 'PLAYER' && u.hp > 0);
    const convoyUnit = playerUnits.find((u) => u.isConvoy) ?? null;
    const playerTargets = playerUnits.map((u) => ({
      x: u.x,
      y: u.y,
      priority:
        operationType === 'ESCORT_CONVOY' && u.isConvoy
          ? 3.6
          : u.isConvoy
          ? 2.8
          : operationType === 'CAPTURE_FLAG' && u.carryingFlag
          ? 3.5
          : shrines.length === 0
          ? 2.2
          : enemy.clanId === 'PRISM_AERIE'
          ? 1.5
          : 1,
    }));
    const shrineTargets = shrines.map((s) => ({
      x: s.x,
      y: s.y,
      priority:
        enemy.clanId === 'CINDER_PACK'
          ? 2 + (4 - s.hp) * 0.4 // Cinder Pack targets weakest Plinth
          : 2,
    }));
    const allTargets = [...shrineTargets, ...playerTargets];

    if (allTargets.length === 0) {
      enemy.intent = null;
      continue;
    }

    const reachable = [
      { x: enemy.x, y: enemy.y },
      ...(holdStartingPositions ? [] : getReachableTiles({ ...enemy, hasMoved: false }, tiles, units)),
    ];

    const isArtilleryRetreater =
      enemy.unitClass === 'DRONE' || enemy.clanId === 'PRISM_AERIE';

    let bestPos: GridCoord = { x: enemy.x, y: enemy.y };
    let bestIntent: EnemyIntent | null = null;
    let bestScore = -Infinity;

    for (const pos of reachable) {
      const posTile = tiles[pos.y]?.[pos.x];
      const effAbilityMaxRange = getEffectiveAbilityRange(
        ability.maxRange,
        mutatorId,
        posTile?.terrain
      );
      const stormPenalty =
        posTile?.fireTurns
          ? -1000
          : posTile?.stormState === 'ACTIVE'
          ? -95
          : posTile?.stormState === 'WARNING' || posTile?.hazardWarning === 'RIFT_OPEN'
          ? -22
          : posTile?.hazardWarning
          ? -12
          : 0;
      const highGroundBonus =
        posTile?.terrain === 'HIGH_GROUND'
          ? ability.maxRange >= 2
            ? 14
            : 6
          : 0;
      const thicketPenalty = posTile?.terrain === 'THICKET' ? -4 : 0;
      const zoneBonus =
        operationType === 'ZONE_CONTROL' && posTile && isZoneTerrain(posTile.terrain)
          ? posTile.zoneOwner !== 'ENEMY'
            ? 58
            : 18
          : 0;
      const flagGuardBonus =
        operationType === 'CAPTURE_FLAG' && flagCoord
          ? Math.max(0, 14 - boardDistance(hex, pos.x, pos.y, flagCoord.x, flagCoord.y) * 3)
          : 0;
      const convoyInterceptBonus =
        operationType === 'ESCORT_CONVOY' && convoyUnit
          ? Math.max(0, 16 - boardDistance(hex, pos.x, pos.y, convoyUnit.x + 1, convoyUnit.y) * 3)
          : 0;

      const minPlayerDist = playerUnits.reduce(
        (acc, pu) => Math.min(acc, boardDistance(hex, pos.x, pos.y, pu.x, pu.y)),
        99
      );
      const retreatBonus =
        isArtilleryRetreater && effAbilityMaxRange >= 2
          ? minPlayerDist >= 2
            ? 25
            : -40
          : 0;

      // Check if any target is in attack range from pos
      for (const tgt of allTargets) {
        const dist = boardDistance(hex, pos.x, pos.y, tgt.x, tgt.y);
        if (dist >= ability.minRange && dist <= effAbilityMaxRange) {
          const score =
            100 * tgt.priority +
            retreatBonus +
            highGroundBonus +
            thicketPenalty +
            zoneBonus +
            flagGuardBonus +
            convoyInterceptBonus +
            stormPenalty -
            boardDistance(hex, enemy.x, enemy.y, pos.x, pos.y);
          if (score > bestScore) {
            bestScore = score;
            bestPos = pos;
            bestIntent = {
              targetX: tgt.x,
              targetY: tgt.y,
              damage: ability.damage,
              pushDistance: ability.pushDistance,
              label: ability.name,
            };
          }
        }
      }

      // Otherwise move closer to nearest target or contested zone
      if (bestScore < 50) {
        for (const tgt of allTargets) {
          const distToTarget = boardDistance(hex, pos.x, pos.y, tgt.x, tgt.y);
          const distToZone =
            operationType === 'ZONE_CONTROL' && zonesToContest.length > 0
              ? zonesToContest.reduce(
                  (acc, z) => Math.min(acc, boardDistance(hex, pos.x, pos.y, z.x, z.y)),
                  99
                )
              : 0;
          const score =
            -distToTarget * 10 -
            distToZone * 8 +
            tgt.priority +
            retreatBonus * 0.25 +
            highGroundBonus * 0.5 +
            thicketPenalty +
            zoneBonus +
            flagGuardBonus +
            convoyInterceptBonus +
            stormPenalty;
          if (score > bestScore) {
            bestScore = score;
            bestPos = pos;
          }
        }
      }
    }

    const moved = bestPos.x !== enemy.x || bestPos.y !== enemy.y;
    enemy.x = bestPos.x;
    enemy.y = bestPos.y;
    if (bestIntent && enemy.isBoss && enemy.splashPattern) {
      bestIntent.splashCoords = computeBossSplashCoords(
        enemy.x,
        enemy.y,
        bestIntent.targetX,
        bestIntent.targetY,
        enemy.splashPattern
      );
    }
    enemy.intent = bestIntent;

    // Trigger concealed trap or claim Control Zone upon repositioning
    const destTile = tiles[enemy.y]?.[enemy.x];
    if (moved && destTile && (destTile.trap || isZoneTerrain(destTile.terrain))) {
      const localPopups: FloatingPopup[] = [];
      const localEvents: CombatEvent[] = [];
      applyTileEntryEffects(
        enemy,
        destTile,
        tiles,
        turn,
        localPopups,
        localEvents,
        trapBanterOut
      );
      if (trapPopupsOut) trapPopupsOut.push(...localPopups);
      if (trapEventsOut) trapEventsOut.push(...localEvents);
    }
  }

  return units.filter((u) => u.hp > 0);
}

export function resolveBattlefieldFire(units: Unit[], tiles: Tile[][], turn: number) {
  const popups: FloatingPopup[] = [];
  const events: CombatEvent[] = [];
  let killsAdded = 0;
  if (!tiles.some((row) => row.some((tile) => tile.fireTurns))) {
    return { units, tiles, popups, events, killsAdded };
  }
  const nextUnits = units.map((unit) => {
    if (unit.hp <= 0 || !tiles[unit.y]?.[unit.x]?.fireTurns) return unit;
    const damage = Math.min(unit.hp, 2);
    const hp = unit.hp - damage;
    if (hp === 0 && unit.faction === 'ENEMY') killsAdded++;
    popups.push({ id: makeId('pop'), x: unit.x, y: unit.y, text: `−${damage} Fire`, tone: 'damage' });
    events.push({ id: makeId('evt'), turn, text: `${unit.name} took ${damage} fire damage.`, tone: 'objective' });
    return { ...unit, hp };
  });
  const nextTiles = tiles.map((row) => row.map((tile) => {
    if (!tile.fireTurns) return tile;
    return {
      ...tile,
      fireTurns: tile.fireTurns - 1,
      terrain: tile.fireTurns === 1 ? 'PLAIN' as const : tile.terrain,
    };
  }));
  return { units: nextUnits, tiles: nextTiles, popups, events, killsAdded };
}
