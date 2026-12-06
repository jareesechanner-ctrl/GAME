import {
  AbilitySpec,
  BossId,
  ClanId,
  CompanionRecord,
  ConstructGrowthStage,
  Difficulty,
  EnemyUnitClass,
  MissionConfig,
  PlayerUnitClass,
  Unit,
  VoiceVariant,
} from '../types/game';
import { BOND_PERK_TRACK } from './campaign';

let unitCounter = 1;

export function createConvoyUnit(
  x: number,
  y: number,
  name = 'Supply Convoy'
): Unit {
  return {
    id: `convoy-supply-${unitCounter++}`,
    name,
    pilotName: 'Ironbloom Caravan',
    unitClass: 'MOSSBACK',
    faction: 'PLAYER',
    isConvoy: true,
    x,
    y,
    hp: 9,
    maxHp: 9,
    armor: 1,
    moveRange: 2,
    hasMoved: false,
    hasActed: false,
    abilities: [
      {
        id: 'convoy-ram',
        name: 'Cargo Ram',
        epCost: 0,
        minRange: 1,
        maxRange: 1,
        damage: 1,
        pushDistance: 1,
        description:
          'Heavy bumper ram: deals 1 dmg and pushes an adjacent blocker 1 tile out of the convoy lane.',
      },
      {
        id: 'convoy-brace',
        name: 'Brace Convoy',
        epCost: 0,
        minRange: 0,
        maxRange: 1,
        damage: 0,
        pushDistance: 0,
        healAmount: 1,
        description:
          'Patches +1 Hull HP and raises a Shield barrier on the Convoy or an adjacent escort construct.',
      },
    ],
  };
}

export function createPlayerUnit(
  unitClass: PlayerUnitClass,
  x: number,
  y: number
): Unit {
  const id = `player-${unitClass.toLowerCase()}-${unitCounter++}`;

  if (unitClass === 'AILURUS') {
    return {
      id,
      name: 'Ailurus Strider',
      pilotName: 'Kael (Outrider)',
      unitClass: 'AILURUS',
      faction: 'PLAYER',
      x,
      y,
      hp: 8,
      maxHp: 8,
      armor: 1,
      moveRange: 4,
      hasMoved: false,
      hasActed: false,
      abilities: [
        {
          id: 'ram-strike',
          name: 'Kinetic Ram',
          epCost: 0,
          minRange: 1,
          maxRange: 1,
          damage: 2,
          pushDistance: 1,
          description: 'Strikes an adjacent foe for 2 dmg and pushes them 1 tile back.',
        },
        {
          id: 'shard-volley',
          name: 'Shard Volley',
          epCost: 1,
          minRange: 1,
          maxRange: 3,
          damage: 2,
          pushDistance: 1,
          lineOfSightRequired: false,
          description: 'Launches prism shards up to 3 tiles, dealing 2 dmg and pushing 1 tile.',
        },
        {
          id: 'ember-charge',
          name: 'Ember Charge',
          epCost: 1,
          minRange: 1,
          maxRange: 2,
          damage: 0,
          pushDistance: 0,
          placeTrap: 'EMBER_MINE',
          description:
            'Plants an Ember Mine on an open tile (rng 1-2). Detonates for 3 armor-piercing dmg + Mark.',
        },
      ],
    };
  }

  if (unitClass === 'LYNX') {
    return {
      id,
      name: 'Lynx Warden',
      pilotName: 'Sora (Blossom Keeper)',
      unitClass: 'LYNX',
      faction: 'PLAYER',
      x,
      y,
      hp: 10,
      maxHp: 10,
      armor: 1,
      moveRange: 3,
      hasMoved: false,
      hasActed: false,
      abilities: [
        {
          id: 'aegis-bash',
          name: 'Aegis Bash',
          epCost: 0,
          minRange: 1,
          maxRange: 1,
          damage: 2,
          pushDistance: 2,
          description: 'Heavy guardian strike dealing 2 dmg and knocking foes 2 tiles away.',
        },
        {
          id: 'sunpetal-mend',
          name: 'Sunpetal Mend',
          epCost: 1,
          minRange: 0,
          maxRange: 2,
          damage: 0,
          pushDistance: 0,
          healAmount: 3,
          shieldShrine: true,
          description: 'Restores 3 HP to an ally construct or grants a Shield to a Sanctuary Plinth.',
        },
        {
          id: 'vine-lure',
          name: 'Vine Lure',
          epCost: 1,
          minRange: 2,
          maxRange: 3,
          damage: 1,
          pushDistance: 0,
          pullDistance: 1,
          description:
            'Whips thorny vines (rng 2-3) for 1 dmg and pulls the foe 1 tile toward Sora.',
        },
      ],
    };
  }

  if (unitClass === 'KESTREL') {
    return {
      id,
      name: 'Kestrel Scout',
      pilotName: 'Tarin (Spotter)',
      unitClass: 'KESTREL',
      faction: 'PLAYER',
      x,
      y,
      hp: 6,
      maxHp: 6,
      armor: 0,
      moveRange: 4,
      hasMoved: false,
      hasActed: false,
      abilities: [
        {
          id: 'prism-bolt',
          name: 'Prism Bolt',
          epCost: 0,
          minRange: 2,
          maxRange: 4,
          damage: 2,
          pushDistance: 0,
          description: 'Long-range precision shot (range 2-4) for 2 dmg. Marks target (+1 next hit).',
        },
        {
          id: 'gale-pulse',
          name: 'Gale Pulse',
          epCost: 1,
          minRange: 1,
          maxRange: 3,
          damage: 1,
          pushDistance: 1,
          description: 'Fires a concussive pulse up to 3 tiles for 1 dmg and 1-tile knockback.',
        },
        {
          id: 'deploy-snare',
          name: 'Deploy Snare',
          epCost: 1,
          minRange: 1,
          maxRange: 3,
          damage: 0,
          pushDistance: 0,
          placeTrap: 'ROOT_SNARE',
          description:
            'Sets a Sunpetal Snare on an open tile (rng 1-3). Deals 1 dmg, roots foe, and cancels its attack.',
        },
      ],
    };
  }

  if (unitClass === 'MOSSBACK') {
    return {
      id,
      name: 'Mossback Sentinel',
      pilotName: 'Bram (Rootwright)',
      unitClass: 'MOSSBACK',
      faction: 'PLAYER',
      x,
      y,
      hp: 10,
      maxHp: 10,
      armor: 2,
      moveRange: 3,
      hasMoved: false,
      hasActed: false,
      abilities: [
        {
          id: 'tectonic-shove',
          name: 'Tectonic Shove',
          epCost: 0,
          minRange: 1,
          maxRange: 1,
          damage: 2,
          pushDistance: 2,
          description: 'Heavy living-stone slam dealing 2 dmg and driving foes 2 tiles back.',
        },
        {
          id: 'bramble-ward',
          name: 'Bramble Ward',
          epCost: 1,
          minRange: 0,
          maxRange: 2,
          damage: 0,
          pushDistance: 0,
          healAmount: 2,
          shieldShrine: true,
          description: 'Restores 2 HP + Shield to an ally construct, or shields a Sanctuary Plinth.',
        },
        {
          id: 'granite-hurl',
          name: 'Granite Hurl',
          epCost: 1,
          minRange: 2,
          maxRange: 3,
          damage: 2,
          pushDistance: 1,
          ignoreArmor: true,
          description: 'Hurls a boulder (rng 2-3) dealing 2 armor-piercing dmg + 1-tile knockback.',
        },
      ],
    };
  }

  if (unitClass === 'BADGER') {
    return {
      id,
      name: 'Lantern Badger',
      pilotName: 'Nyx (Spark-Tinker)',
      unitClass: 'BADGER',
      faction: 'PLAYER',
      x,
      y,
      hp: 8,
      maxHp: 8,
      armor: 0,
      moveRange: 4,
      hasMoved: false,
      hasActed: false,
      abilities: [
        {
          id: 'spark-lash',
          name: 'Spark Lash',
          epCost: 0,
          minRange: 1,
          maxRange: 2,
          damage: 2,
          pushDistance: 0,
          markTarget: true,
          description: 'Lashes with copper coils (rng 1-2) for 2 dmg and Marks target (+1 next hit).',
        },
        {
          id: 'sapper-mine',
          name: 'Sapper Charge',
          epCost: 1,
          minRange: 1,
          maxRange: 3,
          damage: 0,
          pushDistance: 0,
          placeTrap: 'EMBER_MINE',
          description:
            'Tosses a volatile Ember Mine up to 3 tiles (3 armor-piercing dmg + Mark on trigger).',
        },
        {
          id: 'conduit-siphon',
          name: 'Arc Detonation',
          epCost: 1,
          minRange: 1,
          maxRange: 2,
          damage: 3,
          pushDistance: 1,
          ignoreArmor: true,
          description: 'Superheated blast (rng 1-2) dealing 3 armor-piercing dmg + 1-tile push.',
        },
      ],
    };
  }

  // OWL
  return {
    id,
    name: 'Glint Owl',
    pilotName: 'Lyra (Gale-Cantor)',
    unitClass: 'OWL',
    faction: 'PLAYER',
    x,
    y,
    hp: 7,
    maxHp: 7,
    armor: 0,
    moveRange: 4,
    hasMoved: false,
    hasActed: false,
    abilities: [
      {
        id: 'tempest-wing',
        name: 'Tempest Wing',
        epCost: 0,
        minRange: 1,
        maxRange: 3,
        damage: 1,
        pushDistance: 2,
        description: 'Sweeps compressed wind (rng 1-3) for 1 dmg and hurls target 2 tiles back.',
      },
      {
        id: 'sunburst-chime',
        name: 'Sunburst Chime',
        epCost: 1,
        minRange: 0,
        maxRange: 3,
        damage: 0,
        pushDistance: 0,
        healAmount: 2,
        shieldShrine: true,
        description: 'Long-range harmonic mend (rng 0-3): restores 2 HP + Shield to ally or Plinth.',
      },
      {
        id: 'rift-gust',
        name: 'Rift Gust',
        epCost: 1,
        minRange: 1,
        maxRange: 3,
        damage: 2,
        pushDistance: 1,
        markTarget: true,
        description: 'Prism gale (rng 1-3) dealing 2 dmg, 1-tile push, and Marking the target.',
      },
    ],
  };
}

