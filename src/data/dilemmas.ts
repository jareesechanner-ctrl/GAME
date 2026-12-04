import {
  BasinPillarId,
  BasinPillars,
  ClanId,
  DilemmaCardSpec,
  DilemmaSpeakerKey,
  PillarCrisisSpec,
} from '../types/game';
import {
  BOSS_PORTRAITS,
  ELDER_BRAM_PORTRAIT,
  HOLLOW_ENVOY_PORTRAIT,
  LIORA_PORTRAIT,
  MAREN_PORTRAIT,
  UNIT_PORTRAITS,
  VEYRA_PORTRAIT,
} from './portraits';

export const INITIAL_PILLARS: BasinPillars = {
  bloom: 50,
  folk: 50,
  vanguard: 50,
  stores: 50,
};

export const PILLAR_ORDER: BasinPillarId[] = ['bloom', 'folk', 'vanguard', 'stores'];

export interface PillarMetaSpec {
  id: BasinPillarId;
  label: string;
  subtitle: string;
  lowCrisisLabel: string;
  highCrisisLabel: string;
  accentHex: string;
  economyHint: string;
}

export const PILLAR_META: Record<BasinPillarId, PillarMetaSpec> = {
  bloom: {
    id: 'bloom',
    label: 'Bloom',
    subtitle: 'Root & Plinth Resonance',
    lowCrisisLabel: 'Withered Soil',
    highCrisisLabel: 'Overbloom Surge',
    accentHex: '#1b4332',
    economyHint: 'Healthy (35–75) grants +1 Sunpetal per Spoils.',
  },
  folk: {
    id: 'folk',
    label: 'Folk',
    subtitle: 'Keep & Guild Morale',
    lowCrisisLabel: 'Keep Exodus',
    highCrisisLabel: 'Restless Feast',
    accentHex: '#3b7197',
    economyHint: 'High (60+) cools Rival Grudge (-5/season); Low (<25) stirs +5 Grudge.',
  },
  vanguard: {
    id: 'vanguard',
    label: 'Vanguard',
    subtitle: 'Garrison & Discipline',
    lowCrisisLabel: 'Routed Watch',
    highCrisisLabel: 'Junta Coup',
    accentHex: '#b91c1c',
    economyHint: 'High (60+) adds +1 effective Garrison on unchosen borders; Low (<25) gives -1.',
  },
  stores: {
    id: 'stores',
    label: 'Stores',
    subtitle: 'Granary & Shard Vaults',
    lowCrisisLabel: 'Famine & Rust',
    highCrisisLabel: 'Gilded Target',
    accentHex: '#d97706',
    economyHint: 'Healthy (35–75) yields +1 Shard per Spoils; Low (<25) cuts Sunpetal yield by 2.',
  },
};

export function getPillarStatusWord(value: number): {
  word: string;
  toneClass: string;
} {
  if (value <= 15) return { word: 'Critical Low', toneClass: 'text-[#b91c1c]' };
  if (value <= 29) return { word: 'Strained', toneClass: 'text-[#c2410c]' };
  if (value >= 85) return { word: 'Overflow Risk', toneClass: 'text-[#b91c1c]' };
  if (value >= 71) return { word: 'Surging', toneClass: 'text-[#b45309]' };
  return { word: 'Balanced', toneClass: 'text-[#1b4332]' };
}

export function resolveDilemmaSpeakerPortrait(
  key: DilemmaSpeakerKey
): string | null {
  switch (key) {
    case 'KAEL':
      return UNIT_PORTRAITS.AILURUS;
    case 'SORA':
      return UNIT_PORTRAITS.LYNX;
    case 'TARIN':
    case 'ORIN':
      return UNIT_PORTRAITS.KESTREL;
    case 'BRAM':
      return ELDER_BRAM_PORTRAIT;
    case 'NYX':
      return UNIT_PORTRAITS.BADGER;
    case 'LYRA':
      return UNIT_PORTRAITS.OWL;
    case 'VEYRA':
      return VEYRA_PORTRAIT;
    case 'LIORA':
      return LIORA_PORTRAIT;
    case 'MAREN':
      return MAREN_PORTRAIT;
    case 'ENVOY':
      return HOLLOW_ENVOY_PORTRAIT;
    case 'CINDER_ALPHA':
    case 'PRISM_ARCHON':
    case 'HOLLOW_ARBITER':
      return BOSS_PORTRAITS[key];
    case 'VAEL':
      return null;
  }
}

