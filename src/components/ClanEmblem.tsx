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
  }
};
