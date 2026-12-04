import {
  CarryoverStores,
  ChapterEndReignsSpec,
  ChapterSpec,
  DiagnosisQuestSpec,
  LedgerTabSpec,
  ModelUsageTier,
  ProblemCause,
  ProblemMode,
  QuestCauseVariant,
  TrackedModelId,
} from '../types/game';

export const INITIAL_CARRYOVER_STORES: CarryoverStores = {
  reserve: 4,
  contacts: [],
  intel: 1,
  standing: 0,
};

export const INITIAL_MODEL_MASTERY: Record<TrackedModelId, ModelUsageTier> = {
  SYSTEMS_THINKING: 'UNSEEN',
  FIRST_PRINCIPLES: 'UNSEEN',
  ROOT_CAUSE_AUDIT: 'UNSEEN',
  MODE_CLASSIFICATION: 'UNSEEN',
  EVIDENCE_FIRST: 'UNSEEN',
  SECOND_ORDER_RISK: 'UNSEEN',
  MARGIN_OF_SAFETY: 'UNSEEN',
};

export const MODEL_META: Record<
  TrackedModelId,
  { name: string; plainGoal: string }
> = {
  SYSTEMS_THINKING: {
    name: 'Systems Thinking (Stock vs. Flow)',
    plainGoal: 'Trace inflows, storage rot, and line losses before pouring more water into a cracked bucket.',
  },
  FIRST_PRINCIPLES: {
    name: 'First Principles (Physical Root)',
    plainGoal: 'Strip away custom and habit down to physical load, heat, and geometry.',
  },
  ROOT_CAUSE_AUDIT: {
    name: 'Root-Cause Separation',
    plainGoal: 'Match the fix to what actually broke, not the loudest rumor.',
  },
  MODE_CLASSIFICATION: {
    name: 'Leak vs. Gap vs. Shock',
    plainGoal: 'Separate a sudden leak, an unmet target, and an external shock before spending.',
  },
  EVIDENCE_FIRST: {
    name: 'Ledgers Before Spending',
    plainGoal: 'Check stock, shift uptime, and dispatch sheets before committing crews.',
  },
  SECOND_ORDER_RISK: {
    name: 'Downstream Fallout',
    plainGoal: 'Trace how a shortcut in one ward triggers shortages two chapters later.',
  },
  MARGIN_OF_SAFETY: {
    name: 'Buffer Preservation',
    plainGoal: 'Hold spare stock and patrol capacity when supply lines tighten.',
  },
};

export const PROBLEM_MODE_META: Record<
  ProblemMode,
  { label: string; shortDesc: string }
> = {
  PROTECT: {
    label: 'Protect Mode (Leak)',
    shortDesc: 'Results dropped below established baseline—stop the drain first.',
  },
  TARGET: {
    label: 'Target Mode (Goal Gap)',
    shortDesc: 'Baseline holds steady, but output sits short of a new higher goal.',
  },
  SHOCK: {
    label: 'Shock Mode (Disruption)',
    shortDesc: 'A sudden external blow knocked baseline out; requires a rebuild plan.',
  },
};

export const CAUSE_LABELS: Record<ProblemCause, string> = {
  theft: 'Internal Theft / Skimming',
  sabotage: 'Rival Sabotage / Tampering',
  equipment: 'Equipment / Conduit Fault',
  staffing: 'Staffing / Fatigue Gap',
  demand: 'Demand / Reorder Drop',
  supplier: 'Supplier Short-Shipment',
};

export const CHAPTERS: ChapterSpec[] = [
  {
    chapter: 1,
    title: 'Chapter 1 · The Sunpetal Press',
    subtitle: 'Willow’s End & Sunpetal Gate · Systems Thinking',
    recommendedSeason: 1,
    openingBrief:
      'Sunpetal Keep’s sap presses and granaries are leaking steady output as Cinder Pack raids begin. Audit inflows vs. storage losses first before spending scarce amber funds.',
    primaryModelId: 'SYSTEMS_THINKING',
    primaryModelLabel: 'Systems Thinking · Stock, Flow & Hidden Leaks',
    primaryModelQuestion:
      'Are we short on supply because harvest fell—or because storage rot and line loss drain what we already make?',
    reinforcedModelIds: [],
    signatureBattleLabel: 'Sector 01 · The Sunpetal Plinth',
    constructUnlockLabel: 'Bramble Mossback (Chelonian Bulwark)',
  },
  {
    chapter: 2,
    title: 'Chapter 2 · Ashroot Supply Lines',
    subtitle: 'Border Quarries · First Principles + Systems Flow',
    recommendedSeason: 3,
    openingBrief:
      'Outer quarries and subterranean Lantern tunnels feed your main vault. Strip problems down to physical mechanics—seal pressure, alloy mass, and relay geometry—while watching whole-system flows.',
    primaryModelId: 'FIRST_PRINCIPLES',
    primaryModelLabel: 'First Principles · Strip Habits to Physical Cause',
    primaryModelQuestion:
      'When two guilds blame tradition or storms, what physical bottleneck or mass imbalance actually constrains output?',
    reinforcedModelIds: ['SYSTEMS_THINKING'],
    signatureBattleLabel: 'Sector 09 · First-Principles Chokepoint',
    constructUnlockLabel: 'Ironforge Badger (Armored Quarry Sapper)',
  },
  {
    chapter: 3,
    title: 'Chapter 3 · Bridges of Glass',
    subtitle: 'Shattered Causeway · Second-Order Effects & Inversion',
    recommendedSeason: 5,
    openingBrief:
      'From Chapter 3 onward, advisors no longer label Protect, Target, or Shock for you. Classify the mode yourself, avoid single-point failures, and test Ch.1–2 habits under crossfire.',
    primaryModelId: 'SECOND_ORDER_RISK',
    primaryModelLabel: 'Second-Order Risk & Inversion (Reinforces Ch.1–2)',
    primaryModelQuestion:
      'What could go wrong two turns after this decision, and how do we invert the rival’s advantage on narrow bridges?',
    reinforcedModelIds: ['SYSTEMS_THINKING', 'FIRST_PRINCIPLES'],
    signatureBattleLabel: 'Sector 02 · Shattered Causeway',
    constructUnlockLabel: 'Prism-Bane Owl (Kinetic Gale Mystic)',
  },
  {
    chapter: 4,
    title: 'Chapter 4 · The Bastion Ledger',
    subtitle: 'Heart of the Grove · Opportunity Cost & Buffers',
    recommendedSeason: 8,
    openingBrief:
      'Old deals and rushed shortcuts echo inside the Inner Vault. Guard your Margin of Safety and weigh Opportunity Cost across every garrison, press crew, and Amber reserve.',
    primaryModelId: 'MARGIN_OF_SAFETY',
    primaryModelLabel: 'Opportunity Cost & Margin of Safety (Reinforces Ch.1–3)',
    primaryModelQuestion:
      'If we commit our last buffer to one front or shortcut today, what breaks if the enemy hits an unexpected flank?',
    reinforcedModelIds: ['SYSTEMS_THINKING', 'FIRST_PRINCIPLES', 'SECOND_ORDER_RISK'],
    signatureBattleLabel: 'Sector 03 · Heart of the Grove',
    constructUnlockLabel: 'Great-Root Mossback (Elder Sanctuary Shield)',
  },
  {
    chapter: 5,
    title: 'Chapter 5 · The Hollow Audit',
    subtitle: 'Grand Convergence · All Models Under Pressure',
    recommendedSeason: 10,
    openingBrief:
      'Before the Twelfth Season closes, combine Systems Thinking, First Principles, Second-Order Risk, and Margin of Safety simultaneously to reconcile the Great Bloom.',
    primaryModelId: 'MODE_CLASSIFICATION',
    primaryModelLabel: 'Grand Convergence · All Mental Models Combined',
    primaryModelQuestion:
      'With every guild ledger tangled and the Hollow Court pressing all zones, can you diagnose from numbers under peak pressure?',
    reinforcedModelIds: [
      'SYSTEMS_THINKING',
      'FIRST_PRINCIPLES',
      'SECOND_ORDER_RISK',
      'MARGIN_OF_SAFETY',
      'ROOT_CAUSE_AUDIT',
      'EVIDENCE_FIRST',
    ],
    signatureBattleLabel: 'Sector 10 · Grand Convergence Crucible',
    constructUnlockLabel: 'Apex Convergence Hearth (All Clans Synchronized)',
  },
];

