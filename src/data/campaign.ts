import {
  AdoptionCandidate,
  BondPerkChoice,
  CompanionRecord,
  HearthEncounterSpec,
  TerritoryNode,
  VoiceVariant,
} from '../types/game';
import {
  ELDER_BRAM_PORTRAIT,
  HOLLOW_ENVOY_PORTRAIT,
  UNIT_PORTRAITS,
  VEYRA_PORTRAIT,
} from './portraits';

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
    mutatorId: 'BLOOM_SPORE_SURGE',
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
    mutatorId: 'ASH_WINDS',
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
    clanId: 'PRISM_AERIE',
    terrainTemplateId: 'prism-terraces',
    terrainLabel: 'Prism Terraces',
    mutatorId: 'OVERCHARGED_CONDUITS',
    status: 'CONTESTED',
    sunpetalYield: 4,
    shardYield: 1,
    garrison: 2,
    threat: 3,
    hasPrizeConstruct: true,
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
    mutatorId: 'SOLAR_FLARE',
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
    mutatorId: 'SHIFTING_RIFT_TILES',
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
    mutatorId: 'OVERCHARGED_CONDUITS',
    status: 'CONTESTED',
    sunpetalYield: 3,
    shardYield: 4,
    garrison: 2,
    threat: 4,
    hasWildConstruct: true,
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
    mutatorId: 'SHIFTING_RIFT_TILES',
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
    mutatorId: 'ASH_WINDS',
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
    mutatorId: 'SOLAR_FLARE',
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
    mutatorId: 'OVERCHARGED_CONDUITS',
    status: 'THREATENED',
    sunpetalYield: 5,
    shardYield: 4,
    garrison: 3,
    threat: 5,
    hasWildConstruct: true,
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
    mutatorId: 'BLOOM_SPORE_SURGE',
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
    mutatorId: 'BLOOM_SPORE_SURGE',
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
    growthStage: 2,
    battlesFought: 0,
    selectedPerks: {},
    baseHp: 8,
    baseMove: 4,
    baseArmor: 1,
    voice: 'Standard',
    cooldownSeasons: 0,
    origin: 'Starter',
    recruitedClan: 'SUNPETAL_KIN',
  },
  {
    id: 'comp-lynx-sora',
    name: 'Lynx Warden',
    pilotName: 'Sora (Blossom Keeper)',
    unitClass: 'LYNX',
    family: 'Feline',
    bondLevel: 1,
    growthStage: 2,
    battlesFought: 0,
    selectedPerks: {},
    baseHp: 10,
    baseMove: 3,
    baseArmor: 1,
    voice: 'Standard',
    cooldownSeasons: 0,
    origin: 'Starter',
    recruitedClan: 'SUNPETAL_KIN',
  },
  {
    id: 'comp-kestrel-tarin',
    name: 'Kestrel Scout',
    pilotName: 'Tarin (Spotter)',
    unitClass: 'KESTREL',
    family: 'Avian',
    bondLevel: 1,
    growthStage: 2,
    battlesFought: 0,
    selectedPerks: {},
    baseHp: 6,
    baseMove: 4,
    baseArmor: 0,
    voice: 'Standard',
    cooldownSeasons: 0,
    origin: 'Starter',
    recruitedClan: 'SUNPETAL_KIN',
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
    body: 'Beneath the Basin sleeps the Great Bloom. Meet friendly guild envoys at your Hearth, adopt stray Sprout constructs to grow in battle, and repel the Cinder Pack and southern Aerie scouts.',
  },
  2: {
    title: 'Act II · Shattered Causeway',
    body: 'Drift-Weaver nomads and Sunken Lantern tinkers cross the chasm bridges ahead. Expand your Kennel through adoption, Wild taming, and Breeding—though stealing rival Prizes ignites Clan Grudges.',
  },
  3: {
    title: 'Act III · Heart of the Grove',
    body: 'Ascend your companions to Apex Bloom form as the Stonehide Bastion and adaptive Hollow Court converge. At Season 12, choose whether to Reseed the Basin in shared light or Harvest every Plinth.',
  },
};

