import {
  AbilityTag,
  BattleStoryBeat,
  BossId,
  ClanId,
  ClanProfile,
  DefenseHistoryEntry,
  Difficulty,
  EnemyUnitClass,
  MissionConfig,
  OperationType,
  SectorMutatorId,
  WaveSpawn,
  WaveSpawnItem,
} from '../types/game';
import { createSeededRng } from '../utils/rng';

export const CLAN_PROFILES: Record<ClanId, ClanProfile> = {
  SUNPETAL_KIN: {
    id: 'SUNPETAL_KIN',
    name: 'Sunpetal Kin',
    style: 'Balanced, push-based',
    actIntro: 'Holders of the home Plinths beneath Sunpetal Reach.',
    primaryColor: '#1b4332',
    secondaryColor: '#f5efe6',
    unitPool: [],
    approachWeights: [],
    waveTimingLabel: 'Defender',
    targetPriorityLabel: 'Protect Sanctuary Plinths',
    counterHabit: 'Relies on displacement and Blossom Grove cover.',
    counterLesson: 'Disrupt telegraphs before trading HP.',
  },
  CINDER_PACK: {
    id: 'CINDER_PACK',
    name: 'Cinder Pack',
    style: 'Fast rush',
    actIntro: 'Feral pack raiders surging along open flanks to overwhelm the weakest Plinth.',
    primaryColor: '#ea580c',
    secondaryColor: '#1e293b',
    unitPool: ['HOUND', 'DRONE'],
    approachWeights: [
      { label: 'Open Flank (Top/Bottom Edge)', weight: 60 },
      { label: 'Center Corridor', weight: 30 },
      { label: 'Split Pincer', weight: 10 },
    ],
    waveTimingLabel: 'Early surge (Turn 1 rush + Turn 2 flankers)',
    targetPriorityLabel: 'Targets weakest Sanctuary Plinth',
    counterHabit: 'Commits fast Hounds into narrow lanes where Monoliths sit.',
    counterLesson: 'Monolith slams (+2 dmg) and timely Plinth Shields.',
  },
  PRISM_AERIE: {
    id: 'PRISM_AERIE',
    name: 'Prism Aerie',
    style: 'Artillery',
    actIntro: 'Long-range prism batteries perched behind Chasms that punish tight formations.',
    primaryColor: '#0d9488',
    secondaryColor: '#f8fafc',
    unitPool: ['DRONE', 'HOUND'],
    approachWeights: [
      { label: 'Far-Edge Firing Lines (Cols G–H)', weight: 50 },
      { label: 'Split Overwatch', weight: 30 },
      { label: 'Center Bridge Push', weight: 20 },
    ],
    waveTimingLabel: 'Mid-battle pressure (Turns 2–3 artillery reinforcement)',
    targetPriorityLabel: 'Punishes clustering; retreats from melee contact',
    counterHabit: 'Drones disengage 1–2 tiles away from adjacent melee constructs.',
    counterLesson: 'Spread squad out and break firing lines with ranged push.',
  },
  STONEHIDE_BASTION: {
    id: 'STONEHIDE_BASTION',
    name: 'Stonehide Bastion',
    style: 'Siege',
    actIntro: 'Armored Bastion Tortoises marching down the center toward the old roots.',
    primaryColor: '#b45309',
    secondaryColor: '#334155',
    unitPool: ['TORTOISE', 'HOUND', 'DRONE'],
    approachWeights: [
      { label: 'Center Line to Nearest Plinth', weight: 70 },
      { label: 'North/South Flank Escort', weight: 20 },
      { label: 'Split Siege', weight: 10 },
    ],
    waveTimingLabel: 'Late heavy wave (Turn 3 twin Tortoises + escort)',
    targetPriorityLabel: 'Marches straight onto nearest Plinth',
    counterHabit: 'High 1-Armor plating resists light melee hits.',
    counterLesson: 'Chasm drops (instant kill) and armor-ignoring Prism Bolt.',
  },
  HOLLOW_COURT: {
    id: 'HOLLOW_COURT',
    name: 'Hollow Court',
    style: 'Adaptive',
    actIntro: 'Architects of the dying Bloom who study your last three defenses and counter-pick.',
    primaryColor: '#1e293b',
    secondaryColor: '#b91c1c',
    unitPool: ['TORTOISE', 'DRONE', 'HOUND'],
    approachWeights: [
      { label: 'Counter-Pick Against Recent Defense', weight: 65 },
      { label: 'Cross-Flank Pressure', weight: 25 },
      { label: 'Center Anchor', weight: 10 },
    ],
    waveTimingLabel: 'Multi-turn adaptive pressure (Turns 2 & 3)',
    targetPriorityLabel: 'Exploits your repeated fortification or cover habit',
    counterHabit: 'Adapts unit mix to punish your last 3 defensive setups.',
    counterLesson: 'Do not repeat the same fortification or positioning pattern.',
  },
  ROOTWRIGHT_GUILD: {
    id: 'ROOTWRIGHT_GUILD',
    name: 'Rootwright Guild',
    style: 'Allied · Living Stone & Mossbacks',
    actIntro: 'Subterranean stone-shapers who tend crystal plinths and raise armored Mossback Sentinels.',
    primaryColor: '#15803d',
    secondaryColor: '#f5efe6',
    unitPool: [],
    approachWeights: [],
    waveTimingLabel: 'Allied Guild',
    targetPriorityLabel: 'Fortify Plinths & Stone Bulwarks',
    counterHabit: 'Crafts armored Mossback shells and deep sanctuary pillars.',
    counterLesson: 'Pair heavy armor with collision pushes.',
  },
  SUNKEN_LANTERNS: {
    id: 'SUNKEN_LANTERNS',
    name: 'Sunken Lanterns',
    style: 'Allied · Spark Sappers & Conduits',
    actIntro: 'Clever conduit-tinkers dwelling below the Basin who train Lantern Badgers to sap enemy lines.',
    primaryColor: '#d97706',
    secondaryColor: '#1e293b',
    unitPool: [],
    approachWeights: [],
    waveTimingLabel: 'Allied Tinkers',
    targetPriorityLabel: 'Sapper Traps & Armor-Piercing Arcs',
    counterHabit: 'Chains Marked targets with Ember Mines and Spark Lashes.',
    counterLesson: 'Exploit Conduits and armor-piercing combos.',
  },
  DRIFT_WEAVERS: {
    id: 'DRIFT_WEAVERS',
    name: 'Drift-Weaver Nomads',
    style: 'Allied · Sky-Bridgers & Glint Owls',
    actIntro: 'High-canyon wind-cantors who bond with Glint Owls to sweep foes across chasms.',
    primaryColor: '#0d9488',
    secondaryColor: '#f8fafc',
    unitPool: [],
    approachWeights: [],
    waveTimingLabel: 'Allied Nomads',
    targetPriorityLabel: 'Long-Range Gales & Mend Chimes',
    counterHabit: 'Uses 2-tile gusts and long-range healing chimes from safe perches.',
    counterLesson: 'Control vertical lanes with ranged displacement.',
  },
};

