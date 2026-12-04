import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  Lock,
  Package,
  Shield,
  Sprout,
  Users,
} from 'lucide-react';
import {
  BasinPillarId,
  BasinPillars,
  CarryoverStores,
  ChapterEndReignsSpec,
  ClanId,
  DecreeLogEntry,
  DiagnosisQuestSpec,
  DilemmaChoiceSpec,
  FixOptionSpec,
  ModelUsageTier,
  PillarCrisisSpec,
  ProblemMode,
  QuestChoiceLogEntry,
  TrackedModelId,
  WrongFixCarryoverPenalty,
} from '../types/game';
import {
  PILLAR_META,
  PILLAR_ORDER,
  getPillarStatusWord,
  resolveDilemmaSpeakerPortrait,
} from '../data/dilemmas';
import {
  CHAPTERS,
  MODEL_META,
  PROBLEM_MODE_META,
  QUEST_DECK,
  resolveQuestVariant,
  selectChapterEndCard,
} from '../data/quests';
import { CLAN_PROFILES } from '../data/clans';
import { ClanEmblem } from './ClanEmblem';

interface HearthDecreesViewProps {
  season: number;
  sunpetals: number;
  shards: number;
  pillars: BasinPillars;
  storyFlags: string[];
  decreeLog: DecreeLogEntry[];
  activeCrisis: PillarCrisisSpec | null;
  currentChapter: 1 | 2 | 3 | 4 | 5;
  questSeed: number;
  carryoverStores: CarryoverStores;
  completedQuestIds: string[];
  completedChapterReignsIds: string[];
  wrongFixPenalties: WrongFixCarryoverPenalty[];
  modelMastery: Record<TrackedModelId, ModelUsageTier>;
  questLog: QuestChoiceLogEntry[];
  onCommitDiagnosis: (payload: {
    quest: DiagnosisQuestSpec;
    trueCause: FixOptionSpec['cause'];
    chosenFix: FixOptionSpec;
    chosenMode: ProblemMode;
    inspectedCount: number;
    correctOutcomeText: string;
    wrongOutcomeText: string;
  }) => void;
  onSpendShardAudit: () => void;
  onResolveChapterReigns: (
    choice: DilemmaChoiceSpec,
    meta: {
      id: string;
      title: string;
      characterName: string;
      isCrisis: boolean;
      chapter: number;
    }
  ) => void;
  onAdvanceChapter: () => void;
  onReturnMap: () => void;
  onOpenCouncil: () => void;
}

function PillarIcon({ id, className }: { id: BasinPillarId; className?: string }) {
  switch (id) {
    case 'bloom':
      return <Sprout className={className} />;
    case 'folk':
      return <Users className={className} />;
    case 'vanguard':
      return <Shield className={className} />;
    case 'stores':
      return <Package className={className} />;
  }
}

const MODEL_TIER_LABEL: Record<ModelUsageTier, string> = {
  UNSEEN: 'Unseen',
  SEEN: 'Seen',
  USED: 'Used',
  USED_UNDER_PRESSURE: 'Used Under Pressure',
};

const STORE_NAMES: Record<'reserve' | 'influence' | 'intel' | 'standing', string> = {
  reserve: 'Reserve',
  influence: 'Contact',
  intel: 'Intel',
  standing: 'Standing',
};

