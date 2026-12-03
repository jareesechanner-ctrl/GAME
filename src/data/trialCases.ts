import { AbilityTag, TrialCaseSpec } from '../types/game';

export const ABILITY_LABELS: Record<
  AbilityTag,
  { name: string; model: string; summary: string }
> = {
  binding_constraint: {
    name: 'Find the Binding Constraint',
    model: 'Systems Thinking',
    summary: 'Identify which action, EP limit, or Fortification budget bottlenecks survival.',
  },
  opportunity_cost: {
    name: 'Compare Next-Best Alternative',
    model: 'Opportunity Cost',
    summary: 'Weigh spending a unit action or choosing one front against what you give up.',
  },
  second_order: {
    name: 'Trace Second-Order Effects',
    model: 'Second-Order Thinking',
    summary: 'Track how pushing a construct shifts its attack vector and triggers collisions.',
  },
  inversion: {
    name: 'Name How the Plan Could Fail',
    model: 'Inversion',
    summary: 'Anticipate worst-case flank approaches and single points of Plinth failure.',
  },
  causal_reasoning: {
    name: 'Judge Cause & Effect',
    model: 'Causal Reasoning',
    summary: 'Compare your forecast against the deterministic outcome on the exact seed.',
  },
  margin_of_safety: {
    name: 'Size a Margin of Safety',
    model: 'Margin of Safety / Minimax Regret',
    summary: 'Reserve Plinth Shields, EP, or Garrison so an unexpected threat does not break you.',
  },
  pareto: {
    name: 'Decide What Matters Most',
    model: 'Pareto Principle',
    summary: 'Protect the vital Plinth or eliminate the highest-leverage threat first.',
  },
  ooda: {
    name: 'Update After Feedback',
    model: 'OODA Loop',
    summary: 'Adjust tactics as multi-turn waves and enemy adaptations unfold.',
  },
};

/**
 * Held-out Trial Mode boards (never used in Campaign).
 * Pre-Test and Post-Test boards are matched in structure and differ in layout.
 */
