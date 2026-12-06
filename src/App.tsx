import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Pause, Undo2 } from 'lucide-react';
import {
  AbilitySpec,
  AdoptionCandidate,
  BasinPillars,
  BattleStoryBeat,
  CampaignSubView,
  CarryoverStores,
  ClanId,
  CombatEvent,
  CombatVfx,
  CompanionRecord,
  ConstructGrowthStage,
  CouncilFront,
  DecreeLogEntry,
  DefenseHistoryEntry,
  DiagnosisQuestSpec,
  Difficulty,
  DilemmaChoiceSpec,
  FixOptionSpec,
  FloatingPopup,
  GameScreenState,
  GridCoord,
  HearthEncounterChoice,
  HearthEncounterSpec,
  MissionConfig,
  ModelUsageTier,
  MoveSnapshot,
  ObjectiveShiftSpec,
  OperationType,
  PrebasePlan,
  ProblemMode,
  QuestChoiceLogEntry,
  ReconState,
  SettlementSupplyState,
  SolverPlanResult,
  StrikeDoctrine,
  TerritoryNode,
  TerritoryStoryChoice,
  Tile,
  TrackedModelId,
  TrainingDrillSpec,
  TrialAttemptTelemetry,
  TrialCaseSpec,
  TurnForecast,
  Unit,
  UnitBanterBubble,
  WrongFixCarryoverPenalty,
} from './types/game';
import {
  GROWTH_STAGE_META,
  MISSIONS,
  createConvoyUnit,
  createEnemyUnit,
  createPlayerUnit,
  createUnitFromCompanion,
  resolveGrowthStage,
} from './data/missions';
import {
  ADOPTION_SANCTUARY_POOL,
  BOND_UPGRADE_COSTS,
  HEARTH_ENCOUNTERS,
  INITIAL_COMPANIONS,
  INITIAL_TERRITORIES,
  deriveOffspringVoice,
  getSeasonalAdoptionCandidates,
} from './data/campaign';
import {
  INITIAL_PILLARS,
  PILLAR_ORDER,
  findActivePillarCrisis,
} from './data/dilemmas';
import {
  INITIAL_CARRYOVER_STORES,
  INITIAL_MODEL_MASTERY,
} from './data/quests';
import {
  Chapter1CommandOptionSpec,
  ClanTradePartnerSpec,
  INITIAL_SETTLEMENT_STATE,
} from './data/settlement';
import { TERRITORY_STORIES } from './data/territoryStories';
import {
  BOSS_ENCOUNTER_CONFIGS,
  CLAN_PROFILES,
  generateSeededRaidMission,
  getActBossForSeason,
} from './data/clans';
import { getBanterSpeakerName, pickUnitBanterLine } from './data/banter';
import { SECTOR_MUTATORS, resolveTerritoryMutatorId } from './data/mutators';
import {
  clearPersistedCampaign,
  loadPersistedState,
  savePersistedState,
} from './utils/storage';
import {
  BanterCue,
  GRID_COLS,
  GRID_ROWS,
  applyBattleRoyaleStormDamage,
  applyTileEntryEffects,
  buildGridFromMission,
  countActiveBeacons,
  countControlledZones,
  executeSingleEnemyIntent,
  getConvoyStatus,
  getFlagStatus,
  getReachableTiles,
  getTargetableTiles,
  getUnitAt,
  isWalkableTerrain,
  makeId,
  moveAndTelegraphEnemies,
  resolveMutatorTurnShift,
  resolvePlayerAbility,
  resolveBattlefieldFire,
  resolveTameTarget,
  telegraphMutatorHazards,
  totalBeaconHp,
  totalShrineHp,
  updateBattleRoyaleStormTiles,
} from './utils/tactics';
import { solveBoardTurn } from './utils/solver';
import { createSeededRng } from './utils/rng';
import { soundEngine } from './utils/sound';
import { TitleScreen } from './components/TitleScreen';
import { TacticalBoard, WaveEdgeMarker } from './components/TacticalBoard';
import { UnitInspector } from './components/UnitInspector';
import { GameOverModal } from './components/GameOverModal';
import { ForecastModal } from './components/ForecastModal';
import { DebriefModal } from './components/DebriefModal';
import { DrillDebriefModal } from './components/DrillDebriefModal';
import { PrebaseSetupPanel, PrebaseTool } from './components/PrebaseSetupPanel';
import { CampaignMap } from './components/CampaignMap';
import { KennelView } from './components/KennelView';
import { TrialResultsView } from './components/TrialResultsView';
import { BaseCampView, CampStationId } from './components/BaseCampView';
import { BattleGuideBanner } from './components/BattleGuideBanner';
import { HearthEncounterModal } from './components/HearthEncounterModal';
import {
  DialogueStartTarget,
  PrologueChoiceOutcome,
} from './components/ActOneDialogueScene';
import { ClanMilestoneTradeOffer } from './data/clanRelations';

type TurnPhase = 'PLAYER_TURN' | 'ENEMY_TURN';
type RunMode = 'SKIRMISH' | 'CAMPAIGN' | 'TRIAL' | 'DRILL';

const EMPTY_RECON: ReconState = {
  tier1Units: false,
  tier2Weights: false,
  tier3Timing: false,
  tier4CounterHabit: false,
};

const INITIAL_GRUDGE: Record<ClanId, number> = {
  SUNPETAL_KIN: 0,
  CINDER_PACK: 15,
  PRISM_AERIE: 10,
  STONEHIDE_BASTION: 10,
  HOLLOW_COURT: 20,
  ROOTWRIGHT_GUILD: 0,
  SUNKEN_LANTERNS: 0,
  DRIFT_WEAVERS: 0,
};

const INITIAL_FAVOR: Record<ClanId, number> = {
  SUNPETAL_KIN: 100,
  CINDER_PACK: 0,
  PRISM_AERIE: 0,
  STONEHIDE_BASTION: 0,
  HOLLOW_COURT: 0,
  ROOTWRIGHT_GUILD: 25,
  SUNKEN_LANTERNS: 15,
  DRIFT_WEAVERS: 15,
};

