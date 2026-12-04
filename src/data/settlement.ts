import {
  Chapter1LessonId,
  ClanId,
  SettlementSupplyState,
} from '../types/game';

export const INITIAL_SETTLEMENT_STATE: SettlementSupplyState = {
  grain: 34,
  granaryHarvest: 48,
  granaryLoss: 14,
  granaryDemand: 52,
  resonance: 28,
  conduitGenerated: 40,
  conduitLoss: 11,
  conduitDemand: 35,
  amberStock: 4,
  villagerHappiness: 54,
  totalHands: 12,
  assignedHands: 4,
  injuredHands: 2,
  completedCommandIds: [],
  caravanContractsDone: [],
  chapter1LessonsUnlocked: [],
  history6Periods: [
    {
      period: 'P-5',
      grainNet: 4,
      grainStock: 76,
      resonanceNet: 3,
      resonanceCharge: 49,
      amberProduced: 6,
    },
    {
      period: 'P-4',
      grainNet: -2,
      grainStock: 74,
      resonanceNet: -1,
      resonanceCharge: 48,
      amberProduced: 5,
    },
    {
      period: 'P-3',
      grainNet: -6,
      grainStock: 68,
      resonanceNet: -3,
      resonanceCharge: 45,
      amberProduced: 5,
    },
    {
      period: 'P-2',
      grainNet: -9,
      grainStock: 59,
      resonanceNet: -4,
      resonanceCharge: 41,
      amberProduced: 4,
    },
    {
      period: 'P-1',
      grainNet: -13,
      grainStock: 46,
      resonanceNet: -6,
      resonanceCharge: 35,
      amberProduced: 3,
    },
    {
      period: 'Now',
      grainNet: -18,
      grainStock: 34,
      resonanceNet: -6,
      resonanceCharge: 28,
      amberProduced: 2,
    },
  ],
};

export const SUNPETAL_HERITAGE_STORY = {
  settlementName: "Willow's End",
  clanTitle: 'Sunpetal Kin · Four Generations of Sap-Pressers & Plinth Tenders',
  generationsSummary:
    "Long before your parents' watch, your great-grandmother moored Willow's End over the shallowest warm-root shelf in Sunpetal Reach. Unlike the Cinder Pack—who hack living timber for fast charcoal—our ancestors learned to bleed a single amber spoonful per moon without scarring the mother-tree.",
  howWeMakeMoney:
    'Willow’s End lives on three hearth exports refined at the Amber Sap Press: Cured Sunpetal Amber (cold-proof trail resin), Purified Plinth Oil (lubricant for deep stone bellows), and Blossom Lung-Tonic (medicinal sap for damp subterranean tunnels).',
  emergencyVsRegularNote:
    'Sunpetals and Recon Shards are emergency war reserves—they keep constructs standing and fund rush fortifications. Regular village survival depends on Granary Grain (food), Conduit Resonance (light, mills, and wards), and Labour Hands.',
};

export interface ClanTradePartnerSpec {
  id: string;
  clanId: ClanId;
  clanName: string;
  whatTheyWant: string;
  whatWeGet: string;
  historicTie: string;
  amberCost: number;
  grainGain: number;
  resonanceGain: number;
  sunpetalsGain: number;
  shardsGain: number;
  favorGain: number;
  happinessGain: number;
}

export const CLAN_TRADE_LEDGER: ClanTradePartnerSpec[] = [
  {
    id: 'trade-drift-weavers',
    clanId: 'DRIFT_WEAVERS',
    clanName: 'Drift-Weaver Nomads',
    whatTheyWant: 'Cured Sunpetal Amber (weatherproof glider resin & trail-wax)',
    whatWeGet: 'Smoked Canyon Salt-Fish, Millet Sacks (+18 Grain) & Warm Hearth Wool',
    historicTie:
      'Every autumn since your grandfather’s youth, Nomad wind-barges have landed below the Watchtower to wax their canvas ribs with our amber.',
    amberCost: 2,
    grainGain: 18,
    resonanceGain: 0,
    sunpetalsGain: 0,
    shardsGain: 0,
    favorGain: 12,
    happinessGain: 6,
  },
  {
    id: 'trade-rootwright',
    clanId: 'ROOTWRIGHT_GUILD',
    clanName: 'Rootwright Guild',
    whatTheyWant: 'Purified Plinth Oil (keeps deep kiln bellows from seizing in damp ash)',
    whatWeGet: 'Basalt Granary Seals (-4 Storage Loss), +1 Sunpetal & +12 Favor',
    historicTie:
      'Rootwright masons laid the first flagstones of Willow’s End Council Hall in exchange for three barrels of winter press oil a year.',
    amberCost: 2,
    grainGain: 4,
    resonanceGain: 2,
    sunpetalsGain: 1,
    shardsGain: 0,
    favorGain: 12,
    happinessGain: 4,
  },
  {
    id: 'trade-sunken-lanterns',
    clanId: 'SUNKEN_LANTERNS',
    clanName: 'Sunken Lanterns',
    whatTheyWant: 'Blossom Lung-Tonic (clears stone-damp cough in flooded lower shafts)',
    whatWeGet: 'Insulated Copper Splices (+10 Resonance, -3 Line Loss) & +1 Shard',
    historicTie:
      'Subterranean Lantern crews wired the original Ridge-2 conduit under your mother’s watch—we still carry their brass chime badges.',
    amberCost: 2,
    grainGain: 0,
    resonanceGain: 10,
    sunpetalsGain: 0,
    shardsGain: 1,
    favorGain: 12,
    happinessGain: 3,
  },
];

