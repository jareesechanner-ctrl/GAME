export type GameScreenState =
  | 'TITLE_MENU'
  | 'CAMPAIGN_MAP'
  | 'COUNCIL'
  | 'RECON'
  | 'KENNEL'
  | 'PREBASE'
  | 'PLAYING'
  | 'PAUSED'
  | 'DEBRIEF'
  | 'SPOILS'
  | 'TRIAL_HUB'
  | 'BASE_CAMP'
  | 'VICTORY'
  | 'DEFEAT';

export type CampaignSubView =
  | 'MAP'
  | 'WILLOWS_END'
  | 'HEADQUARTERS'
  | 'DECREES'
  | 'RELATIONS'
  | 'COUNCIL'
  | 'RECON'
  | 'SPOILS'
  | 'EPILOGUE';

export type Difficulty = 'Standard' | 'Veteran';

export type Faction = 'PLAYER' | 'ENEMY';

export type OperationType =
  | 'DEFENSE'
  | 'ASSAULT'
  | 'CAPTURE_FLAG'
  | 'ZONE_CONTROL'
  | 'BATTLE_ROYALE'
  | 'ESCORT_CONVOY';

export type StrikeDoctrine =
  | 'AMBUSH_MINES'
  | 'VANGUARD_SURGE'
  | 'SABOTAGE_VOLLEY';

export type TerrainType =
  | 'PLAIN'
  | 'BLOSSOM'
  | 'THICKET'
  | 'HIGH_GROUND'
  | 'MONOLITH'
  | 'CONDUIT'
  | 'SHRINE'
  | 'CHASM'
  | 'BEACON'
  | 'VOLATILE_POD'
  | 'FLAG_PEDESTAL'
  | 'EXTRACT_ZONE'
  | 'ZONE_A'
  | 'ZONE_B'
  | 'ZONE_C';

export type TrapType = 'EMBER_MINE' | 'ROOT_SNARE';

export type PlayerUnitClass =
  | 'AILURUS'
  | 'LYNX'
  | 'KESTREL'
  | 'MOSSBACK'
  | 'BADGER'
  | 'OWL';
export type EnemyUnitClass = 'HOUND' | 'TORTOISE' | 'DRONE';
export type UnitClass = PlayerUnitClass | EnemyUnitClass;

export type ClanId =
  | 'SUNPETAL_KIN'
  | 'CINDER_PACK'
  | 'PRISM_AERIE'
  | 'STONEHIDE_BASTION'
  | 'HOLLOW_COURT'
  | 'ROOTWRIGHT_GUILD'
  | 'SUNKEN_LANTERNS'
  | 'DRIFT_WEAVERS';

export type AbilityTag =
  | 'binding_constraint'
  | 'opportunity_cost'
  | 'second_order'
  | 'inversion'
  | 'causal_reasoning'
  | 'margin_of_safety'
  | 'pareto'
  | 'ooda';

export interface GridCoord {
  x: number;
  y: number;
}

export type EnvironmentEffect = 'BARRIER' | 'IGNITE' | 'GALE';

export interface AbilitySpec {
  id: string;
  name: string;
  epCost: number;
  minRange: number;
  maxRange: number;
  damage: number;
  pushDistance: number;
  pullDistance?: number;
  placeTrap?: TrapType;
  environmentEffect?: EnvironmentEffect;
  healAmount?: number;
  shieldShrine?: boolean;
  lineOfSightRequired?: boolean;
  ignoreArmor?: boolean;
  markTarget?: boolean;
  aoeAdjacentCaster?: boolean;
  aoeHealShield?: boolean;
  description: string;
}

export type BossId = 'CINDER_ALPHA' | 'PRISM_ARCHON' | 'HOLLOW_ARBITER';
export type BossSplashPattern = 'LINE_3' | 'CROSS_4' | 'NOVA_8';

export interface EnemyIntent {
  targetX: number;
  targetY: number;
  damage: number;
  pushDistance: number;
  label: string;
  splashCoords?: GridCoord[];
}