export interface TerrainTemplateSpec {
  id: string;
  title: string;
  subtitle: string;
  totalTurns: number;
  startingEp: number;
  terrainRows: string[];
  playerSpawns: Array<{ unitClass: 'AILURUS' | 'LYNX' | 'KESTREL'; x: number; y: number }>;
  abilityTags: AbilityTag[];
}

export const TERRAIN_TEMPLATES: Record<string, TerrainTemplateSpec> = {
  'sunpetal-reach': {
    id: 'sunpetal-reach',
    title: 'Sunpetal Reach',
    subtitle: 'Twin Sanctuary Plinths flanked by thickets, high ridges, and pods',
    totalTurns: 4,
    startingEp: 2,
    terrainRows: [
      '..B.TM..',
      'HS..C.H.',
      '..MTP.B.',
      '.B.T.M..',
      '.S..C...',
      '..M.H.B.',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 2, y: 1 },
      { unitClass: 'LYNX', x: 2, y: 4 },
      { unitClass: 'KESTREL', x: 0, y: 2 },
    ],
    abilityTags: ['binding_constraint', 'second_order', 'margin_of_safety'],
  },
  'shattered-causeway': {
    id: 'shattered-causeway',
    title: 'Shattered Causeway',
    subtitle: 'Narrow stone bridges, high perches, and Abyssal Chasms',
    totalTurns: 5,
    startingEp: 2,
    terrainRows: [
      '..XX..M.',
      '.S.TCP..',
      'H.M..X..',
      '.B..XXH.',
      '.S.CPT..',
      '..XX..B.',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 1, y: 2 },
      { unitClass: 'LYNX', x: 2, y: 4 },
      { unitClass: 'KESTREL', x: 0, y: 3 },
    ],
    abilityTags: ['second_order', 'inversion', 'opportunity_cost'],
  },
  'heart-of-grove': {
    id: 'heart-of-grove',
    title: 'Heart of the Grove',
    subtitle: 'Inner sanctuary anchored behind tangled thickets and ridges',
    totalTurns: 5,
    startingEp: 3,
    terrainRows: [
      '..M.HB..',
      'HBTC..M.',
      'S..MPT.X',
      'S..B...X',
      '.B.C.HM.',
      '..MT.B..',
    ],
    playerSpawns: [
      { unitClass: 'LYNX', x: 1, y: 2 },
      { unitClass: 'AILURUS', x: 2, y: 3 },
      { unitClass: 'KESTREL', x: 1, y: 4 },
    ],
    abilityTags: ['binding_constraint', 'pareto', 'ooda'],
  },
  'prism-terraces': {
    id: 'prism-terraces',
    title: 'Prism Terraces',
    subtitle: 'Elevated sniper ridges overlooking split chasm channels',
    totalTurns: 4,
    startingEp: 2,
    terrainRows: [
      '..B.X...',
      'HS..CTM.',
      '..M.PH..',
      '...TX.B.',
      '.S.C.H..',
      '..M.T.B.',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 2, y: 1 },
      { unitClass: 'LYNX', x: 2, y: 4 },
      { unitClass: 'KESTREL', x: 1, y: 2 },
    ],
    abilityTags: ['inversion', 'second_order', 'causal_reasoning'],
  },
  'outpost-breach': {
    id: 'outpost-breach',
    title: 'Outpost Breach',
    subtitle: 'Offensive strike lane against fortified Enemy Relay Beacons',
    totalTurns: 5,
    startingEp: 3,
    terrainRows: [
      '..B..M.E',
      '.C..PH..',
      '.HM.TX..',
      '...TP.M.',
      '.C..HB..',
      '..M..X.E',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 2, y: 1 },
      { unitClass: 'LYNX', x: 2, y: 4 },
      { unitClass: 'KESTREL', x: 0, y: 2 },
    ],
    abilityTags: ['second_order', 'pareto', 'ooda'],
  },
  'vault-heist': {
    id: 'vault-heist',
    title: 'Sunpetal Vault Heist',
    subtitle: 'Seize the eastern Sunpetal Core Crate and extract to Columns A–B',
    totalTurns: 5,
    startingEp: 3,
    terrainRows: [
      '..B..M..',
      'Z.CT.P..',
      '.HM.TX.F',
      '.B..MH..',
      'Z.CT.P..',
      '..B..M..',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 1, y: 1 },
      { unitClass: 'LYNX', x: 1, y: 4 },
      { unitClass: 'KESTREL', x: 0, y: 2 },
    ],
    abilityTags: ['ooda', 'opportunity_cost', 'second_order'],
  },
  'tri-sector-relay': {
    id: 'tri-sector-relay',
    title: 'Tri-Sector Relay (A·B·C)',
    subtitle: 'Control Zones A, B, and C to sever rival clan supply routes',
    totalTurns: 5,
    startingEp: 3,
    terrainRows: [
      '..B..M..',
      '.C.1.HP.',
      '.HM.B.M.',
      '.BT.2..C',
      '..P.T3..',
      '..M..B..',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 0, y: 1 },
      { unitClass: 'LYNX', x: 0, y: 3 },
      { unitClass: 'KESTREL', x: 1, y: 4 },
    ],
    abilityTags: ['pareto', 'binding_constraint', 'ooda'],
  },
  'crucible-ring': {
    id: 'crucible-ring',
    title: 'Abyssal Crucible Ring',
    subtitle: 'Fight inward as the Abyssal Storm closes around the center',
    totalTurns: 5,
    startingEp: 3,
    terrainRows: [
      'X.B..B.X',
      '.CHMT.P.',
      '.B.CBHM.',
      '.PT.BC..',
      '.M..P.C.',
      'X.B..B.X',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 1, y: 2 },
      { unitClass: 'LYNX', x: 2, y: 3 },
      { unitClass: 'KESTREL', x: 1, y: 1 },
    ],
    abilityTags: ['inversion', 'margin_of_safety', 'second_order'],
  },
  'supply-convoy': {
    id: 'supply-convoy',
    title: 'Last Supply Convoy Corridor',
    subtitle: 'Escort an armored Sunpetal wagon from Column A to eastern Extract Pads (Col H)',
    totalTurns: 5,
    startingEp: 3,
    terrainRows: [
      '..B..M.B',
      '..HM.TXZ',
      '.B..P...',
      '..C.TM..',
      '...X.HPZ',
      '..B..M..',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 1, y: 1 },
      { unitClass: 'LYNX', x: 1, y: 3 },
      { unitClass: 'KESTREL', x: 0, y: 4 },
    ],
    abilityTags: ['margin_of_safety', 'ooda', 'second_order'],
  },
};