export const PILLAR_CRISES: PillarCrisisSpec[] = [
  {
    id: 'crisis-bloom-low',
    pillar: 'bloom',
    direction: 'LOW',
    title: 'Crisis: Withered Soil',
    characterName: 'Sora',
    roleLabel: 'Blossom Keeper · Sunpetal Kin',
    speakerKey: 'SORA',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'The outer Plinths have gone grey and brittle. Without sap feeding the root-veins, every construct frame in the yard groans as its joints dry.',
    leftChoice: {
      id: 'crisis-bloom-low-a',
      label: 'Pour Reserve Sap Into the Roots',
      shortPrompt: 'Spend reserve Sunpetals to revive the soil',
      effects: {
        pillars: { bloom: 35, stores: -10 },
        sunpetalsDelta: -3,
      },
      outcomeText:
        'You empty three flasks of cured Sunpetal sap directly onto the keep stone. Golden shoots crack back through the flagstones.',
    },
    rightChoice: {
      id: 'crisis-bloom-low-b',
      label: 'Draw Wild Spores From Outer Groves',
      shortPrompt: 'Pull energy inward, bruising border patrols',
      effects: {
        pillars: { bloom: 35, vanguard: -12 },
        garrisonDelta: -1,
      },
      outcomeText:
        'Patrols abandon one border watchtower to harvest raw root-spores for the keep. The soil breathes again, though the frontier thins.',
    },
  },
  {
    id: 'crisis-bloom-high',
    pillar: 'bloom',
    direction: 'HIGH',
    title: 'Crisis: Overbloom Surge',
    characterName: 'Elder Bram',
    roleLabel: 'Guildmaster · Rootwright Guild',
    speakerKey: 'BRAM',
    clanId: 'ROOTWRIGHT_GUILD',
    prompt:
      'Unchecked resonance bursts out of the courtyard wells! Giant amber vines buckle the masonry and threaten to shatter the main Sanctuary Plinth.',
    leftChoice: {
      id: 'crisis-bloom-high-a',
      label: 'Burn Back the Taproot',
      shortPrompt: 'Cull overgrowth with hearth-torch squads',
      effects: {
        pillars: { bloom: -35, folk: -10 },
        sunpetalsDelta: 2,
      },
      outcomeText:
        'Smoky pruning fires save the stone foundations and yield two flasks of scorched resin, though the keep folk weep at the ash.',
    },
    rightChoice: {
      id: 'crisis-bloom-high-b',
      label: 'Vent Pressure Through Clan Conduits',
      shortPrompt: 'Dump excess sap down rival channels',
      effects: {
        pillars: { bloom: -35 },
        grudgeDelta: { clanId: 'CINDER_PACK', amount: 15 },
      },
      outcomeText:
        'You open the sluice-gates eastward. Overflowing spore-floods swamp Cinder Pack trails, cooling the keep while igniting Pack anger.',
    },
  },
  {
    id: 'crisis-folk-low',
    pillar: 'folk',
    direction: 'LOW',
    title: 'Crisis: Keep Exodus',
    characterName: 'Elder Warden Vael',
    roleLabel: 'Keeper of the Hearth',
    speakerKey: 'VAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Smiths, masons, and kennel tenders are packing carts at the South Arch. Months of harsh rationing have convinced the Basin guilds that you value stone more than lives.',
    leftChoice: {
      id: 'crisis-folk-low-a',
      label: 'Open the Emergency Granaries',
      shortPrompt: 'Distribute Stores freely to halt the exodus',
      effects: {
        pillars: { folk: 35, stores: -15 },
        sunpetalsDelta: -2,
      },
      outcomeText:
        'Cart wheels turn back as warm bread and lamp-oil reach every workshop. The keep holds together, though the vault feels the pinch.',
    },
    rightChoice: {
      id: 'crisis-folk-low-b',
      label: 'Pull Vanguard Squads for Escort & Reconstruction',
      shortPrompt: 'Stand down patrol drills to mend homes',
      effects: {
        pillars: { folk: 35, vanguard: -15 },
        shardsDelta: -1,
      },
      outcomeText:
        'Outriders unbuckle their lances to rebuild shattered roofs beside the folk. Trust mends slowly, even as patrol readiness dips.',
    },
  },
  {
    id: 'crisis-folk-high',
    pillar: 'folk',
    direction: 'HIGH',
    title: 'Crisis: Restless Feast',
    characterName: 'Tarin',
    roleLabel: 'Kestrel Scout · Spotter',
    speakerKey: 'TARIN',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Spoiled by prosperity, guild factions inside Sunpetal Keep stage endless tavern assemblies and refuse night-watch duty—demanding double pay to leave the hearth.',
    leftChoice: {
      id: 'crisis-folk-high-a',
      label: 'Pay the Watch Stipends',
      shortPrompt: 'Use Shards to restore order without riots',
      effects: {
        pillars: { folk: -30, stores: -12 },
        shardsDelta: -2,
      },
      outcomeText:
        'Coin and crystal chits quiet the loudest guild speakers. Order returns to the gatehouse, at a clear cost to your reconnaissance coffers.',
    },
    rightChoice: {
      id: 'crisis-folk-high-b',
      label: 'Sound the Garrison Curfew Horn',
      shortPrompt: 'Reclaim watch discipline by decree',
      effects: {
        pillars: { folk: -35, vanguard: 10 },
      },
      outcomeText:
        'Kael’s pickets lock the wine cellars at dusk. Grumbling echoes through the keep, yet the battlements stand manned again.',
    },
  },
  {
    id: 'crisis-vanguard-low',
    pillar: 'vanguard',
    direction: 'LOW',
    title: 'Crisis: Routed Watch',
    characterName: 'Kael',
    roleLabel: 'Ailurus Strider · Vanguard',
    speakerKey: 'KAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Exhausted scouts drift back from the ridge with cracked shields. Word is spreading through the Basin that Sunpetal Gate cannot field a proper relief column.',
    leftChoice: {
      id: 'crisis-vanguard-low-a',
      label: 'Commission Emergency Frame Repairs',
      shortPrompt: 'Spend Shards to re-arm the pickets',
      effects: {
        pillars: { vanguard: 35, stores: -10 },
        shardsDelta: -2,
      },
      outcomeText:
        'Fresh prism couplers lock onto every watch frame overnight. The outer line steadies before rival scouts can press deeper.',
    },
    rightChoice: {
      id: 'crisis-vanguard-low-b',
      label: 'Yield Outer Pasture & Consolidate',
      shortPrompt: 'Pull garrisons tighter, raising raid Threat',
      effects: {
        pillars: { vanguard: 35 },
        threatDelta: 1,
      },
      outcomeText:
        'Your banners pull back to inner stone walls. Patrols hold firmly again, though bolder raiders encroach on the outer ridge.',
    },
  },
  {
    id: 'crisis-vanguard-high',
    pillar: 'vanguard',
    direction: 'HIGH',
    title: 'Crisis: Warlord Junta',
    characterName: 'Sora',
    roleLabel: 'Blossom Keeper · Sunpetal Kin',
    speakerKey: 'SORA',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Flushed with martial pride, garrison captains have barricaded the Council hall—demanding you launch unprovoked border raids against every neighboring clan.',
    leftChoice: {
      id: 'crisis-vanguard-high-a',
      label: 'Dismiss the Hothead Captains',
      shortPrompt: 'Reassert civilian stewardship at cost to Folk calm',
      effects: {
        pillars: { vanguard: -35, folk: -10 },
      },
      outcomeText:
        'Elder Vael reads your writ on the steps. The captains yield their standards without bloodshed, though rumor shakes the square.',
    },
    rightChoice: {
      id: 'crisis-vanguard-high-b',
      label: 'Permit a Punitive Border Sweep',
      shortPrompt: 'Channel their fury outward—angering rivals',
      effects: {
        pillars: { vanguard: -35 },
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: 15 },
      },
      outcomeText:
        'The captains burn off their zeal smashing Aerie relay markers—preventing a keep mutiny, at the price of fresh Aerie fury.',
    },
  },
  {
    id: 'crisis-stores-low',
    pillar: 'stores',
    direction: 'LOW',
    title: 'Crisis: Famine & Rust',
    characterName: 'Nyx',
    roleLabel: 'Master Tinker · Sunken Lanterns',
    speakerKey: 'NYX',
    clanId: 'SUNKEN_LANTERNS',
    prompt:
      'Vault shelves stand bare. Without lamp-oil or sap-resin, forge bellows sit cold and apprentices trade ration chits for scraps.',
    leftChoice: {
      id: 'crisis-stores-low-a',
      label: 'Tap the Sanctuary Plinth Reservoirs',
      shortPrompt: 'Drain sacred root-sap into emergency stores',
      effects: {
        pillars: { stores: 35, bloom: -14 },
        sunpetalsDelta: 2,
      },
      outcomeText:
        'The hearth fires roar back to life on siphoned sap, though the courtyard blossoms curl inward from the sudden chill.',
    },
    rightChoice: {
      id: 'crisis-stores-low-b',
      label: 'Levy Emergency Tithe on Clan Merchants',
      shortPrompt: 'Fill granaries fast at cost to goodwill',
      effects: {
        pillars: { stores: 35, folk: -12 },
        favorDelta: { clanId: 'ROOTWRIGHT_GUILD', amount: -10 },
      },
      outcomeText:
        'Wagonloads of grain and resin fill the cellars before nightfall, leaving guild factors muttering about broken charters.',
    },
  },
  {
    id: 'crisis-stores-high',
    pillar: 'stores',
    direction: 'HIGH',
    title: 'Crisis: Gilded Hoard',
    characterName: 'Kael',
    roleLabel: 'Ailurus Strider · Vanguard',
    speakerKey: 'KAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Sunpetal Keep’s vaults are bursting with unspent amber and crystal. Smugglers whisper across the Basin that our gates are ripe for a grand heist.',
    leftChoice: {
      id: 'crisis-stores-high-a',
      label: 'Mint Public Guild Endowments',
      shortPrompt: 'Invest excess wealth into the folk and borders',
      effects: {
        pillars: { stores: -35, folk: 12 },
        garrisonDelta: 1,
      },
      outcomeText:
        'Wealth flows into stonework and guild halls rather than idle chests—fortifying a sanctuary and rallying the folk.',
    },
    rightChoice: {
      id: 'crisis-stores-high-b',
      label: 'Buy Off Rival Raiders With Tribute',
      shortPrompt: 'Empty the overflow into diplomatic chests',
      effects: {
        pillars: { stores: -35 },
        grudgeDelta: { clanId: 'CINDER_PACK', amount: -15 },
        shardsDelta: 1,
      },
      outcomeText:
        'Loaded pack-mules cross the reach under truce flags, thinning your surplus before a siege column forms.',
    },
  },
];