export interface Unit {
  id: string;
  companionId?: string;
  name: string;
  pilotName: string;
  unitClass: UnitClass;
  faction: Faction;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  armor: number;
  shielded?: boolean;
  carryingFlag?: boolean;
  moveRange: number;
  hasMoved: boolean;
  hasActed: boolean;
  abilities: AbilitySpec[];
  intent?: EnemyIntent | null;
  marked?: boolean;
  rooted?: boolean;
  isWild?: boolean;
  isPrize?: boolean;
  isConvoy?: boolean;
  isBoss?: boolean;
  bossId?: BossId;
  bossTitle?: string;
  bossPhaseTriggered?: boolean;
  splashPattern?: BossSplashPattern;
  clanId?: ClanId;
  voiceLabel?: string;
}

export type SectorMutatorId =
  | 'ASH_WINDS'
  | 'OVERCHARGED_CONDUITS'
  | 'SHIFTING_RIFT_TILES'
  | 'BLOOM_SPORE_SURGE'
  | 'SOLAR_FLARE';

export type TileHazardWarning =
  | 'ASH_SQUALL'
  | 'CONDUIT_SURGE'
  | 'RIFT_OPEN'
  | 'SPORE_POD';

export interface Tile {
  x: number;
  y: number;
  terrain: TerrainType;
  shrineHp?: number;
  shrineMaxHp?: number;
  shrineShielded?: boolean;
  beaconHp?: number;
  beaconMaxHp?: number;
  hasFlag?: boolean;
  zoneOwner?: Faction | 'NEUTRAL';
  stormState?: 'SAFE' | 'WARNING' | 'ACTIVE';
  hazardWarning?: TileHazardWarning;
  tempRiftOpened?: boolean;
  fireTurns?: number;
  hex?: true;
  trap?: TrapType;
  trapOwner?: Faction;
}

export interface FloatingPopup {
  id: string;
  x: number;
  y: number;
  text: string;
  tone: 'damage' | 'heal' | 'push' | 'shield' | 'destroy';
}

export type BanterTrigger =
  | 'PREBASE_DEPLOY'
  | 'CRITICAL_ATTACK'
  | 'TAKING_DAMAGE'
  | 'SUPPORT_OR_TRAP';

export interface UnitBanterBubble {
  id: string;
  unitId: string;
  x: number;
  y: number;
  text: string;
  faction: Faction;
  trigger: BanterTrigger;
  speakerLabel: string;
}

export interface CombatEvent {
  id: string;
  turn: number;
  text: string;
  tone: 'neutral' | 'player' | 'enemy' | 'objective' | 'success';
}

export type BattleStoryTrigger = 'TURN_1' | 'TURN_2' | 'BOSS_HALF_HP' | 'OBJECTIVE_SHIFT' | 'VICTORY';

export interface BattleStoryBeat {
  id: string;
  trigger: BattleStoryTrigger;
  speakerName: string;
  roleLabel: string;
  portraitType: 'KAEL' | 'SORA' | 'TARIN' | 'VAEL' | 'ENVOY' | BossId;
  line: string;
}

export interface WaveSpawnItem {
  unitClass: EnemyUnitClass;
  x: number;
  y: number;
  isWild?: boolean;
  isPrize?: boolean;
  isBoss?: boolean;
  bossId?: BossId;
  clanId?: ClanId;
}

export interface WaveSpawn {
  turn: number;
  spawns: WaveSpawnItem[];
}

export type ObjectiveShiftKind =
  | 'EMERGENCY_CONVOY_RESCUE'
  | 'CORE_EJECTION_EXTRACT'
  | 'CONVOY_AMBUSH_REROUTE'
  | 'ZONE_SURGE_ESCALATION';

export interface ObjectiveShiftSpec {
  id: string;
  triggerTurn: number;
  kind: ObjectiveShiftKind;
  title: string;
  announcement: string;
  speakerName: string;
  roleLabel: string;
  portraitType: BattleStoryBeat['portraitType'];
  nextOperationType?: OperationType;
  spawnConvoyAt?: GridCoord;
  openExtractCoords?: GridCoord[];
  dropFlagAt?: GridCoord;
  extraSpawns?: WaveSpawnItem[];
}