export default function App() {
  const [initialSave] = useState(() => loadPersistedState());

  const [screenState, setScreenState] = useState<GameScreenState>('TITLE_MENU');
  const [runMode, setRunMode] = useState<RunMode>('SKIRMISH');
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    initialSave?.selectedMissionId ?? MISSIONS[0].id
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initialSave?.difficulty ?? 'Standard'
  );
  const [completedMissionIds, setCompletedMissionIds] = useState<string[]>(
    initialSave?.completedMissionIds ?? []
  );
  const [muted, setMuted] = useState<boolean>(false);

  // Campaign Meta State
  const [campaignStarted, setCampaignStarted] = useState<boolean>(
    initialSave?.hasSavedCampaign ?? false
  );
  const [season, setSeason] = useState<number>(initialSave?.season ?? 1);
  const [sunpetals, setSunpetals] = useState<number>(initialSave?.sunpetals ?? 6);
  const [shards, setShards] = useState<number>(initialSave?.shards ?? 4);
  const [territories, setTerritories] = useState<TerritoryNode[]>(
    initialSave?.territories && initialSave.territories.length > 0
      ? initialSave.territories
      : INITIAL_TERRITORIES
  );
  const [grudge, setGrudge] = useState<Record<ClanId, number>>(() => ({
    ...INITIAL_GRUDGE,
    ...(initialSave?.grudge ?? {}),
  }));
  const [clanFavor, setClanFavor] = useState<Record<ClanId, number>>(() => ({
    ...INITIAL_FAVOR,
    ...(initialSave?.clanFavor ?? {}),
  }));
  const [kennel, setKennel] = useState<CompanionRecord[]>(
    initialSave?.kennel && initialSave.kennel.length > 0
      ? initialSave.kennel
      : INITIAL_COMPANIONS
  );
  const [deployedCompanionIds, setDeployedCompanionIds] = useState<string[]>(
    initialSave?.deployedIds && initialSave.deployedIds.length > 0
      ? initialSave.deployedIds
      : INITIAL_COMPANIONS.map((c) => c.id)
  );
  const [defenseHistory, setDefenseHistory] = useState<DefenseHistoryEntry[]>(
    initialSave?.defenseHistory ?? []
  );
  const [campaignSubView, setCampaignSubView] = useState<CampaignSubView>(() => {
    const savedView = initialSave?.campaignSubView;
    if (savedView === 'RECON' && !initialSave?.selectedFront) return 'WILLOWS_END';
    if (savedView === 'SPOILS' && !initialSave?.lastSpoilsReport) return 'WILLOWS_END';
    return savedView ?? 'WILLOWS_END';
  });
  const [councilFronts, setCouncilFronts] = useState<CouncilFront[]>(
    initialSave?.councilFronts ?? []
  );
  const [selectedFront, setSelectedFront] = useState<CouncilFront | null>(
    initialSave?.selectedFront ?? null
  );
  const [selectedDoctrine, setSelectedDoctrine] = useState<StrikeDoctrine>(
    initialSave?.selectedDoctrine ?? 'AMBUSH_MINES'
  );
  const [recon, setRecon] = useState<ReconState>(initialSave?.recon ?? EMPTY_RECON);
  const [finalChoice, setFinalChoice] = useState<'RESEED' | 'HARVEST' | null>(
    initialSave?.finalChoice ?? null
  );
  const [lastSpoilsReport, setLastSpoilsReport] = useState<{
    gainedSunpetals: number;
    gainedShards: number;
    bossRewardNote?: string;
    pillarNotes?: string[];
    territoryResolutions: Array<{
      territoryName: string;
      garrison: number;
      threat: number;
      held: boolean;
    }>;
  } | null>(initialSave?.lastSpoilsReport ?? null);

  // Reigns-Style Stewardship Pillars & Story Dilemma State
  const [pillars, setPillars] = useState<BasinPillars>(() => ({
    ...INITIAL_PILLARS,
    ...(initialSave?.pillars ?? {}),
  }));
  const [storyFlags, setStoryFlags] = useState<string[]>(initialSave?.storyFlags ?? []);
  const [decreeLog, setDecreeLog] = useState<DecreeLogEntry[]>(
    initialSave?.decreeLog ?? []
  );
  const [currentChapter, setCurrentChapter] = useState<1 | 2 | 3 | 4 | 5>(
    initialSave?.currentChapter ?? 1
  );
  const [questSeed, setQuestSeed] = useState<number>(initialSave?.questSeed ?? 2026);
  const [carryoverStores, setCarryoverStores] = useState<CarryoverStores>(() => ({
    ...INITIAL_CARRYOVER_STORES,
    ...(initialSave?.carryoverStores ?? {}),
  }));
  const [completedQuestIds, setCompletedQuestIds] = useState<string[]>(
    initialSave?.completedQuestIds ?? []
  );
  const [completedChapterReignsIds, setCompletedChapterReignsIds] = useState<string[]>(
    initialSave?.completedChapterReignsIds ?? []
  );
  const [wrongFixPenalties, setWrongFixPenalties] = useState<WrongFixCarryoverPenalty[]>(
    initialSave?.wrongFixPenalties ?? []
  );
  const [modelMastery, setModelMastery] = useState<Record<TrackedModelId, ModelUsageTier>>(
    () => ({
      ...INITIAL_MODEL_MASTERY,
      ...(initialSave?.modelMastery ?? {}),
    })
  );
  const [questLog, setQuestLog] = useState<QuestChoiceLogEntry[]>(
    initialSave?.questLog ?? []
  );
  const [settlement, setSettlement] = useState<SettlementSupplyState>(() => ({
    ...INITIAL_SETTLEMENT_STATE,
    ...(initialSave?.settlement ?? {}),
  }));
  const [resolvedTerritoryRequests, setResolvedTerritoryRequests] = useState<
    Record<string, string>
  >(initialSave?.resolvedTerritoryRequests ?? {});

  // Base Camp Training Drills & Story State
  const [completedDrillIds, setCompletedDrillIds] = useState<string[]>(
    initialSave?.completedDrillIds ?? []
  );
  const [drillBestGrades, setDrillBestGrades] = useState<
    Record<string, 'OPTIMAL' | 'CLEARED'>
  >(initialSave?.drillBestGrades ?? {});
  const [claimedDrillBonusIds, setClaimedDrillBonusIds] = useState<string[]>(
    initialSave?.claimedDrillBonusIds ?? []
  );
  const [visitedEncounterIds, setVisitedEncounterIds] = useState<string[]>(
    initialSave?.visitedEncounterIds ?? []
  );
  const [encounterModalOpen, setEncounterModalOpen] = useState<boolean>(false);
  const [modalEncounter, setModalEncounter] = useState<HearthEncounterSpec | null>(null);
  const [activeDrill, setActiveDrill] = useState<TrainingDrillSpec | null>(null);
  const [drillDebriefBonusAwarded, setDrillDebriefBonusAwarded] = useState<boolean>(false);
  const [baseCampReturnTo, setBaseCampReturnTo] = useState<'TITLE_MENU' | 'CAMPAIGN_MAP'>(
    'TITLE_MENU'
  );
  const [baseCampInitialTab, setBaseCampInitialTab] = useState<CampStationId>('DRILLS');
  const [kennelReturnTo, setKennelReturnTo] = useState<'CAMPAIGN_MAP' | 'BASE_CAMP'>(
    'CAMPAIGN_MAP'
  );
  const [trialReturnTo, setTrialReturnTo] = useState<'TITLE_MENU' | 'BASE_CAMP'>(
    'TITLE_MENU'
  );
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(
    initialSave?.savedAt ?? null
  );

  // Prebase Defense & Trap State
  const [prebasePlan, setPrebasePlan] = useState<PrebasePlan>({
    fortificationBudget: 4,
    spentPoints: 0,
    shieldedShrineCoords: [],
    monolithCoords: [],
    emberMineCoords: [],
    rootSnareCoords: [],
    playerPositions: {},
  });
  const [prebaseTool, setPrebaseTool] = useState<PrebaseTool>('DEPLOY');
  const [prebaseSelectedUnitId, setPrebaseSelectedUnitId] = useState<string | null>(null);
  const [vanguardSurgeTurn1, setVanguardSurgeTurn1] = useState<boolean>(false);

  // Trial Mode State
  const [activeTrialCase, setActiveTrialCase] = useState<TrialCaseSpec | null>(null);
  const [trialUndoCap, setTrialUndoCap] = useState<0 | 2>(2);
  const [trialTelemetry, setTrialTelemetry] = useState<TrialAttemptTelemetry[]>(
    initialSave?.trialTelemetry ?? []
  );

  // Active Match State
  const [activeMission, setActiveMission] = useState<MissionConfig>(MISSIONS[0]);
  const [activeSeed, setActiveSeed] = useState<number>(1001);
  const [tiles, setTiles] = useState<Tile[][]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [turn, setTurn] = useState<number>(1);
  const [turnPhase, setTurnPhase] = useState<TurnPhase>('PLAYER_TURN');
  const [ep, setEp] = useState<number>(2);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [activeAbility, setActiveAbility] = useState<AbilitySpec | null>(null);
  const [hoveredCoord, setHoveredCoord] = useState<GridCoord | null>(null);
  const [activeEnemyActingId, setActiveEnemyActingId] = useState<string | null>(null);
  const [actingUnitId, setActingUnitId] = useState<string | null>(null);
  const [hitUnitIds, setHitUnitIds] = useState<string[]>([]);
  const [vfxList, setVfxList] = useState<CombatVfx[]>([]);
  const [boardShakeTick, setBoardShakeTick] = useState<number>(0);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [banterBubbles, setBanterBubbles] = useState<UnitBanterBubble[]>([]);
  const [banterEnabled, setBanterEnabled] = useState<boolean>(true);
  const [combatLog, setCombatLog] = useState<CombatEvent[]>([]);
  const [undoStack, setUndoStack] = useState<MoveSnapshot[]>([]);
  const [undoCountThisBattle, setUndoCountThisBattle] = useState<number>(0);
  const [collisionsTriggered, setCollisionsTriggered] = useState<number>(0);
  const [enemiesDefeated, setEnemiesDefeated] = useState<number>(0);

  // Forecast, Story Beats & Debrief State
  const [activeStoryBeat, setActiveStoryBeat] = useState<BattleStoryBeat | null>(null);
  const [activeObjectiveShift, setActiveObjectiveShift] = useState<ObjectiveShiftSpec | null>(null);
  const triggeredStoryBeatIdsRef = useRef<Set<string>>(new Set());
  const triggeredObjectiveShiftIdsRef = useRef<Set<string>>(new Set());
  const [forecastModalOpen, setForecastModalOpen] = useState<boolean>(false);
  const [forecasts, setForecasts] = useState<TurnForecast[]>([]);
  const [debriefVictory, setDebriefVictory] = useState<boolean>(false);
  const [turn1Solver, setTurn1Solver] = useState<SolverPlanResult | null>(null);
  const battleStartTimeRef = useRef<number>(Date.now());
  const firstPlanTimeMsRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const now = Date.now();
    savePersistedState({
      version: 1,
      savedAt: now,
      hasSavedCampaign: campaignStarted,
      difficulty,
      selectedMissionId,
      completedMissionIds,
      season,
      sunpetals,
      shards,
      territories,
      grudge,
      clanFavor,
      kennel,
      deployedIds: deployedCompanionIds,
      defenseHistory,
      finalChoice,
      campaignSubView,
      councilFronts,
      selectedFront,
      recon,
      selectedDoctrine,
      lastSpoilsReport,
      completedDrillIds,
      drillBestGrades,
      claimedDrillBonusIds,
      visitedEncounterIds,
      pillars,
      storyFlags,
      decreeLog,
      currentChapter,
      questSeed,
      carryoverStores,
      completedQuestIds,
      completedChapterReignsIds,
      wrongFixPenalties,
      modelMastery,
      questLog,
      settlement,
      resolvedTerritoryRequests,
      trialTelemetry,
    });
    setLastSavedAt(now);
  }, [
    campaignStarted,
    difficulty,
    selectedMissionId,
    completedMissionIds,
    season,
    sunpetals,
    shards,
    territories,
    grudge,
    clanFavor,
    kennel,
    deployedCompanionIds,
    defenseHistory,
    finalChoice,
    campaignSubView,
    councilFronts,
    selectedFront,
    recon,
    selectedDoctrine,
    lastSpoilsReport,
    completedDrillIds,
    drillBestGrades,
    claimedDrillBonusIds,
    visitedEncounterIds,
    pillars,
    storyFlags,
    decreeLog,
    currentChapter,
    questSeed,
    carryoverStores,
    completedQuestIds,
    completedChapterReignsIds,
    wrongFixPenalties,
    modelMastery,
    questLog,
    settlement,
    resolvedTerritoryRequests,
    trialTelemetry,
  ]);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  const pushPopups = useCallback((newPopups: FloatingPopup[]) => {
    if (newPopups.length === 0) return;
    setPopups((prev) => [...prev, ...newPopups]);
    const id = window.setTimeout(() => {
      const removeIds = new Set(newPopups.map((p) => p.id));
      setPopups((prev) => prev.filter((p) => !removeIds.has(p.id)));
    }, 1050);
    timersRef.current.push(id);
  }, []);

  const triggerCombatJuice = useCallback(
    (opts: {
      vfx?: Omit<CombatVfx, 'id'>[];
      actingId?: string | null;
      hitIds?: string[];
      shake?: boolean;
    }) => {
      if (opts.actingId) {
        setActingUnitId(opts.actingId);
        const t1 = window.setTimeout(() => setActingUnitId(null), 210);
        timersRef.current.push(t1);
      }
      if (opts.hitIds && opts.hitIds.length > 0) {
        setHitUnitIds(opts.hitIds);
        const t2 = window.setTimeout(() => setHitUnitIds([]), 240);
        timersRef.current.push(t2);
      }
      if (opts.shake) {
        setBoardShakeTick((k) => k + 1);
      }
      if (opts.vfx && opts.vfx.length > 0) {
        const created: CombatVfx[] = opts.vfx.map((v) => ({ ...v, id: makeId('vfx') }));
        setVfxList((prev) => [...prev, ...created]);
        const t3 = window.setTimeout(() => {
          const dropIds = new Set(created.map((c) => c.id));
          setVfxList((prev) => prev.filter((c) => !dropIds.has(c.id)));
        }, 360);
        timersRef.current.push(t3);
      }
    },
    []
  );

  const pushBanterCues = useCallback(
    (cues: BanterCue[], roster: Unit[]) => {
      if (!banterEnabled || cues.length === 0) return;
      const built: UnitBanterBubble[] = [];
      for (const cue of cues) {
        const speaker = roster.find((u) => u.id === cue.unitId);
        if (!speaker || speaker.hp <= 0) continue;
        built.push({
          id: makeId('banter'),
          unitId: speaker.id,
          x: cue.x,
          y: cue.y,
          text: pickUnitBanterLine(speaker, cue.trigger),
          faction: speaker.faction,
          trigger: cue.trigger,
          speakerLabel: getBanterSpeakerName(speaker),
        });
      }
      if (built.length === 0) return;

      setBanterBubbles((prev) => {
        const replacedIds = new Set(built.map((b) => b.unitId));
        const kept = prev.filter((b) => !replacedIds.has(b.unitId));
        return [...kept, ...built].slice(-3);
      });

      const tid = window.setTimeout(() => {
        const removeIds = new Set(built.map((b) => b.id));
        setBanterBubbles((prev) => prev.filter((b) => !removeIds.has(b.id)));
      }, 2650);
      timersRef.current.push(tid);
    },
    [banterEnabled]
  );

  const checkBossPhaseTransition = useCallback(
    (
      candidateUnits: Unit[],
      mission: MissionConfig,
      battleTurn: number
    ): {
      units: Unit[];
      triggeredBeat: BattleStoryBeat | null;
      phaseEvents: CombatEvent[];
      phasePopups: FloatingPopup[];
      phaseVfx: Omit<CombatVfx, 'id'>[];
    } => {
      let triggeredBeat: BattleStoryBeat | null = null;
      const phaseEvents: CombatEvent[] = [];
      const phasePopups: FloatingPopup[] = [];
      const phaseVfx: Omit<CombatVfx, 'id'>[] = [];

      const updatedUnits = candidateUnits.map((u) => {
        if (
          u.faction === 'ENEMY' &&
          u.isBoss &&
          u.hp > 0 &&
          u.hp <= Math.ceil(u.maxHp / 2) &&
          !u.bossPhaseTriggered
        ) {
          phasePopups.push({
            id: makeId('pop'),
            x: u.x,
            y: u.y,
            text: 'Phase Shift!',
            tone: 'damage',
          });
          phaseVfx.push({
            kind: 'SHOCKWAVE',
            fromX: u.x,
            fromY: u.y,
            toX: u.x,
            toY: u.y,
            color: '#b91c1c',
          });
          const beat = mission.storyBeats?.find(
            (b) =>
              b.trigger === 'BOSS_HALF_HP' &&
              !triggeredStoryBeatIdsRef.current.has(b.id)
          );
          if (beat) {
            triggeredStoryBeatIdsRef.current.add(beat.id);
            triggeredBeat = beat;
            phaseEvents.push({
              id: makeId('evt'),
              turn: battleTurn,
              text: `${beat.speakerName}: "${beat.line}"`,
              tone: 'objective',
            });
          } else {
            phaseEvents.push({
              id: makeId('evt'),
              turn: battleTurn,
              text: `${u.name} enters Phase Shift at ${u.hp}/${u.maxHp} HP!`,
              tone: 'enemy',
            });
          }
          return { ...u, bossPhaseTriggered: true };
        }
        return u;
      });

      return {
        units: updatedUnits,
        triggeredBeat,
        phaseEvents,
        phasePopups,
        phaseVfx,
      };
    },
    []
  );

  const buildActiveSquad = useCallback(
    (mission: MissionConfig, mode: RunMode): Unit[] => {
      if (mode === 'CAMPAIGN') {
        const deployed = deployedCompanionIds
          .map((id) => kennel.find((c) => c.id === id))
          .filter((c): c is CompanionRecord => Boolean(c));
        return mission.playerSpawns.map((s, idx) => {
          const comp = deployed[idx];
          return comp
            ? createUnitFromCompanion(comp, s.x, s.y)
            : createPlayerUnit(s.unitClass, s.x, s.y);
        });
      }
      return mission.playerSpawns.map((spawn) => {
        const unit = createPlayerUnit(spawn.unitClass, spawn.x, spawn.y);
        if (spawn.extraAbility) unit.abilities = [...unit.abilities, spawn.extraAbility];
        return unit;
      });
    },
    [deployedCompanionIds, kennel]
  );

  const launchBattleFromMission = useCallback(
    (
      mission: MissionConfig,
      diff: Difficulty,
      mode: RunMode,
      seed: number,
      appliedPrebase?: PrebasePlan
    ) => {
      clearScheduledTimers();
      let freshTiles = buildGridFromMission(mission);
      let playerUnits = buildActiveSquad(mission, mode);
      if (mission.escortConvoySpawn) {
        const convoy = createConvoyUnit(mission.escortConvoySpawn.x, mission.escortConvoySpawn.y);
        playerUnits = [...playerUnits, convoy];
      }
      const isAssault = mission.operationType === 'ASSAULT';
      const doctrine = isAssault ? appliedPrebase?.strikeDoctrine : undefined;

      if (appliedPrebase) {
        freshTiles = freshTiles.map((row) =>
          row.map((t) => {
            const isShielded = appliedPrebase.shieldedShrineCoords.some(
              (c) => c.x === t.x && c.y === t.y
            );
            const isMonolith = appliedPrebase.monolithCoords.some(
              (c) => c.x === t.x && c.y === t.y
            );
            const isMine = appliedPrebase.emberMineCoords.some(
              (c) => c.x === t.x && c.y === t.y
            );
            const isSnare = appliedPrebase.rootSnareCoords.some(
              (c) => c.x === t.x && c.y === t.y
            );
            if (t.terrain === 'SHRINE' && isShielded) {
              return { ...t, shrineShielded: true };
            }
            if (t.terrain === 'PLAIN' && isMonolith) {
              return { ...t, terrain: 'MONOLITH' };
            }
            if (isWalkableTerrain(t.terrain) && isMine) {
              return { ...t, trap: 'EMBER_MINE', trapOwner: 'PLAYER' };
            }
            if (isWalkableTerrain(t.terrain) && isSnare) {
              return { ...t, trap: 'ROOT_SNARE', trapOwner: 'PLAYER' };
            }
            return t;
          })
        );
        playerUnits = playerUnits.map((u) => {
          const override =
            appliedPrebase.playerPositions[u.id] ??
            (u.companionId ? appliedPrebase.playerPositions[u.companionId] : undefined) ??
            (u.isConvoy ? appliedPrebase.playerPositions['convoy'] : undefined);
          return override ? { ...u, x: override.x, y: override.y } : u;
        });
      }

      if (doctrine === 'SABOTAGE_VOLLEY') {
        freshTiles = freshTiles.map((row) =>
          row.map((t) =>
            t.terrain === 'BEACON'
              ? { ...t, beaconHp: Math.max(1, (t.beaconHp ?? 4) - 1) }
              : t
          )
        );
      }

      telegraphMutatorHazards(freshTiles, mission.mutatorId, 1, seed);

      const surgeActive = doctrine === 'VANGUARD_SURGE';
      if (surgeActive) {
        playerUnits = playerUnits.map((u) => ({
          ...u,
          moveRange: u.moveRange + 1,
        }));
      }

      let enemyUnits = mission.initialEnemies.map((s, idx) => {
        const enemy = createEnemyUnit(s.unitClass, s.x, s.y, diff, {
          isWild: s.isWild,
          isPrize: s.isPrize,
          isBoss: s.isBoss,
          bossId: s.bossId,
          clanId: s.clanId ?? mission.clanId,
        });
        if (doctrine === 'SABOTAGE_VOLLEY' && idx === 0) {
          enemy.marked = true;
        }
        return enemy;
      });

      const initPopups: FloatingPopup[] = [];
      const initEvents: CombatEvent[] = [];
      const allWithIntents = moveAndTelegraphEnemies(
        [...playerUnits, ...enemyUnits],
        freshTiles,
        1,
        initPopups,
        initEvents,
        undefined,
        mission.operationType ?? 'DEFENSE',
        mission.mutatorId,
        mission.terrainTemplateId === 'aqueduct-ford'
      );

      const startingEp = mission.startingEp + (surgeActive ? 1 : 0);
      const solverRes = solveBoardTurn(
        allWithIntents,
        freshTiles,
        startingEp,
        1
      );

      triggeredStoryBeatIdsRef.current = new Set();
      triggeredObjectiveShiftIdsRef.current = new Set();
      setActiveObjectiveShift(null);
      const turn1Beat =
        mission.storyBeats?.find((b) => b.trigger === 'TURN_1') ?? null;
      if (turn1Beat) {
        triggeredStoryBeatIdsRef.current.add(turn1Beat.id);
        initEvents.push({
          id: makeId('evt'),
          turn: 1,
          text: `${turn1Beat.speakerName}: "${turn1Beat.line}"`,
          tone: 'objective',
        });
      }
      setActiveStoryBeat(turn1Beat);

      setActiveMission(mission);
      setActiveSeed(seed);
      setTiles(freshTiles);
      setUnits(allWithIntents);
      setTurn(1);
      setTurnPhase('PLAYER_TURN');
      setEp(startingEp);
      setVanguardSurgeTurn1(surgeActive);
      setSelectedUnitId(playerUnits[0]?.id ?? null);
      setActiveAbility(playerUnits[0]?.abilities[0] ?? null);
      setHoveredCoord(null);
      setActiveEnemyActingId(null);
      setActingUnitId(null);
      setHitUnitIds([]);
      setVfxList([]);
      setBoardShakeTick(0);
      setPopups(initPopups);
      setBanterBubbles([]);
      setUndoStack([]);
      setUndoCountThisBattle(0);
      setForecasts([]);
      setForecastModalOpen(false);
      setTurn1Solver(solverRes);
      setCollisionsTriggered(0);
      setEnemiesDefeated(0);
      battleStartTimeRef.current = Date.now();
      firstPlanTimeMsRef.current = null;
      setCombatLog([
        ...initEvents.reverse(),
        {
          id: makeId('evt'),
          turn: 1,
          text: `${mission.sectorCode}: ${mission.title} deployed (${diff} · Seed #${seed})${
            doctrine ? ` · Doctrine: ${doctrine.replace('_', ' ')}` : ''
          }${
            mission.mutatorId ? ` · Condition: ${SECTOR_MUTATORS[mission.mutatorId].name}` : ''
          }.`,
          tone: 'objective',
        },
      ]);
      setScreenState('PLAYING');
      soundEngine.playSelect();
    },
    [buildActiveSquad, clearScheduledTimers]
  );

  // Enter Prebase Defense / Strike Trap Setup for Campaign battle
  const enterPrebaseSetup = useCallback(
    (front: CouncilFront, doctrineOverride?: StrikeDoctrine) => {
      const opType = front.operationType ?? 'DEFENSE';
      const activeDoctrine =
        opType === 'ASSAULT' ? doctrineOverride ?? selectedDoctrine : undefined;
      const frontTerritory = territories.find((t) => t.id === front.territoryId);
      const resolvedMutator =
        front.mutatorId ??
        (frontTerritory ? resolveTerritoryMutatorId(frontTerritory) : undefined);

      const mission = generateSeededRaidMission({
        territoryId: front.territoryId,
        sectorCode: `Season ${season}`,
        title: frontTerritory?.name ?? front.territoryId,
        clanId: front.clanId,
        terrainTemplateId: front.terrainTemplateId,
        operationType: opType,
        mutatorId: resolvedMutator,
        seed: front.seed,
        difficulty,
        threat: front.threat,
        defenseHistory,
        hasWildConstruct: frontTerritory?.hasWildConstruct,
        hasPrizeConstruct: frontTerritory?.hasPrizeConstruct,
        isBossEncounter: front.isBossFront,
        bossId: front.bossId,
      });

      const freshTiles = buildGridFromMission(mission);
      telegraphMutatorHazards(freshTiles, mission.mutatorId, 1, front.seed);
      let playerUnits = buildActiveSquad(mission, 'CAMPAIGN');
      if (mission.escortConvoySpawn) {
        playerUnits = [
          ...playerUnits,
          createConvoyUnit(mission.escortConvoySpawn.x, mission.escortConvoySpawn.y),
        ];
      }
      const territoryGarrison = frontTerritory?.garrison ?? 2;
      const bonusFp =
        (territoryGarrison >= 4 ? 1 : 0) +
        (opType === 'ASSAULT' && activeDoctrine === 'AMBUSH_MINES' ? 2 : 0);

      const posMap: Record<string, GridCoord> = {};
      playerUnits.forEach((u) => {
        posMap[u.id] = { x: u.x, y: u.y };
        if (u.companionId) posMap[u.companionId] = { x: u.x, y: u.y };
        if (u.isConvoy) posMap['convoy'] = { x: u.x, y: u.y };
      });

      setActiveStoryBeat(null);
      setActiveObjectiveShift(null);
      triggeredObjectiveShiftIdsRef.current = new Set();
      setActiveMission(mission);
      setActiveSeed(front.seed);
      setTiles(freshTiles);
      setUnits(playerUnits);
      setVfxList([]);
      setHitUnitIds([]);
      setActingUnitId(null);
      setBoardShakeTick(0);
      setPopups([]);
      setBanterBubbles([]);
      setPrebasePlan({
        fortificationBudget: 4 + bonusFp,
        spentPoints: 0,
        shieldedShrineCoords: [],
        monolithCoords: [],
        emberMineCoords: [],
        rootSnareCoords: [],
        strikeDoctrine: activeDoctrine,
        playerPositions: posMap,
      });
      setPrebaseTool('DEPLOY');
      setPrebaseSelectedUnitId(playerUnits[0]?.id ?? null);
      setScreenState('PREBASE');
      if (playerUnits[0]) {
        pushBanterCues(
          [
            {
              unitId: playerUnits[0].id,
              x: playerUnits[0].x,
              y: playerUnits[0].y,
              trigger: 'PREBASE_DEPLOY',
            },
          ],
          playerUnits
        );
      }
      soundEngine.playSelect();
    },
    [season, territories, difficulty, defenseHistory, buildActiveSquad, selectedDoctrine, pushBanterCues]
  );

  const handlePrebaseTileClick = useCallback(
    (x: number, y: number) => {
      if (screenState !== 'PREBASE') return;
      const tile = tiles[y]?.[x];
      if (!tile) return;

      const clickedUnit = getUnitAt(units, x, y);
      const remainingFp = prebasePlan.fortificationBudget - prebasePlan.spentPoints;

      // Always allow clicking a friendly unit when DEPLOY is active (or when not targeting a shrine)
      if (
        clickedUnit &&
        clickedUnit.faction === 'PLAYER' &&
        (prebaseTool === 'DEPLOY' || tile.terrain !== 'SHRINE')
      ) {
        setPrebaseSelectedUnitId(clickedUnit.id);
        if (prebaseTool !== 'DEPLOY') setPrebaseTool('DEPLOY');
        pushBanterCues(
          [
            {
              unitId: clickedUnit.id,
              x: clickedUnit.x,
              y: clickedUnit.y,
              trigger: 'PREBASE_DEPLOY',
            },
          ],
          units
        );
        soundEngine.playSelect();
        return;
      }

      if (prebaseTool === 'DEPLOY') {
        if (
          prebaseSelectedUnitId &&
          x <= 2 &&
          isWalkableTerrain(tile.terrain) &&
          !clickedUnit
        ) {
          const updatedUnits = units.map((u) =>
            u.id === prebaseSelectedUnitId ? { ...u, x, y } : u
          );
          setUnits(updatedUnits);
          setPrebasePlan((prev) => {
            const movedUnit = updatedUnits.find((u) => u.id === prebaseSelectedUnitId);
            const nextMap: Record<string, GridCoord> = {
              ...prev.playerPositions,
              [prebaseSelectedUnitId]: { x, y },
            };
            if (movedUnit?.companionId) nextMap[movedUnit.companionId] = { x, y };
            if (movedUnit?.isConvoy) nextMap['convoy'] = { x, y };
            return {
              ...prev,
              playerPositions: nextMap,
            };
          });
          pushBanterCues(
            [
              {
                unitId: prebaseSelectedUnitId,
                x,
                y,
                trigger: 'PREBASE_DEPLOY',
              },
            ],
            updatedUnits
          );
          soundEngine.playMove();
        }
        return;
      }

      if (prebaseTool === 'SHIELD') {
        if (tile.terrain !== 'SHRINE') return;
        const alreadyPlaced = prebasePlan.shieldedShrineCoords.some(
          (c) => c.x === x && c.y === y
        );
        if (alreadyPlaced) {
          setTiles((prev) =>
            prev.map((row) =>
              row.map((t) =>
                t.x === x && t.y === y ? { ...t, shrineShielded: false } : t
              )
            )
          );
          setPrebasePlan((prev) => ({
            ...prev,
            spentPoints: Math.max(0, prev.spentPoints - 1),
            shieldedShrineCoords: prev.shieldedShrineCoords.filter(
              (c) => !(c.x === x && c.y === y)
            ),
          }));
          pushPopups([{ id: makeId('pop'), x, y, text: 'Refund +1 FP', tone: 'push' }]);
          soundEngine.playSelect();
          return;
        }
        if (tile.shrineShielded || remainingFp < 1) return;
        setTiles((prev) =>
          prev.map((row) =>
            row.map((t) =>
              t.x === x && t.y === y ? { ...t, shrineShielded: true } : t
            )
          )
        );
        setPrebasePlan((prev) => ({
          ...prev,
          spentPoints: prev.spentPoints + 1,
          shieldedShrineCoords: [...prev.shieldedShrineCoords, { x, y }],
        }));
        pushPopups([{ id: makeId('pop'), x, y, text: 'Shielded (-1 FP)', tone: 'shield' }]);
        triggerCombatJuice({
          vfx: [{ kind: 'CAPTURE', fromX: x, fromY: y, toX: x, toY: y, color: '#38bdf8' }],
        });
        soundEngine.playShield();
        return;
      }

      if (prebaseTool === 'MONOLITH') {
        const isPlacedSeed = prebasePlan.monolithCoords.some(
          (c) => c.x === x && c.y === y
        );
        if (isPlacedSeed) {
          setTiles((prev) =>
            prev.map((row) =>
              row.map((t) =>
                t.x === x && t.y === y ? { ...t, terrain: 'PLAIN' } : t
              )
            )
          );
          setPrebasePlan((prev) => ({
            ...prev,
            spentPoints: Math.max(0, prev.spentPoints - 2),
            monolithCoords: prev.monolithCoords.filter(
              (c) => !(c.x === x && c.y === y)
            ),
          }));
          pushPopups([{ id: makeId('pop'), x, y, text: 'Refund +2 FP', tone: 'push' }]);
          soundEngine.playSelect();
          return;
        }

        if (
          tile.terrain !== 'PLAIN' ||
          clickedUnit ||
          tile.trap ||
          prebasePlan.monolithCoords.length >= 2 ||
          remainingFp < 2
        ) {
          return;
        }
        setTiles((prev) =>
          prev.map((row) =>
            row.map((t) =>
              t.x === x && t.y === y ? { ...t, terrain: 'MONOLITH' } : t
            )
          )
        );
        setPrebasePlan((prev) => ({
          ...prev,
          spentPoints: prev.spentPoints + 2,
          monolithCoords: [...prev.monolithCoords, { x, y }],
        }));
        pushPopups([{ id: makeId('pop'), x, y, text: 'Monolith (-2 FP)', tone: 'push' }]);
        soundEngine.playCollision();
        return;
      }

      if (prebaseTool === 'EMBER_MINE' || prebaseTool === 'ROOT_SNARE') {
        const isMineTool = prebaseTool === 'EMBER_MINE';
        const placedList = isMineTool
          ? prebasePlan.emberMineCoords
          : prebasePlan.rootSnareCoords;
        const alreadyPlaced = placedList.some((c) => c.x === x && c.y === y);

        if (alreadyPlaced) {
          setTiles((prev) =>
            prev.map((row) =>
              row.map((t) =>
                t.x === x && t.y === y
                  ? { ...t, trap: undefined, trapOwner: undefined }
                  : t
              )
            )
          );
          setPrebasePlan((prev) => ({
            ...prev,
            spentPoints: Math.max(0, prev.spentPoints - 1),
            emberMineCoords: isMineTool
              ? prev.emberMineCoords.filter((c) => !(c.x === x && c.y === y))
              : prev.emberMineCoords,
            rootSnareCoords: !isMineTool
              ? prev.rootSnareCoords.filter((c) => !(c.x === x && c.y === y))
              : prev.rootSnareCoords,
          }));
          pushPopups([{ id: makeId('pop'), x, y, text: 'Refund +1 FP', tone: 'push' }]);
          soundEngine.playSelect();
          return;
        }

        if (
          x < 1 ||
          x > 5 ||
          !isWalkableTerrain(tile.terrain) ||
          clickedUnit ||
          tile.trap ||
          placedList.length >= 3 ||
          remainingFp < 1
        ) {
          return;
        }

        const trapType = isMineTool ? 'EMBER_MINE' : 'ROOT_SNARE';
        setTiles((prev) =>
          prev.map((row) =>
            row.map((t) =>
              t.x === x && t.y === y
                ? { ...t, trap: trapType, trapOwner: 'PLAYER' }
                : t
            )
          )
        );
        setPrebasePlan((prev) => ({
          ...prev,
          spentPoints: prev.spentPoints + 1,
          emberMineCoords: isMineTool
            ? [...prev.emberMineCoords, { x, y }]
            : prev.emberMineCoords,
          rootSnareCoords: !isMineTool
            ? [...prev.rootSnareCoords, { x, y }]
            : prev.rootSnareCoords,
        }));
        pushPopups([
          {
            id: makeId('pop'),
            x,
            y,
            text: isMineTool ? 'Ember Mine (-1 FP)' : 'Snare (-1 FP)',
            tone: isMineTool ? 'damage' : 'heal',
          },
        ]);
        triggerCombatJuice({
          vfx: [
            {
              kind: 'TRAP',
              fromX: x,
              fromY: y,
              toX: x,
              toY: y,
              color: isMineTool ? '#ef4444' : '#22c55e',
            },
          ],
        });
        soundEngine.playTrapPlace();
      }
    },
    [screenState, tiles, units, prebaseTool, prebaseSelectedUnitId, prebasePlan, pushPopups, pushBanterCues, triggerCombatJuice]
  );

  const getNetClanThreatModifier = useCallback(
    (clanId: ClanId) => {
      const g = grudge[clanId] ?? 0;
      const f = clanFavor[clanId] ?? 0;
      return Math.floor(g / 25) - Math.min(2, Math.floor(f / 25));
    },
    [grudge, clanFavor]
  );

  // Build an Offensive Assault front directly from the Basin Map
  const handlePlanAttack = useCallback(
    (t: TerritoryNode) => {
      const netMod = getNetClanThreatModifier(t.clanId);
      const assaultFront: CouncilFront = {
        territoryId: t.id,
        clanId: t.clanId,
        terrainTemplateId: 'outpost-breach',
        terrainLabel: 'Outpost Breach (Relay Beacons)',
        operationType: 'ASSAULT',
        mutatorId: resolveTerritoryMutatorId(t),
        sunpetalYield: t.sunpetalYield + 2,
        shardYield: t.shardYield + 1,
        threat: Math.max(1, t.threat + netMod),
        seed: 3000 + season * 113 + t.threat * 19,
        storyHook: `Survey enemy Relay Beacons and volatile lanes inside ${t.name} before launching an offensive strike.`,
      };
      setSelectedFront(assaultFront);
      setRecon(EMPTY_RECON);
      setCampaignSubView('RECON');
      setScreenState('CAMPAIGN_MAP');
      soundEngine.playSelect();
    },
    [getNetClanThreatModifier, season]
  );

  // Campaign Council Generation (Rotates across modes & injects Act Finale Bosses on Seasons 4, 8, 12)
  const openCouncil = useCallback(() => {
    const act: 1 | 2 | 3 = season <= 4 ? 1 : season <= 8 ? 2 : 3;
    const bossSpec = getActBossForSeason(season);
    const rng = createSeededRng(7000 + season * 137);

    const attackCandidates = territories.filter((t) => t.status !== 'OWNED');
    const defenseCandidates = territories.filter(
      (t) => (t.act === act || t.status === 'THREATENED') && t.status === 'OWNED'
    );

    const chosen: TerritoryNode[] = [];
    if (bossSpec) {
      const bossTerr =
        territories.find((t) => t.id === bossSpec.preferredTerritoryId) ??
        territories[0];
      if (bossTerr) {
        chosen.push(bossTerr);
      }
    }
    if (attackCandidates.length > 0 && chosen.length < 3) {
      const availAttack = attackCandidates.filter(
        (t) => !chosen.some((c) => c.id === t.id)
      );
      if (availAttack.length > 0) {
        const idx = rng.int(0, availAttack.length - 1);
        chosen.push(availAttack[idx]);
      }
    }
    const pool = [...defenseCandidates, ...attackCandidates].filter(
      (t) => !chosen.some((c) => c.id === t.id)
    );
    while (chosen.length < 3 && pool.length > 0) {
      const idx = rng.int(0, pool.length - 1);
      chosen.push(pool.splice(idx, 1)[0]);
    }

    const offensivePool: OperationType[] = [
      'ASSAULT',
      'CAPTURE_FLAG',
      'ZONE_CONTROL',
      'ESCORT_CONVOY',
      'BATTLE_ROYALE',
    ];
    const defensivePool: OperationType[] = [
      'DEFENSE',
      'ESCORT_CONVOY',
      'ZONE_CONTROL',
      'DEFENSE',
    ];

    const fronts: CouncilFront[] = chosen.map((t, i) => {
      const netClanMod = getNetClanThreatModifier(t.clanId);

      if (bossSpec && i === 0) {
        return {
          territoryId: t.id,
          clanId: bossSpec.clanId,
          terrainTemplateId: bossSpec.terrainTemplateId,
          terrainLabel: bossSpec.title,
          operationType: bossSpec.operationType,
          mutatorId: resolveTerritoryMutatorId(t),
          sunpetalYield: t.sunpetalYield + bossSpec.act + 1,
          shardYield: t.shardYield + 2,
          threat: Math.max(1, Math.max(t.threat, bossSpec.act + 3) + netClanMod),
          seed: 1000 + season * 97 + i * 31,
          storyHook: bossSpec.storyHook,
          isBossFront: true,
          bossId: bossSpec.bossId,
          bossTitle: bossSpec.title,
          bossRewardSummary: bossSpec.rewardSummary,
        };
      }

      const isOffense = t.status !== 'OWNED';
      const opType: OperationType = isOffense
        ? offensivePool[(season + i) % offensivePool.length]
        : i === 2 && season >= 2
        ? 'BATTLE_ROYALE'
        : defensivePool[(season + i) % defensivePool.length];

      const labelByOp: Record<OperationType, string> = {
        DEFENSE: t.terrainLabel,
        ASSAULT: 'Outpost Breach (Relay Beacons)',
        CAPTURE_FLAG: 'Sunpetal Vault (Capture the Flag)',
        ZONE_CONTROL: 'Tri-Sector Relay (Zones A·B·C)',
        BATTLE_ROYALE: 'Crucible Ring (Storm Arena)',
        ESCORT_CONVOY: 'Supply Escort (Convoy Corridor)',
      };

      const hookByOp: Record<OperationType, string> = {
        DEFENSE:
          t.clanId === 'HOLLOW_COURT'
            ? 'Hollow Court envoys probe your defense history for predictable patterns.'
            : `${CLAN_PROFILES[t.clanId].name} warbands mass along ${t.name}.`,
        ASSAULT: `Offensive opening: breach ${CLAN_PROFILES[t.clanId].name} relay beacons in ${t.name} to reclaim the sector.`,
        CAPTURE_FLAG: `Heist contract: ${CLAN_PROFILES[t.clanId].name} hid stolen Sunpetal reserves in ${t.name}. Steal the Core and extract for +2 bonus Sunpetals!`,
        ZONE_CONTROL: `Relay clash: contest Control Zones A, B, and C across ${t.name} to sever ${CLAN_PROFILES[t.clanId].name} logistics.`,
        BATTLE_ROYALE: `Storm Crucible: an Abyssal Rift closes around ${t.name}. Outlast ${CLAN_PROFILES[t.clanId].name} rivals inside the shrinking safe ring.`,
        ESCORT_CONVOY: `Escort contract: shepherd an armored Supply Convoy across ${t.name} to East Extract (Col H) for +2 bonus Sunpetals!`,
      };

      const frontSeed = 1000 + season * 97 + i * 31;
      const hasObjectiveShift =
        opType === 'ESCORT_CONVOY' ||
        (opType === 'DEFENSE' && frontSeed % 2 === 0) ||
        (opType === 'ASSAULT' && frontSeed % 2 === 1);

      return {
        territoryId: t.id,
        clanId: t.clanId,
        terrainTemplateId:
          opType === 'ASSAULT'
            ? 'outpost-breach'
            : opType === 'CAPTURE_FLAG'
            ? 'vault-heist'
            : opType === 'ZONE_CONTROL'
            ? 'tri-sector-relay'
            : opType === 'BATTLE_ROYALE'
            ? 'crucible-ring'
            : opType === 'ESCORT_CONVOY'
            ? 'supply-convoy'
            : t.terrainTemplateId,
        terrainLabel: labelByOp[opType],
        operationType: opType,
        mutatorId: resolveTerritoryMutatorId(t),
        sunpetalYield:
          opType === 'CAPTURE_FLAG' || opType === 'ESCORT_CONVOY'
            ? t.sunpetalYield + 3
            : isOffense
            ? t.sunpetalYield + 2
            : t.sunpetalYield,
        shardYield: isOffense ? t.shardYield + 1 : t.shardYield,
        threat: Math.max(1, t.threat + netClanMod),
        seed: frontSeed,
        storyHook: hookByOp[opType],
        hasObjectiveShift,
      };
    });

    setCouncilFronts(fronts);
    setCampaignSubView('COUNCIL');
    setScreenState('CAMPAIGN_MAP');
  }, [season, territories, getNetClanThreatModifier]);

  const checkOutcome = useCallback(
    (
      nextUnits: Unit[],
      nextTiles: Tile[][],
      currentTurn: number,
      afterEnemyTurn: boolean
    ): 'VICTORY' | 'DEFEAT' | null => {
      const alivePlayers = nextUnits.filter((u) => u.faction === 'PLAYER' && u.hp > 0);
      const aliveEnemies = nextUnits.filter((u) => u.faction === 'ENEMY' && u.hp > 0);
      const opType = activeMission.operationType ?? 'DEFENSE';
      const convoyState = getConvoyStatus(nextUnits, nextTiles);
      const flagState = getFlagStatus(nextUnits, nextTiles);

      if (opType === 'ESCORT_CONVOY') {
        if (!convoyState.convoy) {
          return 'DEFEAT';
        }
        if (convoyState.extracted) {
          return 'VICTORY';
        }
        if (afterEnemyTurn && currentTurn >= activeMission.totalTurns) {
          return 'DEFEAT';
        }
        return null;
      }

      if (alivePlayers.length === 0) {
        return 'DEFEAT';
      }

      const pendingReinforcements = activeMission.reinforcements.some(
        (w) => w.turn > currentTurn
      );

      if (opType === 'ASSAULT') {
        if (flagState.extracted) {
          return 'VICTORY';
        }
        const beacons = countActiveBeacons(nextTiles);
        if (beacons.total > 0 && beacons.alive === 0) {
          return 'VICTORY';
        }
        if (beacons.total === 0 && aliveEnemies.length === 0 && !pendingReinforcements) {
          return 'VICTORY';
        }
        if (afterEnemyTurn && currentTurn >= activeMission.totalTurns && beacons.alive > 0) {
          return 'DEFEAT';
        }
        return null;
      }

      if (opType === 'CAPTURE_FLAG') {
        if (flagState.extracted) {
          return 'VICTORY';
        }
        if (aliveEnemies.length === 0 && !pendingReinforcements && flagState.carrier) {
          return 'VICTORY';
        }
        if (afterEnemyTurn && currentTurn >= activeMission.totalTurns && !flagState.extracted) {
          return 'DEFEAT';
        }
        return null;
      }

      if (opType === 'ZONE_CONTROL') {
        const zones = countControlledZones(nextTiles);
        if (afterEnemyTurn && zones.total > 0 && zones.player === zones.total) {
          return 'VICTORY';
        }
        if (aliveEnemies.length === 0 && !pendingReinforcements && zones.player > zones.enemy) {
          return 'VICTORY';
        }
        if (afterEnemyTurn && currentTurn >= activeMission.totalTurns) {
          return zones.player > zones.enemy ? 'VICTORY' : 'DEFEAT';
        }
        return null;
      }

      if (opType === 'BATTLE_ROYALE') {
        if (aliveEnemies.length === 0 && !pendingReinforcements) {
          return 'VICTORY';
        }
        if (afterEnemyTurn && currentTurn >= activeMission.totalTurns && aliveEnemies.length > 0) {
          return 'DEFEAT';
        }
        return null;
      }

      if (convoyState.extracted) {
        return 'VICTORY';
      }

      let shrinesAlive = 0;
      for (const row of nextTiles) {
        for (const t of row) {
          if (t.terrain === 'SHRINE' && (t.shrineHp ?? 0) > 0) {
            shrinesAlive++;
          }
        }
      }

      if (shrinesAlive === 0) {
        return 'DEFEAT';
      }

      if (aliveEnemies.length === 0 && !pendingReinforcements) {
        return 'VICTORY';
      }

      if (afterEnemyTurn && currentTurn >= activeMission.totalTurns) {
        return 'VICTORY';
      }

      return null;
    },
    [activeMission]
  );

  const finalizeBattleOutcome = useCallback(
    (
      victory: boolean,
      finalUnits: Unit[],
      finalTiles: Tile[][],
      finalForecasts: TurnForecast[]
    ) => {
      setDebriefVictory(victory);

      if (runMode === 'CAMPAIGN') {
        const groveEndCount = finalUnits.filter(
          (u) =>
            u.faction === 'PLAYER' &&
            u.hp > 0 &&
            finalTiles[u.y]?.[u.x]?.terrain === 'BLOSSOM'
        ).length;
        const conduitEndCount = finalUnits.filter(
          (u) =>
            u.faction === 'PLAYER' &&
            u.hp > 0 &&
            finalTiles[u.y]?.[u.x]?.terrain === 'CONDUIT'
        ).length;

        const shieldsPlaced = prebasePlan.shieldedShrineCoords.length;
        const monolithsPlaced = prebasePlan.monolithCoords.length;
        const dominantCounterTag: DefenseHistoryEntry['dominantCounterTag'] =
          shieldsPlaced >= monolithsPlaced && shieldsPlaced >= groveEndCount
            ? 'SHIELDS'
            : monolithsPlaced >= groveEndCount
            ? 'MONOLITHS'
            : 'GROVE_COVER';

        setDefenseHistory((prev) => [
          ...prev,
          {
            season,
            shieldsPlaced,
            monolithsPlaced,
            groveEndCount,
            conduitEndCount,
            dominantCounterTag,
          },
        ]);

        setKennel((prev) =>
          prev.map((comp) => {
            if (!deployedCompanionIds.includes(comp.id)) return comp;
            const nextBattles = (comp.battlesFought ?? 0) + 1;
            const curStage = resolveGrowthStage(comp);
            const nextStage: ConstructGrowthStage =
              nextBattles >= 3 ? 3 : nextBattles >= 1 ? (curStage < 2 ? 2 : curStage) : curStage;
            return {
              ...comp,
              battlesFought: nextBattles,
              growthStage: nextStage,
            };
          })
        );

        if (victory && selectedFront) {
          setTerritories((prev) =>
            prev.map((t) =>
              t.id === selectedFront.territoryId
                ? { ...t, status: 'OWNED', threat: Math.max(1, t.threat - 1) }
                : t
            )
          );
          if (
            selectedFront.operationType === 'ASSAULT' ||
            selectedFront.operationType === 'CAPTURE_FLAG'
          ) {
            const cid = selectedFront.clanId;
            setGrudge((prev) => ({
              ...prev,
              [cid]: Math.min(100, (prev[cid] ?? 0) + 10),
            }));
          }
        }
      }

      if (runMode === 'TRIAL' && activeTrialCase) {
        const resolved = finalForecasts.filter((f) => f.actualPlinthHp !== undefined);
        const totalErr = resolved.reduce(
          (acc, f) =>
            acc +
            Math.abs(f.predictedPlinthHp - (f.actualPlinthHp ?? f.predictedPlinthHp)) +
            Math.abs(
              f.predictedEnemiesRemaining -
                (f.actualEnemiesRemaining ?? f.predictedEnemiesRemaining)
            ),
          0
        );
        const finalPlinthHp = totalShrineHp(finalTiles);
        const maxPlinth = 8;
        const solverBest = turn1Solver?.bestPlinthHp ?? maxPlinth;
        const planQuality = victory
          ? Math.min(100, Math.max(50, Math.round((finalPlinthHp / Math.max(1, solverBest)) * 100)))
          : Math.min(45, Math.round((finalPlinthHp / maxPlinth) * 45));

        const survivedWorstCase =
          victory && finalPlinthHp >= Math.max(2, (turn1Solver?.bestPlinthHp ?? 4) - 2);

        setTrialTelemetry((prev) => [
          {
            id: makeId('trial'),
            caseId: activeTrialCase.id,
            phase: activeTrialCase.phase,
            seed: activeTrialCase.seed,
            forecastError: totalErr,
            undoCount: undoCountThisBattle,
            timeToFirstPlanMs:
              firstPlanTimeMsRef.current ?? Date.now() - battleStartTimeRef.current,
            planQualityVsSolver: planQuality,
            reconTiersBought: 0,
            survivedDrawnRaid: victory,
            survivedWorstCaseRaid: survivedWorstCase,
            abilitiesTested: activeTrialCase.abilityTags,
            timestamp: Date.now(),
          },
          ...prev,
        ]);
      }

      if (runMode === 'DRILL' && activeDrill) {
        if (victory) {
          const resolved = finalForecasts.filter((f) => f.actualPlinthHp !== undefined);
          const err = resolved.reduce(
            (acc, f) =>
              acc +
              Math.abs(f.predictedPlinthHp - (f.actualPlinthHp ?? f.predictedPlinthHp)) +
              Math.abs(
                f.predictedEnemiesRemaining -
                  (f.actualEnemiesRemaining ?? f.predictedEnemiesRemaining)
              ),
            0
          );
          const remainingEnemies = finalUnits.filter(
            (u) => u.faction === 'ENEMY' && u.hp > 0
          ).length;
          const drillKills = Math.max(
            enemiesDefeated,
            activeDrill.mission.initialEnemies.length - remainingEnemies
          );
          const grade: 'OPTIMAL' | 'CLEARED' =
            (resolved.length > 0 && err === 0) ||
            collisionsTriggered > 0 ||
            drillKills >= activeDrill.mission.initialEnemies.length
              ? 'OPTIMAL'
              : 'CLEARED';

          setCompletedDrillIds((prev) =>
            prev.includes(activeDrill.id) ? prev : [...prev, activeDrill.id]
          );
          setDrillBestGrades((prev) => ({
            ...prev,
            [activeDrill.id]:
              prev[activeDrill.id] === 'OPTIMAL' ? 'OPTIMAL' : grade,
          }));

          if (!claimedDrillBonusIds.includes(activeDrill.id)) {
            setClaimedDrillBonusIds((prev) => [...prev, activeDrill.id]);
            setShards((s) => s + 1);
            setDrillDebriefBonusAwarded(true);
          } else {
            setDrillDebriefBonusAwarded(false);
          }
        } else {
          setDrillDebriefBonusAwarded(false);
        }
      }

      if (runMode === 'SKIRMISH' && victory) {
        setCompletedMissionIds((prev) =>
          prev.includes(activeMission.id) ? prev : [...prev, activeMission.id]
        );
      }

      setScreenState('DEBRIEF');
    },
    [
      runMode,
      prebasePlan,
      season,
      deployedCompanionIds,
      selectedFront,
      activeTrialCase,
      activeDrill,
      claimedDrillBonusIds,
      collisionsTriggered,
      enemiesDefeated,
      turn1Solver,
      undoCountThisBattle,
      activeMission.id,
    ]
  );

  const selectedUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId && u.hp > 0) ?? null,
    [units, selectedUnitId]
  );

  const reachableTiles = useMemo(() => {
    if (
      screenState !== 'PLAYING' ||
      turnPhase !== 'PLAYER_TURN' ||
      !selectedUnit ||
      selectedUnit.faction !== 'PLAYER' ||
      selectedUnit.hasMoved
    ) {
      return [];
    }
    return getReachableTiles(selectedUnit, tiles, units);
  }, [screenState, turnPhase, selectedUnit, tiles, units]);

  const targetableTiles = useMemo(() => {
    if (
      screenState !== 'PLAYING' ||
      turnPhase !== 'PLAYER_TURN' ||
      !selectedUnit ||
      selectedUnit.faction !== 'PLAYER' ||
      selectedUnit.hasActed ||
      !activeAbility ||
      ep < activeAbility.epCost
    ) {
      return [];
    }
    return getTargetableTiles(
      selectedUnit,
      activeAbility,
      tiles,
      units,
      activeMission.mutatorId
    );
  }, [
    screenState,
    turnPhase,
    selectedUnit,
    activeAbility,
    ep,
    tiles,
    units,
    activeMission.mutatorId,
  ]);

  // Incoming wave edge markers based on Standard vs Veteran visibility + Recon Tier 3
  const incomingWaveMarkers: WaveEdgeMarker[] = useMemo(() => {
    if (screenState !== 'PLAYING') return [];
    const nextWave = activeMission.reinforcements.find((w) => w.turn === turn + 1);
    const earlyWave =
      runMode === 'CAMPAIGN' && recon.tier3Timing
        ? activeMission.reinforcements.find((w) => w.turn === turn + 2)
        : undefined;

    const markers: WaveEdgeMarker[] = [];
    if (nextWave) {
      for (const s of nextWave.spawns) {
        markers.push({
          x: s.x,
          y: s.y,
          unitClass: s.unitClass,
          hidden: difficulty === 'Veteran' && !(runMode === 'CAMPAIGN' && recon.tier3Timing),
        });
      }
    }
    if (earlyWave) {
      for (const s of earlyWave.spawns) {
        if (!markers.some((m) => m.x === s.x && m.y === s.y)) {
          markers.push({
            x: s.x,
            y: s.y,
            unitClass: s.unitClass,
            hidden: false,
          });
        }
      }
    }
    return markers;
  }, [screenState, activeMission, turn, difficulty, runMode, recon.tier3Timing]);

  const prebaseReachableTiles: GridCoord[] = useMemo(() => {
    if (screenState !== 'PREBASE' || prebaseTool !== 'DEPLOY' || !prebaseSelectedUnitId) {
      return [];
    }
    const coords: GridCoord[] = [];
    for (let y = 0; y < tiles.length; y++) {
      for (let x = 0; x <= 2; x++) {
        const t = tiles[y]?.[x];
        if (t && isWalkableTerrain(t.terrain) && !getUnitAt(units, x, y)) {
          coords.push({ x, y });
        }
      }
    }
    return coords;
  }, [screenState, prebaseTool, prebaseSelectedUnitId, tiles, units]);

  const prebaseTargetableTiles: GridCoord[] = useMemo(() => {
    if (screenState !== 'PREBASE') return [];
    const remainingFp = prebasePlan.fortificationBudget - prebasePlan.spentPoints;
    const coords: GridCoord[] = [];

    if (prebaseTool === 'SHIELD') {
      for (let y = 0; y < tiles.length; y++) {
        for (let x = 0; x < (tiles[y]?.length ?? 0); x++) {
          const t = tiles[y][x];
          if (t.terrain === 'SHRINE' && (remainingFp >= 1 || t.shrineShielded)) {
            coords.push({ x, y });
          }
        }
      }
    } else if (prebaseTool === 'MONOLITH') {
      for (let y = 0; y < tiles.length; y++) {
        for (let x = 0; x < (tiles[y]?.length ?? 0); x++) {
          const t = tiles[y][x];
          const isPlacedSeed = prebasePlan.monolithCoords.some(
            (c) => c.x === x && c.y === y
          );
          if (
            isPlacedSeed ||
            (t.terrain === 'PLAIN' &&
              !getUnitAt(units, x, y) &&
              !t.trap &&
              prebasePlan.monolithCoords.length < 2 &&
              remainingFp >= 2)
          ) {
            coords.push({ x, y });
          }
        }
      }
    } else if (prebaseTool === 'EMBER_MINE' || prebaseTool === 'ROOT_SNARE') {
      const placedList =
        prebaseTool === 'EMBER_MINE'
          ? prebasePlan.emberMineCoords
          : prebasePlan.rootSnareCoords;
      for (let y = 0; y < tiles.length; y++) {
        for (let x = 1; x <= 5; x++) {
          const t = tiles[y]?.[x];
          if (!t) continue;
          const isPlacedSeed = placedList.some((c) => c.x === x && c.y === y);
          if (
            isPlacedSeed ||
            (isWalkableTerrain(t.terrain) &&
              !getUnitAt(units, x, y) &&
              !t.trap &&
              placedList.length < 3 &&
              remainingFp >= 1)
          ) {
            coords.push({ x, y });
          }
        }
      }
    }
    return coords;
  }, [screenState, prebaseTool, prebasePlan, tiles, units]);

  const maxUndosAllowed = runMode === 'TRIAL' ? trialUndoCap : 99;

  const saveSnapshot = useCallback(
    (
      curUnits: Unit[],
      curTiles: Tile[][],
      curEp: number,
      curCollisions: number,
      curDefeated: number
    ) => {
      if (firstPlanTimeMsRef.current === null) {
        firstPlanTimeMsRef.current = Date.now() - battleStartTimeRef.current;
      }
      setUndoStack((prev) => [
        ...prev,
        {
          units: curUnits.map((u) => ({
            ...u,
            intent: u.intent ? { ...u.intent } : u.intent,
          })),
          tiles: curTiles.map((row) => row.map((t) => ({ ...t }))),
          ep: curEp,
          collisionsTriggered: curCollisions,
          enemiesDefeated: curDefeated,
        },
      ]);
    },
    []
  );

  const handleUndo = useCallback(() => {
    if (
      turnPhase !== 'PLAYER_TURN' ||
      undoStack.length === 0 ||
      undoCountThisBattle >= maxUndosAllowed
    ) {
      return;
    }
    const last = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setUndoCountThisBattle((c) => c + 1);
    setUnits(last.units);
    setTiles(last.tiles);
    setEp(last.ep);
    setCollisionsTriggered(last.collisionsTriggered);
    setEnemiesDefeated(last.enemiesDefeated);
    soundEngine.playSelect();
  }, [turnPhase, undoStack, undoCountThisBattle, maxUndosAllowed]);

  const handleTileClick = useCallback(
    (x: number, y: number) => {
      if (screenState === 'PREBASE') {
        handlePrebaseTileClick(x, y);
        return;
      }
      if (screenState !== 'PLAYING' || turnPhase !== 'PLAYER_TURN') return;

      const clickedUnit = getUnitAt(units, x, y);

      if (
        selectedUnit &&
        activeAbility &&
        targetableTiles.some((c) => c.x === x && c.y === y)
      ) {
        saveSnapshot(units, tiles, ep, collisionsTriggered, enemiesDefeated);

        const res = resolvePlayerAbility(
          selectedUnit.id,
          activeAbility,
          x,
          y,
          units,
          tiles,
          turn
        );

        const bossPhase = checkBossPhaseTransition(
          res.units,
          activeMission,
          turn
        );
        const resolvedUnits = bossPhase.units;
        if (bossPhase.triggeredBeat) {
          setActiveStoryBeat(bossPhase.triggeredBeat);
        }

        const nextEp = Math.max(0, ep - activeAbility.epCost);
        const nextCollisions = collisionsTriggered + res.collisionsAdded;
        const nextDefeated = enemiesDefeated + res.killsAdded;

        setUnits(resolvedUnits);
        setTiles(res.tiles);
        setEp(nextEp);
        setCollisionsTriggered(nextCollisions);
        setEnemiesDefeated(nextDefeated);
        setActiveAbility(null);

        const allPopups = [...res.popups, ...bossPhase.phasePopups];
        const allEvents = [...res.events, ...bossPhase.phaseEvents];
        if (allPopups.length > 0) pushPopups(allPopups);
        if (res.banterCues.length > 0) {
          pushBanterCues(res.banterCues, [...units, ...resolvedUnits]);
        }
        if (allEvents.length > 0) {
          setCombatLog((prev) => [...allEvents.reverse(), ...prev]);
        }

        const hitIds = units
          .filter((before) => {
            const after = resolvedUnits.find((u) => u.id === before.id);
            return !after || after.hp < before.hp;
          })
          .map((u) => u.id);

        const podOrBlast = res.popups.some(
          (p) => p.text.includes('Pod') || p.text.includes('Chasm')
        );
        const vfxBurst: Omit<CombatVfx, 'id'>[] = [...bossPhase.phaseVfx];
        if (activeAbility.placeTrap || activeAbility.environmentEffect) {
          vfxBurst.push({
            kind: 'TRAP',
            fromX: selectedUnit.x,
            fromY: selectedUnit.y,
            toX: x,
            toY: y,
            color: activeAbility.placeTrap === 'EMBER_MINE' || activeAbility.environmentEffect === 'IGNITE'
              ? '#ef4444'
              : '#22c55e',
          });
          soundEngine.playTrapPlace();
        } else if (res.didHeal || activeAbility.shieldShrine) {
          vfxBurst.push({
            kind: activeAbility.shieldShrine ? 'CAPTURE' : 'HEAL',
            fromX: selectedUnit.x,
            fromY: selectedUnit.y,
            toX: x,
            toY: y,
          });
          if (activeAbility.shieldShrine) soundEngine.playShield();
          else soundEngine.playHeal();
        } else {
          const isRanged = activeAbility.maxRange >= 3 || activeAbility.id.includes('prism');
          vfxBurst.push({
            kind: isRanged ? 'BOLT' : 'SLASH',
            fromX: selectedUnit.x,
            fromY: selectedUnit.y,
            toX: x,
            toY: y,
            color: isRanged ? '#38bdf8' : '#f97316',
          });
          if (res.didCollide || podOrBlast) {
            vfxBurst.push({
              kind: 'SHOCKWAVE',
              fromX: x,
              fromY: y,
              toX: x,
              toY: y,
              color: podOrBlast ? '#ef4444' : '#fb923c',
            });
          }
          if (podOrBlast) soundEngine.playExplosion();
          else if (res.didCollide || bossPhase.phaseVfx.length > 0) soundEngine.playCollision();
          else if (isRanged) soundEngine.playBolt();
          else soundEngine.playAttack();
        }

        triggerCombatJuice({
          vfx: vfxBurst,
          actingId: selectedUnit.id,
          hitIds,
          shake:
            res.didCollide ||
            podOrBlast ||
            res.killsAdded > 0 ||
            bossPhase.phaseVfx.length > 0,
        });

        const outcome = checkOutcome(resolvedUnits, res.tiles, turn, false);
        if (outcome === 'VICTORY') {
          soundEngine.playVictory();
          finalizeBattleOutcome(true, resolvedUnits, res.tiles, forecasts);
        } else if (outcome === 'DEFEAT') {
          soundEngine.playDefeat();
          finalizeBattleOutcome(false, resolvedUnits, res.tiles, forecasts);
        }
        return;
      }

      if (clickedUnit && clickedUnit.faction === 'PLAYER') {
        setSelectedUnitId(clickedUnit.id);
        setActiveAbility(!clickedUnit.hasActed ? clickedUnit.abilities[0] : null);
        soundEngine.playSelect();
        return;
      }

      if (
        selectedUnit &&
        selectedUnit.faction === 'PLAYER' &&
        reachableTiles.some((c) => c.x === x && c.y === y)
      ) {
        saveSnapshot(units, tiles, ep, collisionsTriggered, enemiesDefeated);

        let nextTiles = tiles.map((row) => row.map((t) => ({ ...t })));
        const movePopups: FloatingPopup[] = [];
        const moveEvents: CombatEvent[] = [];
        const moveBanterCues: BanterCue[] = [];
        const prevZoneOwner = tiles[y]?.[x]?.zoneOwner;
        const wasCarryingFlag = Boolean(selectedUnit.carryingFlag);

        let movedUnits = units.map((u) =>
          u.id === selectedUnit.id ? { ...u, x, y, hasMoved: true } : { ...u }
        );
        const movedUnit = movedUnits.find((u) => u.id === selectedUnit.id);
        if (movedUnit && nextTiles[y]?.[x]) {
          applyTileEntryEffects(
            movedUnit,
            nextTiles[y][x],
            nextTiles,
            turn,
            movePopups,
            moveEvents,
            moveBanterCues,
            false
          );
          movedUnits = movedUnits.filter((u) => u.hp > 0);
        }

        setUnits(movedUnits);
        setTiles(nextTiles);
        if (movePopups.length > 0) pushPopups(movePopups);
        if (moveBanterCues.length > 0) pushBanterCues(moveBanterCues, movedUnits);
        if (moveEvents.length > 0) {
          setCombatLog((prev) => [...moveEvents.reverse(), ...prev]);
        }

        if (movedUnit && movedUnit.hp > 0 && !selectedUnit.hasActed && !activeAbility) {
          setActiveAbility(selectedUnit.abilities[0]);
        }

        const pickedUpFlag = !wasCarryingFlag && Boolean(movedUnit?.carryingFlag);
        const capturedZone =
          prevZoneOwner !== undefined && nextTiles[y]?.[x]?.zoneOwner === 'PLAYER' && prevZoneOwner !== 'PLAYER';
        const hitTrapOrStorm = movePopups.some((p) => p.tone === 'damage');

        if (hitTrapOrStorm) {
          soundEngine.playExplosion();
          triggerCombatJuice({
            vfx: [{ kind: 'SHOCKWAVE', fromX: x, fromY: y, toX: x, toY: y, color: '#ef4444' }],
            hitIds: movedUnit ? [movedUnit.id] : [],
            shake: true,
          });
        } else if (pickedUpFlag) {
          soundEngine.playFlagPickup();
          triggerCombatJuice({
            vfx: [{ kind: 'CAPTURE', fromX: x, fromY: y, toX: x, toY: y, color: '#f97316' }],
            actingId: selectedUnit.id,
          });
        } else if (capturedZone) {
          soundEngine.playZoneCapture();
          triggerCombatJuice({
            vfx: [{ kind: 'CAPTURE', fromX: x, fromY: y, toX: x, toY: y, color: '#3b82f6' }],
            actingId: selectedUnit.id,
          });
        } else {
          soundEngine.playMove();
          triggerCombatJuice({ actingId: selectedUnit.id });
        }

        const outcome = checkOutcome(movedUnits, nextTiles, turn, false);
        if (outcome === 'VICTORY') {
          soundEngine.playVictory();
          finalizeBattleOutcome(true, movedUnits, nextTiles, forecasts);
        } else if (outcome === 'DEFEAT') {
          soundEngine.playDefeat();
          finalizeBattleOutcome(false, movedUnits, nextTiles, forecasts);
        }
        return;
      }

      if (clickedUnit && clickedUnit.faction === 'ENEMY') {
        setSelectedUnitId(clickedUnit.id);
        setActiveAbility(null);
        soundEngine.playSelect();
        return;
      }

      setSelectedUnitId(null);
      setActiveAbility(null);
    },
    [
      screenState,
      handlePrebaseTileClick,
      turnPhase,
      units,
      selectedUnit,
      activeAbility,
      targetableTiles,
      reachableTiles,
      tiles,
      ep,
      collisionsTriggered,
      enemiesDefeated,
      turn,
      forecasts,
      saveSnapshot,
      pushPopups,
      pushBanterCues,
      checkBossPhaseTransition,
      triggerCombatJuice,
      checkOutcome,
      finalizeBattleOutcome,
      activeMission,
    ]
  );

  const handleTameUnit = useCallback(
    (tamerId: string, targetId: string) => {
      if (turnPhase !== 'PLAYER_TURN' || ep < 1) return;
      saveSnapshot(units, tiles, ep, collisionsTriggered, enemiesDefeated);

      const res = resolveTameTarget(tamerId, targetId, units, turn);
      setUnits(res.units);
      setEp((prev) => Math.max(0, prev - 1));
      setEnemiesDefeated((d) => d + 1);
      setActiveAbility(null);
      if (res.popups.length > 0) pushPopups(res.popups);
      const tamer = res.units.find((u) => u.id === tamerId);
      if (tamer) {
        pushBanterCues(
          [
            {
              unitId: tamer.id,
              x: tamer.x,
              y: tamer.y,
              trigger: 'SUPPORT_OR_TRAP',
            },
          ],
          res.units
        );
      }
      if (res.events.length > 0) {
        setCombatLog((prev) => [...res.events.reverse(), ...prev]);
      }
      const targetBefore = units.find((u) => u.id === targetId);
      triggerCombatJuice({
        vfx: targetBefore
          ? [
              {
                kind: 'HEAL',
                fromX: tamer?.x ?? targetBefore.x,
                fromY: tamer?.y ?? targetBefore.y,
                toX: targetBefore.x,
                toY: targetBefore.y,
                color: '#10b981',
              },
            ]
          : undefined,
        actingId: tamerId,
      });
      soundEngine.playTame();

      if (res.tamedUnit) {
        const tamed = res.tamedUnit;
        const family: CompanionRecord['family'] =
          tamed.unitClass === 'DRONE'
            ? 'Avian'
            : tamed.unitClass === 'HOUND'
            ? 'Mustelid'
            : 'Chelonian';
        const playerClass: CompanionRecord['unitClass'] =
          tamed.unitClass === 'DRONE'
            ? tamed.isPrize
              ? 'OWL'
              : 'KESTREL'
            : tamed.unitClass === 'HOUND'
            ? tamed.isPrize
              ? 'BADGER'
              : 'AILURUS'
            : 'MOSSBACK';

        if (kennel.length < 9) {
          setKennel((prev) => [
            ...prev,
            {
              id: makeId('comp'),
              name: tamed.isPrize ? `Captured ${tamed.name}` : `Tamed ${tamed.name}`,
              pilotName: tamed.isPrize ? 'Reclaimed Prize Frame' : 'Bonded Wild Frame',
              unitClass: playerClass,
              family,
              bondLevel: 1,
              growthStage: 1,
              battlesFought: 0,
              selectedPerks: {},
              baseHp: tamed.isPrize ? 9 : 8,
              baseMove: tamed.moveRange,
              baseArmor: tamed.armor,
              voice: tamed.isPrize ? 'Bulwark' : 'Kinetic',
              cooldownSeasons: 0,
              origin: tamed.isPrize ? 'Prize' : 'Tamed',
              recruitedClan: tamed.clanId,
            },
          ]);
        }

        if (tamed.isPrize && tamed.clanId) {
          const cid = tamed.clanId;
          setGrudge((prev) => ({
            ...prev,
            [cid]: (prev[cid] ?? 0) + 25,
          }));
        }
      }

      const outcome = checkOutcome(res.units, tiles, turn, false);
      if (outcome === 'VICTORY') {
        soundEngine.playVictory();
        finalizeBattleOutcome(true, res.units, tiles, forecasts);
      }
    },
    [
      turnPhase,
      ep,
      units,
      tiles,
      collisionsTriggered,
      enemiesDefeated,
      turn,
      kennel.length,
      forecasts,
      saveSnapshot,
      pushPopups,
      pushBanterCues,
      checkOutcome,
      finalizeBattleOutcome,
    ]
  );

  const handleWaitUnit = useCallback(
    (unitId: string) => {
      if (turnPhase !== 'PLAYER_TURN') return;
      saveSnapshot(units, tiles, ep, collisionsTriggered, enemiesDefeated);
      setUnits((prev) =>
        prev.map((u) =>
          u.id === unitId ? { ...u, hasMoved: true, hasActed: true } : u
        )
      );
      setActiveAbility(null);
      soundEngine.playSelect();
    },
    [turnPhase, units, tiles, ep, collisionsTriggered, enemiesDefeated, saveSnapshot]
  );

  const executeEnemyTurnWithForecast = useCallback(
    (wager?: { predictedPlinthHp: number; predictedEnemiesRemaining: number }) => {
      setForecastModalOpen(false);
      soundEngine.playEndTurn();
      setTurnPhase('ENEMY_TURN');
      setSelectedUnitId(null);
      setActiveAbility(null);
      setUndoStack([]);

      const actingEnemies = units.filter(
        (u) => u.faction === 'ENEMY' && u.hp > 0 && u.intent
      );

      let workingUnits = units.map((u) => ({ ...u }));
      let workingTiles = tiles.map((row) => row.map((t) => ({ ...t })));

      const stepDelay = 450;

      actingEnemies.forEach((enemy, idx) => {
        const tid = window.setTimeout(() => {
          setActiveEnemyActingId(enemy.id);
          const beforeUnits = workingUnits;
          const intentTargetX = enemy.intent?.targetX ?? enemy.x;
          const intentTargetY = enemy.intent?.targetY ?? enemy.y;
          const res = executeSingleEnemyIntent(
            enemy.id,
            workingUnits,
            workingTiles,
            turn
          );
          workingUnits = res.units;
          workingTiles = res.tiles;
          setUnits(workingUnits);
          setTiles(workingTiles);
          if (res.popups.length > 0) pushPopups(res.popups);
          if (res.banterCues.length > 0) {
            pushBanterCues(res.banterCues, [...beforeUnits, ...res.units]);
          }
          if (res.events.length > 0) {
            setCombatLog((prev) => [...res.events.reverse(), ...prev]);
          }

          const hitIds = beforeUnits
            .filter((before) => {
              const after = res.units.find((u) => u.id === before.id);
              return !after || after.hp < before.hp;
            })
            .map((u) => u.id);
          const isRangedEnemy = enemy.unitClass === 'DRONE';
          const heavyImpact = hitIds.length > 0 || res.popups.some((p) => p.tone === 'destroy');

          const splashCoords = enemy.intent?.splashCoords ?? [];
          triggerCombatJuice({
            vfx: [
              {
                kind: isRangedEnemy ? 'BOLT' : 'SLASH',
                fromX: enemy.x,
                fromY: enemy.y,
                toX: intentTargetX,
                toY: intentTargetY,
                color: '#ef4444',
              },
              ...(heavyImpact || splashCoords.length > 0
                ? [
                    {
                      kind: 'SHOCKWAVE' as const,
                      fromX: intentTargetX,
                      fromY: intentTargetY,
                      toX: intentTargetX,
                      toY: intentTargetY,
                      color: '#dc2626',
                    },
                    ...splashCoords.map((sc) => ({
                      kind: 'SHOCKWAVE' as const,
                      fromX: sc.x,
                      fromY: sc.y,
                      toX: sc.x,
                      toY: sc.y,
                      color: '#f97316',
                    })),
                  ]
                : []),
            ],
            actingId: enemy.id,
            hitIds,
            shake: heavyImpact || splashCoords.length > 0,
          });
          if (isRangedEnemy) soundEngine.playBolt();
          else soundEngine.playAttack();
        }, idx * stepDelay + 160);
        timersRef.current.push(tid);
      });

      const finishDelay = actingEnemies.length * stepDelay + 340;
      const finishTid = window.setTimeout(() => {
        setActiveEnemyActingId(null);

        const opType = activeMission.operationType ?? 'DEFENSE';

        // Battle Royale Storm Burn on active storm tiles
        if (opType === 'BATTLE_ROYALE') {
          const stormRes = applyBattleRoyaleStormDamage(workingUnits, workingTiles, turn);
          workingUnits = stormRes.units;
          workingTiles = stormRes.tiles;
          if (stormRes.enemyKills > 0) {
            setEnemiesDefeated((d) => d + stormRes.enemyKills);
          }
          if (stormRes.popups.length > 0) {
            pushPopups(stormRes.popups);
            soundEngine.playStormBurn();
            triggerCombatJuice({
              vfx: stormRes.popups.map((p) => ({
                kind: 'SHOCKWAVE',
                fromX: p.x,
                fromY: p.y,
                toX: p.x,
                toY: p.y,
                color: '#dc2626',
              })),
              shake: true,
            });
          }
          if (stormRes.banterCues.length > 0) pushBanterCues(stormRes.banterCues, workingUnits);
          if (stormRes.events.length > 0) {
            setCombatLog((prev) => [...stormRes.events.reverse(), ...prev]);
          }
          setUnits(workingUnits);
          setTiles(workingTiles);
        }

        const fire = resolveBattlefieldFire(workingUnits, workingTiles, turn);
        workingUnits = fire.units;
        workingTiles = fire.tiles;
        if (fire.killsAdded > 0) setEnemiesDefeated((count) => count + fire.killsAdded);
        if (fire.popups.length > 0) pushPopups(fire.popups);
        if (fire.events.length > 0) setCombatLog((prev) => [...fire.events, ...prev]);

        const actualPlinthHp =
          opType === 'ASSAULT'
            ? totalBeaconHp(workingTiles)
            : opType === 'ZONE_CONTROL'
            ? countControlledZones(workingTiles).player
            : opType === 'ESCORT_CONVOY'
            ? getConvoyStatus(workingUnits, workingTiles).hp
            : opType === 'CAPTURE_FLAG' || opType === 'BATTLE_ROYALE'
            ? workingUnits
                .filter((u) => u.faction === 'PLAYER' && u.hp > 0)
                .reduce((acc, u) => acc + u.hp, 0)
            : totalShrineHp(workingTiles);
        const actualEnemiesRemaining = workingUnits.filter(
          (u) => u.faction === 'ENEMY' && u.hp > 0
        ).length;

        let wagerEpDelta = 0;
        let updatedForecasts = forecasts;

        if (wager) {
          const err =
            Math.abs(wager.predictedPlinthHp - actualPlinthHp) +
            Math.abs(wager.predictedEnemiesRemaining - actualEnemiesRemaining);

          updatedForecasts = [
            ...forecasts,
            {
              turn,
              predictedPlinthHp: wager.predictedPlinthHp,
              predictedEnemiesRemaining: wager.predictedEnemiesRemaining,
              actualPlinthHp,
              actualEnemiesRemaining,
            },
          ];
          setForecasts(updatedForecasts);

          const leadUnit = workingUnits.find((u) => u.faction === 'PLAYER' && u.hp > 0);
          if (err === 0) {
            wagerEpDelta = 1;
            if (runMode === 'CAMPAIGN') setSunpetals((s) => s + 1);
            if (leadUnit) {
              pushPopups([
                {
                  id: makeId('pop'),
                  x: leadUnit.x,
                  y: leadUnit.y,
                  text: 'Forecast Exact! +1 EP',
                  tone: 'heal',
                },
              ]);
            }
            setCombatLog((prev) => [
              {
                id: makeId('evt'),
                turn,
                text: `Forecast wager won! Exact prediction earned +1 Bonus EP${
                  runMode === 'CAMPAIGN' ? ' & +1 Sunpetal' : ''
                }.`,
                tone: 'objective',
              },
              ...prev,
            ]);
          } else {
            wagerEpDelta = -1;
            if (leadUnit) {
              pushPopups([
                {
                  id: makeId('pop'),
                  x: leadUnit.x,
                  y: leadUnit.y,
                  text: `Forecast Off (-1 EP)`,
                  tone: 'damage',
                },
              ]);
            }
            setCombatLog((prev) => [
              {
                id: makeId('evt'),
                turn,
                text: `Forecast wager missed by ${err} (Pred ${wager.predictedPlinthHp} / ${wager.predictedEnemiesRemaining} foes vs Actual ${actualPlinthHp} / ${actualEnemiesRemaining} foes) — lost 1 EP.`,
                tone: 'enemy',
              },
              ...prev,
            ]);
          }
        }

        const postAttackOutcome = checkOutcome(workingUnits, workingTiles, turn, true);
        if (postAttackOutcome === 'VICTORY') {
          soundEngine.playVictory();
          finalizeBattleOutcome(true, workingUnits, workingTiles, updatedForecasts);
          return;
        }
        if (postAttackOutcome === 'DEFEAT') {
          soundEngine.playDefeat();
          finalizeBattleOutcome(false, workingUnits, workingTiles, updatedForecasts);
          return;
        }

        const nextTurn = turn + 1;

        if (opType === 'BATTLE_ROYALE') {
          updateBattleRoyaleStormTiles(workingTiles, nextTurn);
          setCombatLog((prev) => [
            {
              id: makeId('evt'),
              turn: nextTurn,
              text: `Turn ${nextTurn}: Abyssal Storm Ring contracted inward!`,
              tone: 'objective',
            },
            ...prev,
          ]);
        }

        const mutatorRes = resolveMutatorTurnShift(
          workingUnits,
          workingTiles,
          activeMission.mutatorId,
          nextTurn,
          activeSeed
        );
        workingUnits = mutatorRes.units;
        workingTiles = mutatorRes.tiles;
        if (mutatorRes.enemyKills > 0) {
          setEnemiesDefeated((d) => d + mutatorRes.enemyKills);
        }
        if (mutatorRes.events.length > 0) {
          setCombatLog((prev) => [...[...mutatorRes.events].reverse(), ...prev]);
        }

        const wave = activeMission.reinforcements.find((w) => w.turn === nextTurn);
        if (wave) {
          const spawnedLog: CombatEvent[] = [];
          for (const sp of wave.spawns) {
            let sx = sp.x;
            let sy = sp.y;
            if (
              getUnitAt(workingUnits, sx, sy) ||
              !isWalkableTerrain(workingTiles[sy][sx].terrain)
            ) {
              outer: for (let r = 1; r <= 3; r++) {
                for (let dy = -r; dy <= r; dy++) {
                  for (let dx = -r; dx <= r; dx++) {
                    const nx = sp.x + dx;
                    const ny = sp.y + dy;
                    if (
                      nx >= 0 &&
                      nx < GRID_COLS &&
                      ny >= 0 &&
                      ny < GRID_ROWS &&
                      isWalkableTerrain(workingTiles[ny][nx].terrain) &&
                      !getUnitAt(workingUnits, nx, ny)
                    ) {
                      sx = nx;
                      sy = ny;
                      break outer;
                    }
                  }
                }
              }
            }

            const newEnemy = createEnemyUnit(sp.unitClass, sx, sy, difficulty, {
              isWild: sp.isWild,
              isPrize: sp.isPrize,
              isBoss: sp.isBoss,
              bossId: sp.bossId,
              clanId: sp.clanId ?? activeMission.clanId,
            });
            workingUnits.push(newEnemy);
            spawnedLog.push({
              id: makeId('evt'),
              turn: nextTurn,
              text: `Reinforcement arrived: ${newEnemy.name} at ${String.fromCharCode(
                65 + sx
              )}${sy + 1}.`,
              tone: 'enemy',
            });
          }
          if (spawnedLog.length > 0) {
            setCombatLog((prev) => [...spawnedLog, ...prev]);
          }
        }

        // Mid-Battle Objective Shift Resolution at start of triggerTurn
        let shiftBonusEp = 0;
        const shiftSpec = activeMission.objectiveShift;
        if (
          shiftSpec &&
          nextTurn === shiftSpec.triggerTurn &&
          !triggeredObjectiveShiftIdsRef.current.has(shiftSpec.id)
        ) {
          triggeredObjectiveShiftIdsRef.current.add(shiftSpec.id);
          setActiveObjectiveShift(shiftSpec);
          const shiftEvents: CombatEvent[] = [
            {
              id: makeId('evt'),
              turn: nextTurn,
              text: `${shiftSpec.title}: ${shiftSpec.announcement}`,
              tone: 'objective',
            },
          ];
          const shiftPopups: FloatingPopup[] = [];

          if (shiftSpec.openExtractCoords) {
            for (const ec of shiftSpec.openExtractCoords) {
              const t = workingTiles[ec.y]?.[ec.x];
              if (t && t.terrain !== 'SHRINE' && t.terrain !== 'BEACON') {
                workingTiles[ec.y][ec.x] = {
                  ...t,
                  terrain: 'EXTRACT_ZONE',
                };
                shiftPopups.push({
                  id: makeId('pop'),
                  x: ec.x,
                  y: ec.y,
                  text: 'Extract Open!',
                  tone: 'shield',
                });
              }
            }
          }

          if (shiftSpec.dropFlagAt) {
            const fc = shiftSpec.dropFlagAt;
            let dropX = fc.x;
            let dropY = fc.y;
            const candidateTile = workingTiles[dropY]?.[dropX];
            if (!candidateTile || !isWalkableTerrain(candidateTile.terrain)) {
              dropX = Math.max(0, Math.min(GRID_COLS - 1, dropX));
              dropY = Math.max(0, Math.min(GRID_ROWS - 1, dropY));
            }
            workingTiles[dropY][dropX] = {
              ...workingTiles[dropY][dropX],
              terrain: 'FLAG_PEDESTAL',
              hasFlag: true,
            };
            shiftPopups.push({
              id: makeId('pop'),
              x: dropX,
              y: dropY,
              text: 'Vault Core!',
              tone: 'push',
            });
          }

          if (shiftSpec.spawnConvoyAt) {
            let cx = shiftSpec.spawnConvoyAt.x;
            let cy = shiftSpec.spawnConvoyAt.y;
            if (
              getUnitAt(workingUnits, cx, cy) ||
              !isWalkableTerrain(workingTiles[cy]?.[cx]?.terrain ?? 'MONOLITH')
            ) {
              outerConvoy: for (let r = 1; r <= 3; r++) {
                for (let dy = -r; dy <= r; dy++) {
                  for (let dx = -r; dx <= r; dx++) {
                    const nx = shiftSpec.spawnConvoyAt.x + dx;
                    const ny = shiftSpec.spawnConvoyAt.y + dy;
                    if (
                      nx >= 0 &&
                      nx < GRID_COLS &&
                      ny >= 0 &&
                      ny < GRID_ROWS &&
                      isWalkableTerrain(workingTiles[ny][nx].terrain) &&
                      !getUnitAt(workingUnits, nx, ny)
                    ) {
                      cx = nx;
                      cy = ny;
                      break outerConvoy;
                    }
                  }
                }
              }
            }
            const salvageConvoy = createConvoyUnit(cx, cy, 'Salvage Convoy');
            workingUnits.push(salvageConvoy);
            shiftPopups.push({
              id: makeId('pop'),
              x: cx,
              y: cy,
              text: 'Convoy Arrived!',
              tone: 'heal',
            });
          }

          if (shiftSpec.extraSpawns) {
            for (const sp of shiftSpec.extraSpawns) {
              let sx = sp.x;
              let sy = sp.y;
              if (
                getUnitAt(workingUnits, sx, sy) ||
                !isWalkableTerrain(workingTiles[sy]?.[sx]?.terrain ?? 'MONOLITH')
              ) {
                outerShiftSpawn: for (let r = 1; r <= 3; r++) {
                  for (let dy = -r; dy <= r; dy++) {
                    for (let dx = -r; dx <= r; dx++) {
                      const nx = sp.x + dx;
                      const ny = sp.y + dy;
                      if (
                        nx >= 0 &&
                        nx < GRID_COLS &&
                        ny >= 0 &&
                        ny < GRID_ROWS &&
                        isWalkableTerrain(workingTiles[ny][nx].terrain) &&
                        !getUnitAt(workingUnits, nx, ny)
                      ) {
                        sx = nx;
                        sy = ny;
                        break outerShiftSpawn;
                      }
                    }
                  }
                }
              }
              const extraFoe = createEnemyUnit(sp.unitClass, sx, sy, difficulty, {
                isWild: sp.isWild,
                isPrize: sp.isPrize,
                clanId: sp.clanId ?? activeMission.clanId,
              });
              workingUnits.push(extraFoe);
              shiftPopups.push({
                id: makeId('pop'),
                x: sx,
                y: sy,
                text: 'Ambush!',
                tone: 'damage',
              });
            }
          }

          if (shiftSpec.kind === 'ZONE_SURGE_ESCALATION') {
            shiftBonusEp += 1;
          }

          setActiveStoryBeat({
            id: shiftSpec.id,
            trigger: 'OBJECTIVE_SHIFT',
            speakerName: `${shiftSpec.speakerName}`,
            roleLabel: `${shiftSpec.roleLabel} · ${shiftSpec.title}`,
            portraitType: shiftSpec.portraitType,
            line: shiftSpec.announcement,
          });
          setCombatLog((prev) => [...shiftEvents, ...prev]);
          if (shiftPopups.length > 0) pushPopups(shiftPopups);
          soundEngine.playCollision();
          triggerCombatJuice({ shake: true });
        }

        const trapPopups: FloatingPopup[] = [...mutatorRes.popups];
        const trapEvents: CombatEvent[] = [];
        const trapBanterCues: BanterCue[] = [...mutatorRes.banterCues];
        const beforeTelegraphUnits = workingUnits;
        const enemiesBeforeMove = workingUnits.filter(
          (u) => u.faction === 'ENEMY' && u.hp > 0
        ).length;
        workingUnits = moveAndTelegraphEnemies(
          workingUnits,
          workingTiles,
          nextTurn,
          trapPopups,
          trapEvents,
          trapBanterCues,
          opType,
          activeMission.mutatorId
        );
        const enemiesAfterMove = workingUnits.filter(
          (u) => u.faction === 'ENEMY' && u.hp > 0
        ).length;
        if (enemiesAfterMove < enemiesBeforeMove) {
          setEnemiesDefeated((d) => d + (enemiesBeforeMove - enemiesAfterMove));
        }

        const bossPhaseAfterTraps = checkBossPhaseTransition(
          workingUnits,
          activeMission,
          nextTurn
        );
        workingUnits = bossPhaseAfterTraps.units;
        trapPopups.push(...bossPhaseAfterTraps.phasePopups);
        trapEvents.push(...bossPhaseAfterTraps.phaseEvents);

        if (trapEvents.length > 0) {
          setCombatLog((prev) => [...trapEvents.reverse(), ...prev]);
        }

        if (bossPhaseAfterTraps.triggeredBeat) {
          setActiveStoryBeat(bossPhaseAfterTraps.triggeredBeat);
        } else if (nextTurn === 2) {
          const t2Beat = activeMission.storyBeats?.find(
            (b) =>
              b.trigger === 'TURN_2' &&
              !triggeredStoryBeatIdsRef.current.has(b.id)
          );
          if (t2Beat) {
            triggeredStoryBeatIdsRef.current.add(t2Beat.id);
            setActiveStoryBeat(t2Beat);
            setCombatLog((prev) => [
              {
                id: makeId('evt'),
                turn: nextTurn,
                text: `${t2Beat.speakerName}: "${t2Beat.line}"`,
                tone: 'objective',
              },
              ...prev,
            ]);
          }
        }

        const groveHeal = activeMission.mutatorId === 'BLOOM_SPORE_SURGE' ? 2 : 1;
        const conduitEp = activeMission.mutatorId === 'OVERCHARGED_CONDUITS' ? 2 : 1;
        let bonusEp = 1 + wagerEpDelta + mutatorRes.bonusEp + shiftBonusEp;
        const turnStartPopups: FloatingPopup[] = [...trapPopups];

        workingUnits = workingUnits.map((u) => {
          if (u.faction !== 'PLAYER' || u.hp <= 0) return u;
          const tile = workingTiles[u.y][u.x];
          let nextHp = u.hp;
          if (tile.terrain === 'BLOSSOM' && u.hp < u.maxHp) {
            nextHp = Math.min(u.maxHp, u.hp + groveHeal);
            turnStartPopups.push({
              id: makeId('pop'),
              x: u.x,
              y: u.y,
              text: `+${groveHeal} Grove`,
              tone: 'heal',
            });
          }
          if (tile.terrain === 'CONDUIT') {
            bonusEp += conduitEp;
            turnStartPopups.push({
              id: makeId('pop'),
              x: u.x,
              y: u.y,
              text: `+${conduitEp} EP`,
              tone: 'shield',
            });
          }
          return {
            ...u,
            hp: nextHp,
            moveRange: vanguardSurgeTurn1 ? Math.max(1, u.moveRange - 1) : u.moveRange,
            rooted: false,
            hasMoved: false,
            hasActed: false,
          };
        });

        if (vanguardSurgeTurn1) {
          setVanguardSurgeTurn1(false);
        }

        const postTrapOutcome = checkOutcome(workingUnits, workingTiles, nextTurn, false);
        if (postTrapOutcome === 'VICTORY') {
          setUnits(workingUnits);
          setTiles(workingTiles);
          soundEngine.playVictory();
          finalizeBattleOutcome(true, workingUnits, workingTiles, updatedForecasts);
          return;
        }
        if (postTrapOutcome === 'DEFEAT') {
          setUnits(workingUnits);
          setTiles(workingTiles);
          soundEngine.playDefeat();
          finalizeBattleOutcome(false, workingUnits, workingTiles, updatedForecasts);
          return;
        }

        setUnits(workingUnits);
        setTiles(workingTiles);
        setEp((prev) => Math.max(0, Math.min(6, prev + bonusEp)));
        setTurn(nextTurn);
        setTurnPhase('PLAYER_TURN');
        if (turnStartPopups.length > 0) pushPopups(turnStartPopups);
        if (mutatorRes.popups.some((p) => p.tone === 'damage')) {
          soundEngine.playCollision();
        }
        if (trapBanterCues.length > 0) {
          pushBanterCues(trapBanterCues, [...beforeTelegraphUnits, ...workingUnits]);
        }

        const firstReady = workingUnits.find(
          (u) => u.faction === 'PLAYER' && u.hp > 0
        );
        if (firstReady) {
          setSelectedUnitId(firstReady.id);
          setActiveAbility(firstReady.abilities[0]);
        }
      }, finishDelay);

      timersRef.current.push(finishTid);
    },
    [
      units,
      tiles,
      turn,
      activeSeed,
      forecasts,
      runMode,
      activeMission,
      difficulty,
      vanguardSurgeTurn1,
      checkBossPhaseTransition,
      checkOutcome,
      finalizeBattleOutcome,
      pushPopups,
      pushBanterCues,
      triggerCombatJuice,
    ]
  );

  const requestEndTurn = useCallback(() => {
    if (screenState !== 'PLAYING' || turnPhase !== 'PLAYER_TURN') return;
    if (runMode === 'DRILL' && !activeDrill?.requiresForecast) {
      executeEnemyTurnWithForecast();
      return;
    }
    setForecastModalOpen(true);
  }, [screenState, turnPhase, runMode, activeDrill, executeEnemyTurnWithForecast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (screenState === 'PAUSED') {
          setScreenState('PLAYING');
        } else if (screenState === 'PLAYING') {
          if (forecastModalOpen) setForecastModalOpen(false);
          else setScreenState('PAUSED');
        }
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.tagName === 'SELECT')
      ) {
        return;
      }

      const isPrebase = screenState === 'PREBASE';
      const isPlayingTurn =
        screenState === 'PLAYING' && turnPhase === 'PLAYER_TURN' && !forecastModalOpen;
      if (!isPrebase && !isPlayingTurn) return;

      const focusTileCoord = (nx: number, ny: number) => {
        setHoveredCoord({ x: nx, y: ny });
        window.requestAnimationFrame(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            `[data-board-grid="true"] button[data-tile-coord="${nx}-${ny}"]`
          );
          btn?.focus({ preventScroll: true });
        });
      };

      if (e.key === 'Tab') {
        const playerUnits = units.filter((u) => u.faction === 'PLAYER' && u.hp > 0);
        if (playerUnits.length === 0) return;
        e.preventDefault();

        const step = e.shiftKey ? -1 : 1;
        if (isPrebase) {
          const idx = playerUnits.findIndex((u) => u.id === prebaseSelectedUnitId);
          const next =
            idx === -1
              ? playerUnits[0]
              : playerUnits[(idx + step + playerUnits.length) % playerUnits.length];
          setPrebaseSelectedUnitId(next.id);
          setPrebaseTool('DEPLOY');
          focusTileCoord(next.x, next.y);
          soundEngine.playSelect();
          return;
        }

        const idx = selectedUnit
          ? playerUnits.findIndex((u) => u.id === selectedUnit.id)
          : -1;
        const next =
          idx === -1
            ? playerUnits.find((u) => !u.hasMoved || !u.hasActed) ?? playerUnits[0]
            : playerUnits[(idx + step + playerUnits.length) % playerUnits.length];

        setSelectedUnitId(next.id);
        const defaultAbility = !next.hasActed
          ? next.abilities.find((ab) => ep >= ab.epCost) ?? next.abilities[0] ?? null
          : null;
        setActiveAbility(defaultAbility);
        focusTileCoord(next.x, next.y);
        soundEngine.playSelect();
        return;
      }

      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight'
      ) {
        e.preventDefault();
        const activeUnit = isPrebase
          ? units.find((u) => u.id === prebaseSelectedUnitId)
          : selectedUnit;
        const base =
          hoveredCoord ??
          (activeUnit ? { x: activeUnit.x, y: activeUnit.y } : { x: 0, y: 0 });
        const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        const dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        const nx = Math.max(0, Math.min(GRID_COLS - 1, base.x + dx));
        const ny = Math.max(0, Math.min(GRID_ROWS - 1, base.y + dy));
        focusTileCoord(nx, ny);
        return;
      }

      if (e.key === 'Enter') {
        const activeEl = document.activeElement as HTMLElement | null;
        const inGrid = Boolean(activeEl?.closest('[data-board-grid="true"]'));
        const isInteractiveOutsideGrid = Boolean(
          activeEl &&
            !inGrid &&
            ['BUTTON', 'A', 'SELECT', 'INPUT', 'TEXTAREA'].includes(activeEl.tagName)
        );
        if (isInteractiveOutsideGrid) return;

        e.preventDefault();
        if (isPrebase) {
          if (hoveredCoord) {
            handleTileClick(hoveredCoord.x, hoveredCoord.y);
          } else if (prebaseReachableTiles.length > 0) {
            focusTileCoord(prebaseReachableTiles[0].x, prebaseReachableTiles[0].y);
          }
          return;
        }

        if (hoveredCoord) {
          if (
            selectedUnit &&
            selectedUnit.faction === 'PLAYER' &&
            hoveredCoord.x === selectedUnit.x &&
            hoveredCoord.y === selectedUnit.y
          ) {
            if (targetableTiles.length > 0) {
              focusTileCoord(targetableTiles[0].x, targetableTiles[0].y);
              return;
            }
            if (reachableTiles.length > 0) {
              focusTileCoord(reachableTiles[0].x, reachableTiles[0].y);
              return;
            }
          }
          handleTileClick(hoveredCoord.x, hoveredCoord.y);
        } else if (targetableTiles.length > 0) {
          focusTileCoord(targetableTiles[0].x, targetableTiles[0].y);
        } else if (reachableTiles.length > 0) {
          focusTileCoord(reachableTiles[0].x, reachableTiles[0].y);
        } else if (selectedUnit) {
          focusTileCoord(selectedUnit.x, selectedUnit.y);
        }
        return;
      }

      if (!isPlayingTurn) return;

      if (e.key === ' ') {
        e.preventDefault();
        requestEndTurn();
      } else if (e.key.toLowerCase() === 'u') {
        handleUndo();
      } else if (
        e.key.toLowerCase() === 'w' &&
        selectedUnit?.faction === 'PLAYER' &&
        (!selectedUnit.hasMoved || !selectedUnit.hasActed)
      ) {
        e.preventDefault();
        handleWaitUnit(selectedUnit.id);
      } else if (e.key === '1' && selectedUnit?.faction === 'PLAYER' && !selectedUnit.hasActed) {
        const ab = selectedUnit.abilities[0];
        if (ab && ep >= ab.epCost) setActiveAbility(ab);
      } else if (e.key === '2' && selectedUnit?.faction === 'PLAYER' && !selectedUnit.hasActed) {
        const ab = selectedUnit.abilities[1];
        if (ab && ep >= ab.epCost) setActiveAbility(ab);
      } else if (e.key === '3' && selectedUnit?.faction === 'PLAYER' && !selectedUnit.hasActed) {
        const ab = selectedUnit.abilities[2];
        if (ab && ep >= ab.epCost) setActiveAbility(ab);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screenState,
    turnPhase,
    forecastModalOpen,
    units,
    selectedUnit,
    prebaseSelectedUnitId,
    prebaseReachableTiles,
    hoveredCoord,
    targetableTiles,
    reachableTiles,
    ep,
    requestEndTurn,
    handleUndo,
    handleWaitUnit,
    handleTileClick,
  ]);

  const toggleMute = () => {
    soundEngine.muted = !muted;
    setMuted(!muted);
  };

  // --- Campaign Upkeep / Spoils Calculation ---
  const resolveCampaignSpoils = useCallback(() => {
    const resolutions: Array<{
      territoryName: string;
      garrison: number;
      threat: number;
      held: boolean;
    }> = [];

    const escortBonusEarned =
      debriefVictory &&
      (selectedFront?.operationType === 'CAPTURE_FLAG' ||
        selectedFront?.operationType === 'ESCORT_CONVOY' ||
        getConvoyStatus(units, tiles).extracted);
    let gainedSun = escortBonusEarned ? 2 : 0;
    let gainedSha = escortBonusEarned ? 1 : 0;
    let bossRewardNote: string | undefined;
    const bossIdWon =
      debriefVictory && selectedFront?.isBossFront ? selectedFront.bossId : undefined;

    if (bossIdWon === 'CINDER_ALPHA') {
      gainedSun += 4;
      gainedSha += 2;
      bossRewardNote = BOSS_ENCOUNTER_CONFIGS.CINDER_ALPHA.rewardSummary;
    } else if (bossIdWon === 'PRISM_ARCHON') {
      gainedSun += 5;
      gainedSha += 3;
      bossRewardNote = BOSS_ENCOUNTER_CONFIGS.PRISM_ARCHON.rewardSummary;
      if (kennel.length < 9 && !kennel.some((c) => c.origin === 'BossClaim')) {
        setKennel((prev) => [
          ...prev,
          {
            id: makeId('comp-boss'),
            name: 'Archon Gale Owl',
            pilotName: 'Reclaimed Archon Frame',
            unitClass: 'OWL',
            family: 'Avian',
            bondLevel: 1,
            growthStage: 2,
            battlesFought: 0,
            selectedPerks: {},
            baseHp: 8,
            baseMove: 4,
            baseArmor: 1,
            voice: 'Spotter',
            cooldownSeasons: 0,
            origin: 'BossClaim',
            recruitedClan: 'PRISM_AERIE',
          },
        ]);
      }
    } else if (bossIdWon === 'HOLLOW_ARBITER') {
      gainedSun += 6;
      gainedSha += 4;
      bossRewardNote = BOSS_ENCOUNTER_CONFIGS.HOLLOW_ARBITER.rewardSummary;
    }

    const pillarNotes: string[] = [];
    const bloomVal = pillars.bloom ?? 50;
    const folkVal = pillars.folk ?? 50;
    const vanguardVal = pillars.vanguard ?? 50;
    const storesVal = pillars.stores ?? 50;

    if (bloomVal >= 35 && bloomVal <= 75) {
      gainedSun += 1;
      pillarNotes.push('Bloom Harmony (35–75): +1 bonus Sunpetal from healthy root resonance.');
    } else if (bloomVal <= 15) {
      gainedSun = Math.max(0, gainedSun - 1);
      pillarNotes.push('Withered Bloom (≤15): -1 Sunpetal lost to soil blight.');
    }

    if (storesVal >= 35 && storesVal <= 75) {
      gainedSha += 1;
      pillarNotes.push('Balanced Stores (35–75): +1 bonus Recon Shard from keep trade.');
    } else if (storesVal < 25) {
      gainedSun = Math.max(0, gainedSun - 2);
      pillarNotes.push('Lean Stores (<25): -2 Sunpetals spent on emergency keep rations.');
    }

    if (kennel.length > 4) {
      const upkeep = 1;
      gainedSun = Math.max(0, gainedSun - upkeep);
      pillarNotes.push(`Expanded Kennel Upkeep (${kennel.length} constructs): -1 Sunpetal.`);
    }

    const garrisonBonusFromVanguard =
      vanguardVal >= 60 ? 1 : vanguardVal < 25 ? -1 : 0;
    if (garrisonBonusFromVanguard > 0) {
      pillarNotes.push('Vanguard Discipline (60+): +1 effective Garrison on unchosen borders.');
    } else if (garrisonBonusFromVanguard < 0) {
      pillarNotes.push('Stretched Watch (<25 Vanguard): -1 effective Garrison on unchosen borders.');
    }

    if (folkVal >= 60) {
      setGrudge((prev) => {
        const next = { ...prev };
        (['CINDER_PACK', 'PRISM_AERIE', 'STONEHIDE_BASTION', 'HOLLOW_COURT'] as ClanId[]).forEach(
          (cid) => {
            next[cid] = Math.max(0, (next[cid] ?? 0) - 5);
          }
        );
        return next;
      });
      pillarNotes.push('High Folk Morale (60+): -5 Grudge across rival Basin clans.');
    } else if (folkVal < 25) {
      setGrudge((prev) => {
        const next = { ...prev };
        (['CINDER_PACK', 'PRISM_AERIE', 'STONEHIDE_BASTION', 'HOLLOW_COURT'] as ClanId[]).forEach(
          (cid) => {
            next[cid] = Math.min(100, (next[cid] ?? 0) + 5);
          }
        );
        return next;
      });
      pillarNotes.push('Low Folk Morale (<25): Rumors stir +5 Grudge across rival clans.');
    }

    setTerritories((prev) =>
      prev.map((t) => {
        let updated = t;
        if (bossIdWon === 'CINDER_ALPHA' && t.status === 'OWNED' && t.act === 1) {
          updated = { ...t, garrison: t.garrison + 1 };
        }
        if (updated.status === 'OWNED') {
          gainedSun += updated.sunpetalYield;
          gainedSha += updated.shardYield;
          const effGarrison = Math.max(0, updated.garrison + garrisonBonusFromVanguard);
          if (
            selectedFront &&
            updated.id !== selectedFront.territoryId &&
            updated.threat > effGarrison
          ) {
            const netMod = getNetClanThreatModifier(updated.clanId);
            const effThreat = Math.max(1, updated.threat + netMod);
            const held = effGarrison >= effThreat;
            resolutions.push({
              territoryName: updated.name,
              garrison: effGarrison,
              threat: effThreat,
              held,
            });
            return held ? updated : { ...updated, status: 'CONTESTED' };
          }
        }
        return updated;
      })
    );

    setSunpetals((s) => Math.max(0, s + gainedSun));
    setShards((s) => Math.max(0, s + gainedSha));
    setLastSpoilsReport({
      gainedSunpetals: gainedSun,
      gainedShards: gainedSha,
      bossRewardNote,
      pillarNotes,
      territoryResolutions: resolutions,
    });
    setCampaignSubView('SPOILS');
    setScreenState('CAMPAIGN_MAP');
  }, [selectedFront, getNetClanThreatModifier, debriefVictory, kennel, pillars]);

  // --- Kennel Handlers ---
  const handleToggleDeploy = (companionId: string) => {
    setDeployedCompanionIds((prev) => {
      if (prev.includes(companionId)) {
        return prev.length > 1 ? prev.filter((id) => id !== companionId) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), companionId];
      }
      return [...prev, companionId];
    });
  };

  const handleUpgradeBond = (companionId: string, level: number, choice: 'A' | 'B') => {
    const comp = kennel.find((c) => c.id === companionId);
    if (!comp) return;
    const cost = BOND_UPGRADE_COSTS[comp.bondLevel] ?? 99;
    if (sunpetals < cost) return;

    setSunpetals((s) => s - cost);
    setKennel((prev) =>
      prev.map((c) =>
        c.id === companionId
          ? {
              ...c,
              bondLevel: level,
              selectedPerks: { ...c.selectedPerks, [level]: choice },
            }
          : c
      )
    );
    soundEngine.playHeal();
  };

  const handleSetLoadoutSlot = (
    companionId: string,
    slotIndex: 0 | 1 | 2,
    mode: 'DEFAULT' | 'ALT'
  ) => {
    setKennel((prev) =>
      prev.map((c) =>
        c.id === companionId
          ? {
              ...c,
              slotChoices: {
                ...(c.slotChoices ?? {}),
                [slotIndex]: mode,
              },
            }
          : c
      )
    );
    soundEngine.playSelect();
  };

  const handleReleaseCompanion = (companionId: string) => {
    if (kennel.length <= 3) return;
    const nextKennel = kennel.filter((c) => c.id !== companionId);
    setKennel(nextKennel);
    setDeployedCompanionIds((prev) => {
      const filtered = prev.filter((id) => id !== companionId);
      if (filtered.length < 3 && filtered.length < nextKennel.length) {
        const replacement =
          nextKennel.find((c) => !filtered.includes(c.id) && c.cooldownSeasons === 0) ??
          nextKennel.find((c) => !filtered.includes(c.id));
        if (replacement) return [...filtered, replacement.id];
      }
      return filtered;
    });
    soundEngine.playSelect();
  };

  const handleBreedCompanions = (parentAId: string, parentBId: string) => {
    const pA = kennel.find((c) => c.id === parentAId);
    const pB = kennel.find((c) => c.id === parentBId);
    if (!pA || !pB || pA.id === pB.id || pA.family !== pB.family || kennel.length >= 9 || sunpetals < 4) {
      return;
    }

    const childVoice = deriveOffspringVoice(pA.voice, pB.voice);
    const child: CompanionRecord = {
      id: makeId('comp-bred'),
      name: `${pA.name.split(' ')[0]} Sprout`,
      pilotName: 'Hearth-Bred Frame',
      unitClass: pA.unitClass,
      family: pA.family,
      bondLevel: 1,
      growthStage: 1,
      battlesFought: 0,
      selectedPerks: {},
      baseHp: pA.baseHp,
      baseMove: pB.baseMove,
      baseArmor: Math.max(pA.baseArmor, pB.baseArmor),
      voice: childVoice,
      cooldownSeasons: 0,
      origin: 'Bred',
      recruitedClan: pA.recruitedClan ?? 'SUNPETAL_KIN',
    };

    setSunpetals((s) => s - 4);
    setKennel((prev) => [
      ...prev.map((c) =>
        c.id === pA.id || c.id === pB.id ? { ...c, cooldownSeasons: 1 } : c
      ),
      child,
    ]);
    setDeployedCompanionIds((prev) => prev.filter((id) => id !== pA.id && id !== pB.id));
    soundEngine.playVictory();
  };

  const buildCompanionFromCandidate = (cand: AdoptionCandidate): CompanionRecord => ({
    id: makeId('comp-adopt'),
    name: cand.name,
    pilotName: cand.pilotName,
    unitClass: cand.unitClass,
    family: cand.family,
    bondLevel: 1,
    growthStage: 1,
    battlesFought: 0,
    selectedPerks: {},
    baseHp: cand.baseHp,
    baseMove: cand.baseMove,
    baseArmor: cand.baseArmor,
    voice: cand.voice,
    cooldownSeasons: 0,
    origin: 'Adopted',
    recruitedClan: cand.clanId,
  });

  const handleAdoptCandidate = (cand: AdoptionCandidate) => {
    if (sunpetals < cand.costSunpetals || kennel.length >= 9) return;
    setSunpetals((s) => s - cand.costSunpetals);
    setKennel((prev) => [...prev, buildCompanionFromCandidate(cand)]);
    soundEngine.playTame();
  };

  const handleNurtureGrowth = (companionId: string) => {
    const comp = kennel.find((c) => c.id === companionId);
    if (!comp) return;
    const curStage = resolveGrowthStage(comp);
    if (curStage >= 3) return;
    const cost = GROWTH_STAGE_META[curStage].nurtureCost;
    if (sunpetals < cost) return;

    const nextStage = (curStage + 1) as ConstructGrowthStage;
    setSunpetals((s) => s - cost);
    setKennel((prev) =>
      prev.map((c) =>
        c.id === companionId
          ? {
              ...c,
              growthStage: nextStage,
              battlesFought: Math.max(c.battlesFought ?? 0, nextStage === 2 ? 1 : 3),
            }
          : c
      )
    );
    soundEngine.playVictory();
  };

  const handleResolveEncounterChoice = (
    enc: HearthEncounterSpec,
    choice: HearthEncounterChoice
  ) => {
    setVisitedEncounterIds((prev) => (prev.includes(enc.id) ? prev : [...prev, enc.id]));

    if (choice.adoptCandidateId && kennel.length < 9) {
      const cand = ADOPTION_SANCTUARY_POOL.find((c) => c.id === choice.adoptCandidateId);
      if (cand) {
        setKennel((prev) => [...prev, buildCompanionFromCandidate(cand)]);
        setClanFavor((prev) => ({
          ...prev,
          [enc.clanId]: Math.min(100, (prev[enc.clanId] ?? 0) + 15),
        }));
        soundEngine.playTame();
      }
    }

    if (choice.sunpetalsDelta) {
      setSunpetals((s) => Math.max(0, s + choice.sunpetalsDelta!));
    }
    if (choice.shardsDelta) {
      setShards((s) => Math.max(0, s + choice.shardsDelta!));
    }
    if (choice.grudgeDelta) {
      const { clanId, amount } = choice.grudgeDelta;
      setGrudge((prev) => ({
        ...prev,
        [clanId]: Math.max(0, (prev[clanId] ?? 0) + amount),
      }));
      if (amount < 0) {
        setClanFavor((prev) => ({
          ...prev,
          [clanId]: Math.min(100, (prev[clanId] ?? 0) + 10),
        }));
      }
    }
    if (choice.reinforceGarrison) {
      const boost = choice.reinforceGarrison;
      setTerritories((prev) => {
        const targetId =
          prev.find((t) => t.id === 't-sunpetal-gate' && t.status === 'OWNED')?.id ??
          prev.find((t) => t.status === 'OWNED')?.id;
        return prev.map((t) =>
          t.id === targetId ? { ...t, garrison: t.garrison + boost } : t
        );
      });
    }
    if (choice.promoteLowestGrowth) {
      setKennel((prev) => {
        let bestIdx = -1;
        let lowestStage = 3;
        prev.forEach((c, idx) => {
          const st = resolveGrowthStage(c);
          if (st < lowestStage) {
            lowestStage = st;
            bestIdx = idx;
          }
        });
        if (bestIdx === -1) return prev;
        return prev.map((c, idx) => {
          if (idx !== bestIdx) return c;
          const nextStage = Math.min(3, resolveGrowthStage(c) + 1) as ConstructGrowthStage;
          return {
            ...c,
            growthStage: nextStage,
            battlesFought: Math.max(c.battlesFought ?? 0, nextStage === 2 ? 1 : 3),
          };
        });
      });
    }
    if (!choice.adoptCandidateId) {
      soundEngine.playVictory();
    }
  };

  const activePillarCrisis = useMemo(
    () => findActivePillarCrisis(pillars),
    [pillars]
  );

  const handleSpendShardAudit = useCallback(() => {
    setShards((s) => (s >= 1 ? s - 1 : s));
    soundEngine.playSelect();
  }, []);

  const handleCommitDiagnosis = useCallback(
    (payload: {
      quest: DiagnosisQuestSpec;
      trueCause: FixOptionSpec['cause'];
      chosenFix: FixOptionSpec;
      chosenMode: ProblemMode;
      inspectedCount: number;
      correctOutcomeText: string;
      wrongOutcomeText: string;
    }) => {
      const {
        quest,
        trueCause,
        chosenFix,
        chosenMode,
        inspectedCount,
        correctOutcomeText,
        wrongOutcomeText,
      } = payload;

      const matchedCause = chosenFix.cause === trueCause;
      const matchedMode = chosenMode === quest.mode;
      const isVeyraShortcut =
        quest.id === 'q-c2-side-veyra' && chosenFix.id === 'fix-c2v-shortcut';

      setCompletedQuestIds((prev) =>
        prev.includes(quest.id) ? prev : [...prev, quest.id]
      );

      // Update tracked behavioral mental models (UNSEEN -> SEEN -> USED -> USED_UNDER_PRESSURE)
      const tierRank: Record<ModelUsageTier, number> = {
        UNSEEN: 0,
        SEEN: 1,
        USED: 2,
        USED_UNDER_PRESSURE: 3,
      };
      const isUnderPressure =
        Object.values(pillars).some((v) => v <= 30 || v >= 70) ||
        quest.chapter >= 3 ||
        wrongFixPenalties.length > 0;
      const upgradeTier = (
        current: ModelUsageTier,
        candidate: ModelUsageTier
      ): ModelUsageTier =>
        tierRank[candidate] > tierRank[current] ? candidate : current;

      setModelMastery((prev) => {
        const next = { ...prev };
        const primaryTarget: ModelUsageTier =
          matchedCause && inspectedCount >= 2 && (quest.modeHintGiven || matchedMode)
            ? isUnderPressure
              ? 'USED_UNDER_PRESSURE'
              : 'USED'
            : 'SEEN';
        next[quest.testedModel] = upgradeTier(next[quest.testedModel], primaryTarget);

        // Cumulatively reinforce earlier models linked to this chapter quest
        if (quest.reinforcedModels && quest.reinforcedModels.length > 0) {
          for (const rModel of quest.reinforcedModels) {
            next[rModel] = upgradeTier(next[rModel], primaryTarget);
          }
        }

        if (inspectedCount >= 2) {
          next.EVIDENCE_FIRST = upgradeTier(
            next.EVIDENCE_FIRST,
            isUnderPressure ? 'USED_UNDER_PRESSURE' : 'USED'
          );
        } else {
          next.EVIDENCE_FIRST = upgradeTier(next.EVIDENCE_FIRST, 'SEEN');
        }

        if (!quest.modeHintGiven) {
          next.MODE_CLASSIFICATION = upgradeTier(
            next.MODE_CLASSIFICATION,
            matchedMode ? (isUnderPressure ? 'USED_UNDER_PRESSURE' : 'USED') : 'SEEN'
          );
        } else if (matchedMode) {
          next.MODE_CLASSIFICATION = upgradeTier(next.MODE_CLASSIFICATION, 'SEEN');
        }
        return next;
      });

      if (matchedCause) {
        const r = quest.rewards;
        if (r.sunpetalsDelta) {
          setSunpetals((s) => Math.max(0, s + r.sunpetalsDelta!));
        }
        if (r.shardsDelta) {
          setShards((s) => Math.max(0, s + r.shardsDelta!));
        }
        setCarryoverStores((prev) => ({
          reserve: Math.max(0, prev.reserve + (r.reserveDelta ?? 0)),
          contacts:
            r.unlockContact && !prev.contacts.includes(r.unlockContact)
              ? [...prev.contacts, r.unlockContact]
              : prev.contacts,
          intel: Math.max(0, prev.intel + (r.intelDelta ?? 0)),
          standing: Math.max(0, prev.standing + (r.standingDelta ?? 0)),
        }));
        if (r.setDelayedFlag) {
          setStoryFlags((prev) =>
            prev.includes(r.setDelayedFlag!) ? prev : [...prev, r.setDelayedFlag!]
          );
        }
        setPillars((prev) => ({
          ...prev,
          stores: Math.min(100, (prev.stores ?? 50) + 4),
          folk: Math.min(100, (prev.folk ?? 50) + 2),
        }));
      } else if (isVeyraShortcut) {
        // Tempting Chapter 2 shortcut: immediate Reserve & Sunpetals, triggers Chapter 4 Delayed Card
        setSunpetals((s) => s + 3);
        setCarryoverStores((prev) => ({
          ...prev,
          reserve: prev.reserve + 2,
        }));
        setStoryFlags((prev) =>
          prev.includes('ch2_veyra_slag_shortcut')
            ? prev
            : [...prev, 'ch2_veyra_slag_shortcut']
        );
      } else {
        // Misdiagnosis costs cash/Sunpetals and follows into the next chapter
        setSunpetals((s) => Math.max(0, s - 2));
        setCarryoverStores((prev) => ({
          ...prev,
          reserve: Math.max(0, prev.reserve - 1),
        }));
        setPillars((prev) => ({
          ...prev,
          stores: Math.max(0, (prev.stores ?? 50) - 4),
        }));
        setWrongFixPenalties((prev) => [
          ...prev,
          {
            id: makeId('penalty'),
            fromChapter: quest.chapter,
            questTitle: quest.title,
            wrongCause: chosenFix.cause,
            trueCause,
            penaltySummary: `${quest.title}: treated ${chosenFix.cause} instead of ${trueCause}.`,
            sunpetalDrain: 1,
          },
        ]);
      }

      setQuestLog((prev) => [
        ...prev,
        {
          id: makeId('qlog'),
          chapter: quest.chapter,
          questTitle: quest.title,
          advisorName: quest.advisorName,
          actionSummary: `${chosenFix.label} (${chosenMode})`,
          consequenceText: matchedCause ? correctOutcomeText : wrongOutcomeText,
          tone: matchedCause ? 'success' : 'warning',
        },
      ]);

      if (matchedCause) {
        soundEngine.playVictory();
      } else {
        soundEngine.playSelect();
      }
    },
    [pillars, wrongFixPenalties.length]
  );

  const handleResolveChapterReigns = useCallback(
    (
      choice: DilemmaChoiceSpec,
      meta: {
        id: string;
        title: string;
        characterName: string;
        isCrisis: boolean;
        chapter: number;
      }
    ) => {
      const e = choice.effects;
      setPillars((prev) => {
        const next = { ...prev };
        for (const pid of PILLAR_ORDER) {
          const delta = e.pillars[pid] ?? 0;
          next[pid] = Math.max(0, Math.min(100, (next[pid] ?? 50) + delta));
        }
        return next;
      });

      if (e.sunpetalsDelta) {
        setSunpetals((s) => Math.max(0, s + e.sunpetalsDelta!));
      }
      if (e.shardsDelta) {
        setShards((s) => Math.max(0, s + e.shardsDelta!));
      }
      if (e.grudgeDelta) {
        const { clanId, amount } = e.grudgeDelta;
        setGrudge((prev) => ({
          ...prev,
          [clanId]: Math.max(0, Math.min(100, (prev[clanId] ?? 0) + amount)),
        }));
      }
      if (e.favorDelta) {
        const { clanId, amount } = e.favorDelta;
        setClanFavor((prev) => ({
          ...prev,
          [clanId]: Math.max(0, Math.min(100, (prev[clanId] ?? 0) + amount)),
        }));
      }
      if (e.garrisonDelta) {
        const gd = e.garrisonDelta;
        setTerritories((prev) => {
          const candidates = prev.filter((t) => t.status === 'OWNED');
          const target =
            gd > 0
              ? candidates.sort((a, b) => b.threat - b.garrison - (a.threat - a.garrison))[0]
              : candidates.sort((a, b) => b.garrison - a.garrison)[0];
          if (!target) return prev;
          return prev.map((t) =>
            t.id === target.id
              ? { ...t, garrison: Math.max(0, t.garrison + gd) }
              : t
          );
        });
      }
      if (e.threatDelta) {
        const td = e.threatDelta;
        const curAct = season <= 4 ? 1 : season <= 8 ? 2 : 3;
        setTerritories((prev) => {
          const pool = prev.filter((t) => t.act === curAct && t.status !== 'LOST');
          const target =
            td < 0
              ? pool.sort((a, b) => b.threat - a.threat)[0]
              : pool.sort((a, b) => a.threat - b.threat)[0];
          if (!target) return prev;
          return prev.map((t) =>
            t.id === target.id
              ? { ...t, threat: Math.max(1, Math.min(8, t.threat + td)) }
              : t
          );
        });
      }
      if (e.setFlag || e.clearFlag) {
        setStoryFlags((prev) => {
          let next = prev;
          if (e.clearFlag) next = next.filter((f) => f !== e.clearFlag);
          if (e.setFlag && !next.includes(e.setFlag)) next = [...next, e.setFlag];
          return next;
        });
      }

      setDecreeLog((prev) => [
        ...prev,
        {
          id: makeId('decree'),
          season,
          cardId: meta.id,
          arcTitle: meta.title,
          characterName: meta.characterName,
          choiceLabel: choice.label,
          outcomeText: choice.outcomeText,
          isCrisis: meta.isCrisis,
        },
      ]);

      setQuestLog((prev) => [
        ...prev,
        {
          id: makeId('qlog'),
          chapter: meta.chapter,
          questTitle: meta.title,
          advisorName: meta.characterName,
          actionSummary: choice.label,
          consequenceText: choice.outcomeText,
          tone: 'neutral',
        },
      ]);

      if (!meta.isCrisis) {
        setCompletedChapterReignsIds((prev) =>
          prev.includes(meta.id) ? prev : [...prev, meta.id]
        );
      }

      soundEngine.playSelect();
    },
    [season]
  );

  const handleAdvanceChapter = useCallback(() => {
    if (currentChapter >= 5) return;
    const nextChapter = (currentChapter + 1) as 1 | 2 | 3 | 4 | 5;

    // Apply carryover effects at chapter opening (never soft-locking)
    const activePenalties = wrongFixPenalties.filter(
      (p) => p.fromChapter === currentChapter
    );
    const penaltyDrain = Math.min(
      2,
      activePenalties.reduce((acc, p) => acc + p.sunpetalDrain, 0)
    );
    const reserveStipend = carryoverStores.reserve >= 6 ? 1 : 0;
    const netSunDelta = reserveStipend - penaltyDrain;

    if (netSunDelta !== 0) {
      setSunpetals((s) => Math.max(0, s + netSunDelta));
    }

    if (carryoverStores.standing >= 3) {
      setGrudge((prev) => {
        const next = { ...prev };
        (['CINDER_PACK', 'PRISM_AERIE', 'STONEHIDE_BASTION', 'HOLLOW_COURT'] as ClanId[]).forEach(
          (cid) => {
            next[cid] = Math.max(0, (next[cid] ?? 0) - 5);
          }
        );
        return next;
      });
    }

    const carrySummaryParts: string[] = [];
    if (reserveStipend > 0) carrySummaryParts.push('+1 Sunpetal from healthy Reserve');
    if (carryoverStores.intel >= 2) {
      carrySummaryParts.push(
        `${Math.min(2, Math.floor(carryoverStores.intel / 2))} extra free ledger inspection(s)`
      );
    }
    if (carryoverStores.contacts.length > 0) {
      carrySummaryParts.push(`${carryoverStores.contacts.length} contact(s) answering calls`);
    }
    if (carryoverStores.standing >= 3) {
      carrySummaryParts.push('Standing -5 rival Grudge');
    }
    if (penaltyDrain > 0) {
      carrySummaryParts.push(`-${penaltyDrain} Sunpetal(s) fixing lingering Chapter ${currentChapter} errors`);
    }

    setQuestLog((prev) => [
      ...prev,
      {
        id: makeId('qlog'),
        chapter: nextChapter,
        questTitle: `Chapter ${nextChapter} Opening Carryover`,
        advisorName: 'Quartermaster Ledger',
        actionSummary: `Reserve ${carryoverStores.reserve} · Intel ${carryoverStores.intel} · Standing ${carryoverStores.standing}`,
        consequenceText:
          carrySummaryParts.length > 0
            ? carrySummaryParts.join('; ') + '.'
            : 'Chapter opens on baseline keep stores with no lingering penalties.',
        tone: penaltyDrain > 0 ? 'warning' : 'success',
      },
    ]);

    setCurrentChapter(nextChapter);
    soundEngine.playVictory();
  }, [currentChapter, carryoverStores, wrongFixPenalties]);

  const handleExecuteCommand = useCallback(
    (cmd: Chapter1CommandOptionSpec) => {
      if (settlement.completedCommandIds.includes(cmd.id)) return;
      const freeHands = Math.max(
        0,
        settlement.totalHands - settlement.assignedHands - settlement.injuredHands
      );
      if (cmd.handsCost > freeHands) return;
      if (cmd.sunpetalsDelta < 0 && sunpetals < Math.abs(cmd.sunpetalsDelta)) return;
      if (cmd.shardsDelta < 0 && shards < Math.abs(cmd.shardsDelta)) return;
      if (cmd.grainDelta < 0 && settlement.grain < Math.abs(cmd.grainDelta)) return;
      if (cmd.resonanceDelta < 0 && settlement.resonance < Math.abs(cmd.resonanceDelta)) return;
      if (cmd.amberDelta < 0 && settlement.amberStock < Math.abs(cmd.amberDelta)) return;

      if (cmd.sunpetalsDelta !== 0) {
        setSunpetals((s) => Math.max(0, s + cmd.sunpetalsDelta));
      }
      if (cmd.shardsDelta !== 0) {
        setShards((s) => Math.max(0, s + cmd.shardsDelta));
      }

      setSettlement((prev) => ({
        ...prev,
        grain: Math.max(0, prev.grain + cmd.grainDelta),
        granaryLoss: Math.max(0, prev.granaryLoss + cmd.granaryLossDelta),
        resonance: Math.max(0, prev.resonance + cmd.resonanceDelta),
        conduitLoss: Math.max(0, prev.conduitLoss + cmd.conduitLossDelta),
        amberStock: Math.max(0, prev.amberStock + cmd.amberDelta),
        villagerHappiness: Math.max(
          0,
          Math.min(100, prev.villagerHappiness + cmd.happinessDelta)
        ),
        assignedHands: Math.min(prev.totalHands, prev.assignedHands + cmd.handsCost),
        injuredHands: Math.max(0, prev.injuredHands - (cmd.healsInjuredHands ?? 0)),
        completedCommandIds: [...prev.completedCommandIds, cmd.id],
        chapter1LessonsUnlocked:
          cmd.unlocksLesson &&
          !prev.chapter1LessonsUnlocked.includes(cmd.unlocksLesson)
            ? [...prev.chapter1LessonsUnlocked, cmd.unlocksLesson]
            : prev.chapter1LessonsUnlocked,
      }));

      if (cmd.happinessDelta > 0 || cmd.granaryLossDelta < 0 || cmd.conduitLossDelta < 0) {
        setPillars((prev) => ({
          ...prev,
          folk: Math.min(100, (prev.folk ?? 50) + (cmd.happinessDelta > 0 ? 2 : 0)),
          stores: Math.min(
            100,
            (prev.stores ?? 50) +
              (cmd.granaryLossDelta < 0 || cmd.conduitLossDelta < 0 ? 3 : 0)
          ),
        }));
      }

      if (cmd.garrisonBoost) {
        setTerritories((prev) =>
          prev.map((t) =>
            t.id === 't-sunpetal-gate' ? { ...t, garrison: t.garrison + 1 } : t
          )
        );
      }

      if (cmd.healsInjuredHands) {
        soundEngine.playHeal();
      } else {
        soundEngine.playSelect();
      }
    },
    [settlement, sunpetals, shards]
  );

  const handleExecuteTrade = useCallback(
    (partner: ClanTradePartnerSpec) => {
      if (settlement.caravanContractsDone.includes(partner.id)) return;
      if (settlement.amberStock < partner.amberCost) return;

      if (partner.sunpetalsGain > 0) {
        setSunpetals((s) => s + partner.sunpetalsGain);
      }
      if (partner.shardsGain > 0) {
        setShards((s) => s + partner.shardsGain);
      }
      if (partner.favorGain > 0) {
        setClanFavor((prev) => ({
          ...prev,
          [partner.clanId]: Math.min(100, (prev[partner.clanId] ?? 0) + partner.favorGain),
        }));
      }

      setSettlement((prev) => ({
        ...prev,
        amberStock: Math.max(0, prev.amberStock - partner.amberCost),
        grain: prev.grain + partner.grainGain,
        resonance: prev.resonance + partner.resonanceGain,
        granaryLoss:
          partner.clanId === 'ROOTWRIGHT_GUILD'
            ? Math.max(2, prev.granaryLoss - 4)
            : prev.granaryLoss,
        conduitLoss:
          partner.clanId === 'SUNKEN_LANTERNS'
            ? Math.max(1, prev.conduitLoss - 3)
            : prev.conduitLoss,
        villagerHappiness: Math.max(
          0,
          Math.min(100, prev.villagerHappiness + partner.happinessGain)
        ),
        caravanContractsDone: [...prev.caravanContractsDone, partner.id],
      }));

      setPillars((prev) => ({
        ...prev,
        folk: Math.min(100, (prev.folk ?? 50) + 2),
        stores: Math.min(100, (prev.stores ?? 50) + 3),
      }));

      soundEngine.playVictory();
    },
    [settlement.caravanContractsDone, settlement.amberStock]
  );

  const handleExecuteMilestoneTrade = useCallback(
    (offer: ClanMilestoneTradeOffer) => {
      if (!offer.unlocked) return;
      if (settlement.caravanContractsDone.includes(offer.id)) return;
      if (settlement.amberStock < offer.amberCost) return;

      if (offer.sunpetalsGain > 0) {
        setSunpetals((s) => s + offer.sunpetalsGain);
      }
      if (offer.shardsGain > 0) {
        setShards((s) => s + offer.shardsGain);
      }
      if (offer.favorGain > 0) {
        setClanFavor((prev) => ({
          ...prev,
          [offer.clanId]: Math.min(100, (prev[offer.clanId] ?? 0) + offer.favorGain),
        }));
      }
      if (offer.grudgeRelief > 0) {
        setGrudge((prev) => ({
          ...prev,
          [offer.clanId]: Math.max(0, (prev[offer.clanId] ?? 0) - offer.grudgeRelief),
        }));
      }
      if (offer.intelGain && offer.intelGain > 0) {
        setCarryoverStores((prev) => ({
          ...prev,
          intel: prev.intel + offer.intelGain!,
        }));
      }
      if (offer.garrisonGain > 0) {
        setTerritories((prev) => {
          const next = prev.map((t) => ({ ...t }));
          const target = next
            .filter((t) => t.status === 'OWNED' || t.status === 'THREATENED')
            .sort((a, b) => b.threat - b.garrison - (a.threat - a.garrison))[0];
          if (target) {
            const idx = next.findIndex((x) => x.id === target.id);
            if (idx >= 0) {
              next[idx] = { ...next[idx], garrison: next[idx].garrison + offer.garrisonGain };
            }
          }
          return next;
        });
      }

      setSettlement((prev) => ({
        ...prev,
        amberStock: Math.max(0, prev.amberStock - offer.amberCost),
        grain: prev.grain + offer.grainGain,
        resonance: prev.resonance + offer.resonanceGain,
        granaryLoss: offer.granaryLossReduction
          ? Math.max(2, prev.granaryLoss - offer.granaryLossReduction)
          : prev.granaryLoss,
        conduitLoss: offer.conduitLossReduction
          ? Math.max(1, prev.conduitLoss - offer.conduitLossReduction)
          : prev.conduitLoss,
        villagerHappiness: Math.max(
          0,
          Math.min(100, prev.villagerHappiness + offer.happinessGain)
        ),
        caravanContractsDone: [...prev.caravanContractsDone, offer.id],
      }));

      setPillars((prev) => ({
        ...prev,
        folk: Math.min(100, (prev.folk ?? 50) + 2),
        stores: Math.min(100, (prev.stores ?? 50) + 3),
      }));

      soundEngine.playVictory();
    },
    [settlement.caravanContractsDone, settlement.amberStock]
  );

  const handleApplyPrologueOutcome = useCallback((outcome: PrologueChoiceOutcome) => {
    if (outcome.intelDelta) {
      setCarryoverStores((prev) => ({
        ...prev,
        intel: prev.intel + outcome.intelDelta!,
      }));
    }
    if (outcome.happinessDelta) {
      setSettlement((prev) => ({
        ...prev,
        villagerHappiness: Math.min(100, prev.villagerHappiness + outcome.happinessDelta!),
      }));
    }
    if (outcome.favorRootwrightDelta) {
      setClanFavor((prev) => ({
        ...prev,
        ROOTWRIGHT_GUILD: Math.min(
          100,
          (prev.ROOTWRIGHT_GUILD ?? 25) + outcome.favorRootwrightDelta!
        ),
      }));
    }
    setStoryFlags((prev) =>
      prev.includes(outcome.choiceTag) ? prev : [...prev, outcome.choiceTag]
    );
    soundEngine.playSelect();
  }, []);

  const handleCompletePrologue = useCallback((targetView: DialogueStartTarget) => {
    setStoryFlags((prev) =>
      prev.includes('act1_prologue_done') ? prev : [...prev, 'act1_prologue_done']
    );
    setCampaignSubView(targetView);
    soundEngine.playSelect();
  }, []);

  const handleAnswerTerritoryRequest = useCallback(
    (territoryId: string, choice: TerritoryStoryChoice) => {
      if (resolvedTerritoryRequests[territoryId]) return;
      const story = TERRITORY_STORIES[territoryId];
      const terr = territories.find((t) => t.id === territoryId);
      const targetClan = story?.speakerClan ?? terr?.clanId ?? 'CINDER_PACK';

      setResolvedTerritoryRequests((prev) => ({
        ...prev,
        [territoryId]: choice.id,
      }));

      if (choice.sunpetalsDelta) {
        setSunpetals((s) => Math.max(0, s + choice.sunpetalsDelta!));
      }
      if (choice.shardsDelta) {
        setShards((s) => Math.max(0, s + choice.shardsDelta!));
      }
      if (choice.favorDelta) {
        setClanFavor((prev) => ({
          ...prev,
          [targetClan]: Math.max(0, Math.min(100, (prev[targetClan] ?? 0) + choice.favorDelta!)),
        }));
      }
      if (choice.grudgeDelta) {
        setGrudge((prev) => ({
          ...prev,
          [targetClan]: Math.max(0, Math.min(100, (prev[targetClan] ?? 0) + choice.grudgeDelta!)),
        }));
      }
      if (choice.setsFlag) {
        setStoryFlags((prev) =>
          prev.includes(choice.setsFlag!) ? prev : [...prev, choice.setsFlag!]
        );
      }

      if (
        choice.grainDelta ||
        choice.resonanceDelta ||
        choice.amberDelta ||
        choice.happinessDelta
      ) {
        setSettlement((prev) => ({
          ...prev,
          grain: Math.max(0, prev.grain + (choice.grainDelta ?? 0)),
          resonance: Math.max(0, prev.resonance + (choice.resonanceDelta ?? 0)),
          amberStock: Math.max(0, prev.amberStock + (choice.amberDelta ?? 0)),
          villagerHappiness: Math.max(
            0,
            Math.min(100, prev.villagerHappiness + (choice.happinessDelta ?? 0))
          ),
        }));
      }

      soundEngine.playSelect();
    },
    [resolvedTerritoryRequests, territories]
  );

  const activeSeasonEncounter = useMemo(
    () =>
      HEARTH_ENCOUNTERS.find(
        (e) => e.season === season && !visitedEncounterIds.includes(e.id)
      ) ?? null,
    [season, visitedEncounterIds]
  );

  const adoptionCandidates = useMemo(
    () => getSeasonalAdoptionCandidates(season, kennel),
    [season, kennel]
  );

  const launchDrill = useCallback(
    (drill: TrainingDrillSpec) => {
      setActiveDrill(drill);
      setDrillDebriefBonusAwarded(false);
      setRunMode('DRILL');
      setRecon(EMPTY_RECON);
      launchBattleFromMission(drill.mission, 'Standard', 'DRILL', 3000 + drill.order);
    },
    [launchBattleFromMission]
  );

  const handleStartFreshCampaign = useCallback(() => {
    clearPersistedCampaign();
    setCampaignStarted(true);
    setSeason(1);
    setSunpetals(6);
    setShards(4 + claimedDrillBonusIds.length);
    setTerritories(INITIAL_TERRITORIES);
    setGrudge(INITIAL_GRUDGE);
    setClanFavor(INITIAL_FAVOR);
    setKennel(INITIAL_COMPANIONS);
    setDeployedCompanionIds(INITIAL_COMPANIONS.map((c) => c.id));
    setDefenseHistory([]);
    setVisitedEncounterIds([]);
    setPillars(INITIAL_PILLARS);
    setStoryFlags([]);
    setDecreeLog([]);
    setCurrentChapter(1);
    setQuestSeed(Math.floor(Date.now() % 100000) || 2026);
    setCarryoverStores(INITIAL_CARRYOVER_STORES);
    setCompletedQuestIds([]);
    setCompletedChapterReignsIds([]);
    setWrongFixPenalties([]);
    setModelMastery(INITIAL_MODEL_MASTERY);
    setQuestLog([]);
    setSettlement(INITIAL_SETTLEMENT_STATE);
    setResolvedTerritoryRequests({});
    setCampaignSubView('WILLOWS_END');
    setCouncilFronts([]);
    setSelectedFront(null);
    setSelectedDoctrine('AMBUSH_MINES');
    setRecon(EMPTY_RECON);
    setFinalChoice(null);
    setLastSpoilsReport(null);
    setRunMode('CAMPAIGN');
    setScreenState('CAMPAIGN_MAP');
    setEncounterModalOpen(false);
    setModalEncounter(null);
    soundEngine.playSelect();
  }, [claimedDrillBonusIds.length]);

  // --- Screen Routing ---
  if (screenState === 'TITLE_MENU') {
    return (
      <TitleScreen
        selectedMissionId={selectedMissionId}
        onSelectMission={setSelectedMissionId}
        difficulty={difficulty}
        onSelectDifficulty={setDifficulty}
        completedMissionIds={completedMissionIds}
        hasSavedCampaign={campaignStarted}
        savedSeason={season}
        savedAt={lastSavedAt}
        drillsCompletedCount={completedDrillIds.length}
        onStartCampaign={() => {
          setCampaignStarted(true);
          setRunMode('CAMPAIGN');
          const nextView =
            campaignSubView === 'RECON' && !selectedFront ? 'MAP' : campaignSubView;
          setCampaignSubView(nextView);
          setScreenState('CAMPAIGN_MAP');
          if (nextView === 'MAP' && activeSeasonEncounter) {
            setModalEncounter(activeSeasonEncounter);
            setEncounterModalOpen(true);
          }
        }}
        onStartFreshCampaign={handleStartFreshCampaign}
        onOpenBaseCamp={() => {
          setBaseCampReturnTo('TITLE_MENU');
          setBaseCampInitialTab('DRILLS');
          setScreenState('BASE_CAMP');
        }}
        onOpenTrialMode={() => {
          setTrialReturnTo('TITLE_MENU');
          setRunMode('TRIAL');
          setScreenState('TRIAL_HUB');
        }}
        onStartSkirmish={() => {
          setActiveDrill(null);
          setRunMode('SKIRMISH');
          const m = MISSIONS.find((x) => x.id === selectedMissionId) ?? MISSIONS[0];
          setRecon(EMPTY_RECON);
          launchBattleFromMission(m, difficulty, 'SKIRMISH', 2026);
        }}
      />
    );
  }

  if (screenState === 'BASE_CAMP') {
    return (
      <BaseCampView
        key={baseCampInitialTab}
        season={season}
        hasSavedCampaign={campaignStarted}
        finalChoice={finalChoice}
        sunpetals={sunpetals}
        shards={shards}
        kennel={kennel}
        deployedIds={deployedCompanionIds}
        adoptionCandidatesCount={adoptionCandidates.length}
        activeSeasonEncounter={activeSeasonEncounter}
        completedDrillIds={completedDrillIds}
        drillBestGrades={drillBestGrades}
        claimedDrillBonusIds={claimedDrillBonusIds}
        initialTab={baseCampInitialTab}
        onLaunchDrill={launchDrill}
        onToggleDeploy={handleToggleDeploy}
        onOpenKennel={() => {
          setBaseCampInitialTab('STABLES');
          setKennelReturnTo('BASE_CAMP');
          setScreenState('KENNEL');
        }}
        onOpenTrialMode={() => {
          setBaseCampInitialTab('DISPATCH');
          setTrialReturnTo('BASE_CAMP');
          setRunMode('TRIAL');
          setScreenState('TRIAL_HUB');
        }}
        onEnterCampaign={() => {
          const isFirstEntry = !campaignStarted;
          setCampaignStarted(true);
          setRunMode('CAMPAIGN');
          setCampaignSubView(isFirstEntry ? 'WILLOWS_END' : 'MAP');
          setScreenState('CAMPAIGN_MAP');
          if (!isFirstEntry && activeSeasonEncounter) {
            setModalEncounter(activeSeasonEncounter);
            setEncounterModalOpen(true);
          }
        }}
        onBack={() => setScreenState(baseCampReturnTo)}
      />
    );
  }

  if (screenState === 'CAMPAIGN_MAP') {
    return (
      <>
        <CampaignMap
          season={season}
          sunpetals={sunpetals}
          shards={shards}
          territories={territories}
          grudge={grudge}
          clanFavor={clanFavor}
          defenseHistory={defenseHistory}
          subView={campaignSubView}
          councilFronts={councilFronts}
          selectedFront={selectedFront}
          recon={recon}
          selectedDoctrine={selectedDoctrine}
          drillsCompletedCount={completedDrillIds.length}
          kennelCount={kennel.length}
          activeSeasonEncounter={activeSeasonEncounter}
          pillars={pillars}
          storyFlags={storyFlags}
          decreeLog={decreeLog}
          activePillarCrisis={activePillarCrisis}
          currentChapter={currentChapter}
          questSeed={questSeed}
          carryoverStores={carryoverStores}
          completedQuestIds={completedQuestIds}
          completedChapterReignsIds={completedChapterReignsIds}
          wrongFixPenalties={wrongFixPenalties}
          modelMastery={modelMastery}
          questLog={questLog}
          kennel={kennel}
          deployedIds={deployedCompanionIds}
          settlement={settlement}
          resolvedTerritoryRequests={resolvedTerritoryRequests}
          lastSpoilsReport={lastSpoilsReport}
          finalChoice={finalChoice}
          onReturnTitle={() => setScreenState('TITLE_MENU')}
          onOpenBaseCamp={(tab = 'DRILLS') => {
            setBaseCampReturnTo('CAMPAIGN_MAP');
            setBaseCampInitialTab(tab);
            setScreenState('BASE_CAMP');
          }}
          onResetCampaign={handleStartFreshCampaign}
          onOpenKennel={() => {
            setKennelReturnTo('CAMPAIGN_MAP');
            setScreenState('KENNEL');
          }}
          onOpenDecrees={() => {
            setCampaignSubView('DECREES');
            soundEngine.playSelect();
          }}
          onNavigateSubView={(view) => {
            setCampaignSubView(view);
            soundEngine.playSelect();
          }}
          onExecuteCommand={handleExecuteCommand}
          onExecuteTrade={handleExecuteTrade}
          onAnswerTerritoryRequest={handleAnswerTerritoryRequest}
          onCommitDiagnosis={handleCommitDiagnosis}
          onSpendShardAudit={handleSpendShardAudit}
          onResolveChapterReigns={handleResolveChapterReigns}
          onAdvanceChapter={handleAdvanceChapter}
          onOpenRelations={() => {
            setCampaignSubView('RELATIONS');
            soundEngine.playSelect();
          }}
          onBackToMap={() => {
            setCampaignSubView('MAP');
            soundEngine.playSelect();
          }}
          onGiftShards={(clanId, shardAmount) => {
            if (shards < shardAmount) return;
            setShards((s) => s - shardAmount);
            const isAllied =
              clanId === 'ROOTWRIGHT_GUILD' ||
              clanId === 'SUNKEN_LANTERNS' ||
              clanId === 'DRIFT_WEAVERS';

            if (isAllied) {
              const favorGain = shardAmount === 4 ? 40 : 20;
              setClanFavor((prev) => ({
                ...prev,
                [clanId]: Math.min(100, (prev[clanId] ?? 0) + favorGain),
              }));
              const curAct = season <= 4 ? 1 : season <= 8 ? 2 : 3;
              setTerritories((prev) => {
                const next = prev.map((t) => ({ ...t }));
                const reinforceTargets = next
                  .filter((t) => t.status === 'OWNED' || t.status === 'THREATENED')
                  .sort((a, b) => b.threat - b.garrison - (a.threat - a.garrison));
                const reinforceCount = shardAmount === 4 ? 2 : 1;
                for (let i = 0; i < reinforceCount && i < reinforceTargets.length; i++) {
                  const hit = reinforceTargets[i];
                  const idx = next.findIndex((x) => x.id === hit.id);
                  if (idx >= 0) next[idx] = { ...next[idx], garrison: next[idx].garrison + 1 };
                }
                if (shardAmount === 4) {
                  const actThreat = next
                    .filter((t) => t.act === curAct && t.threat > 1)
                    .sort((a, b) => b.threat - a.threat)[0];
                  if (actThreat) {
                    const idx = next.findIndex((x) => x.id === actThreat.id);
                    if (idx >= 0) {
                      next[idx] = { ...next[idx], threat: Math.max(1, next[idx].threat - 1) };
                    }
                  }
                }
                return next;
              });
            } else {
              const grudgeDrop = shardAmount === 4 ? 50 : 25;
              const favorGain = shardAmount === 4 ? 30 : 15;
              setGrudge((prev) => ({
                ...prev,
                [clanId]: Math.max(0, (prev[clanId] ?? 0) - grudgeDrop),
              }));
              setClanFavor((prev) => ({
                ...prev,
                [clanId]: Math.min(100, (prev[clanId] ?? 0) + favorGain),
              }));
              setTerritories((prev) => {
                if (shardAmount === 4) {
                  return prev.map((t) =>
                    t.clanId === clanId && t.threat > 1
                      ? { ...t, threat: Math.max(1, t.threat - 1) }
                      : t
                  );
                }
                const candidate = prev
                  .filter((t) => t.clanId === clanId && t.status !== 'LOST' && t.threat > 1)
                  .sort((a, b) => b.threat - a.threat)[0];
                if (!candidate) return prev;
                return prev.map((t) =>
                  t.id === candidate.id ? { ...t, threat: Math.max(1, t.threat - 1) } : t
                );
              });
              setCouncilFronts((prev) =>
                prev.map((f) =>
                  f.clanId === clanId ? { ...f, threat: Math.max(1, f.threat - 1) } : f
                )
              );
            }
            soundEngine.playHeal();
          }}
          onExecuteMilestoneTrade={handleExecuteMilestoneTrade}
          onApplyPrologueOutcome={handleApplyPrologueOutcome}
          onCompletePrologue={handleCompletePrologue}
          onOpenCouncil={openCouncil}
          onOpenEncounter={() => {
            if (activeSeasonEncounter) {
              setModalEncounter(activeSeasonEncounter);
              setEncounterModalOpen(true);
            }
          }}
          onPlanAttack={handlePlanAttack}
          onSelectFront={(front) => {
            setSelectedFront(front);
            setRecon(EMPTY_RECON);
            setCampaignSubView('RECON');
          }}
          onSelectDoctrine={(doctrine) => {
            setSelectedDoctrine(doctrine);
            soundEngine.playSelect();
          }}
          onBuyReconTier={(tier, cost) => {
            if (shards < cost) return;
            setShards((s) => s - cost);
            setRecon((prev) => ({
              ...prev,
              tier1Units: tier === 1 ? true : prev.tier1Units,
              tier2Weights: tier === 2 ? true : prev.tier2Weights,
              tier3Timing: tier === 3 ? true : prev.tier3Timing,
              tier4CounterHabit: tier === 4 ? true : prev.tier4CounterHabit,
            }));
            soundEngine.playSelect();
          }}
          onProceedToPrebase={() => {
            if (selectedFront) {
              enterPrebaseSetup(
                selectedFront,
                selectedFront.operationType === 'ASSAULT' ? selectedDoctrine : undefined
              );
            }
          }}
          onReinforceTerritory={(tid) => {
            if (sunpetals < 3) return;
            setSunpetals((s) => s - 3);
            setTerritories((prev) =>
              prev.map((t) => (t.id === tid ? { ...t, garrison: t.garrison + 1 } : t))
            );
            soundEngine.playHeal();
          }}
          onFinishSpoils={() => {
            // Tick down Hearth cooldowns
            setKennel((prev) =>
              prev.map((c) => ({
                ...c,
                cooldownSeasons: Math.max(0, c.cooldownSeasons - 1),
              }))
            );
            const nextSeason = Math.min(12, season + 1);
            const lostBorder = lastSpoilsReport?.territoryResolutions.some((r) => !r.held);
            setSettlement((prev) => {
              const netGrain = prev.granaryHarvest - prev.granaryLoss - prev.granaryDemand;
              const netRes = prev.conduitGenerated - prev.conduitLoss - prev.conduitDemand;
              const nextGrain = Math.max(0, prev.grain + netGrain);
              const nextRes = Math.max(0, prev.resonance + netRes);
              const moodDelta = lostBorder ? -3 : debriefVictory ? 3 : 0;
              return {
                ...prev,
                grain: nextGrain,
                resonance: nextRes,
                amberStock: prev.amberStock + 1,
                assignedHands: 4,
                caravanContractsDone: [],
                villagerHappiness: Math.max(
                  0,
                  Math.min(100, prev.villagerHappiness + moodDelta)
                ),
                history6Periods: [
                  ...prev.history6Periods.slice(1),
                  {
                    period: `S${nextSeason}`,
                    grainNet: netGrain,
                    grainStock: nextGrain,
                    resonanceNet: netRes,
                    resonanceCharge: nextRes,
                    amberProduced: 2,
                  },
                ],
              };
            });
            if (season >= 12) {
              setCampaignSubView('EPILOGUE');
            } else {
              setSeason(nextSeason);
              setCampaignSubView('WILLOWS_END');
              const nextEnc = HEARTH_ENCOUNTERS.find(
                (e) => e.season === nextSeason && !visitedEncounterIds.includes(e.id)
              );
              if (nextEnc) {
                setModalEncounter(nextEnc);
                setEncounterModalOpen(true);
              }
            }
          }}
          onChooseEpilogue={(choice) => {
            setFinalChoice(choice);
            soundEngine.playVictory();
          }}
        />
        <HearthEncounterModal
          open={encounterModalOpen}
          encounter={modalEncounter}
          kennelCount={kennel.length}
          onSelectChoice={handleResolveEncounterChoice}
          onClose={() => {
            setEncounterModalOpen(false);
            setModalEncounter(null);
          }}
          onOpenKennel={() => {
            setEncounterModalOpen(false);
            setModalEncounter(null);
            setKennelReturnTo('CAMPAIGN_MAP');
            setScreenState('KENNEL');
          }}
        />
      </>
    );
  }

  if (screenState === 'KENNEL') {
    return (
      <KennelView
        season={season}
        kennel={kennel}
        deployedIds={deployedCompanionIds}
        sunpetals={sunpetals}
        adoptionCandidates={adoptionCandidates}
        onToggleDeploy={handleToggleDeploy}
        onUpgradeBond={handleUpgradeBond}
        onSetLoadoutSlot={handleSetLoadoutSlot}
        onAdoptCandidate={handleAdoptCandidate}
        onNurtureGrowth={handleNurtureGrowth}
        onReleaseCompanion={handleReleaseCompanion}
        onBreedCompanions={handleBreedCompanions}
        backLabel={kennelReturnTo === 'BASE_CAMP' ? 'Back to Base Camp' : 'Back to Basin Map'}
        onBack={() => setScreenState(kennelReturnTo)}
      />
    );
  }

  if (screenState === 'TRIAL_HUB') {
    return (
      <TrialResultsView
        telemetry={trialTelemetry}
        undoCap={trialUndoCap}
        onChangeUndoCap={setTrialUndoCap}
        onLaunchTrialCase={(tc) => {
          setActiveDrill(null);
          setActiveTrialCase(tc);
          setRecon(EMPTY_RECON);
          setRunMode('TRIAL');
          launchBattleFromMission(tc.mission, 'Standard', 'TRIAL', tc.seed);
        }}
        onBack={() => setScreenState(trialReturnTo)}
      />
    );
  }

  // Compute Shrine & Beacon counts for HUD & Modals
  let shrinesRemaining = 0;
  let shrinesTotal = 0;
  for (const row of tiles) {
    for (const t of row) {
      if (t.terrain === 'SHRINE') {
        shrinesTotal++;
        if ((t.shrineHp ?? 0) > 0) shrinesRemaining++;
      }
    }
  }

  const beaconCounts = countActiveBeacons(tiles);
  const zoneCounts = countControlledZones(tiles);
  const flagState = getFlagStatus(units, tiles);
  const convoyState = getConvoyStatus(units, tiles);
  const currentPlinthHpTotal = totalShrineHp(tiles);
  const currentBeaconHpTotal = totalBeaconHp(tiles);
  const currentOpType = activeMission.operationType ?? 'DEFENSE';
  const isAssaultMission = currentOpType === 'ASSAULT';
  const squadAliveUnits = units.filter((u) => u.faction === 'PLAYER' && u.hp > 0);
  const squadAliveCount = squadAliveUnits.length;
  const squadHpTotal = squadAliveUnits.reduce((acc, u) => acc + u.hp, 0);
  const squadHpMax = squadAliveUnits.reduce((acc, u) => acc + u.maxHp, 0);
  const currentEnemiesCount = units.filter(
    (u) => u.faction === 'ENEMY' && u.hp > 0
  ).length;
  const readyPlayersCount = units.filter(
    (u) => u.faction === 'PLAYER' && u.hp > 0 && (!u.hasMoved || !u.hasActed)
  ).length;

  const forecastMetricNow =
    currentOpType === 'ASSAULT'
      ? currentBeaconHpTotal
      : currentOpType === 'ZONE_CONTROL'
      ? zoneCounts.player
      : currentOpType === 'ESCORT_CONVOY'
      ? convoyState.hp
      : currentOpType === 'CAPTURE_FLAG' || currentOpType === 'BATTLE_ROYALE'
      ? squadHpTotal
      : currentPlinthHpTotal;

  const forecastMetricMax =
    currentOpType === 'ASSAULT'
      ? Math.max(1, beaconCounts.total * 4)
      : currentOpType === 'ZONE_CONTROL'
      ? Math.max(1, zoneCounts.total)
      : currentOpType === 'ESCORT_CONVOY'
      ? Math.max(1, convoyState.maxHp)
      : currentOpType === 'CAPTURE_FLAG' || currentOpType === 'BATTLE_ROYALE'
      ? Math.max(1, squadHpMax)
      : Math.max(1, shrinesTotal * 4);

  const currentMissionIndex = MISSIONS.findIndex((m) => m.id === activeMission.id);
  const hasNextMission =
    runMode === 'SKIRMISH' &&
    currentMissionIndex >= 0 &&
    currentMissionIndex < MISSIONS.length - 1;

  return (
    <div className="min-h-screen bg-[#f5efe6] text-slate-900 flex flex-col">
      {/* Compact Unobtrusive Tactical HUD Header */}
      <header className="w-full border-b border-slate-300 bg-[#faf6f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={() =>
                screenState === 'PREBASE'
                  ? setScreenState('CAMPAIGN_MAP')
                  : setScreenState('PAUSED')
              }
              className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#ea580c] transition-colors cursor-pointer"
            >
              Ironbloom
            </button>

            <div className="hidden sm:flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600 truncate">
              <span className="font-semibold text-slate-900">
                {activeMission.sectorCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {screenState === 'PREBASE'
                  ? isAssaultMission
                    ? 'Strike Prep'
                    : 'Prebase Setup'
                  : `Turn ${turn}/${activeMission.totalTurns}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {currentOpType === 'ASSAULT'
                  ? `Beacons ${beaconCounts.alive}/${beaconCounts.total} (${currentBeaconHpTotal} HP)`
                  : currentOpType === 'CAPTURE_FLAG'
                  ? flagState.carrier
                    ? `Core: ${flagState.carrier.name}`
                    : 'Core: Vault / Dropped'
                  : currentOpType === 'ESCORT_CONVOY'
                  ? convoyState.convoy
                    ? `Convoy ${convoyState.hp}/${convoyState.maxHp} HP`
                    : 'Convoy Lost'
                  : currentOpType === 'ZONE_CONTROL'
                  ? `Zones ${zoneCounts.player}-${zoneCounts.enemy} (${zoneCounts.total})`
                  : currentOpType === 'BATTLE_ROYALE'
                  ? `Squad ${squadAliveCount}/3 · Foes ${currentEnemiesCount}`
                  : `Plinths ${shrinesRemaining}/${shrinesTotal} (${currentPlinthHpTotal} HP)`}
              </span>
              {screenState !== 'PREBASE' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0284c7]">EP {ep}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {screenState === 'PLAYING' && (
              <button
                type="button"
                onClick={handleUndo}
                disabled={
                  turnPhase !== 'PLAYER_TURN' ||
                  undoStack.length === 0 ||
                  undoCountThisBattle >= maxUndosAllowed
                }
                title="Undo last move (U)"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {runMode === 'TRIAL'
                    ? `Undo (${Math.max(0, maxUndosAllowed - undoCountThisBattle)})`
                    : 'Undo'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleMute}
              title={muted ? 'Unmute audio' : 'Mute audio'}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="p-2 text-slate-600 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {screenState === 'PLAYING' && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    launchBattleFromMission(
                      activeMission,
                      difficulty,
                      runMode,
                      activeSeed,
                      runMode === 'CAMPAIGN' ? prebasePlan : undefined
                    )
                  }
                  title="Restart mission"
                  aria-label="Restart mission"
                  className="p-2 text-slate-600 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setScreenState('PAUSED')}
                  title="Pause (Esc)"
                  aria-label="Pause game"
                  className="p-2 text-slate-600 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Pause className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={requestEndTurn}
                  disabled={turnPhase !== 'PLAYER_TURN'}
                  className="ml-1 px-4 py-1.5 text-xs sm:text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] disabled:bg-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {turnPhase === 'ENEMY_TURN'
                    ? 'Enemy Acting...'
                    : readyPlayersCount > 0
                    ? 'End Turn'
                    : 'End Turn (Ready)'}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={`flex-1 w-full mx-auto px-4 sm:px-6 py-5 ${activeMission.hexGrid ? 'max-w-[1680px]' : 'max-w-7xl'}`}>
        <BattleGuideBanner
          isPrebase={screenState === 'PREBASE'}
          activeDrill={runMode === 'DRILL' ? activeDrill : null}
          activeStoryBeat={activeStoryBeat}
          activeObjectiveShift={activeObjectiveShift}
          onDismissStoryBeat={() => setActiveStoryBeat(null)}
          isBossEncounter={Boolean(activeMission.isBossEncounter)}
          operationType={currentOpType}
          mutatorId={runMode === 'DRILL' ? undefined : activeMission.mutatorId}
          turn={turn}
          totalTurns={activeMission.totalTurns}
          shrinesRemaining={shrinesRemaining}
          shrinesTotal={shrinesTotal}
          shrineHpTotal={currentPlinthHpTotal}
          beaconsRemaining={beaconCounts.alive}
          beaconsTotal={beaconCounts.total}
          beaconHpTotal={currentBeaconHpTotal}
          zonesPlayer={zoneCounts.player}
          zonesEnemy={zoneCounts.enemy}
          zonesTotal={zoneCounts.total}
          flagCarriedBy={flagState.carrier ? flagState.carrier.name : null}
          convoyHp={convoyState.convoy ? convoyState.hp : 0}
          convoyMaxHp={convoyState.maxHp}
          convoyActive={Boolean(convoyState.convoy)}
          enemiesRemaining={currentEnemiesCount}
          remainingFp={prebasePlan.fortificationBudget - prebasePlan.spentPoints}
        />

        <div className={`grid grid-cols-1 gap-5 items-start ${activeMission.hexGrid ? 'lg:grid-cols-[minmax(0,1fr)_minmax(290px,26%)]' : 'lg:grid-cols-12'}`}>
          <div className={activeMission.hexGrid ? 'min-w-0' : 'lg:col-span-8'}>
            <TacticalBoard
              tiles={tiles}
              units={units}
              selectedUnitId={
                screenState === 'PREBASE' ? prebaseSelectedUnitId : selectedUnitId
              }
              activeAbility={screenState === 'PREBASE' ? null : activeAbility}
              reachableTiles={
                screenState === 'PREBASE' ? prebaseReachableTiles : reachableTiles
              }
              targetableTiles={
                screenState === 'PREBASE' ? prebaseTargetableTiles : targetableTiles
              }
              hoveredCoord={hoveredCoord}
              activeEnemyActingId={activeEnemyActingId}
              actingUnitId={actingUnitId}
              hitUnitIds={hitUnitIds}
              vfxList={vfxList}
              boardShakeTick={boardShakeTick}
              terrainTemplateId={activeMission.terrainTemplateId}
              operationType={currentOpType}
              missionId={activeMission.id}
              ep={ep}
              mutatorId={runMode === 'DRILL' ? undefined : activeMission.mutatorId}
              popups={popups}
              banterBubbles={banterBubbles}
              banterEnabled={banterEnabled}
              onToggleBanter={() => {
                setBanterEnabled((prev) => {
                  const next = !prev;
                  if (!next) setBanterBubbles([]);
                  return next;
                });
              }}
              showCollisionPreview={runMode !== 'TRIAL'}
              deploymentZoneActive={screenState === 'PREBASE'}
              prebaseTargetMode={
                screenState === 'PREBASE' &&
                (prebaseTool === 'SHIELD' ||
                  prebaseTool === 'MONOLITH' ||
                  prebaseTool === 'EMBER_MINE' ||
                  prebaseTool === 'ROOT_SNARE')
                  ? prebaseTool
                  : null
              }
              incomingWaveMarkers={incomingWaveMarkers}
              turn={turn}
              onTileClick={handleTileClick}
              onTileHover={setHoveredCoord}
            />
          </div>

          <div className={activeMission.hexGrid ? 'min-w-0' : 'lg:col-span-4'}>
            {screenState === 'PREBASE' ? (
              <PrebaseSetupPanel
                plan={prebasePlan}
                operationType={currentOpType}
                hasShrines={shrinesTotal > 0}
                activeTool={prebaseTool}
                selectedDeployUnitId={prebaseSelectedUnitId}
                selectedDeployUnitName={
                  units.find((u) => u.id === prebaseSelectedUnitId)?.name ?? null
                }
                onSelectTool={setPrebaseTool}
                onResetPlan={() =>
                  selectedFront &&
                  enterPrebaseSetup(
                    selectedFront,
                    selectedFront.operationType === 'ASSAULT'
                      ? selectedDoctrine
                      : undefined
                  )
                }
                onConfirmDeployment={() =>
                  launchBattleFromMission(
                    activeMission,
                    difficulty,
                    'CAMPAIGN',
                    activeSeed,
                    prebasePlan
                  )
                }
              />
            ) : (
              <UnitInspector
                tiles={tiles}
                units={units}
                selectedUnitId={selectedUnitId}
                hoveredCoord={hoveredCoord}
                activeAbility={activeAbility}
                ep={ep}
                mutatorId={runMode === 'DRILL' ? undefined : activeMission.mutatorId}
                combatLog={combatLog}
                onSelectAbility={setActiveAbility}
                onWaitUnit={handleWaitUnit}
                onTameUnit={handleTameUnit}
              />
            )}
          </div>
        </div>
      </main>

      <ForecastModal
        open={forecastModalOpen}
        turn={turn}
        tiles={tiles}
        units={units}
        currentPlinthHp={forecastMetricNow}
        maxPlinthHp={forecastMetricMax}
        currentEnemies={currentEnemiesCount}
        currentEp={ep}
        operationType={currentOpType}
        isAssault={isAssaultMission}
        onCancel={() => setForecastModalOpen(false)}
        onSkipForecast={() => executeEnemyTurnWithForecast()}
        onConfirmWager={(predictedPlinthHp, predictedEnemiesRemaining) =>
          executeEnemyTurnWithForecast({
            predictedPlinthHp,
            predictedEnemiesRemaining,
          })
        }
      />

      {runMode === 'DRILL' ? (
        <DrillDebriefModal
          open={screenState === 'DEBRIEF'}
          victory={debriefVictory}
          drill={activeDrill}
          forecasts={forecasts}
          solverSummary={turn1Solver}
          collisionsTriggered={collisionsTriggered}
          enemiesDefeated={enemiesDefeated}
          bonusShardAwarded={drillDebriefBonusAwarded}
          onReplayDrill={() => {
            if (activeDrill) launchDrill(activeDrill);
          }}
          onNextDrill={(nextDrill) => launchDrill(nextDrill)}
          onReturnToBaseCamp={() => {
            setActiveDrill(null);
            setScreenState('BASE_CAMP');
          }}
        />
      ) : (
        <DebriefModal
          open={screenState === 'DEBRIEF'}
          victory={debriefVictory}
          mission={activeMission}
          clanId={activeMission.clanId ?? 'CINDER_PACK'}
          seed={activeSeed}
          forecasts={forecasts}
          recon={recon}
          solverSummary={turn1Solver}
          undoCount={undoCountThisBattle}
          collisionsTriggered={collisionsTriggered}
          enemiesDefeated={enemiesDefeated}
          shrinesRemaining={shrinesRemaining}
          shrinesTotal={shrinesTotal}
          beaconsRemaining={beaconCounts.alive}
          beaconsTotal={beaconCounts.total}
          zonesPlayer={zoneCounts.player}
          zonesTotal={zoneCounts.total}
          squadAlive={squadAliveCount}
          isCampaign={runMode === 'CAMPAIGN'}
          onReplaySameSeed={() =>
            launchBattleFromMission(
              activeMission,
              difficulty,
              runMode,
              activeSeed,
              runMode === 'CAMPAIGN' ? prebasePlan : undefined
            )
          }
          onContinue={() => {
            if (runMode === 'CAMPAIGN') {
              resolveCampaignSpoils();
            } else if (runMode === 'TRIAL') {
              setScreenState('TRIAL_HUB');
            } else {
              setScreenState('TITLE_MENU');
            }
          }}
        />
      )}

      <GameOverModal
        screenState={screenState}
        mission={activeMission}
        hasNextMission={hasNextMission}
        shrinesRemaining={shrinesRemaining}
        shrinesTotal={shrinesTotal}
        beaconsRemaining={beaconCounts.alive}
        beaconsTotal={beaconCounts.total}
        zonesPlayer={zoneCounts.player}
        zonesTotal={zoneCounts.total}
        squadAlive={squadAliveCount}
        enemiesDefeated={enemiesDefeated}
        collisionsTriggered={collisionsTriggered}
        returnLabel={
          runMode === 'CAMPAIGN'
            ? 'Campaign Map'
            : runMode === 'DRILL'
            ? 'Base Camp'
            : runMode === 'TRIAL'
            ? 'Trial Hub'
            : 'Title Menu'
        }
        onResume={() => setScreenState('PLAYING')}
        onPlayAgain={() =>
          launchBattleFromMission(
            activeMission,
            difficulty,
            runMode,
            activeSeed,
            runMode === 'CAMPAIGN' ? prebasePlan : undefined
          )
        }
        onNextMission={() => {
          const next = MISSIONS[currentMissionIndex + 1];
          if (next) {
            setSelectedMissionId(next.id);
            launchBattleFromMission(next, difficulty, 'SKIRMISH', 2026);
          }
        }}
        onReturnToTitle={() => {
          clearScheduledTimers();
          if (runMode === 'CAMPAIGN') {
            setScreenState('CAMPAIGN_MAP');
          } else if (runMode === 'DRILL') {
            setActiveDrill(null);
            setScreenState('BASE_CAMP');
          } else if (runMode === 'TRIAL') {
            setScreenState('TRIAL_HUB');
          } else {
            setScreenState('TITLE_MENU');
          }
        }}
      />
    </div>
  );
}