export const DILEMMA_DECK: DilemmaCardSpec[] = [
  // --- ARC 1: THE ASHEN PACT (Seasons 1-8) ---
  {
    id: 'dec-ashen-scouts',
    arcTitle: 'The Ashen Pact · I',
    minSeason: 1,
    maxSeason: 4,
    excludedFlags: ['ashen_spared', 'ashen_interrogated'],
    characterName: 'Kael',
    roleLabel: 'Ailurus Strider · Vanguard',
    speakerKey: 'KAEL',
    clanId: 'CINDER_PACK',
    prompt:
      'Our pickets caught two wounded Cinder Pack outriders near Ashroot Ford. They swear Varkos left them behind when their Hound frames seized—yet their saddlebags carry coded flare charts.',
    leftChoice: {
      id: 'ashen-scouts-spare',
      label: 'Bind Their Wounds & Release Them',
      shortPrompt: 'Show mercy (-Grudge, +Folk, -Vanguard)',
      effects: {
        pillars: { folk: 12, vanguard: -10, stores: -6 },
        grudgeDelta: { clanId: 'CINDER_PACK', amount: -15 },
        favorDelta: { clanId: 'CINDER_PACK', amount: 10 },
        setFlag: 'ashen_spared',
      },
      outcomeText:
        'Sora tends the outriders at the edge of the courtyard. They limp east in silence—remembering who chose warmth over ash.',
    },
    rightChoice: {
      id: 'ashen-scouts-charts',
      label: 'Confiscate the Flare Charts',
      shortPrompt: 'Take enemy routes (+2 Shards, +Vanguard, +Grudge)',
      effects: {
        pillars: { vanguard: 12, folk: -10 },
        shardsDelta: 2,
        grudgeDelta: { clanId: 'CINDER_PACK', amount: 15 },
        setFlag: 'ashen_interrogated',
      },
      outcomeText:
        'Tarin decodes every signal flare in their satchels—yielding two Recon Shards, though word of the seizure hardens Pack warbands.',
    },
  },
  {
    id: 'dec-ashen-followup-mercy',
    arcTitle: 'The Ashen Pact · II',
    minSeason: 3,
    maxSeason: 10,
    requiredFlags: ['ashen_spared'],
    characterName: 'Veyra',
    roleLabel: 'Ex-Outrider · Cinder Pack Defector',
    speakerKey: 'VEYRA',
    clanId: 'CINDER_PACK',
    prompt:
      'One of the Cinder riders you spared meets Veyra under a dead pine by night. They offer to divert an entire Ember supply train—if you quietly gift 2 Sunpetals to feed their starving kennel.',
    leftChoice: {
      id: 'ashen-mercy-fund',
      label: 'Send 2 Sunpetals Under Truce',
      shortPrompt: 'Spend 2 Sunpetals (+2 Shards, -1 Threat)',
      requiresSunpetals: 2,
      effects: {
        pillars: { folk: 10, bloom: 8, stores: -8 },
        sunpetalsDelta: -2,
        shardsDelta: 2,
        threatDelta: -1,
        favorDelta: { clanId: 'CINDER_PACK', amount: 15 },
        setFlag: 'ashen_underground_ally',
      },
      outcomeText:
        'Within three nights, Cinder scouts quietly reroute a raiding column away from your border and leave two cipher shards in return.',
    },
    rightChoice: {
      id: 'ashen-mercy-decline',
      label: 'Refuse Secret Deals With Pack Riders',
      shortPrompt: 'Hold stores & bolster Keep Watch (+Vanguard, +Stores)',
      effects: {
        pillars: { vanguard: 10, stores: 10, folk: -8 },
      },
      outcomeText:
        'Veyra nods grimly and seals the postern gate. No grain leaves the keep—though the frontier stays cold.',
    },
  },
  {
    id: 'dec-ashen-followup-reprisal',
    arcTitle: 'The Ashen Pact · II',
    minSeason: 3,
    maxSeason: 10,
    requiredFlags: ['ashen_interrogated'],
    characterName: 'Cinder Alpha Varkos',
    roleLabel: 'War-Leader · Cinder Pack',
    speakerKey: 'CINDER_ALPHA',
    clanId: 'CINDER_PACK',
    prompt:
      'Torches flicker outside Sunpetal Gate before dawn. Varkos’s herald hurls a charred gauntlet at your bridge: “Return our coded flares in kind, Warden, or our Hounds will test your stonework by noon.”',
    leftChoice: {
      id: 'ashen-reprisal-pay',
      label: 'Return 2 Shards as Parley Ransom',
      shortPrompt: 'Spend 2 Shards (-20 Cinder Grudge)',
      requiresShards: 2,
      effects: {
        pillars: { stores: -10, folk: 8, vanguard: -8 },
        shardsDelta: -2,
        grudgeDelta: { clanId: 'CINDER_PACK', amount: -20 },
      },
      outcomeText:
        'The Pack herald pockets the crystal ciphers and withdraws the torch line before morning mist clears.',
    },
    rightChoice: {
      id: 'ashen-reprisal-defy',
      label: 'Man the Parapets & Defy Varkos',
      shortPrompt: 'Stand firm (+Vanguard, +1 Threat)',
      effects: {
        pillars: { vanguard: 14, stores: -6 },
        threatDelta: 1,
        grudgeDelta: { clanId: 'CINDER_PACK', amount: 10 },
      },
      outcomeText:
        'Kael fires a warning lance into the ash drift. The vanguard cheers, though Pack warbands sharpen their claws nearby.',
    },
  },

  // --- ARC 2: THE LOWER CONDUITS (Sora, Bram, Nyx) ---
  {
    id: 'dec-conduit-flood',
    arcTitle: 'The Lower Conduits · I',
    minSeason: 1,
    maxSeason: 5,
    excludedFlags: ['conduit_flooded', 'conduit_sealed'],
    characterName: 'Elder Bram',
    roleLabel: 'Guildmaster · Rootwright Guild',
    speakerKey: 'BRAM',
    clanId: 'ROOTWRIGHT_GUILD',
    prompt:
      'A deep aquifer has ruptured beneath Sunpetal Gate. If we divert the flood down into the Sunken Lanterns’ old copper tunnels, the Great Bloom above flourishes—yet Nyx’s tinkers will lose an entire forge level.',
    leftChoice: {
      id: 'conduit-flood-divert',
      label: 'Divert Water Into Lower Tunnels',
      shortPrompt: 'Save Bloom above (+Bloom, +3 Sunpetals, -Folk)',
      effects: {
        pillars: { bloom: 16, folk: -12, stores: 6 },
        sunpetalsDelta: 3,
        favorDelta: { clanId: 'SUNKEN_LANTERNS', amount: -15 },
        setFlag: 'conduit_flooded',
      },
      outcomeText:
        'Golden moss surges across your outer Plinths, brimming with three flasks of fresh sap—while angry Lantern tinkers bang on the shaft bulkheads.',
    },
    rightChoice: {
      id: 'conduit-flood-seal',
      label: 'Reinforce Bulkheads With Keep Timber',
      shortPrompt: 'Protect the Lantern workshops (+Folk, -Stores, -Bloom)',
      effects: {
        pillars: { folk: 14, stores: -12, bloom: -8 },
        favorDelta: { clanId: 'SUNKEN_LANTERNS', amount: 20 },
        setFlag: 'conduit_sealed',
      },
      outcomeText:
        'Your carpenters brace every beam belowground. Nyx’s guild swears an oath of gratitude, though the keep pantry runs leaner.',
    },
  },
  {
    id: 'dec-conduit-nyx-return',
    arcTitle: 'The Lower Conduits · II',
    minSeason: 4,
    maxSeason: 11,
    requiredFlags: ['conduit_sealed'],
    characterName: 'Nyx',
    roleLabel: 'Master Tinker · Sunken Lanterns',
    speakerKey: 'NYX',
    clanId: 'SUNKEN_LANTERNS',
    prompt:
      'Because you spared the lower workshops, Nyx’s sappers uncovered a buried pre-fracture Resonance Lens intact in the dry basalt! They offer to wire it either into your Watchtower or your Sanctuary walls.',
    leftChoice: {
      id: 'conduit-lens-watch',
      label: 'Install Lens in the Recon Watchtower',
      shortPrompt: 'Boost crystal intelligence (+3 Shards, +Bloom)',
      effects: {
        pillars: { bloom: 10, stores: 10 },
        shardsDelta: 3,
      },
      outcomeText:
        'Prism frequencies hum through the eastern tower—giving Tarin’s spotters clear sightlines across three border sectors.',
    },
    rightChoice: {
      id: 'conduit-lens-gate',
      label: 'Anchor Lens Into Frontier Masonry',
      shortPrompt: 'Fortify defense (+1 Garrison, +Vanguard)',
      effects: {
        pillars: { vanguard: 12, folk: 8 },
        garrisonDelta: 1,
      },
      outcomeText:
        'The rescued Lens reinforces your home gate’s wardstone, strengthening the perimeter garrison before future sieges.',
    },
  },
  {
    id: 'dec-conduit-nyx-restitution',
    arcTitle: 'The Lower Conduits · II',
    minSeason: 4,
    maxSeason: 11,
    requiredFlags: ['conduit_flooded'],
    characterName: 'Nyx',
    roleLabel: 'Master Tinker · Sunken Lanterns',
    speakerKey: 'NYX',
    clanId: 'SUNKEN_LANTERNS',
    prompt:
      'Silt-stained Lantern tinkers march up from the flooded shafts. “Your drainage saved your Plinths while drowning our copper kilns, Warden. Pay 3 Sunpetals for salvage pumps or lose our forge support.”',
    leftChoice: {
      id: 'conduit-restitution-pay',
      label: 'Grant 3 Sunpetals for Salvage Pumps',
      shortPrompt: 'Spend 3 Sunpetals (+Folk, +20 Lantern Favor)',
      requiresSunpetals: 3,
      effects: {
        pillars: { folk: 14, stores: -10 },
        sunpetalsDelta: -3,
        favorDelta: { clanId: 'SUNKEN_LANTERNS', amount: 20 },
      },
      outcomeText:
        'Amber-driven pumps clear the shafts within a week. Nyx shakes your hand stiffly—the rift between keep and tunnels heals.',
    },
    rightChoice: {
      id: 'conduit-restitution-refuse',
      label: 'Stand on Martial Precedence',
      shortPrompt: 'Keep sap (+Stores, -Folk, -10 Favor)',
      effects: {
        pillars: { vanguard: 10, stores: 8, folk: -14 },
        favorDelta: { clanId: 'SUNKEN_LANTERNS', amount: -10 },
      },
      outcomeText:
        'You cite defense necessity. The tinkers return sullenly down the stair, murmuring against Sunpetal arrogance.',
    },
  },

  // --- ARC 3: WINGS & BRIDGE TOLLS (Tarin, Lyra, Orin) ---
  {
    id: 'dec-bridge-tariff',
    arcTitle: 'Bridges of Glass · I',
    minSeason: 2,
    maxSeason: 7,
    excludedFlags: ['bridge_free', 'bridge_taxed'],
    characterName: 'Lyra',
    roleLabel: 'Gale-Cantor · Drift-Weaver Nomads',
    speakerKey: 'LYRA',
    clanId: 'DRIFT_WEAVERS',
    prompt:
      'Nomad gliding caravans cross the western spans bearing medicinal sun-moss and prism wire. Your quartermaster urges a heavy toll to fill the granaries, while Lyra warns tariffs will drive traders to Prism Aerie.',
    leftChoice: {
      id: 'bridge-free-charter',
      label: 'Declare a Free-Sky Charter',
      shortPrompt: 'Attract nomads (+Folk, +15 Drift Favor, -Stores)',
      effects: {
        pillars: { folk: 14, stores: -10, bloom: 6 },
        favorDelta: { clanId: 'DRIFT_WEAVERS', amount: 15 },
        setFlag: 'bridge_free',
      },
      outcomeText:
        'Lantern kites bloom along the ridge as Drift-Weaver caravans camp outside your south wall, sharing rumors from across the Causeway.',
    },
    rightChoice: {
      id: 'bridge-heavy-toll',
      label: 'Collect the Quartermaster’s Tariff',
      shortPrompt: 'Fill coffers (+2 Sunpetals, +1 Shard, +Stores, -Folk)',
      effects: {
        pillars: { stores: 16, folk: -12 },
        sunpetalsDelta: 2,
        shardsDelta: 1,
        favorDelta: { clanId: 'DRIFT_WEAVERS', amount: -10 },
        setFlag: 'bridge_taxed',
      },
      outcomeText:
        'Coin and crystal weigh down the vault scales, though half the nomad gliders veer north toward Aerie docks instead.',
    },
  },
  {
    id: 'dec-aerie-ciphers',
    arcTitle: 'Bridges of Glass · II',
    minSeason: 4,
    maxSeason: 9,
    characterName: 'Orin',
    roleLabel: 'Archivist · Prism Aerie Dissident',
    speakerKey: 'ORIN',
    clanId: 'PRISM_AERIE',
    prompt:
      'Dissident Aerie spotters smuggled an encrypted beam-ledger down to Tarin. Publishing its beacon flaws will blind Prism Drones on your next crossing—but expose Orin’s underground circle to Archon retaliation.',
    leftChoice: {
      id: 'aerie-publish-keys',
      label: 'Broadcast the Beacon Weaknesses',
      shortPrompt: 'Gain major Recon edge (+3 Shards, +Vanguard, +Grudge)',
      effects: {
        pillars: { vanguard: 12, folk: -8 },
        shardsDelta: 3,
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: 20 },
        setFlag: 'aerie_keys_exposed',
      },
      outcomeText:
        'Your signal lanterns flash Aerie blind-spots across every watchtower. Within days, furious Prism Drones sweep the Causeway.',
    },
    rightChoice: {
      id: 'aerie-shelter-dissidents',
      label: 'Burn the Ledger & Shelter Orin’s Circle',
      shortPrompt: 'Protect allies (-20 Aerie Grudge, +Folk, +Bloom)',
      effects: {
        pillars: { folk: 12, bloom: 8, vanguard: -8 },
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: -20 },
        favorDelta: { clanId: 'PRISM_AERIE', amount: 15 },
      },
      outcomeText:
        'Aerie moderates breathe easier knowing Sunpetal Keep honors discretion—lowering hostilities along the glass bridges.',
    },
  },
  {
    id: 'dec-bridge-smuggler-followup',
    arcTitle: 'Bridges of Glass · III',
    minSeason: 5,
    maxSeason: 12,
    requiredFlags: ['bridge_free'],
    characterName: 'Tarin',
    roleLabel: 'Kestrel Scout · Spotter',
    speakerKey: 'TARIN',
    clanId: 'DRIFT_WEAVERS',
    prompt:
      'Because you kept the sky-bridges open, a Drift-Weaver courier brings word of an unguarded Aerie prism barge drifting off Windspan—and asks whether to salvage its shards or tow its rare seed-crates.',
    leftChoice: {
      id: 'smuggler-crates',
      label: 'Tow the Seed-Crates Home',
      shortPrompt: 'Nurture sanctuaries (+4 Sunpetals, +Bloom)',
      effects: {
        pillars: { bloom: 14, stores: 8 },
        sunpetalsDelta: 4,
      },
      outcomeText:
        'Four crates of dormant golden bulbs reach Sora’s greenhouse intact, swelling your seasonal sap reserves.',
    },
    rightChoice: {
      id: 'smuggler-shards',
      label: 'Strip the Prism Array for Shards',
      shortPrompt: 'Harvest optics (+3 Shards, +Stores, +Grudge)',
      effects: {
        pillars: { stores: 12, vanguard: 8 },
        shardsDelta: 3,
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: 15 },
      },
      outcomeText:
        'Three pristine focusing crystals join your war table, though Aerie patrols spot the stripped hull at dawn.',
    },
  },

  // --- ARC 4: HEARTH & DISCIPLINE (Kael, Sora, Vael) ---
  {
    id: 'dec-kennel-draft',
    arcTitle: 'Iron & Sap · I',
    minSeason: 1,
    maxSeason: 6,
    characterName: 'Kael',
    roleLabel: 'Ailurus Strider · Vanguard',
    speakerKey: 'KAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Enemy probes are doubling along the east ridge. Kael wants to pull apprentice kennel tenders into night sentry rotation—while Sora insists overworked apprentices miss early signs of construct blight.',
    leftChoice: {
      id: 'draft-sentry-rotation',
      label: 'Assign Apprentices to Night Watch',
      shortPrompt: 'Shore up patrols (+Vanguard, +1 Garrison, -Bloom, -Folk)',
      effects: {
        pillars: { vanguard: 14, bloom: -10, folk: -8 },
        garrisonDelta: 1,
      },
      outcomeText:
        'Torches burn brighter along Sunpetal Gate’s outer parapet, though tired stablehands skip evening moss-brushing.',
    },
    rightChoice: {
      id: 'draft-protect-kennel',
      label: 'Keep Apprentices at the Kennel Hearth',
      shortPrompt: 'Guard construct health (+Bloom, +Folk, -Vanguard)',
      effects: {
        pillars: { bloom: 12, folk: 10, vanguard: -10 },
      },
      outcomeText:
        'Every companion’s joints stay oiled and resilient, even as Kael walks a double shift alone on the ridge.',
    },
  },
  {
    id: 'dec-ration-ledger',
    arcTitle: 'Iron & Sap · II',
    minSeason: 2,
    maxSeason: 8,
    characterName: 'Elder Warden Vael',
    roleLabel: 'Keeper of the Hearth',
    speakerKey: 'VAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Winter frost bites earlier than charted. The Rootwright storehouse offers either to halve lantern-oil rations across the keep or burn expensive Sunpetal sap in the braziers.',
    leftChoice: {
      id: 'ration-burn-sap',
      label: 'Burn 2 Sunpetals in Keep Braziers',
      shortPrompt: 'Spend 2 Sunpetals (+Folk, +Bloom, -Stores)',
      requiresSunpetals: 2,
      effects: {
        pillars: { folk: 14, bloom: 6, stores: -10 },
        sunpetalsDelta: -2,
      },
      outcomeText:
        'Warm citrus-scented light fills every hall. Artisans work late with steady hands and songs echo around the hearth.',
    },
    rightChoice: {
      id: 'ration-halve-oil',
      label: 'Enforce Strict Lantern Rationing',
      shortPrompt: 'Preserve vaults (+Stores, +Vanguard, -Folk)',
      effects: {
        pillars: { stores: 14, vanguard: 6, folk: -12 },
      },
      outcomeText:
        'Half the keep sleeps in shadow, preserving precious sap flasks for field constructs while tempers fray in the dark.',
    },
  },
  {
    id: 'dec-wild-sanctuary-law',
    arcTitle: 'Iron & Sap · III',
    minSeason: 3,
    maxSeason: 10,
    characterName: 'Sora',
    roleLabel: 'Blossom Keeper · Sunpetal Kin',
    speakerKey: 'SORA',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Construct hunters from outside clans have been netting wild Sprouts along Ember Steppe to strip for spare shards. Outlawing the trade pleases the Kin, while licensing it yields tidy tribute.',
    leftChoice: {
      id: 'sanctuary-ban-poachers',
      label: 'Outlaw Wild Construct Poaching',
      shortPrompt: 'Protect wild kin (+Bloom, +Folk, -Stores)',
      effects: {
        pillars: { bloom: 14, folk: 8, stores: -10 },
        setFlag: 'poaching_banned',
      },
      outcomeText:
        'Patrols drive snare-crews off the steppe. Wild constructs linger peacefully near Sunpetal borders once more.',
    },
    rightChoice: {
      id: 'sanctuary-tax-hunters',
      label: 'Tax the Salvage Permits',
      shortPrompt: 'Raise funds (+3 Shards, +Stores, -Bloom)',
      effects: {
        pillars: { stores: 14, bloom: -14, folk: -6 },
        shardsDelta: 3,
      },
      outcomeText:
        'Sealed brass permits pour three Recon Shards into your ledger, though Sora refuses to look at the scarred frames hauled past the gate.',
    },
  },
  {
    id: 'dec-stonehide-quarry',
    arcTitle: 'Stone & Root · I',
    minSeason: 5,
    maxSeason: 11,
    characterName: 'Elder Bram',
    roleLabel: 'Deepforge Artisan · Rootwright Guild',
    speakerKey: 'BRAM',
    clanId: 'STONEHIDE_BASTION',
    prompt:
      'Bastion quarry-masters offer a seasonal truce along Iron Vault if you cease tapping the deep basalt seam beneath your shared ridge. Without that seam, garrison stone slows—yet peace holds off their siege Tortoises.',
    leftChoice: {
      id: 'quarry-honor-seam',
      label: 'Seal the Shared Basalt Seam',
      shortPrompt: 'Placate Stonehide (-20 Grudge, +Bloom, -Stores)',
      effects: {
        pillars: { bloom: 10, stores: -12, folk: 8 },
        grudgeDelta: { clanId: 'STONEHIDE_BASTION', amount: -20 },
        favorDelta: { clanId: 'STONEHIDE_BASTION', amount: 15 },
      },
      outcomeText:
        'Bastion banners dip in grim respect as Rootwright masons cap the shaft. Siege horns stay quiet along Iron Vault.',
    },
    rightChoice: {
      id: 'quarry-mine-deep',
      label: 'Mine Basalt for Fortifications',
      shortPrompt: 'Reinforce borders (+1 Garrison, +Stores, +Grudge)',
      effects: {
        pillars: { vanguard: 12, stores: 10, bloom: -8 },
        garrisonDelta: 1,
        grudgeDelta: { clanId: 'STONEHIDE_BASTION', amount: 15 },
      },
      outcomeText:
        'Fresh dressed stone crowns your parapet, though Bastion Tortoises begin lumbering toward the frontier.',
    },
  },

  // --- ARC 5: THE HOLLOW COURT'S MIRROR (Vael, Envoy Vael, Arbiter) ---
  {
    id: 'dec-hollow-wager-1',
    arcTitle: 'The Hollow Mirror · I',
    minSeason: 5,
    maxSeason: 10,
    excludedFlags: ['court_bargain_taken', 'court_bargain_refused'],
    characterName: 'Envoy Vael',
    roleLabel: 'Speaker · The Hollow Court',
    speakerKey: 'ENVOY',
    clanId: 'HOLLOW_COURT',
    prompt:
      'A pale courier leaves an unsealed porcelain mask upon your war map. “The Court offers three pure Recon Shards now, Warden—asking only that you dim one outer Plinth lantern for a season so the root may sleep.”',
    leftChoice: {
      id: 'hollow-wager-accept',
      label: 'Accept the Porcelain Bargain',
      shortPrompt: 'Take +3 Shards & +2 Sunpetals (-Bloom, -Folk)',
      effects: {
        pillars: { bloom: -14, folk: -10, stores: 14 },
        shardsDelta: 3,
        sunpetalsDelta: 2,
        grudgeDelta: { clanId: 'HOLLOW_COURT', amount: -15 },
        setFlag: 'court_bargain_taken',
      },
      outcomeText:
        'The eastern watch-plinth flickers pale blue as three cold shards materialize on your table. The Envoy bows: “We will remember what you traded.”',
    },
    rightChoice: {
      id: 'hollow-wager-shatter',
      label: 'Shatter the Mask on the Stone',
      shortPrompt: 'Refuse the Court (+Bloom, +Vanguard, +Grudge)',
      effects: {
        pillars: { bloom: 12, vanguard: 10, stores: -6 },
        grudgeDelta: { clanId: 'HOLLOW_COURT', amount: 15 },
        setFlag: 'court_bargain_refused',
      },
      outcomeText:
        'Porcelain cracks beneath your boot. Elder Vael nods quietly: “Keep your hands clean, even when the easy coin glitters.”',
    },
  },
  {
    id: 'dec-hollow-mirror-followup',
    arcTitle: 'The Hollow Mirror · II',
    minSeason: 8,
    maxSeason: 12,
    requiredFlags: ['court_bargain_taken'],
    characterName: 'Arbiter Vesper',
    roleLabel: 'Sovereign · The Hollow Court',
    speakerKey: 'HOLLOW_ARBITER',
    clanId: 'HOLLOW_COURT',
    prompt:
      '“You accepted our shards when winters bit, Warden,” Arbiter Vesper’s voice carries across the sanctum bell. “Now prove whether you rule for yourself or the Basin: yield 3 Sunpetals back to the Deep Root, or forfeit Folk trust.”',
    leftChoice: {
      id: 'hollow-repay-root',
      label: 'Return 3 Sunpetals to the Deep Root',
      shortPrompt: 'Spend 3 Sunpetals (+Bloom, -20 Court Grudge)',
      requiresSunpetals: 3,
      effects: {
        pillars: { bloom: 16, folk: 10, stores: -10 },
        sunpetalsDelta: -3,
        grudgeDelta: { clanId: 'HOLLOW_COURT', amount: -20 },
      },
      outcomeText:
        'Warm amber sinks into the ancient root beneath the keep. Even the masked Arbiter tilts its helm in quiet acknowledgement.',
    },
    rightChoice: {
      id: 'hollow-keep-stores',
      label: 'Keep Every Flask Inside Our Vault',
      shortPrompt: 'Defy repayment (+Stores, -Folk, +Grudge)',
      effects: {
        pillars: { stores: 10, folk: -14, vanguard: 8 },
        grudgeDelta: { clanId: 'HOLLOW_COURT', amount: 20 },
      },
      outcomeText:
        '“Then you hoard just like the old kings,” Vesper whispers as dusk shadows lengthen across Root Sanctum.',
    },
  },
  {
    id: 'dec-hollow-refusal-followup',
    arcTitle: 'The Hollow Mirror · II',
    minSeason: 8,
    maxSeason: 12,
    requiredFlags: ['court_bargain_refused'],
    characterName: 'Elder Warden Vael',
    roleLabel: 'Keeper of the Hearth',
    speakerKey: 'VAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Word that you shattered the Hollow Court’s porcelain bribe spreads through every guildhall from Sunpetal Gate to the Causeway. Volunteers arrive at dawn—asking how to direct their loyalty.',
    leftChoice: {
      id: 'refusal-militia',
      label: 'Muster Them Into Border Garrisons',
      shortPrompt: 'Fortify defense (+1 Garrison, +Vanguard)',
      effects: {
        pillars: { vanguard: 14, folk: 8 },
        garrisonDelta: 1,
      },
      outcomeText:
        'Freshly sworn pickets double the watch along your weakest frontier post without draining vault stores.',
    },
    rightChoice: {
      id: 'refusal-grove-tenders',
      label: 'Assign Them to Grove Cultivation',
      shortPrompt: 'Grow reserves (+3 Sunpetals, +Bloom)',
      effects: {
        pillars: { bloom: 14, folk: 10 },
        sunpetalsDelta: 3,
      },
      outcomeText:
        'Terrace beds burst with new amber blossoms before the final Act III convergence.',
    },
  },

  // --- STATE-REACTIVE & SEASONAL BASIN DILEMMAS ---
  {
    id: 'dec-reactive-low-stores',
    arcTitle: 'Empty Cellars',
    minSeason: 2,
    maxSeason: 11,
    maxPillar: { stores: 38 },
    characterName: 'Nyx',
    roleLabel: 'Master Tinker · Sunken Lanterns',
    speakerKey: 'NYX',
    clanId: 'SUNKEN_LANTERNS',
    prompt:
      'Keep granaries and crystal lockers are running dangerously thin. Nyx offers an off-book trade from the lower conduits—or Kael suggests foraging contested quarries.',
    leftChoice: {
      id: 'low-stores-forage',
      label: 'Escort Guild Foragers to the Ridge',
      shortPrompt: 'Gather raw sap (+3 Sunpetals, +Stores, -Vanguard)',
      effects: {
        pillars: { stores: 16, vanguard: -10, bloom: 6 },
        sunpetalsDelta: 3,
      },
      outcomeText:
        'Armed wagons return laden with wild amber moss, pulling your storehouses back from the brink.',
    },
    rightChoice: {
      id: 'low-stores-debt',
      label: 'Take a Lantern Guild Crystal Loan',
      shortPrompt: 'Refill vault (+2 Shards, +Stores, -Folk)',
      effects: {
        pillars: { stores: 18, folk: -10 },
        shardsDelta: 2,
        favorDelta: { clanId: 'SUNKEN_LANTERNS', amount: -10 },
      },
      outcomeText:
        'Two sealed shard cases hit your desk, marked with steep seasonal interest rates that leave the guilds uneasy.',
    },
  },
  {
    id: 'dec-reactive-high-cinder-grudge',
    arcTitle: 'Smoke on the Horizon',
    minSeason: 2,
    maxSeason: 10,
    minGrudgeClan: { clanId: 'CINDER_PACK', amount: 30 },
    characterName: 'Veyra',
    roleLabel: 'Ex-Outrider · Cinder Pack Defector',
    speakerKey: 'VEYRA',
    clanId: 'CINDER_PACK',
    prompt:
      'Cinder Pack war-horns echo nightly—their Grudge against Sunpetal Kin is reaching boiling point. Veyra knows an ash-pass ambush spot, or can carry an envoy branch.',
    leftChoice: {
      id: 'cinder-grudge-envoy',
      label: 'Send 2 Sunpetals With Veyra’s Truce Banner',
      shortPrompt: 'Spend 2 Sunpetals (-25 Cinder Grudge, +Folk)',
      requiresSunpetals: 2,
      effects: {
        pillars: { folk: 10, vanguard: -6, stores: -6 },
        sunpetalsDelta: -2,
        grudgeDelta: { clanId: 'CINDER_PACK', amount: -25 },
      },
      outcomeText:
        'Pack outriders accept the peace offering at Ashroot Ford, cooling border raids before they spill over.',
    },
    rightChoice: {
      id: 'cinder-grudge-ambush',
      label: 'Spring Veyra’s Ash-Pass Ambush',
      shortPrompt: 'Blunt raiders (-1 Threat, +Vanguard, +10 Grudge)',
      effects: {
        pillars: { vanguard: 14, stores: -6 },
        threatDelta: -1,
        grudgeDelta: { clanId: 'CINDER_PACK', amount: 10 },
      },
      outcomeText:
        'Snare mines scatter the lead Pack vanguard—buying breathing room on your borders while cementing their hatred.',
    },
  },
  {
    id: 'dec-reactive-high-aerie-grudge',
    arcTitle: 'Glint Over Windspan',
    minSeason: 4,
    maxSeason: 11,
    minGrudgeClan: { clanId: 'PRISM_AERIE', amount: 25 },
    characterName: 'Tarin',
    roleLabel: 'Kestrel Scout · Spotter',
    speakerKey: 'TARIN',
    clanId: 'PRISM_AERIE',
    prompt:
      'Prism Aerie scouts are sweeping sun-mirrors across our roofs to mark targets for long-range Drone artillery. Tarin asks whether to jam them with smoke pots or parley with Orin.',
    leftChoice: {
      id: 'aerie-smoke-screen',
      label: 'Light Green-Resin Smoke Screens',
      shortPrompt: 'Mask the keep (+Vanguard, -Bloom, -1 Threat)',
      effects: {
        pillars: { vanguard: 12, bloom: -10, stores: -6 },
        threatDelta: -1,
      },
      outcomeText:
        'Thick aromatic smoke blinds the Aerie spotters for a week, though soot coats Sora’s courtyard blossoms.',
    },
    rightChoice: {
      id: 'aerie-gift-shard',
      label: 'Signal Truce With 1 Recon Shard',
      shortPrompt: 'Spend 1 Shard (-20 Aerie Grudge, +Folk)',
      requiresShards: 1,
      effects: {
        pillars: { folk: 10, stores: -6 },
        shardsDelta: -1,
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: -20 },
      },
      outcomeText:
        'Orin’s contacts relay the clean prism back up to the Roost—dialling back Drone harassment for the season.',
    },
  },
  {
    id: 'dec-weather-ash-bloom',
    arcTitle: 'Ash & Pollen Wind',
    minSeason: 1,
    maxSeason: 8,
    characterName: 'Sora',
    roleLabel: 'Blossom Keeper · Sunpetal Kin',
    speakerKey: 'SORA',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Warm gales sweep volcanic ash across Sunpetal Reach—ironically rich in minerals if tilled into the terraces, yet choking to breathe for citizens without gauze masks.',
    leftChoice: {
      id: 'ash-till-terraces',
      label: 'Till the Mineral Ash Into the Groves',
      shortPrompt: 'Boost yields (+Bloom, +2 Sunpetals, -Folk)',
      effects: {
        pillars: { bloom: 14, folk: -10, stores: 8 },
        sunpetalsDelta: 2,
      },
      outcomeText:
        'By season’s end, the ash-fed terraces burst with hardy scarlet-gold blooms—though coughing lingers in the market square.',
    },
    rightChoice: {
      id: 'ash-weave-masks',
      label: 'Turn Looms to Filter Masks & Shutters',
      shortPrompt: 'Protect citizens (+Folk, -Stores, -Bloom)',
      effects: {
        pillars: { folk: 14, stores: -10, bloom: -6 },
      },
      outcomeText:
        'Every household receives wet-linen filters before the worst squall hits, earning quiet devotion across the keep.',
    },
  },
  {
    id: 'dec-academy-lectures',
    arcTitle: 'The Sand-Table Charter',
    minSeason: 2,
    maxSeason: 9,
    characterName: 'Elder Warden Vael',
    roleLabel: 'Keeper of the Hearth',
    speakerKey: 'VAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Elder Vael proposes opening the Base Camp Proving Grounds to traveling guild youths—teaching First Principles and Second-Order thinking to the wider Basin.',
    leftChoice: {
      id: 'academy-open-doors',
      label: 'Open the Sand-Table to All Guilds',
      shortPrompt: 'Share doctrine (+Folk, +15 Rootwright Favor, -Vanguard)',
      effects: {
        pillars: { folk: 14, bloom: 6, vanguard: -10 },
        favorDelta: { clanId: 'ROOTWRIGHT_GUILD', amount: 15 },
      },
      outcomeText:
        'Young apprentices crowd the courtyard benches, carrying Sunpetal wisdom back to outlying hamlets—though Kael frets over loose secrets.',
    },
    rightChoice: {
      id: 'academy-officer-only',
      label: 'Restrict Training to Squad Veterans',
      shortPrompt: 'Sharpen elite tactics (+Vanguard, +1 Shard, -Folk)',
      effects: {
        pillars: { vanguard: 14, folk: -10 },
        shardsDelta: 1,
      },
      outcomeText:
        'Closed tactical drills hone your squad’s strike coordination and yield an analytical Shard log.',
    },
  },
  {
    id: 'dec-caravan-escort-plea',
    arcTitle: 'The Salt Road Merchants',
    minSeason: 3,
    maxSeason: 11,
    characterName: 'Elder Bram',
    roleLabel: 'Guildmaster · Rootwright Guild',
    speakerKey: 'BRAM',
    clanId: 'ROOTWRIGHT_GUILD',
    prompt:
      'A Rootwright seed-convoy lies stranded two leagues west with a snapped axle. Detaching an armed escort lowers keep guard briefly, while buying them spare timber strains Stores.',
    leftChoice: {
      id: 'salt-send-escort',
      label: 'Detach a Construct Escort Detail',
      shortPrompt: 'Bring caravan home (+2 Sunpetals, +Folk, -Vanguard)',
      effects: {
        pillars: { folk: 12, vanguard: -12, stores: 8 },
        sunpetalsDelta: 2,
        favorDelta: { clanId: 'ROOTWRIGHT_GUILD', amount: 10 },
      },
      outcomeText:
        'Your Lynx picket drags the heavy wain back before nightfall, delivering fresh seed stores amid cheers.',
    },
    rightChoice: {
      id: 'salt-buy-local',
      label: 'Tell Them to Sell Cargo at Half-Price Locally',
      shortPrompt: 'Hold patrol line (+Vanguard, +1 Shard, -Folk)',
      effects: {
        pillars: { vanguard: 10, stores: 8, folk: -12 },
        shardsDelta: 1,
      },
      outcomeText:
        'The keep ramparts stay fully manned, though frustrated merchants grumble over pennies lost on the road.',
    },
  },
  {
    id: 'dec-plinth-festival',
    arcTitle: 'Solstice of First Light',
    minSeason: 4,
    maxSeason: 10,
    characterName: 'Sora',
    roleLabel: 'Blossom Keeper · Sunpetal Kin',
    speakerKey: 'SORA',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'The mid-year Equinox approaches. Traditionally the Sunpetal Kin stages a lantern vigil around the Great Plinth—a costly ceremony that lifts every spirit in the keep.',
    leftChoice: {
      id: 'festival-grand',
      label: 'Fund a Full Solstice Vigil (2 Sunpetals)',
      shortPrompt: 'Spend 2 Sunpetals (+Folk, +Bloom, -Stores)',
      requiresSunpetals: 2,
      effects: {
        pillars: { folk: 18, bloom: 12, stores: -10 },
        sunpetalsDelta: -2,
      },
      outcomeText:
        'Paper lanterns drift above the terraced walls till midnight. Folk and Bloom thrive in rare harmony.',
    },
    rightChoice: {
      id: 'festival-austere',
      label: 'Hold an Austere Watch-Vigil',
      shortPrompt: 'Save supplies (+Stores, +Vanguard, -Folk)',
      effects: {
        pillars: { stores: 12, vanguard: 10, folk: -10 },
      },
      outcomeText:
        'Soldiers stand silent vigil with unlit torches. Granaries remain full, though the keep feels cold by dawn.',
    },
  },
  {
    id: 'dec-archon-ultimatum',
    arcTitle: 'Shadow of the Roost',
    minSeason: 6,
    maxSeason: 9,
    characterName: 'Archon Gale-Eye',
    roleLabel: 'Commandant · Prism Aerie',
    speakerKey: 'PRISM_ARCHON',
    clanId: 'PRISM_AERIE',
    prompt:
      'Ahead of the Act II Causeway clash, the Prism Archon dispatches a mirrored drone bearing terms: surrender two Recon Shards as airspace toll, or prepare for concentrated aerial bombardment.',
    leftChoice: {
      id: 'archon-pay-toll',
      label: 'Pay 2 Shards for Temporary Safe Airspace',
      shortPrompt: 'Spend 2 Shards (-20 Aerie Grudge, -Vanguard)',
      requiresShards: 2,
      effects: {
        pillars: { stores: -10, vanguard: -10, folk: 8 },
        shardsDelta: -2,
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: -20 },
      },
      outcomeText:
        'Two crystal plates rise toward the sky fleet. Aerie harassment eases for now, though Kael spits at the concession.',
    },
    rightChoice: {
      id: 'archon-shoot-drone',
      label: 'Have Tarin Shoot Down the Messenger Drone',
      shortPrompt: 'Rally defiance (+Vanguard, +1 Shard, +Grudge)',
      effects: {
        pillars: { vanguard: 14, folk: 8 },
        shardsDelta: 1,
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: 15 },
      },
      outcomeText:
        'One whistling bolt shatters the courier’s lens mid-hover—yielding salvage crystal and electrifying the garrison.',
    },
  },
  {
    id: 'dec-hollow-soil-test',
    arcTitle: 'Roots Beneath Stone',
    minSeason: 7,
    maxSeason: 12,
    characterName: 'Envoy Vael',
    roleLabel: 'Speaker · The Hollow Court',
    speakerKey: 'ENVOY',
    clanId: 'HOLLOW_COURT',
    prompt:
      'Root-tenders uncover a fossilized Plinth shard pulsing darkly under the Elder Grove. Destroying it purifies the Bloom, while studying its core unlocks lost tactical resonance.',
    leftChoice: {
      id: 'hollow-purify-core',
      label: 'Cleanse and Bury the Dark Shard',
      shortPrompt: 'Heal the Grove (+Bloom, +Folk, -Stores)',
      effects: {
        pillars: { bloom: 16, folk: 8, stores: -8 },
      },
      outcomeText:
        'Golden moss swallows the dark crystal. Clean amber springs rise through three cracked courtyard tiles.',
    },
    rightChoice: {
      id: 'hollow-crack-study',
      label: 'Crack It Open for Recon Frequencies',
      shortPrompt: 'Harvest energy (+2 Shards, +Vanguard, -Bloom)',
      effects: {
        pillars: { vanguard: 12, stores: 10, bloom: -14 },
        shardsDelta: 2,
      },
      outcomeText:
        'Sora winces as cold violet light bleeds into the grass—yet two sharp crystal prisms drop cleanly onto your map table.',
    },
  },
  {
    id: 'dec-act3-council-summit',
    arcTitle: 'The Basin Threshold',
    minSeason: 9,
    maxSeason: 12,
    characterName: 'Elder Warden Vael',
    roleLabel: 'Keeper of the Hearth',
    speakerKey: 'VAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'With the Twelfth Season drawing near, allied envoys from the Rootwrights, Lanterns, and Drift-Weavers ask what banner Sunpetal Keep will raise when the Great Bloom wakes.',
    leftChoice: {
      id: 'summit-open-covenant',
      label: 'Pledge a Shared Basin Covenant',
      shortPrompt: 'Bind allies (+Folk, +Bloom, -Vanguard)',
      effects: {
        pillars: { folk: 14, bloom: 12, vanguard: -10 },
        favorDelta: { clanId: 'ROOTWRIGHT_GUILD', amount: 15 },
        setFlag: 'pledged_shared_covenant',
      },
      outcomeText:
        'Three guild banners knot beside Sunpetal green in the hearth hall—setting the stage for an alliance across the Basin.',
    },
    rightChoice: {
      id: 'summit-warden-hegemony',
      label: 'Claim Sole Guardianship of the Plinths',
      shortPrompt: 'Assert supremacy (+Vanguard, +Stores, -Folk)',
      effects: {
        pillars: { vanguard: 14, stores: 10, folk: -12 },
        setFlag: 'pledged_warden_dominion',
      },
      outcomeText:
        'The allied envoys bow stiffly and depart. Every steel gate in Sunpetal Keep locks tight under sole Warden command.',
    },
  },
  {
    id: 'dec-late-veteran-pensions',
    arcTitle: 'Price of Twelve Seasons',
    minSeason: 8,
    maxSeason: 12,
    characterName: 'Kael',
    roleLabel: 'Ailurus Strider · Vanguard',
    speakerKey: 'KAEL',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Years of seasonal skirmishes have scarred your veteran garrison crews. Founding a permanent Hearth Infirmary drains sap now, while pushing harder risks bitter exhaustion.',
    leftChoice: {
      id: 'veteran-infirmary',
      label: 'Endow the Hearth Infirmary (2 Sunpetals)',
      shortPrompt: 'Spend 2 Sunpetals (+Folk, +Vanguard, -Stores)',
      requiresSunpetals: 2,
      effects: {
        pillars: { folk: 14, vanguard: 10, stores: -12 },
        sunpetalsDelta: -2,
      },
      outcomeText:
        'Warm cedar cots and soothing balm bowls restore spirit to weary crews across every ward.',
    },
    rightChoice: {
      id: 'veteran-double-shift',
      label: 'Defer Pensions Until Season Twelve',
      shortPrompt: 'Hold stores (+Stores, -Folk, -Vanguard)',
      effects: {
        pillars: { stores: 14, folk: -10, vanguard: -8 },
      },
      outcomeText:
        'Quartermasters guard every cask in reserve—though scarred captains sit silently apart from the campfire.',
    },
  },
];

