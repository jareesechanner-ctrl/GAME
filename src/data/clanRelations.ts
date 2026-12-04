import { ClanId } from '../types/game';

export type ClanMilestoneId = 'COLD' | 'NEUTRAL' | 'ALLIED' | 'BONDED';

export interface ClanMilestoneTradeOffer {
  id: string;
  clanId: ClanId;
  milestone: ClanMilestoneId;
  unlocked: boolean;
  offerTitle: string;
  whatTheyWant: string;
  whatWeGet: string;
  amberCost: number;
  grainGain: number;
  resonanceGain: number;
  sunpetalsGain: number;
  shardsGain: number;
  happinessGain: number;
  garrisonGain: number;
  grudgeRelief: number;
  favorGain: number;
  granaryLossReduction?: number;
  conduitLossReduction?: number;
  intelGain?: number;
  nextTierPreview: string;
}

export interface ClanMilestoneMeta {
  milestone: ClanMilestoneId;
  label: string;
  toneClass: string;
  pillBgClass: string;
  borderClass: string;
  fillColor: string;
  nextMilestoneLabel: string | null;
  progressToNextPct: number;
  overallSpectrumPct: number;
  nextRequirementHint: string;
  netThreatMod: number;
  summaryText: string;
}

export type ClanAggressionBand = 'CALM' | 'RESTLESS' | 'VOLATILE' | 'FRENZIED';

export interface ClanAggressionVisual {
  band: ClanAggressionBand;
  label: string;
  shortTag: string;
  hexColor: string;
  ringBorderClass: string;
  auraBgStyle: string;
  badgeTextClass: string;
  badgeBgClass: string;
  pulse: boolean;
}

export const CLAN_MILESTONE_ORDER: ClanMilestoneId[] = [
  'COLD',
  'NEUTRAL',
  'ALLIED',
  'BONDED',
];

/**
 * Evaluates a clan's milestone tier (`Cold`, `Neutral`, `Allied`, `Bonded`) and
 * progress toward the next tier without exposing raw favor integers.
 */
