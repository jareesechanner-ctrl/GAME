import React from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { SolverPlanResult, TrainingDrillSpec, TurnForecast } from '../types/game';
import { TRAINING_DRILLS } from '../data/trainingDrills';

interface DrillDebriefModalProps {
  open: boolean;
  victory: boolean;
  drill: TrainingDrillSpec | null;
  forecasts: TurnForecast[];
  solverSummary: SolverPlanResult | null;
  collisionsTriggered: number;
  enemiesDefeated: number;
  bonusShardAwarded: boolean;
  onReplayDrill: () => void;
  onNextDrill: (nextDrill: TrainingDrillSpec) => void;
  onReturnToBaseCamp: () => void;
}

export const DrillDebriefModal: React.FC<DrillDebriefModalProps> = ({
  open,
  victory,
  drill,
  forecasts,
  solverSummary,
  collisionsTriggered,
  enemiesDefeated,
  bonusShardAwarded,
  onReplayDrill,
  onNextDrill,
  onReturnToBaseCamp,
}) => {
  if (!open || !drill) return null;

  const resolvedForecasts = forecasts.filter(
    (f) => f.actualPlinthHp !== undefined && f.actualEnemiesRemaining !== undefined
  );
  const forecastErr = resolvedForecasts.reduce((acc, f) => {
    return (
      acc +
      Math.abs(f.predictedPlinthHp - (f.actualPlinthHp ?? f.predictedPlinthHp)) +
      Math.abs(
        f.predictedEnemiesRemaining -
          (f.actualEnemiesRemaining ?? f.predictedEnemiesRemaining)
      )
    );
  }, 0);

  const nextDrill = TRAINING_DRILLS.find((d) => d.order === drill.order + 1) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Base Camp Drill Debrief"
    >
      <div className="w-full max-w-2xl bg-[#faf6f0] border border-slate-300 rounded-xl p-6 shadow-xl my-6 space-y-5">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="text-xs font-mono text-slate-500">
              {drill.chapterTitle} · Model: {drill.modelName}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
              {victory ? `Drill Cleared · ${drill.title}` : `Drill Failed · ${drill.title}`}
            </h2>
          </div>
          {victory && (
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#1b4332]">
              <CheckCircle2 className="w-4 h-4" />
              <span>{forecastErr === 0 ? 'Optimal' : 'Mastered'}</span>
            </div>
          )}
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
            <div className="text-lg font-mono font-bold tabular-nums text-slate-900">
              {enemiesDefeated}
            </div>
            <div className="text-xs text-slate-500">Foes Cleared</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
            <div className="text-lg font-mono font-bold tabular-nums text-[#ea580c]">
              {collisionsTriggered}
            </div>
            <div className="text-xs text-slate-500">Collisions</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
            <div className="text-lg font-mono font-bold tabular-nums text-slate-900">
              {resolvedForecasts.length > 0 ? forecastErr : '—'}
            </div>
            <div className="text-xs text-slate-500">Forecast Error</div>
          </div>
        </div>

        {/* Mentor Reaction & Mental Model Breakdown */}
        {victory ? (
          <div className="space-y-3">
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs font-mono font-semibold text-[#1b4332] mb-1">
                Camp Mentor Debrief
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                &ldquo;{drill.mentorDebriefQuote}&rdquo;
              </p>
              {bonusShardAwarded && (
                <p className="text-xs font-semibold text-[#ea580c] mt-2">
                  Readiness Bonus Unlocked: +1 Recon Shard added to your Campaign pool!
                </p>
              )}
            </div>

            <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg p-4 space-y-2">
              <div className="text-xs font-mono font-semibold text-[#1b4332]">
                Model Learned · {drill.modelName} ({drill.subtitle})
              </div>
              <p className="text-xs text-slate-800 leading-relaxed">
                <span className="font-semibold">Concept:</span> {drill.coreConcept}
              </p>
              <p className="text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold text-[#1b4332]">In Real Life:</span>{' '}
                {drill.realLifeApplication}
              </p>
              <p className="text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold">In Ironbloom:</span> {drill.howItWorks}
              </p>
              <p className="text-xs font-semibold text-[#1b4332] leading-relaxed">
                Campaign Transfer: {drill.campaignTransferTip}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-[#fef2f2] border border-[#fecaca] rounded-lg p-4 space-y-1.5">
            <div className="text-xs font-semibold text-[#991b1b]">
              What Happened &amp; What to Try Next
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{drill.tacticalClue}</p>
          </div>
        )}

        {/* Solver Line Check */}
        {solverSummary && (
          <div className="bg-white border border-slate-200 rounded-lg p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Sand-Table Optimal Line (Turn 1)</span>
              <span className="font-mono tabular-nums text-slate-500">
                Best Plinth HP {solverSummary.bestPlinthHp} · {solverSummary.bestKills} Kills
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {solverSummary.bestActionSummary}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReplayDrill}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Drill</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onReturnToBaseCamp}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Return to Base Camp
            </button>
            {victory && nextDrill && (
              <button
                type="button"
                onClick={() => onNextDrill(nextDrill)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg cursor-pointer"
              >
                <span>Next Drill ({nextDrill.order}/8)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