export type WillowsEndBuildingId =
  | 'COUNCIL_HALL'
  | 'GRANARY'
  | 'AMBER_PRESS'
  | 'CONDUIT'
  | 'WATCHTOWER'
  | 'STABLES';

export interface WillowsEndBuildingSpec {
  id: WillowsEndBuildingId;
  name: string;
  steward: string;
  roleTitle: string;
  xPct: number;
  yPct: number;
  heritageLore: string;
  linkedScreenLabel: string;
}

export const WILLOWS_END_BUILDINGS: WillowsEndBuildingSpec[] = [
  {
    id: 'COUNCIL_HALL',
    name: 'Council Hall',
    steward: 'Warden Desk · Your First Command',
    roleTitle: 'Headquarters & Resource Forecast',
    xPct: 58,
    yPct: 40,
    heritageLore:
      'Built from fallen root-heartwood three generations ago. Here village stewards lay their tallies beside war reports before any guard steps past the gate.',
    linkedScreenLabel: 'Open Headquarters Forecast',
  },
  {
    id: 'GRANARY',
    name: 'Timber Granary',
    steward: 'Steward Maren',
    roleTitle: 'Harvest, Rot & Daily Bread',
    xPct: 22,
    yPct: 40,
    heritageLore:
      'Holds millet, winter roots, and dried canyon pears. Beneath the floorboards, damp seepage from Ashroot Creek has quietly spoiled a quarter of the crop.',
    linkedScreenLabel: 'Inspect Granary Tally',
  },
  {
    id: 'AMBER_PRESS',
    name: 'Amber Sap Press',
    steward: 'Press Guild & Apprentices',
    roleTitle: 'Sunpetal Amber, Plinth Oil & Trade',
    xPct: 16,
    yPct: 67,
    heritageLore:
      'The glowing heart of Kin livelihood since before your parents were born. Heated vats refine golden sap into tradable Amber, Oil, and Lung-Tonic.',
    linkedScreenLabel: 'Open Craft & Caravan Trade',
  },
  {
    id: 'CONDUIT',
    name: 'Resonance Conduit',
    steward: 'Liora · Conduit Keeper',
    roleTitle: 'Plinth Output & Line Loss Readings',
    xPct: 39,
    yPct: 24,
    heritageLore:
      'A crystal spire tapped into living taproots. It powers press ovens, drying kilns, and gate wards—unless cracked copper couplings bleed charge into wet earth.',
    linkedScreenLabel: 'Check Liora’s Readings',
  },
  {
    id: 'WATCHTOWER',
    name: 'East Watchtower',
    steward: 'Kael & Night Pickets',
    roleTitle: 'Cinder Raid Briefing & Gate Defense',
    xPct: 81,
    yPct: 34,
    heritageLore:
      'Overlooks the dusty cart road from Ember Steppe. Signal braziers here have spotted Cinder Hound packs probing the east orchard fence for two nights.',
    linkedScreenLabel: 'View Cinder Raid Briefing',
  },
  {
    id: 'STABLES',
    name: 'Construct Stables',
    steward: 'Tarin & Field Kennel',
    roleTitle: 'Construct Roster, Injuries & Care',
    xPct: 84,
    yPct: 68,
    heritageLore:
      'Timber stalls where Ailurus Striders, Lynx Wardens, and Lantern Badgers rest between marches while bruised tenders stitch scorched harnesses.',
    linkedScreenLabel: 'Manage Kennel & Squad',
  },
];

