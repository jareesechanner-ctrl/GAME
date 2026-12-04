import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Lightbulb,
  Shield,
  Swords,
  Users,
  Wheat,
  Zap,
} from 'lucide-react';
import {
  Chapter1CommandOptionSpec,
  CHAPTER_1_COMMAND_OPTIONS,
  CHAPTER_1_LESSONS,
  CLAN_TRADE_LEDGER,
  ClanTradePartnerSpec,
  CommandSection,
  SUNPETAL_HERITAGE_STORY,
  getVillagerHappinessMeta,
} from '../data/settlement';
import {
  ClanId,
  CompanionRecord,
  SettlementSupplyState,
  TerritoryNode,
} from '../types/game';
import { LIORA_PORTRAIT, MAREN_PORTRAIT, UNIT_PORTRAITS } from '../data/portraits';
import { ClanEmblem } from './ClanEmblem';
import {
  getClanMilestoneMeta,
  getClanMilestoneTradeOffer,
} from '../data/clanRelations';

export type HQSectionTab = 'DIAGNOSTICS' | 'COMMANDS' | 'HERITAGE' | 'RAID';

interface ChapterOneHQViewProps {
  season: number;
  sunpetals: number;
  shards: number;
  settlement: SettlementSupplyState;
  territories: TerritoryNode[];
  clanFavor: Record<ClanId, number>;
  kennel: CompanionRecord[];
  deployedIds: string[];
  initialTab?: HQSectionTab;
  onExecuteCommand: (option: Chapter1CommandOptionSpec) => void;
  onExecuteTrade: (partner: ClanTradePartnerSpec) => void;
  onOpenBasinMap: (focusTerritoryId?: string) => void;
  onOpenWillowsEnd: () => void;
  onOpenRaidPrep: (territoryId: string) => void;
  resolvedTerritoryRequests: Record<string, string>;
}

const SECTION_META: Record<
  CommandSection,
  { title: string; subtitle: string; badge: string }
> = {
  QUESTIONS: {
    title: '01. Questions & Inspection',
    subtitle: 'Find where grain, charge, and trust are leaking before spending emergency reserves.',
    badge: 'Diagnostic',
  },
  DEFENSES: {
    title: '02. Village Defenses & Leak Repairs',
    subtitle: 'Fix root drains and brace the east perimeter before Cinder raids hit.',
    badge: 'Protect',
  },
  ASSIGNMENTS: {
    title: '03. Field & Press Assignments',
    subtitle: 'Commit scarce Hands to pressing trade Amber or healing wounded villagers.',
    badge: 'Opportunity Cost',
  },
};

