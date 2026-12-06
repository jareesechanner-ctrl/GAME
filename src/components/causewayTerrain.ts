import type { Tile, UnitClass } from '../types/game';

export const causewayStage = { width: 1679, height: 937 };
export const causewaySprites: Partial<Record<UnitClass, string>> = {
  AILURUS: 'raid004c-ailurus',
  KESTREL: 'raid004c-kestrel',
  HOUND: 'raid004c-hound',
};

// Register the logical odd-row grid to the painted banks. Columns D and E
// follow the channel, except at the stepping stones in row five.
const centers = [
  [[316, 334], [457, 337], [651, 263], [747, 237], [820, 169], [1014, 193], [1150, 188], [1367, 186]],
  [[271, 426], [439, 428], [655, 365], [748, 345], [841, 270], [966, 263], [1111, 246], [1395, 246]],
  [[278, 513], [457, 499], [663, 458], [755, 449], [847, 400], [921, 338], [1117, 309], [1334, 332]],
  [[344, 571], [509, 548], [722, 539], [814, 528], [930, 493], [1003, 414], [1183, 387], [1434, 405]],
  [[469, 653], [621, 618], [782, 590], [853, 644], [972, 615], [1090, 584], [1175, 517], [1430, 475]],
  [[586, 714], [740, 672], [935, 733], [1062, 685], [1191, 701], [1257, 593], [1351, 563], [1483, 513]],
] as const;

export function causewayCenter(x: number, y: number) {
  const [cx, cy] = centers[y]?.[x] ?? [
    270 + x * 155 + (y % 2 ? 42 : 0),
    200 + y * 90,
  ];
  return { x: cx, y: cy };
}

export function causewayHex(tile: Tile) {
  const point = causewayCenter(tile.x, tile.y);
  const crossing = tile.y === 4 && (tile.x === 3 || tile.x === 4 || tile.x === 5);
  const width = crossing ? 80 : 110;
  const height = crossing ? 45 : 63;
  const outline = '25,3 73,3 98,46 75,95 27,97 2,55';
  return {
    left: point.x - width / 2, top: point.y - height / 2, width, height, outline,
    clip: 'polygon(25% 3%, 73% 3%, 98% 46%, 75% 95%, 27% 97%, 2% 55%)',
  };
}
