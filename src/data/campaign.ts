import {
  BondPerkChoice,
  CompanionRecord,
  TerritoryNode,
  VoiceVariant,
} from '../types/game';

export const INITIAL_TERRITORIES: TerritoryNode[] = [
  // Act I: Sunpetal Reach (Seasons 1-4)
  {
    id: 't-sunpetal-gate',
    name: 'Sunpetal Gate',
    act: 1,
    xPct: 16,
    yPct: 68,
    clanId: 'CINDER_PACK',
    terrainTemplateId: 'sunpetal-reach',
    terrainLabel: 'Sunpetal Reach',
    status: 'OWNED',
    sunpetalYield: 4,
    shardYield: 2,
    garrison: 3,
    threat: 2,
  },
  {
    id: 't-ember-steppe',
    name: 'Ember Steppe',
    act: 1,
    xPct: 24,
    yPct: 40,
    clanId: 'CINDER_PACK',
    terrainTemplateId: 'sunpetal-reach',
    terrainLabel: 'Sunpetal Reach',
    status: 'THREATENED',
    sunpetalYield: 3,
    shardYield: 2,
    garrison: 2,
    threat: 3,
    hasWildConstruct: true,
  },
  {
    id: 't-ochre-quarry',
    name: 'Ochre Quarry',
    act: 1,
    xPct: 33,
    yPct: 76,
    clanId: 'CINDER_PACK',
    terrainTemplateId: 'prism-terraces',
    terrainLabel: 'Prism Terraces',
    status: 'CONTESTED',
    sunpetalYield: 4,
    shardYield: 1,
    garrison: 2,
    threat: 3,
  },
  {
    id: 't-ashroot-ford',
    name: 'Ashroot Ford',
    act: 1,
    xPct: 39,
    yPct: 50,
    clanId: 'CINDER_PACK',
    terrainTemplateId: 'sunpetal-reach',
    terrainLabel: 'Sunpetal Reach',
    status: 'THREATENED',
    sunpetalYield: 3,
    shardYield: 3,
    garrison: 3,
    threat: 4,
  },

  // Act II: Shattered Causeway (Seasons 5-8)
  {
    id: 't-windspan',
    name: 'Windspan Bridge',
    act: 2,
    xPct: 48,
    yPct: 26,
    clanId: 'PRISM_AERIE',
    terrainTemplateId: 'shattered-causeway',
    terrainLabel: 'Shattered Causeway',
    status: 'CONTESTED',
    sunpetalYield: 4,
    shardYield: 3,
    garrison: 2,
    threat: 4,
    hasPrizeConstruct: true,
  },
  {
    id: 't-prism-roost',
    name: 'Prism Roost',
    act: 2,
    xPct: 56,
    yPct: 62,
    clanId: 'PRISM_AERIE',
    terrainTemplateId: 'prism-terraces',
    terrainLabel: 'Prism Terraces',
    status: 'CONTESTED',
    sunpetalYield: 3,
    shardYield: 4,
    garrison: 2,
    threat: 4,
  },
  {
    id: 't-rift-promenade',
    name: 'Rift Promenade',
    act: 2,
    xPct: 62,
    yPct: 34,
    clanId: 'PRISM_AERIE',
    terrainTemplateId: 'shattered-causeway',
    terrainLabel: 'Shattered Causeway',
    status: 'THREATENED',
    sunpetalYield: 5,
    shardYield: 2,
    garrison: 3,
    threat: 4,
    hasWildConstruct: true,
  },
  {
    id: 't-glass-arch',
    name: 'Glass Arch',
    act: 2,
    xPct: 67,
    yPct: 76,
    clanId: 'PRISM_AERIE',
    terrainTemplateId: 'prism-terraces',
    terrainLabel: 'Prism Terraces',
    status: 'CONTESTED',
    sunpetalYield: 4,
    shardYield: 3,
    garrison: 2,
    threat: 5,
  },

  // Act III: Heart of the Grove (Seasons 9-12)
  {
    id: 't-iron-vault',
    name: 'Iron Vault',
    act: 3,
    xPct: 74,
    yPct: 48,
    clanId: 'STONEHIDE_BASTION',
    terrainTemplateId: 'heart-of-grove',
    terrainLabel: 'Heart of the Grove',
    status: 'CONTESTED',
    sunpetalYield: 5,
    shardYield: 3,
    garrison: 3,
    threat: 5,
    hasPrizeConstruct: true,
  },
  {
    id: 't-elder-plinth',
    name: 'Elder Plinth',
    act: 3,
    xPct: 81,
    yPct: 22,
    clanId: 'STONEHIDE_BASTION',
    terrainTemplateId: 'heart-of-grove',
    terrainLabel: 'Heart of the Grove',
    status: 'THREATENED',
    sunpetalYield: 5,
    shardYield: 4,
    garrison: 3,
    threat: 5,
  },
  {
    id: 't-root-sanctum',
    name: 'Root Sanctum',
    act: 3,
    xPct: 85,
    yPct: 66,
    clanId: 'HOLLOW_COURT',
    terrainTemplateId: 'heart-of-grove',
    terrainLabel: 'Heart of the Grove',
    status: 'CONTESTED',
    sunpetalYield: 6,
    shardYield: 4,
    garrison: 3,
    threat: 6,
  },
  {
    id: 't-great-bloom',
    name: 'The Great Bloom',
    act: 3,
    xPct: 91,
    yPct: 44,
    clanId: 'HOLLOW_COURT',
    terrainTemplateId: 'heart-of-grove',
    terrainLabel: 'Heart of the Grove',
    status: 'CONTESTED',
    sunpetalYield: 6,
    shardYield: 5,
    garrison: 4,
    threat: 6,
  },
];