export interface MissionConfig {
  id: string;
  sectorCode: string;
  title: string;
  subtitle: string;
  briefing: string;
  operationType?: OperationType;
  terrainTemplateId?: string;
  hexGrid?: true;
  mutatorId?: SectorMutatorId;
  totalTurns: number;
  startingEp: number;
  terrainRows: string[];
  playerSpawns: Array<{
    unitClass: PlayerUnitClass;
    x: number;
    y: number;
    extraAbility?: AbilitySpec;
  }>;
  escortConvoySpawn?: GridCoord;
  objectiveShift?: ObjectiveShiftSpec;
  initialEnemies: WaveSpawnItem[];
  reinforcements: WaveSpawn[];
  clanId?: ClanId;
  abilityTags?: AbilityTag[];
  isBossEncounter?: boolean;
  bossId?: BossId;
  bossRewardSummary?: string;
  storyBeats?: BattleStoryBeat[];
}

export interface MoveSnapshot {
  units: Unit[];
  tiles: Tile[][];
  ep: number;
  collisionsTriggered: number;
  enemiesDefeated: number;
}

// --- Clan Profiles ---
export interface ApproachWeight {
  label: string;
  weight: number;
}

export interface ClanProfile {
  id: ClanId;
  name: string;
  style: string;
  actIntro: string;
  primaryColor: string;
  secondaryColor: string;
  unitPool: EnemyUnitClass[];
  approachWeights: ApproachWeight[];
  waveTimingLabel: string;
  targetPriorityLabel: string;
  counterHabit: string;
  counterLesson: string;
}

// --- Recon & Prebase ---
export interface ReconState {
  tier1Units: boolean;
  tier2Weights: boolean;
  tier3Timing: boolean;
  tier4CounterHabit: boolean;
}

export interface PrebasePlan {
  fortificationBudget: number;
  spentPoints: number;
  shieldedShrineCoords: GridCoord[];
  monolithCoords: GridCoord[];
  emberMineCoords: GridCoord[];
  rootSnareCoords: GridCoord[];
  strikeDoctrine?: StrikeDoctrine | null;
  playerPositions: Record<string, GridCoord>;
}

// --- Forecast & Debrief ---
export interface TurnForecast {
  turn: number;
  predictedPlinthHp: number;
  predictedEnemiesRemaining: number;
  actualPlinthHp?: number;
  actualEnemiesRemaining?: number;
}

export interface SolverPlanResult {
  bestPlinthHp: number;
  bestKills: number;
  bestActionSummary: string;
  dominatedNotes: string[];
  failureModes: string[];
  worstCasePlinthLoss: number;
}

export interface DefenseHistoryEntry {
  season: number;
  shieldsPlaced: number;
  monolithsPlaced: number;
  groveEndCount: number;
  conduitEndCount: number;
  dominantCounterTag: 'SHIELDS' | 'MONOLITHS' | 'GROVE_COVER';
}

// --- Territory Campaign ---
export type TerritoryStatus = 'OWNED' | 'CONTESTED' | 'THREATENED' | 'LOST';

export interface TerritoryNode {
  id: string;
  name: string;
  act: 1 | 2 | 3;
  xPct: number;
  yPct: number;
  clanId: ClanId;
  terrainTemplateId: string;
  terrainLabel: string;
  mutatorId?: SectorMutatorId;
  status: TerritoryStatus;
  sunpetalYield: number;
  shardYield: number;
  garrison: number;
  threat: number;
  hasWildConstruct?: boolean;
  hasPrizeConstruct?: boolean;
}

export interface CouncilFront {
  territoryId: string;
  clanId: ClanId;
  operationType: OperationType;
  terrainTemplateId: string;
  terrainLabel: string;
  mutatorId?: SectorMutatorId;
  sunpetalYield: number;
  shardYield: number;
  threat: number;
  seed: number;
  storyHook: string;
  isBossFront?: boolean;
  bossId?: BossId;
  bossTitle?: string;
  bossRewardSummary?: string;
  hasObjectiveShift?: boolean;
}

// --- Kennel, Bond & Breeding ---
export interface BondPerkChoice {
  level: number;
  optionA: {
    id: string;
    label: string;
    effectSummary: string;
    hpBonus?: number;
    moveBonus?: number;
    armorBonus?: number;
    damageBonus?: number;
    pushBonus?: number;
  };
  optionB: {
    id: string;
    label: string;
    effectSummary: string;
    hpBonus?: number;
    moveBonus?: number;
    armorBonus?: number;
    damageBonus?: number;
    pushBonus?: number;
  };
}

export type VoiceVariant = 'Standard' | 'Kinetic' | 'Bulwark' | 'Spotter';

