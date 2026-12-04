import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  MessageSquare,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  LIORA_PORTRAIT,
  MAREN_PORTRAIT,
  UNIT_PORTRAITS,
  WILLOWS_END_CAMP_MAP,
} from '../data/portraits';

export type DialogueStartTarget = 'WILLOWS_END' | 'HEADQUARTERS' | 'DECREES';

export interface PrologueChoiceOutcome {
  intelDelta?: number;
  happinessDelta?: number;
  favorRootwrightDelta?: number;
  choiceTag: string;
}

interface DialogueChoiceOption {
  id: string;
  label: string;
  toneHint: string;
  portraitSrc: string;
  ribbonClass: string;
  outcome?: PrologueChoiceOutcome;
  replySpeaker: 'LEFT' | 'RIGHT';
  replySpeakerName: string;
  replyRole: string;
  replyText: string;
  targetView?: DialogueStartTarget;
}

interface DialogueBeat {
  id: string;
  sceneLabel: string;
  leftName: string;
  leftRole: string;
  leftPortrait: string;
  rightName: string;
  rightRole: string;
  rightPortrait: string;
  activeSide: 'LEFT' | 'RIGHT';
  speakerName: string;
  speakerRole: string;
  nameplateColor: string;
  line: string;
  insightNote?: string;
  choices?: DialogueChoiceOption[];
}