// Helper to build 4 authentic ledger tabs where ONLY the chosen true cause creates clear anomalies
function buildStandardLedgers(
  trueCause: ProblemCause,
  contextTag: string
): LedgerTabSpec[] {
  const stockAnom = trueCause === 'theft' || trueCause === 'supplier';
  const uptimeAnom = trueCause === 'equipment' || trueCause === 'sabotage';
  const ordersAnom = trueCause === 'demand';
  const crewAnom = trueCause === 'staffing';

  const stockRows: LedgerTabSpec['rows'] =
    trueCause === 'theft'
      ? [
          { label: `${contextTag} Issued Stock`, metricA: '92 flasks', metricB: 'Night + Day', flag: 'NORMAL' },
          { label: 'Verified Guild Sales / Use', metricA: '71 flasks', metricB: 'Signed receipts', flag: 'NORMAL' },
          { label: 'Unreconciled Night Draw', metricA: '21 flasks', metricB: 'Stock out > sales', flag: 'ANOMALY' },
        ]
      : trueCause === 'supplier'
      ? [
          { label: `${contextTag} Manifest Ordered`, metricA: '80 crates', metricB: 'Paid in full', flag: 'NORMAL' },
          { label: 'Gatehouse Weigh-In', metricA: '62 crates', metricB: 'Shorted 22% inbound', flag: 'ANOMALY' },
          { label: 'Internal Vault Dispatches', metricA: '62 crates', metricB: '100% matched', flag: 'NORMAL' },
        ]
      : [
          { label: `${contextTag} Issued Stock`, metricA: '80 units', metricB: 'Day + Night', flag: 'NORMAL' },
          { label: 'Verified Sales / Use', metricA: '80 units', metricB: 'Balanced', flag: 'NORMAL' },
          { label: 'Inbound Weigh-In', metricA: '80 crates', metricB: 'Full manifest', flag: 'NORMAL' },
        ];

  const uptimeRows: LedgerTabSpec['rows'] =
    trueCause === 'equipment'
      ? [
          { label: 'Shift A · Conduit Press', metricA: '97% uptime', metricB: '0 trips', flag: 'NORMAL' },
          { label: 'Shift B · Conduit Press', metricA: '61% uptime', metricB: 'Seal pressure drop', flag: 'ANOMALY' },
          { label: 'Shift C · Conduit Press', metricA: '96% uptime', metricB: 'Coolant steady', flag: 'NORMAL' },
        ]
      : trueCause === 'sabotage'
      ? [
          { label: 'Shift A · Outer Gate Seal', metricA: '98% uptime', metricB: 'Intact', flag: 'NORMAL' },
          { label: 'Shift B · Valve Lock #3', metricA: '58% uptime', metricB: 'Pin filed & jammed', flag: 'ANOMALY' },
          { label: 'Pass Log #44 (Off-Hours)', metricA: 'Forged stamp', metricB: 'Foreign ash found', flag: 'ANOMALY' },
        ]
      : [
          { label: 'Shift A · Main Line', metricA: '96% uptime', metricB: 'Nominal', flag: 'NORMAL' },
          { label: 'Shift B · Main Line', metricA: '95% uptime', metricB: 'Nominal', flag: 'NORMAL' },
          { label: 'Shift C · Main Line', metricA: '96% uptime', metricB: 'Nominal', flag: 'NORMAL' },
        ];

  const orderRows: LedgerTabSpec['rows'] =
    trueCause === 'demand'
      ? [
          { label: 'Rootwright Guild Orders', metricA: '38 units/wk', metricB: 'Steady', flag: 'NORMAL' },
          { label: 'Causeway Caravans', metricA: '0 orders (16d)', metricB: 'Reorder gap', flag: 'ANOMALY' },
          { label: 'Output Price Spread', metricA: 'Unchanged', metricB: 'Buyers shifted lane', flag: 'NORMAL' },
        ]
      : [
          { label: 'Rootwright Guild Orders', metricA: '40 units/wk', metricB: 'On schedule', flag: 'NORMAL' },
          { label: 'Causeway Caravans', metricA: '26 units/wk', metricB: 'Backlogged', flag: 'NORMAL' },
          { label: 'Emergency Keep Reorders', metricA: '14 units/wk', metricB: 'Waiting stock', flag: 'NORMAL' },
        ];

  const crewRows: LedgerTabSpec['rows'] =
    trueCause === 'staffing'
      ? [
          { label: 'Day Shift Roster', metricA: '8 / 8 hands', metricB: '40h avg', flag: 'NORMAL' },
          { label: 'Night Shift Roster', metricA: '3 / 7 hands', metricB: '4 vacancies', flag: 'ANOMALY' },
          { label: 'Overtime Error Rate', metricA: '18% miscuts', metricB: 'Exhausted crew', flag: 'ANOMALY' },
        ]
      : [
          { label: 'Day Shift Roster', metricA: '8 / 8 hands', metricB: 'Rested', flag: 'NORMAL' },
          { label: 'Night Shift Roster', metricA: '7 / 7 hands', metricB: 'Full muster', flag: 'NORMAL' },
          { label: 'Training Compliance', metricA: '98% signed', metricB: 'Normal error rate', flag: 'NORMAL' },
        ];

  return [
    {
      id: 'tab-stock',
      category: 'STOCK',
      title: 'Vault & Stock Ledger',
      summaryNote: stockAnom
        ? 'Stock movement figures diverge from receipts or gate weigh-ins.'
        : 'Inbound manifests and outbound receipts balance cleanly.',
      columns: ['Line Item', 'Measured', 'Audit Note'],
      rows: stockRows,
    },
    {
      id: 'tab-uptime',
      category: 'UPTIME',
      title: 'Shift & Machine Uptime',
      summaryNote: uptimeAnom
        ? 'Mechanical uptime dropped sharply during one specific shift window.'
        : 'All three shifts report steady pressure and uninterrupted cycles.',
      columns: ['Shift / Unit', 'Uptime', 'Condition'],
      rows: uptimeRows,
    },
    {
      id: 'tab-orders',
      category: 'ORDERS',
      title: 'Guild Dispatch & Reorders',
      summaryNote: ordersAnom
        ? 'A major regular buyer stopped placing repeat orders this fortnight.'
        : 'All standing guild contracts remain active and requesting stock.',
      columns: ['Buyer House', 'Volume', 'Status'],
      rows: orderRows,
    },
    {
      id: 'tab-crew',
      category: 'CREW',
      title: 'Crew & Watch Muster',
      summaryNote: crewAnom
        ? 'Severe understaffing on one watch is driving overtime mistakes.'
        : 'All watch rosters are fully staffed with normal rest cycles.',
      columns: ['Watch', 'Headcount', 'State'],
      rows: crewRows,
    },
  ];
}