export type CommandSection = 'QUESTIONS' | 'DEFENSES' | 'ASSIGNMENTS';

export interface Chapter1CommandOptionSpec {
  id: string;
  section: CommandSection;
  title: string;
  advisorName: string;
  promptSummary: string;
  spendLabel: string;
  awayLabel: string;
  gainLabel: string;
  grainDelta: number;
  granaryLossDelta: number;
  resonanceDelta: number;
  conduitLossDelta: number;
  amberDelta: number;
  sunpetalsDelta: number;
  shardsDelta: number;
  happinessDelta: number;
  handsCost: number;
  healsInjuredHands?: number;
  garrisonBoost?: boolean;
  unlocksLesson?: Chapter1LessonId;
  requiresCommandId?: string;
  outcomeNarrative: string;
}

export const CHAPTER_1_COMMAND_OPTIONS: Chapter1CommandOptionSpec[] = [
  // 1. QUESTIONS (Inspect first — costs 0 Hands, exposes real bottlenecks)
  {
    id: 'cmd-q-granary-audit',
    section: 'QUESTIONS',
    title: 'Walk the Lower Bins with Maren',
    advisorName: 'Maren',
    promptSummary:
      'Before rationing village bread, check why grain drops 18 sacks every period even though terrace harvests look steady.',
    spendLabel: '0 Supplies · 0 Hands',
    awayLabel: 'Maren checks cellar planks (villagers stay in camp)',
    gainLabel: 'Exposes -14/period damp rot · Unlocks Cellar Sealing & Systems insight',
    grainDelta: 0,
    granaryLossDelta: 0,
    resonanceDelta: 0,
    conduitLossDelta: 0,
    amberDelta: 0,
    sunpetalsDelta: 0,
    shardsDelta: 0,
    happinessDelta: 2,
    handsCost: 0,
    unlocksLesson: 'SYSTEMS_STOCK_FLOW',
    outcomeNarrative:
      'Maren lifts three warped floorboards in the west bay: winter harvests are holding at 48 sacks, yet subterranean creek dampness is spoiling 14 sacks silently each cycle.',
  },
  {
    id: 'cmd-q-liora-walk',
    section: 'QUESTIONS',
    title: 'Trace Line Loss with Liora’s Calipers',
    advisorName: 'Liora',
    promptSummary:
      'The Conduit still produces 40 charge, yet workshops brown out every dusk. Walk the buried line before blaming the sap-press crew.',
    spendLabel: '0 Supplies · 0 Hands',
    awayLabel: 'Liora inspects Ridge 2 splice pit',
    gainLabel: 'Locates 27% junction bleed · Unlocks Leak vs. Goal triage insight',
    grainDelta: 0,
    granaryLossDelta: 0,
    resonanceDelta: 0,
    conduitLossDelta: 0,
    amberDelta: 0,
    sunpetalsDelta: 0,
    shardsDelta: 0,
    happinessDelta: 2,
    handsCost: 0,
    unlocksLesson: 'MODE_PROTECT_TARGET_SHOCK',
    outcomeNarrative:
      'Liora taps three corroded copper couplings half a furlong below the tower—11 units of charge bleed into wet clay before ever reaching the presses or ward.',
  },
  {
    id: 'cmd-q-village-hearth',
    section: 'QUESTIONS',
    title: 'Hold Evening Open Hearth with Villagers',
    advisorName: 'Sora',
    promptSummary:
      'Ask bakers, press apprentices, and pickets directly what troubles Willow’s End right now.',
    spendLabel: '0 Supplies · 0 Hands',
    awayLabel: 'Evening assembly at Council Hall',
    gainLabel: '+5 Villager Happiness · Names exact anxieties & injured worker count',
    grainDelta: 0,
    granaryLossDelta: 0,
    resonanceDelta: 0,
    conduitLossDelta: 0,
    amberDelta: 0,
    sunpetalsDelta: 0,
    shardsDelta: 0,
    happinessDelta: 5,
    handsCost: 0,
    unlocksLesson: 'OPPORTUNITY_COST_ALLOCATION',
    outcomeNarrative:
      'Families aren’t angry at the work—they fear silent rationing and Cinder horns after dark while two wounded pickets sit idle without warm poultices.',
  },

  // 2. DEFENSES (Stop leaks & hold perimeter)
  {
    id: 'cmd-def-seal-granary',
    section: 'DEFENSES',
    title: 'Lime-Wash & Raise Granary Floorboards',
    advisorName: 'Maren',
    promptSummary:
      'Stop the silent cellar rot at its source instead of buying overpriced food forever.',
    spendLabel: '1 Sunpetal · 2 Amber · 2 Hands',
    awayLabel: '2 Carpenters pulled from orchard harvest for 1 shift',
    gainLabel: 'Cuts Granary Loss 14 → 4 (+10 Net Grain/period) · +6 Happiness',
    grainDelta: 6,
    granaryLossDelta: -10,
    resonanceDelta: 0,
    conduitLossDelta: 0,
    amberDelta: -2,
    sunpetalsDelta: -1,
    shardsDelta: 0,
    happinessDelta: 6,
    handsCost: 2,
    unlocksLesson: 'SYSTEMS_STOCK_FLOW',
    outcomeNarrative:
      'Cedar sleepers lift the grain sacks clear of creek seepage. Spoilage plummets from 14 to 4 sacks—the granary stops bleeding silently.',
  },
  {
    id: 'cmd-def-splice-conduit',
    section: 'DEFENSES',
    title: 'Re-Solder Ridge-2 Copper Junctions',
    advisorName: 'Liora',
    promptSummary:
      'Swap cracked clay sleeves on the buried conduit line so generated charge actually reaches the Keep.',
    spendLabel: '1 Recon Shard · 2 Hands',
    awayLabel: 'Liora & 2 Tinkers in trench (unavailable for press)',
    gainLabel: 'Cuts Line Loss 11 → 3 (+8 Net Resonance/period) · +5 Resonance now · +4 Happiness',
    grainDelta: 0,
    granaryLossDelta: 0,
    resonanceDelta: 5,
    conduitLossDelta: -8,
    amberDelta: 0,
    sunpetalsDelta: 0,
    shardsDelta: -1,
    happinessDelta: 4,
    handsCost: 2,
    unlocksLesson: 'MODE_PROTECT_TARGET_SHOCK',
    outcomeNarrative:
      'Clean copper sleeves snap tight around the taproot cable. Press lamps brighten within the hour as line loss falls by nearly three-quarters.',
  },
  {
    id: 'cmd-def-watch-palisade',
    section: 'DEFENSES',
    title: 'Brace East Gate Stakes & Brazier Line',
    advisorName: 'Kael',
    promptSummary:
      'Prepare the outer orchard gate before the Cinder Pack outriders strike.',
    spendLabel: '1 Sunpetal · 2 Hands',
    awayLabel: '2 Watch Pickets stay posted on East Wall',
    gainLabel: '+1 Garrison on Sunpetal Gate · +5 Villager Happiness',
    grainDelta: 0,
    granaryLossDelta: 0,
    resonanceDelta: 0,
    conduitLossDelta: 0,
    amberDelta: 0,
    sunpetalsDelta: -1,
    shardsDelta: 0,
    happinessDelta: 5,
    handsCost: 2,
    garrisonBoost: true,
    outcomeNarrative:
      'Iron-shod willow stakes lock across the cart lane. Villagers sleep easier knowing Cinder Hounds cannot sprint unobstructed into the orchard.',
  },

  // 3. ASSIGNMENTS (Field work, pressing trade wealth, tending injured)
  {
    id: 'cmd-asn-press-amber',
    section: 'ASSIGNMENTS',
    title: 'Fire the Golden Amber Press Vats',
    advisorName: 'Maren',
    promptSummary:
      'Press fresh sap into tradable Amber cakes and Plinth Oil—your clan’s lifeblood for clan trade.',
    spendLabel: '4 Resonance · 2 Hands',
    awayLabel: '2 Press hands off gate & field duty',
    gainLabel: '+3 Trade Amber Stock · +2 Sunpetals · +2 Harvest',
    grainDelta: 2,
    granaryLossDelta: 0,
    resonanceDelta: -4,
    conduitLossDelta: 0,
    amberDelta: 3,
    sunpetalsDelta: 2,
    shardsDelta: 0,
    happinessDelta: 2,
    handsCost: 2,
    unlocksLesson: 'OPPORTUNITY_COST_ALLOCATION',
    outcomeNarrative:
      'Amber cakes cool in stamped willow molds—ready for Drift-Weaver salt-fish or Rootwright basalt seals.',
  },
  {
    id: 'cmd-asn-mend-injured',
    section: 'ASSIGNMENTS',
    title: 'Tend Two Wounded Watch Pickets',
    advisorName: 'Sora',
    promptSummary:
      'Use Blossom Tonic and warm grain gruel at the Stables Infirmary so injured villagers return to full strength.',
    spendLabel: '6 Grain · 4 Resonance',
    awayLabel: 'Sora’s Lynx clinic stays at Stables this shift',
    gainLabel: 'Heals 2 Injured Hands (+2 Available Labour) · +6 Happiness',
    grainDelta: -6,
    granaryLossDelta: 0,
    resonanceDelta: -4,
    conduitLossDelta: 0,
    amberDelta: 0,
    sunpetalsDelta: 0,
    shardsDelta: 0,
    happinessDelta: 6,
    handsCost: 0,
    healsInjuredHands: 2,
    unlocksLesson: 'OPPORTUNITY_COST_ALLOCATION',
    outcomeNarrative:
      'Warm blossom steam clears ash-cough from both scouts. By morning, Willow’s End regains two experienced hands for watch or harvest.',
  },
];

