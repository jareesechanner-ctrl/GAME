import React from 'react';
import {
  Shield,
  BoxSelect,
  RotateCcw,
  ArrowRight,
  Move,
  Flame,
  Sprout,
} from 'lucide-react';
import { OperationType, PrebasePlan } from '../types/game';

export type PrebaseTool =
  | 'DEPLOY'
  | 'SHIELD'
  | 'MONOLITH'
  | 'EMBER_MINE'
  | 'ROOT_SNARE';

interface PrebaseSetupPanelProps {
  plan: PrebasePlan;
  operationType?: OperationType;
  hasShrines?: boolean;
  activeTool: PrebaseTool;
  selectedDeployUnitId: string | null;
  selectedDeployUnitName: string | null;
  onSelectTool: (tool: PrebaseTool) => void;
  onResetPlan: () => void;
  onConfirmDeployment: () => void;
}

const DOCTRINE_LABELS: Record<string, string> = {
  AMBUSH_MINES: 'Trap Sabotage (+2 Prep Pts)',
  VANGUARD_SURGE: 'Vanguard Surge (+1 EP & +1 Move Turn 1)',
  SABOTAGE_VOLLEY: 'Breach Salvo (Beacons -1 HP & Lead Marked)',
};

export const PrebaseSetupPanel: React.FC<PrebaseSetupPanelProps> = ({
  plan,
  operationType = 'DEFENSE',
  hasShrines = true,
  activeTool,
  selectedDeployUnitId,
  selectedDeployUnitName,
  onSelectTool,
  onResetPlan,
  onConfirmDeployment,
}) => {
  const remainingFp = plan.fortificationBudget - plan.spentPoints;
  const monolithCount = plan.monolithCoords.length;
  const mineCount = plan.emberMineCoords.length;
  const snareCount = plan.rootSnareCoords.length;
  const isAssault = operationType === 'ASSAULT';

  const modeTagByOp: Record<OperationType, string> = {
    DEFENSE: 'Prebase Defense & Trap Setup',
    ASSAULT: 'Offensive Strike Prep',
    CAPTURE_FLAG: 'Vault Heist Prep',
    ZONE_CONTROL: 'Zone Control A·B·C Prep',
    BATTLE_ROYALE: 'Crucible Ring Prep',
    ESCORT_CONVOY: 'Convoy Escort & Bridge Prep',
  };

  const titleByOp: Record<OperationType, string> = {
    DEFENSE: 'Fortify, Set Traps & Deploy',
    ASSAULT: 'Set Traps & Squad Line',
    CAPTURE_FLAG: 'Stage Runners & Escape Traps',
    ZONE_CONTROL: 'Trap Relays & Assign Lanes',
    BATTLE_ROYALE: 'Set Choke Traps & Deploy',
    ESCORT_CONVOY: 'Set Road Traps & Stage Escort',
  };

  return (
    <aside className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
      <div>
        <div
          className={`text-xs font-mono font-semibold ${
            isAssault || operationType === 'BATTLE_ROYALE'
              ? 'text-[#b91c1c]'
              : operationType === 'ZONE_CONTROL'
              ? 'text-[#1d4ed8]'
              : 'text-[#1b4332]'
          }`}
        >
          {modeTagByOp[operationType]}
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
          {titleByOp[operationType]}
        </h2>
        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
          Choose a tool below, then click highlighted tiles on the grid. Click any placed
          fortification or trap again to refund its points.
        </p>
        {isAssault && plan.strikeDoctrine && (
          <div className="mt-2 text-xs font-medium text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] rounded-lg px-2.5 py-1.5">
            Active Doctrine: {DOCTRINE_LABELS[plan.strikeDoctrine]}
          </div>
        )}
      </div>

      {/* Fortification Budget */}
      <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          {operationType === 'DEFENSE' ? 'Fortification Points' : 'Tactical Prep Points'}
        </span>
        <span className="text-lg font-mono font-bold tabular-nums text-[#ea580c]">
          {remainingFp} / {plan.fortificationBudget}
        </span>
      </div>

      {/* Placement Tools */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => onSelectTool('DEPLOY')}
          className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
            activeTool === 'DEPLOY'
              ? 'border-[#3b7197] bg-[#f0f9ff] ring-1 ring-[#3b7197]'
              : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
            <span className="inline-flex items-center gap-1.5">
              <Move className="w-4 h-4 text-[#3b7197]" />
              Reposition Squad
            </span>
            <span className="text-xs font-mono text-slate-500">Free</span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            {selectedDeployUnitId && selectedDeployUnitName
              ? `Selected: ${selectedDeployUnitName}. Click any blue tile in Columns A–C.`
              : 'Click any squad construct, then click a blue tile in Columns A–C.'}
          </p>
        </button>

        {hasShrines && (
          <button
            type="button"
            onClick={() => onSelectTool('SHIELD')}
            className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
              activeTool === 'SHIELD'
                ? 'border-[#059669] bg-[#ecfdf5] ring-1 ring-[#059669]'
                : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
              <span className="inline-flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#059669]" />
                Plinth Shield ({plan.shieldedShrineCoords.length} placed)
              </span>
              <span className="text-xs font-mono text-slate-600">1 FP</span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Click a green-highlighted Sanctuary Plinth to shield it.
            </p>
          </button>
        )}

        <button
          type="button"
          onClick={() => onSelectTool('EMBER_MINE')}
          className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
            activeTool === 'EMBER_MINE'
              ? 'border-[#dc2626] bg-[#fef2f2] ring-1 ring-[#dc2626]'
              : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#dc2626]" />
              Ember Mine Trap ({mineCount}/3)
            </span>
            <span className="text-xs font-mono text-slate-600">1 FP</span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Set in Columns B–F. Deals 3 armor-piercing dmg + Mark when stepped or pushed on.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTool('ROOT_SNARE')}
          className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
            activeTool === 'ROOT_SNARE'
              ? 'border-[#1b4332] bg-[#ecfdf5] ring-1 ring-[#1b4332]'
              : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
            <span className="inline-flex items-center gap-1.5">
              <Sprout className="w-4 h-4 text-[#1b4332]" />
              Sunpetal Snare Trap ({snareCount}/3)
            </span>
            <span className="text-xs font-mono text-slate-600">1 FP</span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Set in Columns B–F. Deals 1 dmg, roots foe, and cancels their attack!
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTool('MONOLITH')}
          className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
            activeTool === 'MONOLITH'
              ? 'border-[#ea580c] bg-[#fff7ed] ring-1 ring-[#ea580c]'
              : 'border-slate-200 bg-[#f8fafc] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
            <span className="inline-flex items-center gap-1.5">
              <BoxSelect className="w-4 h-4 text-[#b45309]" />
              Monolith Seed ({monolithCount}/2)
            </span>
            <span className="text-xs font-mono text-slate-600">2 FP</span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Raise a stone pillar (+2 collision dmg) on any orange-highlighted open tile.
          </p>
        </button>
      </div>

      {/* Actions */}
      <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onResetPlan}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All
        </button>
        <button
          type="button"
          onClick={onConfirmDeployment}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors cursor-pointer ${
            isAssault
              ? 'bg-[#b91c1c] hover:bg-[#991b1b]'
              : 'bg-[#1b4332] hover:bg-[#143326]'
          }`}
        >
          <span>{isAssault ? 'Launch Strike' : 'Begin Battle'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
