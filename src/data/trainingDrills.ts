import { StoryChapterSpec, TrainingDrillSpec } from '../types/game';

export const CAMPAIGN_STORY_CHAPTERS: StoryChapterSpec[] = [
  {
    id: 'story-prologue',
    act: 0,
    unlockSeason: 0,
    title: 'Prologue · Ember at Base Camp',
    subtitle: 'Sunpetal Base Camp · Before Season 1',
    summary:
      'The Great Bloom’s light flickers across the Basin. Before leading the Sunpetal Kin into twelve seasons of clan war, Elder Vael convenes Kael, Sora, and Tarin around the stone sand-table.',
    lines: [
      {
        speaker: 'VAEL',
        speakerName: 'Elder Warden Vael',
        roleLabel: 'Keeper of the Hearth',
        text: 'The resonance root beneath Sunpetal Reach is dimming. Every Sanctuary Plinth that falls dims another construct’s spark—yours included.',
      },
      {
        speaker: 'KAEL',
        speakerName: 'Kael',
        roleLabel: 'Ailurus Strider · Vanguard',
        text: 'Then we strike first. Give the Strider an open lane and no Cinder Hound reaches the Plinths.',
      },
      {
        speaker: 'SORA',
        speakerName: 'Sora',
        roleLabel: 'Lynx Warden · Blossom Keeper',
        text: 'Speed alone burns out in three turns, Kael. If we spend every shard of Energy on Turn 1, we have nothing left when the second wave lands.',
      },
      {
        speaker: 'TARIN',
        speakerName: 'Tarin',
        roleLabel: 'Kestrel Scout · Spotter',
        text: 'Before we march, run the eight drills on the Base Camp sand-table. Every rival clan exploits a different blind spot—better to learn here than lose a Plinth on the ridge.',
      },
    ],
  },
  {
    id: 'story-act-1',
    act: 1,
    unlockSeason: 1,
    title: 'Act I · Smoke Over Sunpetal Reach',
    subtitle: 'Seasons 1–4 · Cinder Pack Raids',
    summary:
      'Cinder Pack outriders surge down the eastern terraces, testing whether the new Warden can read telegraphs and turn ancient Monoliths into kinetic traps.',
    lines: [
      {
        speaker: 'TARIN',
        speakerName: 'Tarin',
        roleLabel: 'Kestrel Scout',
        text: 'Smoke plumes along Ashroot Ford! Cinder Hounds travel fast—sixty percent of their raids hit the open flank on Turn 1.',
      },
      {
        speaker: 'SORA',
        speakerName: 'Sora',
        roleLabel: 'Lynx Warden',
        text: 'Their hides crack against stone. Shove a Hound into a Monolith or Volatile Pod and you bypass their plating completely.',
      },
      {
        speaker: 'KAEL',
        speakerName: 'Kael',
        roleLabel: 'Ailurus Strider',
        text: 'Keep Shards ready for Recon too. Guessing blind against the Pack costs Plinths we cannot regrow.',
      },
    ],
  },
  {
    id: 'story-act-2',
    act: 2,
    unlockSeason: 5,
    title: 'Act II · Bridges of the Shattered Causeway',
    subtitle: 'Seasons 5–8 · Prism Aerie & Chasm Feuds',
    summary:
      'Past the reach, the Basin fractures into wind-carved bridges held by the Prism Aerie. Here, wild constructs roam the mist and captured Prize frames ignite fierce clan grudges.',
    lines: [
      {
        speaker: 'SORA',
        speakerName: 'Sora',
        roleLabel: 'Lynx Warden',
        text: 'The Aerie’s Prism Drones lock down narrow bridges from far edges. Cluster our squad and a single volley pins all three of us.',
      },
      {
        speaker: 'TARIN',
        speakerName: 'Tarin',
        roleLabel: 'Kestrel Scout',
        text: 'Those chasms cut both ways. One clean push off the stonework ends an armored Tortoise instantly—no matter its plating.',
      },
      {
        speaker: 'KAEL',
        speakerName: 'Kael',
        roleLabel: 'Ailurus Strider',
        text: 'Word from the ridge: their Prize guardians carry clan banners. Weaken and tame one for our Kennel, and the Aerie will hunt our weakest holding in retaliation.',
      },
    ],
  },
  {
    id: 'story-act-3',
    act: 3,
    unlockSeason: 9,
    title: 'Act III · The Hollow Court’s Mirror',
    subtitle: 'Seasons 9–12 · Heart of the Grove',
    summary:
      'In the ancient inner grove, Stonehide siege beasts guard the roots while the masked Hollow Court arrives—studying your last three defenses to counter every repeated habit.',
    lines: [
      {
        speaker: 'ENVOY',
        speakerName: 'Hollow Envoy',
        roleLabel: 'Voice of the Court',
        text: 'We watched your shields at Sunpetal Gate and your stone pillars at the Ford, Warden. Every pattern you repeat becomes a door we already hold the key to.',
      },
      {
        speaker: 'VAEL',
        speakerName: 'Elder Warden Vael',
        roleLabel: 'Keeper of the Hearth',
        text: 'The Court speaks truth about the root: the Bloom cannot feed five clans forever. By Season 12, only two paths remain—Reseed in shared alliance, or Harvest the light for ourselves.',
      },
      {
        speaker: 'SORA',
        speakerName: 'Sora',
        roleLabel: 'Lynx Warden',
        text: 'Break your own habits before the Court breaks them for you. Rotate your fortifications, guard what truly matters, and keep our bond unbroken.',
      },
    ],
  },
  {
    id: 'story-epilogue',
    act: 4,
    unlockSeason: 12,
    requiresEpilogue: true,
    title: 'Epilogue · Light Beneath the Basin',
    subtitle: 'After Season 12 · The Basin’s Verdict',
    summary:
      'With twelve seasons weathered and the Hollow Court faced, the Sanctuary Plinths hum one final time as the Great Bloom answers your final decree.',
    lines: [
      {
        speaker: 'KAEL',
        speakerName: 'Kael',
        roleLabel: 'Ailurus Strider',
        text: 'The ashes are settling across the terraces. Look at the conduits—even the fractured stone is drawing resonance again.',
      },
      {
        speaker: 'TARIN',
        speakerName: 'Tarin',
        roleLabel: 'Kestrel Scout',
        text: 'Every clan across the Basin knows the Sunpetal banner now—not because our frames were the heaviest, but because we read the board two moves ahead.',
      },
      {
        speaker: 'VAEL',
        speakerName: 'Elder Warden Vael',
        roleLabel: 'Keeper of the Hearth',
        text: 'Remember the eight lenses you trained at Base Camp, Warden. Tools and armor rust, but clear judgment outlives every season.',
      },
    ],
  },
];