export const VOICE_EFFECT_LABELS: Record<VoiceVariant, string> = {
  Standard: 'Balanced resonance (baseline class range & force)',
  Kinetic: 'Primary strike gains +1 Push Distance',
  Bulwark: 'Primary strike deals +1 Damage',
  Spotter: 'Ranged abilities (Range ≥ 2) gain +1 Max Range',
};

export const ALT_ABILITY_POOL: Record<PlayerUnitClass, Record<0 | 1 | 2, AbilitySpec>> = {
  AILURUS: {
    0: {
      id: 'seismic-charge',
      name: 'Seismic Charge',
      epCost: 0,
      minRange: 1,
      maxRange: 2,
      damage: 1,
      pushDistance: 2,
      description: 'Dashes forward (rng 1-2) for 1 dmg and launches the foe 2 tiles back.',
    },
    1: {
      id: 'whirlwind-cleave',
      name: 'Whirlwind Cleave',
      epCost: 1,
      minRange: 1,
      maxRange: 1,
      damage: 2,
      pushDistance: 1,
      aoeAdjacentCaster: true,
      description: 'Sweeping spin hitting target AND all adjacent foes for 2 dmg + 1-tile knockback.',
    },
    2: {
      id: 'flare-salvo',
      name: 'Flare Salvo',
      epCost: 1,
      minRange: 1,
      maxRange: 3,
      damage: 2,
      pushDistance: 0,
      ignoreArmor: true,
      markTarget: true,
      description: 'Fires an armor-piercing flare (rng 1-3) for 2 dmg and Marks target (+1 next hit).',
    },
  },
  LYNX: {
    0: {
      id: 'guardian-lash',
      name: 'Guardian Lash',
      epCost: 0,
      minRange: 1,
      maxRange: 2,
      damage: 1,
      pushDistance: 0,
      pullDistance: 1,
      description: 'Hooks an enemy (rng 1-2) for 1 dmg and pulls them 1 tile toward Sora.',
    },
    1: {
      id: 'bastion-aegis',
      name: 'Bastion Aegis',
      epCost: 1,
      minRange: 0,
      maxRange: 1,
      damage: 0,
      pushDistance: 0,
      healAmount: 1,
      shieldShrine: true,
      aoeHealShield: true,
      description: 'Grants Shield (+1 HP to allies) to target AND all adjacent friendly constructs/plinths.',
    },
    2: {
      id: 'bramble-anchor',
      name: 'Bramble Anchor',
      epCost: 1,
      minRange: 1,
      maxRange: 2,
      damage: 0,
      pushDistance: 0,
      placeTrap: 'ROOT_SNARE',
      description: 'Plants a Sunpetal Snare on an open lane (rng 1-2) to root and cancel enemy attacks.',
    },
  },
  KESTREL: {
    0: {
      id: 'gale-dart',
      name: 'Gale Dart',
      epCost: 0,
      minRange: 2,
      maxRange: 3,
      damage: 1,
      pushDistance: 1,
      description: 'Fires a kinetic wind bolt (rng 2-3) for 1 dmg and 1-tile knockback.',
    },
    1: {
      id: 'talon-dive',
      name: 'Talon Dive',
      epCost: 1,
      minRange: 1,
      maxRange: 2,
      damage: 3,
      pushDistance: 0,
      ignoreArmor: true,
      description: 'High-velocity diving strike (rng 1-2) dealing 3 armor-piercing damage.',
    },
    2: {
      id: 'deploy-ember',
      name: 'Deploy Ember Mine',
      epCost: 1,
      minRange: 1,
      maxRange: 3,
      damage: 0,
      pushDistance: 0,
      placeTrap: 'EMBER_MINE',
      description: 'Drops an Ember Mine from afar (rng 1-3). Detonates for 3 armor-piercing dmg + Mark.',
    },
  },
  MOSSBACK: {
    0: {
      id: 'anchor-hook',
      name: 'Root Anchor Pull',
      epCost: 0,
      minRange: 1,
      maxRange: 2,
      damage: 2,
      pushDistance: 0,
      pullDistance: 1,
      description: 'Wrenches an enemy (rng 1-2) for 2 dmg and drags them 1 tile toward you.',
    },
    1: {
      id: 'seismic-tremor',
      name: 'Seismic Tremor',
      epCost: 1,
      minRange: 1,
      maxRange: 1,
      damage: 2,
      pushDistance: 1,
      aoeAdjacentCaster: true,
      description: 'Ground-shaking stomp hitting target and all adjacent foes for 2 dmg + 1 push.',
    },
    2: {
      id: 'thorn-snare',
      name: 'Thorn Snare',
      epCost: 1,
      minRange: 1,
      maxRange: 2,
      damage: 0,
      pushDistance: 0,
      placeTrap: 'ROOT_SNARE',
      description: 'Plants a living Root Snare on an open lane (rng 1-2) to root and cancel attacks.',
    },
  },
  BADGER: {
    0: {
      id: 'volt-hook',
      name: 'Volt Hook',
      epCost: 0,
      minRange: 2,
      maxRange: 3,
      damage: 1,
      pushDistance: 0,
      pullDistance: 1,
      description: 'Magnetic copper tether (rng 2-3) dealing 1 dmg and pulling foe 1 tile closer.',
    },
    1: {
      id: 'lantern-flash',
      name: 'Lantern Flash',
      epCost: 1,
      minRange: 1,
      maxRange: 3,
      damage: 2,
      pushDistance: 1,
      markTarget: true,
      description: 'Blinding spark burst (rng 1-3) for 2 dmg, 1-tile knockback, and Marks target.',
    },
    2: {
      id: 'coil-snare',
      name: 'Coil Snare',
      epCost: 1,
      minRange: 1,
      maxRange: 2,
      damage: 0,
      pushDistance: 0,
      placeTrap: 'ROOT_SNARE',
      description: 'Anchors an arc Root Snare (rng 1-2) that cancels an enemy attack on entry.',
    },
  },
  OWL: {
    0: {
      id: 'gale-talons',
      name: 'Gale Talons',
      epCost: 0,
      minRange: 1,
      maxRange: 2,
      damage: 2,
      pushDistance: 0,
      pullDistance: 1,
      description: 'Swooping talon grab (rng 1-2) dealing 2 dmg and pulling target 1 tile.',
    },
    1: {
      id: 'beacon-lance',
      name: 'Prism Lance',
      epCost: 1,
      minRange: 2,
      maxRange: 4,
      damage: 2,
      pushDistance: 0,
      ignoreArmor: true,
      markTarget: true,
      description: 'Focused skybeam (rng 2-4) dealing 2 armor-piercing dmg and Marking the foe.',
    },
    2: {
      id: 'feather-snare',
      name: 'Feather Snare',
      epCost: 1,
      minRange: 1,
      maxRange: 3,
      damage: 0,
      pushDistance: 0,
      placeTrap: 'ROOT_SNARE',
      description: 'Weaves a wind-wire Snare (rng 1-3) to halt and cancel incoming charges.',
    },
  },
};

