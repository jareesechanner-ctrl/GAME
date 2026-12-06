import type { GridCoord, Tile } from '../types/game';

const squareDirections = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
// Axial directions and distance from Ironbloom's Relay Yard.
const hexDirections = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]] as const;

export function isHexBoard(tiles: Tile[][]): boolean {
  return tiles[0]?.[0]?.hex === true;
}

function axialX(x: number, y: number): number {
  return x - Math.floor(y / 2);
}

export function boardDistance(hex: boolean, x1: number, y1: number, x2: number, y2: number): number {
  if (!hex) return Math.abs(x1 - x2) + Math.abs(y1 - y2);
  const q = axialX(x2, y2) - axialX(x1, y1);
  const r = y2 - y1;
  return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
}

export function stepOnBoard(hex: boolean, x: number, y: number, dx: number, dy: number): GridCoord {
  const nextY = y + dy;
  return { x: hex ? axialX(x, y) + dx + Math.floor(nextY / 2) : x + dx, y: nextY };
}

export function boardNeighbors(hex: boolean, x: number, y: number): GridCoord[] {
  return (hex ? hexDirections : squareDirections).map(([dx, dy]) => stepOnBoard(hex, x, y, dx, dy));
}

export function hexPushVector(fromX: number, fromY: number, toX: number, toY: number): GridCoord {
  const q = axialX(toX, toY) - axialX(fromX, fromY);
  const r = toY - fromY;
  // Choose the closest of the six unit vectors on a pointy-top hex lattice.
  let bestScore = -Infinity;
  let best: (typeof hexDirections)[number] = hexDirections[0];
  for (const direction of hexDirections) {
    const [dq, dr] = direction;
    const score = (2 * dq + dr) * (2 * q + r) + 3 * dr * r;
    if (score > bestScore) {
      bestScore = score;
      best = direction;
    }
  }
  return { x: best[0], y: best[1] };
}