const ACT_ONE_BEATS: DialogueBeat[] = [
  {
    id: 'beat-1-welcome',
    sceneLabel: "DAY 1 · WILLOW'S END HEARTH",
    leftName: 'Sora',
    leftRole: 'Blossom Keeper · Sunpetal Kin',
    leftPortrait: UNIT_PORTRAITS.LYNX,
    rightName: 'Maren',
    rightRole: 'Granary Quartermaster',
    rightPortrait: MAREN_PORTRAIT,
    activeSide: 'LEFT',
    speakerName: 'Sora',
    speakerRole: 'Blossom Keeper · Sunpetal Kin',
    nameplateColor: '#c2410c',
    line: 'Welcome to Willow’s End, Hearth Warden. Since before your parents’ watch, our village has lived by pressing pure Sunpetal Amber—trading resin cakes for Rootwright masonry, Lantern coils, and Drift-Weaver grain.',
    insightNote:
      'Act I Focus: Systems Thinking — look at inflows, rot losses, and line leaks together before spending reserves.',
  },
  {
    id: 'beat-2-maren-question',
    sceneLabel: "DAY 1 · GRANARY & AMBER PRESS",
    leftName: 'Sora',
    leftRole: 'Blossom Keeper · Sunpetal Kin',
    leftPortrait: UNIT_PORTRAITS.LYNX,
    rightName: 'Maren',
    rightRole: 'Granary Quartermaster',
    rightPortrait: MAREN_PORTRAIT,
    activeSide: 'RIGHT',
    speakerName: 'Maren',
    speakerRole: 'Granary Quartermaster',
    nameplateColor: '#b45309',
    line: 'Look at the tallies before we lose another sack: harvest is strong, yet our emergency stores keep shrinking. What do you want checked first while the morning bell settles?',
    choices: [
      {
        id: 'ask-leaks',
        label: 'Show me where our grain and stores are leaking.',
        toneHint: 'Systems Audit (+1 Intel)',
        portraitSrc: MAREN_PORTRAIT,
        ribbonClass: 'bg-[#1e5b70] hover:bg-[#164657] border-[#7dd3fc]/50 text-white',
        outcome: { intelDelta: 1, choiceTag: 'audited_leaks_first' },
        replySpeaker: 'RIGHT',
        replySpeakerName: 'Maren',
        replyRole: 'Granary Quartermaster',
        replyText:
          'Smart eye! We pull 16 sacks per cycle, yet 10 rot in damp stone vaults while 8 feed the village—net -2 every season. Sealing the granary stops the leak faster than planting double fields. (+1 Carryover Intel)',
      },
      {
        id: 'ask-clans',
        label: 'How does our Amber trade keep neighbour clans peaceful?',
        toneHint: 'Clan Diplomacy (+8 Rootwright Favor)',
        portraitSrc: UNIT_PORTRAITS.LYNX,
        ribbonClass: 'bg-[#1b4332] hover:bg-[#133024] border-[#86efac]/50 text-white',
        outcome: { favorRootwrightDelta: 8, choiceTag: 'asked_clan_ties' },
        replySpeaker: 'LEFT',
        replySpeakerName: 'Sora',
        replyRole: 'Blossom Keeper',
        replyText:
          'Rootwrights, Lanterns, and Nomads rely on purified Sunpetal Amber. Raising standing through Cold → Neutral → Allied → Bonded upgrades every trade shipment and cuts Amber costs in half! (+Rootwright Standing)',
      },
      {
        id: 'rally-folk',
        label: 'Steady the villagers first — tell them we will hold the gate.',
        toneHint: 'Village Morale (+6 Happiness)',
        portraitSrc: UNIT_PORTRAITS.AILURUS,
        ribbonClass: 'bg-[#9a3412] hover:bg-[#7c2d12] border-[#fdba74]/50 text-white',
        outcome: { happinessDelta: 6, choiceTag: 'rallied_willows_end' },
        replySpeaker: 'LEFT',
        replySpeakerName: 'Sora',
        replyRole: 'Blossom Keeper',
        replyText:
          'They needed to hear a steady voice after last night’s Cinder horn. Folks are already hauling sandbags to the granary doors. (+6% Village Happiness)',
      },
    ],
  },
  {
    id: 'beat-3-liora-conduit',
    sceneLabel: "DAY 1 · CONDUIT WATCH",
    leftName: 'Sora',
    leftRole: 'Blossom Keeper · Sunpetal Kin',
    leftPortrait: UNIT_PORTRAITS.LYNX,
    rightName: 'Liora',
    rightRole: 'Conduit Reader · Resonant Watch',
    rightPortrait: LIORA_PORTRAIT,
    activeSide: 'RIGHT',
    speakerName: 'Liora',
    speakerRole: 'Conduit Reader · Resonant Watch',
    nameplateColor: '#0f766e',
    line: 'Same story on my gauges, Warden. Twelve units of Resonance leave the Plinth, yet five bleed away through cracked copper coils before warming a single home. Fix the leak first—or extra fuel just feeds the drain.',
    insightNote:
      'In Headquarters → Diagnostics, inspect both Granary Rot and Conduit Loss charts side by side.',
  },
  {
    id: 'beat-4-kael-tactics',
    sceneLabel: "DAY 1 · CONSTRUCT BARRACKS",
    leftName: 'Kael',
    leftRole: 'Ailurus Strider · Vanguard',
    leftPortrait: UNIT_PORTRAITS.AILURUS,
    rightName: 'Sora',
    rightRole: 'Blossom Keeper · Sunpetal Kin',
    rightPortrait: UNIT_PORTRAITS.LYNX,
    activeSide: 'LEFT',
    speakerName: 'Kael',
    speakerRole: 'Ailurus Strider · Vanguard',
    nameplateColor: '#b91c1c',
    line: 'Cinder raiders are probing the eastern road, and the terrain fights beside us. Shove hounds into Chasms or Monoliths, perch Tarin on High Ground for +1 Range, and lure heavy bruisers into Thickets to double their move cost!',
    insightNote:
      'Tactical Combos: Kael’s Kinetic Ram pushes 1 tile; Sora’s Vine Lure pulls foes into mines or off cliffs.',
  },
  {
    id: 'beat-5-kickoff',
    sceneLabel: "DAY 1 · FIRST ORDERS",
    leftName: 'Kael',
    leftRole: 'Ailurus Strider · Vanguard',
    leftPortrait: UNIT_PORTRAITS.AILURUS,
    rightName: 'Sora',
    rightRole: 'Blossom Keeper · Sunpetal Kin',
    rightPortrait: UNIT_PORTRAITS.LYNX,
    activeSide: 'RIGHT',
    speakerName: 'Sora',
    speakerRole: 'Blossom Keeper · Sunpetal Kin',
    nameplateColor: '#c2410c',
    line: 'We pinned a 4-step Act I Field Guide to the top of your board so nothing is left to guesswork. Where shall we open your first watch, Warden?',
    choices: [
      {
        id: 'go-hq',
        label: 'Inspect Granary & Conduits First (Headquarters)',
        toneHint: 'Recommended · Step 1',
        portraitSrc: MAREN_PORTRAIT,
        ribbonClass: 'bg-[#1b4332] hover:bg-[#133024] border-[#86efac]/60 text-white',
        replySpeaker: 'RIGHT',
        replySpeakerName: 'Sora',
        replyRole: 'Blossom Keeper',
        replyText: 'Straight to the numbers—Maren and Liora have the charts waiting.',
        targetView: 'HEADQUARTERS',
      },
      {
        id: 'go-camp',
        label: "Walk Willow's End Village Buildings",
        toneHint: 'Explore Camp',
        portraitSrc: UNIT_PORTRAITS.LYNX,
        ribbonClass: 'bg-[#1e5b70] hover:bg-[#164657] border-[#7dd3fc]/60 text-white',
        replySpeaker: 'RIGHT',
        replySpeakerName: 'Sora',
        replyRole: 'Blossom Keeper',
        replyText: 'Let us walk the courtyard and inspect each building personally.',
        targetView: 'WILLOWS_END',
      },
      {
        id: 'go-decrees',
        label: 'Open Chapter 1 Press Ledger (Audit Quests)',
        toneHint: 'Evidence Ledgers',
        portraitSrc: LIORA_PORTRAIT,
        ribbonClass: 'bg-[#9a3412] hover:bg-[#7c2d12] border-[#fdba74]/60 text-white',
        replySpeaker: 'LEFT',
        replySpeakerName: 'Kael',
        replyRole: 'Ailurus Strider',
        replyText: 'Check at least two ledger tabs before you commit a fix!',
        targetView: 'DECREES',
      },
    ],
  },
];