export const GROWTH_STAGE_META: Record<
  ConstructGrowthStage,
  {
    label: string;
    hpDelta: number;
    primaryDmgDelta: number;
    nextHint: string;
    nurtureCost: number;
    battlesNeeded: number;
  }
> = {
  1: {
    label: 'Sprout',
    hpDelta: -1,
    primaryDmgDelta: 0,
    nextHint: 'Grow to Stage 2 (Awakened): +1 Max HP & unlocks full adult frame (1 Battle or 2 Sunpetals)',
    nurtureCost: 2,
    battlesNeeded: 1,
  },
  2: {
    label: 'Awakened',
    hpDelta: 0,
    primaryDmgDelta: 0,
    nextHint: 'Ascend to Stage 3 (Apex Bloom): +2 Max HP & +1 Primary Strike Damage (3 Battles or 4 Sunpetals)',
    nurtureCost: 4,
    battlesNeeded: 3,
  },
  3: {
    label: 'Apex Bloom',
    hpDelta: 2,
    primaryDmgDelta: 1,
    nextHint: 'Full Apex Bloom maturity reached.',
    nurtureCost: 0,
    battlesNeeded: 3,
  },
};

export function resolveGrowthStage(companion: CompanionRecord): ConstructGrowthStage {
  if (companion.growthStage) return companion.growthStage;
  return companion.origin === 'Starter' ? 2 : 1;
}