export const ADOPTION_SANCTUARY_POOL: AdoptionCandidate[] = [
  {
    id: 'adopt-bramble-mossback',
    name: 'Bramble Mossback',
    pilotName: 'Apprentice Tomas (Rootwright)',
    unitClass: 'MOSSBACK',
    family: 'Chelonian',
    clanId: 'ROOTWRIGHT_GUILD',
    voice: 'Bulwark',
    baseHp: 10,
    baseMove: 3,
    baseArmor: 2,
    costSunpetals: 2,
    minSeason: 1,
    storyBlurb:
      'A gentle Rootwright sanctuary guardian plated in crystal moss. Shrugs off light chip hits and anchors choke points.',
  },
  {
    id: 'adopt-spark-badger',
    name: 'Spark Lantern Badger',
    pilotName: 'Nyx (Spark-Tinker)',
    unitClass: 'BADGER',
    family: 'Mustelid',
    clanId: 'SUNKEN_LANTERNS',
    voice: 'Kinetic',
    baseHp: 8,
    baseMove: 4,
    baseArmor: 0,
    costSunpetals: 2,
    minSeason: 1,
    storyBlurb:
      'Conduit sapper raised beneath Ochre Quarry. Marks armored targets, throws mines 3 tiles, and pairs with Ailurus in the Hearth.',
  },
  {
    id: 'adopt-zephyr-owl',
    name: 'Zephyr Glint Owl',
    pilotName: 'Lyra (Gale-Cantor)',
    unitClass: 'OWL',
    family: 'Avian',
    clanId: 'DRIFT_WEAVERS',
    voice: 'Spotter',
    baseHp: 7,
    baseMove: 4,
    baseArmor: 0,
    costSunpetals: 3,
    minSeason: 1,
    storyBlurb:
      'High-thermal wind-mystic that knocks foes 2 tiles from afar, heals allies at Range 3, and pairs with Kestrel in the Hearth.',
  },
  {
    id: 'adopt-ember-kit',
    name: 'Cinder-Pelt Strider',
    pilotName: 'Veyra (Pack Defector)',
    unitClass: 'AILURUS',
    family: 'Mustelid',
    clanId: 'CINDER_PACK',
    voice: 'Kinetic',
    baseHp: 8,
    baseMove: 4,
    baseArmor: 1,
    costSunpetals: 2,
    minSeason: 1,
    storyBlurb:
      'Rescued Cinder-border outrider kit eager for a real squad. Strong +1 Push Kinetic lineage ready to grow.',
  },
  {
    id: 'adopt-dewclaw-cub',
    name: 'Dewclaw Lynx Cub',
    pilotName: 'Sora’s Sanctuary Foster',
    unitClass: 'LYNX',
    family: 'Feline',
    clanId: 'SUNPETAL_KIN',
    voice: 'Bulwark',
    baseHp: 10,
    baseMove: 3,
    baseArmor: 1,
    costSunpetals: 2,
    minSeason: 1,
    storyBlurb:
      'Young Feline blossom warden rescued near Sunpetal Gate—lets Sora breed a Bulwark lineage in the Hearth.',
  },
  {
    id: 'adopt-slate-kestrel',
    name: 'Gale-Crest Kestrel',
    pilotName: 'Orin (Aerie Ex-Spotter)',
    unitClass: 'KESTREL',
    family: 'Avian',
    clanId: 'PRISM_AERIE',
    voice: 'Spotter',
    baseHp: 6,
    baseMove: 4,
    baseArmor: 0,
    costSunpetals: 2,
    minSeason: 2,
    storyBlurb:
      'Decommissioned Aerie scout re-tuned with Spotter optics (+1 Max Range on ranged shots).',
  },
  {
    id: 'adopt-ironforge-badger',
    name: 'Ironforge Badger',
    pilotName: 'Rurik (Stonehide Sapper)',
    unitClass: 'BADGER',
    family: 'Mustelid',
    clanId: 'STONEHIDE_BASTION',
    voice: 'Bulwark',
    baseHp: 9,
    baseMove: 3,
    baseArmor: 1,
    costSunpetals: 3,
    minSeason: 2,
    storyBlurb:
      'Chapter 2 bastion-plated sapper trained on quarry chokepoints—lays traps and withstands counterfire (+1 Armor).',
  },
  {
    id: 'adopt-prism-bane-owl',
    name: 'Prism-Bane Owl',
    pilotName: 'Seren (Causeway Cantor)',
    unitClass: 'OWL',
    family: 'Avian',
    clanId: 'DRIFT_WEAVERS',
    voice: 'Kinetic',
    baseHp: 8,
    baseMove: 4,
    baseArmor: 0,
    costSunpetals: 3,
    minSeason: 5,
    storyBlurb:
      'Chapter 3 gale-mystic honed on Shattered Causeway—adds Kinetic knockback to send armored drones off chasm ledges.',
  },
  {
    id: 'adopt-great-root-mossback',
    name: 'Great-Root Mossback',
    pilotName: 'Warden Tovin (Ancient Keeper)',
    unitClass: 'MOSSBACK',
    family: 'Chelonian',
    clanId: 'ROOTWRIGHT_GUILD',
    voice: 'Bulwark',
    baseHp: 12,
    baseMove: 3,
    baseArmor: 2,
    costSunpetals: 4,
    minSeason: 9,
    storyBlurb:
      'Chapter 4-5 elderheart sanctuary bastion with deep margin-of-safety plating built to anchor the Grand Convergence.',
  },
];