export type ConstructGrowthStage = 1 | 2 | 3;

export interface CompanionRecord {
  id: string;
  name: string;
  pilotName: string;
  unitClass: PlayerUnitClass;
  family: 'Feline' | 'Mustelid' | 'Avian' | 'Chelonian';
  bondLevel: number;
  growthStage?: ConstructGrowthStage;
  battlesFought?: number;
  selectedPerks: Record<number, 'A' | 'B'>;
  baseHp: number;
  baseMove: number;
  baseArmor: number;
  voice: VoiceVariant;
  cooldownSeasons: number;
  origin: 'Starter' | 'Tamed' | 'Prize' | 'Bred' | 'BossClaim' | 'Adopted' | 'GuildRecruit';
  recruitedClan?: ClanId;
  slotChoices?: Partial<Record<0 | 1 | 2, 'DEFAULT' | 'ALT'>>;
}

export interface AdoptionCandidate {
  id: string;
  name: string;
  pilotName: string;
  unitClass: PlayerUnitClass;
  family: CompanionRecord['family'];
  clanId: ClanId;
  voice: VoiceVariant;
  baseHp: number;
  baseMove: number;
  baseArmor: number;
  costSunpetals: number;
  minSeason: number;
  storyBlurb: string;
}

export interface HearthEncounterChoice {
  id: string;
  label: string;
  effectSummary: string;
  sunpetalsDelta?: number;
  shardsDelta?: number;
  grudgeDelta?: { clanId: ClanId; amount: number };
  reinforceGarrison?: number;
  adoptCandidateId?: string;
  promoteLowestGrowth?: boolean;
  outcomeText: string;
}

export interface HearthEncounterSpec {
  id: string;
  season: number;
  clanId: ClanId;
  characterName: string;
  roleLabel: string;
  portraitSrc: string;
  title: string;
  dialogue: string;
  choices: HearthEncounterChoice[];
}

// --- Trial Mode & Telemetry ---
export interface TrialAttemptTelemetry {
  id: string;
  caseId: string;
  phase: 'PRE_TEST' | 'POST_TEST';
  seed: number;
  forecastError: number;
  undoCount: number;
  timeToFirstPlanMs: number;
  planQualityVsSolver: number; // 0..100
  reconTiersBought: number;
  survivedDrawnRaid: boolean;
  survivedWorstCaseRaid: boolean;
  abilitiesTested: AbilityTag[];
  timestamp: number;
}

export interface TrialCaseSpec {
  id: string;
  phase: 'PRE_TEST' | 'POST_TEST';
  pairGroup: string;
  title: string;
  clanId: ClanId;
  seed: number;
  mission: MissionConfig;
  abilityTags: AbilityTag[];
  worstCaseDescription: string;
}

export type CombatVfxKind = 'SLASH' | 'BOLT' | 'SHOCKWAVE' | 'HEAL' | 'TRAP' | 'CAPTURE';

export interface CombatVfx {
  id: string;
  kind: CombatVfxKind;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color?: string;
}

export type StorySpeaker = 'KAEL' | 'SORA' | 'TARIN' | 'VAEL' | 'ENVOY';

export interface StoryDialogueLine {
  speaker: StorySpeaker;
  speakerName: string;
  roleLabel: string;
  text: string;
}

export interface StoryChapterSpec {
  id: string;
  act: 0 | 1 | 2 | 3 | 4;
  unlockSeason: number; // 0 = Base Camp Prologue, 1 = Act I, 5 = Act II, 9 = Act III, 12 = Epilogue
  requiresEpilogue?: boolean;
  title: string;
  subtitle: string;
  summary: string;
  lines: StoryDialogueLine[];
}

export interface TrainingDrillSpec {
  id: string;
  order: number;
  chapter: 1 | 2 | 3;
  chapterTitle: string;
  abilityTag: AbilityTag;
  modelName: string;
  title: string;
  subtitle: string;
  coreConcept: string;
  keyQuestion: string;
  realLifeApplication: string;
  commonPitfall: string;
  storyHook: string;
  tacticalGoal: string;
  tacticalClue: string;
  requiresForecast?: boolean;
  preDialogue: StoryDialogueLine[];
  mentorDebriefQuote: string;
  howItWorks: string;
  campaignTransferTip: string;
  mission: MissionConfig;
}