export const QUEST_DECK: DiagnosisQuestSpec[] = [
  // ================= CHAPTER 1 =================
  {
    id: 'q-c1-main',
    chapter: 1,
    kind: 'MAIN',
    title: 'Output Down 20% at Sunpetal Press',
    symptom: 'Weekly Sunpetal flask output fell 20% below steady baseline.',
    plainBrief:
      '“The foreman says the numbers are lying, Warden. Our press house ran full bells all week, yet twenty percent fewer sealed flasks reached the shelf. Find where the output went before you throw coin at the wrong bench.”',
    doneWhen: 'Done when you inspect the ledgers and commit a fix (wrong fixes drain next chapter).',
    advisorKey: 'BRAM',
    advisorName: 'Elder Bram',
    advisorRole: 'Guildmaster · Rootwright Guild',
    clanId: 'ROOTWRIGHT_GUILD',
    mode: 'PROTECT',
    modeHintGiven: true,
    testedModel: 'SYSTEMS_THINKING',
    reinforcedModels: ['EVIDENCE_FIRST'],
    baseInspections: 2,
    storesPaid: ['reserve', 'standing'],
    variants: [
      {
        cause: 'theft',
        ledgers: buildStandardLedgers('theft', 'Press Batch'),
        correctOutcome:
          'You catch two unlogged night-cart runs slipping out the postern gate. Reclaiming the lockbox closes the 20% leak immediately.',
        wrongOutcome:
          'You overhauled the wrong system while night-shift crates kept vanishing out the gate. The leak follows you into Chapter 2.',
      },
      {
        cause: 'equipment',
        ledgers: buildStandardLedgers('equipment', 'Press Batch'),
        correctOutcome:
          'Swapping the cracked bronze gasket on Shift B’s press restores full 97% uptime within a single watch.',
        wrongOutcome:
          'While you interrogated loyal hands, Shift B’s gasket blew completely—forcing costly emergency repairs next chapter.',
      },
      {
        cause: 'supplier',
        ledgers: buildStandardLedgers('supplier', 'Raw Resin'),
        correctOutcome:
          'Auditing the gate scale catches shorted resin crates at delivery. Your clerks force the contractor to make good on the missing 22%.',
        wrongOutcome:
          'Press crews took the blame while shorted resin barrels kept arriving underweight—straining Chapter 2 reserves.',
      },
    ],
    fixes: [
      {
        id: 'fix-c1-theft',
        cause: 'theft',
        label: 'Lock Night Vault & Reconcile Dock Receipts',
        description: 'Counters internal theft / unlogged stock draws.',
      },
      {
        id: 'fix-c1-equipment',
        cause: 'equipment',
        label: 'Replace Shift B Conduit Gasket',
        description: 'Counters mechanical wear / single-shift uptime drops.',
      },
      {
        id: 'fix-c1-supplier',
        cause: 'supplier',
        label: 'Enforce Weigh-In Audits on Inbound Resin',
        description: 'Counters supplier short-shipments at the gate.',
      },
      {
        id: 'fix-c1-staffing',
        cause: 'staffing',
        label: 'Hire Relief Hands for Night Watch',
        description: 'Counters understaffing & overtime miscuts.',
      },
    ],
    rewards: {
      reserveDelta: 2,
      sunpetalsDelta: 2,
      standingDelta: 1,
    },
  },
  {
    id: 'q-c1-side-nyx',
    chapter: 1,
    kind: 'SIDE',
    title: 'Lantern Relay Calibration',
    symptom: 'Subterranean conduit yield sits 15% shy of the new Act I quota.',
    plainBrief:
      '“Nothing broke down in the tunnels, Warden—our old lamps run fine. We just need higher output to light the eastern stairs too. Tell me where the slack sits and I’ll owe your keep a favor.”',
    doneWhen: 'Done when you inspect and commit an expansion fix to earn Nyx as a contact.',
    advisorKey: 'NYX',
    advisorName: 'Nyx',
    advisorRole: 'Master Tinker · Sunken Lanterns',
    clanId: 'SUNKEN_LANTERNS',
    mode: 'TARGET',
    modeHintGiven: true,
    testedModel: 'MODE_CLASSIFICATION',
    baseInspections: 2,
    storesPaid: ['influence', 'intel'],
    variants: [
      {
        cause: 'staffing',
        ledgers: buildStandardLedgers('staffing', 'Relay Crew'),
        correctOutcome:
          'Training two Lantern apprentices fills the dark-watch gap without straining hardware. Nyx puts her personal cipher bell on your desk.',
        wrongOutcome:
          'Overloaded apprentices still fumbled the night switches, though Nyx appreciates your willingness to inspect the lower shafts.',
      },
      {
        cause: 'equipment',
        ledgers: buildStandardLedgers('equipment', 'Relay Coil'),
        correctOutcome:
          'Balancing the Shift B induction coil pushes output straight past target. Nyx shares her subterranean watch logs.',
        wrongOutcome:
          'Hiring extra hands crowded a narrow tunnel while the faulty Shift B coil stayed hot.',
      },
    ],
    fixes: [
      {
        id: 'fix-c1s-staff',
        cause: 'staffing',
        label: 'Fill Night-Watch Apprentice Roster',
        description: 'Adds rested hands to close the output target gap.',
      },
      {
        id: 'fix-c1s-equip',
        cause: 'equipment',
        label: 'Rewind Shift B Induction Coil',
        description: 'Fixes single-shift mechanical lag.',
      },
      {
        id: 'fix-c1s-demand',
        cause: 'demand',
        label: 'Send Price Rebates to Causeway Buyers',
        description: 'Restores lost customer reorder momentum.',
      },
    ],
    rewards: {
      unlockContact: 'Nyx (Sunken Lanterns)',
      intelDelta: 1,
      shardsDelta: 1,
    },
  },
  {
    id: 'q-c1-side-tarin',
    chapter: 1,
    kind: 'SIDE',
    title: 'Missing Scout Flares',
    symptom: 'Watchtower flare locker runs dry twice as fast as patrol logs show.',
    plainBrief:
      '“Every dawn I count fewer ash-flares than our scouts actually fired on patrol. Either someone’s trading them over the wall or our vendor packed half-empty boxes.”',
    doneWhen: 'Done when you locate the supply discrepancy and apply the matching fix.',
    advisorKey: 'TARIN',
    advisorName: 'Tarin',
    advisorRole: 'Kestrel Scout · Spotter',
    clanId: 'SUNPETAL_KIN',
    mode: 'PROTECT',
    modeHintGiven: true,
    testedModel: 'ROOT_CAUSE_AUDIT',
    baseInspections: 2,
    storesPaid: ['intel', 'reserve'],
    variants: [
      {
        cause: 'supplier',
        ledgers: buildStandardLedgers('supplier', 'Flare Crates'),
        correctOutcome:
          'Gate scales catch hollow false-bottom crates from the charcoal factor. Tarin banks the recovered Recon notes.',
        wrongOutcome:
          'Locking the watchtower door didn’t stop light crates from coming through the main gate.',
      },
      {
        cause: 'theft',
        ledgers: buildStandardLedgers('theft', 'Flare Locker'),
        correctOutcome:
          'Dual-key locker tallies stop unlogged night draws cold. Tarin hands over two salvaged cipher plates.',
        wrongOutcome:
          'Blaming the charcoal merchant wasted coin while someone inside the watch kept pocketing flares.',
      },
    ],
    fixes: [
      {
        id: 'fix-c1t-sup',
        cause: 'supplier',
        label: 'Weigh Inbound Charcoal & Flare Crates',
        description: 'Catches short-weight vendor deliveries.',
      },
      {
        id: 'fix-c1t-theft',
        cause: 'theft',
        label: 'Require Dual-Key Sign-Out at Night',
        description: 'Stops unlogged internal stock draws.',
      },
      {
        id: 'fix-c1t-sab',
        cause: 'sabotage',
        label: 'Sweep Parapets for Rival Lock-Picks',
        description: 'Counters external tampering on valve locks.',
      },
    ],
    rewards: {
      intelDelta: 1,
      reserveDelta: 1,
      shardsDelta: 1,
    },
  },

  // ================= CHAPTER 2 =================
  {
    id: 'q-c2-main',
    chapter: 2,
    kind: 'MAIN',
    title: 'Ashroot Quarry Convoy Slump',
    symptom: 'Quarry shipments fell 25% right after last week’s Ash Squall.',
    plainBrief:
      '“The squall rattled everyone, Warden, yet our stone wagons aren’t broken—we need a real recovery plan. Check whether the drop comes from scared buyers, bruised crews, or enemy hands on our valves.”',
    doneWhen: 'Done when you complete the audit and commit a recovery fix.',
    advisorKey: 'SORA',
    advisorName: 'Sora',
    advisorRole: 'Blossom Keeper · Sunpetal Kin',
    clanId: 'SUNPETAL_KIN',
    mode: 'SHOCK',
    modeHintGiven: true,
    testedModel: 'FIRST_PRINCIPLES',
    reinforcedModels: ['SYSTEMS_THINKING', 'SECOND_ORDER_RISK'],
    baseInspections: 2,
    storesPaid: ['reserve', 'standing'],
    variants: [
      {
        cause: 'demand',
        ledgers: buildStandardLedgers('demand', 'Quarry Stone'),
        correctOutcome:
          'Causeway buyers stopped reordering because storm debris scared their haulers. Guaranteed escort lanes bring every standing contract back.',
        wrongOutcome:
          'You reworked quarry shifts while regular buyers quietly signed elsewhere—cutting Chapter 3 yields.',
      },
      {
        cause: 'sabotage',
        ledgers: buildStandardLedgers('sabotage', 'Quarry Lock'),
        correctOutcome:
          'Sweep teams uncover filed lock-pins and foreign Cinder ash on Valve #3. Rotating watch stamps ends the covert slowdown.',
        wrongOutcome:
          'Offering buyer rebates didn’t unjam sabotaged winch locks along the ridge.',
      },
      {
        cause: 'staffing',
        ledgers: buildStandardLedgers('staffing', 'Haul Roster'),
        correctOutcome:
          'Bringing in fresh relief drivers ends 19-hour storm-cleanup fatigue and cuts breakage back to zero.',
        wrongOutcome:
          'Replacing healthy valves couldn’t cure exhausted drivers doubling shifts in the dark.',
      },
    ],
    fixes: [
      {
        id: 'fix-c2-demand',
        cause: 'demand',
        label: 'Guarantee Escort Lanes to Restart Buyer Reorders',
        description: 'Rebuilds external demand after storm shock.',
      },
      {
        id: 'fix-c2-sabotage',
        cause: 'sabotage',
        label: 'Purge Forged Stamps & Guard Valve #3',
        description: 'Eliminates enemy tampering on mechanical locks.',
      },
      {
        id: 'fix-c2-staffing',
        cause: 'staffing',
        label: 'Rotate Relief Drivers Off Double Shifts',
        description: 'Restores exhausted crew rosters.',
      },
      {
        id: 'fix-c2-equipment',
        cause: 'equipment',
        label: 'Strip & Rebuild Quarry Press Seals',
        description: 'Repairs worn machinery on a single shift.',
      },
    ],
    rewards: {
      reserveDelta: 2,
      sunpetalsDelta: 2,
      standingDelta: 1,
    },
  },
  {
    id: 'q-c2-side-veyra',
    chapter: 2,
    kind: 'SIDE',
    title: 'Veyra’s Border Toll Deal',
    symptom: 'Cinder defectors offer cheap ember-alloy—if you skip gate inspections.',
    plainBrief:
      '“Listen, Warden: my old outrider cousins can run cheap ember-steel through Ashroot tonight. Sign a blind pass and your reserve chests swell—or run full checks and pay market price for clean intel.”',
    doneWhen: 'Done when you inspect the manifests and choose how to handle the border run.',
    advisorKey: 'VEYRA',
    advisorName: 'Veyra',
    advisorRole: 'Ex-Outrider · Cinder Pack Defector',
    clanId: 'CINDER_PACK',
    mode: 'TARGET',
    modeHintGiven: true,
    testedModel: 'SECOND_ORDER_RISK',
    baseInspections: 2,
    storesPaid: ['reserve', 'influence', 'standing'],
    variants: [
      {
        cause: 'supplier',
        ledgers: buildStandardLedgers('supplier', 'Ember Steel'),
        correctOutcome:
          'You enforce strict manifest checks—catching 20% slag filler and earning Veyra’s grudging respect as an honest commander.',
        wrongOutcome:
          'Signing blind filled today’s bin fast, though uninspected slag alloy enters the Basin supply chain (expect echoes in Chapter 4!).',
      },
    ],
    fixes: [
      {
        id: 'fix-c2v-honest',
        cause: 'supplier',
        label: 'Enforce Full Manifest Audits (Honest Terms)',
        description: 'Reject shorted alloy; gain Veyra as a trusted contact & Standing.',
      },
      {
        id: 'fix-c2v-shortcut',
        cause: 'theft',
        label: 'Wave the Carts Through Without Inspection',
        description: 'Quick +3 Sunpetals & Reserve now, but triggers delayed Chapter 4 fallout.',
      },
    ],
    rewards: {
      unlockContact: 'Veyra (Pack Defector)',
      reserveDelta: 1,
      standingDelta: 1,
      sunpetalsDelta: 1,
      setDelayedFlag: 'ch2_veyra_audited',
    },
  },
  {
    id: 'q-c2-side-bram',
    chapter: 2,
    kind: 'SIDE',
    title: 'Rootwright Kiln Cracks',
    symptom: 'Deepforge firing output missed its seasonal armor target by 18%.',
    plainBrief:
      '“One kiln watch keeps falling behind while the other two sing like bells. Before I spend guild timber rebuilding every chimney, look at the shift logs and tell me which fix actually lands.”',
    doneWhen: 'Done when you verify the kiln logs and apply the targeted fix.',
    advisorKey: 'BRAM',
    advisorName: 'Elder Bram',
    advisorRole: 'Guildmaster · Rootwright Guild',
    clanId: 'ROOTWRIGHT_GUILD',
    mode: 'TARGET',
    modeHintGiven: true,
    testedModel: 'MARGIN_OF_SAFETY',
    baseInspections: 2,
    storesPaid: ['influence', 'standing', 'intel'],
    variants: [
      {
        cause: 'equipment',
        ledgers: buildStandardLedgers('equipment', 'Kiln Bellows'),
        correctOutcome:
          'Rebuilding only Shift B’s bellows saves timber and wins Elder Bram’s personal masonry pledge.',
        wrongOutcome:
          'Drilling new labor couldn’t fix a cracked bellows chamber on Shift B.',
      },
      {
        cause: 'staffing',
        ledgers: buildStandardLedgers('staffing', 'Kiln Stokers'),
        correctOutcome:
          'Adding two rested night stokers raises kiln output past target and cements Bram’s support.',
        wrongOutcome:
          'Tearing down healthy brickwork missed the missing night stokers entirely.',
      },
    ],
    fixes: [
      {
        id: 'fix-c2b-equip',
        cause: 'equipment',
        label: 'Rebuild Shift B Bellows Chamber',
        description: 'Fixes localized mechanical failure.',
      },
      {
        id: 'fix-c2b-staff',
        cause: 'staffing',
        label: 'Add Rested Night-Watch Stokers',
        description: 'Solves night-shift manpower deficit.',
      },
      {
        id: 'fix-c2b-sup',
        cause: 'supplier',
        label: 'Audit Coal Barge Weights',
        description: 'Checks inbound fuel shortages.',
      },
    ],
    rewards: {
      unlockContact: 'Elder Bram (Rootwrights)',
      standingDelta: 1,
      intelDelta: 1,
    },
  },
  {
    id: 'q-c2-side-kiln',
    chapter: 2,
    kind: 'SIDE',
    title: 'Conduit Heat & Flow Drop (Reinforces Ch.1)',
    symptom: 'Lantern pump draw rose 30% even though quarry lamps look dim.',
    plainBrief:
      '“Our crew swears the subterranean turbine lost spirit, Warden. Look past the superstition with First Principles and Systems Flow—find whether the drag comes from a jammed gasket, missing night tender, or shorted copper plates.”',
    doneWhen: 'Done when you inspect the physical flow ledgers and resolve the root cause.',
    advisorKey: 'NYX',
    advisorName: 'Nyx',
    advisorRole: 'Master Tinker · Sunken Lanterns',
    clanId: 'SUNKEN_LANTERNS',
    mode: 'PROTECT',
    modeHintGiven: true,
    testedModel: 'FIRST_PRINCIPLES',
    reinforcedModels: ['SYSTEMS_THINKING', 'ROOT_CAUSE_AUDIT'],
    baseInspections: 2,
    storesPaid: ['reserve', 'intel'],
    variants: [
      {
        cause: 'equipment',
        ledgers: buildStandardLedgers('equipment', 'Turbine Seal'),
        correctOutcome:
          'Stripping the calculation down to friction on Shift B exposes a scorched copper bearing. Swapping it cuts power draw immediately.',
        wrongOutcome:
          'Blessing the shafts and adding lamps left the Shift B bearing grinding dry.',
      },
      {
        cause: 'supplier',
        ledgers: buildStandardLedgers('supplier', 'Copper Coil'),
        correctOutcome:
          'Weighing the inbound spools catches hollow-core wire shorted 22% at the gatehouse.',
        wrongOutcome:
          'Rewiring healthy turbines never replaced the underweight copper arriving from contractors.',
      },
    ],
    fixes: [
      {
        id: 'fix-c2k-equip',
        cause: 'equipment',
        label: 'Replace Shift B Scorched Bearing',
        description: 'Eliminates physical friction drag on a single shift.',
      },
      {
        id: 'fix-c2k-sup',
        cause: 'supplier',
        label: 'Test Mass of Inbound Copper Spools',
        description: 'Catches short-weight conductive stock at delivery.',
      },
      {
        id: 'fix-c2k-demand',
        cause: 'demand',
        label: 'Renegotiate Quarry Lighting Fees',
        description: 'Addresses falling buyer orders.',
      },
    ],
    rewards: {
      reserveDelta: 1,
      intelDelta: 1,
      shardsDelta: 2,
    },
  },

  // ================= CHAPTER 3 (Player Must Classify Mode!) =================
  {
    id: 'q-c3-main',
    chapter: 3,
    kind: 'MAIN',
    title: 'Glass Arch Lens Shortfall',
    symptom: 'Causeway caravans stopped sending prism orders; stockpiles sit idle.',
    plainBrief:
      '“From here across the Causeway, I won’t tell you whether you’re plugging a leak, chasing a target, or recovering from a shock. Read the books, name what kind of problem this is, and pick the fix that fits.”',
    doneWhen: 'Done when you classify the situation mode, inspect ledgers, and commit a fix.',
    advisorKey: 'ORIN',
    advisorName: 'Orin',
    advisorRole: 'Archivist · Prism Aerie Dissident',
    clanId: 'PRISM_AERIE',
    mode: 'SHOCK',
    modeHintGiven: false,
    testedModel: 'MODE_CLASSIFICATION',
    baseInspections: 2,
    storesPaid: ['reserve', 'intel', 'standing'],
    variants: [
      {
        cause: 'demand',
        ledgers: buildStandardLedgers('demand', 'Prism Lenses'),
        correctOutcome:
          'Opening safe mirror relays draws Causeway merchant orders straight back onto your books.',
        wrongOutcome:
          'Cutting internal warehouse locks never answered why caravans stopped ordering in the first place.',
      },
      {
        cause: 'sabotage',
        ledgers: buildStandardLedgers('sabotage', 'Bridge Relays'),
        correctOutcome:
          'Replacing filed Aerie cipher pins clears the blockade along Windspan Bridge.',
        wrongOutcome:
          'Discounting lens prices did nothing while tampered relay locks stayed jammed.',
      },
    ],
    fixes: [
      {
        id: 'fix-c3-demand',
        cause: 'demand',
        label: 'Reopen Escorted Caravan Relay Lanes',
        description: 'Restores frozen buyer reorders.',
      },
      {
        id: 'fix-c3-sab',
        cause: 'sabotage',
        label: 'Clear Tampered Relay Locks & Stamps',
        description: 'Counters active rival sabotage.',
      },
      {
        id: 'fix-c3-theft',
        cause: 'theft',
        label: 'Seal Glass Arch Stock Cages',
        description: 'Stops internal warehouse skimming.',
      },
      {
        id: 'fix-c3-sup',
        cause: 'supplier',
        label: 'Audit Raw Silica Barge Manifests',
        description: 'Catches short-shipped raw quartz.',
      },
    ],
    rewards: {
      reserveDelta: 2,
      shardsDelta: 2,
      standingDelta: 1,
    },
  },
  {
    id: 'q-c3-side-lyra',
    chapter: 3,
    kind: 'SIDE',
    title: 'Drift-Weaver Glider Maintenance',
    symptom: 'Skylift capacity holds steady, yet falls 25% short of Act II airlift goals.',
    plainBrief:
      '“Nothing fell off the cliff, Warden—our current rigs fly clean as ever. We simply need more lift before the Archon locks the bridge. Check our logs and tell us what actually caps our ceiling.”',
    doneWhen: 'Done when you classify the mode and clear the bottleneck.',
    advisorKey: 'LYRA',
    advisorName: 'Lyra',
    advisorRole: 'Gale-Cantor · Drift-Weaver Nomads',
    clanId: 'DRIFT_WEAVERS',
    mode: 'TARGET',
    modeHintGiven: false,
    testedModel: 'ROOT_CAUSE_AUDIT',
    reinforcedModels: ['SYSTEMS_THINKING', 'FIRST_PRINCIPLES'],
    baseInspections: 2,
    storesPaid: ['influence', 'intel'],
    variants: [
      {
        cause: 'equipment',
        ledgers: buildStandardLedgers('equipment', 'Glider Winch'),
        correctOutcome:
          'Retensioning Shift B’s lift winch clears the target immediately. Lyra pledges her wind-spotters to your call.',
        wrongOutcome:
          'Hiring extra riggers crowded the deck while Shift B’s winch kept slipping.',
      },
      {
        cause: 'staffing',
        ledgers: buildStandardLedgers('staffing', 'Rigger Crews'),
        correctOutcome:
          'Cross-training two spare night riggers lifts daily sorties past quota. Lyra joins your personal contact ring.',
        wrongOutcome:
          'Stripping healthy winches grounded sorties when the real bottleneck was missing night riggers.',
      },
    ],
    fixes: [
      {
        id: 'fix-c3l-equip',
        cause: 'equipment',
        label: 'Retension Shift B Winch Drums',
        description: 'Fixes mechanical drag on one shift.',
      },
      {
        id: 'fix-c3l-staff',
        cause: 'staffing',
        label: 'Cross-Train Night Rigger Relief',
        description: 'Fills missing night-shift manpower.',
      },
      {
        id: 'fix-c3l-demand',
        cause: 'demand',
        label: 'Cut Sky-Freight Rates',
        description: 'Stimulates falling external bookings.',
      },
    ],
    rewards: {
      unlockContact: 'Lyra (Drift-Weavers)',
      intelDelta: 2,
      shardsDelta: 1,
    },
  },
  {
    id: 'q-c3-side-orin-inversion',
    chapter: 3,
    kind: 'SIDE',
    title: 'Windspan Bridge Inversion Drill',
    symptom: 'Causeway sentry teams keep losing supply sleds whenever fog rolls in.',
    plainBrief:
      '“Don’t ask how to make the bridge prettier, Warden—invert the question: how is the Aerie forcing our sleds to stall on the span? Classify the mode, inspect the ledgers, and trace the whole system.”',
    doneWhen: 'Done when you classify the mode, inspect the logs, and cut the root failure.',
    advisorKey: 'ORIN',
    advisorName: 'Orin',
    advisorRole: 'Archivist · Prism Aerie Dissident',
    clanId: 'PRISM_AERIE',
    mode: 'PROTECT',
    modeHintGiven: false,
    testedModel: 'SECOND_ORDER_RISK',
    reinforcedModels: ['SYSTEMS_THINKING', 'FIRST_PRINCIPLES'],
    baseInspections: 2,
    storesPaid: ['intel', 'standing'],
    variants: [
      {
        cause: 'sabotage',
        ledgers: buildStandardLedgers('sabotage', 'Bridge Pins'),
        correctOutcome:
          'Inverting the watch schedule exposes forged night-pass stamps and filed lock pins on Valve #3.',
        wrongOutcome:
          'Doubling sled armor made crossings slower while sabotaged gate pins stayed filed.',
      },
      {
        cause: 'theft',
        ledgers: buildStandardLedgers('theft', 'Convoy Sleds'),
        correctOutcome:
          'Comparing dock tallies with gate receipts uncovers phantom night sleds skimming cargo mid-bridge.',
        wrongOutcome:
          'Scouring the pylons for enemy scouts missed the unlogged draws leaving your own depot.',
      },
    ],
    fixes: [
      {
        id: 'fix-c3o-sab',
        cause: 'sabotage',
        label: 'Audit Stamps & Replace Bridge Lock Pins',
        description: 'Eliminates enemy tampering at the chokepoint.',
      },
      {
        id: 'fix-c3o-theft',
        cause: 'theft',
        label: 'Match Depot Dispatches to Gate Tally',
        description: 'Stops unlogged internal cargo diversion.',
      },
      {
        id: 'fix-c3o-staff',
        cause: 'staffing',
        label: 'Add Rested Night Mule Drivers',
        description: 'Fixes understaffed shift fatigue.',
      },
    ],
    rewards: {
      intelDelta: 2,
      standingDelta: 1,
      sunpetalsDelta: 2,
    },
  },

  // ================= CHAPTER 4 =================
  {
    id: 'q-c4-main',
    chapter: 4,
    kind: 'MAIN',
    title: 'Iron Vault Armor Deficit',
    symptom: 'Bastion shield plating output dropped 22% with zero storms reported.',
    plainBrief:
      '“No storm, no raid on the foundry—yet twenty-two percent of our plate output simply vanished between forge and rack. Classify it right, verify every ledger, and cut out the real rot.”',
    doneWhen: 'Done when you classify the situation, inspect ledgers, and execute the true fix.',
    advisorKey: 'KAEL',
    advisorName: 'Kael',
    advisorRole: 'Ailurus Strider · Vanguard',
    clanId: 'SUNPETAL_KIN',
    mode: 'PROTECT',
    modeHintGiven: false,
    testedModel: 'EVIDENCE_FIRST',
    baseInspections: 2,
    storesPaid: ['reserve', 'standing', 'intel'],
    variants: [
      {
        cause: 'theft',
        ledgers: buildStandardLedgers('theft', 'Armor Plate'),
        correctOutcome:
          'Night-gate tallies expose black-market sleds smuggling finished plates into Stonehide border camps.',
        wrongOutcome:
          'Retooling furnaces wasted days while smuggled armor plates kept slipping out the postern.',
      },
      {
        cause: 'sabotage',
        ledgers: buildStandardLedgers('sabotage', 'Quench Valves'),
        correctOutcome:
          'Detecting filed quench pins saves the foundry line and isolates Hollow infiltrators.',
        wrongOutcome:
          'Counting warehouse shelves missed the sabotaged valves warping plates on Shift B.',
      },
      {
        cause: 'supplier',
        ledgers: buildStandardLedgers('supplier', 'Pig Iron'),
        correctOutcome:
          'Re-weighing ore carts catches short-weighted iron deliveries before they starve the foundry.',
        wrongOutcome:
          'Scapegoating foundry crews failed to replace the missing 22% raw ore shorted at the gate.',
      },
    ],
    fixes: [
      {
        id: 'fix-c4-theft',
        cause: 'theft',
        label: 'Audit Night Sleds & Lock Finished Racks',
        description: 'Stops internal finished-goods theft.',
      },
      {
        id: 'fix-c4-sab',
        cause: 'sabotage',
        label: 'Replace Filed Quench Pins & Seal Pass Log',
        description: 'Removes covert sabotage.',
      },
      {
        id: 'fix-c4-sup',
        cause: 'supplier',
        label: 'Hold Payment Until Ore Carts Weigh Full',
        description: 'Resolves inbound supplier short-shipments.',
      },
      {
        id: 'fix-c4-demand',
        cause: 'demand',
        label: 'Re-Engage Idle Garrison Buyers',
        description: 'Addresses sudden drops in orders.',
      },
    ],
    rewards: {
      reserveDelta: 3,
      sunpetalsDelta: 3,
      standingDelta: 1,
    },
  },
  {
    id: 'q-c4-side-orin',
    chapter: 4,
    kind: 'SIDE',
    title: 'Orin’s Cipher Cache',
    symptom: 'Prism encryption relays need doubled output before Season 9.',
    plainBrief:
      '“We aren’t bleeding stock—we just need double the cipher bandwidth before the Arbiter locks the Inner Grove. Help me spot what holds back our third relay bench.”',
    doneWhen: 'Done when you diagnose the capacity limit and earn Orin’s backing.',
    advisorKey: 'ORIN',
    advisorName: 'Orin',
    advisorRole: 'Archivist · Prism Aerie Dissident',
    clanId: 'PRISM_AERIE',
    mode: 'TARGET',
    modeHintGiven: false,
    testedModel: 'MARGIN_OF_SAFETY',
    baseInspections: 2,
    storesPaid: ['influence', 'intel', 'standing'],
    variants: [
      {
        cause: 'equipment',
        ledgers: buildStandardLedgers('equipment', 'Cipher Lens'),
        correctOutcome:
          'Polishing Shift B’s warped prism array doubles cipher throughput. Orin vows to answer your call in Act III.',
        wrongOutcome:
          'Adding clerks only crowded the bench around a warped Shift B lens.',
      },
    ],
    fixes: [
      {
        id: 'fix-c4o-equip',
        cause: 'equipment',
        label: 'Recut Shift B’s Warped Prism Array',
        description: 'Fixes mechanical drift on Shift B.',
      },
      {
        id: 'fix-c4o-theft',
        cause: 'theft',
        label: 'Lock Crystal Tray Drawers',
        description: 'Stops unlogged night withdrawals.',
      },
      {
        id: 'fix-c4o-sup',
        cause: 'supplier',
        label: 'Challenge Quartz Shipper Weights',
        description: 'Resolves underweight raw quartz.',
      },
    ],
    rewards: {
      unlockContact: 'Orin (Aerie Archivist)',
      intelDelta: 2,
      shardsDelta: 2,
    },
  },
  {
    id: 'q-c4-side-garrison-cost',
    chapter: 4,
    kind: 'SIDE',
    title: 'The Garrison Buffer Tradeoff (Ch.1–3 Test)',
    symptom: 'Inner Grove pickets exhausted half their flare and ration buffer overnight.',
    plainBrief:
      '“Every hand we pull off patrol costs us tomorrow’s perimeter, Warden. Combine Systems Flow, First Principles, and Buffer Discipline—classify the pressure and fix the true drain before spending our last Reserve.”',
    doneWhen: 'Done when you classify the mode, inspect the ledgers, and safeguard the buffer.',
    advisorKey: 'KAEL',
    advisorName: 'Kael',
    advisorRole: 'Ailurus Strider · Vanguard',
    clanId: 'SUNPETAL_KIN',
    mode: 'PROTECT',
    modeHintGiven: false,
    testedModel: 'MARGIN_OF_SAFETY',
    reinforcedModels: ['SYSTEMS_THINKING', 'FIRST_PRINCIPLES', 'SECOND_ORDER_RISK'],
    baseInspections: 2,
    storesPaid: ['reserve', 'standing'],
    variants: [
      {
        cause: 'staffing',
        ledgers: buildStandardLedgers('staffing', 'Picket Watch'),
        correctOutcome:
          'Rotating rested relief pickets cuts overtime waste in half without emptying the Reserve vault.',
        wrongOutcome:
          'Locking ration chests left exhausted double-shift guards still making costly mistakes.',
      },
      {
        cause: 'supplier',
        ledgers: buildStandardLedgers('supplier', 'Field Rations'),
        correctOutcome:
          'Gate weigh-ins catch Stonehide contractors shorting field ration crates by 22%.',
        wrongOutcome:
          'Overworking picket crews didn’t replace the missing grain sacks shorted at the gate.',
      },
    ],
    fixes: [
      {
        id: 'fix-c4g-staff',
        cause: 'staffing',
        label: 'Rotate Rested Relief Pickets Onto Night Shift',
        description: 'Restores manpower buffer and cuts error waste.',
      },
      {
        id: 'fix-c4g-sup',
        cause: 'supplier',
        label: 'Enforce Full-Weight Audits on Inbound Rations',
        description: 'Stops underweight vendor deliveries.',
      },
      {
        id: 'fix-c4g-sab',
        cause: 'sabotage',
        label: 'Sweep Bastion Gate Valves for Tampering',
        description: 'Removes covert mechanical interference.',
      },
    ],
    rewards: {
      reserveDelta: 2,
      standingDelta: 1,
      sunpetalsDelta: 2,
    },
  },

  // ================= CHAPTER 5 =================
  {
    id: 'q-c5-main',
    chapter: 5,
    kind: 'MAIN',
    title: 'The Great Bloom Reconciliation',
    symptom: 'Final Plinth sap delivery fell 30% just as the Hollow Court closed routes.',
    plainBrief:
      '“Everything comes due beneath the Great Bloom, Warden. The Court choked one road, yet part of this drop is inside our own house. Classify the crisis cleanly and seal the true fracture.”',
    doneWhen: 'Done when you complete the final audit and prepare the Season 12 Decree.',
    advisorKey: 'VAEL',
    advisorName: 'Elder Warden Vael',
    advisorRole: 'Keeper of the Hearth',
    clanId: 'SUNPETAL_KIN',
    mode: 'SHOCK',
    modeHintGiven: false,
    testedModel: 'ROOT_CAUSE_AUDIT',
    baseInspections: 2,
    storesPaid: ['reserve', 'standing', 'intel'],
    variants: [
      {
        cause: 'demand',
        ledgers: buildStandardLedgers('demand', 'Plinth Sap'),
        correctOutcome:
          'Re-establishing convoy beacons restores stranded outer-sanctuary draw orders without gutting internal reserves.',
        wrongOutcome:
          'Tearing up working presses couldn’t fix severed outer-ward demand routes.',
      },
      {
        cause: 'sabotage',
        ledgers: buildStandardLedgers('sabotage', 'Sanctum Valve'),
        correctOutcome:
          'Rooting out Envoy Vael’s dampener pins under Valve #3 unleashes full amber flow to the Great Bloom.',
        wrongOutcome:
          'Repricing convoy routes left the filed dampener pin choking the main Sanctum line.',
      },
      {
        cause: 'theft',
        ledgers: buildStandardLedgers('theft', 'Sanctum Casks'),
        correctOutcome:
          'Sealing phantom requisitions recovers 30% of lost Sanctum sap right before the Twelfth Season vote.',
        wrongOutcome:
          'Chasing outside routes missed the forged night-shift tallies draining your own vault.',
      },
    ],
    fixes: [
      {
        id: 'fix-c5-demand',
        cause: 'demand',
        label: 'Restore Outer-Ward Convoy Reorder Lanes',
        description: 'Reopens frozen external draw orders after route shock.',
      },
      {
        id: 'fix-c5-sab',
        cause: 'sabotage',
        label: 'Remove Hollow Dampener Pins on Valve #3',
        description: 'Clears rival sabotage from main conduits.',
      },
      {
        id: 'fix-c5-theft',
        cause: 'theft',
        label: 'Void Forged Night Requisitions & Seal Vault',
        description: 'Stops internal diversion of Sanctum casks.',
      },
      {
        id: 'fix-c5-staff',
        cause: 'staffing',
        label: 'Relieve Exhausted Sanctum Keepers',
        description: 'Ends night-watch fatigue miscuts.',
      },
    ],
    rewards: {
      reserveDelta: 3,
      sunpetalsDelta: 3,
      shardsDelta: 2,
      standingDelta: 2,
    },
  },
  {
    id: 'q-c5-side-envoy',
    chapter: 5,
    kind: 'SIDE',
    title: 'Hollow Envoy’s Ledger Test',
    symptom: 'Outer root tenders refuse to tap Plinth #4 despite full staffing.',
    plainBrief:
      '“One last quiet ledger before your final decree, Warden. Look at why Root Sanctum’s yields stalled—will you diagnose by numbers or superstition?”',
    doneWhen: 'Done when you inspect the root ledgers and resolve the stall.',
    advisorKey: 'ENVOY',
    advisorName: 'Envoy Vael',
    advisorRole: 'Speaker · The Hollow Court',
    clanId: 'HOLLOW_COURT',
    mode: 'PROTECT',
    modeHintGiven: false,
    testedModel: 'EVIDENCE_FIRST',
    baseInspections: 2,
    storesPaid: ['intel', 'standing', 'influence'],
    variants: [
      {
        cause: 'supplier',
        ledgers: buildStandardLedgers('supplier', 'Mineral Lime'),
        correctOutcome:
          'Mineral lime bags arrived cut 25% with ash. Restoring pure lime earns even the Hollow Envoy’s quiet nod.',
        wrongOutcome:
          'The Envoy smiles coldly behind porcelain: “You guessed before checking the gatehouse scale.”',
      },
      {
        cause: 'equipment',
        ledgers: buildStandardLedgers('equipment', 'Tap Syphon'),
        correctOutcome:
          'Replacing the cracked Shift B syphon pipe restores sap pressure instantly.',
        wrongOutcome:
          'The Envoy folds their hands: “Always check the single shift that dipped before blaming the whole grove.”',
      },
    ],
    fixes: [
      {
        id: 'fix-c5e-sup',
        cause: 'supplier',
        label: 'Reject Ash-Cut Lime Deliveries at Gate',
        description: 'Fixes shorted/adulterated supplier stock.',
      },
      {
        id: 'fix-c5e-equip',
        cause: 'equipment',
        label: 'Swap Cracked Shift B Tap Syphon',
        description: 'Repairs localized equipment drop.',
      },
      {
        id: 'fix-c5e-demand',
        cause: 'demand',
        label: 'Subsidize Guild Sap Purchases',
        description: 'Rebuilds falling external orders.',
      },
    ],
    rewards: {
      unlockContact: 'Envoy Vael (Hollow Court)',
      standingDelta: 2,
      intelDelta: 1,
    },
  },
  {
    id: 'q-c5-side-convergence',
    chapter: 5,
    kind: 'SIDE',
    title: 'Grand Convergence · All Ledgers Synchronized',
    symptom: 'Great Bloom resonance conduits dip 25% short of the Season 12 Threshold.',
    plainBrief:
      '“This is the final convergence test, Warden. Every lesson—Systems Flow, First Principles, Second-Order Fallout, and Buffer Discipline—meets in one audit. Name the mode, inspect the ledgers, and tune the Heart before the Council convenes.”',
    doneWhen: 'Done when you classify the crisis mode and synchronize the Hearth conduits.',
    advisorKey: 'SORA',
    advisorName: 'Sora',
    advisorRole: 'Blossom Keeper · Sunpetal Kin',
    clanId: 'SUNPETAL_KIN',
    mode: 'TARGET',
    modeHintGiven: false,
    testedModel: 'MODE_CLASSIFICATION',
    reinforcedModels: [
      'SYSTEMS_THINKING',
      'FIRST_PRINCIPLES',
      'SECOND_ORDER_RISK',
      'MARGIN_OF_SAFETY',
      'ROOT_CAUSE_AUDIT',
      'EVIDENCE_FIRST',
    ],
    baseInspections: 2,
    storesPaid: ['reserve', 'intel', 'standing'],
    variants: [
      {
        cause: 'equipment',
        ledgers: buildStandardLedgers('equipment', 'Bloom Conduit'),
        correctOutcome:
          'Recalibrating Shift B’s cracked resonance manifold lifts output past the Grand Convergence threshold with healthy reserve margin.',
        wrongOutcome:
          'Rationing outer patrols missed the cracked manifold inside the central plinth.',
      },
      {
        cause: 'sabotage',
        ledgers: buildStandardLedgers('sabotage', 'Plinth Seal'),
        correctOutcome:
          'Extracting three dampener pins on Valve #3 frees every guild relay for the Twelfth Season Council.',
        wrongOutcome:
          'Overclocking healthy manifolds spiked pressure while tampered valve pins stayed lodged.',
      },
    ],
    fixes: [
      {
        id: 'fix-c5s-equip',
        cause: 'equipment',
        label: 'Recalibrate Shift B Central Manifold Seal',
        description: 'Resolves single-shift mechanical output cap.',
      },
      {
        id: 'fix-c5s-sab',
        cause: 'sabotage',
        label: 'Clear Dampener Pins on Valve #3',
        description: 'Eliminates covert rival sabotage.',
      },
      {
        id: 'fix-c5s-theft',
        cause: 'theft',
        label: 'Lock Night Sap Requisitions',
        description: 'Prevents unlogged internal vault draws.',
      },
    ],
    rewards: {
      reserveDelta: 2,
      intelDelta: 2,
      standingDelta: 2,
      sunpetalsDelta: 3,
      shardsDelta: 2,
    },
  },
];

