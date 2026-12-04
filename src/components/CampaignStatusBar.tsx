import React from 'react';
import {
  Activity,
  Building2,
  Compass,
  Flame,
  MapPin,
  Scale,
  Shield,
  Users,
  Wheat,
  Zap,
} from 'lucide-react';
import {
  CampaignSubView,
  ClanId,
  CompanionRecord,
  SettlementSupplyState,
} from '../types/game';
import { getVillagerHappinessMeta } from '../data/settlement';

interface CampaignStatusBarProps {
  season: number;
  currentChapter: 1 | 2 | 3 | 4 | 5;
  subView: CampaignSubView;
  sunpetals: number;
  shards: number;
  settlement: SettlementSupplyState;
  grudge: Record<ClanId, number>;
  clanFavor: Record<ClanId, number>;
  kennel: CompanionRecord[];
  deployedCount: number;
  hasCrisis: boolean;
  onNavigate: (view: CampaignSubView) => void;
}

export const CampaignStatusBar: React.FC<CampaignStatusBarProps> = ({
  season,
  currentChapter,
  subView,
  settlement,
  sunpetals,
  shards,
  grudge,
  clanFavor,
  kennel,
  deployedCount,
  hasCrisis,
  onNavigate,
}) => {
  const grainNet =
    settlement.granaryHarvest - settlement.granaryLoss - settlement.granaryDemand;
  const resNet =
    settlement.conduitGenerated - settlement.conduitLoss - settlement.conduitDemand;
  const freeHands = Math.max(
    0,
    settlement.totalHands - settlement.assignedHands - settlement.injuredHands
  );
  const happyMeta = getVillagerHappinessMeta(settlement.villagerHappiness);

  const highGrudgeCount = (
    ['CINDER_PACK', 'PRISM_AERIE', 'STONEHIDE_BASTION', 'HOLLOW_COURT'] as ClanId[]
  ).filter((c) => (grudge[c] ?? 0) >= 40).length;
  const alliedPactCount = (
    ['ROOTWRIGHT_GUILD', 'SUNKEN_LANTERNS', 'DRIFT_WEAVERS'] as ClanId[]
  ).filter((c) => (clanFavor[c] ?? 0) >= 20).length;

  const restingSquad = kennel.filter((c) => c.cooldownSeasons > 0).length;
  const readySquad = Math.max(0, kennel.length - restingSquad);

  const navItems: Array<{
    id: CampaignSubView;
    label: string;
    icon: React.ReactNode;
    alert?: boolean;
  }> = [
    {
      id: 'WILLOWS_END',
      label: "Willow's End Map",
      icon: <Building2 className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'HEADQUARTERS',
      label: 'Headquarters · Ch.1',
      icon: <Activity className="w-3.5 h-3.5 shrink-0" />,
      alert: grainNet < 0 || resNet < 0,
    },
    {
      id: 'MAP',
      label: 'Basin Map',
      icon: <MapPin className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'DECREES',
      label: hasCrisis ? 'Quests · Crisis!' : `Ch.${currentChapter} Quests`,
      icon: <Compass className="w-3.5 h-3.5 shrink-0" />,
      alert: hasCrisis,
    },
    {
      id: 'RELATIONS',
      label: 'Clan Relations',
      icon: <Scale className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  return (
    <section
      aria-label="Persistent campaign status bar"
      className="bg-white border border-slate-300 rounded-xl px-4 py-3 space-y-3"
    >
      {/* Top Row: Regular Supplies, Emergency Supplies, Village Happiness, Faction Standing & Roster */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
        {/* Granary Food */}
        <button
          type="button"
          onClick={() => onNavigate('HEADQUARTERS')}
          className="text-left p-2 rounded-lg bg-[#faf6f0] border border-slate-200 hover:border-[#1b4332] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Wheat className="w-3 h-3 text-[#b45309]" />
              Granary Grain
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                grainNet < 0 ? 'text-[#b91c1c]' : 'text-[#1b4332]'
              }`}
            >
              {grainNet >= 0 ? `+${grainNet}` : grainNet}/t
            </span>
          </div>
          <div className="font-mono font-bold tabular-nums text-sm text-slate-900 mt-0.5">
            {settlement.grain} sacks
          </div>
        </button>

        {/* Liora's Resonance */}
        <button
          type="button"
          onClick={() => onNavigate('HEADQUARTERS')}
          className="text-left p-2 rounded-lg bg-[#faf6f0] border border-slate-200 hover:border-[#1b4332] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Zap className="w-3 h-3 text-[#0d9488]" />
              Resonance
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                resNet < 0 ? 'text-[#b91c1c]' : 'text-[#1b4332]'
              }`}
            >
              {resNet >= 0 ? `+${resNet}` : resNet}/t
            </span>
          </div>
          <div className="font-mono font-bold tabular-nums text-sm text-slate-900 mt-0.5">
            {settlement.resonance} charge
          </div>
        </button>

        {/* Trade Amber & Emergency Reserves */}
        <button
          type="button"
          onClick={() => onNavigate('HEADQUARTERS')}
          className="text-left p-2 rounded-lg bg-[#faf6f0] border border-slate-200 hover:border-[#1b4332] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Flame className="w-3 h-3 text-[#d97706]" />
              Trade vs. Emergency
            </span>
            <span className="font-mono text-slate-600 tabular-nums">
              {settlement.amberStock} Amber
            </span>
          </div>
          <div className="font-mono font-bold tabular-nums text-sm text-slate-900 mt-0.5">
            {sunpetals} Petals · {shards} Shards
          </div>
        </button>

        {/* Village Happiness */}
        <button
          type="button"
          onClick={() => onNavigate('WILLOWS_END')}
          className="text-left p-2 rounded-lg bg-[#faf6f0] border border-slate-200 hover:border-[#1b4332] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Users className="w-3 h-3 text-[#3b7197]" />
              Village Mood
            </span>
            <span className={`font-semibold truncate max-w-[90px] ${happyMeta.toneClass}`}>
              {happyMeta.label.split(' ')[0]}
            </span>
          </div>
          <div className="font-mono font-bold tabular-nums text-sm text-slate-900 mt-0.5">
            {settlement.villagerHappiness}% Happy
          </div>
        </button>

        {/* Labour & Injuries */}
        <button
          type="button"
          onClick={() => onNavigate('HEADQUARTERS')}
          className="text-left p-2 rounded-lg bg-[#faf6f0] border border-slate-200 hover:border-[#1b4332] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#1b4332]" />
              Hands &amp; Squad
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                settlement.injuredHands > 0 ? 'text-[#b45309]' : 'text-[#1b4332]'
              }`}
            >
              {settlement.injuredHands > 0
                ? `${settlement.injuredHands} injured`
                : 'Healthy'}
            </span>
          </div>
          <div className="font-mono font-bold tabular-nums text-sm text-slate-900 mt-0.5">
            {freeHands} Hands · {deployedCount}/{readySquad} Ready
          </div>
        </button>

        {/* Faction Standing */}
        <button
          type="button"
          onClick={() => onNavigate('RELATIONS')}
          className="text-left p-2 rounded-lg bg-[#faf6f0] border border-slate-200 hover:border-[#1b4332] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Scale className="w-3 h-3 text-[#ea580c]" />
              Clan Standing
            </span>
            <span className="font-mono text-slate-600 tabular-nums">
              S{Math.min(12, season)}
            </span>
          </div>
          <div className="font-mono font-bold tabular-nums text-sm text-slate-900 mt-0.5">
            {alliedPactCount} Pacts · {highGrudgeCount} Hostile
          </div>
        </button>
      </div>

      {/* Bottom Row: Persistent Navigation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
        <nav
          className="flex flex-wrap items-center gap-1.5"
          aria-label="Campaign locations"
        >
          {navItems.map((item) => {
            const active = subView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1b4332] text-white border-[#1b4332]'
                    : item.alert
                    ? 'bg-[#fef2f2] text-[#b91c1c] border-[#fca5a5] hover:bg-[#fee2e2]'
                    : 'bg-[#faf6f0] text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="text-[11px] font-mono text-slate-500">
          Willow&rsquo;s End · Sunpetal Kin Hearth &amp; Trade Ledger
        </div>
      </div>
    </section>
  );
};
