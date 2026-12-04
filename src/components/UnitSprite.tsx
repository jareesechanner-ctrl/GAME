import React from 'react';
import { UnitClass } from '../types/game';

interface UnitSpriteProps {
  unitClass: UnitClass;
  className?: string;
}

export const UnitSprite: React.FC<UnitSpriteProps> = ({ unitClass, className = 'w-11 h-11' }) => {
  switch (unitClass) {
    case 'AILURUS':
      // Red-panda mech strider & visor outrider (image_820712c8.png)
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Tail */}
          <path d="M8 38 C4 30, 12 24, 18 32 L16 42 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M10 35 L15 32" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
          {/* Legs */}
          <rect x="17" y="42" width="7" height="13" rx="2" fill="#3B7197" stroke="#1E293B" strokeWidth="2.2" />
          <rect x="38" y="42" width="7" height="13" rx="2" fill="#3B7197" stroke="#1E293B" strokeWidth="2.2" />
          <path d="M16 55 H25 M37 55 H46" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
          {/* Armored Torso */}
          <path d="M15 31 L24 24 H43 L52 33 L47 45 H18 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Slate flank plate + core */}
          <path d="M18 34 H37 L34 45 H18 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="2" />
          <circle cx="25" cy="39" r="4.2" fill="#EA580C" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="25" cy="39" r="1.6" fill="#FDBA74" />
          {/* Head & Ears */}
          <path d="M40 24 L44 16 L49 23 L56 26 L53 35 L43 35 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M44 17 L48 22 L43 23 Z" fill="#EA580C" />
          <circle cx="49" cy="29" r="2.5" fill="#F9572B" stroke="#1E293B" strokeWidth="1.4" />
          {/* Outrider Rider */}
          <path d="M26 24 L29 14 H36 L38 24 Z" fill="#2E6B9E" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="10.5" r="4.5" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <rect x="30" y="9" width="7" height="3.2" rx="1.2" fill="#0EA5E9" stroke="#1E293B" strokeWidth="1.4" />
        </svg>
      );

    case 'LYNX':
      // Floral-crowned blue Lynx guardian (image_b7891eb1.png)
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Seated Haunches */}
          <path d="M16 48 C14 34, 24 24, 34 24 L43 32 L42 52 H18 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Cream chest ruff */}
          <path d="M33 23 L42 29 L39 43 L30 37 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          {/* Front Guardian Leg */}
          <path d="M33 34 L41 34 L43 52 H34 Z" fill="#5289B0" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="28" cy="36" r="4.5" fill="#F9572B" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="38" cy="44" r="2.8" fill="#64748B" stroke="#1E293B" strokeWidth="1.6" />
          {/* Lynx Head & Tall Ears */}
          <path d="M25 22 L23 9 L31 16 L36 10 L38 19 L47 23 L42 29 L31 27 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M39 22 L46 24 L42 28 Z" fill="#F8FAFC" />
          {/* Orange Sunpetal Blossoms on Crown */}
          <circle cx="28" cy="14" r="3" fill="#F97316" stroke="#1E293B" strokeWidth="1.4" />
          <circle cx="33" cy="15" r="2.7" fill="#FB923C" stroke="#1E293B" strokeWidth="1.4" />
          <circle cx="24" cy="18" r="2.4" fill="#EA580C" stroke="#1E293B" strokeWidth="1.4" />
          {/* Caretaker Silhouette beside */}
          <path d="M47 36 L54 36 L55 52 H46 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          <path d="M46 42 H55" stroke="#EA580C" strokeWidth="2.5" />
          <circle cx="50.5" cy="31" r="3.6" fill="#E2C7B3" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="50.5" cy="27.5" r="2" fill="#F97316" />
        </svg>
      );

    case 'KESTREL':
      // Sleek avian scout construct
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Swept Wings */}
          <path d="M8 24 L26 28 L20 38 L10 31 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M56 24 L38 28 L44 38 L54 31 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Central Fuselage */}
          <path d="M32 11 L41 26 L36 47 L32 53 L28 47 L23 26 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Orange Chevron & Cyan Sensor */}
          <path d="M26 28 L32 23 L38 28 L32 34 Z" fill="#EA580C" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="32" cy="19" r="2.6" fill="#0EA5E9" stroke="#1E293B" strokeWidth="1.5" />
          {/* Tail Stabilizers */}
          <path d="M28 46 L23 55 M36 46 L41 55" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'MOSSBACK':
      // Living mossy stone carapace sentinel
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="13" y="42" width="10" height="12" rx="2.5" fill="#3F6212" stroke="#1E293B" strokeWidth="2.2" />
          <rect x="41" y="42" width="10" height="12" rx="2.5" fill="#3F6212" stroke="#1E293B" strokeWidth="2.2" />
          <path d="M10 43 C10 21, 52 21, 54 43 Z" fill="#65A30D" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M16 40 C17 28, 45 28, 46 40 Z" fill="#84CC16" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M46 31 L56 32 L54 41 L46 42 Z" fill="#A3B18A" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="51" cy="36" r="2" fill="#F97316" />
          <path d="M28 21 L32 13 L36 21 Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.6" />
          <path d="M20 26 L23 19 L27 25 Z" fill="#FBBF24" stroke="#1E293B" strokeWidth="1.5" />
        </svg>
      );

    case 'BADGER':
      // Agile brass-coil lantern sapper badger
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="17" y="42" width="7" height="12" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2" />
          <rect x="38" y="42" width="7" height="12" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2" />
          <path d="M13 35 L20 26 H42 L53 33 L46 44 H16 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Glowing Ember Lantern Pack */}
          <rect x="17" y="16" width="13" height="14" rx="3" fill="#EA580C" stroke="#1E293B" strokeWidth="2" />
          <circle cx="23.5" cy="23" r="3.6" fill="#FEF08A" />
          {/* Badger Striped Snout */}
          <path d="M40 26 L48 21 L57 30 L48 35 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M43 27 L52 29" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="49" cy="26" r="2" fill="#F59E0B" />
        </svg>
      );

    case 'OWL':
      // Brass-feathered prism Glint Owl mystic
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M9 28 L22 22 L22 42 L11 36 Z" fill="#D97706" stroke="#1E293B" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M55 28 L42 22 L42 42 L53 36 Z" fill="#D97706" stroke="#1E293B" strokeWidth="2.1" strokeLinejoin="round" />
          <ellipse cx="32" cy="33" rx="13" ry="17" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.3" />
          <path d="M22 18 L26 11 L32 17 L38 11 L42 18" fill="#B45309" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="27" cy="25" r="3.4" fill="#2DD4BF" stroke="#1E293B" strokeWidth="1.6" />
          <circle cx="37" cy="25" r="3.4" fill="#2DD4BF" stroke="#1E293B" strokeWidth="1.6" />
          <polygon points="32,27 35,32 32,35 29,32" fill="#F59E0B" stroke="#1E293B" strokeWidth="1.4" />
          <polygon points="32,37 36,42 32,47 28,42" fill="#0D9488" stroke="#1E293B" strokeWidth="1.4" />
        </svg>
      );

    case 'HOUND':
      // Feral Scorched Hound (dark charcoal & crimson-orange core)
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M12 36 L19 25 H40 L51 30 L45 41 H16 Z" fill="#334155" stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M17 41 L14 54 M25 41 L25 53 M39 41 L42 54" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M40 24 L47 16 L50 25 L57 29 L48 34 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="48" cy="27" r="2.4" fill="#EF4444" />
          <path d="M22 29 L33 29 L29 36 Z" fill="#F9572B" stroke="#0F172A" strokeWidth="1.5" />
          <path d="M12 33 L7 25" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'TORTOISE':
      // Heavy Bastion Tortoise siege mech
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Heavy Legs */}
          <rect x="13" y="42" width="10" height="12" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" />
          <rect x="41" y="42" width="10" height="12" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" />
          {/* Armored Dome Carapace */}
          <path d="M10 42 C10 21, 54 21, 54 42 Z" fill="#475569" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 39 C19 27, 45 27, 46 39 Z" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          {/* Siege Core & Cannon Visor */}
          <circle cx="32" cy="33" r="5" fill="#DC2626" stroke="#0F172A" strokeWidth="2" />
          <circle cx="32" cy="33" r="2" fill="#FCA5A5" />
          <rect x="26" y="41" width="12" height="6" rx="1.5" fill="#EA580C" stroke="#0F172A" strokeWidth="1.8" />
        </svg>
      );

    case 'DRONE':
      // Prism Artillery Drone
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          {/* Outer Floating Prisms */}
          <path d="M11 26 L19 19 L19 35 Z" fill="#EA580C" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M53 26 L45 19 L45 35 Z" fill="#EA580C" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          {/* Core Diamond */}
          <path d="M32 13 L45 29 L32 47 L19 29 Z" fill="#334155" stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="29" r="5.5" fill="#EF4444" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="32" cy="29" r="2.2" fill="#FEF08A" />
          <path d="M26 51 H38" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
};

