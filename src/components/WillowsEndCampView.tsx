import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Flame,
  ShieldAlert,
  Sprout,
  TowerControl,
  Wheat,
  Zap,
} from 'lucide-react';
import {
  CompanionRecord,
  SettlementSupplyState,
  TerritoryNode,
} from '../types/game';
import {
  SUNPETAL_HERITAGE_STORY,
  WILLOWS_END_BUILDINGS,
  WillowsEndBuildingId,
  getVillagerHappinessMeta,
} from '../data/settlement';
import { LIORA_PORTRAIT, MAREN_PORTRAIT, UNIT_PORTRAITS, WILLOWS_END_CAMP_MAP } from '../data/portraits';
import { HQSectionTab } from './ChapterOneHQView';

interface WillowsEndCampViewProps {
  season: number;
  sunpetals: number;
  shards: number;
  settlement: SettlementSupplyState;
  territories: TerritoryNode[];
  kennel: CompanionRecord[];
  deployedIds: string[];
  onOpenHQ: (tab?: HQSectionTab) => void;
  onOpenKennel: () => void;
  onOpenBasinMap: () => void;
}

export const WillowsEndCampView: React.FC<WillowsEndCampViewProps> = ({
  sunpetals,
  shards,
  settlement,
  territories,
  kennel,
  deployedIds,
  onOpenHQ,
  onOpenKennel,
  onOpenBasinMap,
}) => {
  const [selectedBuildingId, setSelectedBuildingId] =
    useState<WillowsEndBuildingId>('COUNCIL_HALL');
  const [mapImgErr, setMapImgErr] = useState(false);

  const selectedBuilding =
    WILLOWS_END_BUILDINGS.find((b) => b.id === selectedBuildingId) ??
    WILLOWS_END_BUILDINGS[0];

  const grainNet =
    settlement.granaryHarvest - settlement.granaryLoss - settlement.granaryDemand;
  const resNet =
    settlement.conduitGenerated - settlement.conduitLoss - settlement.conduitDemand;
  const freeHands = Math.max(
    0,
    settlement.totalHands - settlement.assignedHands - settlement.injuredHands
  );
  const happyMeta = getVillagerHappinessMeta(settlement.villagerHappiness);
  const sunpetalGate = territories.find((t) => t.id === 't-sunpetal-gate');
  const emberSteppe = territories.find((t) => t.id === 't-ember-steppe');

  const getBuildingStatus = (
    id: WillowsEndBuildingId
  ): { statusText: string; isAlert: boolean; metricLine: string } => {
    switch (id) {
      case 'COUNCIL_HALL':
        return {
          statusText: `${settlement.completedCommandIds.length}/8 Commands`,
          isAlert: settlement.completedCommandIds.length === 0,
          metricLine: `${freeHands} free hands · ${settlement.villagerHappiness}% happy`,
        };
      case 'GRANARY':
        return {
          statusText:
            grainNet < 0 ? `Deficit ${grainNet}/t` : `Stable +${grainNet}/t`,
          isAlert: grainNet < 0,
          metricLine: `${settlement.grain} sacks · -${settlement.granaryLoss} rot`,
        };
      case 'AMBER_PRESS':
        return {
          statusText: `${settlement.amberStock} Amber Cakes`,
          isAlert: false,
          metricLine: `${settlement.caravanContractsDone.length}/3 Clan Trades`,
        };
      case 'CONDUIT':
        return {
          statusText:
            resNet < 0 ? `Line Loss ${settlement.conduitLoss}` : `Nominal ${resNet >= 0 ? `+${resNet}` : resNet}/t`,
          isAlert: resNet < 0,
          metricLine: `${settlement.resonance} charge · Liora on watch`,
        };
      case 'WATCHTOWER':
        return {
          statusText: emberSteppe?.status === 'OWNED' ? 'Road Secured' : 'Cinder Alert',
          isAlert: emberSteppe?.status !== 'OWNED',
          metricLine: `Gate Garrison ${sunpetalGate?.garrison ?? 3} vs T${emberSteppe?.threat ?? 3}`,
        };
      case 'STABLES':
        return {
          statusText:
            settlement.injuredHands > 0
              ? `${settlement.injuredHands} Injured`
              : `${deployedIds.length}/3 Ready`,
          isAlert: settlement.injuredHands > 0,
          metricLine: `${kennel.length}/9 Constructs housed`,
        };
    }
  };

  const getBuildingIcon = (id: WillowsEndBuildingId) => {
    switch (id) {
      case 'COUNCIL_HALL':
        return <Building2 className="w-3.5 h-3.5 shrink-0" />;
      case 'GRANARY':
        return <Wheat className="w-3.5 h-3.5 shrink-0" />;
      case 'AMBER_PRESS':
        return <Flame className="w-3.5 h-3.5 shrink-0" />;
      case 'CONDUIT':
        return <Zap className="w-3.5 h-3.5 shrink-0" />;
      case 'WATCHTOWER':
        return <TowerControl className="w-3.5 h-3.5 shrink-0" />;
      case 'STABLES':
        return <Sprout className="w-3.5 h-3.5 shrink-0" />;
    }
  };

  const getBuildingPortrait = (id: WillowsEndBuildingId): { src: string; name: string } => {
    switch (id) {
      case 'GRANARY':
      case 'AMBER_PRESS':
        return { src: MAREN_PORTRAIT, name: 'Maren' };
      case 'CONDUIT':
        return { src: LIORA_PORTRAIT, name: 'Liora' };
      case 'WATCHTOWER':
        return { src: UNIT_PORTRAITS.AILURUS, name: 'Kael' };
      case 'STABLES':
        return { src: UNIT_PORTRAITS.KESTREL, name: 'Tarin' };
      default:
        return { src: UNIT_PORTRAITS.LYNX, name: 'Sora' };
    }
  };

  const handleOpenBuildingDestination = (id: WillowsEndBuildingId) => {
    switch (id) {
      case 'COUNCIL_HALL':
        onOpenHQ('COMMANDS');
        break;
      case 'GRANARY':
      case 'CONDUIT':
        onOpenHQ('DIAGNOSTICS');
        break;
      case 'AMBER_PRESS':
        onOpenHQ('HERITAGE');
        break;
      case 'WATCHTOWER':
        onOpenHQ('RAID');
        break;
      case 'STABLES':
        onOpenKennel();
        break;
    }
  };

  const activeStatus = getBuildingStatus(selectedBuilding.id);
  const stewardPortrait = getBuildingPortrait(selectedBuilding.id);

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left/Center: Interactive Illustrated Willow's End Village Map */}
        <div className="lg:col-span-8 bg-white border border-slate-300 rounded-xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <div className="text-xs font-mono font-semibold text-[#1b4332]">
                {SUNPETAL_HERITAGE_STORY.clanTitle}
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Willow&rsquo;s End · Village &amp; Base Map
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500">
              Select any building directly on the illustration
            </span>
          </div>

          <div className="relative w-full aspect-[16/9] rounded-lg border border-slate-300 bg-[#ebe3d5] overflow-hidden">
            {!mapImgErr ? (
              <img
                src={WILLOWS_END_CAMP_MAP}
                alt="Illustrated map of Willow's End showing Resonance Conduit, Timber Granary, Amber Sap Press, Council Hall, East Watchtower, and Construct Stables"
                referrerPolicy="no-referrer"
                onError={() => setMapImgErr(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-sm font-mono text-slate-500">
                Willow&rsquo;s End Village Grounds
              </div>
            )}

            {/* Direct Building Hotspot Pins */}
            {WILLOWS_END_BUILDINGS.map((b) => {
              const selected = b.id === selectedBuilding.id;
              const st = getBuildingStatus(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBuildingId(b.id)}
                  style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg border-2 text-left transition-transform cursor-pointer shadow-sm min-w-[126px] max-w-[170px] ${
                    selected
                      ? 'bg-white border-[#ea580c] ring-2 ring-slate-900 scale-105 z-20'
                      : st.isAlert
                      ? 'bg-[#fef2f2]/95 border-[#b91c1c] hover:scale-105 z-10'
                      : 'bg-[#faf6f0]/95 border-slate-700 hover:border-[#1b4332] hover:scale-105 z-10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={
                        selected
                          ? 'text-[#ea580c]'
                          : st.isAlert
                          ? 'text-[#b91c1c]'
                          : 'text-[#1b4332]'
                      }
                    >
                      {getBuildingIcon(b.id)}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold tabular-nums truncate ${
                        st.isAlert ? 'text-[#b91c1c]' : 'text-slate-700'
                      }`}
                    >
                      {st.statusText}
                    </span>
                  </div>
                  <div className="font-display text-xs font-bold text-slate-900 truncate mt-0.5">
                    {b.name}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {st.metricLine}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile / Accessible Building Directory Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 mt-3">
            {WILLOWS_END_BUILDINGS.map((b) => {
              const selected = b.id === selectedBuilding.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBuildingId(b.id)}
                  className={`px-2.5 py-2 text-xs font-semibold rounded-lg border text-left transition-colors truncate cursor-pointer ${
                    selected
                      ? 'bg-[#1b4332] text-white border-[#1b4332]'
                      : 'bg-[#faf6f0] text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {b.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Building Briefing & Action Link */}
        <aside className="lg:col-span-4 bg-white border border-slate-300 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start gap-3 pb-3 border-b border-slate-200">
              <img
                src={stewardPortrait.src}
                alt={stewardPortrait.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-xl object-cover object-top border border-slate-300 bg-[#faf6f0] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-mono font-semibold text-[#1b4332]">
                  {selectedBuilding.steward}
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 truncate">
                  {selectedBuilding.name}
                </h3>
                <div className="text-xs text-slate-500 truncate">
                  {selectedBuilding.roleTitle}
                </div>
              </div>
            </div>

            <div
              className={`p-3 rounded-lg border text-xs ${
                activeStatus.isAlert
                  ? 'bg-[#fef2f2] border-[#fca5a5] text-[#991b1b]'
                  : 'bg-[#f0fdf4] border-[#bbf7d0] text-[#1b4332]'
              }`}
            >
              <div className="font-mono font-bold tabular-nums">
                Status: {activeStatus.statusText}
              </div>
              <div className="mt-0.5 text-slate-700">{activeStatus.metricLine}</div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-900">
                Why This Building Matters in Willow&rsquo;s End
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {selectedBuilding.heritageLore}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#faf6f0] border border-slate-200 space-y-1.5 text-xs">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>Village Mood Today</span>
                <span className={`font-mono ${happyMeta.toneClass}`}>
                  {settlement.villagerHappiness}% · {happyMeta.label}
                </span>
              </div>
              <p className="text-slate-600 italic leading-relaxed">{happyMeta.quote}</p>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => handleOpenBuildingDestination(selectedBuilding.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#ea580c] hover:bg-[#c2410c] rounded-lg transition-colors cursor-pointer"
            >
              <span>{selectedBuilding.linkedScreenLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => onOpenHQ('DIAGNOSTICS')}
                className="px-3 py-2 font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Settlement Charts
              </button>
              <button
                type="button"
                onClick={onOpenBasinMap}
                className="px-3 py-2 font-semibold text-slate-800 bg-[#faf6f0] border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Basin Frontier Map
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 tabular-nums">
              <span>Emergency: {sunpetals} Sunpetals · {shards} Shards</span>
              <span className="inline-flex items-center gap-1 text-[#b45309]">
                <ShieldAlert className="w-3 h-3" />
                {settlement.injuredHands} injured
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