// --- CHAPTER-END REIGNS BINARY DECISION CARDS (Fast swipe left/right ONLY at Chapter End!) ---
export const CHAPTER_END_REIGNS_CARDS: ChapterEndReignsSpec[] = [
  {
    id: 'ch1-end-reigns',
    chapter: 1,
    title: 'Chapter 1 Decree · The First Surplus',
    advisorKey: 'VAEL',
    advisorName: 'Elder Warden Vael',
    advisorRole: 'Keeper of the Hearth',
    clanId: 'SUNPETAL_KIN',
    prompt:
      'Sunpetal Reach steadies as Season 2 closes. Our scouts ask whether to pour Act I’s surplus into border wall watchtowers or open granary aid for nervous guilds.',
    leftChoice: {
      id: 'ch1-end-left',
      label: 'Fortify East Watchtowers',
      shortPrompt: 'Prioritize perimeter security',
      effects: {
        pillars: { vanguard: 14, stores: -10, folk: -6 },
        garrisonDelta: 1,
      },
      outcomeText:
        'Stone palisades rise along Sunpetal Gate’s approaches, tightening watch discipline for Chapter 2.',
    },
    rightChoice: {
      id: 'ch1-end-right',
      label: 'Open Keep Granaries to Guilds',
      shortPrompt: 'Prioritize civic goodwill & root rest',
      effects: {
        pillars: { folk: 14, bloom: 8, stores: -8 },
        favorDelta: { clanId: 'ROOTWRIGHT_GUILD', amount: 15 },
      },
      outcomeText:
        'Warm bread and lantern oil bind the guild halls to your banner heading into Ashroot.',
    },
  },
  {
    id: 'ch2-end-reigns',
    chapter: 2,
    title: 'Chapter 2 Decree · The Lantern Crossroad',
    advisorKey: 'NYX',
    advisorName: 'Nyx',
    advisorRole: 'Master Tinker · Sunken Lanterns',
    clanId: 'SUNKEN_LANTERNS',
    prompt:
      'Deep conduits hum beneath Ashroot. Nyx warns that venting excess root-pressure boosts Keep sap yields now, while sealing the valves protects Sunken workshops for later chapters.',
    leftChoice: {
      id: 'ch2-end-left',
      label: 'Vent Conduit Pressure Upward',
      shortPrompt: 'Tap rapid Bloom sap now',
      effects: {
        pillars: { bloom: 14, folk: -10, stores: 8 },
        sunpetalsDelta: 2,
        setFlag: 'ch2_vented_conduits',
      },
      outcomeText:
        'Fresh amber shoots through your terrace beds—though distant subterranean pipes groan ominously.',
    },
    rightChoice: {
      id: 'ch2-end-right',
      label: 'Lock Valves & Shield Lower Shafts',
      shortPrompt: 'Protect workshop stability',
      effects: {
        pillars: { folk: 12, stores: -10, bloom: -6 },
        favorDelta: { clanId: 'SUNKEN_LANTERNS', amount: 15 },
      },
      outcomeText:
        'Lantern crews weld bronze braces across the lower galleries, securing steady future supply lines.',
    },
  },
  {
    id: 'ch3-end-reigns',
    chapter: 3,
    title: 'Chapter 3 Decree · Skies of Glass',
    advisorKey: 'LYRA',
    advisorName: 'Lyra',
    advisorRole: 'Gale-Cantor · Drift-Weaver Nomads',
    clanId: 'DRIFT_WEAVERS',
    prompt:
      'With Causeway patrols clashing, Prism Aerie offers a bitter non-aggression toll: close Windspan to Nomad gliders and they pause artillery raids.',
    leftChoice: {
      id: 'ch3-end-left',
      label: 'Honor Nomad Safe-Passage',
      shortPrompt: 'Stand by Causeway traders',
      effects: {
        pillars: { folk: 14, vanguard: -8, stores: 6 },
        favorDelta: { clanId: 'DRIFT_WEAVERS', amount: 15 },
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: 10 },
      },
      outcomeText:
        'Drift-Weaver sails sweep proudly beneath your keep, though Prism drones circle closer.',
    },
    rightChoice: {
      id: 'ch3-end-right',
      label: 'Temporarily Seal the Causeway',
      shortPrompt: 'Buy truce breathing room',
      effects: {
        pillars: { vanguard: 12, folk: -12, stores: -6 },
        grudgeDelta: { clanId: 'PRISM_AERIE', amount: -20 },
      },
      outcomeText:
        'Iron chains lock the span gates, quieting Aerie cannon fire while stranded traders clamor below.',
    },
  },
  // Chapter 4 Delayed Consequence Card (if Chapter 2 side quest flagged shortcut or conduits vented!)
  {
    id: 'ch4-end-reigns-delayed-slag',
    chapter: 4,
    requiresDelayedFlag: 'ch2_veyra_slag_shortcut',
    delayedOriginLabel: 'Delayed Echo from Chapter 2 Border Run',
    title: 'Chapter 4 Decree · The Slag Invoice',
    advisorKey: 'VEYRA',
    advisorName: 'Veyra',
    advisorRole: 'Ex-Outrider · Cinder Pack Defector',
    clanId: 'CINDER_PACK',
    prompt:
      'Remember that uninspected ember-alloy cart you waved through in Chapter 2? Brittle slag bolts just sheared inside two Bastion gate winches. Do we pay Rootwright smiths quietly or confiscate merchant stores?',
    leftChoice: {
      id: 'ch4-slag-pay',
      label: 'Fund Quiet Steel Replacement',
      shortPrompt: 'Absorb the Vault cost cleanly',
      effects: {
        pillars: { stores: -14, folk: 10, vanguard: 8 },
        sunpetalsDelta: -2,
      },
      outcomeText:
        'Rootwright smiths swap every brittle pin before dawn, burying the scandal at real vault expense.',
    },
    rightChoice: {
      id: 'ch4-slag-seize',
      label: 'Seize Border Trader Deposits',
      shortPrompt: 'Recover Stores at civic cost',
      effects: {
        pillars: { stores: 10, folk: -14, vanguard: -8 },
      },
      outcomeText:
        'Your tax bailiffs empty caravan lockers to cover the steel bill, chilling market trust across the Grove.',
    },
  },
  {
    id: 'ch4-end-reigns-delayed-conduits',
    chapter: 4,
    requiresDelayedFlag: 'ch2_vented_conduits',
    delayedOriginLabel: 'Delayed Echo from Chapter 2 Conduit Vent',
    title: 'Chapter 4 Decree · The Flooded Shaft',
    advisorKey: 'NYX',
    advisorName: 'Nyx',
    advisorRole: 'Master Tinker · Sunken Lanterns',
    clanId: 'SUNKEN_LANTERNS',
    prompt:
      'When you vented the conduits upward back in Chapter 2, pressure backed up into the Bastion sinkholes. Now Nyx stands in your hall with soaked blueprints demanding relief pumps.',
    leftChoice: {
      id: 'ch4-cond-pumps',
      label: 'Dispatch Keep Pumps & Sap Fuel',
      shortPrompt: 'Aid the Sunken workshops',
      effects: {
        pillars: { folk: 12, stores: -12, bloom: -6 },
        sunpetalsDelta: -2,
      },
      outcomeText:
        'Nyx’s crews drain the flooded gallery in three days, rescuing the Act III beacon forge.',
    },
    rightChoice: {
      id: 'ch4-cond-seal',
      label: 'Wall Off the Lower Shaft',
      shortPrompt: 'Preserve upper stores & army watch',
      effects: {
        pillars: { vanguard: 10, stores: 8, folk: -14 },
        favorDelta: { clanId: 'SUNKEN_LANTERNS', amount: -15 },
      },
      outcomeText:
        'Masons brick up the sump arch permanently. Keep reserves stay untouched, though Lantern bells ring cold.',
    },
  },
  {
    id: 'ch4-end-reigns',
    chapter: 4,
    title: 'Chapter 4 Decree · The Bastion Standard',
    advisorKey: 'KAEL',
    advisorName: 'Kael',
    advisorRole: 'Ailurus Strider · Vanguard',
    clanId: 'STONEHIDE_BASTION',
    prompt:
      'Stonehide elders offer a truce banquet inside Iron Vault—provided our Vanguard marches without lances. Kael suspects an ambush, while Sora calls it the Basin’s last chance for peace.',
    leftChoice: {
      id: 'ch4-end-left',
      label: 'Attend Unarmed Under Truce Banner',
      shortPrompt: 'Risk trust for Basin goodwill',
      effects: {
        pillars: { folk: 14, bloom: 8, vanguard: -12 },
        grudgeDelta: { clanId: 'STONEHIDE_BASTION', amount: -20 },
      },
      outcomeText:
        'Even grim Tortoise captains raise pewter cups to your courage, melting border hostility overnight.',
    },
    rightChoice: {
      id: 'ch4-end-right',
      label: 'Send Armed Pickets to Flank the Vault',
      shortPrompt: 'Keep steel drawn',
      effects: {
        pillars: { vanguard: 14, folk: -10, stores: -6 },
        garrisonDelta: 1,
      },
      outcomeText:
        'Your outriders secure the high ridge above Iron Vault—ready for siege, though talks collapse.',
    },
  },
  {
    id: 'ch5-end-reigns',
    chapter: 5,
    title: 'Chapter 5 Decree · Eve of the Twelfth Season',
    advisorKey: 'ENVOY',
    advisorName: 'Envoy Vael',
    advisorRole: 'Speaker · The Hollow Court',
    clanId: 'HOLLOW_COURT',
    prompt:
      'Before the Twelfth Season Council convenes, the Hollow Court asks one final pledge: scatter half your Reserve stores across outer groves to heal the root, or concentrate every shard inside Sunpetal Keep.',
    leftChoice: {
      id: 'ch5-end-left',
      label: 'Scatter Reserve Sap Across Outer Roots',
      shortPrompt: 'Favor ecological balance & unity',
      effects: {
        pillars: { bloom: 16, folk: 10, stores: -14 },
        grudgeDelta: { clanId: 'HOLLOW_COURT', amount: -15 },
      },
      outcomeText:
        'Lanterns glow along every distant terrace as the Basin awaits your Season 12 verdict.',
    },
    rightChoice: {
      id: 'ch5-end-right',
      label: 'Concentrate Every Shard Within the Keep',
      shortPrompt: 'Favor fortress strength & stores',
      effects: {
        pillars: { stores: 14, vanguard: 12, bloom: -12 },
        shardsDelta: 2,
      },
      outcomeText:
        'Sunpetal Gate’s crystal towers blaze like a beacon—armed and ready for whatever rises in the Grove.',
    },
  },
];

export function resolveQuestVariant(
  quest: DiagnosisQuestSpec,
  seed: number
): QuestCauseVariant {
  if (quest.variants.length <= 1) return quest.variants[0];
  let hash = seed;
  for (let i = 0; i < quest.id.length; i++) {
    hash = (hash * 31 + quest.id.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % quest.variants.length;
  return quest.variants[idx];
}

export function selectChapterEndCard(
  chapter: 1 | 2 | 3 | 4 | 5,
  storyFlags: string[]
): ChapterEndReignsSpec {
  const delayedMatch = CHAPTER_END_REIGNS_CARDS.find(
    (c) =>
      c.chapter === chapter &&
      c.requiresDelayedFlag &&
      storyFlags.includes(c.requiresDelayedFlag)
  );
  if (delayedMatch) return delayedMatch;

  return (
    CHAPTER_END_REIGNS_CARDS.find(
      (c) => c.chapter === chapter && !c.requiresDelayedFlag
    ) ?? CHAPTER_END_REIGNS_CARDS[0]
  );
}