export const ConvoySprite: React.FC<{ className?: string }> = ({
  className = 'w-11 h-11',
}) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    {/* Armored Canopy */}
    <path
      d="M12 24 C12 16, 48 16, 48 24 L50 38 H10 Z"
      fill="#3B7197"
      stroke="#1E293B"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Canvas Trim & Timber Ribbing */}
    <path d="M16 20 L14 38 M29 18 V38 M43 20 L45 38" stroke="#FAF6F0" strokeWidth="2.2" strokeLinecap="round" />
    {/* Reinforced Hull Bed */}
    <rect x="8" y="37" width="46" height="9" rx="2.5" fill="#D97706" stroke="#1E293B" strokeWidth="2.2" />
    {/* Glowing Sunpetal Lantern Cargo Core */}
    <circle cx="30" cy="28" r="5.2" fill="#F97316" stroke="#1E293B" strokeWidth="1.8" />
    <circle cx="30" cy="28" r="2.2" fill="#FEF3C7" />
    {/* Forward Ram Bumper */}
    <path d="M53 36 L59 41 L53 46 Z" fill="#64748B" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
    {/* Iron-Rimmed Caravan Wheels */}
    <circle cx="19" cy="49" r="6.5" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
    <circle cx="19" cy="49" r="2.2" fill="#F59E0B" />
    <circle cx="43" cy="49" r="6.5" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
    <circle cx="43" cy="49" r="2.2" fill="#F59E0B" />
  </svg>
);