export interface CompanionResolvedPreview {
  maxHp: number;
  moveRange: number;
  armor: number;
  abilities: AbilitySpec[];
  defaultAbilities: AbilitySpec[];
  altAbilities: AbilitySpec[];
  unlockedPerkLabels: string[];
  voiceEffect: string;
  growthStage: ConstructGrowthStage;
  growthLabel: string;
  battlesFought: number;
}

function applyBonusesToAbility(
  ab: AbilitySpec,
  slotIdx: number,
  voice: VoiceVariant,
  damageBonus: number,
  pushBonus: number
): AbilitySpec {
  let dmg = ab.damage;
  let push = ab.pushDistance;
  let maxRange = ab.maxRange;

  if (slotIdx === 0) {
    if (dmg > 0) dmg += damageBonus;
    if (push > 0 || pushBonus > 0) push += pushBonus;
  }

  if (voice === 'Kinetic' && slotIdx === 0) {
    push = Math.max(1, push + 1);
  } else if (voice === 'Bulwark' && slotIdx === 0 && dmg > 0) {
    dmg += 1;
  } else if (voice === 'Spotter' && maxRange >= 2) {
    maxRange += 1;
  }

  return {
    ...ab,
    damage: dmg,
    pushDistance: push,
    maxRange,
  };
}

export function resolveCompanionPreview(companion: CompanionRecord): CompanionResolvedPreview {
  const base = createPlayerUnit(companion.unitClass, 0, 0);
  const growthStage = resolveGrowthStage(companion);
  const growthSpec = GROWTH_STAGE_META[growthStage];
  let hpBonus = growthSpec.hpDelta;
  let moveBonus = 0;
  let armorBonus = 0;
  let damageBonus = growthSpec.primaryDmgDelta;
  let pushBonus = 0;
  const unlockedPerkLabels: string[] = [];

  for (const perkLevel of BOND_PERK_TRACK) {
    if (companion.bondLevel < perkLevel.level) continue;
    const choice = companion.selectedPerks[perkLevel.level];
    const perk = choice === 'B' ? perkLevel.optionB : perkLevel.optionA;
    hpBonus += perk.hpBonus ?? 0;
    moveBonus += perk.moveBonus ?? 0;
    armorBonus += perk.armorBonus ?? 0;
    damageBonus += perk.damageBonus ?? 0;
    pushBonus += perk.pushBonus ?? 0;
    unlockedPerkLabels.push(`Lv ${perkLevel.level}: ${perk.label} (${perk.effectSummary})`);
  }

  const maxHp = Math.max(5, companion.baseHp + hpBonus);
  const moveRange = Math.max(2, companion.baseMove + moveBonus);
  const armor = Math.max(0, companion.baseArmor + armorBonus);

  const altPool = ALT_ABILITY_POOL[companion.unitClass];
  const defaultAbilities = base.abilities.map((ab, idx) =>
    applyBonusesToAbility(ab, idx, companion.voice, damageBonus, pushBonus)
  );
  const altAbilities = ([0, 1, 2] as const).map((idx) =>
    applyBonusesToAbility(altPool[idx], idx, companion.voice, damageBonus, pushBonus)
  );

  const abilities = ([0, 1, 2] as const).map((idx) =>
    companion.slotChoices?.[idx] === 'ALT' ? altAbilities[idx] : defaultAbilities[idx]
  );

  return {
    maxHp,
    moveRange,
    armor,
    abilities,
    defaultAbilities,
    altAbilities,
    unlockedPerkLabels,
    voiceEffect: VOICE_EFFECT_LABELS[companion.voice],
    growthStage,
    growthLabel: growthSpec.label,
    battlesFought: companion.battlesFought ?? 0,
  };
}

export function createUnitFromCompanion(
  companion: CompanionRecord,
  x: number,
  y: number
): Unit {
  const base = createPlayerUnit(companion.unitClass, x, y);
  const preview = resolveCompanionPreview(companion);

  return {
    ...base,
    companionId: companion.id,
    name: companion.name,
    pilotName: companion.pilotName,
    hp: preview.maxHp,
    maxHp: preview.maxHp,
    armor: preview.armor,
    moveRange: preview.moveRange,
    abilities: preview.abilities,
    voiceLabel: companion.voice,
  };
}