function isWalkableChar(ch: string): boolean {
  return (
    ch === '.' ||
    ch === 'B' ||
    ch === 'T' ||
    ch === 'H' ||
    ch === 'C' ||
    ch === 'F' ||
    ch === 'Z' ||
    ch === '1' ||
    ch === '2' ||
    ch === '3'
  );
}

function findSafeSpawn(
  rows: string[],
  preferredX: number,
  preferredY: number,
  occupied: Set<string>
): { x: number; y: number } {
  const height = rows.length;
  const width = rows[0].length;
  for (let r = 0; r <= 6; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const x = preferredX + dx;
        const y = preferredY + dy;
        if (x < 3 || x >= width || y < 0 || y >= height) continue;
        const key = `${x},${y}`;
        if (occupied.has(key)) continue;
        if (isWalkableChar(rows[y][x])) {
          occupied.add(key);
          return { x, y };
        }
      }
    }
  }
  return { x: 6, y: 2 };
}

export function getHollowCourtAdaptation(history: DefenseHistoryEntry[]): {
  counterLabel: string;
  preferClass: EnemyUnitClass;
  preferLane: 'FLANK' | 'CENTER' | 'FAR_EDGE';
} {
  if (history.length === 0) {
    return {
      counterLabel: 'No prior defense pattern detected; deploying balanced probe.',
      preferClass: 'HOUND',
      preferLane: 'FLANK',
    };
  }

  const recent = history.slice(-3);
  const counts = { SHIELDS: 0, MONOLITHS: 0, GROVE_COVER: 0 };
  for (const h of recent) {
    counts[h.dominantCounterTag]++;
  }

  if (counts.SHIELDS >= counts.MONOLITHS && counts.SHIELDS >= counts.GROVE_COVER) {
    return {
      counterLabel:
        'Hollow Court noticed repeated Plinth Shielding — deploying multi-hit Hounds & Drones to strip shields early.',
      preferClass: 'HOUND',
      preferLane: 'FLANK',
    };
  }

  if (counts.MONOLITHS >= counts.GROVE_COVER) {
    return {
      counterLabel:
        'Hollow Court noticed Monolith-heavy defenses — deploying far-edge Prism Drones to stay clear of pillar slams.',
      preferClass: 'DRONE',
      preferLane: 'FAR_EDGE',
    };
  }

  return {
    counterLabel:
      'Hollow Court noticed Grove-camping cover — deploying armored Bastion Tortoises down the center line.',
    preferClass: 'TORTOISE',
    preferLane: 'CENTER',
  };
}