export const ConvoyClassIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <rect x="4" y="8" width="16" height="8" rx="2" fill="#D97706" stroke="#1E293B" strokeWidth="1.6" />
    <circle cx="8" cy="18" r="2.6" fill="#334155" stroke="#1E293B" strokeWidth="1.4" />
    <circle cx="16" cy="18" r="2.6" fill="#334155" stroke="#1E293B" strokeWidth="1.4" />
    <path d="M7 8 C7 5, 17 5, 17 8" stroke="#3B7197" strokeWidth="2" />
  </svg>
);

export const ShrineSprite: React.FC<{ className?: string; damaged?: boolean }> = ({
  className = 'w-10 h-10',
  damaged,
}) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    {/* Plinth Base */}
    <rect x="10" y="42" width="44" height="12" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="2.4" />
    <rect x="16" y="34" width="32" height="8" rx="1" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
    {/* Glowing Sanctuary Crystal & Blossoms */}
    <path
      d="M32 10 L42 23 L32 34 L22 23 Z"
      fill={damaged ? '#FB923C' : '#F97316'}
      stroke="#1E293B"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M32 14 L37 23 L32 29 L27 23 Z" fill="#FFEDD5" />
    <circle cx="20" cy="34" r="3" fill="#F97316" stroke="#1E293B" strokeWidth="1.4" />
    <circle cx="44" cy="34" r="3" fill="#F97316" stroke="#1E293B" strokeWidth="1.4" />
  </svg>
);

export const MonolithSprite: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <path d="M16 52 L20 14 L34 10 L46 20 L48 52 Z" fill="#64748B" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M20 14 L34 10 L32 52 L16 52 Z" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
    <path d="M25 26 L31 24 M24 34 L30 33" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const BeaconSprite: React.FC<{ className?: string; damaged?: boolean }> = ({
  className = 'w-10 h-10',
  damaged,
}) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <rect x="12" y="44" width="40" height="10" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" />
    <path d="M22 44 L26 16 L32 10 L38 16 L42 44 Z" fill="#334155" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M32 14 L39 25 L32 36 L25 25 Z" fill={damaged ? '#FB7185' : '#DC2626'} stroke="#0F172A" strokeWidth="2" />
    <circle cx="32" cy="25" r="3" fill="#FEF08A" />
  </svg>
);

