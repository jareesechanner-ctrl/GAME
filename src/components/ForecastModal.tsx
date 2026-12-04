import React, { useEffect, useState } from 'react';
import { Minus, Plus, AlertTriangle, Sparkles } from 'lucide-react';
import { OperationType, Tile, Unit } from '../types/game';
import { getUnitAt } from '../utils/tactics';

interface ForecastModalProps {
  open: boolean;
  turn: number;
  tiles: Tile[][];
  units: Unit[];
  currentPlinthHp: number;
  maxPlinthHp: number;
  currentEnemies: number;
  currentEp: number;
  operationType?: OperationType;
  isAssault?: boolean;
  onCancel: () => void;
  onSkipForecast: () => void;
  onConfirmWager: (predictedPlinthHp: number, predictedEnemiesRemaining: number) => void;
}

function coord(x: number, y: number): string {
  return `${String.fromCharCode(65 + x)}${y + 1}`;
}

export const ForecastModal: React.FC<ForecastModalProps> = ({
  open,
  turn,
  tiles,
  units,
  currentPlinthHp,
  maxPlinthHp,
  currentEnemies,
  currentEp,
  operationType = 'DEFENSE',
  isAssault = false,
  onCancel,
  onSkipForecast,
  onConfirmWager,
}) => {
  const [predPlinthHp, setPredPlinthHp] = useState<number>(currentPlinthHp);
  const [predEnemies, setPredEnemies] = useState<number>(currentEnemies);

  useEffect(() => {
    if (open) {
      setPredPlinthHp(currentPlinthHp);
      setPredEnemies(currentEnemies);
    }
  }, [open, currentPlinthHp, currentEnemies]);

  if (!open) return null;

  // Build transparent breakdown of every active enemy telegraph so the player has full information!
  const activeThreats = units
    .filter((u) => u.faction === 'ENEMY' && u.hp > 0)
    .map((enemy) => {
      if (!enemy.intent) {
        return {
          id: enemy.id,
          text: `${enemy.name} (${coord(enemy.x, enemy.y)}): No attack telegraphed this turn.`,
          tone: 'neutral' as const,
        };
      }
      const { targetX, targetY, damage, label } = enemy.intent;
      if (
        targetY < 0 ||
        targetY >= tiles.length ||
        targetX < 0 ||
        targetX >= (tiles[0]?.length ?? 8)
      ) {
        return {
          id: enemy.id,
          text: `${enemy.name} (${coord(enemy.x, enemy.y)}) ${label} → Off-board (Misses!).`,
          tone: 'safe' as const,
        };
      }
      const tile = tiles[targetY][targetX];
      const occupant = getUnitAt(units, targetX, targetY);

      if (tile.terrain === 'SHRINE' && (tile.shrineHp ?? 0) > 0) {
        return {
          id: enemy.id,
          text: `${enemy.name} (${coord(enemy.x, enemy.y)}) ${label} → Plinth ${coord(
            targetX,
            targetY
          )} (${tile.shrineShielded ? 'Shielded — 0 dmg' : `${damage} dmg to Plinth`})`,
          tone: tile.shrineShielded ? ('safe' as const) : ('danger' as const),
        };
      }
      if (tile.terrain === 'VOLATILE_POD') {
        return {
          id: enemy.id,
          text: `${enemy.name} (${coord(enemy.x, enemy.y)}) ${label} → Volatile Pod ${coord(
            targetX,
            targetY
          )} (Triggers + chain blast!)`,
          tone: 'warn' as const,
        };
      }
      if (occupant) {
        const cover = tile.terrain === 'BLOSSOM' ? 1 : 0;
        const estDmg = occupant.shielded
          ? 0
          : Math.max(1, damage - occupant.armor - cover);
        return {
          id: enemy.id,
          text: `${enemy.name} (${coord(enemy.x, enemy.y)}) ${label} → ${occupant.name} (${coord(
            targetX,
            targetY
          )}) (${occupant.shielded ? 'Shielded — 0 dmg' : `${estDmg} dmg`}${
            occupant.faction === 'ENEMY' && estDmg >= occupant.hp ? ' · Fatal crossfire!' : ''
          })`,
          tone: occupant.faction === 'ENEMY' ? ('safe' as const) : ('warn' as const),
        };
      }
      return {
        id: enemy.id,
        text: `${enemy.name} (${coord(enemy.x, enemy.y)}) ${label} → Empty ${coord(
          targetX,
          targetY
        )} (Whiffs — 0 dmg)`,
        tone: 'safe' as const,
      };
    });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Turn resolution and optional forecast wager"
    >
      <div className="w-full max-w-lg bg-[#faf6f0] border border-slate-300 rounded-xl p-6 shadow-xl my-6">
        <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 mb-1">
          <span>End of Turn {turn}</span>
          <span>Current EP: {currentEp}</span>
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Resolve Enemy Turn (Optional Forecast Wager)
        </h2>
        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
          Review the enemy strike breakdown below. You can resolve the turn normally, or lock
          in a Forecast Wager: an <strong>exact match earns +1 Bonus EP</strong> next turn,
          while an incorrect prediction costs <strong>-1 EP</strong>.
        </p>

        {/* Full Enemy Intent Breakdown */}
        <div className="mt-4 bg-white border border-slate-200 rounded-lg p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 mb-1">
            <AlertTriangle className="w-3.5 h-3.5 text-[#ea580c]" />
            <span>Telegraphed Enemy Strikes This Resolution</span>
          </div>
          {activeThreats.length === 0 ? (
            <p className="text-xs text-slate-500">No active enemies on the board.</p>
          ) : (
            <ul className="space-y-1 text-xs leading-snug">
              {activeThreats.map((item) => (
                <li
                  key={item.id}
                  className={
                    item.tone === 'danger'
                      ? 'text-[#b91c1c] font-medium'
                      : item.tone === 'warn'
                      ? 'text-[#b45309]'
                      : item.tone === 'safe'
                      ? 'text-[#1b4332]'
                      : 'text-slate-600'
                  }
                >
                  • {item.text}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Steppers for Optional Forecast Wager */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                {operationType === 'ASSAULT' || isAssault
                  ? 'Beacon HP After'
                  : operationType === 'ZONE_CONTROL'
                  ? 'Squad Zones After'
                  : operationType === 'ESCORT_CONVOY'
                  ? 'Convoy HP After'
                  : operationType === 'CAPTURE_FLAG' || operationType === 'BATTLE_ROYALE'
                  ? 'Squad HP After'
                  : 'Plinth HP After'}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-slate-500">
                Now: {currentPlinthHp}/{maxPlinthHp}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPredPlinthHp((v) => Math.max(0, v - 1))}
                aria-label="Decrease predicted metric"
                className="w-8 h-8 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center font-mono text-base font-bold tabular-nums text-slate-900">
                {predPlinthHp}
              </span>
              <button
                type="button"
                onClick={() => setPredPlinthHp((v) => Math.min(maxPlinthHp, v + 1))}
                aria-label="Increase predicted metric"
                className="w-8 h-8 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Foes Left After
              </div>
              <div className="text-[11px] font-mono tabular-nums text-slate-500">
                Now: {currentEnemies}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPredEnemies((v) => Math.max(0, v - 1))}
                aria-label="Decrease predicted enemies"
                className="w-8 h-8 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center font-mono text-base font-bold tabular-nums text-slate-900">
                {predEnemies}
              </span>
              <button
                type="button"
                onClick={() => setPredEnemies((v) => Math.min(12, v + 1))}
                aria-label="Increase predicted enemies"
                className="w-8 h-8 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Back to Board
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSkipForecast}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              End Turn (No Wager)
            </button>
            <button
              type="button"
              onClick={() => onConfirmWager(predPlinthHp, predEnemies)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Wager Forecast (+1 / -1 EP)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
