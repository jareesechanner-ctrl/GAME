import React from 'react';
import { ClanId } from '../types/game';

// Ironbloom production clan crests (consistent emblem set, matches ART_DIRECTION palette).
const CREST_SRC: Record<ClanId, string> = {
  SUNPETAL_KIN: '/assets/ironbloom/crests/sunpetal-kin.svg',
  CINDER_PACK: '/assets/ironbloom/crests/cinder-pack.svg',
  PRISM_AERIE: '/assets/ironbloom/crests/prism-aerie.svg',
  STONEHIDE_BASTION: '/assets/ironbloom/crests/stonehide-bastion.svg',
  HOLLOW_COURT: '/assets/ironbloom/crests/hollow-court.svg',
};

const CREST_LABEL: Record<ClanId, string> = {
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
}) => (
  <img
    src={CREST_SRC[clanId]}
    alt={CREST_LABEL[clanId]}
    referrerPolicy="no-referrer"
    className={`${className} object-contain`}
    draggable={false}
  />
);
