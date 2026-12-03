import React from 'react';
import { GameScreenState, MissionConfig } from '../types/game';

interface GameOverModalProps {
  screenState: GameScreenState;
  mission: MissionConfig;
  hasNextMission: boolean;
  shrinesRemaining: number;
  shrinesTotal: number;
  beaconsRemaining?: number;
  beaconsTotal?: number;
  zonesPlayer?: number;
  zonesTotal?: number;
  squadAlive?: number;
  enemiesDefeated: number;
  collisionsTriggered: number;
  returnLabel?: string;
  onResume: () => void;
  onPlayAgain: () => void;
  onNextMission: () => void;
  onReturnToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  screenState,
  mission,
  hasNextMission,
  shrinesRemaining,
  shrinesTotal,
  beaconsRemaining = 0,
  beaconsTotal = 0,
  zonesPlayer = 0,
  zonesTotal = 3,
  squadAlive = 0,
  enemiesDefeated,
  collisionsTriggered,
  returnLabel = 'Title Menu',
  onResume,
  onPlayAgain,
  onNextMission,
  onReturnToTitle,
}) => {
  if (
    screenState !== 'PAUSED' &&
    screenState !== 'VICTORY' &&
    screenState !== 'DEFEAT'
  ) {
    return null;
  }

  const isVictory = screenState === 'VICTORY';
  const isDefeat = screenState === 'DEFEAT';
  const opType = mission.operationType ?? 'DEFENSE';

  const modalTitle =
    screenState === 'PAUSED'
      ? 'Operation Paused'
      : opType === 'ASSAULT'
      ? isVictory
        ? 'Outpost Shattered'
        : 'Strike Repelled'
      : opType === 'CAPTURE_FLAG'
      ? isVictory
        ? 'Vault Core Extracted'
        : 'Heist Intercepted'
      : opType === 'ZONE_CONTROL'
      ? isVictory
        ? 'Zones Locked'
        : 'Relay Control Lost'
      : opType === 'BATTLE_ROYALE'
      ? isVictory
        ? 'Crucible Champions'
        : 'Overwhelmed in the Ring'
      : isVictory
      ? 'Sanctuary Secured'
      : 'Sanctuary Lost';

  const modalCopy =
    screenState === 'PAUSED'
      ? 'Review your tactical position or restart the current sector.'
      : opType === 'ASSAULT'
      ? isVictory
        ? 'Every Enemy Relay Beacon has been destroyed and the territory is yours to claim.'
        : 'Your squad fell or the strike clock ran out before all Beacons could be shattered.'
      : opType === 'CAPTURE_FLAG'
      ? isVictory
        ? 'Your squad secured the stolen Sunpetal Core and extracted safely past clan defenders.'
        : 'Your squad fell or the clock expired before the Vault Core reached an Extraction Pad.'
      : opType === 'ZONE_CONTROL'
      ? isVictory
        ? 'Your constructs seized dominance across Zones A, B, and C, severing rival supply relays.'
        : 'Enemy forces held equal or greater relay control when the clock expired.'
      : opType === 'BATTLE_ROYALE'
      ? isVictory
        ? 'Every rival construct was dismantled inside the collapsing Abyssal Storm Ring.'
        : 'Your squad fell to rivals or the Abyssal Storm before the Crucible could be cleared.'
      : isVictory
      ? 'All feral constructs have been repelled and the Sunpetal Plinths remain standing.'
      : 'All Sanctuary Plinths or squad constructs fell to the feral assault.';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 shadow-lg">
        <div className="text-xs font-mono text-slate-500 mb-1">
          {mission.sectorCode} · {mission.title}
        </div>

        <h2 className="font-display text-2xl font-bold text-slate-900">
          {modalTitle}
        </h2>

        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          {modalCopy}
        </p>

        {(isVictory || isDefeat) && (
          <div className="mt-5 py-4 border-y border-slate-200 grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-xl font-mono font-bold tabular-nums text-slate-900">
                {opType === 'ASSAULT'
                  ? `${Math.max(0, beaconsTotal - beaconsRemaining)}/${beaconsTotal}`
                  : opType === 'CAPTURE_FLAG'
                  ? isVictory
                    ? '1/1'
                    : '0/1'
                  : opType === 'ZONE_CONTROL'
                  ? `${zonesPlayer}/${zonesTotal}`
                  : opType === 'BATTLE_ROYALE'
                  ? `${squadAlive}/3`
                  : `${shrinesRemaining}/${shrinesTotal}`}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {opType === 'ASSAULT'
                  ? 'Beacons'
                  : opType === 'CAPTURE_FLAG'
                  ? 'Vault Core'
                  : opType === 'ZONE_CONTROL'
                  ? 'Zones Held'
                  : opType === 'BATTLE_ROYALE'
                  ? 'Survivors'
                  : 'Plinths Saved'}
              </div>
            </div>
            <div>
              <div className="text-xl font-mono font-bold tabular-nums text-slate-900">
                {enemiesDefeated}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Foes Cleared</div>
            </div>
            <div>
              <div className="text-xl font-mono font-bold tabular-nums text-[#ea580c]">
                {collisionsTriggered}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Collisions</div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onReturnToTitle}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            {returnLabel}
          </button>

          {screenState === 'PAUSED' ? (
            <>
              <button
                type="button"
                onClick={onPlayAgain}
                className="px-4 py-2 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Restart Mission
              </button>
              <button
                type="button"
                onClick={onResume}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Resume
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onPlayAgain}
                className="px-4 py-2 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Play Again
              </button>
              {isVictory && hasNextMission && (
                <button
                  type="button"
                  onClick={onNextMission}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Next Sector
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