export interface BossEncounterSpec {
  bossId: BossId;
  act: 1 | 2 | 3;
  season: number;
  clanId: ClanId;
  unitClass: EnemyUnitClass;
  title: string;
  bossName: string;
  preferredTerritoryId: string;
  operationType: OperationType;
  terrainTemplateId: string;
  storyHook: string;
  rewardSummary: string;
  storyBeats: BattleStoryBeat[];
}

export const BOSS_ENCOUNTER_CONFIGS: Record<BossId, BossEncounterSpec> = {
  CINDER_ALPHA: {
    bossId: 'CINDER_ALPHA',
    act: 1,
    season: 4,
    clanId: 'CINDER_PACK',
    unitClass: 'HOUND',
    title: 'Varkos · Cinder Pack Alpha',
    bossName: 'Varkos, Cinder Alpha',
    preferredTerritoryId: 't-ashroot-ford',
    operationType: 'DEFENSE',
    terrainTemplateId: 'sunpetal-reach',
    storyHook:
      'Act I Finale Boss: Varkos leads the Cinder Pack in person with sweeping 3-tile Cinder Cleave arcs. Break his telegraphs and save the border Plinths!',
    rewardSummary: '+4 Bonus Sunpetals, +2 Recon Shards & +1 Garrison to Act I sanctuaries',
    storyBeats: [
      {
        id: 'cinder-boss-t1',
        trigger: 'TURN_1',
        speakerName: 'Varkos · Cinder Alpha',
        roleLabel: 'Act I War-Behemoth',
        portraitType: 'CINDER_ALPHA',
        line: 'Your little Sunpetal hounds guard ash and dead roots! Watch my Cinder Cleave sweep three tiles at once!',
      },
      {
        id: 'cinder-boss-t2',
        trigger: 'TURN_2',
        speakerName: 'Sora · Lynx Warden',
        roleLabel: 'Blossom Keeper',
        portraitType: 'SORA',
        line: 'Notice his orange SPLASH markers—one Kinetic Ram or Vine Lure shifts BOTH his main target and his cleave flank!',
      },
      {
        id: 'cinder-boss-half',
        trigger: 'BOSS_HALF_HP',
        speakerName: 'Varkos · Cinder Alpha',
        roleLabel: 'Enraged Alpha',
        portraitType: 'CINDER_ALPHA',
        line: 'Ghhk—my furnace plating cracks! Packmates, flood the ridge and burn those Plinths!',
      },
    ],
  },
  PRISM_ARCHON: {
    bossId: 'PRISM_ARCHON',
    act: 2,
    season: 8,
    clanId: 'PRISM_AERIE',
    unitClass: 'DRONE',
    title: 'Aurex · Prism Arch-Sentinel',
    bossName: 'Aurex, Prism Archon',
    preferredTerritoryId: 't-glass-arch',
    operationType: 'ZONE_CONTROL',
    terrainTemplateId: 'tri-sector-relay',
    storyHook:
      'Act II Finale Boss: Aurex commands the Shattered Causeway relays with long-range + Crossfire beams. Control Zones A·B·C or silence the Archon!',
    rewardSummary: '+5 Bonus Sunpetals, +3 Shards & Reclaimed Aerie Spotter chassis for Kennel',
    storyBeats: [
      {
        id: 'prism-boss-t1',
        trigger: 'TURN_1',
        speakerName: 'Aurex · Prism Archon',
        roleLabel: 'Act II Arch-Sentinel',
        portraitType: 'PRISM_ARCHON',
        line: 'Every bridge angle is calibrated. My Refracted Crossfire strikes five tiles in unison—cluster your constructs and burn.',
      },
      {
        id: 'prism-boss-t2',
        trigger: 'TURN_2',
        speakerName: 'Tarin · Kestrel Scout',
        roleLabel: 'Spotter',
        portraitType: 'TARIN',
        line: 'Spread between Zones A, B, and C so its + crossfire only grazes open stone, and drop Snares to cancel its volley!',
      },
      {
        id: 'prism-boss-half',
        trigger: 'BOSS_HALF_HP',
        speakerName: 'Aurex · Prism Archon',
        roleLabel: 'Shattered Halo',
        portraitType: 'PRISM_ARCHON',
        line: 'Prisms fracturing... Rerouting auxiliary Aerie escorts to maximum velocity!',
      },
    ],
  },
  HOLLOW_ARBITER: {
    bossId: 'HOLLOW_ARBITER',
    act: 3,
    season: 12,
    clanId: 'HOLLOW_COURT',
    unitClass: 'TORTOISE',
    title: 'Vesper · Hollow Court Arbiter',
    bossName: 'Vesper, Hollow Arbiter',
    preferredTerritoryId: 't-great-bloom',
    operationType: 'DEFENSE',
    terrainTemplateId: 'heart-of-grove',
    storyHook:
      'Act III Finale Boss: Arbiter Vesper descends upon the Great Bloom with heavy Null Resonance Quakes. Survive the siege or shatter Vesper to unlock the Epilogue!',
    rewardSummary: '+6 Bonus Sunpetals, +4 Shards & unlocks the Great Bloom Epilogue Decree',
    storyBeats: [
      {
        id: 'hollow-boss-t1',
        trigger: 'TURN_1',
        speakerName: 'Vesper · Hollow Arbiter',
        roleLabel: 'Act III Sovereign',
        portraitType: 'HOLLOW_ARBITER',
        line: 'Twelve seasons of siege patterns laid bare. Let the Heart of the Grove judge whether your Kin can withstand a Null Quake.',
      },
      {
        id: 'hollow-boss-t2',
        trigger: 'TURN_2',
        speakerName: 'Kael · Ailurus Strider',
        roleLabel: 'Outrider',
        portraitType: 'KAEL',
        line: 'Its 2 Armor shrugs off light hits—chain Volatile Pods, Chasm edges, or Tarin’s armor-piercing shots!',
      },
      {
        id: 'hollow-boss-half',
        trigger: 'BOSS_HALF_HP',
        speakerName: 'Vesper · Hollow Arbiter',
        roleLabel: 'Unmasked Resonance',
        portraitType: 'HOLLOW_ARBITER',
        line: 'Impressive... You broke your own habits. One final test for the Great Bloom!',
      },
    ],
  },
};

