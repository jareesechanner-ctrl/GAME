import { BattleStoryBeat, BossId, ClanId, OperationType, Unit, UnitClass } from '../types/game';

export const HERO_CITADEL_IMAGE = '/src/assets/images/citadel_hero_lcg_clean.jpg';
export const BASE_CAMP_PANORAMA = '/src/assets/images/hearth_keep_lcg_1796313186522.jpg';
export const WILD_SANCTUARY_LINEUP = '/src/assets/images/wild_sanctuary_lcg_1796313188750.jpg';
export const BREEDING_LINEAGE_IMAGE = '/src/assets/images/drive_breeding_lineage.jpg';
export const TAME_VS_PRIZE_IMAGE = '/src/assets/images/drive_tame_vs_prize.jpg';
export const WILD_CONSTRUCTS_SHEETS = [
  '/src/assets/images/drive_wild_constructs_a.jpg',
  '/src/assets/images/drive_wild_constructs_b.jpg',
] as const;
export const TERRAIN_TILES_SHEET = '/src/assets/images/drive_terrain_tiles.jpg';
export const PLINTH_STATES_SHEET = '/src/assets/images/drive_plinth_states.jpg';
export const BATTLE_BACKDROPS_TRIO = '/src/assets/images/drive_battle_backdrops_trio.jpg';
export const VFX_SHEET_IMAGE = '/src/assets/images/drive_vfx_sheet.jpg';

export const UNIT_TURNAROUND_SHEETS: Partial<Record<UnitClass, string>> = {
  AILURUS: '/src/assets/images/kael_ailurus_lcg_1796313185834.jpg',
  LYNX: '/src/assets/images/sora_lynx_lcg_1796313186154.jpg',
  KESTREL: '/src/assets/images/tarin_kestrel_lcg_1796313187527.jpg',
};

export const CLAN_PEOPLE_BANNERS: Partial<Record<ClanId, string>> = {
  SUNPETAL_KIN: '/src/assets/images/drive_clan_people_sunpetal.jpg',
  CINDER_PACK: '/src/assets/images/drive_clan_people_cinder.jpg',
  PRISM_AERIE: '/src/assets/images/drive_clan_people_prism.jpg',
  STONEHIDE_BASTION: '/src/assets/images/drive_clan_people_stonehide.jpg',
  HOLLOW_COURT: '/src/assets/images/drive_clan_people_hollow.jpg',
};

export const CLAN_LEADER_SHEETS: Partial<Record<ClanId, string>> = {
  CINDER_PACK: '/src/assets/images/drive_clan_cinder_alpha.jpg',
  PRISM_AERIE: '/src/assets/images/drive_clan_prism_aerie.jpg',
  STONEHIDE_BASTION: '/src/assets/images/drive_clan_stonehide.jpg',
  HOLLOW_COURT: '/src/assets/images/drive_clan_hollow.jpg',
};

export const BIOME_VERTICAL_ART = {
  sunpetal: '/src/assets/images/drive_backdrop_sunpetal.jpg',
  cinder: '/src/assets/images/drive_backdrop_cinder.jpg',
  heartgrove: '/src/assets/images/drive_backdrop_heartgrove.jpg',
} as const;

// Unit portraits: Ironbloom production construct sprites for the six core
// constructs (consistent hand-inked art, served build-safe from /public);
// AI Studio portraits for the new Mossback / Badger / Owl constructs.
export const UNIT_PORTRAITS: Record<UnitClass, string> = {
  AILURUS: '/assets/ironbloom/ailurus.jpeg',
  LYNX: '/assets/ironbloom/lynx.jpeg',
  KESTREL: '/assets/ironbloom/kestrel.jpeg',
  MOSSBACK: '/src/assets/images/portrait_mossback_sentinel_1796300974103.jpg',
  BADGER: '/src/assets/images/portrait_lantern_badger_1796300975759.jpg',
  OWL: '/src/assets/images/portrait_glint_owl_1796300975598.jpg',
  HOUND: '/assets/ironbloom/hound.jpeg',
  TORTOISE: '/assets/ironbloom/tortoise.jpeg',
  DRONE: '/assets/ironbloom/drone.jpeg',
};

export const HOLLOW_ENVOY_PORTRAIT =
  '/src/assets/images/portrait_hollow_envoy_1796271740570.jpg';

export const PRIZE_UNIT_PORTRAIT =
  '/src/assets/images/portrait_prize_strider_1796271742627.jpg';