// --- Reigns-Style Basin Stewardship & Narrative Dilemma Engine ---
export type BasinPillarId = 'bloom' | 'folk' | 'vanguard' | 'stores';

export type BasinPillars = Record<BasinPillarId, number>;

export type DilemmaSpeakerKey =
  | 'KAEL'
  | 'SORA'
  | 'TARIN'
  | 'VAEL'
  | 'BRAM'
  | 'NYX'
  | 'LYRA'
  | 'VEYRA'
  | 'ORIN'
  | 'LIORA'
  | 'MAREN'
  | 'ENVOY'
  | BossId;

export interface DilemmaOutcomeEffects {
  pillars: Partial<BasinPillars>;
  sunpetalsDelta?: number;
  shardsDelta?: number;
  grudgeDelta?: { clanId: ClanId; amount: number };
  favorDelta?: { clanId: ClanId; amount: number };
  garrisonDelta?: number;
  threatDelta?: number;
  setFlag?: string;
  clearFlag?: string;
}

export interface DilemmaChoiceSpec {
  id: string;
  label: string;
  shortPrompt: string;
  requiresSunpetals?: number;
  requiresShards?: number;
  effects: DilemmaOutcomeEffects;
  outcomeText: string;
}

export interface DilemmaCardSpec {
  id: string;
  arcTitle: string;
  minSeason?: number;
  maxSeason?: number;
  requiredFlags?: string[];
  excludedFlags?: string[];
  minPillar?: Partial<BasinPillars>;
  maxPillar?: Partial<BasinPillars>;
  minGrudgeClan?: { clanId: ClanId; amount: number };
  characterName: string;
  roleLabel: string;
  speakerKey: DilemmaSpeakerKey;
  clanId: ClanId;
  prompt: string;
  leftChoice: DilemmaChoiceSpec;
  rightChoice: DilemmaChoiceSpec;
}

export interface PillarCrisisSpec {
  id: string;
  pillar: BasinPillarId;
  direction: 'LOW' | 'HIGH';
  title: string;
  characterName: string;
  roleLabel: string;
  speakerKey: DilemmaSpeakerKey;
  clanId: ClanId;
  prompt: string;
  leftChoice: DilemmaChoiceSpec;
  rightChoice: DilemmaChoiceSpec;
}

export interface DecreeLogEntry {
  id: string;
  season: number;
  cardId: string;
  arcTitle: string;
  characterName: string;
  choiceLabel: string;
  outcomeText: string;
  isCrisis?: boolean;
}

// --- Hidden-Cause Diagnosis, Protect/Target/Shock & 5-Chapter Quest Spine ---
export type ProblemCause =
  | 'theft'
  | 'sabotage'
  | 'equipment'
  | 'staffing'
  | 'demand'
  | 'supplier';

export type ProblemMode = 'PROTECT' | 'TARGET' | 'SHOCK';

export type LedgerCategory = 'STOCK' | 'UPTIME' | 'ORDERS' | 'CREW';

export interface LedgerRow {
  label: string;
  metricA: string;
  metricB: string;
  flag?: 'NORMAL' | 'ANOMALY';
}

export interface LedgerTabSpec {
  id: string;
  category: LedgerCategory;
  title: string;
  summaryNote: string;
  columns: [string, string, string];
  rows: LedgerRow[];
}

export interface FixOptionSpec {
  id: string;
  cause: ProblemCause;
  label: string;
  description: string;
  sunpetalCost?: number;
}

export interface QuestCauseVariant {
  cause: ProblemCause;
  ledgers: LedgerTabSpec[];
  correctOutcome: string;
  wrongOutcome: string;
}

export interface CarryoverStores {
  reserve: number;
  contacts: string[];
  intel: number;
  standing: number;
}

export type TrackedModelId =
  | 'SYSTEMS_THINKING'
  | 'FIRST_PRINCIPLES'
  | 'ROOT_CAUSE_AUDIT'
  | 'MODE_CLASSIFICATION'
  | 'EVIDENCE_FIRST'
  | 'SECOND_ORDER_RISK'
  | 'MARGIN_OF_SAFETY';

export type ModelUsageTier = 'UNSEEN' | 'SEEN' | 'USED' | 'USED_UNDER_PRESSURE';

