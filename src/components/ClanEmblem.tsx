import React from 'react';
import { ClanId } from '../types/game';

interface ClanEmblemProps {
  clanId: ClanId;
  className?: string;
}

export const ClanEmblem: React.FC<ClanEmblemProps> = ({
  clanId,
  className = 'w-6 h-6',
}) => {
  switch (clanId) {
    case 'SUNPETAL_KIN':
      // Deep forest green & cream sunpetal blossom crest
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="14" fill="#1b4332" stroke="#1e293b" strokeWidth="1.8" />
          <path
            d="M16 6 L19 13 L26 16 L19 19 L16 26 L13 19 L6 16 L13 13 Z"
            fill="#f5efe6"
            stroke="#1e293b"
            strokeWidth="1.2"
          />
          <circle cx="16" cy="16" r="3" fill="#ea580c" />
        </svg>
      );

    case 'CINDER_PACK':
      // Burnt orange & charcoal fang crest
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <polygon
            points="16,2 29,10 25,27 7,27 3,10"
            fill="#1e293b"
            stroke="#ea580c"
            strokeWidth="2"
          />
          <path d="M10 11 L15 21 L16 14 L17 21 L22 11" stroke="#ea580c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'PRISM_AERIE':
      // Teal & white twin-wing prism
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <polygon
            points="16,2 30,16 16,30 2,16"
            fill="#0d9488"
            stroke="#1e293b"
            strokeWidth="1.8"
          />
          <polygon points="16,7 23,16 16,25 9,16" fill="#f8fafc" />
          <circle cx="16" cy="16" r="2.5" fill="#0d9488" />
        </svg>
      );

    case 'STONEHIDE_BASTION':
      // Ochre & slate fortress bastion
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect
            x="3"
            y="4"
            width="26"
            height="24"
            rx="4"
            fill="#334155"
            stroke="#b45309"
            strokeWidth="2.2"
          />
          <path
            d="M8 22 V12 H13 V15 H19 V12 H24 V22 Z"
            fill="#d97706"
            stroke="#f5efe6"
            strokeWidth="1.2"
          />
        </svg>
      );

    case 'HOLLOW_COURT':
      // Deep slate & brick red hollow crown
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="13.5" fill="#1e293b" stroke="#b91c1c" strokeWidth="2.2" />
          <circle cx="16" cy="16" r="6" fill="none" stroke="#f5efe6" strokeWidth="2" />
          <path d="M16 4 V10 M16 22 V28 M4 16 H10 M22 16 H28" stroke="#b91c1c" strokeWidth="2" />
        </svg>
      );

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
  }
};
