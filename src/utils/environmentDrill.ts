import type { EnvironmentEffect, Tile } from '../types/game';

export function resolveTerrainTarget(
  effect: EnvironmentEffect,
  target: Tile,
  east: Tile | undefined,
  occupied: boolean
): { tile: Tile; label: string } | null {
  switch (effect) {
    case 'BARRIER':
      return target.terrain === 'PLAIN' && !occupied && !target.trap && !target.hazardWarning
        ? { tile: { ...target, terrain: 'MONOLITH' }, label: 'Stone barrier raised' }
        : null;
    case 'IGNITE':
      return target.terrain === 'THICKET' && !target.fireTurns
        ? { tile: { ...target, fireTurns: 2 }, label: 'Thicket ignited' }
        : null;
    case 'GALE':
      return target.fireTurns && east?.terrain === 'THICKET' && !east.fireTurns
        ? { tile: { ...east, fireTurns: 2 }, label: 'Fire spread east' }
        : null;
  }
}