export function getClanMilestoneMeta(
  grudgeVal: number,
  favorVal: number,
  isAllied: boolean
): ClanMilestoneMeta {
  const safeFavor = Math.max(0, Math.min(100, favorVal));
  const safeGrudge = Math.max(0, Math.min(100, grudgeVal));

  const grudgePenalty = isAllied ? 0 : Math.floor(safeGrudge / 25);
  const favorRelief = Math.min(2, Math.floor(safeFavor / 25));
  const netThreatMod = grudgePenalty - favorRelief;

  // Determine milestone tier. High rival grudge locks out Allied/Bonded until cooled.
  let milestone: ClanMilestoneId = 'COLD';
  if (safeFavor >= 75 && (isAllied || safeGrudge <= 20)) {
    milestone = 'BONDED';
  } else if (safeFavor >= 45 && (isAllied || safeGrudge <= 35)) {
    milestone = 'ALLIED';
  } else if (safeFavor >= 20 && (isAllied || safeGrudge <= 55)) {
    milestone = 'NEUTRAL';
  } else {
    milestone = 'COLD';
  }

  let nextMilestoneLabel: string | null = null;
  let progressToNextPct = 100;
  let nextRequirementHint = 'Sworn peak reached — best trade rates & border aid unlocked.';

  if (milestone === 'COLD') {
    nextMilestoneLabel = 'Neutral';
    const favorProgress = Math.min(1, safeFavor / 20);
    const grudgeLock = !isAllied && safeGrudge > 55;
    progressToNextPct = grudgeLock
      ? Math.max(8, Math.round(((100 - safeGrudge) / 45) * 65))
      : Math.round(favorProgress * 100);
    nextRequirementHint = grudgeLock
      ? 'High grudge blocks trade — gift Recon Shards to cool hostility toward Neutral.'
      : 'Gift Shards or complete clan caravans & requests to reach Neutral.';
  } else if (milestone === 'NEUTRAL') {
    nextMilestoneLabel = 'Allied';
    const favorProgress = Math.max(0, Math.min(1, (safeFavor - 20) / 25));
    const grudgeLock = !isAllied && safeGrudge > 35;
    progressToNextPct = grudgeLock
      ? Math.min(72, Math.round(favorProgress * 72))
      : Math.round(favorProgress * 100);
    nextRequirementHint = grudgeLock
      ? 'Keep easing clan grudge while trading to open Allied pact terms.'
      : 'Continue caravans and offerings to unlock Allied pact rates.';
  } else if (milestone === 'ALLIED') {
    nextMilestoneLabel = 'Bonded';
    const favorProgress = Math.max(0, Math.min(1, (safeFavor - 45) / 30));
    const grudgeLock = !isAllied && safeGrudge > 20;
    progressToNextPct = grudgeLock
      ? Math.min(78, Math.round(favorProgress * 78))
      : Math.round(favorProgress * 100);
    nextRequirementHint = grudgeLock
      ? 'Cool lingering border tension to forge a Bonded accord.'
      : 'Final stretch toward Bonded: unlocks discounted Amber rates & premier spoils.';
  }

  // Spectrum position across 4 milestone brackets (0..100 visual track)
  const bracketBase =
    milestone === 'COLD'
      ? 0
      : milestone === 'NEUTRAL'
      ? 25
      : milestone === 'ALLIED'
      ? 50
      : 75;
  const overallSpectrumPct =
    milestone === 'BONDED'
      ? 100
      : Math.min(98, Math.round(bracketBase + (progressToNextPct / 100) * 25));

  const styleByTier: Record<
    ClanMilestoneId,
    {
      label: string;
      toneClass: string;
      pillBgClass: string;
      borderClass: string;
      fillColor: string;
      summaryText: string;
    }
  > = {
    COLD: {
      label: 'Cold',
      toneClass: 'text-[#9a3412]',
      pillBgClass: 'bg-[#fff7ed] border-[#fdba74]',
      borderClass: 'border-[#fdba74]',
      fillColor: '#ea580c',
      summaryText: isAllied
        ? 'Cautious guild dealings; basic barter only until mutual trust grows.'
        : 'Border hostility strains parley; Shard offerings thaw open routes.',
    },
    NEUTRAL: {
      label: 'Neutral',
      toneClass: 'text-[#3b7197]',
      pillBgClass: 'bg-[#f0f9ff] border-[#bae6fd]',
      borderClass: 'border-[#bae6fd]',
      fillColor: '#3b7197',
      summaryText: isAllied
        ? 'Reliable caravan cadence with fair exchange rates.'
        : 'Guarded border truce opens basic Amber barter along frontier gates.',
    },
    ALLIED: {
      label: 'Allied',
      toneClass: 'text-[#0d9488]',
      pillBgClass: 'bg-[#f0fdfa] border-[#99f6e4]',
      borderClass: 'border-[#5eead4]',
      fillColor: '#0d9488',
      summaryText: 'Preferred pact rates, surplus yield, and softened sector raids.',
    },
    BONDED: {
      label: 'Bonded',
      toneClass: 'text-[#1b4332]',
      pillBgClass: 'bg-[#f0fdf4] border-[#86efac]',
      borderClass: 'border-[#4ade80]',
      fillColor: '#1b4332',
      summaryText: 'Sworn Basin fellowship with discounted Amber trades and garrison aid.',
    },
  };

  return {
    milestone,
    ...styleByTier[milestone],
    nextMilestoneLabel,
    progressToNextPct,
    overallSpectrumPct,
    nextRequirementHint,
    netThreatMod,
  };
}

/**
 * Generates the current milestone-driven trade offer for each Basin clan.
 */
