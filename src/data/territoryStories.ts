import { TerritoryStorySpec } from '../types/game';

export const TERRITORY_STORIES: Record<string, TerritoryStorySpec> = {
  't-sunpetal-gate': {
    territoryId: 't-sunpetal-gate',
    placeTitle: "Willow's End · Sunpetal Gate",
    heritageRole:
      'Ancestral home grove moored over the shallowest warm-root shelf in the Basin. Produces Cured Sunpetal Amber, Plinth Oil, and Blossom Tonic.',
    villagerStake:
      'Home to 12 working households, Maren’s Timber Granary, Liora’s Conduit Spire, and the Amber Sap Press that keeps all clan trade alive.',
    speakerName: 'Maren',
    speakerRole: 'Granary Master & Press Steward',
    speakerClan: 'SUNPETAL_KIN',
    portraitKey: 'MAREN',
    requestTitle: 'Hold the Mother-Roots & Winter Larder',
    requestBrief:
      'Before any expedition marches outward, Willow’s End needs dry floorboards in the Granary, tight copper seals on Liora’s Conduit, and pickets at the East Orchard Gate.',
    dialogueLines: [
      {
        speaker: 'Maren',
        role: 'Granary Steward',
        text: '“Your grandmother tapped these trees with a silver spoon so the roots would still feed you. Look at the tally before you spend a single emergency shard.”',
      },
      {
        speaker: 'Liora',
        role: 'Conduit Keeper',
        text: '“The spire generates plenty—something underground is drinking a quarter of our current before sunset.”',
      },
    ],
    choices: [
      {
        id: 'gate-pledge-stewards',
        label: 'Inspect Granary & Conduit Logs Before Marching',
        stanceTag: 'Careful Stewardship',
        replyLine:
          '“Smart. Families remember a Warden who counts their bread before drawing swords.”',
        rewardNote: '+4 Villager Happiness · +4 Grain salvaged from upper sacks',
        grainDelta: 4,
        happinessDelta: 4,
      },
    ],
    missionBriefing: {
      objective: 'Hold the Sanctuary Plinths at Sunpetal Gate across 4 turns of Cinder probing.',
      lossCondition: 'Defeat if every Sanctuary Plinth shatters or the Keep watch is overrun.',
      strategicNote: 'Pair Kael’s Bash with Grove terrain and Maren’s palisade stakes.',
    },
  },

  't-ember-steppe': {
    territoryId: 't-ember-steppe',
    placeTitle: 'Ember Steppe · Cinder Outrider Camp',
    heritageRole:
      'Once an open sheep-walk where Sunpetal herders bartered dried amber cakes for Cinder fleece every spring before charred wells turned border houses bitter.',
    villagerStake:
      'Cinder Hounds stage night raids from this ridge straight at Willow’s End East Watchtower, trapping Nomad salt-carts on the highway.',
    speakerName: 'Veyra',
    speakerRole: 'Ex-Outrider · Cinder Pack Defector',
    speakerClan: 'CINDER_PACK',
    portraitKey: 'VEYRA',
    requestTitle: 'Request at the Ash Cairn: Spare the Herder Yurts',
    requestBrief:
      'Veyra rides up to your picket line under a white wool pennant before battle: Cinder Pack Alpha forced desperate Steppe herders onto the warpath after ash ruined their lambing wells.',
    dialogueLines: [
      {
        speaker: 'Veyra',
        role: 'Cinder Defector',
        text: '“Don’t ride into Ember Steppe swinging blindly, Warden. Half those pickets are starving shepherds whose well-water soured—only the Alpha’s Scorched Hounds want blood.”',
      },
      {
        speaker: 'Kael',
        role: 'Sunpetal Vanguard',
        text: '“If we promise Blossom Tonic for their wells and only strike the Hound kennels, maybe half the ridge lays down pikes.”',
      },
    ],
    choices: [
      {
        id: 'steppe-promise-wells',
        label: 'Pledge 1 Trade Amber & Clean Tonic for Neutral Herders',
        stanceTag: 'Mercy & Leverage',
        replyLine:
          'Veyra nods sharply: “My cousins will pull back their scouts and let your salt-carts pass. Only the Hound Pack holds the cairn now.”',
        rewardNote: '-1 Amber · -10 Cinder Grudge · +6 Villager Happiness · Unlocks Steppe Approach',
        amberDelta: -1,
        grudgeDelta: -10,
        happinessDelta: 6,
        setsFlag: 'req_ember_steppe_mercy',
      },
      {
        id: 'steppe-scout-flank',
        label: 'Send Tarin’s Hawks to Mark Kennel Trails First',
        stanceTag: 'Tactical Recon',
        replyLine:
          '“Smart—spot the Hound dens from high air before commitment costs us a construct.”',
        rewardNote: '+2 Grain scavenged from abandoned trail caches · Unlocks Steppe Approach',
        grainDelta: 2,
        setsFlag: 'req_ember_steppe_recon',
      },
    ],
    missionBriefing: {
      objective: 'Defeat the Cinder Pack raiding vanguard and tame or drive off the ridge Hounds within 5 turns.',
      lossCondition: 'Loss if all squad constructs fall or the relay beacon overheats unchallenged.',
      strategicNote: 'Watch Ash Winds shifting flank tiles on odd turns; bait Hounds through narrow cairns.',
    },
  },

  't-ochre-quarry': {
    territoryId: 't-ochre-quarry',
    placeTitle: 'Ochre Quarry · Rootwright Limestone Steps',
    heritageRole:
      'For seventy years Rootwright Guild cut dry hearth-stone here while Sunpetal kin paid in Plinth Oil for masonry sleds. Prism drones seized the rim cranes three weeks ago.',
    villagerStake:
      'Without dry Ochre flagstones, Willow’s End cannot permanently repair cracked drainage culverts beneath the Granary.',
    speakerName: 'Elder Bram',
    speakerRole: 'Master Mason · Rootwright Guild',
    speakerClan: 'ROOTWRIGHT_GUILD',
    portraitKey: 'BRAM',
    requestTitle: 'Guild Petition: Recover the Crane Winches Intact',
    requestBrief:
      'Elder Bram brings shattered slate samples to Council Hall: Prism Aerie perched long-range drones above his quarry ledges—and a reckless bombardment would bury the winch gears.',
    dialogueLines: [
      {
        speaker: 'Elder Bram',
        role: 'Rootwright Guildmaster',
        text: '“We carved the cellar stairs under your own keep, Warden. Drive those Prism lenses off our ledges without blasting the winches, and every wagon of dry slate goes to Willow’s End first.”',
      },
      {
        speaker: 'Sora',
        role: 'Blossom Keeper',
        text: '“Notice that Prize Strider chained by the lower crane too—crack its shield below half HP and we can reclaim it cleanly.”',
      },
    ],
    choices: [
      {
        id: 'quarry-protect-winches',
        label: 'Promise Precision Assault (Protect Guild Winches)',
        stanceTag: 'Guild Compact',
        replyLine:
          'Bram clasps your forearm: “Clean steel, no wild blasts. Take two crates of kiln lamps for your pickets.”',
        rewardNote: '+10 Rootwright Favor · +4 Resonance · Unlocks Ochre Quarry',
        favorDelta: 10,
        resonanceDelta: 4,
        setsFlag: 'req_quarry_compact',
      },
      {
        id: 'quarry-demand-tribute',
        label: 'Claim Half the Recovered Slate for Keep Granaries',
        stanceTag: 'Hard Bargain',
        replyLine:
          '“Fair enough—dry grain feeds masons too. Clear the drones and split the first quarry haul.”',
        rewardNote: '+6 Grain pledge · +4 Villager Happiness · Unlocks Ochre Quarry',
        grainDelta: 6,
        happinessDelta: 4,
        setsFlag: 'req_quarry_grain_split',
      },
    ],
    missionBriefing: {
      objective: 'Dislodge Prism Aerie batteries from the Quarry terraces and reclaim the Prize Strider if weakened.',
      lossCondition: 'Loss if squad falls or enemy conduits overload past Turn 5.',
      strategicNote: 'Overcharged Conduits punish clustering—spread Kestrel & Ailurus onto High Ground ridges.',
    },
  },

  't-ashroot-ford': {
    territoryId: 't-ashroot-ford',
    placeTitle: 'Ashroot Ford · Sunken Crossing & Toll Bridge',
    heritageRole:
      'The stone ford linking Willow’s End to eastern Rootwright barges and Drift-Weaver salt-caravans. Half its toll lanterns run on Sunken Lantern gas pipes.',
    villagerStake:
      'Every day Cinder raiders blockade Ashroot Ford, imported salt-fish and spare copper wire double in price inside Willow’s End.',
    speakerName: 'Nyx',
    speakerRole: 'Conduit Tinker · Sunken Lanterns',
    speakerClan: 'SUNKEN_LANTERNS',
    portraitKey: 'NYX',
    requestTitle: 'Caravan SOS: Clear the Ford & Escort the Salt-Wagons',
    requestBrief:
      'Nyx crawls up through the drainage culvert soaked in soot: three Drift-Weaver food wagons are pinned on the far bank while Cinder sappers lay fire-mines on the bridge.',
    dialogueLines: [
      {
        speaker: 'Nyx',
        role: 'Sunken Lanterns',
        text: '“They blocked the tollhouse arch with charred timber and stalled three grain wagons! Don’t just brawl on the bank—reopen the crossing before sunset.”',
      },
      {
        speaker: 'Maren',
        role: 'Granary Steward',
        text: '“Those wagons carry dried barley for half the Keep. Bring them home intact and the village mood will turn overnight.”',
      },
    ],
    choices: [
      {
        id: 'ford-escort-pledge',
        label: 'Commit Squad to Escort the Salt-Wagons Home',
        stanceTag: 'Village Lifeline',
        replyLine:
          '“Thank the Roots! My Lantern Badger knows every pipe grate under the ford—cover the wagon axles!”',
        rewardNote: '+6 Villager Happiness · +10 Sunken Lanterns Favor · Unlocks Ashroot Ford',
        happinessDelta: 6,
        favorDelta: 10,
        setsFlag: 'req_ashroot_escort',
      },
      {
        id: 'ford-tap-pipes',
        label: 'Tap Emergency Lantern Gas Before Crossing',
        stanceTag: 'Engineer’s Margin',
        replyLine:
          '“Clever—bleeding two valves gives Willow’s End extra Resonance charge while keeping pressure low on the bridge.”',
        rewardNote: '+6 Resonance · +1 Shard · Unlocks Ashroot Ford',
        resonanceDelta: 6,
        shardsDelta: 1,
        setsFlag: 'req_ashroot_pipes',
      },
    ],
    missionBriefing: {
      objective: 'Hold or push across Ashroot Ford under Solar Flare heat and secure the caravan bridge.',
      lossCondition: 'Loss if squad routs or key bridge relays are destroyed.',
      strategicNote: 'Solar Flare raises push damage—knock foes across bridge tiles into Chasm/Blossom breaks.',
    },
  },

  // ACT II TERRITORIES
  't-windspan': {
    territoryId: 't-windspan',
    placeTitle: 'Windspan Bridge · Drift-Weaver Skyway',
    heritageRole:
      'A braided suspension span woven over the canyon by Drift-Weaver Nomads three lifetimes ago so amber caravans could cross above spring floods.',
    villagerStake:
      'Nomad sky-skiffs drop smoked canyon fish and weather-cloth straight to Willow’s End when Windspan stays open.',
    speakerName: 'Lyra',
    speakerRole: 'Gale-Cantor · Drift-Weaver Nomads',
    speakerClan: 'DRIFT_WEAVERS',
    portraitKey: 'LYRA',
    requestTitle: 'Envoy Appeal: Cut the Prism Toll Chains',
    requestBrief:
      'Lyra glides onto Watchtower ramparts with snapped rigging rope—Prism Aerie locked iron booms across Windspan and demands a tenth of every amber crate.',
    dialogueLines: [
      {
        speaker: 'Lyra',
        role: 'Drift-Weaver Cantor',
        text: '“Our grandmothers traded salt and sky-flax for your amber long before Prism built an eyrie here. Break their boom towers and Nomad bells will ring for Willow’s End.”',
      },
    ],
    choices: [
      {
        id: 'windspan-open-sky',
        label: 'Swear Free Sky-Passage for Nomad Caravans',
        stanceTag: 'Trade Alliance',
        replyLine:
          '“May the canyon drafts hold your wings! Our scouts drop spare rations at your Watchtower tonight.”',
        rewardNote: '+8 Grain · +10 Drift-Weaver Favor · Unlocks Windspan Bridge',
        grainDelta: 8,
        favorDelta: 10,
        setsFlag: 'req_windspan_free',
      },
    ],
    missionBriefing: {
      objective: 'Seize the three span anchor zones or shatter Prism toll batteries before Turn 5.',
      lossCondition: 'Loss if bridge anchors collapse or squad falls.',
      strategicNote: 'Chasm flanks allow instant-kill Gust/Bash drops from bridge edges.',
    },
  },

  't-prism-roost': {
    territoryId: 't-prism-roost',
    placeTitle: 'Prism Roost · Crystal Relay Cliffs',
    heritageRole:
      'High quartzite spires that naturally amplify sunbeam resonance—originally shared as a seasonal observatory between Prism scholars and Sunpetal Keep.',
    villagerStake:
      'Wild fluctuations at the Roost surge down to Willow’s End Conduit, threatening to crack Liora’s glassware.',
    speakerName: 'Orin',
    speakerRole: 'Dissident Archivist · Prism Aerie',
    speakerClan: 'PRISM_AERIE',
    portraitKey: 'ORIN',
    requestTitle: 'Scholar’s Leak: Shut Down Overclocked Mirrors',
    requestBrief:
      'Archivist Orin slips a ciphered lens-chart across your table: Prism wardens are firing beams into the lower basin just to test range.',
    dialogueLines: [
      {
        speaker: 'Orin',
        role: 'Prism Dissident',
        text: '“If they keep dialing mirror voltage past safe thresholds, both our Roost and your Conduit Spire in Willow’s End will shatter.”',
      },
    ],
    choices: [
      {
        id: 'roost-calibrate-quiet',
        label: 'Send Liora’s Calibration Keys to Save the Mirrors',
        stanceTag: 'Preservation',
        replyLine:
          '“Thank the light. Neutralize the artillery drones without shattering the prime quartz lens.”',
        rewardNote: '+8 Resonance · -10 Prism Grudge · Unlocks Prism Roost',
        resonanceDelta: 8,
        grudgeDelta: -10,
        setsFlag: 'req_roost_calibrated',
      },
    ],
    missionBriefing: {
      objective: 'Disable Prism Roost emitters and secure the wild Owl/Drone nest.',
      lossCondition: 'Loss if squad routs under artillery crossfire.',
      strategicNote: 'Use Prism Bolt / displacement to break elevated firing lines.',
    },
  },

  't-rift-promenade': {
    territoryId: 't-rift-promenade',
    placeTitle: 'Rift Promenade · Shifting Stone Gallery',
    heritageRole:
      'An ancient sunken promenade where old Pact stones rise and sink with root-pressure tides.',
    villagerStake:
      'Sunken Lantern supply runners use its lower arches to bypass surface storms.',
    speakerName: 'Tarin',
    speakerRole: 'Kestrel Scout · Sunpetal Kin',
    speakerClan: 'SUNPETAL_KIN',
    portraitKey: 'TARIN',
    requestTitle: 'Scout Report: Stranded Apprentice Column',
    requestBrief:
      'Tarin spots three Sunken Lantern apprentice carts stranded between shifting rift plates.',
    dialogueLines: [
      {
        speaker: 'Tarin',
        role: 'Kestrel Overwatch',
        text: '“Rift tiles are sliding every two turns. If we don’t anchor a corridor now, those Lantern apprentices lose a whole season’s copper wire.”',
      },
    ],
    choices: [
      {
        id: 'rift-rescue-carts',
        label: 'Deploy With Rescue Harness & Beacon Anchors',
        stanceTag: 'Emergency Rescue',
        replyLine:
          '“On your mark, Warden. Keep lanes clear while the supply carts roll home.”',
        rewardNote: '+4 Villager Happiness · +1 Shard · Unlocks Rift Promenade',
        happinessDelta: 4,
        shardsDelta: 1,
        setsFlag: 'req_rift_rescue',
      },
    ],
    missionBriefing: {
      objective: 'Escort stranded carts / hold Promenade tiles across shifting terrain.',
      lossCondition: 'Loss if escort fails or squad is overwhelmed.',
      strategicNote: 'Plan movement one turn ahead of Rift tile shifts.',
    },
  },

  't-glass-arch': {
    territoryId: 't-glass-arch',
    placeTitle: 'Glass Arch · Sunbeam Gate',
    heritageRole:
      'Gateway separating the shattered Causeway from the inner Iron Vault.',
    villagerStake:
      'Controls all eastbound amber shipments toward the inner Basin sanctuaries.',
    speakerName: 'Liora',
    speakerRole: 'Conduit Keeper',
    speakerClan: 'SUNPETAL_KIN',
    portraitKey: 'LIORA',
    requestTitle: 'Resonance Surge Warning at the Arch',
    requestBrief:
      'Liora flags dangerous harmonic feedback ringing straight off the Glass Arch pillars.',
    dialogueLines: [
      {
        speaker: 'Liora',
        role: 'Conduit Keeper',
        text: '“Someone bolted Prism Archon amplifiers onto the keystone. Break their relays before Ash Winds ignite our own trade stores.”',
      },
    ],
    choices: [
      {
        id: 'arch-ground-relays',
        label: 'Bring Copper Grounding Stakes to the Gate',
        stanceTag: 'Preparedness',
        replyLine:
          '“Grounded cables will stop back-feed from reaching Willow’s End during the fight.”',
        rewardNote: '+6 Resonance · +1 Sunpetal · Unlocks Glass Arch',
        resonanceDelta: 6,
        sunpetalsDelta: 1,
        setsFlag: 'req_arch_grounded',
      },
    ],
    missionBriefing: {
      objective: 'Shatter the Glass Arch relays or defeat the Prism Archon vanguard.',
      lossCondition: 'Loss if squad falls under Arch artillery.',
      strategicNote: 'Prism Bolt ignores armor—keep ranged focus steady.',
    },
  },

  // ACT III TERRITORIES
  't-iron-vault': {
    territoryId: 't-iron-vault',
    placeTitle: 'Iron Vault · Stonehide Bastion Granaries',
    heritageRole:
      'Deep basalt storehouse shared in ancient truce times by Stonehide Tortoises and Rootwright masons.',
    villagerStake:
      'Holds heirloom seed-grain strong enough to end winter hunger across every Reach village.',
    speakerName: 'Elder Bram',
    speakerRole: 'Master Mason · Rootwright Guild',
    speakerClan: 'ROOTWRIGHT_GUILD',
    portraitKey: 'BRAM',
    requestTitle: 'Heirloom Seed Petition: Reclaim Without Burning the Silos',
    requestBrief:
      'Bram warns that Stonehide siege tortoises locked the outer vault doors with heirloom barley rotting inside.',
    dialogueLines: [
      {
        speaker: 'Elder Bram',
        role: 'Rootwright Guild',
        text: '“Break the armored tortoises on the courtyard flagstones—not inside the granary arches—or the last ancient winter-seed burns.”',
      },
    ],
    choices: [
      {
        id: 'vault-courtyard-honor',
        label: 'Pledge Clean Courtyard Engagement (Save Seed Vaults)',
        stanceTag: 'Heirloom Trust',
        replyLine:
          '“Then the Rootwrights march at your shoulder. Open those iron doors cleanly.”',
        rewardNote: '+10 Grain · +10 Rootwright Favor · Unlocks Iron Vault',
        grainDelta: 10,
        favorDelta: 10,
        setsFlag: 'req_vault_clean',
      },
    ],
    missionBriefing: {
      objective: 'Capture the Flag / breach the Bastion courtyard without losing squad constructs.',
      lossCondition: 'Loss if extraction fails or squad falls.',
      strategicNote: 'Armor-piercing Prism Bolts & Chasm drops break Stonehide plating.',
    },
  },

  't-elder-plinth': {
    territoryId: 't-elder-plinth',
    placeTitle: 'Elder Plinth · First Taproot Shrine',
    heritageRole:
      'The oldest carved root-plinth in the Basin—where your clan’s founders first drew glowing sap without harming the tree.',
    villagerStake:
      'Restoring this plinth multiplies sap pressure across Willow’s End groves.',
    speakerName: 'Sora',
    speakerRole: 'Blossom Keeper',
    speakerClan: 'SUNPETAL_KIN',
    portraitKey: 'SORA',
    requestTitle: 'Pilgrimage Request: Re-Attune the Old Stone',
    requestBrief:
      'Sora asks to bring a silver pressing spoon from Willow’s End to re-dedicate the Elder Plinth after clearing Stonehide pickets.',
    dialogueLines: [
      {
        speaker: 'Sora',
        role: 'Blossom Keeper',
        text: '“My mother brought me here as a child before the walls went up. Clear the garrison calmly and the deepest sap vein wakes again.”',
      },
    ],
    choices: [
      {
        id: 'plinth-ceremony',
        label: 'Carry the Silver Spoon & Re-Attune the Shrine',
        stanceTag: 'Ancestral Vow',
        replyLine:
          '“The people of Willow’s End will remember who healed the first root.”',
        rewardNote: '+8 Villager Happiness · +8 Resonance · Unlocks Elder Plinth',
        happinessDelta: 8,
        resonanceDelta: 8,
        setsFlag: 'req_elder_plinth',
      },
    ],
    missionBriefing: {
      objective: 'Protect & re-attune the Elder Plinth through Turn 5 siege waves.',
      lossCondition: 'Loss if the Elder Plinth is shattered.',
      strategicNote: 'Shield Plinth early and funnel Tortoises onto Overcharged Conduits.',
    },
  },

  't-root-sanctum': {
    territoryId: 't-root-sanctum',
    placeTitle: 'Root Sanctum · Hollow Court Gatehouse',
    heritageRole:
      'Outer chamber of the Great Bloom where Hollow Court scribes keep old tax and tribute ledgers.',
    villagerStake:
      'Hollow patrols study your recent battle habits and raid exposed Willow’s End supply paths.',
    speakerName: 'Envoy Vael',
    speakerRole: 'Speaker · Hollow Court',
    speakerClan: 'HOLLOW_COURT',
    portraitKey: 'ENVOY',
    requestTitle: 'Formal Summons: Prove Stewardship Before Crossing',
    requestBrief:
      'Envoy Vael demands an open account of how Willow’s End fed its people and calmed its borders before allowing you toward the Great Bloom.',
    dialogueLines: [
      {
        speaker: 'Envoy Vael',
        role: 'Hollow Court',
        text: '“Every Warden claims mercy until winter comes. Step onto the Sanctum stones and let your field discipline answer our ledgers.”',
      },
    ],
    choices: [
      {
        id: 'sanctum-answer-summons',
        label: 'Present Willow’s End Trade & Granary Record Openly',
        stanceTag: 'Accountable Rule',
        replyLine:
          '“Interesting. Let us see whether your constructs fight as cleanly as your numbers add up.”',
        rewardNote: '-10 Hollow Grudge · +1 Shard · Unlocks Root Sanctum',
        grudgeDelta: -10,
        shardsDelta: 1,
        setsFlag: 'req_sanctum_answered',
      },
    ],
    missionBriefing: {
      objective: 'Break the Hollow Court’s adaptive defense and hold Zones A·B·C.',
      lossCondition: 'Loss if Hollow formations overrun your squad.',
      strategicNote: 'Vary your deployment and traps—Hollow Court adapts to your last 3 setups.',
    },
  },

  't-great-bloom': {
    territoryId: 't-great-bloom',
    placeTitle: 'The Great Bloom · Mother-Root Heart',
    heritageRole:
      'Origin of every amber vein, plinth crystal, and harvest terrace in the Basin.',
    villagerStake:
      'Whether Willow’s End thrives for another four generations—or burns out in a single bright harvest—is decided under these boughs.',
    speakerName: 'Kael',
    speakerRole: 'Sunpetal Vanguard',
    speakerClan: 'SUNPETAL_KIN',
    portraitKey: 'KAEL',
    requestTitle: 'Final Council Watch: Walk Together Into the Heart',
    requestBrief:
      'Kael, Sora, Maren, and Liora gather by the final gate arch before you enter the Great Bloom.',
    dialogueLines: [
      {
        speaker: 'Kael',
        role: 'Outrider Captain',
        text: '“Everything we patched in Willow’s End—every dry sack, repaired line, and spared nomad cart—walked us to this threshold.”',
      },
      {
        speaker: 'Sora',
        role: 'Blossom Keeper',
        text: '“Finish this cleanly, Warden, and bring our kin home.”',
      },
    ],
    choices: [
      {
        id: 'bloom-final-vow',
        label: 'Swear the Keep Oath & Enter the Great Bloom',
        stanceTag: 'Basin Convergence',
        replyLine:
          'Every banner behind you lifts as the final sanctuary gates part.',
        rewardNote: '+10 Villager Happiness · +2 Sunpetals · Unlocks The Great Bloom',
        happinessDelta: 10,
        sunpetalsDelta: 2,
        setsFlag: 'req_great_bloom',
      },
    ],
    missionBriefing: {
      objective: 'Overcome the Hollow Arbiter at the heart of the Great Bloom.',
      lossCondition: 'Loss if squad falls or Mother-Root Plinths shatter.',
      strategicNote: 'Bring your deepest Bond constructs, balanced Pillars, and clean positioning.',
    },
  },
};