export const VolatilePodSprite: React.FC<{ className?: string }> = ({
  className = 'w-9 h-9',
}) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <ellipse cx="32" cy="36" rx="16" ry="17" fill="#EA580C" stroke="#1E293B" strokeWidth="2.4" />
    <path d="M23 24 L32 16 L41 24 L38 42 L26 42 Z" fill="#F97316" stroke="#1E293B" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="32" cy="34" r="5" fill="#FEF08A" stroke="#DC2626" strokeWidth="2" />
    <path d="M32 10 V16 M22 14 L26 19 M42 14 L38 19" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const EmberMineSprite: React.FC<{ className?: string }> = ({
  className = 'w-7 h-7',
}) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
    <circle cx="16" cy="17" r="8" fill="#1E293B" stroke="#0F172A" strokeWidth="1.8" />
    <circle cx="16" cy="17" r="4" fill="#EF4444" stroke="#FEF08A" strokeWidth="1.2" />
    <path d="M16 5 V9 M8 10 L11 13 M24 10 L21 13 M6 19 H10 M22 19 H26" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const RootSnareSprite: React.FC<{ className?: string }> = ({
  className = 'w-7 h-7',
}) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
    <circle cx="16" cy="16" r="10" stroke="#1B4332" strokeWidth="2.2" strokeDasharray="4 2" fill="#DCFCE7" />
    <path d="M10 18 C11 11, 21 11, 22 18" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="16" cy="13" r="2.2" fill="#F97316" />
    <circle cx="12" cy="19" r="1.8" fill="#1B4332" />
    <circle cx="20" cy="19" r="1.8" fill="#1B4332" />
  </svg>
);

export const FlagCoreSprite: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
    <path d="M11 35 V8" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M12 9 L33 15 L12 22 Z" fill="#F97316" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="19" cy="15.5" r="2.6" fill="#FEF3C7" />
    <rect x="7" y="32" width="16" height="4" rx="1.5" fill="#475569" stroke="#1E293B" strokeWidth="1.6" />
  </svg>
);

export const ExtractZoneSprite: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
    <rect x="5" y="5" width="30" height="30" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" strokeDasharray="4 2" />
    <path d="M26 20 H14 M19 14 L13 20 L19 26" stroke="#0369A1" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ZonePadSprite: React.FC<{
  letter: 'A' | 'B' | 'C';
  owner?: 'PLAYER' | 'ENEMY' | 'NEUTRAL';
  className?: string;
}> = ({ letter, owner = 'NEUTRAL', className = 'w-8 h-8' }) => {
  const fill =
    owner === 'PLAYER' ? '#DBEAFE' : owner === 'ENEMY' ? '#FEE2E2' : '#F1F5F9';
  const stroke =
    owner === 'PLAYER' ? '#2563EB' : owner === 'ENEMY' ? '#DC2626' : '#64748B';
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <polygon
        points="20,4 35,12 35,28 20,36 5,28 5,12"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
      />
      <text
        x="20"
        y="25"
        textAnchor="middle"
        fill={stroke}
        fontSize="16"
        fontWeight="800"
        fontFamily="monospace"
      >
        {letter}
      </text>
    </svg>
  );
};

/**
 * Unique stylized tactical class emblem for each unit type (used on board token crests and UnitInspector).
 */
