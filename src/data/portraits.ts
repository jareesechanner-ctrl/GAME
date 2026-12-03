import { BattleStoryBeat, BossId, ClanId, OperationType, Unit, UnitClass } from '../types/game';

export const UNIT_PORTRAITS: Record<UnitClass, string> = {
  AILURUS: '/assets/aistudio/image_820712c8.png',
  LYNX: '/assets/aistudio/image_b7891eb1.png',
  KESTREL: '/src/assets/images/portrait_kestrel_tarin_1796268804506.jpg',
  HOUND: '/src/assets/images/portrait_scorched_hound_1796268804938.jpg',
  TORTOISE: '/src/assets/images/portrait_bastion_tortoise_1796268803843.jpg',
  DRONE: '/src/assets/images/portrait_prism_drone_1796268805919.jpg',
};

export const HOLLOW_ENVOY_PORTRAIT =
  '/src/assets/images/portrait_hollow_envoy_1796271740570.jpg';

export const PRIZE_UNIT_PORTRAIT =
  '/src/assets/images/portrait_prize_strider_1796271742627.jpg';

export const BOSS_PORTRAITS: Record<BossId, string> = {
  CINDER_ALPHA: '/src/assets/images/boss_cinder_alpha_1796273277287.jpg',
  PRISM_ARCHON: '/src/assets/images/boss_prism_archon_1796273277389.jpg',
  HOLLOW_ARBITER: '/src/assets/images/boss_hollow_arbiter_1796273277676.jpg',
};

export const CLAN_COMMANDER_PORTRAITS: Record<ClanId, string> = {
  SUNPETAL_KIN: '/assets/aistudio/image_820712c8.png',
  CINDER_PACK: '/src/assets/images/portrait_scorched_hound_1796268804938.jpg',
  PRISM_AERIE: '/src/assets/images/portrait_prism_drone_1796268805919.jpg',
  STONEHIDE_BASTION: '/src/assets/images/portrait_bastion_tortoise_1796268803843.jpg',
  HOLLOW_COURT: HOLLOW_ENVOY_PORTRAIT,
};

export function getUnitPortrait(
  unit: Pick<Unit, 'unitClass' | 'isPrize' | 'isBoss' | 'bossId' | 'clanId' | 'faction'>
): string {
  if (unit.isBoss && unit.bossId) {
    return BOSS_PORTRAITS[unit.bossId];
  }
  if (unit.isPrize) {
    return PRIZE_UNIT_PORTRAIT;
  }
  if (unit.faction === 'ENEMY' && unit.clanId === 'HOLLOW_COURT' && unit.unitClass === 'HOUND') {
    return HOLLOW_ENVOY_PORTRAIT;
  }
  return UNIT_PORTRAITS[unit.unitClass];
}

export function getStorySpeakerPortrait(
  portraitType: BattleStoryBeat['portraitType']
): string {
  switch (portraitType) {
    case 'KAEL':
      return UNIT_PORTRAITS.AILURUS;
    case 'SORA':
    case 'VAEL':
      return UNIT_PORTRAITS.LYNX;
    case 'TARIN':
      return UNIT_PORTRAITS.KESTREL;
    case 'ENVOY':
      return HOLLOW_ENVOY_PORTRAIT;
    case 'CINDER_ALPHA':
    case 'PRISM_ARCHON':
    case 'HOLLOW_ARBITER':
      return BOSS_PORTRAITS[portraitType];
  }
}

export type BattlemapBiomeId =
  | 'sunpetal-grove'
  | 'shattered-causeway'
  | 'citadel-outpost'
  | 'abyssal-crucible';

export const BATTLEMAP_BACKDROPS: Record<BattlemapBiomeId, string> = {
  'sunpetal-grove': '/src/assets/images/battlemap_sunpetal_grove_1796271740168.jpg',
  'shattered-causeway': '/src/assets/images/battlemap_shattered_causeway_1796271740164.jpg',
  'citadel-outpost': '/src/assets/images/battlemap_citadel_outpost_1796271740963.jpg',
  'abyssal-crucible': '/src/assets/images/battlemap_abyssal_crucible_1796271742886.jpg',
};

export function getBattlemapForMission(
  terrainTemplateId?: string,
  operationType?: OperationType,
  missionId?: string
): { biome: BattlemapBiomeId; src: string; label: string } {
  if (
    operationType === 'BATTLE_ROYALE' ||
    terrainTemplateId === 'crucible-ring' ||
    missionId === 'sector-07'
  ) {
    return {
      biome: 'abyssal-crucible',
      src: BATTLEMAP_BACKDROPS['abyssal-crucible'],
      label: 'Abyssal Crucible Arena',
    };
  }
  if (
    terrainTemplateId === 'shattered-causeway' ||
    terrainTemplateId === 'prism-terraces' ||
    missionId === 'sector-02'
  ) {
    return {
      biome: 'shattered-causeway',
      src: BATTLEMAP_BACKDROPS['shattered-causeway'],
      label: 'Coastal Causeway Spans',
    };
  }
  if (
    operationType === 'ASSAULT' ||
    operationType === 'CAPTURE_FLAG' ||
    operationType === 'ZONE_CONTROL' ||
    terrainTemplateId === 'outpost-breach' ||
    terrainTemplateId === 'vault-heist' ||
    terrainTemplateId === 'tri-sector-relay' ||
    missionId === 'sector-04' ||
    missionId === 'sector-05' ||
    missionId === 'sector-06'
  ) {
    return {
      biome: 'citadel-outpost',
      src: BATTLEMAP_BACKDROPS['citadel-outpost'],
      label: 'Fortified Citadel Courtyard',
    };
  }
  return {
    biome: 'sunpetal-grove',
    src: BATTLEMAP_BACKDROPS['sunpetal-grove'],
    label: 'Sunpetal Limestone Terrace',
  };
}

export interface UnitArchetypeMeta {
  classTitle: string;
  roleTag: string;
  shortCode: string;
  accentHex: string;
  frameBgClass: string;
}

export const UNIT_ARCHETYPE_META: Record<UnitClass, UnitArchetypeMeta> = {
  AILURUS: {
    classTitle: 'Ailurus Strider',
    roleTag: 'Kinetic Striker',
    shortCode: 'STR',
    accentHex: '#ea580c',
    frameBgClass: 'bg-white',
  },
  LYNX: {
    classTitle: 'Lynx Warden',
    roleTag: 'Sanctuary Guardian',
    shortCode: 'WRD',
    accentHex: '#3b7197',
    frameBgClass: 'bg-white',
  },
  KESTREL: {
    classTitle: 'Kestrel Scout',
    roleTag: 'Recon Marksman',
    shortCode: 'SCT',
    accentHex: '#0284c7',
    frameBgClass: 'bg-[#f6efe2]',
  },
  HOUND: {
    classTitle: 'Scorched Hound',
    roleTag: 'Flank Rusher',
    shortCode: 'HND',
    accentHex: '#dc2626',
    frameBgClass: 'bg-[#f5ede0]',
  },
  TORTOISE: {
    classTitle: 'Bastion Tortoise',
    roleTag: 'Armored Siege',
    shortCode: 'SIE',
    accentHex: '#b45309',
    frameBgClass: 'bg-[#f5ede0]',
  },
  DRONE: {
    classTitle: 'Prism Drone',
    roleTag: 'Ranged Artillery',
    shortCode: 'ART',
    accentHex: '#0d9488',
    frameBgClass: 'bg-[#f5ede0]',
  },
};

export const BASIN_MAP_IMAGE = '/src/assets/images/basin_map_backdrop_1796268806164.jpg';
