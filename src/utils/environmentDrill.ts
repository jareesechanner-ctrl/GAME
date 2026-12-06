export type Hex = { q: number; r: number };
export type Terrain = 'Grass' | 'Brush' | 'River' | 'Bridge' | 'Stone barrier';
export type Action = 'Raise Barrier' | 'Slam' | 'Ignite' | 'Gale';
type Tile = Hex & { terrain: Terrain; fire: number };
type Raider = Hex & { id: string; hp: number };
type State = {
  tiles: Tile[];
  raiders: Raider[];
  spent: Action[];
  round: number;
  message: string;
  outcome: 'victory' | 'defeat' | null;
};
export const actions: Action[] = ['Raise Barrier', 'Slam', 'Ignite', 'Gale'];
export const stations = [
  { name: 'Ailurus', q: 0, r: 2 },
  { name: 'Scorched Hound', q: 1, r: 0 },
  { name: 'Kestrel', q: -1, r: 4 },
];
const directions: Hex[] = [
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 },
];
const same = (a: Hex, b: Hex) => a.q === b.q && a.r === b.r;
const add = (a: Hex, b: Hex) => ({ q: a.q + b.q, r: a.r + b.r });
const distance = (a: Hex, b: Hex) => Math.max(
  Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.q + a.r - b.q - b.r),
);
const at = (state: State, hex: Hex) => state.tiles.find(tile => same(tile, hex));
const occupied = (state: State, hex: Hex) =>
  stations.some(unit => same(unit, hex)) || state.raiders.some(unit => same(unit, hex));
const walkable = (tile?: Tile) => !!tile && tile.terrain !== 'River' && tile.terrain !== 'Stone barrier';
const wind = directions[0];

export function startDrill(): State {
  const rows = [
    ['Grass', 'Grass', 'Brush', 'River', 'Grass', 'Grass'],
    ['Grass', 'Grass', 'Brush', 'River', 'Brush', 'Grass'],
    ['Grass', 'Grass', 'Grass', 'Grass', 'Bridge', 'Grass'],
    ['Grass', 'Brush', 'Brush', 'Brush', 'Bridge', 'Grass'],
    ['Grass', 'Grass', 'Brush', 'River', 'Grass', 'Grass'],
  ] satisfies Terrain[][];
  return {
    tiles: rows.flatMap((row, r) => row.map((terrain, col) => (
      { q: col - Math.floor(r / 2), r, terrain, fire: 0 }
    ))),
    raiders: [{ id: 'Raider A', q: 1, r: 2, hp: 3 }, { id: 'Raider B', q: 1, r: 3, hp: 4 }],
    spent: [],
    round: 1,
    message: 'Stop both raiders before they reach the western edge.',
    outcome: null,
  };
}

export function canAct(state: State, action: Action, hex: Hex): boolean {
  const tile = at(state, hex);
  if (!tile || state.outcome || state.spent.includes(action)) return false;
  switch (action) {
    case 'Raise Barrier':
      return distance(stations[0], hex) <= 2 && tile.terrain === 'Grass'
        && !tile.fire && !occupied(state, hex);
    case 'Slam':
      return distance(stations[0], hex) === 1 && state.raiders.some(unit => same(unit, hex));
    case 'Ignite':
      return distance(stations[1], hex) <= 4 && tile.terrain === 'Brush' && !tile.fire;
    case 'Gale': {
      const downwind = at(state, add(hex, wind));
      return distance(stations[2], hex) <= 4 && tile.fire > 0
        && downwind?.terrain === 'Brush' && !downwind.fire;
    }
  }
}

function resolveOutcome(state: State): State {
  if (state.raiders.length === 0) {
    return { ...state, outcome: 'victory', message: 'Drill complete. Both raiders stopped.' };
  }
  return state;
}

export function applyAction(state: State, action: Action, hex: Hex): State {
  if (!canAct(state, action, hex)) return state;
  const spent = [...state.spent, action];
  if (action === 'Slam') {
    const origin = stations[0];
    const destination = add(hex, { q: hex.q - origin.q, r: hex.r - origin.r });
    const landing = at(state, destination);
    const collision = !walkable(landing) || occupied(state, destination);
    const damage = collision ? 3 : 1;
    return resolveOutcome({
      ...state, spent,
      raiders: state.raiders.map(unit => same(unit, hex)
        ? { ...unit, ...(collision ? hex : destination), hp: unit.hp - damage }
        : unit).filter(unit => unit.hp > 0),
      message: collision ? 'Slam hit an obstruction for 3 damage.' : 'Slam pushed the raider for 1 damage.',
    });
  }
  if (action === 'Raise Barrier') {
    return {
      ...state, spent,
      tiles: state.tiles.map(tile => same(tile, hex) ? { ...tile, terrain: 'Stone barrier' } : tile),
      message: 'Ailurus raised a barrier. It blocks movement and causes Slam collision damage.',
    };
  }
  const target = action === 'Gale' ? add(hex, wind) : hex;
  return {
    ...state, spent,
    tiles: state.tiles.map(tile => same(tile, target) ? { ...tile, fire: 2 } : tile),
    message: action === 'Gale' ? 'Kestrel spread fire one hex east.' : 'Scorched Hound ignited the brush.',
  };
}

export function endRound(state: State): State {
  if (state.outcome) return state;
  const wounded = state.raiders.map(unit => ({
    ...unit,
    hp: unit.hp - (at(state, unit)?.fire ? 2 : 0),
  })).filter(unit => unit.hp > 0);
  const next = resolveOutcome({
    ...state, spent: [], raiders: wounded,
    tiles: state.tiles.map(tile => ({ ...tile, fire: Math.max(0, tile.fire - 1),
      terrain: tile.fire === 1 ? 'Grass' : tile.terrain })),
  });
  if (next.outcome) return next;
  const west = (hex: Hex) => hex.q + Math.floor(hex.r / 2);
  next.raiders.forEach((unit, index) => {
    const choices = directions.map(direction => add(unit, direction)).filter(hex =>
      walkable(at(state, hex)) && !at(state, hex)?.fire && !occupied(next, hex)
      && (west(hex) < west(unit) || !!at(state, unit)?.fire),
    );
    choices.sort((a, b) => west(a) - west(b));
    if (choices[0]) next.raiders[index] = { ...unit, ...choices[0] };
  });
  if (next.raiders.some(unit => west(unit) === 0) || state.round === 5) {
    return { ...next, outcome: 'defeat', message: 'The raiders slipped through. Retry the drill.' };
  }
  return { ...next, round: state.round + 1,
    message: 'Fire dealt 2 damage to raiders standing in it. Survivors avoid burning tiles and advance west.' };
}