interface TranscriptEntry {
  id: string;
  speaker: string;
  side: 'LEFT' | 'RIGHT' | 'WARDEN';
  text: string;
}

interface ActOneDialogueSceneProps {
  onApplyOutcome?: (outcome: PrologueChoiceOutcome) => void;
  onComplete: (targetView: DialogueStartTarget) => void;
}

export const ActOneDialogueScene: React.FC<ActOneDialogueSceneProps> = ({
  onApplyOutcome,
  onComplete,
}) => {
  const [beatIdx, setBeatIdx] = useState<number>(0);
  const [chosenReply, setChosenReply] = useState<DialogueChoiceOption | null>(null);
  const [appliedChoiceIds, setAppliedChoiceIds] = useState<string[]>([]);
  const [showLog, setShowLog] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>(() => [
    {
      id: 'init-0',
      speaker: ACT_ONE_BEATS[0].speakerName,
      side: ACT_ONE_BEATS[0].activeSide,
      text: ACT_ONE_BEATS[0].line,
    },
  ]);

  const beat = ACT_ONE_BEATS[beatIdx] ?? ACT_ONE_BEATS[0];
  const hasChoices = Boolean(beat.choices && beat.choices.length > 0);
  const waitingForChoice = hasChoices && !chosenReply;

  const activeSide: 'LEFT' | 'RIGHT' = chosenReply
    ? chosenReply.replySpeaker
    : beat.activeSide;
  const activeSpeakerName = chosenReply
    ? chosenReply.replySpeakerName
    : beat.speakerName;
  const activeSpeakerRole = chosenReply
    ? chosenReply.replyRole
    : beat.speakerRole;
  const activeLine = chosenReply ? chosenReply.replyText : beat.line;

  const pushTranscript = useCallback((entry: TranscriptEntry) => {
    setTranscript((prev) =>
      prev.some((e) => e.id === entry.id) ? prev : [...prev, entry]
    );
  }, []);

  const handleSelectChoice = (opt: DialogueChoiceOption) => {
    pushTranscript({
      id: `choice-${beat.id}-${opt.id}`,
      speaker: 'Warden (You)',
      side: 'WARDEN',
      text: opt.label,
    });
    pushTranscript({
      id: `reply-${beat.id}-${opt.id}`,
      speaker: opt.replySpeakerName,
      side: opt.replySpeaker,
      text: opt.replyText,
    });

    if (opt.outcome && !appliedChoiceIds.includes(opt.id)) {
      setAppliedChoiceIds((prev) => [...prev, opt.id]);
      onApplyOutcome?.(opt.outcome);
    }

    if (opt.targetView) {
      onComplete(opt.targetView);
      return;
    }

    setChosenReply(opt);
  };

  const handleAdvance = useCallback(() => {
    if (waitingForChoice) return;
    if (beatIdx < ACT_ONE_BEATS.length - 1) {
      const nextIdx = beatIdx + 1;
      const nextBeat = ACT_ONE_BEATS[nextIdx];
      setBeatIdx(nextIdx);
      setChosenReply(null);
      pushTranscript({
        id: `beat-${nextBeat.id}`,
        speaker: nextBeat.speakerName,
        side: nextBeat.activeSide,
        text: nextBeat.line,
      });
    } else {
      onComplete('HEADQUARTERS');
    }
  }, [beatIdx, onComplete, pushTranscript, waitingForChoice]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showLog) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (!waitingForChoice) {
          e.preventDefault();
          handleAdvance();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAdvance, showLog, waitingForChoice]);

  return (
    <section
      aria-label="Act One Opening Dialogue"
      className="relative rounded-2xl overflow-hidden border-2 border-slate-700 bg-slate-950 shadow-xl min-h-[540px] sm:min-h-[580px] flex flex-col justify-between select-none"
    >
      {/* Full-bleed Painted Camp Backdrop */}
      <img
        src={WILLOWS_END_CAMP_MAP}
        alt="Willow's End Courtyard"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-55 scale-[1.02]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/70"
      />

      {/* Top HUD Bar: Comic Log Button + Day Badge + Skip */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 pt-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowLog((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border-2 border-white/80 bg-slate-950/90 hover:bg-slate-800 text-white text-xs font-semibold tracking-wide shadow cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{showLog ? 'Close Log' : 'Log'}</span>
          </button>

          <div
            className="px-3.5 py-1.5 bg-slate-950/90 border border-slate-500/80 text-[#fef3c7] font-mono text-xs font-semibold tracking-wider uppercase shadow"
            style={{
              clipPath: 'polygon(0 0, 96% 0, 100% 50%, 96% 100%, 0 100%)',
            }}
          >
            {beat.sceneLabel}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {beatIdx > 0 && (
            <button
              type="button"
              onClick={() => {
                setBeatIdx(0);
                setChosenReply(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-900/80 border border-slate-600 rounded-md cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restart</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onComplete('WILLOWS_END')}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white bg-slate-900/85 border border-slate-500 rounded-md cursor-pointer"
          >
            <span>Skip to Willow’s End</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Comic Speech-Bubble Log Overlay (Inspired by Reference #3) */}
      {showLog && (
        <div className="absolute inset-0 z-30 bg-slate-950/92 backdrop-blur-xs p-5 sm:p-8 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700">
            <div className="flex items-center gap-2 text-white font-display text-lg font-bold">
              <BookOpen className="w-4 h-4 text-[#f59e0b]" />
              <span>Dialogue Transcript · Act I</span>
            </div>
            <button
              type="button"
              onClick={() => setShowLog(false)}
              className="p-1.5 rounded-md border border-slate-600 text-slate-200 hover:bg-slate-800 cursor-pointer"
              aria-label="Close transcript log"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto py-4 space-y-3.5 max-w-3xl w-full mx-auto">
            {transcript.map((item) => (
              <div
                key={item.id}
                className={`flex ${
                  item.side === 'WARDEN' ? 'justify-start' : 'justify-end'
                }`}
              >
                <div
                  className={`relative max-w-[85%] px-4 py-3 rounded-lg border-2 text-xs sm:text-sm leading-relaxed shadow ${
                    item.side === 'WARDEN'
                      ? 'bg-white text-slate-950 border-slate-900'
                      : 'bg-slate-900 text-slate-100 border-white/85'
                  }`}
                >
                  <div
                    className={`text-[10px] font-mono font-bold uppercase mb-1 ${
                      item.side === 'WARDEN' ? 'text-[#b45309]' : 'text-[#fdba74]'
                    }`}
                  >
                    {item.speaker}
                  </div>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Middle Stage: Twin Facing Character Portraits + Center Ribbon Choices */}
      <div className="relative z-10 flex-1 flex items-end justify-between px-3 sm:px-8 pt-4 gap-2">
        {/* Left Character Portrait */}
        <div
          className={`w-[34%] sm:w-[27%] max-w-[240px] transition-all duration-300 origin-bottom ${
            activeSide === 'LEFT'
              ? 'brightness-100 opacity-100 scale-[1.04] z-20'
              : 'brightness-[0.58] saturate-75 opacity-85 scale-95 z-10'
          }`}
        >
          <div className="relative rounded-t-2xl overflow-hidden border-2 border-slate-300/75 bg-slate-900 shadow-[0_14px_36px_rgba(0,0,0,0.85)] aspect-[4/5]">
            <img
              src={beat.leftPortrait}
              alt={beat.leftName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/90 to-transparent" />
            <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
              <div className="font-display text-sm font-bold leading-tight">
                {beat.leftName}
              </div>
              <div className="text-[10px] text-slate-300 truncate">{beat.leftRole}</div>
            </div>
          </div>
        </div>

        {/* Center Choice Ribbons (Reference #2 + #3) */}
        <div className="flex-1 self-center max-w-md mx-auto z-25 px-1 sm:px-3 pb-4">
          {waitingForChoice && beat.choices && (
            <div className="space-y-2.5" role="group" aria-label="Dialogue responses">
              {beat.choices.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectChoice(opt)}
                  className="group relative w-full flex items-center text-left cursor-pointer focus:outline-none"
                >
                  {/* Circular Companion / Topic Medallion (Reference #2) */}
                  <div className="relative z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-[#fef3c7] bg-slate-900 overflow-hidden shadow-md shrink-0 -mr-4 group-hover:scale-105 transition-transform">
                    <img
                      src={opt.portraitSrc}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  {/* Painted Angled Ribbon Bar (Reference #2 & #3 diamond marker) */}
                  <div
                    className={`flex-1 pl-6 pr-5 py-2.5 border shadow-lg transition-all ${opt.ribbonClass}`}
                    style={{
                      clipPath:
                        'polygon(0 0, 96% 0, 100% 50%, 96% 100%, 0 100%)',
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex items-center justify-center w-4 h-4 rotate-45 border border-white/85 bg-slate-950/50 text-[9px] font-bold shrink-0"
                      >
                        <span className="-rotate-45">!</span>
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold leading-snug">
                          {opt.label}
                        </div>
                        <div className="text-[10px] font-mono text-white/80 mt-0.5">
                          {opt.toneHint}
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Character Portrait */}
        <div
          className={`w-[34%] sm:w-[27%] max-w-[240px] transition-all duration-300 origin-bottom ${
            activeSide === 'RIGHT'
              ? 'brightness-100 opacity-100 scale-[1.04] z-20'
              : 'brightness-[0.58] saturate-75 opacity-85 scale-95 z-10'
          }`}
        >
          <div className="relative rounded-t-2xl overflow-hidden border-2 border-slate-300/75 bg-slate-900 shadow-[0_14px_36px_rgba(0,0,0,0.85)] aspect-[4/5]">
            <img
              src={beat.rightPortrait}
              alt={beat.rightName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/90 to-transparent" />
            <div className="absolute bottom-2 left-2.5 right-2.5 text-white text-right">
              <div className="font-display text-sm font-bold leading-tight">
                {beat.rightName}
              </div>
              <div className="text-[10px] text-slate-300 truncate">{beat.rightRole}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Angled Dark Dialogue Box + Protruding Nameplate Tab (Reference #1 & #2) */}
      <div className="relative z-30 px-3 sm:px-8 pb-4 sm:pb-5">
        <div className="relative bg-slate-950/95 border-2 border-slate-400/80 rounded-xl px-5 sm:px-7 pt-5 pb-4 shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
          {/* Protruding Crimson / Amber Angled Speaker Nameplate Tab */}
          <div
            className="absolute -top-4 left-5 sm:left-7 px-5 py-1 text-white font-display font-bold text-sm sm:text-base tracking-wide shadow-md"
            style={{
              backgroundColor: beat.nameplateColor,
              clipPath: 'polygon(0 0, 93% 0, 100% 100%, 0% 100%)',
            }}
          >
            {activeSpeakerName}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="text-[11px] font-mono text-slate-400">
                {activeSpeakerRole}
              </div>
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                {activeLine}
              </p>
              {beat.insightNote && !chosenReply && (
                <div className="inline-flex items-center gap-1.5 text-xs text-[#fcd34d] pt-0.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{beat.insightNote}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 shrink-0">
              <span className="font-mono tabular-nums text-xs text-slate-400">
                {beatIdx + 1}/{ACT_ONE_BEATS.length}
              </span>
              {waitingForChoice ? (
                <span className="text-xs font-mono text-[#fdba74]">
                  Choose response above
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold tracking-wide text-white bg-[#ea580c] hover:bg-[#c2410c] border border-[#fdba74]/60 rounded-lg transition-colors cursor-pointer"
                >
                  <span>
                    {beatIdx < ACT_ONE_BEATS.length - 1 ? 'NEXT' : 'Enter Willow’s End'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
