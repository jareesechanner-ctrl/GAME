import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Compass, Lock, Play } from 'lucide-react';
import { StoryDialogueLine, StorySpeaker, TrainingDrillSpec } from '../types/game';
import { CAMPAIGN_STORY_CHAPTERS, TRAINING_DRILLS } from '../data/trainingDrills';
import {
  HOLLOW_ENVOY_PORTRAIT,
  UNIT_PORTRAITS,
  getBattlemapForMission,
} from '../data/portraits';

interface BaseCampViewProps {
  season: number;
  hasSavedCampaign: boolean;
  finalChoice: 'RESEED' | 'HARVEST' | null;
  completedDrillIds: string[];
  drillBestGrades: Record<string, 'OPTIMAL' | 'CLEARED'>;
  claimedDrillBonusIds: string[];
  initialTab?: 'DRILLS' | 'CHRONICLE';
  onLaunchDrill: (drill: TrainingDrillSpec) => void;
  onEnterCampaign: () => void;
  onBack: () => void;
}

const SpeakerPortrait: React.FC<{ speaker: StorySpeaker; name: string }> = ({
  speaker,
  name,
}) => {
  const [imgErr, setImgErr] = useState(false);

  if (speaker === 'VAEL' || imgErr) {
    return (
      <div
        className="w-11 h-11 rounded-full bg-[#1b4332] border-2 border-[#d97706] flex items-center justify-center shrink-0 shadow-xs"
        title={name}
      >
        <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" aria-hidden="true">
          <path
            d="M16 4 L25 10 V19 C25 23.5 21 26.5 16 28 C11 26.5 7 23.5 7 19 V10 L16 4 Z"
            fill="#faf6f0"
            stroke="#d97706"
            strokeWidth="1.8"
          />
          <circle cx="16" cy="15" r="4" fill="#ea580c" />
          <path d="M12 21 H20" stroke="#1b4332" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  const src =
    speaker === 'KAEL'
      ? UNIT_PORTRAITS.AILURUS
      : speaker === 'SORA'
      ? UNIT_PORTRAITS.LYNX
      : speaker === 'TARIN'
      ? UNIT_PORTRAITS.KESTREL
      : HOLLOW_ENVOY_PORTRAIT;

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgErr(true)}
      className="w-11 h-11 rounded-full object-cover object-top border-2 border-slate-300 bg-white shrink-0 shadow-xs"
    />
  );
};