function matchesCardConditions(
  card: DilemmaCardSpec,
  season: number,
  pillars: BasinPillars,
  grudge: Record<ClanId, number>,
  storyFlags: string[]
): boolean {
  if (card.minSeason !== undefined && season < card.minSeason) return false;
  if (card.maxSeason !== undefined && season > card.maxSeason) return false;
  if (card.requiredFlags && !card.requiredFlags.every((f) => storyFlags.includes(f))) {
    return false;
  }
  if (card.excludedFlags && card.excludedFlags.some((f) => storyFlags.includes(f))) {
    return false;
  }
  if (card.minPillar) {
    for (const [k, v] of Object.entries(card.minPillar) as [BasinPillarId, number][]) {
      if ((pillars[k] ?? 50) < v) return false;
    }
  }
  if (card.maxPillar) {
    for (const [k, v] of Object.entries(card.maxPillar) as [BasinPillarId, number][]) {
      if ((pillars[k] ?? 50) > v) return false;
    }
  }
  if (card.minGrudgeClan) {
    if ((grudge[card.minGrudgeClan.clanId] ?? 0) < card.minGrudgeClan.amount) {
      return false;
    }
  }
  return true;
}

/**
 * Checks if any pillar hit 0 or 100 and returns the matching Reigns-style Crisis card.
 */
