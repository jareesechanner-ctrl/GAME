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
  | 'BATTLE_ROYALE';

export type StrikeDoctrine =
  | 'AMBUSH_MINES'
  | 'VANGUARD_SURGE'
  | 'SABOTAGE_VOLLEY';

export type TerrainType =
  | 'PLAIN'
  | 'BLOSSOM'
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
  tone: 'neutral' | 'player' | 'enemy' | 'objective';
}

export type BattleStoryTrigger = 'TURN_1' | 'TURN_2' | 'BOSS_HALF_HP' | 'VICTORY';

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

export interface MissionConfig {
  id: string;
  sectorCode: string;
  title: string;
  subtitle: string;
  briefing: string;
  operationType?: OperationType;
  terrainTemplateId?: string;
  mutatorId?: SectorMutatorId;
  totalTurns: number;
  startingEp: number;
  terrainRows: string[];
  playerSpawns: Array<{
    unitClass: PlayerUnitClass;
    x: number;
    y: number;
  }>;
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