export function getClanMilestoneTradeOffer(
  clanId: ClanId,
  milestone: ClanMilestoneId
): ClanMilestoneTradeOffer {
  switch (clanId) {
    case 'ROOTWRIGHT_GUILD': {
      if (milestone === 'COLD') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Basalt Repair Pitch',
          whatTheyWant: 'Purified Plinth Oil (2 Amber Cakes)',
          whatWeGet: '+5 Grain · -2 Granary Rot Loss · +3 Happiness',
          amberCost: 2,
          grainGain: 5,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 3,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 12,
          granaryLossReduction: 2,
          nextTierPreview: 'At Neutral: +8 Grain, -4 Granary Loss & +1 Sunpetal',
        };
      }
      if (milestone === 'NEUTRAL') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Basalt Granary Seals',
          whatTheyWant: 'Purified Plinth Oil (2 Amber Cakes)',
          whatWeGet: '+8 Grain · -4 Granary Loss · +1 Sunpetal · +4 Happiness',
          amberCost: 2,
          grainGain: 8,
          resonanceGain: 2,
          sunpetalsGain: 1,
          shardsGain: 0,
          happinessGain: 4,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 12,
          granaryLossReduction: 4,
          nextTierPreview: 'At Allied: +12 Grain, +1 Sunpetal & +1 Border Garrison',
        };
      }
      if (milestone === 'ALLIED') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Guild Charter Stonework',
          whatTheyWant: 'Purified Plinth Oil (2 Amber Cakes)',
          whatWeGet: '+12 Grain · -5 Granary Loss · +1 Sunpetal · +1 Border Garrison',
          amberCost: 2,
          grainGain: 12,
          resonanceGain: 3,
          sunpetalsGain: 1,
          shardsGain: 0,
          happinessGain: 6,
          garrisonGain: 1,
          grudgeRelief: 0,
          favorGain: 12,
          granaryLossReduction: 5,
          nextTierPreview: 'At Bonded: Cost drops to 1 Amber · +15 Grain & +2 Sunpetals',
        };
      }
      return {
        id: `trade-${clanId}-${milestone}`,
        clanId,
        milestone,
        unlocked: true,
        offerTitle: 'Sworn Hearth Masonry',
        whatTheyWant: 'Purified Plinth Oil (1 Amber Cake · Bonded Discount)',
        whatWeGet: '+15 Grain · -6 Granary Loss · +2 Sunpetals · +1 Garrison',
        amberCost: 1,
        grainGain: 15,
        resonanceGain: 4,
        sunpetalsGain: 2,
        shardsGain: 0,
        happinessGain: 8,
        garrisonGain: 1,
        grudgeRelief: 0,
        favorGain: 8,
        granaryLossReduction: 6,
        nextTierPreview: 'Sworn Bonded rate active — maximum Rootwright support.',
      };
    }

    case 'SUNKEN_LANTERNS': {
      if (milestone === 'COLD') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Salvage Copper Splice',
          whatTheyWant: 'Blossom Lung-Tonic (2 Amber Cakes)',
          whatWeGet: '+7 Resonance · -2 Line Loss · +2 Happiness',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 7,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 2,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 12,
          conduitLossReduction: 2,
          nextTierPreview: 'At Neutral: +11 Resonance, -3 Line Loss & +1 Recon Shard',
        };
      }
      if (milestone === 'NEUTRAL') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Insulated Copper Splices',
          whatTheyWant: 'Blossom Lung-Tonic (2 Amber Cakes)',
          whatWeGet: '+11 Resonance · -3 Line Loss · +1 Shard · +3 Happiness',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 11,
          sunpetalsGain: 0,
          shardsGain: 1,
          happinessGain: 3,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 12,
          conduitLossReduction: 3,
          nextTierPreview: 'At Allied: +16 Resonance, -4 Line Loss & +2 Recon Shards',
        };
      }
      if (milestone === 'ALLIED') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Deep Plinth Relays',
          whatTheyWant: 'Blossom Lung-Tonic (2 Amber Cakes)',
          whatWeGet: '+16 Resonance · -4 Line Loss · +2 Shards · +5 Happiness',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 16,
          sunpetalsGain: 0,
          shardsGain: 2,
          happinessGain: 5,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 12,
          conduitLossReduction: 4,
          nextTierPreview: 'At Bonded: Cost drops to 1 Amber · +20 Resonance & +1 Intel',
        };
      }
      return {
        id: `trade-${clanId}-${milestone}`,
        clanId,
        milestone,
        unlocked: true,
        offerTitle: 'Tinker Guild Arc-Core',
        whatTheyWant: 'Blossom Lung-Tonic (1 Amber Cake · Bonded Discount)',
        whatWeGet: '+20 Resonance · -5 Line Loss · +2 Shards · +1 Intel · +7 Happiness',
        amberCost: 1,
        grainGain: 0,
        resonanceGain: 20,
        sunpetalsGain: 0,
        shardsGain: 2,
        happinessGain: 7,
        garrisonGain: 0,
        grudgeRelief: 0,
        favorGain: 8,
        conduitLossReduction: 5,
        intelGain: 1,
        nextTierPreview: 'Sworn Bonded rate active — maximum Sunken Lantern support.',
      };
    }

    case 'DRIFT_WEAVERS': {
      if (milestone === 'COLD') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Trail Ration Barter',
          whatTheyWant: 'Cured Sunpetal Amber (2 Amber Cakes)',
          whatWeGet: '+12 Grain · +4 Villager Happiness',
          amberCost: 2,
          grainGain: 12,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 4,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 12,
          nextTierPreview: 'At Neutral: +18 Grain & +6 Villager Happiness',
        };
      }
      if (milestone === 'NEUTRAL') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Canyon Salt-Fish & Wool',
          whatTheyWant: 'Cured Sunpetal Amber (2 Amber Cakes)',
          whatWeGet: '+18 Grain · +6 Villager Happiness',
          amberCost: 2,
          grainGain: 18,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 6,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 12,
          nextTierPreview: 'At Allied: +24 Grain, +9 Happiness & +1 Recon Shard',
        };
      }
      if (milestone === 'ALLIED') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Sky-Barge Bulk Convoy',
          whatTheyWant: 'Cured Sunpetal Amber (2 Amber Cakes)',
          whatWeGet: '+24 Grain · +9 Happiness · +1 Recon Shard',
          amberCost: 2,
          grainGain: 24,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 1,
          happinessGain: 9,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 12,
          nextTierPreview: 'At Bonded: Cost drops to 1 Amber · +30 Grain & +1 Sunpetal',
        };
      }
      return {
        id: `trade-${clanId}-${milestone}`,
        clanId,
        milestone,
        unlocked: true,
        offerTitle: 'Gale-Cantor Relief Charter',
        whatTheyWant: 'Cured Sunpetal Amber (1 Amber Cake · Bonded Discount)',
        whatWeGet: '+30 Grain · +1 Sunpetal · +1 Shard · +12 Happiness',
        amberCost: 1,
        grainGain: 30,
        resonanceGain: 0,
        sunpetalsGain: 1,
        shardsGain: 1,
        happinessGain: 12,
        garrisonGain: 0,
        grudgeRelief: 0,
        favorGain: 8,
        nextTierPreview: 'Sworn Bonded rate active — Nomad wind-barges fly on priority.',
      };
    }

    case 'CINDER_PACK': {
      if (milestone === 'COLD') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: false,
          offerTitle: 'Border Embargo (Cold)',
          whatTheyWant: 'Outrider parley sealed until Cinder Pack reaches Neutral',
          whatWeGet: 'Locked — gift Shards to thaw relations',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 0,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 0,
          nextTierPreview: 'Unlocks at Neutral: Cured Mutton & Steppe Hides (+12 Grain, -6 Grudge)',
        };
      }
      if (milestone === 'NEUTRAL') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Steppe Well-Truce Barter',
          whatTheyWant: 'Blossom Tonic & Wax (2 Amber Cakes)',
          whatWeGet: '+12 Grain · -6 Cinder Grudge · +4 Happiness',
          amberCost: 2,
          grainGain: 12,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 4,
          garrisonGain: 0,
          grudgeRelief: 6,
          favorGain: 10,
          nextTierPreview: 'At Allied: +16 Grain, +1 Sunpetal & -10 Cinder Grudge',
        };
      }
      if (milestone === 'ALLIED') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Joint Outrider Escort',
          whatTheyWant: 'Blossom Tonic & Amber (2 Amber Cakes)',
          whatWeGet: '+16 Grain · +1 Sunpetal · +1 Garrison · -10 Grudge',
          amberCost: 2,
          grainGain: 16,
          resonanceGain: 0,
          sunpetalsGain: 1,
          shardsGain: 0,
          happinessGain: 6,
          garrisonGain: 1,
          grudgeRelief: 10,
          favorGain: 10,
          nextTierPreview: 'At Bonded: Cost drops to 1 Amber · +20 Grain & +2 Sunpetals',
        };
      }
      return {
        id: `trade-${clanId}-${milestone}`,
        clanId,
        milestone,
        unlocked: true,
        offerTitle: 'Sworn Steppe Hearth-Pact',
        whatTheyWant: 'Blossom Tonic (1 Amber Cake · Bonded Discount)',
        whatWeGet: '+20 Grain · +2 Sunpetals · +1 Garrison · -12 Grudge · +8 Happiness',
        amberCost: 1,
        grainGain: 20,
        resonanceGain: 0,
        sunpetalsGain: 2,
        shardsGain: 0,
        happinessGain: 8,
        garrisonGain: 1,
        grudgeRelief: 12,
        favorGain: 8,
        nextTierPreview: 'Sworn Bonded rate active — Cinder riders guard your east road.',
      };
    }

    case 'PRISM_AERIE': {
      if (milestone === 'COLD') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: false,
          offerTitle: 'Airspace Lockdown (Cold)',
          whatTheyWant: 'Aerie batteries refuse couriers until standing reaches Neutral',
          whatWeGet: 'Locked — gift Shards to open Causeway exchange',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 0,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 0,
          nextTierPreview: 'Unlocks at Neutral: Crystal Focus Lenses (+10 Resonance, +1 Shard)',
        };
      }
      if (milestone === 'NEUTRAL') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Bridge Relay Lens Trade',
          whatTheyWant: 'Optic Sealing Resin (2 Amber Cakes)',
          whatWeGet: '+10 Resonance · +1 Recon Shard · -6 Aerie Grudge',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 10,
          sunpetalsGain: 0,
          shardsGain: 1,
          happinessGain: 3,
          garrisonGain: 0,
          grudgeRelief: 6,
          favorGain: 10,
          nextTierPreview: 'At Allied: +14 Resonance, +2 Shards & -10 Aerie Grudge',
        };
      }
      if (milestone === 'ALLIED') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Causeway Prism Concordat',
          whatTheyWant: 'Optic Sealing Resin (2 Amber Cakes)',
          whatWeGet: '+14 Resonance · +2 Shards · +1 Intel · -10 Grudge',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 14,
          sunpetalsGain: 0,
          shardsGain: 2,
          happinessGain: 5,
          garrisonGain: 0,
          grudgeRelief: 10,
          favorGain: 10,
          intelGain: 1,
          nextTierPreview: 'At Bonded: Cost drops to 1 Amber · +18 Resonance & +3 Shards',
        };
      }
      return {
        id: `trade-${clanId}-${milestone}`,
        clanId,
        milestone,
        unlocked: true,
        offerTitle: 'Bonded Sky-Array Exchange',
        whatTheyWant: 'Optic Sealing Resin (1 Amber Cake · Bonded Discount)',
        whatWeGet: '+18 Resonance · +3 Shards · +1 Intel · -12 Grudge',
        amberCost: 1,
        grainGain: 0,
        resonanceGain: 18,
        sunpetalsGain: 0,
        shardsGain: 3,
        happinessGain: 6,
        garrisonGain: 0,
        grudgeRelief: 12,
        favorGain: 8,
        intelGain: 1,
        nextTierPreview: 'Sworn Bonded rate active — Aerie sky-bridges share surplus charge.',
      };
    }

    case 'STONEHIDE_BASTION': {
      if (milestone === 'COLD') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: false,
          offerTitle: 'Bastion Gates Barred (Cold)',
          whatTheyWant: 'Siege captains turn away trade until standing reaches Neutral',
          whatWeGet: 'Locked — gift Shards to reopen quarry gates',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 0,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 0,
          nextTierPreview: 'Unlocks at Neutral: Ironbound Shield Slate (+1 Garrison, +8 Grain)',
        };
      }
      if (milestone === 'NEUTRAL') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Quarry Mason Exchange',
          whatTheyWant: 'Plinth Bellows Oil (2 Amber Cakes)',
          whatWeGet: '+8 Grain · +1 Border Garrison · -6 Stonehide Grudge',
          amberCost: 2,
          grainGain: 8,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 4,
          garrisonGain: 1,
          grudgeRelief: 6,
          favorGain: 10,
          nextTierPreview: 'At Allied: +12 Grain, +1 Garrison, +1 Sunpetal & -10 Grudge',
        };
      }
      if (milestone === 'ALLIED') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Iron Vault Bulwark Charter',
          whatTheyWant: 'Plinth Bellows Oil (2 Amber Cakes)',
          whatWeGet: '+12 Grain · +1 Sunpetal · +2 Border Garrison · -10 Grudge',
          amberCost: 2,
          grainGain: 12,
          resonanceGain: 0,
          sunpetalsGain: 1,
          shardsGain: 0,
          happinessGain: 6,
          garrisonGain: 2,
          grudgeRelief: 10,
          favorGain: 10,
          nextTierPreview: 'At Bonded: Cost drops to 1 Amber · +16 Grain & +2 Sunpetals',
        };
      }
      return {
        id: `trade-${clanId}-${milestone}`,
        clanId,
        milestone,
        unlocked: true,
        offerTitle: 'Bonded Citadel Stoneworks',
        whatTheyWant: 'Plinth Bellows Oil (1 Amber Cake · Bonded Discount)',
        whatWeGet: '+16 Grain · +2 Sunpetals · +2 Border Garrison · -12 Grudge',
        amberCost: 1,
        grainGain: 16,
        resonanceGain: 0,
        sunpetalsGain: 2,
        shardsGain: 0,
        happinessGain: 8,
        garrisonGain: 2,
        grudgeRelief: 12,
        favorGain: 8,
        nextTierPreview: 'Sworn Bonded rate active — Stonehide engineers bolster every gate.',
      };
    }

    case 'HOLLOW_COURT':
    default: {
      if (milestone === 'COLD') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: false,
          offerTitle: 'Silent Porcelain Seal (Cold)',
          whatTheyWant: 'Hollow Court ignores envoys until standing reaches Neutral',
          whatWeGet: 'Locked — gift Shards to earn an audience',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 0,
          sunpetalsGain: 0,
          shardsGain: 0,
          happinessGain: 0,
          garrisonGain: 0,
          grudgeRelief: 0,
          favorGain: 0,
          nextTierPreview: 'Unlocks at Neutral: Grove Archive Ciphers (+1 Shard, +1 Intel)',
        };
      }
      if (milestone === 'NEUTRAL') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Grove Cipher Parley',
          whatTheyWant: 'Pure Sunpetal Sap (2 Amber Cakes)',
          whatWeGet: '+1 Shard · +1 Intel · +6 Resonance · -6 Court Grudge',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 6,
          sunpetalsGain: 0,
          shardsGain: 1,
          happinessGain: 2,
          garrisonGain: 0,
          grudgeRelief: 6,
          favorGain: 10,
          intelGain: 1,
          nextTierPreview: 'At Allied: +2 Shards, +1 Sunpetal & +10 Resonance',
        };
      }
      if (milestone === 'ALLIED') {
        return {
          id: `trade-${clanId}-${milestone}`,
          clanId,
          milestone,
          unlocked: true,
          offerTitle: 'Inner Sanctum Accord',
          whatTheyWant: 'Pure Sunpetal Sap (2 Amber Cakes)',
          whatWeGet: '+2 Shards · +1 Sunpetal · +10 Resonance · +1 Intel · -10 Grudge',
          amberCost: 2,
          grainGain: 0,
          resonanceGain: 10,
          sunpetalsGain: 1,
          shardsGain: 2,
          happinessGain: 4,
          garrisonGain: 0,
          grudgeRelief: 10,
          favorGain: 10,
          intelGain: 1,
          nextTierPreview: 'At Bonded: Cost drops to 1 Amber · +2 Sunpetals & +2 Shards',
        };
      }
      return {
        id: `trade-${clanId}-${milestone}`,
        clanId,
        milestone,
        unlocked: true,
        offerTitle: 'Bonded Great Bloom Covenant',
        whatTheyWant: 'Pure Sunpetal Sap (1 Amber Cake · Bonded Discount)',
        whatWeGet: '+2 Sunpetals · +2 Shards · +14 Resonance · +1 Intel · -12 Grudge',
        amberCost: 1,
        grainGain: 0,
        resonanceGain: 14,
        sunpetalsGain: 2,
        shardsGain: 2,
        happinessGain: 6,
        garrisonGain: 0,
        grudgeRelief: 12,
        favorGain: 8,
        intelGain: 1,
        nextTierPreview: 'Sworn Bonded rate active — Hollow Court opens its inner vaults.',
      };
    }
  }
}