export const UnitClassIcon: React.FC<{ unitClass: UnitClass; className?: string }> = ({
  unitClass,
  className = 'w-4 h-4',
}) => {
  switch (unitClass) {
    case 'AILURUS':
      // Kinetic Striker: twin forward chevron + red panda ear notches
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4 17 L10 12 L4 7" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 17 L18 12 L12 7" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="19" cy="12" r="2" fill="#EA580C" />
        </svg>
      );
    case 'LYNX':
      // Sanctuary Guardian: floral-crowned shield crest
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 4 L19 7 V13 C19 17 15.5 20 12 21 C8.5 20 5 17 5 13 V7 L12 4 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="12" cy="11.5" r="2.6" fill="#F97316" stroke="#FAF6F0" strokeWidth="1.2" />
          <path d="M9 15.5 H15" stroke="#FAF6F0" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'KESTREL':
      // Recon Marksman: swept wings & optical reticle
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M3 10 L10 12 L7 16 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M21 10 L14 12 L17 16 Z" fill="#3B7197" stroke="#1E293B" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="4" fill="#FAF6F0" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="1.6" fill="#0EA5E9" />
        </svg>
      );
    case 'HOUND':
      // Flank Rusher: twin ember fangs
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5 7 L9 18 L12 11 L15 18 L19 7" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="6.5" r="2" fill="#EA580C" />
        </svg>
      );
    case 'TORTOISE':
      // Armored Siege: hexagonal dome shell + siege core
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4 16 C4 9, 20 9, 20 16 Z" fill="#475569" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="12" cy="13.5" r="2.4" fill="#DC2626" stroke="#FAF6F0" strokeWidth="1" />
          <path d="M6 19 H18" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'MOSSBACK':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4 16 C4 8, 20 8, 20 16 Z" fill="#65A30D" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="12" cy="11.5" r="2.2" fill="#F59E0B" />
        </svg>
      );
    case 'BADGER':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="6" y="7" width="12" height="10" rx="3" fill="#EA580C" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="2.6" fill="#FEF08A" />
        </svg>
      );
    case 'OWL':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7" fill="#FAF6F0" stroke="#B45309" strokeWidth="1.8" />
          <circle cx="9.5" cy="11" r="1.5" fill="#0D9488" />
          <circle cx="14.5" cy="11" r="1.5" fill="#0D9488" />
        </svg>
      );
    case 'DRONE':
      // Ranged Artillery: diamond prism + laser lens
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 3 L20 12 L12 21 L4 12 Z" fill="#0F766E" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.8" fill="#EF4444" stroke="#FEF08A" strokeWidth="1.2" />
        </svg>
      );
  }
};

export const TerrainIcon: React.FC<{ terrain: string; className?: string }> = ({
  terrain,
  className = 'w-7 h-7',
}) => {
  switch (terrain) {
    case 'SHRINE':
      return <ShrineSprite className={className} />;
    case 'BEACON':
      return <BeaconSprite className={className} />;
    case 'VOLATILE_POD':
      return <VolatilePodSprite className={className} />;
    case 'MONOLITH':
      return <MonolithSprite className={className} />;
    case 'FLAG_PEDESTAL':
      return <FlagCoreSprite className={className} />;
    case 'EXTRACT_ZONE':
      return <ExtractZoneSprite className={className} />;
    case 'ZONE_A':
      return <ZonePadSprite letter="A" className={className} />;
    case 'ZONE_B':
      return <ZonePadSprite letter="B" className={className} />;
    case 'ZONE_C':
      return <ZonePadSprite letter="C" className={className} />;
    case 'BLOSSOM':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="6" fill="#E9F5EC" stroke="#1B4332" strokeWidth="1.6" />
          <circle cx="16" cy="11" r="3.2" fill="#F97316" />
          <circle cx="11" cy="17" r="3.2" fill="#FB923C" />
          <circle cx="21" cy="17" r="3.2" fill="#EA580C" />
          <circle cx="16" cy="16" r="2.4" fill="#FEF3C7" stroke="#1E293B" strokeWidth="1.2" />
        </svg>
      );
    case 'THICKET':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="6" fill="#ECFCCB" stroke="#3F6212" strokeWidth="1.6" />
          <path d="M7 22 C10 13, 22 13, 25 22" stroke="#365314" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8 15 L15 21 M24 14 L17 21 M16 9 V19" stroke="#4D7C0F" strokeWidth="2" strokeLinecap="round" />
          <circle cx="11" cy="13" r="2.4" fill="#65A30D" />
          <circle cx="21" cy="12" r="2.4" fill="#65A30D" />
          <circle cx="16" cy="10" r="2.4" fill="#84CC16" />
        </svg>
      );
    case 'HIGH_GROUND':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" />
          <path d="M6 23 L10 16 H22 L26 23 Z" fill="#D97706" fillOpacity="0.35" stroke="#92400E" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M11 16 L13 11 H19 L21 16" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 7 L19 10 H13 Z" fill="#B45309" />
        </svg>
      );
    case 'CONDUIT':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="6" fill="#E6F6FE" stroke="#0284C7" strokeWidth="1.6" />
          <path d="M16 7 L24 16 L16 25 L8 16 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="2.6" fill="#0284C7" />
        </svg>
      );
    case 'CHASM':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1.6" />
          <path d="M8 10 L14 16 L11 22 M18 9 L23 15 L19 23" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="26" height="26" rx="6" fill="#F4EFE6" stroke="#CBD5E1" strokeWidth="1.6" />
          <path d="M9 12 H23 M9 20 H19" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
};