const DialogueBlock: React.FC<{ lines: StoryDialogueLine[] }> = ({ lines }) => (
  <div className="space-y-3">
    {lines.map((line, idx) => (
      <div
        key={idx}
        className="flex items-start gap-3 p-3.5 rounded-xl bg-[#faf6f0] border border-slate-200"
      >
        <SpeakerPortrait speaker={line.speaker} name={line.speakerName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-2 text-xs">
            <span className="font-semibold text-slate-900">{line.speakerName}</span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-500">{line.roleLabel}</span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed mt-1">{line.text}</p>
        </div>
      </div>
    ))}
  </div>
);

export const BaseCampView: React.FC<BaseCampViewProps> = ({
  season,
  hasSavedCampaign,
  finalChoice,
  completedDrillIds,
  drillBestGrades,
  claimedDrillBonusIds,
  initialTab = 'DRILLS',
  onLaunchDrill,
  onEnterCampaign,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'DRILLS' | 'CHRONICLE'>(initialTab);
  const firstUntrained =
    TRAINING_DRILLS.find((d) => !completedDrillIds.includes(d.id)) ?? TRAINING_DRILLS[0];
  const [selectedDrillId, setSelectedDrillId] = useState<string>(firstUntrained.id);
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    CAMPAIGN_STORY_CHAPTERS[0].id
  );

  const selectedDrill =
    TRAINING_DRILLS.find((d) => d.id === selectedDrillId) ?? TRAINING_DRILLS[0];
  const isDrillCleared = completedDrillIds.includes(selectedDrill.id);
  const drillGrade = drillBestGrades[selectedDrill.id];
  const bonusClaimed = claimedDrillBonusIds.includes(selectedDrill.id);
  const drillBattlemap = getBattlemapForMission(
    selectedDrill.mission.terrainTemplateId,
    selectedDrill.mission.operationType,
    selectedDrill.mission.id
  );

  const selectedChapter =
    CAMPAIGN_STORY_CHAPTERS.find((c) => c.id === selectedChapterId) ??
    CAMPAIGN_STORY_CHAPTERS[0];

  const isChapterUnlocked = (unlockSeason: number, requiresEpilogue?: boolean) => {
    if (unlockSeason === 0) return true;
    if (requiresEpilogue) return Boolean(finalChoice) || season > 12;
    if (!hasSavedCampaign && unlockSeason === 1) return true;
    return season >= unlockSeason;
  };

  const chapters = [1, 2, 3] as const;

  return (
    <div className="min-h-screen bg-[#f5efe6] text-slate-900 flex flex-col">
      {/* Header */}
      <header className="w-full border-b border-slate-300 bg-[#faf6f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#ea580c] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div
            className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg"
            role="tablist"
            aria-label="Base Camp sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'DRILLS'}
              onClick={() => setActiveTab('DRILLS')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'DRILLS'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Training Drills ({completedDrillIds.length}/8)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'CHRONICLE'}
              onClick={() => setActiveTab('CHRONICLE')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'CHRONICLE'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Story Chronicle
            </button>
          </div>

          <button
            type="button"
            onClick={onEnterCampaign}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{hasSavedCampaign ? `Campaign (Season ${season})` : 'Enter Campaign'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top Camp Intro Banner */}
        <section className="bg-white border border-slate-300 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-[#1b4332] font-semibold">
              Sunpetal Base Camp · Warden&apos;s Proving Grounds
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
              {activeTab === 'DRILLS'
                ? 'Strategic Model Drills (8 Scenarios)'
                : 'The Basin Story Chronicle'}
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              {activeTab === 'DRILLS'
                ? 'Master each strategic thinking model on focused sand-table scenarios with Kael, Sora, Tarin, and Elder Vael. Each first-time clear awards +1 Recon Shard for your Campaign.'
                : 'Follow Kael, Sora, Tarin, and Elder Vael from the Base Camp prologue through all three Acts of the Great Bloom war.'}
            </p>
          </div>

          <div className="flex items-center gap-6 text-right shrink-0">
            <div>
              <div className="text-xl font-mono font-bold tabular-nums text-[#ea580c]">
                {completedDrillIds.length}/8
              </div>
              <div className="text-xs text-slate-500">Models Trained</div>
            </div>
            <div>
              <div className="text-xl font-mono font-bold tabular-nums text-[#1b4332]">
                +{claimedDrillBonusIds.length}
              </div>
              <div className="text-xs text-slate-500">Camp Shards Earned</div>
            </div>
          </div>
        </section>

        {activeTab === 'DRILLS' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Chapters I–III Drill Selector */}
            <aside className="lg:col-span-5 space-y-4">
              {chapters.map((chapNum) => {
                const chapterDrills = TRAINING_DRILLS.filter((d) => d.chapter === chapNum);
                const chapTitle = chapterDrills[0]?.chapterTitle ?? `Chapter ${chapNum}`;
                return (
                  <div
                    key={chapNum}
                    className="bg-white border border-slate-300 rounded-xl p-4 space-y-2.5"
                  >
                    <h2 className="text-xs font-mono font-semibold text-slate-500">
                      {chapTitle}
                    </h2>
                    <div className="space-y-2">
                      {chapterDrills.map((drill) => {
                        const cleared = completedDrillIds.includes(drill.id);
                        const optimal = drillBestGrades[drill.id] === 'OPTIMAL';
                        const active = drill.id === selectedDrill.id;
                        return (
                          <button
                            key={drill.id}
                            type="button"
                            onClick={() => setSelectedDrillId(drill.id)}
                            className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? 'border-[#ea580c] bg-[#fff7ed] ring-1 ring-[#ea580c]'
                                : 'border-slate-200 bg-[#faf6f0] hover:border-slate-400'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {drill.title}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-mono shrink-0 ${
                                  optimal
                                    ? 'text-[#1b4332] font-semibold'
                                    : cleared
                                    ? 'text-[#3b7197] font-semibold'
                                    : 'text-slate-400'
                                }`}
                              >
                                {cleared && <CheckCircle2 className="w-3.5 h-3.5" />}
                                <span>
                                  {optimal ? 'Optimal' : cleared ? 'Cleared' : 'Untrained'}
                                </span>
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              {drill.modelName} · {drill.subtitle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </aside>

            {/* Right: Selected Drill Camp Briefing & Launch */}
            <section className="lg:col-span-7 bg-white border border-slate-300 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pb-4 border-b border-slate-200">
                <div className="sm:col-span-5 relative aspect-[4/3] rounded-lg overflow-hidden border border-slate-300 bg-slate-900">
                  <img
                    src={drillBattlemap.src}
                    alt={drillBattlemap.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono text-white">
                    <span>{drillBattlemap.label}</span>
                    <span>{selectedDrill.mission.totalTurns}T</span>
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
                    <span className="text-[#ea580c] font-semibold">
                      Model: {selectedDrill.modelName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedDrill.mission.startingEp} Starting EP</span>
                    {selectedDrill.requiresForecast && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#3b7197] font-semibold">Includes Forecast</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {selectedDrill.title}
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {selectedDrill.storyHook}
                  </p>
                </div>
              </div>

              {/* Camp Dialogue Setup */}
              <div className="space-y-2.5">
                <div className="text-xs font-mono font-semibold text-slate-500">
                  Base Camp Briefing Dialogue
                </div>
                <DialogueBlock lines={selectedDrill.preDialogue} />
              </div>

              {/* Objective & Tactical Clue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-[#f8fafc] border border-slate-200">
                  <div className="text-xs font-semibold text-slate-900 mb-1">
                    Drill Objective
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedDrill.tacticalGoal}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#fff7ed] border border-[#fed7aa]">
                  <div className="text-xs font-semibold text-[#9a3412] mb-1">
                    Sand-Table Principle
                  </div>
                  <p className="text-xs text-[#7c2d12] leading-relaxed">
                    {selectedDrill.tacticalClue}
                  </p>
                </div>
              </div>

              {/* Unlocked Mastery Breakdown (shown once cleared) */}
              {isDrillCleared && (
                <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#1b4332]">
                    <span>Model Mastered · {selectedDrill.modelName}</span>
                    <span>{drillGrade === 'OPTIMAL' ? 'Optimal Execution' : 'Drill Cleared'}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedDrill.howItWorks}
                  </p>
                  <p className="text-xs text-[#1b4332] font-medium leading-relaxed">
                    Campaign Transfer: {selectedDrill.campaignTransferTip}
                  </p>
                </div>
              )}

              {/* Launch Action Row */}
              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {bonusClaimed
                    ? 'Camp readiness reward collected (+1 Recon Shard).'
                    : 'First clear awards +1 Recon Shard for your Campaign.'}
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchDrill(selectedDrill)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>{isDrillCleared ? 'Replay Drill' : 'Launch Training Drill'}</span>
                </button>
              </div>
            </section>
          </div>
        ) : (
          /* STORY CHRONICLE TAB */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 space-y-2.5">
              {CAMPAIGN_STORY_CHAPTERS.map((chap) => {
                const unlocked = isChapterUnlocked(
                  chap.unlockSeason,
                  chap.requiresEpilogue
                );
                const active = chap.id === selectedChapter.id;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => unlocked && setSelectedChapterId(chap.id)}
                    disabled={!unlocked}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                      active
                        ? 'border-[#1b4332] bg-white ring-1 ring-[#1b4332]'
                        : 'border-slate-300 bg-white/80 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 mb-1">
                      <span>{chap.subtitle}</span>
                      {unlocked ? (
                        <BookOpen className="w-3.5 h-3.5 text-[#1b4332]" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <div className="font-display text-base font-bold text-slate-900">
                      {chap.title}
                    </div>
                    {!unlocked && (
                      <div className="text-xs text-slate-500 mt-1">
                        {chap.requiresEpilogue
                          ? 'Unlocks after Season 12 Final Choice'
                          : `Unlocks at Campaign Season ${chap.unlockSeason}`}
                      </div>
                    )}
                  </button>
                );
              })}
            </aside>

            <section className="lg:col-span-8 bg-white border border-slate-300 rounded-xl p-6 space-y-5">
              <div className="pb-4 border-b border-slate-200">
                <div className="text-xs font-mono text-[#1b4332] font-semibold">
                  {selectedChapter.subtitle}
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                  {selectedChapter.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">
                  {selectedChapter.summary}
                </p>
              </div>

              <DialogueBlock lines={selectedChapter.lines} />

              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('DRILLS')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:border-slate-400 rounded-lg cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#ea580c]" />
                  <span>Practice Related Drills</span>
                </button>
                <button
                  type="button"
                  onClick={onEnterCampaign}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg cursor-pointer"
                >
                  <span>
                    {hasSavedCampaign
                      ? `Continue Season ${season} Campaign`
                      : 'Begin 12-Season Campaign'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