/**
 * Computes color-coded conflict intensity & aura visuals for contested territories on the Campaign Map.
 */
export function getClanAggressionVisual(grudgeVal: number): ClanAggressionVisual {
  const g = Math.max(0, Math.min(100, grudgeVal));
  if (g >= 65) {
    return {
      band: 'FRENZIED',
      label: 'Frenzied',
      shortTag: 'Frenzied Aggression',
      hexColor: '#b91c1c',
      ringBorderClass: 'border-[#b91c1c]',
      auraBgStyle:
        'radial-gradient(circle, rgba(185,28,28,0.44) 0%, rgba(185,28,28,0.18) 55%, rgba(185,28,28,0) 76%)',
      badgeTextClass: 'text-[#991b1b]',
      badgeBgClass: 'bg-[#fef2f2] border-[#fca5a5]',
      pulse: true,
    };
  }
  if (g >= 40) {
    return {
      band: 'VOLATILE',
      label: 'Volatile',
      shortTag: 'Volatile Hostility',
      hexColor: '#ea580c',
      ringBorderClass: 'border-[#ea580c]',
      auraBgStyle:
        'radial-gradient(circle, rgba(234,88,12,0.38) 0%, rgba(234,88,12,0.14) 56%, rgba(234,88,12,0) 76%)',
      badgeTextClass: 'text-[#c2410c]',
      badgeBgClass: 'bg-[#fff7ed] border-[#fdba74]',
      pulse: true,
    };
  }
  if (g >= 20) {
    return {
      band: 'RESTLESS',
      label: 'Restless',
      shortTag: 'Restless Tension',
      hexColor: '#d97706',
      ringBorderClass: 'border-[#d97706]',
      auraBgStyle:
        'radial-gradient(circle, rgba(217,119,6,0.30) 0%, rgba(217,119,6,0.10) 56%, rgba(217,119,6,0) 76%)',
      badgeTextClass: 'text-[#b45309]',
      badgeBgClass: 'bg-[#fffbeb] border-[#fde68a]',
      pulse: false,
    };
  }
  return {
    band: 'CALM',
    label: 'Calm',
    shortTag: 'Guarded Calm',
    hexColor: '#0d9488',
    ringBorderClass: 'border-[#0d9488]',
    auraBgStyle:
      'radial-gradient(circle, rgba(13,148,136,0.20) 0%, rgba(13,148,136,0.06) 56%, rgba(13,148,136,0) 76%)',
    badgeTextClass: 'text-[#0f766e]',
    badgeBgClass: 'bg-[#f0fdfa] border-[#99f6e4]',
    pulse: false,
  };
}