export function getSeasonalAdoptionCandidates(
  season: number,
  kennel: CompanionRecord[]
): AdoptionCandidate[] {
  const existingNames = new Set(kennel.map((c) => c.name));
  const eligible = ADOPTION_SANCTUARY_POOL.filter(
    (cand) => cand.minSeason <= season && !existingNames.has(cand.name)
  ).sort((a, b) => b.minSeason - a.minSeason);
  const fallback = ADOPTION_SANCTUARY_POOL.filter((cand) => !existingNames.has(cand.name));
  const pool =
    eligible.length >= 3 ? eligible : fallback.length > 0 ? fallback : ADOPTION_SANCTUARY_POOL;
  return pool.slice(0, 4);
}

export const HEARTH_ENCOUNTERS: HearthEncounterSpec[] = [
  {
    id: 'enc-s1-bram',
    season: 1,
    clanId: 'ROOTWRIGHT_GUILD',
    characterName: 'Elder Bram',
    roleLabel: 'Guildmaster · Rootwright Guild',
    portraitSrc: ELDER_BRAM_PORTRAIT,
    title: 'An Ally Beneath the Roots',
    dialogue:
      '“Well met, Warden! We Rootwrights carved the old Plinths long before the Cinder Pack started burning bridges. One of our young Mossback Sentinels lost its patrol near Sunpetal Gate—take it into your Kennel, or take our survey charts to read enemy lanes.”',
    choices: [
      {
        id: 'bram-adopt',
        label: 'Adopt "Bramble" (Mossback Sentinel)',
        effectSummary: 'Free Recruit · New Armored Class (Chelonian) joins Kennel at Stage 1 Sprout',
        adoptCandidateId: 'adopt-bramble-mossback',
        outcomeText:
          'Bramble lumbers warmly beside Sora’s hearth. Deploy or nurture Bramble in Kennel & Hearth!',
      },
      {
        id: 'bram-intel',
        label: 'Accept Guild Survey & Quarry Stone',
        effectSummary: '+2 Recon Shards · +1 Garrison on Sunpetal Gate',
        shardsDelta: 2,
        reinforceGarrison: 1,
        outcomeText:
          'Bram hands over crystal sounding-rods and sends two masons to shore up your home gate.',
      },
    ],
  },
  {
    id: 'enc-s2-nyx',
    season: 2,
    clanId: 'SUNKEN_LANTERNS',
    characterName: 'Nyx',
    roleLabel: 'Master Tinker · Sunken Lanterns',
    portraitSrc: UNIT_PORTRAITS.BADGER,
    title: 'Sparks from the Lower Conduits',
    dialogue:
      '“Your squad fights cleanly on the flagstones, Warden. Our Sunken Lanterns keep the subterranean conduits lit—if you have a berth, my Lantern Badger sapper can mark armored foes and sling mines right into Cinder flanks.”',
    choices: [
      {
        id: 'nyx-adopt',
        label: 'Recruit "Spark Lantern Badger"',
        effectSummary: 'Free Recruit · New Sapper Class (Mustelid) joins Kennel at Stage 1 Sprout',
        adoptCandidateId: 'adopt-spark-badger',
        outcomeText:
          'Nyx’s Lantern Badger snaps its copper coils briskly—and shares the Mustelid family with Kael for Hearth breeding!',
      },
      {
        id: 'nyx-cache',
        label: 'Trade for Conduit Sunpetals',
        effectSummary: '+3 Sunpetals · +1 Recon Shard',
        sunpetalsDelta: 3,
        shardsDelta: 1,
        outcomeText:
          'Nyx siphons reserve amber sap from the lower vault into your storage flasks.',
      },
    ],
  },
  {
    id: 'enc-s3-lyra',
    season: 3,
    clanId: 'DRIFT_WEAVERS',
    characterName: 'Lyra',
    roleLabel: 'Gale-Cantor · Drift-Weaver Nomads',
    portraitSrc: UNIT_PORTRAITS.OWL,
    title: 'Wings Over the Causeway',
    dialogue:
      '“Prism Aerie batteries think they own the skyways, yet their drones fly blind in crosswinds. My apprentice Glint Owl can hurl raiders two tiles toward any chasm—or we can train your current Sprouts to awaken faster.”',
    choices: [
      {
        id: 'lyra-adopt',
        label: 'Adopt "Zephyr Glint Owl"',
        effectSummary: 'Free Recruit · New Wind Mystic Class (Avian) joins Kennel at Stage 1 Sprout',
        adoptCandidateId: 'adopt-zephyr-owl',
        outcomeText:
          'Zephyr folds its brass-tipped wings cleanly beside Tarin—opening Avian Hearth breeding too!',
      },
      {
        id: 'lyra-growth',
        label: 'Thermal Awakening Training',
        effectSummary: 'Awaken/Grow your youngest Kennel construct +1 Stage · +1 Shard',
        promoteLowestGrowth: true,
        shardsDelta: 1,
        outcomeText:
          'Lyra runs your squad through high-altitude wind drills, accelerating your construct’s growth!',
      },
    ],
  },
  {
    id: 'enc-s4-veyra',
    season: 4,
    clanId: 'CINDER_PACK',
    characterName: 'Veyra',
    roleLabel: 'Ex-Outrider · Cinder Pack Defector',
    portraitSrc: VEYRA_PORTRAIT,
    title: 'Ashes Turned Against Varkos',
    dialogue:
      '“Varkos is rallying for the Season 4 Alpha assault. I walked out when he ordered Plinths torched instead of claimed. Let my orphaned Ailurus kit run with your Kin—or take my pack routes to cool Cinder anger.”',
    choices: [
      {
        id: 'veyra-adopt',
        label: 'Adopt "Cinder-Pelt Strider"',
        effectSummary: 'Free Recruit · Kinetic Ailurus joins Kennel · +1 Shard',
        adoptCandidateId: 'adopt-ember-kit',
        shardsDelta: 1,
        outcomeText:
          'Veyra’s scarred Ailurus bonds instantly with Kael, bringing fierce Kinetic knockback to your bench.',
      },
      {
        id: 'veyra-parley',
        label: 'Send Truce Emissaries',
        effectSummary: '-25 Cinder Pack Grudge · +2 Sunpetals',
        grudgeDelta: { clanId: 'CINDER_PACK', amount: -25 },
        sunpetalsDelta: 2,
        outcomeText:
          'Veyra’s border scouts divert half a Cinder raiding column away from your outer posts.',
      },
    ],
  },
  {
    id: 'enc-s5-orin',
    season: 5,
    clanId: 'PRISM_AERIE',
    characterName: 'Orin',
    roleLabel: 'Archivist · Prism Aerie Dissident',
    portraitSrc: UNIT_PORTRAITS.KESTREL,
    title: 'Cracks in the Aerie Prism',
    dialogue:
      '“Act II opens across the Shattered Causeway. Not everyone in the Aerie agrees with Aurex’s blockade—I have an unbonded Spotter Kestrel looking for true air, and cipher keys to our bridge relays.”',
    choices: [
      {
        id: 'orin-adopt',
        label: 'Adopt "Gale-Crest Kestrel"',
        effectSummary: 'Free Recruit · Spotter Kestrel (+1 Max Range) joins Kennel',
        adoptCandidateId: 'adopt-slate-kestrel',
        outcomeText:
          'Orin tunes the Kestrel’s prism lenses and hands you the leash.',
      },
      {
        id: 'orin-ciphers',
        label: 'Take Aerie Bridge Ciphers',
        effectSummary: '+3 Recon Shards · -15 Prism Aerie Grudge',
        shardsDelta: 3,
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: -15 },
        outcomeText:
          'Orin’s cipher slates unlock extra Recon tiers before your Causeway push.',
      },
    ],
  },
  {
    id: 'enc-s7-bram',
    season: 7,
    clanId: 'ROOTWRIGHT_GUILD',
    characterName: 'Elder Bram',
    roleLabel: 'Deepforge Artisan · Rootwright Guild',
    portraitSrc: ELDER_BRAM_PORTRAIT,
    title: 'Heartwood Awakening',
    dialogue:
      '“Your constructs have weathered storms and bridge-rifts alike. Bring your companions to the warm kiln—we can temper one frame to its next Growth Stage right now, or reinforce your weakest border before the Archon stirs.”',
    choices: [
      {
        id: 'bram-evolve',
        label: 'Temper Construct Growth Stage',
        effectSummary: 'Promote your lowest-stage construct (+Stage Growth) · +2 Sunpetals',
        promoteLowestGrowth: true,
        sunpetalsDelta: 2,
        outcomeText:
          'Glowing root-amber fuses into the construct’s joints—its Growth Stage climbs higher!',
      },
      {
        id: 'bram-fortify',
        label: 'Reinforce Frontier Masonry',
        effectSummary: '+2 Garrison on Home Territory · +2 Shards',
        reinforceGarrison: 2,
        shardsDelta: 2,
        outcomeText:
          'Rootwright stone-workers seal your frontier approaches ahead of the coming siege.',
      },
    ],
  },
  {
    id: 'enc-s9-vael',
    season: 9,
    clanId: 'HOLLOW_COURT',
    characterName: 'Envoy Vael',
    roleLabel: 'Speaker · The Hollow Court',
    portraitSrc: HOLLOW_ENVOY_PORTRAIT,
    title: 'The Court Weighs Your Habits',
    dialogue:
      '“Warden of the Sunpetal Kin. Arbiter Vesper has watched every Plinth you shielded and every pillar you raised. Yet even the Hollow Court wonders if the Bloom might endure another way—accept our Sunpetal offering or spar with Stonehide openly.”',
    choices: [
      {
        id: 'vael-bloom',
        label: 'Accept Court Bloom-Draft',
        effectSummary: '+4 Sunpetals · Promote lowest-stage construct (+Stage Growth)',
        sunpetalsDelta: 4,
        promoteLowestGrowth: true,
        outcomeText:
          'Vael leaves a pale crystal phial—its sap surges straight through your Kennel’s youngest construct.',
      },
      {
        id: 'vael-truce',
        label: 'Broker Stonehide Safe-Conduct',
        effectSummary: '-25 Stonehide Grudge · +3 Recon Shards',
        grudgeDelta: { clanId: 'STONEHIDE_BASTION', amount: -25 },
        shardsDelta: 3,
        outcomeText:
          'Stonehide siege captains lower their banners along one flank, buying breathing room.',
      },
    ],
  },
];