export const TRAINING_DRILLS: TrainingDrillSpec[] = [
  {
    id: 'drill-01',
    order: 1,
    chapter: 1,
    chapterTitle: 'Chapter I · Systems & Vectors',
    abilityTag: 'binding_constraint',
    modelName: 'Systems Thinking',
    title: '01 · The Dry Conduit',
    subtitle: 'Find the Binding Constraint',
    coreConcept:
      'Every system produces output at the pace of its single tightest limit—the binding constraint. Improving parts that are not the bottleneck creates busywork without increasing real throughput.',
    keyQuestion: 'What single limit is actually holding everything else back right now?',
    realLifeApplication:
      'In software and manufacturing (Theory of Constraints), speeding up a fast database query will not make checkout faster if one external payment call takes four seconds. In budgets or project pipelines, find whether time, cash, or review bandwidth is the true choke point before optimizing anything else.',
    commonPitfall:
      'Polishing steps that are easy to improve while leaving the actual bottleneck untouched.',
    storyHook:
      'You start with only 1 EP while two Cinder Hounds lunge toward twin Sanctuary Plinths.',
    tacticalGoal: 'Keep at least one Sanctuary Plinth standing through Turn 2.',
    tacticalClue:
      'Spend your 0-EP Kinetic Ram on one Hound into the Monolith, save your lone 1 EP for Aegis Bash or Prism Bolt, and claim the Conduit for Turn 2 EP.',
    preDialogue: [
      {
        speaker: 'KAEL',
        speakerName: 'Kael',
        roleLabel: 'Ailurus Strider',
        text: 'Two Hounds at once, and our battery only holds 1 Resonance EP! If we burn it on the north Hound, the south Plinth drops.',
      },
      {
        speaker: 'VAEL',
        speakerName: 'Elder Warden Vael',
        roleLabel: 'Camp Mentor',
        text: 'Look for the true bottleneck first. Which ability solves a threat for zero Energy, freeing your single EP to solve the other?',
      },
    ],
    mentorDebriefQuote:
      'When resources are tight, brute-force spending fails. Identifying the single tightest bottleneck—EP—turned one point into two solved lanes.',
    howItWorks:
      'Every turn has three hard ceilings: 1 move per unit, 1 action per unit, and your shared EP pool. Solving one threat with a 0-EP push or Conduit step multiplies the value of your remaining EP.',
    campaignTransferTip:
      'In Campaign battles, check your EP ceiling and Fortification budget before planning flashy 1-EP combos that leave you exposed on Turn 2.',
    mission: {
      id: 'drill-01',
      sectorCode: 'Drill 01',
      title: 'The Dry Conduit',
      subtitle: 'Chapter I · Systems Thinking',
      briefing:
        'EP is your binding constraint. Pair a free 0-EP push with your 1-EP strike and step onto the Conduit.',
      operationType: 'DEFENSE',
      terrainTemplateId: 'sunpetal-reach',
      totalTurns: 2,
      startingEp: 1,
      clanId: 'CINDER_PACK',
      abilityTags: ['binding_constraint'],
      terrainRows: [
        '....M...',
        '.S..M...',
        '...C....',
        '........',
        '.S..B...',
        '........',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 1 },
        { unitClass: 'LYNX', x: 2, y: 4 },
        { unitClass: 'KESTREL', x: 0, y: 2 },
      ],
      initialEnemies: [
        { unitClass: 'HOUND', x: 3, y: 1, clanId: 'CINDER_PACK' },
        { unitClass: 'HOUND', x: 3, y: 4, clanId: 'CINDER_PACK' },
      ],
      reinforcements: [],
    },
  },
  {
    id: 'drill-02',
    order: 2,
    chapter: 1,
    chapterTitle: 'Chapter I · Systems & Vectors',
    abilityTag: 'second_order',
    modelName: 'Second-Order Thinking',
    title: '02 · The Twin Sparks',
    subtitle: 'Trace What Happens Next',
    coreConcept:
      'First-order thinking only asks "What happens right now?" Second-order thinking traces the chain reaction that follows—how people, incentives, and systems respond one and two steps later.',
    keyQuestion: 'And then what happens after the immediate result?',
    realLifeApplication:
      'If a company pays support agents strictly for closing tickets quickly (first-order: faster closures), agents start splitting issues into tiny tickets and rushing answers—spiking repeat bugs and customer churn (second-order). Good engineers and leaders trace downstream ripple effects before acting.',
    commonPitfall:
      'Stopping your analysis as soon as an action looks good on step one.',
    storyHook:
      'Armored siege enemies line up beside a Volatile Sunpetal Pod and an Ancient Monolith.',
    tacticalGoal: 'Clear the attackers while defending the central Sanctuary Plinth.',
    tacticalClue:
      'Direct attacks bounce off armor. Push the Hound into the Volatile Pod (+ blast) or slam the Tortoise into the Monolith to shift its ranged target.',
    preDialogue: [
      {
        speaker: 'TARIN',
        speakerName: 'Tarin',
        roleLabel: 'Kestrel Scout',
        text: 'That Bastion Tortoise shrugs off light hits, and the Hound beside the Volatile Pod is already primed to strike.',
      },
      {
        speaker: 'SORA',
        speakerName: 'Sora',
        roleLabel: 'Lynx Warden',
        text: 'Don’t just count the first hit. Trace where the knockback lands, what explodes next, and where the enemy’s aim shifts afterward.',
      },
    ],
    mentorDebriefQuote:
      'First-order players hit the nearest HP bar; second-order players move pieces so collisions, pod blasts, and shifted enemy aims do the heavy lifting.',
    howItWorks:
      'Pushing a unit moves its telegraphed target by the exact same offset AND triggers armor-piercing collision damage (+2 into Monoliths, chain blast on Volatile Pods).',
    campaignTransferTip:
      'Always hover targetable enemies to inspect the orange push arrow before firing—one nudge often cancels an attack AND kills an adjacent foe.',
    mission: {
      id: 'drill-02',
      sectorCode: 'Drill 02',
      title: 'The Twin Sparks',
      subtitle: 'Chapter I · Second-Order Thinking',
      briefing:
        'Chain a knockback into the Volatile Pod and Monolith to trigger armor-piercing blasts.',
      operationType: 'DEFENSE',
      terrainTemplateId: 'sunpetal-reach',
      totalTurns: 2,
      startingEp: 2,
      clanId: 'CINDER_PACK',
      abilityTags: ['second_order'],
      terrainRows: [
        '........',
        '....P...',
        '.S..M...',
        '........',
        '...C.B..',
        '........',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 1 },
        { unitClass: 'LYNX', x: 2, y: 3 },
        { unitClass: 'KESTREL', x: 0, y: 2 },
      ],
      initialEnemies: [
        { unitClass: 'HOUND', x: 3, y: 1, clanId: 'CINDER_PACK' },
        { unitClass: 'TORTOISE', x: 4, y: 3, clanId: 'STONEHIDE_BASTION' },
      ],
      reinforcements: [],
    },
  },
  {
    id: 'drill-03',
    order: 3,
    chapter: 1,
    chapterTitle: 'Chapter I · Systems & Vectors',
    abilityTag: 'opportunity_cost',
    modelName: 'Opportunity Cost',
    title: '03 · One Action, Two Fronts',
    subtitle: 'Compare Next-Best Alternative',
    coreConcept:
      'Because time, energy, and money are finite, the true cost of any choice is not its sticker price—it is the value of the best alternative you had to pass up to take it.',
    keyQuestion: 'If I spend this hour, dollar, or action here, what better move becomes impossible?',
    realLifeApplication:
      'Spending three weeks building a low-impact feature does not just cost developer hours—it costs the customer retention you forfeited by delaying a core reliability fix. Even "free" commitments carry an opportunity cost equal to your best alternative use of that time.',
    commonPitfall:
      'Judging an option in isolation ("Is this useful?") instead of comparing it against what it crowds out.',
    storyHook:
      'During an Outpost Breach, a retreating Drone tempts Kael south while the Relay Beacons sit north and east.',
    tacticalGoal: 'Shatter both Enemy Relay Beacons within 2 turns.',
    tacticalClue:
      'Every unit gets only 1 action per turn. Ignoring the bait Drone to focus damage and collisions directly onto the Beacons wins the breach cleanly.',
    preDialogue: [
      {
        speaker: 'KAEL',
        speakerName: 'Kael',
        roleLabel: 'Ailurus Strider',
        text: 'That Prism Drone on the bottom flank is wounded—I could chase it down in one dash!',
      },
      {
        speaker: 'VAEL',
        speakerName: 'Elder Warden Vael',
        roleLabel: 'Camp Mentor',
        text: 'And what does chasing it cost you? Every action spent on a side skirmish is an action stolen from shattering the Beacons before dawn.',
      },
    ],
    mentorDebriefQuote:
      'Every click has an invisible price tag: the best alternative move you gave up. Disciplined Wardens measure actions by objective impact, not easy kills.',
    howItWorks:
      'Because each unit acts once per turn, spending an attack on a non-critical target can forfeit lethal damage on the actual win condition.',
    campaignTransferTip:
      'On Assault, Vault Heist, and Council selection, ask what you sacrifice by picking an action or front—not just what you gain.',
    mission: {
      id: 'drill-03',
      sectorCode: 'Drill 03',
      title: 'One Action, Two Fronts',
      subtitle: 'Chapter I · Opportunity Cost',
      briefing:
        'Shatter both Relay Beacons in 2 turns. Ignore bait targets that cost you objective tempo.',
      operationType: 'ASSAULT',
      terrainTemplateId: 'outpost-breach',
      totalTurns: 2,
      startingEp: 3,
      clanId: 'PRISM_AERIE',
      abilityTags: ['opportunity_cost'],
      terrainRows: [
        '.....M.E',
        '.C......',
        '....P...',
        '........',
        '.C...M.E',
        '........',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 3, y: 0 },
        { unitClass: 'LYNX', x: 3, y: 4 },
        { unitClass: 'KESTREL', x: 2, y: 2 },
      ],
      initialEnemies: [
        { unitClass: 'DRONE', x: 1, y: 5, clanId: 'PRISM_AERIE' },
        { unitClass: 'HOUND', x: 5, y: 2, clanId: 'PRISM_AERIE' },
      ],
      reinforcements: [],
    },
  },
  {
    id: 'drill-04',
    order: 4,
    chapter: 2,
    chapterTitle: 'Chapter II · Risk & Forecast',
    abilityTag: 'inversion',
    modelName: 'Inversion',
    title: '04 · Where the Breach Begins',
    subtitle: 'Name How the Plan Could Fail',
    coreConcept:
      'Instead of only brainstorming how to win, flip the problem backward: identify every path that guarantees failure, then block those catastrophic failure modes first.',
    keyQuestion: 'If this plan failed completely, what caused it—and how do we remove that risk?',
    realLifeApplication:
      'Before launching critical software or expeditions, teams run a "pre-mortem": assume the launch already failed six months from now and list why (untested rollback, single point of failure, exhausted cash). Preventing ruin beats chasing clever upside.',
    commonPitfall:
      'Planning only for the best-case scenario while leaving obvious single points of failure exposed.',
    storyHook:
      'A fragile Sanctuary Plinth sits along a narrow causeway flanked by Abyssal Chasms.',
    tacticalGoal: 'Hold the lone Sanctuary Plinth through Turn 2.',
    tacticalClue:
      'Ask how you lose on Turn 1: if the Hound strikes the Plinth or pushes a defender into a Chasm, you lose. Drop foes into the Chasms and stay off bridge edges!',
    preDialogue: [
      {
        speaker: 'VAEL',
        speakerName: 'Elder Warden Vael',
        roleLabel: 'Camp Mentor',
        text: 'Stop asking how your plan succeeds. Ask: how could a single enemy flanker destroy us this turn?',
      },
      {
        speaker: 'SORA',
        speakerName: 'Sora',
        roleLabel: 'Lynx Warden',
        text: 'One unblocked Hound strike breaks the Plinth—or knocks Kael straight into the Abyssal Chasm behind him.',
      },
    ],
    mentorDebriefQuote:
      'Inversion starts by spotting your single point of failure first. Once you eliminate the ways to lose, victory follows naturally.',
    howItWorks:
      'Before choosing an aggressive play, scan enemy telegraphs for instant loss conditions: Plinth lethal hits, Chasm knockbacks against your squad, or unshielded single Plinths.',
    campaignTransferTip:
      'During Prebase setup, invert the enemy Clan Profile: ask which edge they love rushing (60% flank vs 70% center) and block that failure path first.',
    mission: {
      id: 'drill-04',
      sectorCode: 'Drill 04',
      title: 'Where the Breach Begins',
      subtitle: 'Chapter II · Inversion',
      briefing:
        'Eliminate the instant loss paths: protect the lone Plinth and pitch siege foes into the Abyssal Chasms.',
      operationType: 'DEFENSE',
      terrainTemplateId: 'shattered-causeway',
      totalTurns: 2,
      startingEp: 2,
      clanId: 'STONEHIDE_BASTION',
      abilityTags: ['inversion'],
      terrainRows: [
        '..XX....',
        '....X...',
        '.S......',
        '....X...',
        '..XX..B.',
        '........',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 2 },
        { unitClass: 'LYNX', x: 2, y: 3 },
        { unitClass: 'KESTREL', x: 0, y: 2 },
      ],
      initialEnemies: [
        { unitClass: 'HOUND', x: 3, y: 2, clanId: 'CINDER_PACK' },
        { unitClass: 'TORTOISE', x: 4, y: 2, clanId: 'STONEHIDE_BASTION' },
      ],
      reinforcements: [],
    },
  },
  {
    id: 'drill-05',
    order: 5,
    chapter: 2,
    chapterTitle: 'Chapter II · Risk & Forecast',
    abilityTag: 'causal_reasoning',
    modelName: 'Causal Reasoning',
    title: '05 · The Two-Turn Bet',
    subtitle: 'Judge Cause & Effect',
    coreConcept:
      'Seeing two events happen together is correlation; causal reasoning isolates the exact mechanism driving an outcome and makes falsifiable predictions beforehand to test your model.',
    keyQuestion: 'What exact mechanism produces this effect, and what specific outcome should I predict before testing?',
    realLifeApplication:
      'When signups jump on the same day you tweak a button and launch a promo, intuition credits the button. Writing down explicit forecasts before an A/B experiment—or tracking whether actual results match your expected mechanism—prevents false confidence and superstition.',
    commonPitfall:
      'Explaining outcomes backward ("It worked, so my theory was right") instead of predicting results forward.',
    storyHook:
      'Tarin sets a live forecast challenge: resolve your turn, then wager on the exact Plinth HP and enemies left standing.',
    tacticalGoal: 'Survive Turn 2 AND score 0 Forecast Error before ending Turn 1.',
    tacticalClue:
      'Count remaining dashed red threat lines after your pushes! Any threat still aimed at a Plinth subtracts its attack damage from total Plinth HP.',
    requiresForecast: true,
    preDialogue: [
      {
        speaker: 'TARIN',
        speakerName: 'Tarin',
        roleLabel: 'Kestrel Scout',
        text: 'Lucky outcomes hide sloppy plans. Lock in your exact prediction before ending Turn 1—let’s see if your mental model matches the board.',
      },
      {
        speaker: 'KAEL',
        speakerName: 'Kael',
        roleLabel: 'Ailurus Strider',
        text: 'If we trace every threat line, armor point, and push offset cleanly, we earn +1 Bonus EP right after enemy resolution.',
      },
    ],
    mentorDebriefQuote:
      'Explicit forecasting turns vague intuition into testable cause and effect. Whenever your forecast diverges, you immediately spot which interaction you misread.',
    howItWorks:
      'Forecasting forces you to verify every surviving enemy telegraph, Plinth shield, and Blossom armor tile before hitting End Turn—building deterministic foresight.',
    campaignTransferTip:
      'Use the Forecast wager in Campaign whenever you have calculated enemy damage down to zero—exact predictions grant +1 EP and +1 Sunpetal.',
    mission: {
      id: 'drill-05',
      sectorCode: 'Drill 05',
      title: 'The Two-Turn Bet',
      subtitle: 'Chapter II · Causal Reasoning',
      briefing:
        'Execute Turn 1, forecast the exact post-enemy Plinth HP & surviving foes, and collect your bonus EP.',
      operationType: 'DEFENSE',
      terrainTemplateId: 'prism-terraces',
      totalTurns: 2,
      startingEp: 2,
      clanId: 'PRISM_AERIE',
      abilityTags: ['causal_reasoning'],
      terrainRows: [
        '.....M..',
        '.S..C...',
        '....X...',
        '.B......',
        '.S..M...',
        '........',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 1 },
        { unitClass: 'LYNX', x: 2, y: 4 },
        { unitClass: 'KESTREL', x: 0, y: 3 },
      ],
      initialEnemies: [
        { unitClass: 'HOUND', x: 4, y: 1, clanId: 'PRISM_AERIE' },
        { unitClass: 'DRONE', x: 6, y: 4, clanId: 'PRISM_AERIE' },
      ],
      reinforcements: [],
    },
  },
  {
    id: 'drill-06',
    order: 6,
    chapter: 2,
    chapterTitle: 'Chapter II · Risk & Forecast',
    abilityTag: 'margin_of_safety',
    modelName: 'Margin of Safety',
    title: '06 · Buffer Against the Storm',
    subtitle: 'Size a Margin of Safety',
    coreConcept:
      'Because forecasts and measurements always carry hidden uncertainty, durable plans build spare reserve capacity beyond the bare minimum needed for normal conditions.',
    keyQuestion: 'If my estimate is off by 30%, does the plan survive cleanly or collapse?',
    realLifeApplication:
      'Bridge engineers design spans to carry multiples of expected traffic weight; investors insist on buying well below estimated intrinsic value (Benjamin Graham); households hold 3–6 months of cash runway. Redundancy is not waste—it is protection against reality.',
    commonPitfall:
      'Operating at 100% capacity with zero slack so one unexpected delay or shock triggers cascading failure.',
    storyHook:
      'The Abyssal Storm Ring is closing inward while your wounded constructs face hungry Hounds.',
    tacticalGoal: 'Outlast and defeat all rivals inside the shrinking Crucible Ring.',
    tacticalClue:
      'Don’t stand on CLOSING warning tiles! Use Sunpetal Grove (+1 Armor/+1 HP) and Sora’s heal/shields as your buffer while shoving Hounds into ACTIVE storm tiles (-2 dmg).',
    preDialogue: [
      {
        speaker: 'SORA',
        speakerName: 'Sora',
        roleLabel: 'Lynx Warden',
        text: 'One stray storm tick or Ember blast drops a glass-cannon squad. Leave no room for error and the ring finishes us.',
      },
      {
        speaker: 'VAEL',
        speakerName: 'Elder Warden Vael',
        roleLabel: 'Camp Mentor',
        text: 'Size a buffer for being wrong. Grove armor, Shields, and spare EP buy you the margin to survive surprises.',
      },
    ],
    mentorDebriefQuote:
      'A plan that only works if every single guess is perfect is brittle. Margin of safety—shields, Blossom cover, and spare EP—absorbs shocks without collapse.',
    howItWorks:
      'Active Abyssal Storm tiles deal 2 armor-piercing damage at turn end or on push-in, while Shields absorb an entire storm hit or attack cleanly.',
    campaignTransferTip:
      'In Campaign, keep Garrison higher than neighboring Threat and reserve at least 1 Shield or EP buffer when facing unknown waves.',
    mission: {
      id: 'drill-06',
      sectorCode: 'Drill 06',
      title: 'Buffer Against the Storm',
      subtitle: 'Chapter II · Margin of Safety',
      briefing:
        'Use Blossom healing, shields, and storm-ring positioning to defeat rivals inside the Crucible.',
      operationType: 'BATTLE_ROYALE',
      terrainTemplateId: 'crucible-ring',
      totalTurns: 3,
      startingEp: 3,
      clanId: 'CINDER_PACK',
      abilityTags: ['margin_of_safety'],
      terrainRows: [
        'X......X',
        '..B..B..',
        '..C..M..',
        '..M..B..',
        '....C...',
        'X......X',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 2 },
        { unitClass: 'LYNX', x: 2, y: 3 },
        { unitClass: 'KESTREL', x: 1, y: 1 },
      ],
      initialEnemies: [
        { unitClass: 'HOUND', x: 5, y: 2, clanId: 'CINDER_PACK' },
        { unitClass: 'HOUND', x: 5, y: 4, clanId: 'CINDER_PACK' },
      ],
      reinforcements: [],
    },
  },
  {
    id: 'drill-07',
    order: 7,
    chapter: 3,
    chapterTitle: 'Chapter III · Triage & Adaptation',
    abilityTag: 'pareto',
    modelName: 'Pareto Principle',
    title: '07 · Save One Root',
    subtitle: 'Decide What Matters Most',
    coreConcept:
      'Causes and results are rarely distributed equally—in most systems, roughly 20% of inputs generate 80% of outcomes. Smart triage concentrates energy on the decisive few rather than treating all tasks equally.',
    keyQuestion: 'Which small fraction of actions actually decides whether we win or lose?',
    realLifeApplication:
      'In software reliability, fixing the top 10% of root crash patterns often resolves 80% of user outages. In busy teams, polishing low-impact details while the core product stalls feels productive—effective leaders deliberately sacrifice trivial wins to guarantee the decisive objective.',
    commonPitfall:
      'Spreading effort evenly across everything ("false equality") and failing on the one thing that mattered.',
    storyHook:
      'Two Sanctuary Plinths are besieged simultaneously—but you only need ONE standing at Turn 2 to hold the territory.',
    tacticalGoal: 'End Turn 2 with at least one Sanctuary Plinth standing.',
    tacticalClue:
      'Triage! The North Plinth faces overwhelming force—if saving both spreads your squad too thin, fortify and clear the South Plinth completely so one root survives unharmed.',
    preDialogue: [
      {
        speaker: 'KAEL',
        speakerName: 'Kael',
        roleLabel: 'Ailurus Strider',
        text: 'Three enemies are swarming both Plinths! We can’t stop every single strike at once!',
      },
      {
        speaker: 'VAEL',
        speakerName: 'Elder Warden Vael',
        roleLabel: 'Camp Mentor',
        text: 'Then stop trying to save everything equally. The win rule only demands ONE Plinth survive—pour 80% of your power into securing the decisive one.',
      },
    ],
    mentorDebriefQuote:
      'Trying to save 100% of every asset often loses 100% of the board. Pareto triage concentrates force on the vital few targets that actually decide survival.',
    howItWorks:
      'Defense victories require at least 1 surviving Sanctuary Plinth. Sacrificing a doomed outer Plinth to lock down the healthy one turns hopeless fights into clean wins.',
    campaignTransferTip:
      'At the Campaign Council, you can only deploy to 1 of 3 fronts. Let high-Garrison holdings defend themselves while you rescue the decisive front.',
    mission: {
      id: 'drill-07',
      sectorCode: 'Drill 07',
      title: 'Save One Root',
      subtitle: 'Chapter III · Pareto Principle',
      briefing:
        'Concentrate your defense on the high-leverage Plinth instead of splitting actions across a doomed lane.',
      operationType: 'DEFENSE',
      terrainTemplateId: 'heart-of-grove',
      totalTurns: 2,
      startingEp: 2,
      clanId: 'STONEHIDE_BASTION',
      abilityTags: ['pareto'],
      terrainRows: [
        'S.......',
        '..M.....',
        '...B....',
        '........',
        'S..C.M..',
        '........',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 2, y: 4 },
        { unitClass: 'LYNX', x: 1, y: 4 },
        { unitClass: 'KESTREL', x: 1, y: 2 },
      ],
      initialEnemies: [
        { unitClass: 'TORTOISE', x: 1, y: 0, clanId: 'STONEHIDE_BASTION' },
        { unitClass: 'HOUND', x: 3, y: 0, clanId: 'STONEHIDE_BASTION' },
        { unitClass: 'HOUND', x: 3, y: 4, clanId: 'STONEHIDE_BASTION' },
      ],
      reinforcements: [],
    },
  },
  {
    id: 'drill-08',
    order: 8,
    chapter: 3,
    chapterTitle: 'Chapter III · Triage & Adaptation',
    abilityTag: 'ooda',
    modelName: 'OODA Loop',
    title: '08 · Shifting Signals',
    subtitle: 'Update After Feedback',
    coreConcept:
      'Coined by strategist John Boyd, the OODA Loop (Observe, Orient, Decide, Act) is a rapid feedback cycle: update your mental map the moment new facts arrive rather than clinging to a stale script.',
    keyQuestion: 'What changed just now, and how should my plan adapt faster than the situation shifts?',
    realLifeApplication:
      'During live production outages, emergency medicine, or competitive markets, rigid multi-step plans fail the instant assumptions break. Great responders inspect live telemetry (Observe), update their diagnosis (Orient), ship a focused fix (Decide & Act), and loop immediately.',
    commonPitfall:
      'Stubbornly forcing Plan A after reality has already invalidated its core premise.',
    storyHook:
      'Hollow Court forces contest Control Zones A, B, and C while a Turn 2 flank wave shifts which sector is safe.',
    tacticalGoal: 'Control all 3 Zones immediately, or hold more Zones than foes after Turn 2.',
    tacticalClue:
      'Observe Turn 1 positions, claim two Zones, then Orient & Decide quickly when Turn 2 reinforcements drop onto the contested flank.',
    preDialogue: [
      {
        speaker: 'ENVOY',
        speakerName: 'Hollow Envoy',
        roleLabel: 'Simulation Construct',
        text: 'Even a perfect Turn 1 script breaks when the board shifts beneath you on Turn 2. How fast can you re-orient?',
      },
      {
        speaker: 'TARIN',
        speakerName: 'Tarin',
        roleLabel: 'Kestrel Scout',
        text: 'Watch the edge wave markers! Claim open Zones early, then pivot onto whichever Zone the Turn 2 flankers contest.',
      },
    ],
    mentorDebriefQuote:
      'Observe, Orient, Decide, Act—then repeat the loop faster than your rival. Static scripts break; rapid re-orientation wins multi-turn engagements.',
    howItWorks:
      'Zone Control flips whenever a unit finishes moving or is displaced onto Zones A, B, or C. Watch incoming wave warnings to intercept enemy zone steals before they resolve.',
    campaignTransferTip:
      'Against the Hollow Court in Act III, they adapt to your last 3 defenses—update your fortifications and tactics every season so they never lock onto a pattern.',
    mission: {
      id: 'drill-08',
      sectorCode: 'Drill 08',
      title: 'Shifting Signals',
      subtitle: 'Chapter III · OODA Loop',
      briefing:
        'Capture Zones A·B·C and adapt on Turn 2 when flank reinforcements contest the relay.',
      operationType: 'ZONE_CONTROL',
      terrainTemplateId: 'tri-sector-relay',
      totalTurns: 2,
      startingEp: 3,
      clanId: 'HOLLOW_COURT',
      abilityTags: ['ooda'],
      terrainRows: [
        '........',
        '.1..M...',
        '..B...C.',
        '...2....',
        '....3...',
        '........',
      ],
      playerSpawns: [
        { unitClass: 'AILURUS', x: 0, y: 1 },
        { unitClass: 'LYNX', x: 1, y: 3 },
        { unitClass: 'KESTREL', x: 2, y: 4 },
      ],
      initialEnemies: [
        { unitClass: 'HOUND', x: 5, y: 3, clanId: 'HOLLOW_COURT' },
        { unitClass: 'DRONE', x: 6, y: 1, clanId: 'HOLLOW_COURT' },
      ],
      reinforcements: [
        {
          turn: 2,
          spawns: [{ unitClass: 'HOUND', x: 6, y: 4, clanId: 'HOLLOW_COURT' }],
        },
      ],
    },
  },
];