export interface DiagnosisQuestSpec {
  id: string;
  chapter: 1 | 2 | 3 | 4 | 5;
  kind: 'MAIN' | 'SIDE';
  title: string;
  symptom: string;
  plainBrief: string;
  doneWhen: string;
  advisorKey: DilemmaSpeakerKey;
  advisorName: string;
  advisorRole: string;
  clanId: ClanId;
  mode: ProblemMode;
  modeHintGiven: boolean;
  testedModel: TrackedModelId;
  reinforcedModels?: TrackedModelId[];
  baseInspections: number;
  variants: QuestCauseVariant[];
  fixes: FixOptionSpec[];
  storesPaid: Array<'reserve' | 'influence' | 'intel' | 'standing'>;
  rewards: {
    reserveDelta?: number;
    sunpetalsDelta?: number;
    shardsDelta?: number;
    unlockContact?: string;
    intelDelta?: number;
    standingDelta?: number;
    setDelayedFlag?: string;
  };
}

export interface ChapterEndReignsSpec {
  id: string;
  chapter: 1 | 2 | 3 | 4 | 5;
  title: string;
  requiresDelayedFlag?: string;
  advisorKey: DilemmaSpeakerKey;
  advisorName: string;
  advisorRole: string;
  clanId: ClanId;
  delayedOriginLabel?: string;
  prompt: string;
  leftChoice: DilemmaChoiceSpec;
  rightChoice: DilemmaChoiceSpec;
}

export interface ChapterSpec {
  chapter: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle: string;
  recommendedSeason: number;
  openingBrief: string;
  primaryModelId: TrackedModelId;
  primaryModelLabel: string;
  primaryModelQuestion: string;
  reinforcedModelIds: TrackedModelId[];
  signatureBattleLabel: string;
  constructUnlockLabel: string;
}

export interface WrongFixCarryoverPenalty {
  id: string;
  fromChapter: number;
  questTitle: string;
  wrongCause: ProblemCause;
  trueCause: ProblemCause;
  penaltySummary: string;
  sunpetalDrain: number;
}

export interface QuestChoiceLogEntry {
  id: string;
  chapter: number;
  questTitle: string;
  advisorName: string;
  actionSummary: string;
  consequenceText: string;
  tone: 'success' | 'warning' | 'neutral';
}

// --- Willow's End Settlement Economy & Story-Gated Map Lore ---
export interface SettlementPeriodRecord {
  period: string;
  grainNet: number;
  grainStock: number;
  resonanceNet: number;
  resonanceCharge: number;
  amberProduced: number;
}

export type Chapter1LessonId =
  | 'SYSTEMS_STOCK_FLOW'
  | 'MODE_PROTECT_TARGET_SHOCK'
  | 'OPPORTUNITY_COST_ALLOCATION';

export interface SettlementSupplyState {
  grain: number;
  granaryHarvest: number;
  granaryLoss: number;
  granaryDemand: number;
  resonance: number;
  conduitGenerated: number;
  conduitLoss: number;
  conduitDemand: number;
  amberStock: number;
  villagerHappiness: number;
  totalHands: number;
  assignedHands: number;
  injuredHands: number;
  completedCommandIds: string[];
  caravanContractsDone: string[];
  chapter1LessonsUnlocked: Chapter1LessonId[];
  history6Periods: SettlementPeriodRecord[];
}

export interface TerritoryStoryChoice {
  id: string;
  label: string;
  stanceTag: string;
  replyLine: string;
  rewardNote: string;
  grainDelta?: number;
  resonanceDelta?: number;
  amberDelta?: number;
  happinessDelta?: number;
  sunpetalsDelta?: number;
  shardsDelta?: number;
  favorDelta?: number;
  grudgeDelta?: number;
  setsFlag?: string;
}

export interface TerritoryStorySpec {
  territoryId: string;
  placeTitle: string;
  heritageRole: string;
  villagerStake: string;
  speakerName: string;
  speakerRole: string;
  speakerClan: ClanId;
  portraitKey: DilemmaSpeakerKey;
  requestTitle: string;
  requestBrief: string;
  dialogueLines: Array<{
    speaker: string;
    role: string;
    text: string;
  }>;
  choices: TerritoryStoryChoice[];
  missionBriefing: {
    objective: string;
    lossCondition: string;
    strategicNote: string;
  };
}
