import React from 'react';
import { ClanId } from '../types/game';

// Ironbloom production clan crests (consistent emblem set, matches ART_DIRECTION palette).
// Clans without an Ironbloom SVG fall back to the inline emblems below.
const CREST_SRC: Partial<Record<ClanId, string>> = {
  SUNPETAL_KIN: '/assets/ironbloom/crests/sunpetal-kin.svg',
  CINDER_PACK: '/assets/ironbloom/crests/cinder-pack.svg',
  PRISM_AERIE: '/assets/ironbloom/crests/prism-aerie.svg',
  STONEHIDE_BASTION: '/assets/ironbloom/crests/stonehide-bastion.svg',
  HOLLOW_COURT: '/assets/ironbloom/crests/hollow-court.svg',
};

const CREST_LABEL: Partial<Record<ClanId, string>> = {
  SUNPETAL_KIN: 'Sunpetal Kin crest',
  CINDER_PACK: 'Cinder Pack crest',
  PRISM_AERIE: 'Prism Aerie crest',
  STONEHIDE_BASTION: 'Stonehide Bastion crest',
  HOLLOW_COURT: 'Hollow Court crest',
};

interface ClanEmblemProps {
  clanId: ClanId;
  className?: string;
}

export const ClanEmblem: React.FC<ClanEmblemProps> = ({
  clanId,
  className = 'w-6 h-6',
}) => {
  const crestSrc = CREST_SRC[clanId];
  if (crestSrc) {
    return (
      <img
        src={crestSrc}
        alt={CREST_LABEL[clanId] ?? 'Clan crest'}
        referrerPolicy="no-referrer"
        className={`${className} object-contain`}
        draggable={false}
      />
    );
  }

  // Clans without an Ironbloom crest SVG fall back to inline emblems.
  switch (clanId) {
    case 'ROOTWRIGHT_GUILD':
      // Moss green & amber crystal root hammer crest
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="13.5" fill="#14532d" stroke="#84cc16" strokeWidth="2" />
          <polygon points="16,6 22,15 16,24 10,15" fill="#fbbf24" stroke="#1e293b" strokeWidth="1.4" />
          <path d="M9 24 C12 20, 20 20, 23 24" stroke="#bef264" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'SUNKEN_LANTERNS':
      // Slate & glowing amber spark-lantern crest
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4" width="24" height="24" rx="6" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
          <rect x="11" y="9" width="10" height="14" rx="2" fill="#ea580c" stroke="#fef3c7" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="3" fill="#fef08a" />
        </svg>
      );

    case 'DRIFT_WEAVERS':
      // Teal & cream sky-wing crest
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="13.5" fill="#115e59" stroke="#5eead4" strokeWidth="2" />
          <path d="M6 17 L16 11 L26 17 L16 22 Z" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="16" cy="16" r="2.6" fill="#0d9488" />
        </svg>
      );

    default:
      return null;
  }
};