export function getActBossForSeason(season: number): BossEncounterSpec | null {
  if (season === 4) return BOSS_ENCOUNTER_CONFIGS.CINDER_ALPHA;
  if (season === 8) return BOSS_ENCOUNTER_CONFIGS.PRISM_ARCHON;
  if (season === 12) return BOSS_ENCOUNTER_CONFIGS.HOLLOW_ARBITER;
  return null;
}

/**
 * Deterministically builds a battle MissionConfig from a Clan profile, Terrain template, and stored Seed.
 */
export function generateSeededRaidMission(params: {
  territoryId: string;
  sectorCode: string;
  title: string;
  clanId: ClanId;
  terrainTemplateId: string;
  operationType?: OperationType;
  mutatorId?: SectorMutatorId;
  seed: number;
  difficulty: Difficulty;
  threat: number;
  defenseHistory?: DefenseHistoryEntry[];
  hasWildConstruct?: boolean;
  hasPrizeConstruct?: boolean;
  isBossEncounter?: boolean;
  bossId?: BossId;
}): MissionConfig {
  const {
    territoryId,
    sectorCode,
    title,
    clanId,
    terrainTemplateId,
    operationType = 'DEFENSE',
    mutatorId,
    seed,
    threat,
    defenseHistory = [],
    hasWildConstruct,
    hasPrizeConstruct,
    isBossEncounter,
    bossId,
  } = params;

  const rng = createSeededRng(seed);
  const template =
    operationType === 'ASSAULT'
      ? TERRAIN_TEMPLATES['outpost-breach']
      : operationType === 'CAPTURE_FLAG'
      ? TERRAIN_TEMPLATES['vault-heist']
      : operationType === 'ZONE_CONTROL'
      ? TERRAIN_TEMPLATES['tri-sector-relay']
      : operationType === 'BATTLE_ROYALE'
      ? TERRAIN_TEMPLATES['crucible-ring']
      : operationType === 'ESCORT_CONVOY'
      ? TERRAIN_TEMPLATES['supply-convoy']
      : TERRAIN_TEMPLATES[terrainTemplateId] ?? TERRAIN_TEMPLATES['sunpetal-reach'];
  const clan = CLAN_PROFILES[clanId];
  const rows = template.terrainRows;

  const occupied = new Set<string>();
  for (const ps of template.playerSpawns) {
    occupied.add(`${ps.x},${ps.y}`);
  }
  if (operationType === 'ESCORT_CONVOY') {
    occupied.add('0,2');
  }

  const laneChoice = rng.pickWeighted([
    { item: 'A', weight: clan.approachWeights[0]?.weight ?? 50 },
    { item: 'B', weight: clan.approachWeights[1]?.weight ?? 30 },
    { item: 'C', weight: clan.approachWeights[2]?.weight ?? 20 },
  ]);

  const yFromLane = (idx: number): number => {
    if (clanId === 'CINDER_PACK') {
      if (laneChoice === 'A') return idx % 2 === 0 ? 0 : 5;
      if (laneChoice === 'B') return idx % 2 === 0 ? 2 : 3;
      return idx % 2 === 0 ? 0 : 4;
    }
    if (clanId === 'STONEHIDE_BASTION') {
      if (laneChoice === 'A') return idx % 2 === 0 ? 2 : 3;
      if (laneChoice === 'B') return idx % 2 === 0 ? 1 : 4;
      return idx % 2 === 0 ? 0 : 5;
    }
    if (clanId === 'PRISM_AERIE') {
      if (laneChoice === 'A') return (idx * 2 + 1) % 6;
      return (idx * 2) % 6;
    }
    return rng.int(0, 5);
  };

  const initialEnemies: WaveSpawnItem[] = [];
  const reinforcements: WaveSpawn[] = [];

  if (clanId === 'CINDER_PACK') {
    const startCount = threat >= 4 ? 3 : 2;
    for (let i = 0; i < startCount; i++) {
      const pos = findSafeSpawn(rows, i === 2 ? 7 : 5 + (i % 2), yFromLane(i), occupied);
      initialEnemies.push({
        unitClass: i === 2 ? 'DRONE' : 'HOUND',
        x: pos.x,
        y: pos.y,
        clanId,
      });
    }
    const w2a = findSafeSpawn(rows, 7, yFromLane(3), occupied);
    const w2b = findSafeSpawn(rows, 6, yFromLane(4), occupied);
    reinforcements.push({
      turn: 2,
      spawns: [
        { unitClass: 'HOUND', x: w2a.x, y: w2a.y, clanId },
        { unitClass: 'HOUND', x: w2b.x, y: w2b.y, clanId },
      ],
    });
    if (threat >= 4) {
      const w3 = findSafeSpawn(rows, 7, 2, occupied);
      reinforcements.push({
        turn: 3,
        spawns: [{ unitClass: 'DRONE', x: w3.x, y: w3.y, clanId }],
      });
    }
  } else if (clanId === 'PRISM_AERIE') {
    const p1 = findSafeSpawn(rows, 7, yFromLane(0), occupied);
    const p2 = findSafeSpawn(rows, 7, yFromLane(1), occupied);
    const p3 = findSafeSpawn(rows, 5, 2, occupied);
    initialEnemies.push(
      { unitClass: 'DRONE', x: p1.x, y: p1.y, clanId },
      { unitClass: 'DRONE', x: p2.x, y: p2.y, clanId },
      { unitClass: 'HOUND', x: p3.x, y: p3.y, clanId }
    );
    const w2 = findSafeSpawn(rows, 7, yFromLane(2), occupied);
    const w3 = findSafeSpawn(rows, 6, yFromLane(3), occupied);
    reinforcements.push(
      { turn: 2, spawns: [{ unitClass: 'DRONE', x: w2.x, y: w2.y, clanId }] },
      { turn: 3, spawns: [{ unitClass: 'HOUND', x: w3.x, y: w3.y, clanId }] }
    );
  } else if (clanId === 'STONEHIDE_BASTION') {
    const s1 = findSafeSpawn(rows, 5, yFromLane(0), occupied);
    const s2 = findSafeSpawn(rows, 6, yFromLane(1), occupied);
    const s3 = findSafeSpawn(rows, 7, 4, occupied);
    initialEnemies.push(
      { unitClass: 'TORTOISE', x: s1.x, y: s1.y, clanId },
      { unitClass: 'HOUND', x: s2.x, y: s2.y, clanId },
      { unitClass: 'DRONE', x: s3.x, y: s3.y, clanId }
    );
    // Turn 3 signature twin Tortoises + escort
    const t3a = findSafeSpawn(rows, 6, 2, occupied);
    const t3b = findSafeSpawn(rows, 6, 3, occupied);
    const t3c = findSafeSpawn(rows, 7, 1, occupied);
    reinforcements.push({
      turn: 3,
      spawns: [
        { unitClass: 'TORTOISE', x: t3a.x, y: t3a.y, clanId },
        { unitClass: 'TORTOISE', x: t3b.x, y: t3b.y, clanId },
        { unitClass: 'HOUND', x: t3c.x, y: t3c.y, clanId },
      ],
    });
  } else {
    // Hollow Court adaptive profile
    const adapt = getHollowCourtAdaptation(defenseHistory);
    const e1 = findSafeSpawn(rows, adapt.preferLane === 'FAR_EDGE' ? 7 : 5, 1, occupied);
    const e2 = findSafeSpawn(rows, adapt.preferLane === 'FAR_EDGE' ? 7 : 5, 4, occupied);
    const e3 = findSafeSpawn(rows, 6, 2, occupied);
    initialEnemies.push(
      { unitClass: adapt.preferClass, x: e1.x, y: e1.y, clanId },
      { unitClass: adapt.preferClass, x: e2.x, y: e2.y, clanId },
      { unitClass: 'DRONE', x: e3.x, y: e3.y, clanId }
    );
    const w2 = findSafeSpawn(rows, 7, 0, occupied);
    const w3 = findSafeSpawn(rows, 6, 3, occupied);
    reinforcements.push(
      { turn: 2, spawns: [{ unitClass: 'HOUND', x: w2.x, y: w2.y, clanId }] },
      { turn: 3, spawns: [{ unitClass: 'TORTOISE', x: w3.x, y: w3.y, clanId }] }
    );
  }

  // Optional Wild or Rival Prize construct on territory
  if (hasPrizeConstruct && initialEnemies.length > 0) {
    initialEnemies[0].isPrize = true;
  } else if (hasWildConstruct) {
    const wp = findSafeSpawn(rows, 4, 3, occupied);
    initialEnemies.push({
      unitClass: rng.next() > 0.5 ? 'HOUND' : 'DRONE',
      x: wp.x,
      y: wp.y,
      isWild: true,
      clanId,
    });
  }

  const bossSpec = isBossEncounter && bossId ? BOSS_ENCOUNTER_CONFIGS[bossId] : null;
  if (bossSpec) {
    const bossPos = findSafeSpawn(rows, 6, 2, occupied);
    initialEnemies[0] = {
      unitClass: bossSpec.unitClass,
      x: bossPos.x,
      y: bossPos.y,
      isBoss: true,
      bossId: bossSpec.bossId,
      clanId: bossSpec.clanId,
    };
  }

  const subtitleByMode: Record<OperationType, string> = {
    DEFENSE: bossSpec ? `Act ${bossSpec.act} Boss Finale · ${bossSpec.bossName}` : `${clan.name} Assault · ${template.title}`,
    ASSAULT: `Offensive Strike · ${clan.name} Outpost`,
    CAPTURE_FLAG: `Vault Heist · Reclaim ${clan.name} Sunpetal Reserves`,
    ZONE_CONTROL: bossSpec ? `Act ${bossSpec.act} Boss Finale · ${bossSpec.bossName}` : `Zone Control A·B·C · ${clan.name} Relay Sector`,
    BATTLE_ROYALE: `Battle Royale · ${clan.name} Crucible Ring`,
    ESCORT_CONVOY: `Escort Convoy · Shepherd Cargo Through ${clan.name}`,
  };

  const briefingByMode: Record<OperationType, string> = {
    DEFENSE: bossSpec
      ? bossSpec.storyHook
      : clanId === 'HOLLOW_COURT'
      ? getHollowCourtAdaptation(defenseHistory).counterLabel
      : clan.actIntro,
    ASSAULT: `Breach ${title} and shatter both Enemy Relay Beacons before Turn ${template.totalTurns} ends.`,
    CAPTURE_FLAG: `Infiltrate ${title}, seize the stolen Sunpetal Core from the eastern Vault, and extract onto a western Extraction Pad before Turn ${template.totalTurns} ends.`,
    ZONE_CONTROL: bossSpec
      ? bossSpec.storyHook
      : `Capture Control Zones A, B, and C across ${title}. Win immediately if you hold all 3 zones at turn end, or hold strictly more zones than ${clan.name} when Turn ${template.totalTurns} ends.`,
    BATTLE_ROYALE: `The Abyssal Storm collapses inward every turn across ${title}. Stay inside the safe center, shove rivals into active storm tiles, and eliminate every enemy construct.`,
    ESCORT_CONVOY: `Escort the armored Supply Convoy from A3 across ${title} onto an eastern Extraction Pad (Col H) before Turn ${template.totalTurns} ends! Keep the Convoy intact for +2 bonus Sunpetals.`,
  };

  const defaultOperationBeats: BattleStoryBeat[] = bossSpec
    ? bossSpec.storyBeats
    : operationType === 'ASSAULT'
    ? [
        {
          id: `beat-assault-${seed}`,
          trigger: 'TURN_1',
          speakerName: 'Kael · Ailurus Strider',
          roleLabel: 'Outrider Vanguard',
          portraitType: 'KAEL',
          line: `Relay Beacons sighted inside ${title}. Crack their emitters fast—slamming guards into Beacons chips them down cleanly!`,
        },
      ]
    : operationType === 'CAPTURE_FLAG'
    ? [
        {
          id: `beat-flag-${seed}`,
          trigger: 'TURN_1',
          speakerName: 'Tarin · Kestrel Scout',
          roleLabel: 'Recon Spotter',
          portraitType: 'TARIN',
          line: `Sunpetal reserves spotted on the eastern plinth in ${title}. Grab the Core and sprint back to Column A!`,
        },
      ]
    : operationType === 'ESCORT_CONVOY'
    ? [
        {
          id: `beat-convoy-${seed}`,
          trigger: 'TURN_1',
          speakerName: 'Vael · Hearth Quartermaster',
          roleLabel: 'Convoy Liaison',
          portraitType: 'VAEL',
          line: `Keep ${clan.name} off the Supply Convoy! Shove blockers aside with Cargo Ram and guide the wagon onto Column H extraction pads.`,
        },
      ]
    : [];

  let objectiveShift: MissionConfig['objectiveShift'];
  if (operationType === 'ESCORT_CONVOY') {
    objectiveShift = {
      id: `shift-convoy-${seed}`,
      triggerTurn: 3,
      kind: 'CONVOY_AMBUSH_REROUTE',
      title: 'Objective Shift · Flank Ambush & Relief Pad',
      announcement: `${clan.name} sprang a Turn 3 roadblock ahead of the bridge! Pioneers opened an alternate northern Extract Pad at H1.`,
      speakerName: 'Vael · Hearth Quartermaster',
      roleLabel: 'Convoy Signal',
      portraitType: 'VAEL',
      openExtractCoords: [{ x: 7, y: 0 }],
      extraSpawns: [{ unitClass: 'HOUND', x: 6, y: 1, clanId }],
    };
  } else if (!bossSpec && seed % 2 === 0 && operationType === 'DEFENSE') {
    objectiveShift = {
      id: `shift-def-convoy-${seed}`,
      triggerTurn: 3,
      kind: 'EMERGENCY_CONVOY_RESCUE',
      title: 'Objective Shift · Emergency Salvage Convoy',
      announcement: `A battered Supply Convoy entered at A4! Hold >=1 Plinth until Turn ${template.totalTurns} OR escort the Convoy onto East Extract (Col H) for immediate victory!`,
      speakerName: 'Sora · Lynx Warden',
      roleLabel: 'Blossom Keeper',
      portraitType: 'SORA',
      spawnConvoyAt: { x: 0, y: 3 },
      openExtractCoords: [
        { x: 7, y: 1 },
        { x: 7, y: 4 },
      ],
    };
  } else if (!bossSpec && seed % 2 === 1 && operationType === 'ASSAULT') {
    objectiveShift = {
      id: `shift-assault-core-${seed}`,
      triggerTurn: 3,
      kind: 'CORE_EJECTION_EXTRACT',
      title: 'Objective Shift · Ejected Vault Core',
      announcement: `Outpost tremors ejected a charged Vault Core at G3! Shatter remaining Beacons OR snatch the Core and extract west (A2 / A5)!`,
      speakerName: 'Kael · Ailurus Strider',
      roleLabel: 'Outrider Vanguard',
      portraitType: 'KAEL',
      dropFlagAt: { x: 6, y: 2 },
      openExtractCoords: [
        { x: 0, y: 1 },
        { x: 0, y: 4 },
      ],
    };
  }

  return {
    id: `${territoryId}-${seed}`,
    sectorCode,
    title: bossSpec ? `${bossSpec.bossName} · ${title}` : title,
    subtitle: subtitleByMode[operationType],
    briefing: briefingByMode[operationType],
    operationType,
    terrainTemplateId: template.id,
    mutatorId,
    totalTurns: bossSpec ? Math.max(template.totalTurns, 5) : template.totalTurns,
    startingEp: bossSpec ? Math.max(template.startingEp, 3) : template.startingEp,
    terrainRows: template.terrainRows,
    playerSpawns: template.playerSpawns,
    escortConvoySpawn: operationType === 'ESCORT_CONVOY' ? { x: 0, y: 2 } : undefined,
    objectiveShift,
    initialEnemies,
    reinforcements,
    clanId,
    abilityTags: template.abilityTags,
    isBossEncounter: Boolean(bossSpec),
    bossId: bossSpec?.bossId,
    bossRewardSummary: bossSpec?.rewardSummary,
    storyBeats: defaultOperationBeats,
  };
}