export function createEnemyUnit(
  unitClass: EnemyUnitClass,
  x: number,
  y: number,
  difficulty: Difficulty,
  options?: { isWild?: boolean; isPrize?: boolean; isBoss?: boolean; bossId?: BossId; clanId?: ClanId }
): Unit {
  const id = `enemy-${unitClass.toLowerCase()}-${unitCounter++}`;

  if (options?.isBoss && options?.bossId) {
    const vetBonus = difficulty === 'Veteran' ? 2 : 0;
    if (options.bossId === 'CINDER_ALPHA') {
      const hp = 14 + vetBonus;
      return {
        id,
        name: 'Varkos · Cinder Alpha',
        pilotName: 'Act I War-Behemoth',
        unitClass: 'HOUND',
        faction: 'ENEMY',
        x,
        y,
        hp,
        maxHp: hp,
        armor: 1,
        moveRange: 3,
        hasMoved: false,
        hasActed: false,
        isBoss: true,
        bossId: 'CINDER_ALPHA',
        bossTitle: 'Cinder Pack Alpha',
        splashPattern: 'LINE_3',
        clanId: 'CINDER_PACK',
        abilities: [
          {
            id: 'cinder-cleave',
            name: 'Cinder Cleave',
            epCost: 0,
            minRange: 1,
            maxRange: 1,
            damage: 3,
            pushDistance: 1,
            description: 'Sweeping molten cleave hitting target + flanking splash tiles for 3 dmg & push.',
          },
        ],
      };
    }
    if (options.bossId === 'PRISM_ARCHON') {
      const hp = 13 + vetBonus;
      return {
        id,
        name: 'Aurex · Prism Archon',
        pilotName: 'Act II Arch-Sentinel',
        unitClass: 'DRONE',
        faction: 'ENEMY',
        x,
        y,
        hp,
        maxHp: hp,
        armor: 1,
        moveRange: 3,
        hasMoved: false,
        hasActed: false,
        isBoss: true,
        bossId: 'PRISM_ARCHON',
        bossTitle: 'Prism Arch-Sentinel',
        splashPattern: 'CROSS_4',
        clanId: 'PRISM_AERIE',
        abilities: [
          {
            id: 'refracted-crossfire',
            name: 'Refracted Crossfire',
            epCost: 0,
            minRange: 2,
            maxRange: 4,
            damage: 2,
            pushDistance: 0,
            description: 'Focused prism salvo striking primary tile + 4 orthogonal (+) splash tiles for 2 dmg.',
          },
        ],
      };
    }
    const hp = 18 + vetBonus;
    return {
      id,
      name: 'Vesper · Hollow Arbiter',
      pilotName: 'Act III Sovereign',
      unitClass: 'TORTOISE',
      faction: 'ENEMY',
      x,
      y,
      hp,
      maxHp: hp,
      armor: 2,
      moveRange: 2,
      hasMoved: false,
      hasActed: false,
      isBoss: true,
      bossId: 'HOLLOW_ARBITER',
      bossTitle: 'Hollow Court Arbiter',
      splashPattern: 'NOVA_8',
      clanId: 'HOLLOW_COURT',
      abilities: [
        {
          id: 'null-resonance-quake',
          name: 'Null Resonance Quake',
          epCost: 0,
          minRange: 1,
          maxRange: 2,
          damage: 3,
          pushDistance: 1,
          description: 'Sovereign shockwave crushing primary tile + 4 orthogonal & diagonal splash tiles for 3 dmg + push.',
        },
      ],
    };
  }

  const hpBonus = (difficulty === 'Veteran' ? 1 : 0) + (options?.isPrize ? 2 : 0);
  const tagPrefix = options?.isPrize ? 'Prize ' : options?.isWild ? 'Wild ' : '';

  if (unitClass === 'HOUND') {
    return {
      id,
      name: `${tagPrefix}Scorched Hound`,
      pilotName: options?.isPrize
        ? 'Rival Elite Frame'
        : options?.isWild
        ? 'Untamed Frame'
        : 'Feral Frame',
      unitClass: 'HOUND',
      faction: 'ENEMY',
      x,
      y,
      hp: 4 + hpBonus,
      maxHp: 4 + hpBonus,
      armor: 0,
      moveRange: 4,
      hasMoved: false,
      hasActed: false,
      isWild: options?.isWild,
      isPrize: options?.isPrize,
      clanId: options?.clanId,
      abilities: [
        {
          id: 'claw-lunge',
          name: 'Claw Lunge',
          epCost: 0,
          minRange: 1,
          maxRange: 1,
          damage: 2,
          pushDistance: 0,
          description: 'Fast melee strike targeting adjacent constructs or shrines.',
        },
      ],
    };
  }

  if (unitClass === 'TORTOISE') {
    return {
      id,
      name: `${tagPrefix}Bastion Tortoise`,
      pilotName: options?.isPrize
        ? 'Rival Elite Frame'
        : options?.isWild
        ? 'Untamed Frame'
        : 'Heavy Siege Frame',
      unitClass: 'TORTOISE',
      faction: 'ENEMY',
      x,
      y,
      hp: 7 + hpBonus,
      maxHp: 7 + hpBonus,
      armor: 1,
      moveRange: 2,
      hasMoved: false,
      hasActed: false,
      isWild: options?.isWild,
      isPrize: options?.isPrize,
      clanId: options?.clanId,
      abilities: [
        {
          id: 'seismic-slam',
          name: 'Seismic Slam',
          epCost: 0,
          minRange: 1,
          maxRange: 1,
          damage: 3,
          pushDistance: 1,
          description: 'Crushing blow dealing 3 dmg and pushing the target 1 tile.',
        },
      ],
    };
  }

  return {
    id,
    name: `${tagPrefix}Prism Drone`,
    pilotName: options?.isPrize
      ? 'Rival Elite Frame'
      : options?.isWild
      ? 'Untamed Frame'
      : 'Artillery Frame',
    unitClass: 'DRONE',
    faction: 'ENEMY',
    x,
    y,
    hp: 3 + hpBonus,
    maxHp: 3 + hpBonus,
    armor: 0,
    moveRange: 3,
    hasMoved: false,
    hasActed: false,
    isWild: options?.isWild,
    isPrize: options?.isPrize,
    clanId: options?.clanId,
    abilities: [
      {
        id: 'arc-mortar',
        name: 'Arc Mortar',
        epCost: 0,
        minRange: 2,
        maxRange: 4,
        damage: 2,
        pushDistance: 0,
        description: 'Ranged mortar strike hitting the target tile for 2 dmg.',
      },
    ],
  };
}