export const INITIAL_COMPANIONS: CompanionRecord[] = [
  {
    id: 'comp-ailurus-kael',
    name: 'Ailurus Strider',
    pilotName: 'Kael (Outrider)',
    unitClass: 'AILURUS',
    family: 'Mustelid',
    bondLevel: 1,
    selectedPerks: {},
    baseHp: 8,
    baseMove: 4,
    baseArmor: 1,
    voice: 'Standard',
    cooldownSeasons: 0,
    origin: 'Starter',
  },
  {
    id: 'comp-lynx-sora',
    name: 'Lynx Warden',
    pilotName: 'Sora (Blossom Keeper)',
    unitClass: 'LYNX',
    family: 'Feline',
    bondLevel: 1,
    selectedPerks: {},
    baseHp: 10,
    baseMove: 3,
    baseArmor: 1,
    voice: 'Standard',
    cooldownSeasons: 0,
    origin: 'Starter',
  },
  {
    id: 'comp-kestrel-tarin',
    name: 'Kestrel Scout',
    pilotName: 'Tarin (Spotter)',
    unitClass: 'KESTREL',
    family: 'Avian',
    bondLevel: 1,
    selectedPerks: {},
    baseHp: 6,
    baseMove: 4,
    baseArmor: 0,
    voice: 'Standard',
    cooldownSeasons: 0,
    origin: 'Starter',
  },
];

export const BOND_PERK_TRACK: BondPerkChoice[] = [
  {
    level: 2,
    optionA: {
      id: 'bond-2-a',
      label: 'Tempered Struts',
      effectSummary: '+1 Max HP (counts toward Lv3 stat cap)',
      hpBonus: 1,
    },
    optionB: {
      id: 'bond-2-b',
      label: 'Quickstep Servo',
      effectSummary: '+1 Move Range (counts toward Lv3 stat cap)',
      moveBonus: 1,
    },
  },
  {
    level: 3,
    optionA: {
      id: 'bond-3-a',
      label: 'Stonehide Plating',
      effectSummary: '+1 Armor (reaches Lv3 stat cap)',
      armorBonus: 1,
    },
    optionB: {
      id: 'bond-3-b',
      label: 'Heavy Coupler',
      effectSummary: '+1 Push Distance on primary strike (reaches Lv3 stat cap)',
      pushBonus: 1,
    },
  },
  {
    level: 4,
    optionA: {
      id: 'bond-4-a',
      label: 'Resonance Tuning',
      effectSummary: 'Sidegrade: +1 Ability Damage, -1 Max HP (stat-neutral)',
      damageBonus: 1,
      hpBonus: -1,
    },
    optionB: {
      id: 'bond-4-b',
      label: 'Guardian Frame',
      effectSummary: 'Sidegrade: +2 Max HP, -1 Move Range (stat-neutral)',
      hpBonus: 2,
      moveBonus: -1,
    },
  },
  {
    level: 5,
    optionA: {
      id: 'bond-5-a',
      label: 'Flank Momentum',
      effectSummary: 'Sidegrade: +1 Move Range, -1 Armor (stat-neutral)',
      moveBonus: 1,
      armorBonus: -1,
    },
    optionB: {
      id: 'bond-5-b',
      label: 'Anchor Stance',
      effectSummary: 'Sidegrade: +1 Armor, -1 Move Range (stat-neutral)',
      armorBonus: 1,
      moveBonus: -1,
    },
  },
];

export const BOND_UPGRADE_COSTS: Record<number, number> = {
  1: 3, // 1 -> 2
  2: 4, // 2 -> 3
  3: 5, // 3 -> 4
  4: 6, // 4 -> 5
};

/**
 * Deterministic Voice inheritance rule for Breeding at the Hearth.
 */
export function deriveOffspringVoice(
  voiceA: VoiceVariant,
  voiceB: VoiceVariant
): VoiceVariant {
  if (voiceA === voiceB && voiceA !== 'Standard') return voiceA;
  if (voiceA === 'Kinetic' || voiceB === 'Kinetic') return 'Kinetic';
  if (voiceA === 'Bulwark' || voiceB === 'Bulwark') return 'Bulwark';
  if (voiceA === 'Spotter' || voiceB === 'Spotter') return 'Spotter';
  return 'Kinetic';
}

export const ACT_STORY_EVENTS: Record<
  1 | 2 | 3,
  { title: string; body: string }
> = {
  1: {
    title: 'Act I · Sunpetal Reach',
    body: 'Beneath the Basin sleeps the Great Bloom, a resonance root keeping every bonded construct alive. As the new Warden of the Sunpetal Kin, defend the twin Plinths from the Cinder Pack and learn to read every telegraphed strike.',
  },
  2: {
    title: 'Act II · Shattered Causeway',
    body: 'The Prism Aerie controls the chasm bridges ahead. Break their firing lines across the rifts—and capture wild or rival Prize constructs to expand your Kennel, though stolen Prizes ignite Clan Grudges.',
  },
  3: {
    title: 'Act III · Heart of the Grove',
    body: 'The Stonehide Bastion guards the old roots while the Hollow Court studies your last three defenses to counter your habits. At Season 12, choose whether to Reseed the Basin in shared light or Harvest every Plinth for your clan.',
  },
};