export interface Chapter1LessonCardSpec {
  id: Chapter1LessonId;
  title: string;
  modelName: string;
  whereYouLearnedIt: string;
  plainTakeaway: string;
  realWorldLink: string;
}

export const CHAPTER_1_LESSONS: Chapter1LessonCardSpec[] = [
  {
    id: 'SYSTEMS_STOCK_FLOW',
    title: 'Why Full Fields Still Leave Empty Granaries',
    modelName: 'Systems Thinking · Stock vs. Flow',
    whereYouLearnedIt: 'Maren’s Granary Tally & the 6-Period Shortage Chart',
    plainTakeaway:
      'When stored food keeps dropping even during normal harvests, buying one more wagon of grain only papers over the leak. Always separate inflow (48), hidden drain (-14 rot), and demand (-52) before spending.',
    realWorldLink:
      'Same in any workshop or budget: rising revenue can’t save a bucket with an unseen 25% spoilage or churn hole in the bottom.',
  },
  {
    id: 'MODE_PROTECT_TARGET_SHOCK',
    title: 'Leaks, Goals, and Suddens Strikes Need Different Plans',
    modelName: 'Problem Triage · Protect vs. Target vs. Shock',
    whereYouLearnedIt: 'Liora’s Conduit Readings vs. Amber Press vs. Cinder Raid',
    plainTakeaway:
      'Corroded conduit splices are a leak (Protect mode: seal it). Pressing Amber for caravan trade is a goal (Target mode: invest capacity). A Cinder night raid is an outside blow (Shock mode: brace & recover). Mixing them wastes sparse tools.',
    realWorldLink:
      'Don’t run an expansion playbook when your foundation is leaking—and don’t treat a sudden market shock like ordinary wear.',
  },
  {
    id: 'OPPORTUNITY_COST_ALLOCATION',
    title: 'Every Assigned Pair of Hands Leaves Another Bench Empty',
    modelName: 'Opportunity Cost & Constraint Tradeoffs',
    whereYouLearnedIt: 'Your First Command Forecast (Labour Hands & Squad Allocation)',
    plainTakeaway:
      'You start Chapter 1 with 12 villagers—2 injured and 4 on fixed upkeep—leaving only 6 movable Hands. Sending crews to the Amber Press means they aren’t reinforcing the East Watchtower or mending floorboards.',
    realWorldLink:
      'True cost isn’t just coins spent; it is the next-best defense, repair, or relationship you gave up by putting people here instead of there.',
  },
];

export function getVillagerHappinessMeta(happiness: number): {
  label: string;
  toneClass: string;
  quote: string;
} {
  if (happiness >= 75) {
    return {
      label: 'Steadfast & Hopeful',
      toneClass: 'text-[#1b4332]',
      quote:
        '“Lamps stay bright past supper, granary floorboards smell of cedar, and folk sing at the sap press again.”',
    };
  }
  if (happiness >= 55) {
    return {
      label: 'Watchful & Steady',
      toneClass: 'text-[#3b7197]',
      quote:
        '“Neighbors trust your count at the Council Hall, though mothers still ask when the east road will be safe for salt-cart trade.”',
    };
  }
  if (happiness >= 35) {
    return {
      label: 'Anxious & Strained',
      toneClass: 'text-[#b45309]',
      quote:
        '“Folk whisper over shrinking loaves and flickering looms—show them a real fix before winter settles in.”',
    };
  }
  return {
    label: 'Restless & Hungry',
    toneClass: 'text-[#b91c1c]',
    quote:
      '“Queues at the Granary door grow sharp-tongued; if food or watch fails another season, families may scatter up-valley.”',
  };
}
