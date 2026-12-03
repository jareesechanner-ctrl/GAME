import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, ShieldAlert } from 'lucide-react';
import {
  AbilityTag,
  TrialAttemptTelemetry,
  TrialCaseSpec,
} from '../types/game';
import { ABILITY_LABELS, TRIAL_CASES } from '../data/trialCases';
import { MISSIONS, createEnemyUnit, createPlayerUnit } from '../data/missions';
import { buildGridFromMission, moveAndTelegraphEnemies } from '../utils/tactics';
import { auditAbilityCoverage, solveBoardTurn } from '../utils/solver';
import { ClanEmblem } from './ClanEmblem';

interface TrialResultsViewProps {
  telemetry: TrialAttemptTelemetry[];
  undoCap: 0 | 2;
  onChangeUndoCap: (cap: 0 | 2) => void;
  onLaunchTrialCase: (trialCase: TrialCaseSpec) => void;
  onBack: () => void;
}

export const TrialResultsView: React.FC<TrialResultsViewProps> = ({
  telemetry,
  undoCap,
  onChangeUndoCap,
  onLaunchTrialCase,
  onBack,
}) => {
  const [selectedValidationId, setSelectedValidationId] = useState<string>(
    TRIAL_CASES[0].id
  );

  const coverage = useMemo(
    () => auditAbilityCoverage(MISSIONS, TRIAL_CASES),
    []
  );

  const preAttempts = telemetry.filter((t) => t.phase === 'PRE_TEST');
  const postAttempts = telemetry.filter((t) => t.phase === 'POST_TEST');

  const avgMetric = (
    list: TrialAttemptTelemetry[],
    pick: (x: TrialAttemptTelemetry) => number
  ) => {
    if (list.length === 0) return null;
    return Math.round(
      list.reduce((acc, item) => acc + pick(item), 0) / list.length
    );
  };

  // Run live deterministic solver validator on the chosen Trial case
  const solverAudit = useMemo(() => {
    const tc = TRIAL_CASES.find((c) => c.id === selectedValidationId) ?? TRIAL_CASES[0];
    const grid = buildGridFromMission(tc.mission);
    const players = tc.mission.playerSpawns.map((s) =>
      createPlayerUnit(s.unitClass, s.x, s.y)
    );
    const enemies = tc.mission.initialEnemies.map((s) =>
      createEnemyUnit(s.unitClass, s.x, s.y, 'Standard', { clanId: s.clanId })
    );
    const withIntents = moveAndTelegraphEnemies([...players, ...enemies], grid);
    return {
      caseSpec: tc,
      result: solveBoardTurn(withIntents, grid, tc.mission.startingEp, 1),
    };
  }, [selectedValidationId]);

  return (
    <div className="min-h-screen bg-[#f5efe6] text-slate-900 flex flex-col">
      <header className="w-full border-b border-slate-300 bg-[#faf6f0]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#ea580c] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Title Menu</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-600">Trial Undo Cap:</span>
            <div className="inline-flex p-1 bg-slate-200 rounded-lg">
              {([2, 0] as const).map((cap) => (
                <button
                  key={cap}
                  type="button"
                  onClick={() => onChangeUndoCap(cap)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    undoCap === cap
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  {cap === 0 ? 'Disabled' : 'Max 2'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 space-y-6">
        <div className="bg-white border border-slate-300 rounded-xl p-5">
          <div className="text-xs font-mono text-[#1b4332] font-semibold">
            Standardized Ability Evaluation · Separate from Campaign
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
            Trial Mode &amp; Telemetry Results
          </h1>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            Held-out Pre-Test and Post-Test boards matched in structure with inverted layouts.
            Collision previews are disabled, Undo is capped, and turn forecasts are mandatory.
          </p>
        </div>

        {/* Held-out Boards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TRIAL_CASES.map((tc) => (
            <div
              key={tc.id}
              className="bg-white border border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <ClanEmblem clanId={tc.clanId} className="w-6 h-6" />
                    <span className="text-xs font-mono text-slate-500">
                      {tc.phase === 'PRE_TEST' ? 'Pre-Test' : 'Post-Test'} · {tc.pairGroup}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    Seed #{tc.seed}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {tc.title}
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {tc.worstCaseDescription}
                </p>
                <div className="mt-2.5 text-xs font-mono text-[#3b7197]">
                  Abilities: {tc.abilityTags.map((t) => ABILITY_LABELS[t].model).join(' · ')}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedValidationId(tc.id)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Inspect Solver Check
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchTrialCase(tc)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Trial</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pre/Post Comparison & Telemetry Log */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-300 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Pre-Test vs. Post-Test Comparison
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200">
                <div className="text-base font-mono font-bold tabular-nums">
                  {avgMetric(preAttempts, (a) => a.planQualityVsSolver) ?? '—'}% /{' '}
                  {avgMetric(postAttempts, (a) => a.planQualityVsSolver) ?? '—'}%
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Plan Quality (Pre/Post)
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200">
                <div className="text-base font-mono font-bold tabular-nums">
                  {avgMetric(preAttempts, (a) => a.forecastError) ?? '—'} /{' '}
                  {avgMetric(postAttempts, (a) => a.forecastError) ?? '—'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Forecast Error (Pre/Post)
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200">
                <div className="text-base font-mono font-bold tabular-nums">
                  {avgMetric(preAttempts, (a) => a.undoCount) ?? '—'} /{' '}
                  {avgMetric(postAttempts, (a) => a.undoCount) ?? '—'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Avg Undos (Pre/Post)
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200">
                <div className="text-base font-mono font-bold tabular-nums">
                  {avgMetric(preAttempts, (a) => Math.round(a.timeToFirstPlanMs / 1000)) ?? '—'}s /{' '}
                  {avgMetric(postAttempts, (a) => Math.round(a.timeToFirstPlanMs / 1000)) ?? '—'}s
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Time to 1st Plan
                </div>
              </div>
            </div>

            {telemetry.length === 0 ? (
              <p className="text-xs text-slate-500">
                No Trial attempts logged yet. Complete a Pre-Test or Post-Test board to record
                telemetry.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg max-h-60 overflow-y-auto">
                {telemetry.map((t) => (
                  <div
                    key={t.id}
                    className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums"
                  >
                    <span className="font-semibold text-slate-900">
                      {t.caseId} ({t.phase})
                    </span>
                    <span className="text-slate-600">
                      Quality {t.planQualityVsSolver}% · Err {t.forecastError} · Undos {t.undoCount}
                    </span>
                    <span
                      className={
                        t.survivedDrawnRaid ? 'text-[#1b4332]' : 'text-[#b91c1c]'
                      }
                    >
                      {t.survivedDrawnRaid ? 'Survived Drawn' : 'Breached'} ·{' '}
                      {t.survivedWorstCaseRaid ? 'Worst-Case OK' : 'Worst-Case Risk'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Solver Validator & Ability Coverage */}
          <div className="lg:col-span-5 bg-white border border-slate-300 rounded-xl p-5 space-y-4">
            <div>
              <div className="text-xs font-mono text-slate-500">
                Deterministic Solver &amp; Coverage Audit
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                {solverAudit.caseSpec.title}
              </h2>
            </div>

            <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 text-xs space-y-1.5">
              <div className="font-semibold text-slate-900">
                Optimal Turn 1 Solution (Plinth HP {solverAudit.result.bestPlinthHp} ·{' '}
                {solverAudit.result.bestKills} Kills)
              </div>
              <p className="text-slate-700 leading-relaxed">
                {solverAudit.result.bestActionSummary}
              </p>
              {solverAudit.result.failureModes.map((fm, i) => (
                <div key={i} className="flex items-start gap-1.5 text-[#b91c1c]">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{fm}</span>
                </div>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-2">
                <span>Ability Coverage ({coverage.totalCases} Cases)</span>
                <span className="inline-flex items-center gap-1 text-[#1b4332]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {coverage.missingTags.length === 0
                    ? 'Zero Coverage Gaps'
                    : `${coverage.missingTags.length} Gaps`}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {(Object.keys(ABILITY_LABELS) as AbilityTag[]).map((tag) => (
                  <div
                    key={tag}
                    className="px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200 flex items-center justify-between"
                  >
                    <span className="truncate text-slate-700">
                      {ABILITY_LABELS[tag].model}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-slate-900 ml-1">
                      {coverage.tagCounts[tag]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