export const MISSIONS: MissionConfig[] = [
  {
    id: 'sector-01',
    sectorCode: 'Sector 01',
    title: 'The Sunpetal Plinth',
    subtitle: 'Defend the sanctuary shrines from feral constructs',
    briefing:
      'Rogue constructs are converging on the twin Sanctuary Plinths. Push enemies into Monoliths, detonate Volatile Pods, or plant traps along the lanes.',
    operationType: 'DEFENSE',
    totalTurns: 4,
    startingEp: 2,
    clanId: 'CINDER_PACK',
    abilityTags: ['second_order', 'binding_constraint', 'margin_of_safety'],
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
    initialEnemies: [
      { unitClass: 'HOUND', x: 5, y: 1 },
      { unitClass: 'HOUND', x: 6, y: 4 },
      { unitClass: 'DRONE', x: 7, y: 2 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [
          { unitClass: 'TORTOISE', x: 7, y: 3 },
          { unitClass: 'HOUND', x: 6, y: 0 },
        ],
      },
      {
        turn: 3,
        spawns: [{ unitClass: 'DRONE', x: 7, y: 5 }],
      },
    ],
  },
  {
    id: 'sector-02',
    sectorCode: 'Sector 02',
    title: 'Shattered Causeway',
    subtitle: 'Use chasm drops, volatile pods, and narrow bridges',
    briefing:
      'Ancient rifts split the causeway. Knock enemies into Chasms for instant kills, yank them with Vine Lure, or trigger Volatile Pods.',
    operationType: 'DEFENSE',
    mutatorId: 'SHIFTING_RIFT_TILES',
    totalTurns: 5,
    startingEp: 2,
    clanId: 'PRISM_AERIE',
    abilityTags: ['inversion', 'second_order', 'opportunity_cost'],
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
    initialEnemies: [
      { unitClass: 'TORTOISE', x: 4, y: 1 },
      { unitClass: 'HOUND', x: 6, y: 2 },
      { unitClass: 'DRONE', x: 7, y: 4 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [
          { unitClass: 'HOUND', x: 7, y: 1 },
          { unitClass: 'HOUND', x: 6, y: 5 },
        ],
      },
      {
        turn: 4,
        spawns: [
          { unitClass: 'TORTOISE', x: 7, y: 3 },
          { unitClass: 'DRONE', x: 7, y: 0 },
        ],
      },
    ],
    objectiveShift: {
      id: 'shift-sector-02-convoy',
      triggerTurn: 3,
      kind: 'EMERGENCY_CONVOY_RESCUE',
      title: 'Objective Shift · Salvage Caravan',
      announcement:
        'A stranded Sunpetal Salvage Convoy just reached the west span! Keep at least one Plinth standing OR escort the Convoy safely to the eastern Extract Pads (Col H)!',
      speakerName: 'Sora · Lynx Warden',
      roleLabel: 'Blossom Keeper',
      portraitType: 'SORA',
      spawnConvoyAt: { x: 0, y: 3 },
      openExtractCoords: [
        { x: 7, y: 1 },
        { x: 7, y: 4 },
      ],
    },
  },
  {
    id: 'sector-03',
    sectorCode: 'Sector 03',
    title: 'Heart of the Grove',
    subtitle: 'Hold the inner sanctuary against a full siege',
    briefing:
      'Heavy Bastion Tortoises lead a coordinated assault on the central sanctuary. Control Conduits to fuel traps, Vine Lures, and Sunpetal Mending.',
    operationType: 'DEFENSE',
    mutatorId: 'OVERCHARGED_CONDUITS',
    totalTurns: 5,
    startingEp: 3,
    clanId: 'STONEHIDE_BASTION',
    abilityTags: ['pareto', 'ooda', 'causal_reasoning'],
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
    initialEnemies: [
      { unitClass: 'TORTOISE', x: 5, y: 2 },
      { unitClass: 'TORTOISE', x: 5, y: 3 },
      { unitClass: 'HOUND', x: 5, y: 1 },
      { unitClass: 'DRONE', x: 7, y: 4 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [
          { unitClass: 'HOUND', x: 6, y: 0 },
          { unitClass: 'DRONE', x: 7, y: 5 },
        ],
      },
      {
        turn: 3,
        spawns: [
          { unitClass: 'TORTOISE', x: 6, y: 2 },
          { unitClass: 'HOUND', x: 7, y: 1 },
        ],
      },
    ],
  },
  {
    id: 'sector-04',
    sectorCode: 'Strike 04',
    title: 'Ember Forge Assault',
    subtitle: 'Offensive Raid · Shatter both Enemy Relay Beacons',
    briefing:
      'Go on the offensive! Breach the Cinder Pack outpost and destroy both crimson Relay Beacons before Turn 5 ends, using Volatile Pods and traps to clear the defenders.',
    operationType: 'ASSAULT',
    mutatorId: 'ASH_WINDS',
    totalTurns: 5,
    startingEp: 3,
    clanId: 'CINDER_PACK',
    abilityTags: ['second_order', 'pareto', 'ooda'],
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
    initialEnemies: [
      { unitClass: 'HOUND', x: 4, y: 0 },
      { unitClass: 'DRONE', x: 5, y: 1 },
      { unitClass: 'TORTOISE', x: 5, y: 4 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [{ unitClass: 'HOUND', x: 6, y: 2 }],
      },
      {
        turn: 3,
        spawns: [
          { unitClass: 'DRONE', x: 6, y: 3 },
          { unitClass: 'HOUND', x: 6, y: 0 },
        ],
      },
    ],
    objectiveShift: {
      id: 'shift-sector-04-core',
      triggerTurn: 3,
      kind: 'CORE_EJECTION_EXTRACT',
      title: 'Objective Shift · Core Overcharge',
      announcement:
        'Unstable relays ejected an intact Vault Core at G3! Win by shattering all Beacons OR seizing the Core and extracting onto western Pads (A2 / A5)!',
      speakerName: 'Kael · Ailurus Strider',
      roleLabel: 'Outrider Vanguard',
      portraitType: 'KAEL',
      dropFlagAt: { x: 6, y: 2 },
      openExtractCoords: [
        { x: 0, y: 1 },
        { x: 0, y: 4 },
      ],
    },
  },
  {
    id: 'sector-05',
    sectorCode: 'Heist 05',
    title: 'Sunpetal Vault Raid',
    subtitle: 'Capture the Flag · Steal the eastern Core & extract west',
    briefing:
      'Cinder Pack raiders stockpiled stolen Sunpetal Cores inside the eastern Vault. Sprint in, seize the Core Crate at H3, and extract any carrier onto a western Extraction Pad (Col A) before Turn 5 ends!',
    operationType: 'CAPTURE_FLAG',
    mutatorId: 'SOLAR_FLARE',
    totalTurns: 5,
    startingEp: 3,
    clanId: 'CINDER_PACK',
    abilityTags: ['ooda', 'opportunity_cost', 'second_order'],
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
    initialEnemies: [
      { unitClass: 'HOUND', x: 5, y: 1 },
      { unitClass: 'TORTOISE', x: 6, y: 3 },
      { unitClass: 'DRONE', x: 7, y: 0 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [{ unitClass: 'HOUND', x: 6, y: 5 }],
      },
      {
        turn: 3,
        spawns: [{ unitClass: 'DRONE', x: 7, y: 4 }],
      },
    ],
  },
  {
    id: 'sector-06',
    sectorCode: 'Control 06',
    title: 'Tri-Sector Relay',
    subtitle: 'Zone Control A·B·C · Hold all 3 or lead at Turn 5',
    briefing:
      'Seize Control Zones A, B, and C across the basin relays. Win immediately if your squad locks down all 3 zones at turn resolution, or finish Turn 5 controlling strictly more zones than the enemy!',
    operationType: 'ZONE_CONTROL',
    mutatorId: 'BLOOM_SPORE_SURGE',
    totalTurns: 5,
    startingEp: 3,
    clanId: 'PRISM_AERIE',
    abilityTags: ['pareto', 'binding_constraint', 'ooda'],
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
    initialEnemies: [
      { unitClass: 'HOUND', x: 5, y: 1 },
      { unitClass: 'DRONE', x: 6, y: 3 },
      { unitClass: 'TORTOISE', x: 5, y: 5 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [{ unitClass: 'HOUND', x: 7, y: 2 }],
      },
      {
        turn: 3,
        spawns: [{ unitClass: 'DRONE', x: 7, y: 4 }],
      },
    ],
    objectiveShift: {
      id: 'shift-sector-06-surge',
      triggerTurn: 3,
      kind: 'ZONE_SURGE_ESCALATION',
      title: 'Objective Shift · Aerie Counter-Drop',
      announcement:
        'Prism Aerie deployed an emergency flank drop around Zone A! Hold 3/3 Zones at turn resolution or finish Turn 5 ahead—your squad surges +1 Bonus EP!',
      speakerName: 'Tarin · Kestrel Scout',
      roleLabel: 'Recon Spotter',
      portraitType: 'TARIN',
      extraSpawns: [{ unitClass: 'HOUND', x: 7, y: 0, clanId: 'PRISM_AERIE' }],
    },
  },
  {
    id: 'sector-07',
    sectorCode: 'Crucible 07',
    title: 'Abyssal Storm Ring',
    subtitle: 'Battle Royale · Survive the shrinking storm & clear all rivals',
    briefing:
      'A collapsing Abyssal Storm swallows the outer arena ring each turn, dealing 2 armor-piercing damage to constructs caught outside. Fight inward, shove rivals into active Storm tiles, and be the last squad standing!',
    operationType: 'BATTLE_ROYALE',
    mutatorId: 'ASH_WINDS',
    totalTurns: 5,
    startingEp: 3,
    clanId: 'STONEHIDE_BASTION',
    abilityTags: ['inversion', 'margin_of_safety', 'second_order'],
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
    initialEnemies: [
      { unitClass: 'HOUND', x: 5, y: 1 },
      { unitClass: 'TORTOISE', x: 5, y: 4 },
      { unitClass: 'DRONE', x: 6, y: 3 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [
          { unitClass: 'HOUND', x: 4, y: 1 },
          { unitClass: 'HOUND', x: 3, y: 4 },
        ],
      },
    ],
  },
  {
    id: 'sector-08',
    sectorCode: 'Escort 08',
    title: 'The Last Supply Convoy',
    subtitle: 'Escort Convoy · Shepherd the armored wagon to East Extract (Col H)',
    briefing:
      'Guide the armored Supply Convoy across the shattered gorge from A3 to any eastern Extraction Pad (H2 or H5) before Turn 5 ends! Clear raiders from the convoy lane and watch for Cinder ambush shifts on Turn 3.',
    operationType: 'ESCORT_CONVOY',
    terrainTemplateId: 'supply-convoy',
    mutatorId: 'ASH_WINDS',
    totalTurns: 5,
    startingEp: 3,
    clanId: 'CINDER_PACK',
    abilityTags: ['margin_of_safety', 'ooda', 'second_order'],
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
    escortConvoySpawn: { x: 0, y: 2 },
    initialEnemies: [
      { unitClass: 'HOUND', x: 4, y: 1 },
      { unitClass: 'TORTOISE', x: 5, y: 3 },
      { unitClass: 'DRONE', x: 6, y: 2 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [{ unitClass: 'HOUND', x: 6, y: 4 }],
      },
    ],
    objectiveShift: {
      id: 'shift-sector-08-roadblock',
      triggerTurn: 3,
      kind: 'CONVOY_AMBUSH_REROUTE',
      title: 'Objective Shift · Cinder Roadblock',
      announcement:
        'Cinder interceptors ambushed the east bridge! Push through OR divert north—our pioneers opened a relief Extract Pad at H1!',
      speakerName: 'Vael · Hearth Quartermaster',
      roleLabel: 'Convoy Signal',
      portraitType: 'VAEL',
      openExtractCoords: [{ x: 7, y: 0 }],
      extraSpawns: [
        { unitClass: 'HOUND', x: 6, y: 1, clanId: 'CINDER_PACK' },
        { unitClass: 'DRONE', x: 7, y: 3, clanId: 'CINDER_PACK' },
      ],
    },
  },
  {
    id: 'sector-09',
    sectorCode: 'Sector 09',
    title: 'First-Principles Chokepoint',
    subtitle: 'Ch.2 Challenge · Thicket slowdown, High Ground & Pod chain-clears',
    briefing:
      'Analyze the terrain geometry from first principles: Thickets double enemy movement cost while High Ground extends Kestrel range (+1). Bait armored Tortoises onto Volatile Pods and shatter both eastern Relay Beacons!',
    operationType: 'ASSAULT',
    terrainTemplateId: 'outpost-breach',
    mutatorId: 'ASH_WINDS',
    totalTurns: 5,
    startingEp: 3,
    clanId: 'CINDER_PACK',
    abilityTags: ['binding_constraint', 'second_order', 'inversion'],
    terrainRows: [
      '.H.T.M.E',
      '.B.TP.H.',
      '.T.C.X..',
      '.H.B.T..',
      '.T.P.M..',
      '..H.C..E',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 1, y: 1 },
      { unitClass: 'BADGER', x: 1, y: 4 },
      { unitClass: 'KESTREL', x: 1, y: 0 },
    ],
    initialEnemies: [
      { unitClass: 'TORTOISE', x: 4, y: 1 },
      { unitClass: 'HOUND', x: 4, y: 3 },
      { unitClass: 'DRONE', x: 6, y: 4 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [
          { unitClass: 'HOUND', x: 6, y: 1 },
          { unitClass: 'DRONE', x: 7, y: 2 },
        ],
      },
    ],
  },
  {
    id: 'sector-10',
    sectorCode: 'Sector 10',
    title: 'Grand Convergence Crucible',
    subtitle: 'Ch.5 Convergence · Control A·B·C across High Ground, Thickets & Shifting Threats',
    briefing:
      'Every tactical model converges here: preserve Margin of Safety over Chasm edges, use High Ground sightlines over Thicket chokepoints, and secure Zones A, B, and C when the Hollow Court launches a Turn 3 counter-drop!',
    operationType: 'ZONE_CONTROL',
    terrainTemplateId: 'tri-sector-relay',
    mutatorId: 'BLOOM_SPORE_SURGE',
    totalTurns: 5,
    startingEp: 4,
    clanId: 'HOLLOW_COURT',
    abilityTags: ['pareto', 'margin_of_safety', 'ooda', 'second_order'],
    terrainRows: [
      '.H.1.T.M',
      '.T.C.P.H',
      'B..2.X..',
      '.H.M.T..',
      '.T.3.P.B',
      '..C.H..X',
    ],
    playerSpawns: [
      { unitClass: 'AILURUS', x: 0, y: 2 },
      { unitClass: 'MOSSBACK', x: 1, y: 3 },
      { unitClass: 'OWL', x: 1, y: 0 },
    ],
    initialEnemies: [
      { unitClass: 'TORTOISE', x: 5, y: 1 },
      { unitClass: 'DRONE', x: 6, y: 3 },
      { unitClass: 'HOUND', x: 5, y: 4 },
      { unitClass: 'TORTOISE', x: 4, y: 2 },
    ],
    reinforcements: [
      {
        turn: 2,
        spawns: [
          { unitClass: 'HOUND', x: 7, y: 1 },
          { unitClass: 'DRONE', x: 7, y: 4 },
        ],
      },
    ],
    objectiveShift: {
      id: 'shift-sector-10-convergence',
      triggerTurn: 3,
      kind: 'ZONE_SURGE_ESCALATION',
      title: 'Objective Shift · Hollow Court Escalation',
      announcement:
        'Hollow Court elites flanked Zone A while resonance surges +1 Bonus EP to your squad! Hold the majority of Zones through Turn 5!',
      speakerName: 'Envoy Vael · Hollow Court',
      roleLabel: 'Court Arbiter Signal',
      portraitType: 'ENVOY',
      extraSpawns: [
        { unitClass: 'TORTOISE', x: 6, y: 0, clanId: 'HOLLOW_COURT' },
        { unitClass: 'DRONE', x: 7, y: 3, clanId: 'HOLLOW_COURT' },
      ],
    },
  },
  {
    id: 'causeway-firebreak',
    hexGrid: true,
    sectorCode: 'Skirmish',
    title: 'Causeway Firebreak',
    subtitle: 'Use stone and wildfire to defend the Sanctuary Plinth on a hex grid',
    briefing: 'Raise a barrier behind a foe and use Kinetic Ram for collision damage. Ignite thicket with the Lantern Badger, then spread the fire one tile east with Kestrel. Fire harms both sides at the end of the round.',
    operationType: 'DEFENSE',
    terrainTemplateId: 'shattered-causeway',
    totalTurns: 5,
    startingEp: 2,
    clanId: 'CINDER_PACK',
    terrainRows: [
      '...HXXHH',
      '..TTTX.H',
      '.S...T..',
      '..TT.X..',
      '....X.MH',
      '.H..XX.H',
    ],
    playerSpawns: [
      {
        unitClass: 'AILURUS', x: 2, y: 2,
        extraAbility: {
          id: 'raise-barrier', name: 'Raise Barrier', damage: 0, pushDistance: 0,
          minRange: 1, maxRange: 3, epCost: 0, environmentEffect: 'BARRIER',
          description: 'Turn an empty plain tile into a Monolith. It blocks movement and adds 2 collision damage.',
        },
      },
      {
        unitClass: 'BADGER', x: 1, y: 1,
        extraAbility: {
          id: 'ignite-thicket', name: 'Ignite', damage: 0, pushDistance: 0,
          minRange: 1, maxRange: 3, epCost: 0, environmentEffect: 'IGNITE',
          description: 'Ignite a thicket for two rounds. Any unit on fire at round end takes 2 damage.',
        },
      },
      {
        unitClass: 'KESTREL', x: 2, y: 3,
        extraAbility: {
          id: 'spread-fire-east', name: 'Gale', damage: 0, pushDistance: 0,
          minRange: 1, maxRange: 4, epCost: 0, environmentEffect: 'GALE',
          description: 'Target a fire to ignite the thicket one tile east.',
        },
      },
    ],
    initialEnemies: [
      { unitClass: 'HOUND', x: 4, y: 2 },
      { unitClass: 'TORTOISE', x: 5, y: 1 },
      { unitClass: 'DRONE', x: 6, y: 4 },
    ],
    reinforcements: [],
  },
];