export const ChapterOneHQView: React.FC<ChapterOneHQViewProps> = ({
  sunpetals,
  shards,
  settlement,
  territories,
  clanFavor,
  kennel,
  deployedIds,
  initialTab = 'DIAGNOSTICS',
  onExecuteCommand,
  onExecuteTrade,
  onOpenBasinMap,
  onOpenWillowsEnd,
  onOpenRaidPrep,
  resolvedTerritoryRequests,
}) => {
  const [activeTab, setActiveTab] = useState<HQSectionTab>(initialTab);
  const [hoveredCmdId, setHoveredCmdId] = useState<string | null>(null);
  const [lastCmdNote, setLastCmdNote] = useState<string | null>(null);

  const grainNet =
    settlement.granaryHarvest - settlement.granaryLoss - settlement.granaryDemand;
  const resNet =
    settlement.conduitGenerated - settlement.conduitLoss - settlement.conduitDemand;
  const freeHands = Math.max(
    0,
    settlement.totalHands - settlement.assignedHands - settlement.injuredHands
  );
  const happyMeta = getVillagerHappinessMeta(settlement.villagerHappiness);

  const hoveredCmd = hoveredCmdId
    ? CHAPTER_1_COMMAND_OPTIONS.find((c) => c.id === hoveredCmdId) ?? null
    : null;

  // Live Forecast calculation (current net + previewed command effect)
  const previewGrainAfter =
    settlement.grain + grainNet + (hoveredCmd ? hoveredCmd.grainDelta - hoveredCmd.granaryLossDelta : 0);
  const previewResAfter =
    settlement.resonance + resNet + (hoveredCmd ? hoveredCmd.resonanceDelta - hoveredCmd.conduitLossDelta : 0);
  const previewHandsAfter = Math.max(
    0,
    freeHands - (hoveredCmd?.handsCost ?? 0) + (hoveredCmd?.healsInjuredHands ?? 0)
  );

  // Build 6-period chart geometry (viewBox 560 x 190)
  const periods = settlement.history6Periods;
  const maxVal = 90;
  const chartW = 560;
  const chartH = 180;
  const padX = 42;
  const padY = 20;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;
  const xStep = periods.length > 1 ? plotW / (periods.length - 1) : plotW;

  const grainPoints = periods
    .map((p, i) => {
      const x = padX + i * xStep;
      const y = padY + plotH - (Math.max(0, Math.min(maxVal, p.grainStock)) / maxVal) * plotH;
      return `${x},${y}`;
    })
    .join(' ');
  const resPoints = periods
    .map((p, i) => {
      const x = padX + i * xStep;
      const y = padY + plotH - (Math.max(0, Math.min(maxVal, p.resonanceCharge)) / maxVal) * plotH;
      return `${x},${y}`;
    })
    .join(' ');

  const canAffordCommand = (cmd: Chapter1CommandOptionSpec): boolean => {
    if (settlement.completedCommandIds.includes(cmd.id)) return false;
    if (freeHands < cmd.handsCost) return false;
    if (cmd.sunpetalsDelta < 0 && sunpetals < Math.abs(cmd.sunpetalsDelta)) return false;
    if (cmd.shardsDelta < 0 && shards < Math.abs(cmd.shardsDelta)) return false;
    if (cmd.amberDelta < 0 && settlement.amberStock < Math.abs(cmd.amberDelta)) return false;
    if (cmd.grainDelta < 0 && settlement.grain < Math.abs(cmd.grainDelta)) return false;
    if (cmd.resonanceDelta < 0 && settlement.resonance < Math.abs(cmd.resonanceDelta)) return false;
    return true;
  };

  const deployedSquad = kennel.filter((c) => deployedIds.includes(c.id));
  const raidTargetTerritory =
    territories.find((t) => t.id === 't-ember-steppe') ?? territories[1];
  const raidStoryAnswered = Boolean(
    raidTargetTerritory && resolvedTerritoryRequests[raidTargetTerritory.id]
  );

  return (
    <section className="space-y-5">
      {/* HQ Header & Sub-Navigation */}
      <div className="bg-white border border-slate-300 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono font-semibold text-[#1b4332]">
            Chapter 1 · The Failing Settlement &amp; Your First Command
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Willow&rsquo;s End Headquarters
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Emergency Shards can&rsquo;t feed a village on their own. Compare grain, resonance,
            village mood, and clan trade before committing hands to your first raid.
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/80 rounded-lg shrink-0"
          role="tablist"
          aria-label="Chapter 1 Headquarters sections"
        >
          {(
            [
              { id: 'DIAGNOSTICS' as HQSectionTab, label: 'Failing Settlement & Charts' },
              { id: 'COMMANDS' as HQSectionTab, label: 'Your First Command & Forecast' },
              { id: 'HERITAGE' as HQSectionTab, label: 'Clan Trade & Village Mood' },
              { id: 'RAID' as HQSectionTab, label: 'Cinder Raid Briefing' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: THE FAILING SETTLEMENT — GRANARY TALLY, LIORA'S READINGS, 6-PERIOD CHART */}
      {activeTab === 'DIAGNOSTICS' && (
        <div className="space-y-5">
          {/* Emergency vs Regular Supplies Comparison Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-300 rounded-xl p-4 space-y-2">
              <div className="text-xs font-mono font-semibold text-[#1b4332]">
                Regular Village Supplies (Daily Survival)
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center font-mono tabular-nums">
                <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                  <div className="text-lg font-bold text-slate-900">{settlement.grain}</div>
                  <div className="text-[11px] text-slate-600">Grain Sacks</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                  <div className="text-lg font-bold text-[#0d9488]">{settlement.resonance}</div>
                  <div className="text-[11px] text-slate-600">Conduit Charge</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                  <div className="text-lg font-bold text-[#b45309]">{settlement.amberStock}</div>
                  <div className="text-[11px] text-slate-600">Trade Amber</div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-300 rounded-xl p-4 space-y-2">
              <div className="text-xs font-mono font-semibold text-[#b45309]">
                Emergency War Supplies (Crisis Reserve)
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-center font-mono tabular-nums">
                <div className="p-2.5 rounded-lg bg-[#fffbeb] border border-[#fde68a]">
                  <div className="text-lg font-bold text-[#b45309]">{sunpetals}</div>
                  <div className="text-[11px] text-slate-700">Sunpetals (Build &amp; Fortify)</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#eff6ff] border border-[#bfdbfe]">
                  <div className="text-lg font-bold text-[#3b7197]">{shards}</div>
                  <div className="text-[11px] text-slate-700">Recon Shards (Intel &amp; Diplomacy)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Granary Tally + Liora's Resonance Readings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Maren's Granary Tally */}
            <article className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
              <div className="flex items-start gap-3 pb-3 border-b border-slate-200">
                <img
                  src={MAREN_PORTRAIT}
                  alt="Steward Maren holding granary tally"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover object-top border border-slate-300 bg-[#faf6f0] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#b45309]">
                      Maren&rsquo;s Granary Tally
                    </span>
                    <span
                      className={`text-xs font-mono font-bold tabular-nums ${
                        grainNet < 0 ? 'text-[#b91c1c]' : 'text-[#1b4332]'
                      }`}
                    >
                      Net {grainNet >= 0 ? `+${grainNet}` : grainNet} / period
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Food Harvest vs. Storage Rot vs. Demand
                  </h3>
                </div>
              </div>

              <div className="space-y-2.5 font-mono text-xs tabular-nums">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Terrace Harvest Inflow</span>
                    <span className="font-bold text-[#1b4332]">+{settlement.granaryHarvest} sacks</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-[#1b4332]"
                      style={{ width: `${Math.min(100, (settlement.granaryHarvest / 60) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Cellar Damp &amp; Storage Loss</span>
                    <span className="font-bold text-[#b91c1c]">-{settlement.granaryLoss} sacks</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-[#ea580c]"
                      style={{ width: `${Math.min(100, (settlement.granaryLoss / 60) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Village &amp; Watch Food Demand</span>
                    <span className="font-bold text-slate-800">-{settlement.granaryDemand} sacks</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-slate-600"
                      style={{ width: `${Math.min(100, (settlement.granaryDemand / 60) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 bg-[#faf6f0] border border-slate-200 rounded-lg p-3 leading-relaxed">
                Notice the bottleneck: fields are still yielding {settlement.granaryHarvest} sacks,
                yet {settlement.granaryLoss} sacks spoil under wet west floorboards every period.
                Only {Math.max(1, Math.floor(settlement.grain / Math.max(1, Math.abs(grainNet))))} periods of reserve remain unless sealed or traded.
              </p>
            </article>

            {/* Liora's Resonance Readings */}
            <article className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
              <div className="flex items-start gap-3 pb-3 border-b border-slate-200">
                <img
                  src={LIORA_PORTRAIT}
                  alt="Conduit Keeper Liora checking resonance crystal"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover object-top border border-slate-300 bg-[#faf6f0] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#0d9488]">
                      Liora&rsquo;s Conduit Readings
                    </span>
                    <span
                      className={`text-xs font-mono font-bold tabular-nums ${
                        resNet < 0 ? 'text-[#b91c1c]' : 'text-[#1b4332]'
                      }`}
                    >
                      Net {resNet >= 0 ? `+${resNet}` : resNet} / period
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Generation vs. Line Loss vs. Demand
                  </h3>
                </div>
              </div>

              <div className="space-y-2.5 font-mono text-xs tabular-nums">
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Taproot Plinth Generation</span>
                    <span className="font-bold text-[#0d9488]">+{settlement.conduitGenerated} charge</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-[#0d9488]"
                      style={{ width: `${Math.min(100, (settlement.conduitGenerated / 50) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Transmission Line Loss (Ridge 2)</span>
                    <span className="font-bold text-[#b91c1c]">-{settlement.conduitLoss} charge</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-[#b91c1c]"
                      style={{ width: `${Math.min(100, (settlement.conduitLoss / 50) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Press Vats &amp; Gate Ward Demand</span>
                    <span className="font-bold text-slate-800">-{settlement.conduitDemand} charge</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-slate-600"
                      style={{ width: `${Math.min(100, (settlement.conduitDemand / 50) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 bg-[#faf6f0] border border-slate-200 rounded-lg p-3 leading-relaxed">
                Liora&rsquo;s brass calipers show the Spire itself is strong ({settlement.conduitGenerated} output),
                but {Math.round((settlement.conduitLoss / Math.max(1, settlement.conduitGenerated)) * 100)}% bleeds
                out at buried Ridge-2 joints—starving the Amber Sap Press.
              </p>
            </article>
          </div>

          {/* 6-Period Recorded Shortage Chart */}
          <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Recorded Shortage Chart · Last 6 Periods
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Tracked Granary Stock vs. Conduit Charge as leaks widened from P-5 to Now.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className="w-3 h-1 bg-[#b45309] inline-block" />
                  Grain Stock (Sacks)
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <span className="w-3 h-1 bg-[#0d9488] inline-block" />
                  Resonance Charge
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full min-w-[460px] max-h-[210px] bg-[#faf6f0] border border-slate-200 rounded-lg"
                role="img"
                aria-label="Six-period recorded shortage chart showing Grain Stock dropping from 76 to 34 and Resonance Charge dropping from 49 to 28"
              >
                {[20, 40, 60, 80].map((tick) => {
                  const y = padY + plotH - (tick / maxVal) * plotH;
                  return (
                    <g key={tick}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartW - padX}
                        y2={y}
                        stroke="#cbd5e1"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text
                        x={padX - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="#64748b"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                <polyline
                  fill="none"
                  stroke="#b45309"
                  strokeWidth="2.5"
                  points={grainPoints}
                />
                <polyline
                  fill="none"
                  stroke="#0d9488"
                  strokeWidth="2.5"
                  points={resPoints}
                />

                {periods.map((p, i) => {
                  const x = padX + i * xStep;
                  const gy =
                    padY + plotH - (Math.max(0, Math.min(maxVal, p.grainStock)) / maxVal) * plotH;
                  const ry =
                    padY +
                    plotH -
                    (Math.max(0, Math.min(maxVal, p.resonanceCharge)) / maxVal) * plotH;
                  return (
                    <g key={p.period}>
                      <circle cx={x} cy={gy} r="4" fill="#b45309" />
                      <text
                        x={x}
                        y={gy - 8}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#92400e"
                      >
                        {p.grainStock}
                      </text>
                      <circle cx={x} cy={ry} r="4" fill="#0d9488" />
                      <text
                        x={x}
                        y={ry + 14}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#0f766e"
                      >
                        {p.resonanceCharge}
                      </text>
                      <text
                        x={x}
                        y={chartH - 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="#334155"
                      >
                        {p.period}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-600">
                Inspect numbers first, then allocate hands in <strong className="text-slate-900">Your First Command</strong>.
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('COMMANDS')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg cursor-pointer"
              >
                <span>Open Your First Command &amp; Forecast</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: YOUR FIRST COMMAND — QUESTIONS, DEFENSES, ASSIGNMENTS + LIVE FORECAST */}
      {activeTab === 'COMMANDS' && (
        <div className="space-y-5">
          {/* Live Forecast Bar */}
          <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono font-semibold text-[#1b4332]">
                  Pre-Commit Settlement Forecast
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {hoveredCmd
                    ? `Previewing: ${hoveredCmd.title}`
                    : 'Hover or select a decision card below to forecast Grain, Resonance, and Labour'}
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                Completed: {settlement.completedCommandIds.length}/{CHAPTER_1_COMMAND_OPTIONS.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
              <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Wheat className="w-4 h-4 text-[#b45309]" />
                  Next-Period Grain
                </span>
                <span
                  className={`font-bold text-sm ${
                    previewGrainAfter < settlement.grain ? 'text-[#b91c1c]' : 'text-[#1b4332]'
                  }`}
                >
                  {settlement.grain} → {previewGrainAfter} sacks
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Zap className="w-4 h-4 text-[#0d9488]" />
                  Next-Period Resonance
                </span>
                <span
                  className={`font-bold text-sm ${
                    previewResAfter < settlement.resonance ? 'text-[#b91c1c]' : 'text-[#1b4332]'
                  }`}
                >
                  {settlement.resonance} → {previewResAfter} charge
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Users className="w-4 h-4 text-[#3b7197]" />
                  Available Labour
                </span>
                <span className="font-bold text-sm text-slate-900">
                  {freeHands} → {previewHandsAfter} Hands ({settlement.injuredHands} injured)
                </span>
              </div>
            </div>

            {lastCmdNote && (
              <div className="p-3 rounded-lg bg-[#f0fdf4] border border-[#86efac] text-xs text-[#1b4332]">
                {lastCmdNote}
              </div>
            )}
          </div>

          {/* 3 Distinct Sections: Questions, Defenses, Assignments */}
          {(['QUESTIONS', 'DEFENSES', 'ASSIGNMENTS'] as CommandSection[]).map((secKey) => {
            const meta = SECTION_META[secKey];
            const items = CHAPTER_1_COMMAND_OPTIONS.filter((c) => c.section === secKey);
            return (
              <div key={secKey} className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {meta.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">{meta.subtitle}</p>
                  </div>
                  <span className="text-xs font-mono text-slate-500">{meta.badge}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((cmd) => {
                    const done = settlement.completedCommandIds.includes(cmd.id);
                    const affordable = canAffordCommand(cmd);
                    return (
                      <article
                        key={cmd.id}
                        onMouseEnter={() => setHoveredCmdId(cmd.id)}
                        onMouseLeave={() => setHoveredCmdId(null)}
                        className={`bg-white border rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors ${
                          done
                            ? 'border-[#1b4332] bg-[#f0fdf4]/40'
                            : 'border-slate-300 hover:border-[#ea580c]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs font-mono">
                            <span className="text-[#1b4332] font-semibold">
                              Steward: {cmd.advisorName}
                            </span>
                            {done && (
                              <span className="inline-flex items-center gap-1 text-[#1b4332] font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Done
                              </span>
                            )}
                          </div>

                          <h4 className="font-display text-base font-bold text-slate-900">
                            {cmd.title}
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {cmd.promptSummary}
                          </p>

                          {/* Spend / Away / Gain Explicit Callouts */}
                          <div className="space-y-1.5 pt-2 border-t border-slate-200 text-[11px]">
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-slate-500 shrink-0">Spend:</span>
                              <span className="font-mono text-slate-900 text-right">
                                {cmd.spendLabel}
                              </span>
                            </div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-slate-500 shrink-0">Away:</span>
                              <span className="text-slate-700 text-right">{cmd.awayLabel}</span>
                            </div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-[#1b4332] shrink-0">Gain:</span>
                              <span className="text-[#1b4332] font-medium text-right">
                                {cmd.gainLabel}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={done || !affordable}
                          onClick={() => {
                            onExecuteCommand(cmd);
                            setLastCmdNote(cmd.outcomeNarrative);
                          }}
                          className={`w-full py-2 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            done
                              ? 'bg-[#f0fdf4] text-[#1b4332] border border-[#bbf7d0]'
                              : affordable
                              ? 'bg-[#1b4332] text-white hover:bg-[#143326]'
                              : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                          }`}
                        >
                          {done
                            ? 'Completed'
                            : !affordable
                            ? 'Insufficient Hands / Supplies'
                            : 'Commit Decision'}
                        </button>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Organic Chapter 1 Lessons Learned Panel (Right Here Instead of Detouring to Academy) */}
          <div className="bg-white border border-slate-300 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#ea580c] shrink-0" />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Models Taught Naturally in Chapter 1 (Through Living Village Play)
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {settlement.chapter1LessonsUnlocked.length}/3 Discovered in Willow&rsquo;s End
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CHAPTER_1_LESSONS.map((lesson) => {
                const unlocked = settlement.chapter1LessonsUnlocked.includes(lesson.id);
                return (
                  <article
                    key={lesson.id}
                    className={`p-4 rounded-xl border space-y-2 ${
                      unlocked
                        ? 'bg-[#f0fdf4] border-[#86efac]'
                        : 'bg-[#faf6f0] border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className={unlocked ? 'text-[#1b4332] font-bold' : 'text-slate-500'}>
                        {lesson.modelName}
                      </span>
                      <span className="text-slate-500">
                        {unlocked ? 'Practiced' : 'Unlocks in Ch.1'}
                      </span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      {lesson.title}
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {lesson.plainTakeaway}
                    </p>
                    <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
                      Triggered via: {lesson.whereYouLearnedIt}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CLAN HERITAGE, TRADE ECONOMY & VILLAGER HAPPINESS */}
      {activeTab === 'HERITAGE' && (
        <div className="space-y-5">
          {/* Heritage Story & Villager Happiness Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-slate-300 rounded-xl p-5 space-y-3">
              <div className="text-xs font-mono font-semibold text-[#1b4332]">
                Four Generations of Sunpetal Kin
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                What Our Clan Produces &amp; How We Survived Since Before Your Parents
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {SUNPETAL_HERITAGE_STORY.generationsSummary}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {SUNPETAL_HERITAGE_STORY.howWeMakeMoney}
              </p>
              <div className="p-3.5 rounded-lg bg-[#faf6f0] border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Supplies vs. Emergency War Stock: </strong>
                {SUNPETAL_HERITAGE_STORY.emergencyVsRegularNote}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-300 rounded-xl p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-[#3b7197]">
                    People You Serve · Willow&rsquo;s End
                  </span>
                  <span className={`text-sm font-mono font-bold tabular-nums ${happyMeta.toneClass}`}>
                    {settlement.villagerHappiness}%
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {happyMeta.label}
                </h3>
                <div className="h-2.5 bg-slate-200 rounded-xs overflow-hidden">
                  <div
                    className="h-full bg-[#1b4332] transition-all duration-200"
                    style={{ width: `${Math.min(100, settlement.villagerHappiness)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 italic leading-relaxed">
                  {happyMeta.quote}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono tabular-nums">
                  <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                    <div className="font-bold text-slate-900">
                      {grainNet >= 0 ? 'Bread Secure' : 'Granary Deficit'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {settlement.grain} sacks left
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#faf6f0] border border-slate-200">
                    <div className="font-bold text-slate-900">
                      {settlement.injuredHands} Wounded Hands
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {freeHands} healthy to assign
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenWillowsEnd}
                className="w-full py-2 px-3 text-xs font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Walk Willow&rsquo;s End Village Map
              </button>
            </div>
          </div>

          {/* Interactive Caravan Trade Contracts */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Basin Trade Partners · Dispatch Sunpetal Amber Caravans
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Current Amber Stock at Press: <strong className="font-mono text-slate-900">{settlement.amberStock} Cakes</strong> (Press more in Your First Command)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CLAN_TRADE_LEDGER.map((partner) => {
                const curFavor = clanFavor[partner.clanId] ?? 0;
                const meta = getClanMilestoneMeta(0, curFavor, true);
                const liveOffer = getClanMilestoneTradeOffer(partner.clanId, meta.milestone);
                const traded =
                  settlement.caravanContractsDone.includes(partner.id) ||
                  settlement.caravanContractsDone.includes(liveOffer.id);
                const canAfford = settlement.amberStock >= liveOffer.amberCost;
                const syncedPartner: ClanTradePartnerSpec = {
                  ...partner,
                  id: liveOffer.id,
                  amberCost: liveOffer.amberCost,
                  grainGain: liveOffer.grainGain,
                  resonanceGain: liveOffer.resonanceGain,
                  sunpetalsGain: liveOffer.sunpetalsGain,
                  shardsGain: liveOffer.shardsGain,
                  favorGain: liveOffer.favorGain,
                  happinessGain: liveOffer.happinessGain,
                };
                return (
                  <article
                    key={partner.id}
                    className="bg-white border border-slate-300 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                        <div className="flex items-center gap-2 min-w-0">
                          <ClanEmblem clanId={partner.clanId} className="w-6 h-6 shrink-0" />
                          <div className="min-w-0">
                            <h4 className="font-display text-base font-bold text-slate-900 truncate">
                              {partner.clanName}
                            </h4>
                            <div className="text-[11px] font-mono">
                              <span className={`font-semibold ${meta.toneClass}`}>
                                {meta.label}
                              </span>
                              <span className="text-slate-500">
                                {meta.nextMilestoneLabel
                                  ? ` · ${meta.progressToNextPct}% to ${meta.nextMilestoneLabel}`
                                  : ' · Peak Accord'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="h-1.5 bg-slate-200 rounded-xs overflow-hidden">
                        <div
                          className="h-full transition-all duration-200"
                          style={{
                            width: `${meta.progressToNextPct}%`,
                            backgroundColor: meta.fillColor,
                          }}
                        />
                      </div>

                      <div className="text-xs space-y-1.5">
                        <div>
                          <span className="font-semibold text-slate-500">They buy from us: </span>
                          <span className="text-slate-900">{liveOffer.whatTheyWant}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-[#1b4332]">They ship back: </span>
                          <span className="text-[#1b4332] font-medium">{liveOffer.whatWeGet}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 pt-1 leading-relaxed">
                          {partner.historicTie}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={traded || !canAfford}
                      onClick={() => onExecuteTrade(syncedPartner)}
                      className={`w-full py-2 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        traded
                          ? 'bg-[#f0fdf4] text-[#1b4332] border border-[#bbf7d0]'
                          : canAfford
                          ? 'bg-[#b45309] text-white hover:bg-[#92400e]'
                          : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                      }`}
                    >
                      {traded
                        ? 'Seasonal Caravan Completed'
                        : canAfford
                        ? `Trade ${liveOffer.amberCost} Amber Cakes`
                        : `Need ${liveOffer.amberCost} Amber Cakes`}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CINDER RAID BRIEFING (Objective, Loss Conditions, Available Squad) */}
      {activeTab === 'RAID' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-slate-300 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <div className="text-xs font-mono font-semibold text-[#b91c1c]">
                  Chapter 1 Tactical Briefing · {raidTargetTerritory?.name ?? 'Ember Steppe'}
                </div>
                <h3 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                  Cinder Raid Briefing
                </h3>
              </div>
              <img
                src={UNIT_PORTRAITS.AILURUS}
                alt="Kael"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-xl object-cover object-top border border-slate-300 bg-[#faf6f0] shrink-0"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#1b4332]">
                  <Swords className="w-4 h-4" />
                  Objective
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">
                  Engage the Cinder Pack vanguard staging at{' '}
                  <strong>{raidTargetTerritory?.name ?? 'Ember Steppe'}</strong>, hold the frontier lane
                  for 4–5 turns, and protect Willow&rsquo;s End trade approaches.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#fef2f2] border border-[#fecaca] space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#b91c1c]">
                  <AlertTriangle className="w-4 h-4" />
                  Loss Conditions
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">
                  Defeat occurs if all active squad constructs are downed or Cinder sappers shatter
                  your Sanctuary Plinths. Any border loss drops village happiness and invites deeper raids.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#faf6f0] border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900">
                  Local Story Request Status ({raidTargetTerritory?.name})
                </span>
                <span
                  className={`font-mono font-semibold ${
                    raidStoryAnswered ? 'text-[#1b4332]' : 'text-[#b45309]'
                  }`}
                >
                  {raidStoryAnswered ? 'Request Answered · Ready to Deploy' : 'Awaiting Your Response on Map'}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                You never march blindly into a fight: hear Veyra&rsquo;s plea for the Steppe herders on the
                Basin Map first before committing squad constructs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {raidStoryAnswered && raidTargetTerritory ? (
                <button
                  type="button"
                  onClick={() => onOpenRaidPrep(raidTargetTerritory.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#b91c1c] hover:bg-[#991b1b] rounded-lg cursor-pointer"
                >
                  <Swords className="w-4 h-4" />
                  <span>Survey &amp; Deploy to {raidTargetTerritory.name}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenBasinMap(raidTargetTerritory?.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Meet Petitioner on Basin Map First</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('COMMANDS')}
                className="px-4 py-2.5 text-xs font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Back to Command Planner
              </button>
            </div>
          </div>

          {/* Available Squad Panel */}
          <aside className="lg:col-span-5 bg-white border border-slate-300 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <div className="text-xs font-mono font-semibold text-[#1b4332]">
                  Active Roster
                </div>
                <h4 className="font-display text-lg font-bold text-slate-900">
                  Available Squad ({deployedSquad.length}/3 Deployed)
                </h4>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {settlement.injuredHands} camp injured
              </span>
            </div>

            <div className="space-y-2.5">
              {deployedSquad.map((c) => {
                const resting = c.cooldownSeasons > 0;
                return (
                  <div
                    key={c.id}
                    className="p-3 rounded-lg bg-[#faf6f0] border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={
                          c.unitClass === 'AILURUS'
                            ? UNIT_PORTRAITS.AILURUS
                            : c.unitClass === 'LYNX'
                            ? UNIT_PORTRAITS.LYNX
                            : UNIT_PORTRAITS.KESTREL
                        }
                        alt={c.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover border border-slate-300 bg-white shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {c.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {c.pilotName} · Bond {c.bondLevel}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono text-xs tabular-nums shrink-0">
                      <div className={resting ? 'text-[#b91c1c] font-bold' : 'text-[#1b4332] font-bold'}>
                        {resting ? `Cooldown (${c.cooldownSeasons}s)` : 'Ready'}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {c.baseHp} HP · {c.baseMove} MV
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 rounded-lg bg-[#fffbeb] border border-[#fde68a] text-xs text-slate-700 flex items-start gap-2">
              <Compass className="w-4 h-4 text-[#b45309] shrink-0 mt-0.5" />
              <span>
                Note: Village Hands stay home defending Willow&rsquo;s End while your 3 bonded
                constructs march out—keep East Palisade stakes reinforced if threat climbs.
              </span>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};