export const ELDER_BRAM_PORTRAIT =
  '/src/assets/images/portrait_bram_rootwright_1796300976728.jpg';

export const VEYRA_PORTRAIT =
  '/src/assets/images/portrait_veyra_nomad_1796300976988.jpg';

export const WILLOWS_END_CAMP_MAP =
  '/src/assets/images/willows_end_camp_1796419024455.jpg';

export const LIORA_PORTRAIT =
  '/src/assets/images/advisor_liora_1796419025044.jpg';

export const MAREN_PORTRAIT =
  '/src/assets/images/advisor_maren_1796419026222.jpg';

export const BOSS_PORTRAITS: Record<BossId, string> = {
  CINDER_ALPHA: '/src/assets/images/boss_cinder_alpha_1796273277287.jpg',
  PRISM_ARCHON: '/src/assets/images/boss_prism_archon_1796273277389.jpg',
  HOLLOW_ARBITER: '/src/assets/images/boss_hollow_arbiter_1796273277676.jpg',
};

export const CLAN_COMMANDER_PORTRAITS: Record<ClanId, string> = {
  SUNPETAL_KIN: UNIT_PORTRAITS.AILURUS,
  CINDER_PACK: UNIT_PORTRAITS.HOUND,
  PRISM_AERIE: UNIT_PORTRAITS.DRONE,
  STONEHIDE_BASTION: UNIT_PORTRAITS.TORTOISE,
  HOLLOW_COURT: HOLLOW_ENVOY_PORTRAIT,
  ROOTWRIGHT_GUILD: ELDER_BRAM_PORTRAIT,
  SUNKEN_LANTERNS: UNIT_PORTRAITS.BADGER,
  DRIFT_WEAVERS: UNIT_PORTRAITS.OWL,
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

// Ironbloom production battlemap backdrops (served build-safe from /public).
export const BATTLEMAP_BACKDROPS: Record<BattlemapBiomeId, string> = {
  'sunpetal-grove': '/assets/ironbloom/battlemaps/sunpetal-grove.jpg',
  'shattered-causeway': '/assets/ironbloom/battlemaps/shattered-causeway.jpg',
  'citadel-outpost': '/assets/ironbloom/battlemaps/citadel-outpost.jpg',
  'abyssal-crucible': '/assets/ironbloom/battlemaps/abyssal-crucible.jpg',
};

export function getBattlemapForMission(
  terrainTemplateId?: string,
  operationType?: OperationType,
  missionId?: string
): { biome: BattlemapBiomeId; src: string; label: string } {
  if (terrainTemplateId === 'aqueduct-ford') {
    return {
      biome: 'shattered-causeway',
      src: '/assets/ironbloom/environment/aqueduct-ford-terrain.webp',
      label: 'Aqueduct Ford',
    };
  }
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
    operationType === 'ESCORT_CONVOY' ||
    terrainTemplateId === 'supply-convoy' ||
    missionId === 'sector-08'
  ) {
    return {
      biome: 'shattered-causeway',
      src: BATTLEMAP_BACKDROPS['shattered-causeway'],
      label: 'Coastal Supply Convoy Route',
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
  MOSSBACK: {
    classTitle: 'Mossback Sentinel',
    roleTag: 'Stone Bulwark',
    shortCode: 'MSB',
    accentHex: '#15803d',
    frameBgClass: 'bg-[#f4f7f1]',
  },
  BADGER: {
    classTitle: 'Lantern Badger',
    roleTag: 'Spark Sapper',
    shortCode: 'BDG',
    accentHex: '#d97706',
    frameBgClass: 'bg-[#f9f3ea]',
  },
  OWL: {
    classTitle: 'Glint Owl',
    roleTag: 'Gale Mystic',
    shortCode: 'OWL',
    accentHex: '#0d9488',
    frameBgClass: 'bg-[#eff7f6]',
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

export const BASIN_MAP_IMAGE = '/assets/ironbloom/battlemaps/basin-map.jpg';

// Ironbloom human partner (pilot) full-body poses.
export type PilotId = 'KAEL' | 'SORA' | 'TARIN';

export const PILOT_PORTRAITS: Record<PilotId, string> = {
  KAEL: '/assets/ironbloom/pilots/kael.png',
  SORA: '/assets/ironbloom/pilots/sora.png',
  TARIN: '/assets/ironbloom/pilots/tarin.png',
};
