import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  MessageSquare,
} from 'lucide-react';
import { CampaignSubView, SettlementSupplyState } from '../types/game';
import { HQSectionTab } from './ChapterOneHQView';

interface ActOneTutorialGuideProps {
  season: number;
  subView: CampaignSubView;
  settlement: SettlementSupplyState;
  completedQuestIds: string[];
  onOpenHQ: (tab?: HQSectionTab) => void;
  onNavigate: (view: CampaignSubView) => void;
  onOpenCouncil: () => void;
  onReplayDialogue: () => void;
}

export const ActOneTutorialGuide: React.FC<ActOneTutorialGuideProps> = ({
  season,
  subView,
  settlement,
  completedQuestIds,
  onOpenHQ,
  onNavigate,
  onOpenCouncil,
  onReplayDialogue,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(false);

  // Only show during Act I (Seasons 1-4)
  if (season > 4) return null;

  const step1Done =
    subView === 'HEADQUARTERS' ||
    settlement.completedCommandIds.length > 0 ||
    settlement.granaryLoss < 10 ||
    settlement.conduitLoss < 5;
  const step2Done =
    settlement.completedCommandIds.length > 0 &&
    settlement.caravanContractsDone.length > 0;
  const step3Done = completedQuestIds.includes('q-c1-main');
  const step4Done = season > 1;

  const steps = [
    {
      id: 'diag',
      num: '1',
      title: 'Spot the Leaks',
      detail: 'Open Diagnostics to see Granary rot (-10) & Conduit bleed (-5).',
      done: step1Done,
      cta: 'Diagnostics',
      onClick: () => onOpenHQ('DIAGNOSTICS'),
    },
    {
      id: 'cmd',
      num: '2',
      title: 'Press & Trade',
      detail: 'Seal a leak or Press Amber, then trade 1 Guild Caravan.',
      done: step2Done,
      cta: 'First Command',
      onClick: () => onOpenHQ('COMMANDS'),
    },
    {
      id: 'ledger',
      num: '3',
      title: 'Audit Press Ledger',
      detail: 'Inspect 2+ evidence tabs in Chapter Quests before fixing.',
      done: step3Done,
      cta: 'Chapter Quests',
      onClick: () => onNavigate('DECREES'),
    },
    {
      id: 'battle',
      num: '4',
      title: 'Guard Frontier',
      detail: 'Convene Council, scout Recon, and command your squad.',
      done: step4Done,
      cta: 'Convene Council',
      onClick: onOpenCouncil,
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const nextStep = steps.find((s) => !s.done);

  return (
    <section className="bg-[#fffbeb] border border-[#f59e0b]/70 rounded-xl px-4 py-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <Compass className="w-4 h-4 text-[#b45309] shrink-0" />
          <span className="text-xs sm:text-sm font-display font-bold text-slate-900">
            Act I Field Guide ({completedCount}/4 Complete)
          </span>
          {nextStep && (
            <span className="text-xs text-slate-700 truncate">
              · Next: <strong className="text-[#9a3412]">{nextStep.title}</strong> — {nextStep.detail}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReplayDialogue}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#9a3412] bg-white border border-[#fdba74] hover:bg-[#fff7ed] rounded-lg cursor-pointer"
          >
            <MessageSquare className="w-3 h-3" />
            <span>Opening Dialogue</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <BookOpen className="w-3 h-3" />
            <span>{collapsed ? 'Show Steps' : 'Hide'}</span>
            {collapsed ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronUp className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {steps.map((s) => {
            const isCurrent = nextStep?.id === s.id;
            return (
              <div
                key={s.id}
                className={`p-2.5 rounded-lg border flex flex-col justify-between gap-2 transition-colors ${
                  s.done
                    ? 'bg-[#f0fdf4] border-[#bbf7d0]'
                    : isCurrent
                    ? 'bg-white border-[#ea580c] ring-1 ring-[#ea580c]/30'
                    : 'bg-white/80 border-slate-200'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        s.done ? 'text-[#1b4332]' : 'text-slate-900'
                      }`}
                    >
                      {s.num}. {s.title}
                    </span>
                    {s.done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1b4332] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    {s.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={s.onClick}
                  className={`inline-flex items-center justify-between gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                    s.done
                      ? 'bg-white text-[#1b4332] border border-[#bbf7d0] hover:bg-[#dcfce7]'
                      : isCurrent
                      ? 'bg-[#ea580c] text-white hover:bg-[#c2410c]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{s.done ? `Revisit ${s.cta}` : s.cta}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