export const TRIAL_CASES: TrialCaseSpec[] = [
  {
    id: 'trial-pre-1',
    phase: 'PRE_TEST',
    pairGroup: 'Flank & Monolith Pivot',
    title: 'Pre-Test A · Northgate Line',
    clanId: 'CINDER_PACK',
    seed: 4101,
    abilityTags: ['second_order', 'binding_constraint', 'margin_of_safety'],
    worstCaseDescription:
      'Worst-case raid places two Hounds on row 1 & 4 targeting both Plinths simultaneously.',
    mission: {
      id: 'trial-pre-1',
      sectorCode: 'Trial Pre-A',
      title: 'Northgate Line',
      subtitle: 'Held-out evaluation board (collision previews disabled)',
      briefing:
        'Standardized squad. Predict Plinth HP and remaining enemies before ending your turn.',
      totalTurns: 3,
      startingEp: 2,
      clanId: 'CINDER_PACK',
      abilityTags: ['second_order', 'binding_constraint', 'margin_of_safety'],
      terrainRows: [
        '..M..B..',
        '.S..C...',
        '....M...',
        '.B......',
        '.S..C.M.',
        '......B.',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 1 },
        { unitClass: 'LYNX', x: 2, y: 4 },
        { unitClass: 'KESTREL', x: 0, y: 3 },
      ],
      initialEnemies: [
        { unitClass: 'HOUND', x: 3, y: 1, clanId: 'CINDER_PACK' },
        { unitClass: 'HOUND', x: 5, y: 4, clanId: 'CINDER_PACK' },
        { unitClass: 'DRONE', x: 7, y: 2, clanId: 'CINDER_PACK' },
      ],
      reinforcements: [
        {
          turn: 2,
          spawns: [{ unitClass: 'HOUND', x: 7, y: 0, clanId: 'CINDER_PACK' }],
        },
      ],
    },
  },
  {
    id: 'trial-pre-2',
    phase: 'PRE_TEST',
    pairGroup: 'Chasm & Armor Break',
    title: 'Pre-Test B · Rift Span',
    clanId: 'STONEHIDE_BASTION',
    seed: 4202,
    abilityTags: ['inversion', 'pareto', 'causal_reasoning'],
    worstCaseDescription:
      'Worst-case raid sends an armored Bastion Tortoise down the central lane.',
    mission: {
      id: 'trial-pre-2',
      sectorCode: 'Trial Pre-B',
      title: 'Rift Span',
      subtitle: 'Held-out evaluation board (collision previews disabled)',
      briefing:
        'Standardized squad. Counter armored siege constructs using Chasms and Prism Bolt.',
      totalTurns: 3,
      startingEp: 2,
      clanId: 'STONEHIDE_BASTION',
      abilityTags: ['inversion', 'pareto', 'causal_reasoning'],
      terrainRows: [
        '..XX....',
        '.S..C...',
        '....X.M.',
        '.B..X...',
        '.S.C....',
        '..XX..B.',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 2 },
        { unitClass: 'LYNX', x: 2, y: 4 },
        { unitClass: 'KESTREL', x: 0, y: 3 },
      ],
      initialEnemies: [
        { unitClass: 'TORTOISE', x: 5, y: 2, clanId: 'STONEHIDE_BASTION' },
        { unitClass: 'DRONE', x: 7, y: 1, clanId: 'STONEHIDE_BASTION' },
      ],
      reinforcements: [
        {
          turn: 2,
          spawns: [{ unitClass: 'HOUND', x: 6, y: 4, clanId: 'STONEHIDE_BASTION' }],
        },
      ],
    },
  },
  {
    id: 'trial-post-1',
    phase: 'POST_TEST',
    pairGroup: 'Flank & Monolith Pivot',
    title: 'Post-Test A · Southgate Line',
    clanId: 'CINDER_PACK',
    seed: 8101,
    abilityTags: ['second_order', 'binding_constraint', 'margin_of_safety'],
    worstCaseDescription:
      'Worst-case raid mirrors flank rush pressure with shifted Monolith anchors.',
    mission: {
      id: 'trial-post-1',
      sectorCode: 'Trial Post-A',
      title: 'Southgate Line',
      subtitle: 'Matched post-test evaluation board (inverted layout)',
      briefing:
        'Standardized squad. Apply second-order knockback & EP sizing on an unseen layout.',
      totalTurns: 3,
      startingEp: 2,
      clanId: 'CINDER_PACK',
      abilityTags: ['second_order', 'binding_constraint', 'margin_of_safety'],
      terrainRows: [
        '......B.',
        '.S..C.M.',
        '.B......',
        '....M...',
        '.S..C...',
        '..M..B..',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 4 },
        { unitClass: 'LYNX', x: 2, y: 1 },
        { unitClass: 'KESTREL', x: 0, y: 2 },
      ],
      initialEnemies: [
        { unitClass: 'HOUND', x: 3, y: 4, clanId: 'CINDER_PACK' },
        { unitClass: 'HOUND', x: 5, y: 1, clanId: 'CINDER_PACK' },
        { unitClass: 'DRONE', x: 7, y: 3, clanId: 'CINDER_PACK' },
      ],
      reinforcements: [
        {
          turn: 2,
          spawns: [{ unitClass: 'HOUND', x: 7, y: 5, clanId: 'CINDER_PACK' }],
        },
      ],
    },
  },
  {
    id: 'trial-post-2',
    phase: 'POST_TEST',
    pairGroup: 'Chasm & Armor Break',
    title: 'Post-Test B · Twin Chasm Causeway',
    clanId: 'STONEHIDE_BASTION',
    seed: 8202,
    abilityTags: ['inversion', 'pareto', 'causal_reasoning', 'ooda'],
    worstCaseDescription:
      'Worst-case raid pairs siege armor with ranged mortar support across twin rifts.',
    mission: {
      id: 'trial-post-2',
      sectorCode: 'Trial Post-B',
      title: 'Twin Chasm Causeway',
      subtitle: 'Matched post-test evaluation board (shifted rift layout)',
      briefing:
        'Standardized squad. Predict outcomes accurately without collision preview aids.',
      totalTurns: 3,
      startingEp: 2,
      clanId: 'STONEHIDE_BASTION',
      abilityTags: ['inversion', 'pareto', 'causal_reasoning', 'ooda'],
      terrainRows: [
        '..XX..B.',
        '.S.C....',
        '.B..X...',
        '....X.M.',
        '.S..C...',
        '..XX....',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 3 },
        { unitClass: 'LYNX', x: 2, y: 1 },
        { unitClass: 'KESTREL', x: 0, y: 2 },
      ],
      initialEnemies: [
        { unitClass: 'TORTOISE', x: 5, y: 3, clanId: 'STONEHIDE_BASTION' },
        { unitClass: 'DRONE', x: 7, y: 4, clanId: 'STONEHIDE_BASTION' },
      ],
      reinforcements: [
        {
          turn: 2,
          spawns: [{ unitClass: 'HOUND', x: 6, y: 1, clanId: 'STONEHIDE_BASTION' }],
        },
      ],
    },
  },
];
