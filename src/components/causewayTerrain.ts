import type { TerrainType, Tile, UnitClass } from '../types/game';

export const causewayStage = { width: 1120, height: 475 };
export const causewaySprites: Partial<Record<UnitClass, string>> = {
  AILURUS: 'raid004c-ailurus',
  KESTREL: 'raid004c-kestrel',
  HOUND: 'raid004c-hound',
};

const corners = [[0, -50], [50, -25], [50, 25], [0, 50], [-50, 25], [-50, -25]] as const;

function elevation(terrain?: TerrainType): number {
  if (terrain === 'CHASM') return 0;
  if (terrain === 'HIGH_GROUND') return 37;
  return 18;
}

function project(x: number, y: number, height: number) {
  return { x: 40 + x + 0.44 * y, y: 58 + x * 0.12 + y * 0.54 - height };
}

export function causewayCenter(x: number, y: number, terrain?: TerrainType) {
  return project(x * 100 + 50 + (y % 2 !== 0 ? 50 : 0), y * 75 + 50, elevation(terrain));
}

export function causewayHex(tile: Tile) {
  const origin = causewayCenter(tile.x, tile.y, tile.terrain);
  const points = corners.map(([x, y]) => ({
    x: origin.x + x + y * 0.44,
    y: origin.y + x * 0.12 + y * 0.54,
  }));
  const left = Math.min(...points.map(({ x }) => x));
  const top = Math.min(...points.map(({ y }) => y));
  const width = Math.max(...points.map(({ x }) => x)) - left;
  const height = Math.max(...points.map(({ y }) => y)) - top;
  const normalized = points.map(({ x, y }) => ({
    x: (x - left) / width * 100, y: (y - top) / height * 100,
  }));
  const depth = elevation(tile.terrain) + 18;
  const sides = [1, 2, 3].map((index) => {
    const a = points[index];
    const b = points[index + 1];
    return `${a.x},${a.y} ${b.x},${b.y} ${b.x},${b.y + depth} ${a.x},${a.y + depth}`;
  });
  return {
    left, top, width, height, sides,
    clip: `polygon(${normalized.map(({ x, y }) => `${x}% ${y}%`).join(', ')})`,
    outline: normalized.map(({ x, y }) => `${(x - 50) * .96 + 50},${(y - 50) * .96 + 50}`).join(' '),
  };
}