export function findActivePillarCrisis(
  pillars: BasinPillars
): PillarCrisisSpec | null {
  for (const id of PILLAR_ORDER) {
    const val = pillars[id] ?? 50;
    if (val <= 0) {
      return PILLAR_CRISES.find((c) => c.pillar === id && c.direction === 'LOW') ?? null;
    }
    if (val >= 100) {
      return PILLAR_CRISES.find((c) => c.pillar === id && c.direction === 'HIGH') ?? null;
    }
  }
  return null;
}

/**
 * Picks the next narrative dilemma card for the current season, prioritizing
 * conditional story follow-ups and reactive state cards before cycling general cards.
 */
export function selectNextDilemmaCard(
  season: number,
  pillars: BasinPillars,
  grudge: Record<ClanId, number>,
  storyFlags: string[],
  seenDecreeIds: string[]
): DilemmaCardSpec {
  const unseenEligible = DILEMMA_DECK.filter(
    (card) =>
      !seenDecreeIds.includes(card.id) &&
      matchesCardConditions(card, season, pillars, grudge, storyFlags)
  );

  // 1. Prioritize branching follow-ups & reactive cards first
  const priority = unseenEligible.filter(
    (c) =>
      Boolean(c.requiredFlags?.length) ||
      Boolean(c.minPillar) ||
      Boolean(c.maxPillar) ||
      Boolean(c.minGrudgeClan)
  );
  if (priority.length > 0) {
    return priority[0];
  }

  // 2. Otherwise pick earliest seasonal match not yet seen
  if (unseenEligible.length > 0) {
    return unseenEligible[0];
  }

  // 3. Fallback if all seasonal cards were already resolved
  const anyUnseen = DILEMMA_DECK.find((c) => !seenDecreeIds.includes(c.id));
  if (anyUnseen) return anyUnseen;

  return DILEMMA_DECK[(season + seenDecreeIds.length) % DILEMMA_DECK.length];
}
