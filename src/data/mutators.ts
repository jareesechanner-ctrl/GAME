import { SectorMutatorId, TerrainType, TerritoryNode } from '../types/game';

export interface SectorMutatorSpec {
  id: SectorMutatorId;
  name: string;
  shortTag: string;
  weatherCycleLabel: string;
  staticRule: string;
  shiftRule: string;
  tacticalTip: string;
  accentColor: string;
}

export const SECTOR_MUTATORS: Record<SectorMutatorId, SectorMutatorSpec> = {
  ASH_WINDS: {
    id: 'ASH_WINDS',
    name: 'Ash Winds',
    shortTag: 'Range -1 · West Gusts',
    weatherCycleLabel: 'Cinder Squall every even turn',
    staticRule: 'Visibility haze caps ranged attacks (Range ≥ 3) by -1 Max Range (min 2) for both squads.',
    shiftRule: 'Telegraphed "SQUALL" lanes erupt at turn end, dealing 1 dmg and pushing constructs 1 tile West.',
    tacticalTip: 'Close distance early and shove enemies onto telegraphed Squall tiles for double displacement.',
    accentColor: '#ea580c',
  },
  OVERCHARGED_CONDUITS: {
    id: 'OVERCHARGED_CONDUITS',
    name: 'Overcharged Conduits',
    shortTag: '+2 EP · Arc Surges',
    weatherCycleLabel: 'Conduit Arc Pulse every even turn',
    staticRule: 'Standing on a glowing Conduit grants +2 EP at turn start instead of +1 EP.',
    shiftRule: 'Every odd turn Conduits charge (+); on even turns all tiles orthogonally adjacent to a Conduit discharge 1 Shock dmg + 1-tile knockback.',
    tacticalTip: 'Park beside Conduits safely on calm turns, and knock enemies next to a Conduit right before a Surge turn!',
    accentColor: '#0284c7',
  },
  SHIFTING_RIFT_TILES: {
    id: 'SHIFTING_RIFT_TILES',
    name: 'Shifting Rift Tiles',
    shortTag: 'Cracking Chasms',
    weatherCycleLabel: 'Rift fissures open on Turns 2 & 4',
    staticRule: 'Unstable stone fractures beneath the causeway, creating dynamic drop hazards mid-battle.',
    shiftRule: 'Warned "RIFT" tiles split into open Chasms at the start of the next turn (2 dmg + emergency knock-off, or instant fall if trapped).',
    tacticalTip: 'Knock heavy Tortoises onto cracking Rift warnings or use Vine Lure to pull foes over newly opened Chasms.',
    accentColor: '#7c3aed',
  },
  BLOOM_SPORE_SURGE: {
    id: 'BLOOM_SPORE_SURGE',
    name: 'Bloom Spore Surge',
    shortTag: '+2 Grove · Spore Pods',
    weatherCycleLabel: 'Spore Pod blooms on Turns 2 & 4',
    staticRule: 'Sunpetal Blossom Groves mend +2 HP at turn start (instead of +1 HP) while keeping +1 Armor cover.',
    shiftRule: 'Warned "SPORE" squares sprout fresh Volatile Pods next turn, seeding new explosive chain targets.',
    tacticalTip: 'Hold Blossom Groves to out-sustain chip damage and align enemies beside freshly sprouted Pods.',
    accentColor: '#15803d',
  },
  SOLAR_FLARE: {
    id: 'SOLAR_FLARE',
    name: 'Solar Flare',
    shortTag: '+1 Flare EP · Exposed Burn',
    weatherCycleLabel: 'Alternating Calm & Flare turns',
    staticRule: 'Open stone tiles offer zero shade when the Basin sky ignites.',
    shiftRule: 'Every even turn triggers a Solar Flare: squad gains +1 Bonus EP, while exposed units on Plain stone take 1 Heat burn (Blossom, Conduit, & Zone tiles shield you).',
    tacticalTip: 'End movement on Blossom, Conduit, or Zone pads before even Flare turns—while pushing enemies out onto exposed stone.',
    accentColor: '#d97706',
  },
};

export function resolveTerritoryMutatorId(
  territory: Pick<TerritoryNode, 'id' | 'mutatorId' | 'clanId' | 'terrainTemplateId'>
): SectorMutatorId {
  if (territory.mutatorId) return territory.mutatorId;
  if (territory.id === 't-ochre-quarry' || territory.id === 't-prism-roost') {
    return 'OVERCHARGED_CONDUITS';
  }
  if (territory.id === 't-windspan' || territory.id === 't-rift-promenade' || territory.id === 't-glass-arch') {
    return 'SHIFTING_RIFT_TILES';
  }
  if (territory.id === 't-root-sanctum' || territory.id === 't-great-bloom') {
    return 'BLOOM_SPORE_SURGE';
  }
  if (territory.id === 't-iron-vault' || territory.id === 't-elder-plinth') {
    return 'SOLAR_FLARE';
  }
  if (territory.clanId === 'PRISM_AERIE') return 'SHIFTING_RIFT_TILES';
  if (territory.clanId === 'STONEHIDE_BASTION') return 'OVERCHARGED_CONDUITS';
  if (territory.clanId === 'HOLLOW_COURT') return 'SOLAR_FLARE';
  return 'ASH_WINDS';
}

export function getEffectiveAbilityRange(
  maxRange: number,
  mutatorId?: SectorMutatorId,
  attackerTerrain?: TerrainType
): number {
  let effective = maxRange;
  if (mutatorId === 'ASH_WINDS' && effective >= 3) {
    effective = Math.max(2, effective - 1);
  }
  if (attackerTerrain === 'HIGH_GROUND' && maxRange >= 1) {
    effective += 1;
  }
  return effective;
}