export const HearthDecreesView: React.FC<HearthDecreesViewProps> = ({
  season,
  sunpetals,
  shards,
  pillars,
  storyFlags,
  activeCrisis,
  currentChapter,
  questSeed,
  carryoverStores,
  completedQuestIds,
  completedChapterReignsIds,
  wrongFixPenalties,
  modelMastery,
  questLog,
  onCommitDiagnosis,
  onSpendShardAudit,
  onResolveChapterReigns,
  onAdvanceChapter,
  onReturnMap,
  onOpenCouncil,
}) => {
  const chapterMeta =
    CHAPTERS.find((c) => c.chapter === currentChapter) ?? CHAPTERS[0];
  const chapterQuests = useMemo(
    () => QUEST_DECK.filter((q) => q.chapter === currentChapter),
    [currentChapter]
  );
  const mainQuest =
    chapterQuests.find((q) => q.kind === 'MAIN') ?? chapterQuests[0];
  const mainQuestDone = completedQuestIds.includes(mainQuest.id);

  const chapterEndCard: ChapterEndReignsSpec = useMemo(
    () => selectChapterEndCard(currentChapter, storyFlags),
    [currentChapter, storyFlags]
  );
  const chapterEndDone = completedChapterReignsIds.includes(chapterEndCard.id);

  // Determine active view stage inside the Center Workspace
  const [selectedQuestId, setSelectedQuestId] = useState<string>(mainQuest.id);
  const [workspaceMode, setWorkspaceMode] = useState<'QUEST' | 'CHAPTER_END'>(
    'QUEST'
  );

  // Per-quest inspection & classification state
  const [inspectedTabIds, setInspectedTabIds] = useState<string[]>([]);
  const [activeLedgerIdx, setActiveLedgerIdx] = useState<number>(0);
  const [extraAuditsBought, setExtraAuditsBought] = useState<number>(0);
  const [selectedMode, setSelectedMode] = useState<ProblemMode | null>(null);
  const [selectedFixId, setSelectedFixId] = useState<string | null>(null);
  const [lastDiagnosisResult, setLastDiagnosisResult] = useState<{
    questTitle: string;
    matchedCause: boolean;
    matchedMode: boolean;
    checkedLedgersFirst: boolean;
    narrativeText: string;
    rewardSummary: string;
  } | null>(null);

  // Reigns Card Drag / Hover state (for Chapter-End Decisions & Pillar Crises)
  const [hoveredSide, setHoveredSide] = useState<'LEFT' | 'RIGHT' | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [reignsOutcome, setReignsOutcome] = useState<{
    title: string;
    characterName: string;
    choice: DilemmaChoiceSpec;
    isCrisis: boolean;
  } | null>(null);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const dragStartRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  // Reset local quest UI when changing chapters
  useEffect(() => {
    setSelectedQuestId(mainQuest.id);
    setWorkspaceMode('QUEST');
    setLastDiagnosisResult(null);
    setReignsOutcome(null);
  }, [currentChapter, mainQuest.id]);

  const activeQuest =
    chapterQuests.find((q) => q.id === selectedQuestId) ?? mainQuest;
  const questVariant = useMemo(
    () => resolveQuestVariant(activeQuest, questSeed + currentChapter * 17),
    [activeQuest, questSeed, currentChapter]
  );
  const isQuestDone = completedQuestIds.includes(activeQuest.id);

  // Reset per-quest inspection buffer when switching quest
  useEffect(() => {
    setInspectedTabIds([]);
    setActiveLedgerIdx(0);
    setExtraAuditsBought(0);
    setSelectedMode(activeQuest.modeHintGiven ? activeQuest.mode : null);
    setSelectedFixId(null);
    setImgFailed(false);
  }, [activeQuest.id, activeQuest.modeHintGiven, activeQuest.mode]);

  const isReignsStage = Boolean(activeCrisis) || workspaceMode === 'CHAPTER_END';
  const activeReignsCard = activeCrisis ?? chapterEndCard;
  const reignsSpeakerKey = activeCrisis ? activeCrisis.speakerKey : chapterEndCard.advisorKey;
  const reignsAdvisorName = activeCrisis ? activeCrisis.characterName : chapterEndCard.advisorName;
  const reignsAdvisorRole = activeCrisis ? activeCrisis.roleLabel : chapterEndCard.advisorRole;

  useEffect(() => {
    setImgFailed(false);
    setDragOffsetX(0);
    setIsDragging(false);
    setHoveredSide(null);
  }, [activeReignsCard.id, isReignsStage]);

  // Inspection budget: base 2 + up to 2 bonus from carryover Intel (every 2 Intel = +1 free ledger audit)
  const intelBonusInspections = Math.min(2, Math.floor(carryoverStores.intel / 2));
  const totalInspectionsAllowed =
    activeQuest.baseInspections + intelBonusInspections + extraAuditsBought;
  const inspectionsRemaining = Math.max(
    0,
    totalInspectionsAllowed - inspectedTabIds.length
  );

  const handleInspectTab = (tabId: string, idx: number) => {
    setActiveLedgerIdx(idx);
    if (isQuestDone || isReignsStage) return;
    if (!inspectedTabIds.includes(tabId) && inspectionsRemaining > 0) {
      setInspectedTabIds((prev) => [...prev, tabId]);
    }
  };

  const currentLedger =
    questVariant.ledgers[activeLedgerIdx] ?? questVariant.ledgers[0];
  const currentLedgerUnlocked =
    isQuestDone || inspectedTabIds.includes(currentLedger.id);

  // Top Bar Next Step & Done Criterion
  const topQuestLabel = activeCrisis
    ? `Crisis · ${activeCrisis.title}`
    : isReignsStage
    ? `Chapter ${currentChapter} Closing Decree · ${chapterEndCard.title}`
    : `${activeQuest.kind === 'MAIN' ? 'Main Quest' : 'Side Quest'} · ${activeQuest.title}`;

  const topNextStep = activeCrisis
    ? 'Swipe left/right or choose a crisis measure to stabilize the Basin'
    : isReignsStage
    ? chapterEndDone
      ? currentChapter < 5
        ? `Proceed to Chapter ${currentChapter + 1}`
        : 'Convene Season 12 Council'
      : 'Review meter hint dots and commit your chapter-end decision'
    : isQuestDone
    ? mainQuestDone
      ? 'Select another side quest or proceed to Chapter-End Decree'
      : 'Pick your next quest or solve the Main Quest'
    : inspectedTabIds.length === 0
    ? '1. Inspect at least one Evidence Ledger in the left drawer'
    : !selectedMode
    ? '2. Classify the situation (Protect, Target, or Shock)'
    : !selectedFixId
    ? '3. Select the operational fix matching the ledger evidence'
    : '4. Click Commit Fix to close the ledger';

  const topDoneWhen = activeCrisis
    ? 'Done when: The extreme meter is brought back inside 1–99.'
    : isReignsStage
    ? 'Done when: You choose a side and carry stores into the next chapter.'
    : activeQuest.doneWhen;

  // Reigns Swipe / Commit Logic
  const swipeSide: 'LEFT' | 'RIGHT' | null =
    dragOffsetX <= -28 ? 'LEFT' : dragOffsetX >= 28 ? 'RIGHT' : hoveredSide;

  const previewReignsChoice: DilemmaChoiceSpec | null =
    !isReignsStage || reignsOutcome || (!activeCrisis && chapterEndDone)
      ? null
      : swipeSide === 'LEFT'
      ? activeReignsCard.leftChoice
      : swipeSide === 'RIGHT'
      ? activeReignsCard.rightChoice
      : null;

  const commitReignsSide = useCallback(
    (side: 'LEFT' | 'RIGHT') => {
      if (!isReignsStage || reignsOutcome) return;
      if (!activeCrisis && chapterEndDone) return;
      const choice =
        side === 'LEFT'
          ? activeReignsCard.leftChoice
          : activeReignsCard.rightChoice;
      setHoveredSide(null);
      setDragOffsetX(0);
      setIsDragging(false);
      onResolveChapterReigns(choice, {
        id: activeReignsCard.id,
        title: activeReignsCard.title,
        characterName: reignsAdvisorName,
        isCrisis: Boolean(activeCrisis),
        chapter: currentChapter,
      });
      setReignsOutcome({
        title: activeReignsCard.title,
        characterName: reignsAdvisorName,
        choice,
        isCrisis: Boolean(activeCrisis),
      });
    },
    [
      isReignsStage,
      reignsOutcome,
      activeCrisis,
      chapterEndDone,
      activeReignsCard,
      reignsAdvisorName,
      onResolveChapterReigns,
      currentChapter,
    ]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isReignsStage || reignsOutcome) return;
      if (!activeCrisis && chapterEndDone) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        commitReignsSide('LEFT');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        commitReignsSide('RIGHT');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isReignsStage, reignsOutcome, activeCrisis, chapterEndDone, commitReignsSide]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isReignsStage || reignsOutcome || (!activeCrisis && chapterEndDone)) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = e.clientX;
    activePointerIdRef.current = e.pointerId;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic environments
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartRef.current === null) return;
    const dx = Math.max(-160, Math.min(160, e.clientX - dragStartRef.current));
    setDragOffsetX(dx);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = dragOffsetX;
    dragStartRef.current = null;
    setIsDragging(false);
    try {
      if (activePointerIdRef.current !== null) {
        e.currentTarget.releasePointerCapture(activePointerIdRef.current);
      }
    } catch {
      // Ignore release errors
    }
    activePointerIdRef.current = null;
    if (dx <= -90) {
      commitReignsSide('LEFT');
    } else if (dx >= 90) {
      commitReignsSide('RIGHT');
    } else {
      setDragOffsetX(0);
    }
  };

  const handleCommitFix = () => {
    if (isQuestDone || !selectedFixId || !selectedMode) return;
    const fix = activeQuest.fixes.find((f) => f.id === selectedFixId);
    if (!fix) return;
    const matchedCause = fix.cause === questVariant.cause;
    const matchedMode = selectedMode === activeQuest.mode;
    const checkedLedgersFirst = inspectedTabIds.length >= 2;

    onCommitDiagnosis({
      quest: activeQuest,
      trueCause: questVariant.cause,
      chosenFix: fix,
      chosenMode: selectedMode,
      inspectedCount: inspectedTabIds.length,
      correctOutcomeText: questVariant.correctOutcome,
      wrongOutcomeText: questVariant.wrongOutcome,
    });

    const rewardBits: string[] = [];
    if (matchedCause) {
      if (activeQuest.rewards.sunpetalsDelta)
        rewardBits.push(`+${activeQuest.rewards.sunpetalsDelta} Sunpetals`);
      if (activeQuest.rewards.shardsDelta)
        rewardBits.push(`+${activeQuest.rewards.shardsDelta} Shards`);
      if (activeQuest.rewards.reserveDelta)
        rewardBits.push(`+${activeQuest.rewards.reserveDelta} Reserve`);
      if (activeQuest.rewards.unlockContact)
        rewardBits.push(`Contact: ${activeQuest.rewards.unlockContact}`);
      if (activeQuest.rewards.intelDelta)
        rewardBits.push(`+${activeQuest.rewards.intelDelta} Intel`);
      if (activeQuest.rewards.standingDelta)
        rewardBits.push(`+${activeQuest.rewards.standingDelta} Standing`);
    } else {
      rewardBits.push('-2 Sunpetals emergency waste');
      rewardBits.push('Unresolved defect carries forward');
    }

    setLastDiagnosisResult({
      questTitle: activeQuest.title,
      matchedCause,
      matchedMode,
      checkedLedgersFirst,
      narrativeText: matchedCause
        ? questVariant.correctOutcome
        : questVariant.wrongOutcome,
      rewardSummary: rewardBits.join(' · '),
    });
  };

  const activeAdvisorPortrait = resolveDilemmaSpeakerPortrait(
    isReignsStage ? reignsSpeakerKey : activeQuest.advisorKey
  );
  const activeAdvisorName = isReignsStage
    ? reignsAdvisorName
    : activeQuest.advisorName;
  const activeAdvisorClan = isReignsStage
    ? activeReignsCard.clanId
    : activeQuest.clanId;
  const isContactBefriended = carryoverStores.contacts.some((c) =>
    c.toLowerCase().includes(activeQuest.advisorName.toLowerCase())
  );

  return (
    <section className="space-y-4">
      {/* TOP BAR: Current Quest, Next Step, Done Criterion, Carryover Stores */}
      <div className="bg-white border border-slate-300 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#1b4332] font-semibold">
              <span>{chapterMeta.title}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500">Season {Math.min(12, season)} / 12</span>
              {carryoverStores.contacts.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#3b7197]">
                    Contacts: {carryoverStores.contacts.length}
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {topQuestLabel}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700 pt-0.5">
              <span>
                <strong className="text-slate-900">Next Step:</strong> {topNextStep}
              </span>
              <span className="text-slate-400 hidden sm:inline" aria-hidden="true">
                |
              </span>
              <span className="text-slate-600">{topDoneWhen}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReturnMap}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:bg-slate-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Basin Map</span>
            </button>
            <button
              type="button"
              onClick={onOpenCouncil}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Convene Council</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4 Carryover Stores Strip */}
        <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
          <div className="flex flex-wrap items-center gap-4 text-slate-700">
            <span>
              Carryover Reserve: <strong className="text-slate-900">{carryoverStores.reserve}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Influence (Contacts):{' '}
              <strong className="text-slate-900">{carryoverStores.contacts.length}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Intel (Clues): <strong className="text-slate-900">{carryoverStores.intel}</strong>{' '}
              <span className="text-slate-500">
                (+{intelBonusInspections} ledger audit{intelBonusInspections === 1 ? '' : 's'})
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Standing: <strong className="text-slate-900">{carryoverStores.standing}</strong>
            </span>
          </div>
          <span className="text-slate-500">
            Keep Vault: {sunpetals} Sunpetals · {shards} Shards
          </span>
        </div>
      </div>

      {/* ONE-SCREEN THREE-PANEL LAYOUT: [1: Evidence Ledgers Drawer] [2: Diagnosis / Reigns Workspace] [3: Choices & Consequences Log] */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* PANEL 1: SIDE DRAWER FOR EVIDENCE (THE LEDGERS) — 4 cols */}
        <aside className="lg:col-span-4 bg-white border border-slate-300 rounded-xl p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
              <FileSpreadsheet className="w-4 h-4 text-[#1b4332]" />
              <span>Evidence Ledgers</span>
            </div>
            {!isReignsStage && !isQuestDone && (
              <span className="text-xs font-mono tabular-nums font-semibold text-[#1b4332]">
                {inspectionsRemaining} Inspection{inspectionsRemaining === 1 ? '' : 's'} Left
              </span>
            )}
          </div>

          {/* Ledger Selector Tabs */}
          <div className="grid grid-cols-2 gap-1.5">
            {questVariant.ledgers.map((tab, idx) => {
              const unlocked = isQuestDone || inspectedTabIds.includes(tab.id);
              const active = idx === activeLedgerIdx;
              const hasAnomaly = unlocked && tab.rows.some((r) => r.flag === 'ANOMALY');

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleInspectTab(tab.id, idx)}
                  className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1b4332] bg-[#f0fdf4] ring-1 ring-[#1b4332]'
                      : 'border-slate-200 bg-[#faf6f0] hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-semibold text-slate-900">
                    <span className="truncate">{tab.title}</span>
                    {unlocked ? (
                      <Eye
                        className={`w-3.5 h-3.5 shrink-0 ${
                          hasAnomaly ? 'text-[#b91c1c]' : 'text-[#1b4332]'
                        }`}
                      />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                    {unlocked
                      ? hasAnomaly
                        ? 'Discrepancy noted'
                        : 'Balanced'
                      : inspectionsRemaining > 0
                      ? 'Click to inspect (1 Pt)'
                      : 'Locked'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Ledger Table */}
          {currentLedgerUnlocked ? (
            <div className="rounded-lg border border-slate-200 bg-[#faf6f0] overflow-hidden">
              <div className="px-3 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800">
                {currentLedger.title}
              </div>
              <div className="divide-y divide-slate-200 text-xs">
                <div className="px-3 py-1.5 grid grid-cols-12 gap-2 font-mono text-[11px] text-slate-500 bg-white">
                  <span className="col-span-5">{currentLedger.columns[0]}</span>
                  <span className="col-span-3">{currentLedger.columns[1]}</span>
                  <span className="col-span-4 text-right">{currentLedger.columns[2]}</span>
                </div>
                {currentLedger.rows.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className={`px-3 py-2 grid grid-cols-12 gap-2 items-center ${
                      row.flag === 'ANOMALY' ? 'bg-[#fef2f2]' : 'bg-white/70'
                    }`}
                  >
                    <span className="col-span-5 font-medium text-slate-900">
                      {row.label}
                    </span>
                    <span className="col-span-3 font-mono tabular-nums text-slate-800">
                      {row.metricA}
                    </span>
                    <span
                      className={`col-span-4 text-right font-mono tabular-nums ${
                        row.flag === 'ANOMALY'
                          ? 'text-[#b91c1c] font-semibold'
                          : 'text-slate-600'
                      }`}
                    >
                      {row.metricB}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-3 py-2 border-t border-slate-200 text-[11px] text-slate-600 leading-snug bg-white">
                {currentLedger.summaryNote}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-lg border border-dashed border-slate-300 bg-[#faf6f0] text-center space-y-2">
              <Lock className="w-5 h-5 text-slate-400 mx-auto" />
              <div className="text-xs font-semibold text-slate-800">
                {currentLedger.title} Sealed
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {inspectionsRemaining > 0
                  ? 'Select this ledger tab above to spend 1 Inspection Point and audit its figures.'
                  : 'Inspection Points spent for this case. Commit to a fix or spend 1 Recon Shard for an extra audit.'}
              </p>
              {inspectionsRemaining === 0 && !isQuestDone && !isReignsStage && (
                <button
                  type="button"
                  disabled={shards < 1}
                  onClick={() => {
                    if (shards < 1) return;
                    onSpendShardAudit();
                    setExtraAuditsBought((n) => n + 1);
                    setInspectedTabIds((prev) =>
                      prev.includes(currentLedger.id) ? prev : [...prev, currentLedger.id]
                    );
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#3b7197] hover:bg-[#2c5877] disabled:opacity-45 rounded-lg cursor-pointer"
                >
                  Emergency Audit (1 Shard)
                </button>
              )}
            </div>
          )}

          {wrongFixPenalties.length > 0 && (
            <div className="p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] space-y-1 text-xs">
              <div className="font-semibold text-[#b91c1c]">
                Unresolved Carryover Defects ({wrongFixPenalties.length})
              </div>
              {wrongFixPenalties.map((p) => (
                <p key={p.id} className="text-[11px] text-slate-700 leading-snug">
                  • Ch.{p.fromChapter} {p.questTitle}: {p.penaltySummary}
                </p>
              ))}
            </div>
          )}
        </aside>

        {/* PANEL 2: CENTER MAIN WORKSPACE (ACTIVE QUEST DIAGNOSIS OR CHAPTER-END REIGNS CARD) — 5 cols */}
        <div className="lg:col-span-5 bg-white border border-slate-300 rounded-xl p-4 sm:p-5 space-y-4">
          {/* Quest Switcher for Current Chapter (1 Main + Optional Side Quests + Chapter End) */}
          {!activeCrisis && (
            <div className="space-y-2.5 pb-3 border-b border-slate-200">
              <div className="text-xs text-slate-600 leading-snug">
                {chapterMeta.openingBrief}
              </div>

              {/* Cumulative Mental Model Chapter Curriculum Strip */}
              <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200 space-y-1.5 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#1b4332]">
                    Focus: {chapterMeta.primaryModelLabel}
                  </span>
                  <span className="font-mono text-slate-500">
                    Unlocks: {chapterMeta.constructUnlockLabel}
                  </span>
                </div>
                <p className="text-slate-600 leading-snug">
                  {chapterMeta.primaryModelQuestion}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/80 text-[10px] font-mono">
                  <span className="text-slate-600">
                    {chapterMeta.reinforcedModelIds.length === 0
                      ? 'Foundation chapter · establishes baseline habits'
                      : `Reinforces: ${chapterMeta.reinforcedModelIds
                          .map((mid) => `${MODEL_META[mid].name.split(' (')[0]} (${MODEL_TIER_LABEL[modelMastery[mid] ?? 'UNSEEN']})`)
                          .join(' · ')}`}
                  </span>
                  <span className="text-[#3b7197] font-semibold">
                    Trial: {chapterMeta.signatureBattleLabel}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {chapterQuests.map((q) => {
                  const done = completedQuestIds.includes(q.id);
                  const active = workspaceMode === 'QUEST' && activeQuest.id === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setWorkspaceMode('QUEST');
                        setSelectedQuestId(q.id);
                        setLastDiagnosisResult(null);
                      }}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#1b4332] text-white border-[#1b4332]'
                          : done
                          ? 'bg-[#f0fdf4] text-[#1b4332] border-[#bbf7d0]'
                          : 'bg-[#faf6f0] text-slate-800 border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {done ? '✓ ' : ''}
                      {q.kind === 'MAIN' ? 'Main: ' : 'Side: '}
                      {q.title.length > 24 ? `${q.title.slice(0, 22)}…` : q.title}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={!mainQuestDone}
                  onClick={() => {
                    setWorkspaceMode('CHAPTER_END');
                    setReignsOutcome(null);
                  }}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                    workspaceMode === 'CHAPTER_END'
                      ? 'bg-[#ea580c] text-white border-[#ea580c]'
                      : chapterEndDone
                      ? 'bg-[#fff7ed] text-[#9a3412] border-[#fdba74]'
                      : 'bg-[#faf6f0] text-slate-800 border-slate-300 hover:border-[#ea580c]'
                  }`}
                >
                  {chapterEndDone ? '✓ ' : ''}
                  Chapter {currentChapter} Decision
                </button>
              </div>
            </div>
          )}

          {/* BRANCH A: CHAPTER-END REIGNS CARD (OR PILLAR CRISIS) */}
          {isReignsStage ? (
            <div className="space-y-4">
              {/* 4 Meters WITH REIGNS HINT DOTS ONLY (Hides Direction & Size!) */}
              <div className="grid grid-cols-4 gap-2">
                {PILLAR_ORDER.map((pid) => {
                  const meta = PILLAR_META[pid];
                  const val = pillars[pid] ?? 50;
                  const status = getPillarStatusWord(val);
                  const willMove = Boolean(
                    previewReignsChoice &&
                      (previewReignsChoice.effects.pillars[pid] ?? 0) !== 0
                  );

                  return (
                    <div
                      key={pid}
                      className={`p-2 rounded-lg border text-center transition-colors ${
                        val <= 15 || val >= 85
                          ? 'bg-[#fef2f2] border-[#fca5a5]'
                          : 'bg-[#faf6f0] border-slate-200'
                      }`}
                    >
                      <div className="h-3 flex items-center justify-center">
                        {willMove && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#ea580c] inline-block"
                            title={`${meta.label} will change (size hidden)`}
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-900">
                        <PillarIcon id={pid} className="w-3.5 h-3.5 shrink-0" />
                        <span>{meta.label}</span>
                      </div>
                      <div className="text-sm font-mono font-bold tabular-nums text-slate-900 mt-0.5">
                        {val}
                      </div>
                      <div className={`text-[10px] font-medium ${status.toneClass}`}>
                        {status.word}
                      </div>
                    </div>
                  );
                })}
              </div>

              {reignsOutcome ? (
                <div className="p-5 rounded-xl bg-[#faf6f0] border border-slate-300 space-y-3">
                  <div className="text-xs font-mono font-semibold text-[#1b4332]">
                    {reignsOutcome.isCrisis ? 'Crisis Stabilized' : 'Chapter Decree Enacted'}
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {reignsOutcome.choice.label}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {reignsOutcome.choice.outcomeText}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
                    {reignsOutcome.isCrisis ? (
                      <button
                        type="button"
                        onClick={() => setReignsOutcome(null)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] rounded-lg cursor-pointer"
                      >
                        Resume Chapter {currentChapter}
                      </button>
                    ) : currentChapter < 5 ? (
                      <button
                        type="button"
                        onClick={onAdvanceChapter}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg cursor-pointer"
                      >
                        <span>Open Chapter {currentChapter + 1}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenCouncil}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#ea580c] rounded-lg cursor-pointer"
                      >
                        <span>March to Season Council</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ) : !activeCrisis && chapterEndDone ? (
                <div className="p-5 rounded-xl bg-[#faf6f0] border border-slate-300 text-center space-y-3">
                  <CheckCircle2 className="w-6 h-6 text-[#1b4332] mx-auto" />
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Chapter {currentChapter} Complete
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your Reserve ({carryoverStores.reserve}), Contacts ({carryoverStores.contacts.length}), Intel ({carryoverStores.intel}), and Standing ({carryoverStores.standing}) carry forward.
                  </p>
                  {currentChapter < 5 && (
                    <button
                      type="button"
                      onClick={onAdvanceChapter}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg cursor-pointer"
                    >
                      <span>Begin Chapter {currentChapter + 1}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                /* Swipeable Binary Reigns Card */
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                    <span>
                      {activeCrisis ? 'Urgent Crisis Card' : 'Chapter-End Decision Card'}
                    </span>
                    <span>Drag card or press ← / →</span>
                  </div>

                  <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    style={{
                      transform: `translate3d(${dragOffsetX}px, ${Math.abs(dragOffsetX) * 0.05}px, 0) rotate(${dragOffsetX * 0.045}deg)`,
                      transition: isDragging
                        ? 'none'
                        : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                      touchAction: 'pan-y',
                    }}
                    className={`bg-[#faf6f0] rounded-xl border-2 p-5 shadow-sm select-none cursor-grab active:cursor-grabbing ${
                      activeCrisis
                        ? 'border-[#b91c1c]'
                        : dragOffsetX <= -65
                        ? 'border-[#3b7197]'
                        : dragOffsetX >= 65
                        ? 'border-[#ea580c]'
                        : 'border-slate-300'
                    }`}
                  >
                    {Math.abs(dragOffsetX) >= 35 && (
                      <div
                        className={`mb-3 px-3 py-1 rounded text-xs font-semibold text-white ${
                          dragOffsetX < 0 ? 'bg-[#3b7197]' : 'bg-[#ea580c]'
                        }`}
                      >
                        {dragOffsetX < 0
                          ? `◀ ${activeReignsCard.leftChoice.label}`
                          : `${activeReignsCard.rightChoice.label} ▶`}
                      </div>
                    )}

                    {'delayedOriginLabel' in activeReignsCard &&
                      activeReignsCard.delayedOriginLabel && (
                        <div className="mb-2.5 text-[11px] font-mono font-semibold text-[#b45309]">
                          {activeReignsCard.delayedOriginLabel}
                        </div>
                      )}

                    <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                      <div className="w-12 h-12 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                        {activeAdvisorPortrait && !imgFailed ? (
                          <img
                            src={activeAdvisorPortrait}
                            alt={activeAdvisorName}
                            referrerPolicy="no-referrer"
                            onError={() => setImgFailed(true)}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <ClanEmblem clanId={activeAdvisorClan} className="w-7 h-7" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-mono text-slate-500">
                          {CLAN_PROFILES[activeAdvisorClan].name}
                        </div>
                        <div className="font-display text-lg font-bold text-slate-900 truncate">
                          {activeAdvisorName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {reignsAdvisorRole}
                        </div>
                      </div>
                    </div>

                    {activeCrisis && (
                      <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#b91c1c]">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{activeCrisis.title}</span>
                      </div>
                    )}

                    <p className="mt-3 text-sm text-slate-800 leading-relaxed">
                      {activeReignsCard.prompt}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      [
                        { side: 'LEFT' as const, c: activeReignsCard.leftChoice },
                        { side: 'RIGHT' as const, c: activeReignsCard.rightChoice },
                      ] as const
                    ).map(({ side, c }) => (
                      <button
                        key={c.id}
                        type="button"
                        onMouseEnter={() => setHoveredSide(side)}
                        onMouseLeave={() => setHoveredSide(null)}
                        onFocus={() => setHoveredSide(side)}
                        onBlur={() => setHoveredSide(null)}
                        onClick={() => commitReignsSide(side)}
                        className="text-left p-3.5 rounded-xl border border-slate-300 bg-white hover:border-[#ea580c] hover:bg-[#fff7ed]/40 transition-colors cursor-pointer space-y-1"
                      >
                        <div className="text-[11px] font-mono text-slate-500">
                          {side === 'LEFT' ? '◀ Left Choice' : 'Right Choice ▶'}
                        </div>
                        <div className="text-sm font-semibold text-slate-900">{c.label}</div>
                        <div className="text-xs text-slate-600">{c.shortPrompt}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* BRANCH B: HIDDEN-CAUSE DIAGNOSIS & PROTECT/TARGET/SHOCK CLASSIFICATION */
            <div className="space-y-4">
              {/* Advisor Plain-Word Brief & Symptom */}
              <div className="p-4 rounded-xl bg-[#faf6f0] border border-slate-200 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
                    {activeAdvisorPortrait && !imgFailed ? (
                      <img
                        src={activeAdvisorPortrait}
                        alt={activeQuest.advisorName}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <ClanEmblem clanId={activeQuest.clanId} className="w-7 h-7" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-semibold text-slate-900">
                        {activeQuest.advisorName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeQuest.advisorRole}</span>
                      {isContactBefriended && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#1b4332] font-semibold">Known Contact</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed mt-1.5">
                      {activeQuest.plainBrief}
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-200 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong className="text-[#b91c1c]">Observed Symptom:</strong>{' '}
                      <span className="text-slate-900 font-medium">{activeQuest.symptom}</span>
                    </span>
                    <span className="font-mono text-slate-500">
                      Pays: {activeQuest.storesPaid.map((s) => STORE_NAMES[s]).join(', ')}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-600">
                    Tests: <span className="text-[#1b4332] font-semibold">{MODEL_META[activeQuest.testedModel].name}</span>
                    {activeQuest.reinforcedModels && activeQuest.reinforcedModels.length > 0 && (
                      <>
                        {' · '}Reinforces:{' '}
                        <span className="text-[#3b7197]">
                          {activeQuest.reinforcedModels
                            .map((m) => MODEL_META[m].name.split(' (')[0])
                            .join(', ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {lastDiagnosisResult && lastDiagnosisResult.questTitle === activeQuest.title ? (
                /* Diagnosis Result Beat */
                <div
                  className={`p-4 rounded-xl border space-y-3 ${
                    lastDiagnosisResult.matchedCause
                      ? 'bg-[#f0fdf4] border-[#bbf7d0]'
                      : 'bg-[#fef2f2] border-[#fecaca]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono font-semibold">
                    <span
                      className={
                        lastDiagnosisResult.matchedCause ? 'text-[#1b4332]' : 'text-[#b91c1c]'
                      }
                    >
                      {lastDiagnosisResult.matchedCause
                        ? 'Root Cause Resolved'
                        : 'Misdiagnosed — Leak / Defect Continues'}
                    </span>
                    <span className="text-slate-600">
                      {lastDiagnosisResult.checkedLedgersFirst
                        ? 'Ledgers audited first'
                        : 'Acted with partial evidence'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {lastDiagnosisResult.narrativeText}
                  </p>
                  <div className="text-xs font-mono text-slate-700">
                    {lastDiagnosisResult.rewardSummary}
                  </div>
                  {mainQuestDone && !chapterEndDone && (
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setWorkspaceMode('CHAPTER_END');
                          setLastDiagnosisResult(null);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg cursor-pointer"
                      >
                        <span>Proceed to Chapter {currentChapter} Decision</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ) : isQuestDone ? (
                <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] flex items-center justify-between gap-3">
                  <div className="text-xs text-[#1b4332] font-medium">
                    This quest ledger is closed for Chapter {currentChapter}.
                  </div>
                  {mainQuestDone && !chapterEndDone && (
                    <button
                      type="button"
                      onClick={() => setWorkspaceMode('CHAPTER_END')}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#ea580c] rounded-lg cursor-pointer shrink-0"
                    >
                      Chapter {currentChapter} Decision
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Step 2: Protect vs Target vs Shock Classification */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">
                        Step 2 · Classify the Situation
                      </span>
                      <span className="font-mono text-slate-500">
                        {activeQuest.modeHintGiven
                          ? 'Mode identified in early chapter'
                          : 'Classify before committing'}
                      </span>
                    </div>

                    {activeQuest.modeHintGiven ? (
                      <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-200 text-xs">
                        <span className="font-semibold text-[#1b4332]">
                          {PROBLEM_MODE_META[activeQuest.mode].label}:
                        </span>{' '}
                        <span className="text-slate-700">
                          {PROBLEM_MODE_META[activeQuest.mode].shortDesc}
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(['PROTECT', 'TARGET', 'SHOCK'] as ProblemMode[]).map((m) => {
                          const active = selectedMode === m;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setSelectedMode(m)}
                              className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#1b4332] bg-[#f0fdf4] ring-1 ring-[#1b4332]'
                                  : 'border-slate-200 bg-[#faf6f0] hover:border-slate-400'
                              }`}
                            >
                              <div className="font-semibold text-slate-900">
                                {PROBLEM_MODE_META[m].label}
                              </div>
                              <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                                {PROBLEM_MODE_META[m].shortDesc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Step 3: Commit to a Matching Fix */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">
                        Step 3 · Choose Fix Matching the Ledgers
                      </span>
                      {inspectedTabIds.length === 0 && (
                        <span className="text-[#b45309] font-medium">
                          Check ledgers first for evidence
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {activeQuest.fixes.map((fix) => {
                        const chosen = selectedFixId === fix.id;
                        return (
                          <button
                            key={fix.id}
                            type="button"
                            onClick={() => setSelectedFixId(fix.id)}
                            className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                              chosen
                                ? 'border-[#ea580c] bg-[#fff7ed] ring-1 ring-[#ea580c]'
                                : 'border-slate-200 bg-[#faf6f0] hover:border-slate-400'
                            }`}
                          >
                            <div className="text-xs font-semibold text-slate-900">
                              {fix.label}
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              {fix.description}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-mono tabular-nums text-slate-500">
                        Ledgers inspected: {inspectedTabIds.length}/{questVariant.ledgers.length}
                      </span>
                      <button
                        type="button"
                        disabled={!selectedFixId || !selectedMode}
                        onClick={handleCommitFix}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Commit Fix
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* PANEL 3: LOG OF CHOICES & CONSEQUENCES (+ CONTACTS & HABITS) — 3 cols */}
        <aside className="lg:col-span-3 bg-white border border-slate-300 rounded-xl p-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <h3 className="text-sm font-display font-bold text-slate-900">
                Choices &amp; Consequences
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {questLog.length} Entries
              </span>
            </div>

            {questLog.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Every audit, wrong fix, and chapter-end decree is logged here with its carryover fallout.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {[...questLog].reverse().map((entry) => (
                  <div
                    key={entry.id}
                    className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                      entry.tone === 'warning'
                        ? 'bg-[#fef2f2] border-[#fecaca]'
                        : entry.tone === 'success'
                        ? 'bg-[#f0fdf4] border-[#bbf7d0]'
                        : 'bg-[#faf6f0] border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-slate-500">
                      <span>Ch.{entry.chapter}</span>
                      <span className="truncate">{entry.advisorName}</span>
                    </div>
                    <div className="font-semibold text-slate-900 leading-snug">
                      {entry.actionSummary}
                    </div>
                    <p className="text-[11px] text-slate-700 leading-snug">
                      {entry.consequenceText}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Named Contacts (Influence Store) */}
          <div className="pt-3 border-t border-slate-200 space-y-1.5">
            <div className="text-xs font-semibold text-slate-900">
              Named Contacts ({carryoverStores.contacts.length})
            </div>
            {carryoverStores.contacts.length === 0 ? (
              <p className="text-[11px] text-slate-500">
                Solve advisor side quests to earn contacts who answer your calls.
              </p>
            ) : (
              <ul className="space-y-1 text-xs text-[#1b4332] font-medium">
                {carryoverStores.contacts.map((contact) => (
                  <li key={contact}>• {contact}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Model Habits (Seen / Used / Used Under Pressure — No Score Screen) */}
          <div className="pt-3 border-t border-slate-200 space-y-1.5">
            <div className="text-xs font-semibold text-slate-900">
              Field Habits Observed
            </div>
            <div className="space-y-1.5">
              {(Object.keys(MODEL_META) as TrackedModelId[]).map((mid) => {
                const tier = modelMastery[mid] ?? 'UNSEEN';
                return (
                  <div
                    key={mid}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="text-slate-700 truncate">
                      {MODEL_META[mid].name}
                    </span>
                    <span
                      className={`font-mono shrink-0 ${
                        tier === 'USED_UNDER_PRESSURE'
                          ? 'text-[#1b4332] font-semibold'
                          : tier === 'USED'
                          ? 'text-[#3b7197] font-semibold'
                          : tier === 'SEEN'
                          ? 'text-slate-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {MODEL_TIER_LABEL[tier]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
