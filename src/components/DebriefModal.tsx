import React from 'react';
import {
  AbilityTag,
  ClanId,
  MissionConfig,
  ReconState,
  SolverPlanResult,
  TurnForecast,
} from '../types/game';
import { CLAN_PROFILES } from '../data/clans';
import { ABILITY_LABELS } from '../data/trialCases';
import { ClanEmblem } from './ClanEmblem';
import { BOSS_PORTRAITS, CLAN_COMMANDER_PORTRAITS } from '../data/portraits';

interface DebriefModalProps {
  open: boolean;
  victory: boolean;
  mission: MissionConfig;
  clanId: ClanId;
  seed: number;
  forecasts: TurnForecast[];
  recon: ReconState;
  solverSummary: SolverPlanResult | null;
  undoCount: number;
  collisionsTriggered: number;
  enemiesDefeated: number;
  shrinesRemaining: number;
  shrinesTotal: number;
  beaconsRemaining?: number;
  beaconsTotal?: number;
  zonesPlayer?: number;
  zonesTotal?: number;
  squadAlive?: number;
  isCampaign: boolean;
  onReplaySameSeed: () => void;
  onContinue: () => void;
}

export const DebriefModal: React.FC<DebriefModalProps> = ({
  open,
  victory,
  mission,
  clanId,
  seed,
  forecasts,
  recon,
  solverSummary,
  undoCount,
  collisionsTriggered,
  enemiesDefeated,
  shrinesRemaining,
  shrinesTotal,
  beaconsRemaining = 0,
  beaconsTotal = 0,
  zonesPlayer = 0,
  zonesTotal = 3,
  squadAlive = 0,
  isCampaign,
  onReplaySameSeed,
  onContinue,
}) => {
  if (!open) return null;
  const opType = mission.operationType ?? 'DEFENSE';

  const clan = CLAN_PROFILES[clanId];
  const resolvedForecasts = forecasts.filter(
    (f) => f.actualPlinthHp !== undefined && f.actualEnemiesRemaining !== undefined
  );
  const totalForecastError = resolvedForecasts.reduce((acc, f) => {
    const errP = Math.abs(f.predictedPlinthHp - (f.actualPlinthHp ?? f.predictedPlinthHp));
    const errE = Math.abs(
      f.predictedEnemiesRemaining - (f.actualEnemiesRemaining ?? f.predictedEnemiesRemaining)
    );
    return acc + errP + errE;
  }, 0);

  // Build "Clues You Had" and "Clues You Missed"
  const cluesHad: string[] = [];
  const cluesMissed: string[] = [];

  if (recon.tier1Units) cluesHad.push(`Tier 1 Recon: knew ${clan.name} unit classes.`);
  else cluesMissed.push('Tier 1 Recon unbought: faced enemy unit types blind.');

  if (recon.tier2Weights) cluesHad.push('Tier 2 Recon: saw approach-edge probability bars.');
  else cluesMissed.push('Tier 2 Recon unbought: approach lane weights were unknown.');

  if (recon.tier3Timing) cluesHad.push(`Tier 3 Recon: tracked wave timing (${clan.waveTimingLabel}).`);
  else cluesMissed.push('Tier 3 Recon unbought: reinforcement timing was unmapped.');

  if (collisionsTriggered > 0) {
    cluesHad.push(`Used ${collisionsTriggered} terrain/unit collision${collisionsTriggered > 1 ? 's' : ''} to bypass armor.`);
  } else {
    cluesMissed.push('Zero Monolith/Chasm/unit collisions triggered; left armor-piercing damage on the table.');
  }

  if (totalForecastError === 0 && resolvedForecasts.length > 0) {
    cluesHad.push('Perfect causal forecast (0 error across predicted enemy resolutions).');
  } else if (totalForecastError > 0) {
    cluesMissed.push(`Forecast diverged by ${totalForecastError} total points across resolved turns.`);
  }

  // Name the primary mental model exercised (ONLY shown here in Debrief)
  const primaryTag: AbilityTag =
    mission.abilityTags?.[0] ?? (collisionsTriggered > 0 ? 'second_order' : 'margin_of_safety');
  const modelMeta = ABILITY_LABELS[primaryTag];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Operation debrief"
    >
      <div className="w-full max-w-2xl bg-[#faf6f0] border border-slate-300 rounded-xl p-6 shadow-xl my-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="text-xs font-mono text-slate-500">
              {mission.sectorCode} · Seed #{seed} · {clan.name}
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
              {opType === 'ASSAULT'
                ? victory
                  ? 'Debrief: Outpost Shattered'
                  : 'Debrief: Strike Repelled'
                : opType === 'CAPTURE_FLAG'
                ? victory
                  ? 'Debrief: Vault Core Extracted'
                  : 'Debrief: Heist Intercepted'
                : opType === 'ZONE_CONTROL'
                ? victory
                  ? 'Debrief: Sector Grid Locked'
                  : 'Debrief: Sector Lost'
                : opType === 'ESCORT_CONVOY'
                ? victory
                  ? 'Debrief: Convoy Safely Extracted'
                  : 'Debrief: Supply Convoy Lost'
                : opType === 'BATTLE_ROYALE'
                ? victory
                  ? 'Debrief: Crucible Champions'
                  : 'Debrief: Lost to the Storm'
                : victory
                ? 'Debrief: Sanctuary Held'
                : 'Debrief: Sanctuary Breached'}
            </h2>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src={
                mission.isBossEncounter && mission.bossId
                  ? BOSS_PORTRAITS[mission.bossId]
                  : CLAN_COMMANDER_PORTRAITS[clanId]
              }
              alt={`${clan.name} commander`}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-lg object-cover object-top border border-slate-300 bg-white"
            />
            <ClanEmblem clanId={clanId} className="w-10 h-10 shrink-0" />
          </div>
        </div>

        {victory && mission.isBossEncounter && mission.bossRewardSummary && (
          <div className="mt-4 p-3.5 rounded-lg bg-[#fff7ed] border border-[#fb923c]">
            <div className="text-xs font-mono font-bold text-[#9a3412]">
              ACT BOSS VICTORY SPOILS EARNED
            </div>
            <p className="text-xs text-slate-800 mt-0.5 leading-relaxed">
              {mission.bossRewardSummary}
            </p>
          </div>
        )}

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-slate-200 text-center">
          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
            <div className="text-lg font-mono font-bold tabular-nums text-slate-900">
              {opType === 'ASSAULT'
                ? `${Math.max(0, beaconsTotal - beaconsRemaining)}/${beaconsTotal}`
                : opType === 'CAPTURE_FLAG' || opType === 'ESCORT_CONVOY'
                ? victory
                  ? '1/1'
                  : '0/1'
                : opType === 'ZONE_CONTROL'
                ? `${zonesPlayer}/${zonesTotal}`
                : opType === 'BATTLE_ROYALE'
                ? `${squadAlive}/3`
                : `${shrinesRemaining}/${shrinesTotal}`}
            </div>
            <div className="text-xs text-slate-500">
              {opType === 'ASSAULT'
                ? 'Beacons Shattered'
                : opType === 'CAPTURE_FLAG'
                ? 'Core Extracted'
                : opType === 'ESCORT_CONVOY'
                ? 'Convoy Extracted'
                : opType === 'ZONE_CONTROL'
                ? 'Zones Held'
                : opType === 'BATTLE_ROYALE'
                ? 'Squad Standing'
                : 'Plinths Held'}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
            <div className="text-lg font-mono font-bold tabular-nums text-slate-900">
              {enemiesDefeated}
            </div>
            <div className="text-xs text-slate-500">Foes Cleared</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
            <div className="text-lg font-mono font-bold tabular-nums text-[#ea580c]">
              {totalForecastError}
            </div>
            <div className="text-xs text-slate-500">Forecast Error</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-2.5">
            <div className="text-lg font-mono font-bold tabular-nums text-slate-900">
              {undoCount}
            </div>
            <div className="text-xs text-slate-500">Undos Used</div>
          </div>
        </div>

        {/* Forecast vs Actual Table */}
        {resolvedForecasts.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">
              Forecast vs. Actual Resolution
            </h3>
            <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
              {resolvedForecasts.map((f) => (
                <div
                  key={f.turn}
                  className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums"
                >
                  <span className="font-semibold text-slate-800">Turn {f.turn}</span>
                  <span className="text-slate-600">
                    {opType === 'ZONE_CONTROL'
                      ? 'Zones'
                      : opType === 'ASSAULT'
                      ? 'Beacon HP'
                      : opType === 'ESCORT_CONVOY'
                      ? 'Convoy HP'
                      : opType === 'CAPTURE_FLAG' || opType === 'BATTLE_ROYALE'
                      ? 'Squad HP'
                      : 'Plinth HP'}
                    : Pred {f.predictedPlinthHp} / Actual {f.actualPlinthHp}
                  </span>
                  <span className="text-slate-600">
                    Foes: Pred {f.predictedEnemiesRemaining} / Actual {f.actualEnemiesRemaining}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Clues Had vs Clues Missed */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-3.5">
            <h3 className="text-xs font-semibold text-[#1b4332] mb-2">
              Clues You Had
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
              {cluesHad.map((c, idx) => (
                <li key={idx}>• {c}</li>
              ))}
            </ul>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-3.5">
            <h3 className="text-xs font-semibold text-[#b91c1c] mb-2">
              Clues You Missed
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
              {cluesMissed.map((c, idx) => (
                <li key={idx}>• {c}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Deterministic Solver Check */}
        {solverSummary && (
          <div className="mt-4 bg-white border border-slate-200 rounded-lg p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Deterministic Solver Check (Turn 1 Opening)</span>
              <span className="font-mono tabular-nums text-slate-500">
                Best Plinth HP {solverSummary.bestPlinthHp} · {solverSummary.bestKills} Kills
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Optimal Line: {solverSummary.bestActionSummary}
            </p>
            {solverSummary.failureModes.length > 0 && (
              <p className="text-xs text-[#b91c1c] mt-1">
                Primary Risk: {solverSummary.failureModes[0]}
              </p>
            )}
          </div>
        )}

        {/* Model Used Callout (Explicitly appears ONLY in Debrief) */}
        <div className="mt-4 bg-[#1b4332] text-[#f5efe6] rounded-lg p-4">
          <div className="text-xs font-mono text-[#bbf7d0]">
            Model Used · {modelMeta.model}
          </div>
          <div className="text-sm font-semibold mt-0.5">
            {modelMeta.name} — {clan.counterLesson}
          </div>
          <p className="text-xs text-[#e2e8f0] mt-1 leading-relaxed">
            {modelMeta.summary}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onReplaySameSeed}
            className="px-4 py-2 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            Replay Exact Seed
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors cursor-pointer"
          >
            {isCampaign ? 'Continue to Spoils' : 'Finish'}
          </button>
        </div>
      </div>
    </div>
  );
};
