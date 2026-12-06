import { causewayCenter, causewayHex, causewaySprites, causewayStage } from './causewayTerrain';
import { isHexBoard, stepOnBoard } from '../utils/boardGeometry';
import React from 'react';
import { Compass, Crosshair, MessageSquare, Shield, Skull } from 'lucide-react';
import {
  AbilitySpec,
  CombatVfx,
  EnemyUnitClass,
  FloatingPopup,
  GridCoord,
  OperationType,
  SectorMutatorId,
  Tile,
  Unit,
  UnitBanterBubble,
} from '../types/game';
import {
  AbilityHoverPreview,
  BoardComboHighlight,
  GRID_COLS,
  GRID_ROWS,
  MoveTilePreview,
  computePullVector,
  computePushVector,
  findBoardComboHighlights,
  getUnitAt,
  getMovementRoute,
  previewMoveAndStrikeOptions,
  previewPlayerAbilityHover,
  previewPush,
} from '../utils/tactics';
import {
  BeaconSprite,
  ConvoyClassIcon,
  ConvoySprite,
  EmberMineSprite,
  ExtractZoneSprite,
  FlagCoreSprite,
  MonolithSprite,
  RootSnareSprite,
  ShrineSprite,
  UnitClassIcon,
  UnitSprite,
  VolatilePodSprite,
  ZonePadSprite,
} from './UnitSprite';
import {
  UNIT_ARCHETYPE_META,
  getBattlemapForMission,
  getUnitPortrait,
} from '../data/portraits';

export interface WaveEdgeMarker {
  x: number;
  y: number;
  unitClass: EnemyUnitClass;
  hidden: boolean;
}

interface TacticalBoardProps {
  tiles: Tile[][];
  units: Unit[];
  selectedUnitId: string | null;
  activeAbility: AbilitySpec | null;
  reachableTiles: GridCoord[];
  targetableTiles: GridCoord[];
  hoveredCoord: GridCoord | null;
  activeEnemyActingId: string | null;
  actingUnitId?: string | null;
  hitUnitIds?: string[];
  vfxList?: CombatVfx[];
  boardShakeTick?: number;
  terrainTemplateId?: string;
  operationType?: OperationType;
  missionId?: string;
  popups: FloatingPopup[];
  banterBubbles?: UnitBanterBubble[];
  banterEnabled?: boolean;
  onToggleBanter?: () => void;
  showCollisionPreview?: boolean;
  deploymentZoneActive?: boolean;
  prebaseTargetMode?: 'SHIELD' | 'MONOLITH' | 'EMBER_MINE' | 'ROOT_SNARE' | null;
  incomingWaveMarkers?: WaveEdgeMarker[];
  turn?: number;
  ep?: number;
  mutatorId?: SectorMutatorId;
  onTileClick: (x: number, y: number) => void;
  onTileHover: (coord: GridCoord | null) => void;
}

export const TacticalBoard: React.FC<TacticalBoardProps> = ({
  tiles,
  units,
  selectedUnitId,
  activeAbility,
  reachableTiles,
  targetableTiles,
  hoveredCoord,
  activeEnemyActingId,
  actingUnitId = null,
  hitUnitIds = [],
  vfxList = [],
  boardShakeTick = 0,
  terrainTemplateId,
  operationType,
  missionId,
  popups,
  banterBubbles = [],
  banterEnabled = true,
  onToggleBanter,
  showCollisionPreview = true,
  deploymentZoneActive = false,
  prebaseTargetMode = null,
  incomingWaveMarkers = [],
  turn = 1,
  ep = 3,
  mutatorId,
  onTileClick,
  onTileHover,
}) => {
  const [imgErrors, setImgErrors] = React.useState<Record<string, boolean>>({});
  const [mapImgError, setMapImgError] = React.useState(false);
  const [tokenView, setTokenView] = React.useState<'PORTRAIT' | 'ICON'>(() => isHexBoard(tiles) ? 'ICON' : 'PORTRAIT');
  const [combosEnabled, setCombosEnabled] = React.useState(true);
  const hex = isHexBoard(tiles);
  const boardWidth = hex ? causewayStage.width : GRID_COLS * 100;
  const boardHeight = hex ? causewayStage.height : GRID_ROWS * 100;
  const center = (x: number, y: number) =>
    hex ? causewayCenter(x, y) : { x: x * 100 + 50, y: y * 100 + 50 };
  const centerX = (x: number, y: number) => center(x, y).x;
  const centerY = (y: number, x = 0) => center(x, y).y;
  const selectedUnit = units.find((u) => u.id === selectedUnitId) ?? null;

  const battlemap = getBattlemapForMission(terrainTemplateId, operationType, missionId);

  React.useEffect(() => {
    setMapImgError(false);
  }, [battlemap.src]);

  const isReachable = (x: number, y: number) =>
    reachableTiles.some((c) => c.x === x && c.y === y);

  const isTargetable = (x: number, y: number) =>
    targetableTiles.some((c) => c.x === x && c.y === y);

  const movementRoute = hex && selectedUnit && hoveredCoord &&
    isReachable(hoveredCoord.x, hoveredCoord.y) && !isTargetable(hoveredCoord.x, hoveredCoord.y)
    ? getMovementRoute(selectedUnit, hoveredCoord, tiles, units)
    : [];
  const routePoints = (route: GridCoord[]) =>
    route.map(({ x, y }) => `${centerX(x, y)},${centerY(y, x)}`).join(' ');

  // Compute push or pull preview when hovering a targetable enemy with a displacement ability
  let pushPreviewData: {
    target: Unit;
    arrowX: number;
    arrowY: number;
    finalX: number;
    finalY: number;
    label: string;
    path: GridCoord[];
    collision?: GridCoord;
    isHazard?: boolean;
  } | null = null;

  const dispDist =
    activeAbility && activeAbility.pushDistance > 0
      ? activeAbility.pushDistance
      : activeAbility?.pullDistance ?? 0;
  const isPullPreview = Boolean(
    activeAbility &&
      (activeAbility.pullDistance ?? 0) > 0 &&
      activeAbility.pushDistance === 0
  );

  if (
    showCollisionPreview &&
    selectedUnit &&
    activeAbility &&
    dispDist > 0 &&
    hoveredCoord &&
    isTargetable(hoveredCoord.x, hoveredCoord.y)
  ) {
    const targetUnit = getUnitAt(units, hoveredCoord.x, hoveredCoord.y);
    if (targetUnit && targetUnit.faction === 'ENEMY') {
      const vec = isPullPreview
        ? computePullVector(selectedUnit.x, selectedUnit.y, targetUnit.x, targetUnit.y, hex)
        : computePushVector(selectedUnit.x, selectedUnit.y, targetUnit.x, targetUnit.y, hex);
      const res = previewPush(targetUnit, vec.x, vec.y, dispDist, tiles, units);
      let label = isPullPreview ? 'Pull' : 'Push';

      // A pushed unit comes to rest on (finalX, finalY). If that tile carries a
      // telegraphed mutator hazard, landing an enemy there sets up a next-turn
      // payoff — surface it so the player can read the shove the sector tips promise.
      const landTile = tiles[res.finalY]?.[res.finalX];
      let hazardLabel: string | null = null;
      if (res.collisionType !== 'CHASM' && res.collisionType !== 'VOLATILE_POD') {
        if (landTile?.fireTurns) hazardLabel = '→ Burning Thicket';
        else if (landTile?.hazardWarning === 'RIFT_OPEN') hazardLabel = '→ Rift Trap!';
        else if (landTile?.hazardWarning === 'ASH_SQUALL') hazardLabel = '→ Squall Lane';
        else if (landTile?.hazardWarning === 'CONDUIT_SURGE') hazardLabel = '→ Arc Surge';
      }

      if (res.collisionType === 'CHASM') label = 'Chasm Kill!';
      else if (res.collisionType === 'VOLATILE_POD') label = 'Volatile Blast!';
      else if (res.collisionType === 'MONOLITH') label = 'Monolith +2';
      else if (hazardLabel) label = hazardLabel;
      else if (res.collisionType === 'UNIT') label = 'Collision +1';
      else if (res.collisionType === 'BEACON') label = 'Beacon +1';
      else if (res.collisionType === 'EDGE' || res.collisionType === 'SHRINE') {
        label = 'Slam +1';
      }
      const arrow = hex
        ? res.collisionCoord ?? (res.collisionType === 'EDGE'
          ? stepOnBoard(hex, res.finalX, res.finalY, vec.x, vec.y)
          : { x: res.finalX, y: res.finalY })
        : stepOnBoard(false, targetUnit.x, targetUnit.y, vec.x, vec.y);
      const path = [{ x: targetUnit.x, y: targetUnit.y }];
      if (hex) {
        while (path.length <= dispDist) {
          const last = path[path.length - 1];
          if (last.x === arrow.x && last.y === arrow.y) break;
          path.push(stepOnBoard(hex, last.x, last.y, vec.x, vec.y));
        }
      }
      pushPreviewData = {
        target: targetUnit,
        arrowX: arrow.x,
        arrowY: arrow.y,
        finalX: res.finalX,
        finalY: res.finalY,
        label,
        path,
        collision: res.collisionCoord,
        isHazard: Boolean(hazardLabel),
      };
    }
  }

  const hoverAbilityPreview: AbilityHoverPreview | null =
    !deploymentZoneActive &&
    hoveredCoord &&
    selectedUnit &&
    selectedUnit.faction === 'PLAYER' &&
    activeAbility &&
    isTargetable(hoveredCoord.x, hoveredCoord.y)
      ? previewPlayerAbilityHover(
          selectedUnit.id,
          activeAbility,
          hoveredCoord.x,
          hoveredCoord.y,
          units,
          tiles,
          turn
        )
      : null;

  const moveTilePreview: MoveTilePreview | null =
    !deploymentZoneActive &&
    showCollisionPreview &&
    hoveredCoord &&
    selectedUnit &&
    selectedUnit.faction === 'PLAYER' &&
    isReachable(hoveredCoord.x, hoveredCoord.y) &&
    !getUnitAt(units, hoveredCoord.x, hoveredCoord.y)
      ? previewMoveAndStrikeOptions(
          selectedUnit.id,
          hoveredCoord.x,
          hoveredCoord.y,
          activeAbility,
          units,
          tiles,
          ep,
          turn,
          mutatorId
        )
      : null;

  const comboHighlights: BoardComboHighlight[] = React.useMemo(() => {
    if (deploymentZoneActive || !showCollisionPreview || !combosEnabled) return [];
    return findBoardComboHighlights(units, tiles, selectedUnitId, ep, mutatorId);
  }, [deploymentZoneActive, showCollisionPreview, combosEnabled, units, tiles, selectedUnitId, ep, mutatorId]);

  return (
    <div className="relative bg-[#faf6f0] border border-slate-300 rounded-xl p-2.5 sm:p-3.5 shadow-sm select-none">
      {/* Dark Carved War-Table Map Frame */}
      <div
        key={`shake-${boardShakeTick}`}
        className={`relative rounded-xl bg-[#1e2633] border-2 border-[#334155] p-2 sm:p-3 shadow-inner ${
          boardShakeTick > 0 ? 'animate-board-shake' : ''
        }`}
      >
        {/* Top Stone Coordinate Bezel */}
        <div hidden={hex} className={hex ? 'hidden' : 'flex items-center justify-between pl-6 pr-1 mb-1.5'}>
          <div className="flex-1 grid grid-cols-8 gap-0" style={hex ? { marginRight: '5.88%' } : undefined}>
            {Array.from({ length: GRID_COLS }).map((_, x) => (
              <div
                key={x}
                className="text-center text-[10px] font-mono font-semibold tabular-nums text-slate-300/85 tracking-wider"
              >
                {String.fromCharCode(65 + x)}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-stretch gap-1.5">
          {/* Left Row Coordinate Strip (1–6) */}
          <div className={hex ? 'hidden' : 'relative w-4 sm:w-5 grid grid-rows-6 gap-0 shrink-0 py-0.5'}>
            {Array.from({ length: GRID_ROWS }).map((_, y) => (
              <div
                key={y}
                style={hex ? { position: 'absolute', left: 0, right: 0, top: `${centerY(y) / boardHeight * 100}%`, transform: 'translateY(-50%)' } : undefined}
                className="flex items-center justify-center text-[10px] font-mono font-semibold tabular-nums text-slate-300/85"
              >
                {y + 1}
              </div>
            ))}
          </div>

          {/* Illustrated 8x6 Battleground Viewport */}
          <div className="relative flex-1 rounded-lg overflow-hidden border border-slate-900/70 shadow-md bg-[#2b3440]">
            {/* Painted 4:3 Combat Map Artwork Backdrop */}
            {hex ? (
              <img src={battlemap.src}
                alt="Illustrated Aqueduct Ford with forested banks, stone terraces, and stepping stones"
                className="absolute inset-0 h-full w-full object-contain pointer-events-none select-none" />
            ) : !mapImgError ? (
              <img
                src={battlemap.src}
                alt={battlemap.label}
                referrerPolicy="no-referrer"
                onError={() => setMapImgError(true)}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
              />
            ) : (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 40% 35%, #e7dcc8 0%, #c8b89a 65%, #948268 100%)',
                }}
              />
            )}

            {/* Subtle Atmospheric Vignette & Contrast Wash */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(15,23,42,0.03) 45%, rgba(15,23,42,0.28) 100%)',
              }}
            />

            {/* 8x6 Tactical Grid Overlaid Directly on Map Artwork */}
            <div
              className={hex ? 'relative' : 'relative grid grid-cols-8 gap-0'}
              style={hex ? { aspectRatio: `${boardWidth} / ${boardHeight}` } : undefined}
              role="grid"
              data-board-grid="true"
              aria-label={hex ? 'Tactical battlefield hex grid' : 'Tactical battlefield grid'}
            >
              {tiles.map((row, y) =>
                row.map((tile, x) => {
                  const unit = getUnitAt(units, x, y);
                  const mesh = hex ? causewayHex(tile) : null;
                  const reachable = isReachable(x, y);
                  const targetable = isTargetable(x, y);
                  const moveDestination = Boolean(mesh && reachable && !targetable);
                  const isSelected = unit && unit.id === selectedUnitId;
                  const isHovered = hoveredCoord?.x === x && hoveredCoord?.y === y;
                  const isEnemyActing = unit && unit.id === activeEnemyActingId;
                  const isUnitActing = unit && unit.id === actingUnitId;
                  const isUnitHit = unit ? hitUnitIds.includes(unit.id) : false;

                  const isThreatened = units.some(
                    (u) =>
                      u.hp > 0 &&
                      u.faction === 'ENEMY' &&
                      u.intent &&
                      u.intent.targetX === x &&
                      u.intent.targetY === y
                  );
                  const isSplashThreatened = units.some(
                    (u) =>
                      u.hp > 0 &&
                      u.faction === 'ENEMY' &&
                      u.intent?.splashCoords?.some((c) => c.x === x && c.y === y)
                  );

                  // Terrain styling designed to let painted battleground show through cleanly
                  let terrainSurface =
                    'bg-transparent border border-slate-900/18 hover:bg-white/15 hover:border-white/55';
                  if (tile.terrain === 'BLOSSOM') {
                    terrainSurface =
                      'bg-[#14532d]/28 border border-[#86efac]/60 hover:bg-[#14532d]/38 hover:border-[#bbf7d0]';
                  } else if (tile.terrain === 'THICKET') {
                    terrainSurface =
                      'bg-[#365314]/38 border border-[#84cc16]/60 hover:bg-[#365314]/48 hover:border-[#bef264]';
                  } else if (tile.terrain === 'HIGH_GROUND') {
                    terrainSurface =
                      'bg-[#b45309]/24 border border-[#fbbf24]/80 shadow-[inset_0_2px_0_rgba(254,243,199,0.5),inset_0_-3px_0_rgba(120,53,15,0.45)] hover:bg-[#b45309]/34 hover:border-[#fde68a]';
                  } else if (tile.terrain === 'CONDUIT') {
                    terrainSurface =
                      'bg-[#0c4a6e]/25 border border-[#38bdf8]/60 hover:bg-[#0c4a6e]/35 hover:border-[#7dd3fc]';
                  } else if (tile.terrain === 'MONOLITH') {
                    terrainSurface =
                      'bg-slate-900/22 border border-slate-700/45';
                  } else if (tile.terrain === 'SHRINE') {
                    terrainSurface =
                      (tile.shrineHp ?? 0) > 0
                        ? 'bg-[#fef3c7]/38 border border-[#f59e0b]/80'
                        : 'bg-slate-900/45 border border-slate-600/60';
                  } else if (tile.terrain === 'BEACON') {
                    terrainSurface =
                      (tile.beaconHp ?? 0) > 0
                        ? 'bg-[#7f1d1d]/35 border border-[#ef4444]/75'
                        : 'bg-slate-900/45 border border-slate-600/60';
                  } else if (tile.terrain === 'VOLATILE_POD') {
                    terrainSurface =
                      'bg-[#9a3412]/28 border border-[#fb923c]/75 hover:bg-[#9a3412]/40';
                  } else if (tile.terrain === 'CHASM') {
                    terrainSurface =
                      'bg-[#060b14]/88 border border-slate-700/80 shadow-inner';
                  } else if (tile.terrain === 'FLAG_PEDESTAL') {
                    terrainSurface =
                      'bg-[#9a3412]/32 border border-[#fb923c]/85';
                  } else if (tile.terrain === 'EXTRACT_ZONE') {
                    terrainSurface =
                      'bg-[#0369a1]/28 border border-[#38bdf8]/85';
                  } else if (
                    tile.terrain === 'ZONE_A' ||
                    tile.terrain === 'ZONE_B' ||
                    tile.terrain === 'ZONE_C'
                  ) {
                    terrainSurface =
                      tile.zoneOwner === 'PLAYER'
                        ? 'bg-[#1d4ed8]/32 border border-[#60a5fa]/90'
                        : tile.zoneOwner === 'ENEMY'
                        ? 'bg-[#b91c1c]/34 border border-[#f87171]/90'
                        : 'bg-slate-900/28 border border-slate-300/65';
                  }

                  const tilePopups = popups.filter((p) => p.x === x && p.y === y);
                  const tileBanter = banterBubbles.filter(
                    (b) => (unit && b.unitId === unit.id) || (!unit && b.x === x && b.y === y)
                  );
                  const waveMarker = incomingWaveMarkers.find(
                    (w) => w.x === x && w.y === y
                  );
                  const inDeployZone =
                    deploymentZoneActive &&
                    x <= 2 &&
                    (tile.terrain === 'PLAIN' ||
                      tile.terrain === 'BLOSSOM' ||
                      tile.terrain === 'THICKET' ||
                      tile.terrain === 'HIGH_GROUND' ||
                      tile.terrain === 'CONDUIT' ||
                      tile.terrain === 'EXTRACT_ZONE');

                  const unitMeta = unit ? UNIT_ARCHETYPE_META[unit.unitClass] : null;
                  const effectiveArmor =
                    unit && tile.terrain === 'BLOSSOM' ? unit.armor + 1 : unit?.armor ?? 0;

                  let targetRingClass = '';
                  if (targetable) {
                    if (prebaseTargetMode === 'SHIELD' || activeAbility?.healAmount) {
                      targetRingClass = 'ring-2 ring-inset ring-[#10b981] bg-[#10b981]/25';
                    } else if (
                      prebaseTargetMode === 'EMBER_MINE' ||
                      activeAbility?.placeTrap === 'EMBER_MINE'
                    ) {
                      targetRingClass = 'ring-2 ring-inset ring-[#ef4444] bg-[#ef4444]/25';
                    } else if (
                      prebaseTargetMode === 'ROOT_SNARE' ||
                      activeAbility?.placeTrap === 'ROOT_SNARE'
                    ) {
                      targetRingClass = 'ring-2 ring-inset ring-[#22c55e] bg-[#15803d]/25';
                    } else {
                      targetRingClass = 'ring-2 ring-inset ring-[#f97316] bg-[#ea580c]/28';
                    }
                  }

                  const portraitSrc = unit ? getUnitPortrait(unit) : '';
                  const portraitKey = unit ? `${unit.unitClass}-${unit.isPrize ? 'P' : 'N'}-${unit.clanId ?? 'S'}` : '';
                  const tilePreview =
                    hoverAbilityPreview &&
                    hoverAbilityPreview.x === x &&
                    hoverAbilityPreview.y === y
                      ? hoverAbilityPreview
                      : null;
                  const activeMovePreview =
                    moveTilePreview &&
                    moveTilePreview.moveX === x &&
                    moveTilePreview.moveY === y
                      ? moveTilePreview
                      : null;
                  const moveStrikeTarget = moveTilePreview?.targets.find(
                    (t) => t.x === x && t.y === y
                  );
                  const comboForTile = comboHighlights.find(
                    (c) => c.x === x && c.y === y
                  );

                  return (
                    <button
                      key={`${x}-${y}`}
                      type="button"
                      data-tile-coord={`${x}-${y}`}
                      data-move-destination={moveDestination ? true : undefined}
                      style={mesh ? {
                        position: 'absolute',
                        left: `${mesh.left / boardWidth * 100}%`,
                        top: `${mesh.top / boardHeight * 100}%`,
                        width: `${mesh.width / boardWidth * 100}%`,
                        height: `${mesh.height / boardHeight * 100}%`,
                        minHeight: 0,
                        background: 'transparent',
                        border: 0,
                        boxShadow: 'none',
                        clipPath: mesh.clip,
                      } : undefined}
                      onClick={() => onTileClick(x, y)}
                      onMouseEnter={() => onTileHover({ x, y })}
                      onMouseLeave={() => onTileHover(null)}
                      onFocus={() => onTileHover({ x, y })}
                      aria-label={`Tile ${String.fromCharCode(65 + x)}${y + 1}, ${tile.terrain.toLowerCase()}${
                        tile.trap ? `, armed ${tile.trap.toLowerCase()}` : ''
                      }${
                        tile.fireTurns ? ', burning thicket' : ''
                      }${
                        tile.hazardWarning ? `, hazard ${tile.hazardWarning.toLowerCase()}` : ''
                      }${
                        unit ? `, ${unit.name}, ${unit.hp} of ${unit.maxHp} HP` : ''
                      }${mesh && tile.terrain === 'SHRINE'
                        ? `, Sanctuary Plinth, ${tile.shrineHp ?? 0} of ${tile.shrineMaxHp ?? 4} HP` : ''
                      }${moveDestination ? ', available move destination' : ''}${tilePreview ? `, Preview: ${tilePreview.headline}` : ''}${
                        activeMovePreview && activeMovePreview.targets.length > 0
                          ? `, ${activeMovePreview.targets.length} targets in range after move`
                          : ''
                      }`}
                      className={`${hex ? '' : 'relative aspect-square min-h-[54px] sm:min-h-[68px] lg:min-h-[78px]'} transition-all duration-150 flex flex-col items-center justify-center p-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#38bdf8] ${terrainSurface} ${
                        isSelected
                          ? 'ring-2 ring-inset ring-[#38bdf8] bg-[#0ea5e9]/20 z-10'
                          : ''
                      } ${
                        isEnemyActing
                          ? 'ring-2 ring-inset ring-[#ef4444] scale-[1.03] z-10'
                          : ''
                      } ${
                        inDeployZone
                          ? 'ring-1 ring-inset ring-[#7dd3fc]/85 bg-[#0ea5e9]/18'
                          : ''
                      } ${targetRingClass} ${
                        tilePreview || activeMovePreview ? 'z-30' : ''
                      }`}
                    >
                      {/* High-Visibility Keyboard & Hover Cursor Reticle */}
                      {isHovered && !mesh && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0.5 rounded-sm border-2 border-white/90 shadow-[0_0_0_1px_rgba(15,23,42,0.75)] pointer-events-none z-25"
                        />
                      )}

                      {/* Solar Flare Even-Turn Exposed Stone Heat Tint */}
                      {mutatorId === 'SOLAR_FLARE' &&
                        turn % 2 === 0 &&
                        tile.terrain === 'PLAIN' &&
                        !tile.stormState && (
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-[#f59e0b]/15 pointer-events-none"
                          />
                        )}

                      {/* Sector Mutator Multi-Turn Hazard Warning Overlays */}
                      {mesh && (
                        <>
                          {(isSelected || targetable || moveDestination || isThreatened || isHovered) && (
                            <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none z-10"
                              viewBox="0 0 100 100" preserveAspectRatio="none">
                              <polygon points={mesh.outline} fill="none" stroke="#173339" strokeWidth="5" />
                              <polygon points={mesh.outline}
                                fill={targetable ? '#d467344d' : moveDestination ? '#1ea9d159' : 'none'}
                                stroke={targetable ? '#ffac64' : isHovered ? '#fff4d5' : '#80e2f1'}
                                strokeWidth={isSelected || targetable || isHovered ? 4 : 3} />
                              {moveDestination && (
                                <path d="M44 49l6 8 6-8 M44 39l6 8 6-8" fill="none"
                                  stroke="#e4fbff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                              )}
                              {isThreatened && (
                                <polygon points={mesh.outline} fill="none" stroke="#ff775f"
                                  strokeDasharray="7 5" strokeWidth="3.5" />
                              )}
                            </svg>
                          )}
                          {pushPreviewData?.finalX === x && pushPreviewData.finalY === y && (
                            <svg aria-hidden="true" className="absolute inset-0 z-20 h-full w-full pointer-events-none"
                              viewBox="0 0 100 100" preserveAspectRatio="none">
                              <polygon points={mesh.outline} fill="#fc8c3944" stroke="#ffb975" strokeWidth="4" />
                            </svg>
                          )}
                        </>
                      )}
                      {!mesh && <>
                      {!!tile.fireTurns && (
                        <>
                          <div className="absolute inset-0.5 rounded-sm border border-dashed border-[#fb923c] bg-[#ea580c]/25 pointer-events-none z-10" />
                          <span className="absolute bottom-0.5 left-1 z-15 px-1 rounded-xs bg-[#9a3412] text-[#ffedd5] text-[7px] font-mono font-bold leading-tight pointer-events-none">
                            FIRE · {tile.fireTurns}
                          </span>
                        </>
                      )}
                      {tile.hazardWarning === 'RIFT_OPEN' && (
                        <>
                          <div className="absolute inset-0.5 rounded-sm border border-dashed border-[#a855f7] bg-[#7c3aed]/18 pointer-events-none z-10" />
                          <span className="absolute bottom-0.5 left-1 z-15 px-1 rounded-xs bg-[#581c87]/92 text-[#f3e8ff] text-[7px] font-mono font-bold leading-tight pointer-events-none">
                            RIFT NEXT
                          </span>
                        </>
                      )}
                      {tile.hazardWarning === 'ASH_SQUALL' && (
                        <>
                          <div className="absolute inset-0.5 rounded-sm border border-dashed border-[#f97316] bg-[#ea580c]/15 pointer-events-none z-10" />
                          <span className="absolute bottom-0.5 left-1 z-15 px-1 rounded-xs bg-[#9a3412]/92 text-[#ffedd5] text-[7px] font-mono font-bold leading-tight pointer-events-none">
                            SQUALL ◄
                          </span>
                        </>
                      )}
                      {tile.hazardWarning === 'CONDUIT_SURGE' && (
                        <>
                          <div className="absolute inset-0.5 rounded-sm border border-dashed border-[#38bdf8] bg-[#0284c7]/15 pointer-events-none z-10" />
                          <span className="absolute bottom-0.5 left-1 z-15 px-1 rounded-xs bg-[#0c4a6e]/92 text-[#e0f2fe] text-[7px] font-mono font-bold leading-tight pointer-events-none">
                            ARC NEXT
                          </span>
                        </>
                      )}
                      {tile.hazardWarning === 'SPORE_POD' && (
                        <>
                          <div className="absolute inset-0.5 rounded-sm border border-dashed border-[#22c55e] bg-[#15803d]/18 pointer-events-none z-10" />
                          <span className="absolute bottom-0.5 left-1 z-15 px-1 rounded-xs bg-[#14532d]/92 text-[#dcfce7] text-[7px] font-mono font-bold leading-tight pointer-events-none">
                            SPORE
                          </span>
                        </>
                      )}

                      {/* Wave Warning Marker on Edge Tiles */}
                      {waveMarker && !unit && (
                        <div
                          className="absolute bottom-1 right-1 z-20 px-1 py-0.5 rounded bg-[#b45309] border border-[#fef3c7]/60 text-white text-[9px] font-mono font-bold leading-none pointer-events-none shadow-sm"
                          title={
                            waveMarker.hidden
                              ? 'Hidden incoming reinforcement'
                              : `Incoming ${waveMarker.unitClass}`
                          }
                        >
                          {waveMarker.hidden
                            ? 'WAVE ?'
                            : `IN: ${waveMarker.unitClass.slice(0, 3)}`}
                        </div>
                      )}

                      {/* Abyssal Chasm Depth Artwork */}
                      {!hex && tile.terrain === 'CHASM' && (
                        <svg
                          viewBox="0 0 64 64"
                          className="absolute inset-0 w-full h-full pointer-events-none"
                          aria-hidden="true"
                        >
                          <defs>
                            <radialGradient id={`chasm-${x}-${y}`} cx="50%" cy="50%" r="55%">
                              <stop offset="0%" stopColor="#020617" stopOpacity="0.95" />
                              <stop offset="68%" stopColor="#0f172a" stopOpacity="0.88" />
                              <stop offset="100%" stopColor="#334155" stopOpacity="0.72" />
                            </radialGradient>
                          </defs>
                          <rect width="64" height="64" fill={`url(#chasm-${x}-${y})`} />
                          {/* Jagged rocky cliff rim */}
                          <path
                            d="M2,10 L14,4 L28,9 L44,3 L60,8 L62,22 L56,39 L61,55 L46,61 L27,57 L11,62 L3,48 L7,28 Z"
                            fill="none"
                            stroke="#64748b"
                            strokeWidth="2.2"
                            strokeOpacity="0.75"
                          />
                          {/* Deep mist fissures */}
                          <path
                            d="M16 24 C24 29, 38 21, 48 27 M18 42 C28 36, 40 44, 49 38"
                            stroke="#38bdf8"
                            strokeWidth="1.2"
                            strokeOpacity="0.22"
                            fill="none"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}

                      {/* Sunpetal Grove Lush Foliage & Blossoms */}
                      {tile.terrain === 'BLOSSOM' && (
                        <svg
                          viewBox="0 0 64 64"
                          className="absolute inset-0 w-full h-full pointer-events-none"
                          aria-hidden="true"
                        >
                          <circle cx="14" cy="14" r="7" fill="#15803d" fillOpacity="0.45" />
                          <circle cx="50" cy="48" r="8" fill="#15803d" fillOpacity="0.42" />
                          <g transform="translate(5, 5)">
                            <circle cx="10" cy="5.5" r="2.8" fill="#f97316" stroke="#1e293b" strokeWidth="0.9" />
                            <circle cx="5.5" cy="11" r="2.8" fill="#fb923c" stroke="#1e293b" strokeWidth="0.9" />
                            <circle cx="14.5" cy="11" r="2.8" fill="#ea580c" stroke="#1e293b" strokeWidth="0.9" />
                            <circle cx="10" cy="10.5" r="2" fill="#fef3c7" />
                          </g>
                          <g transform="translate(41, 40) scale(0.85)">
                            <circle cx="10" cy="5.5" r="2.6" fill="#fb923c" stroke="#1e293b" strokeWidth="0.9" />
                            <circle cx="6" cy="10.5" r="2.6" fill="#ea580c" stroke="#1e293b" strokeWidth="0.9" />
                            <circle cx="14" cy="10.5" r="2.6" fill="#f97316" stroke="#1e293b" strokeWidth="0.9" />
                            <circle cx="10" cy="9.5" r="1.8" fill="#fef3c7" />
                          </g>
                        </svg>
                      )}

                      {/* Briar Thicket Dense Brush Overlay */}
                      {tile.terrain === 'THICKET' && (
                        <>
                          <svg
                            viewBox="0 0 64 64"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            aria-hidden="true"
                          >
                            <circle cx="13" cy="14" r="8" fill="#365314" fillOpacity="0.58" />
                            <circle cx="51" cy="14" r="7" fill="#3f6212" fillOpacity="0.55" />
                            <circle cx="15" cy="50" r="8" fill="#3f6212" fillOpacity="0.58" />
                            <circle cx="50" cy="49" r="9" fill="#365314" fillOpacity="0.58" />
                            <path
                              d="M6 20 C16 14, 24 24, 14 30 M58 18 C48 14, 42 24, 52 29 M8 44 C18 40, 22 50, 14 56 M56 45 C46 40, 42 52, 50 57"
                              stroke="#bef264"
                              strokeWidth="1.6"
                              strokeOpacity="0.65"
                              strokeLinecap="round"
                              fill="none"
                            />
                            <path
                              d="M11 11 L15 16 M49 12 L45 17 M12 52 L17 47 M52 51 L47 46"
                              stroke="#1a2e05"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                          </svg>
                          {!unit && !tile.trap && !tile.hasFlag && !reachable && (
                            <span className="relative z-10 px-1 rounded-xs bg-[#1a2e05]/85 border border-[#84cc16]/50 text-[8px] font-mono font-bold text-[#d9f99d] leading-tight pointer-events-none">
                              Thicket · 2 Mv
                            </span>
                          )}
                        </>
                      )}

                      {/* High Ground Sunlit Plateau Elevation Overlay */}
                      {tile.terrain === 'HIGH_GROUND' && (
                        <>
                          <svg
                            viewBox="0 0 64 64"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            aria-hidden="true"
                          >
                            <path
                              d="M6 52 L11 45 H53 L58 52 V58 H6 Z"
                              fill="#78350f"
                              fillOpacity="0.52"
                            />
                            <path
                              d="M8 14 L14 8 H50 L56 14"
                              stroke="#fef3c7"
                              strokeWidth="1.8"
                              strokeOpacity="0.72"
                              strokeLinecap="round"
                              fill="none"
                            />
                            <path
                              d="M12 46 H52"
                              stroke="#fbbf24"
                              strokeWidth="1.6"
                              strokeOpacity="0.75"
                              strokeLinecap="round"
                            />
                            <path
                              d="M27 16 L32 10 L37 16"
                              stroke="#fef3c7"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              fill="none"
                            />
                          </svg>
                          {!unit && !tile.trap && !tile.hasFlag && !reachable && (
                            <span className="relative z-10 px-1 rounded-xs bg-[#78350f]/85 border border-[#fbbf24]/60 text-[8px] font-mono font-bold text-[#fef3c7] leading-tight pointer-events-none">
                              High · +1 Rng
                            </span>
                          )}
                        </>
                      )}

                      {/* Conduit Runic Stone Socket */}
                      {tile.terrain === 'CONDUIT' && !unit && (
                        <div className="relative flex items-center justify-center pointer-events-none">
                          <div className="w-8 h-8 rounded-full border border-[#38bdf8]/70 bg-[#0c4a6e]/40 flex items-center justify-center shadow-inner">
                            <div className="w-4 h-4 rotate-45 border-2 border-[#7dd3fc] bg-[#0284c7]/80 flex items-center justify-center">
                              <div className="w-1.5 h-1.5 bg-[#e0f2fe]" />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Reachable Move Indicator */}
                      {reachable && !unit && (
                        <div className="absolute inset-1.5 rounded-md border-2 border-[#38bdf8]/90 bg-[#0ea5e9]/22 flex items-center justify-center pointer-events-none shadow-xs">
                          <div
                            className={`w-3 h-3 rotate-45 border border-white transition-transform duration-150 ${
                              isHovered ? 'bg-[#38bdf8] scale-125' : 'bg-[#0ea5e9]/85'
                            }`}
                          />
                        </div>
                      )}

                      {/* Monolith with Ground Shadow */}
                      {tile.terrain === 'MONOLITH' && (
                        <div className="relative flex items-center justify-center pointer-events-none">
                          <div className="absolute -bottom-1 w-9 h-3 rounded-full bg-slate-950/45 blur-[1px]" />
                          <MonolithSprite className="relative w-10 h-10 sm:w-12 sm:h-12 drop-shadow-md" />
                        </div>
                      )}

                      {/* Volatile Sunpetal Pod */}
                      {tile.terrain === 'VOLATILE_POD' && (
                        <div className="relative flex flex-col items-center justify-center w-full h-full pointer-events-none">
                          <div className="w-8 h-2.5 rounded-full bg-slate-950/45 blur-[1px] absolute bottom-2" />
                          <VolatilePodSprite className="relative w-8 h-8 sm:w-10 sm:h-10 drop-shadow-md" />
                          <span className="relative px-1 rounded-xs bg-slate-900/80 text-[8px] font-mono font-bold uppercase tracking-tight text-[#fdba74] leading-tight mt-0.5">
                            Pod +2
                          </span>
                        </div>
                      )}

                      {/* Armed Traps on Walkable Tiles */}
                      {tile.trap && !unit && (
                        <div
                          className="flex flex-col items-center justify-center pointer-events-none z-10"
                          title={
                            tile.trap === 'EMBER_MINE'
                              ? 'Ember Mine: 3 dmg + Marked'
                              : 'Sunpetal Snare: 1 dmg + Rooted'
                          }
                        >
                          {tile.trap === 'EMBER_MINE' ? (
                            <EmberMineSprite className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-sm" />
                          ) : (
                            <RootSnareSprite className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-sm" />
                          )}
                          <span
                            className={`px-1 rounded-xs bg-slate-950/80 text-[8px] font-mono font-bold uppercase leading-tight ${
                              tile.trap === 'EMBER_MINE' ? 'text-[#fca5a5]' : 'text-[#86efac]'
                            }`}
                          >
                            {tile.trap === 'EMBER_MINE' ? 'Mine' : 'Snare'}
                          </span>
                        </div>
                      )}

                      {/* Sanctuary Shrine */}
                      {tile.terrain === 'SHRINE' && (
                        <div className="relative flex flex-col items-center justify-center w-full h-full pointer-events-none">
                          <div className="w-9 h-3 rounded-full bg-slate-950/45 blur-[1px] absolute bottom-2.5" />
                          <ShrineSprite
                            className="relative w-9 h-9 sm:w-11 sm:h-11 drop-shadow-md"
                            damaged={(tile.shrineHp ?? 4) < (tile.shrineMaxHp ?? 4)}
                          />
                          <div className="relative w-4/5 flex items-center justify-center gap-0.5 mt-0.5 bg-slate-950/65 p-0.5 rounded-xs">
                            {Array.from({ length: tile.shrineMaxHp ?? 4 }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`h-1 flex-1 rounded-xs ${
                                  idx < (tile.shrineHp ?? 0)
                                    ? 'bg-[#fb923c]'
                                    : 'bg-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                          {tile.shrineShielded && (
                            <div className="absolute inset-0.5 rounded-lg border-2 border-[#38bdf8] pointer-events-none" />
                          )}
                        </div>
                      )}

                      {/* Battle Royale Storm Hazard Overlays */}
                      {tile.stormState === 'ACTIVE' && (
                        <>
                          <div
                            className="absolute inset-0 pointer-events-none opacity-85"
                            style={{
                              backgroundImage:
                                'radial-gradient(circle at center, rgba(127,29,29,0.28), rgba(88,28,135,0.45)), repeating-linear-gradient(135deg, rgba(220,38,38,0.22), rgba(220,38,38,0.22) 5px, transparent 5px, transparent 11px)',
                            }}
                          />
                          <span className="absolute bottom-0.5 left-1 z-10 px-1 rounded-xs bg-[#7f1d1d]/95 border border-[#fca5a5]/40 text-white text-[8px] font-mono font-bold leading-tight pointer-events-none">
                            STORM -2
                          </span>
                        </>
                      )}
                      {tile.stormState === 'WARNING' && (
                        <>
                          <div className="absolute inset-0.5 border border-dashed border-[#f59e0b] bg-[#f59e0b]/18 pointer-events-none" />
                          <span className="absolute bottom-0.5 left-1 z-10 px-1 rounded-xs bg-[#92400e]/95 text-[#fef3c7] text-[7px] font-mono font-bold leading-tight pointer-events-none">
                            CLOSING
                          </span>
                        </>
                      )}

                      {/* Extraction Zone Marker */}
                      {tile.terrain === 'EXTRACT_ZONE' && !unit && !tile.hasFlag && (
                        <div className="flex flex-col items-center justify-center w-full h-full pointer-events-none">
                          <ExtractZoneSprite className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-sm" />
                          <span className="px-1 rounded-xs bg-slate-900/80 text-[8px] font-mono font-bold uppercase text-[#7dd3fc] leading-tight">
                            Extract
                          </span>
                        </div>
                      )}

                      {/* Flag / Sunpetal Vault Core */}
                      {tile.hasFlag && !unit && (
                        <div className="flex flex-col items-center justify-center w-full h-full pointer-events-none z-10">
                          <FlagCoreSprite className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-md" />
                          <span className="px-1 rounded-xs bg-slate-900/85 text-[8px] font-mono font-bold uppercase text-[#fdba74] leading-tight">
                            Core
                          </span>
                        </div>
                      )}

                      {/* Control Zone A / B / C Pad */}
                      {(tile.terrain === 'ZONE_A' ||
                        tile.terrain === 'ZONE_B' ||
                        tile.terrain === 'ZONE_C') && (
                        <div
                          className={`pointer-events-none flex flex-col items-center justify-center ${
                            unit
                              ? 'absolute top-0.5 left-0.5 z-10 scale-75 origin-top-left'
                              : 'w-full h-full'
                          }`}
                        >
                          <ZonePadSprite
                            letter={
                              tile.terrain === 'ZONE_A'
                                ? 'A'
                                : tile.terrain === 'ZONE_B'
                                ? 'B'
                                : 'C'
                            }
                            owner={tile.zoneOwner ?? 'NEUTRAL'}
                            className={
                              unit ? 'w-6 h-6 drop-shadow-sm' : 'w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm'
                            }
                          />
                          {!unit && (
                            <span
                              className={`px-1 rounded-xs bg-slate-950/80 text-[8px] font-mono font-bold uppercase leading-tight ${
                                tile.zoneOwner === 'PLAYER'
                                  ? 'text-[#93c5fd]'
                                  : tile.zoneOwner === 'ENEMY'
                                  ? 'text-[#fca5a5]'
                                  : 'text-slate-200'
                              }`}
                            >
                              {tile.zoneOwner === 'PLAYER'
                                ? 'Squad'
                                : tile.zoneOwner === 'ENEMY'
                                ? 'Foe'
                                : 'Open'}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Enemy Relay Beacon (Assault Target) */}
                      {tile.terrain === 'BEACON' && (
                        <div className="relative flex flex-col items-center justify-center w-full h-full pointer-events-none">
                          <div className="w-9 h-3 rounded-full bg-slate-950/45 blur-[1px] absolute bottom-2.5" />
                          <BeaconSprite
                            className="relative w-8 h-8 sm:w-10 sm:h-10 drop-shadow-md"
                            damaged={(tile.beaconHp ?? 4) < (tile.beaconMaxHp ?? 4)}
                          />
                          <div className="relative w-4/5 flex items-center justify-center gap-0.5 mt-0.5 bg-slate-950/65 p-0.5 rounded-xs">
                            {Array.from({ length: tile.beaconMaxHp ?? 4 }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`h-1 flex-1 rounded-xs ${
                                  idx < (tile.beaconHp ?? 0)
                                    ? 'bg-[#ef4444]'
                                    : 'bg-slate-600'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Unit Piece Standing on Terrain Shadow */}
                      {unit && unitMeta && (!hex || tokenView === 'PORTRAIT') && (
                        <div
                          className={`relative flex flex-col items-center justify-center w-full h-full pointer-events-none ${
                            isUnitHit ? 'animate-unit-hit' : isUnitActing ? 'animate-unit-lunge' : ''
                          }`}
                        >
                          {/* Ground Contact Shadow */}
                          <div className="absolute bottom-3 w-9 sm:w-11 h-3 rounded-full bg-slate-950/55 blur-[1.5px]" />

                          {/* Shield Aura Ring */}
                          {unit.shielded && (
                            <div className="absolute inset-1 rounded-full border-2 border-[#38bdf8] bg-[#0ea5e9]/10 z-10" />
                          )}

                          {/* Flag / Vault Core Carrier Stamp or Convoy Stamp */}
                          {unit.carryingFlag ? (
                            <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 z-30 px-1.5 py-0.5 rounded-xs bg-[#ea580c] text-white border border-white text-[8px] font-mono font-bold leading-none shadow-sm">
                              CORE
                            </div>
                          ) : unit.isConvoy ? (
                            <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 z-30 px-1.5 py-0.5 rounded-xs bg-[#b45309] text-white border border-white text-[8px] font-mono font-bold leading-none shadow-sm">
                              CONVOY
                            </div>
                          ) : null}

                          {/* Marked Indicator */}
                          {unit.marked && (
                            <div className="absolute top-0.5 left-1 z-20 px-1 rounded-xs bg-[#ea580c] text-white border border-white/60 text-[9px] font-mono font-bold leading-tight">
                              +1
                            </div>
                          )}

                          {/* Wild / Prize / Boss Indicator */}
                          {unit.isBoss ? (
                            <div className="absolute top-0.5 right-1 z-20 px-1 rounded-xs text-[8px] font-mono font-bold text-[#fef3c7] bg-[#991b1b] border border-[#f59e0b] leading-tight shadow-xs">
                              BOSS
                            </div>
                          ) : (
                            (unit.isWild || unit.isPrize) && (
                              <div
                                className={`absolute top-0.5 right-1 z-20 px-1 rounded-xs text-[8px] font-mono font-bold text-white leading-tight border border-white/40 ${
                                  unit.isPrize ? 'bg-[#b91c1c]' : 'bg-[#1b4332]'
                                }`}
                              >
                                {unit.isPrize ? 'PRIZE' : 'WILD'}
                              </div>
                            )
                          )}

                          {/* Player Readiness Pips (Move + Action) */}
                          {unit.faction === 'PLAYER' && (
                            <div className="absolute top-0.5 right-0.5 z-20 flex items-center gap-1 bg-slate-900/85 px-1 py-0.5 rounded-xs border border-slate-500/70">
                              <span
                                className={`w-1.5 h-1.5 rotate-45 ${
                                  !unit.hasMoved ? 'bg-[#38bdf8]' : 'bg-slate-600'
                                }`}
                                title="Move available"
                              />
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  !unit.hasActed ? 'bg-[#fb923c]' : 'bg-slate-600'
                                }`}
                                title="Action available"
                              />
                            </div>
                          )}

                          {/* Unit Medallion (Circular Portrait Token) OR Ground-Standing Vector Sprite */}
                          <div className="relative z-10">
                            {unit.isConvoy ? (
                              <div
                                className={`w-11 h-11 sm:w-13 sm:h-13 flex items-center justify-center transition-transform duration-150 ${
                                  unit.hasMoved && unit.hasActed ? 'opacity-70 saturate-75' : ''
                                }`}
                              >
                                <ConvoySprite className="w-full h-full drop-shadow-[0_2px_3px_rgba(15,23,42,0.75)]" />
                              </div>
                            ) : tokenView === 'PORTRAIT' && !imgErrors[portraitKey] ? (
                              <div
                                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 overflow-hidden shadow-md transition-transform duration-150 ${
                                  unitMeta.frameBgClass
                                } ${
                                  unit.faction === 'PLAYER'
                                    ? 'border-[#38bdf8] ring-1 ring-slate-900/70'
                                    : unit.isBoss
                                    ? 'border-[#f59e0b] ring-2 ring-[#b91c1c] scale-105'
                                    : unit.isWild || unit.isPrize
                                    ? 'border-[#f59e0b] ring-1 ring-slate-900/70'
                                    : 'border-[#ef4444] ring-1 ring-slate-900/70'
                                } ${
                                  unit.faction === 'PLAYER' && unit.hasMoved && unit.hasActed
                                    ? 'opacity-70 saturate-75'
                                    : ''
                                }`}
                              >
                                <img
                                  src={portraitSrc}
                                  alt={`${unit.name} (${unitMeta.classTitle})`}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setImgErrors((prev) => ({
                                      ...prev,
                                      [portraitKey]: true,
                                    }))
                                  }
                                  className="w-full h-full object-cover object-top"
                                />
                              </div>
                            ) : (
                              <div
                                className={`w-11 h-11 sm:w-13 sm:h-13 flex items-center justify-center transition-transform duration-150 ${
                                  unit.faction === 'PLAYER' && unit.hasMoved && unit.hasActed
                                    ? 'opacity-70 saturate-75'
                                    : ''
                                }`}
                              >
                                <UnitSprite
                                  unitClass={unit.unitClass}
                                  className="w-full h-full drop-shadow-[0_2px_3px_rgba(15,23,42,0.75)]"
                                />
                              </div>
                            )}

                            {/* Stylized Unit-Class Emblem Stamp */}
                            <div
                              className="absolute -bottom-0.5 -left-1 w-4 h-4 rounded-full bg-[#faf6f0] border border-slate-800 flex items-center justify-center shadow-xs"
                              title={
                                unit.isConvoy
                                  ? 'Supply Convoy · Escort Objective'
                                  : `${unitMeta.classTitle} · ${unitMeta.roleTag}`
                              }
                            >
                              {unit.isConvoy ? (
                                <ConvoyClassIcon className="w-2.5 h-2.5" />
                              ) : (
                                <UnitClassIcon unitClass={unit.unitClass} className="w-2.5 h-2.5" />
                              )}
                            </div>

                            {/* Armor Badge Stamp when Armored */}
                            {effectiveArmor > 0 && (
                              <div
                                className="absolute -bottom-0.5 -right-1 px-0.5 min-w-[15px] h-4 rounded-xs bg-[#0f172a] text-white border border-slate-400 flex items-center justify-center gap-0.5 text-[8px] font-mono font-bold shadow-xs"
                                title={`${effectiveArmor} Armor`}
                              >
                                <Shield className="w-2.5 h-2.5 text-[#38bdf8]" />
                                <span>{effectiveArmor}</span>
                              </div>
                            )}
                          </div>

                          {/* High-Contrast HP Strip Over Map Terrain */}
                          <div className="relative z-10 w-[86%] flex items-center gap-1 mt-0.5 px-1 py-0.5 rounded-xs bg-slate-950/82 border border-slate-700/80 shadow-xs">
                            <div className="flex-1 h-1.5 bg-slate-700 rounded-xs overflow-hidden flex">
                              <div
                                className={`h-full transition-all duration-200 ${
                                  unit.faction === 'PLAYER'
                                    ? 'bg-[#38bdf8]'
                                    : unit.isPrize || unit.isWild
                                    ? 'bg-[#f59e0b]'
                                    : 'bg-[#ef4444]'
                                }`}
                                style={{
                                  width: `${Math.max(
                                    0,
                                    Math.min(100, (unit.hp / unit.maxHp) * 100)
                                  )}%`,
                                }}
                              />
                            </div>
                            <span className="text-[9px] font-mono font-bold tabular-nums text-white leading-none">
                              {unit.hp}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Telegraphed Threat Crosshair */}
                      {isThreatened && (
                        <div className="absolute inset-0.5 rounded-md border-2 border-dashed border-[#ef4444] pointer-events-none flex items-start justify-start p-0.5 z-15">
                          <span className="px-1 bg-[#dc2626] text-white text-[9px] font-mono font-semibold leading-tight rounded-xs shadow-xs">
                            !
                          </span>
                        </div>
                      )}

                      {/* Boss Multi-Tile Splash Crosshair */}
                      {!isThreatened && isSplashThreatened && (
                        <div className="absolute inset-0.5 rounded-md border-2 border-dashed border-[#f97316] bg-[#ea580c]/14 pointer-events-none flex items-start justify-start p-0.5 z-15">
                          <span className="px-1 bg-[#ea580c] text-white text-[8px] font-mono font-bold leading-tight rounded-xs shadow-xs">
                            SPLASH
                          </span>
                        </div>
                      )}

                      {/* Push Preview Destination Highlight */}
                      {pushPreviewData &&
                        pushPreviewData.finalX === x &&
                        pushPreviewData.finalY === y && (
                          <div
                            className={`absolute inset-0.5 rounded-md border-2 pointer-events-none flex items-end justify-center pb-0.5 z-20 ${
                              pushPreviewData.isHazard
                                ? 'border-[#f87171] bg-[#b91c1c]/30 animate-pulse'
                                : 'border-[#fb923c] bg-[#ea580c]/25'
                            }`}
                          >
                            <span
                              className={`inline-flex items-center gap-1 px-1 py-0.5 text-white text-[9px] font-mono font-semibold rounded-xs whitespace-nowrap shadow-sm ${
                                pushPreviewData.isHazard ? 'bg-[#7f1d1d]' : 'bg-[#0f172a]'
                              }`}
                            >
                              {hoverAbilityPreview?.isLethal && (
                                <Skull className="w-2.5 h-2.5 text-[#fca5a5]" />
                              )}
                              <span>{pushPreviewData.label}</span>
                            </span>
                          </div>
                        )}

                      {/* Cross-Unit & Environmental Combo Setup Highlight */}
                      {comboForTile && !tilePreview && !moveStrikeTarget && (
                        <div
                          title={comboForTile.summary}
                          className={`absolute inset-0.5 rounded-md border pointer-events-none z-20 ${
                            comboForTile.kind === 'LETHAL'
                              ? 'border-[#ef4444]/85'
                              : comboForTile.kind === 'POD'
                              ? 'border-[#fb923c]/90'
                              : 'border-[#f59e0b]/85'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 px-1 py-0.5 rounded-xs text-[7px] font-mono font-bold leading-none shadow-sm border ${
                              comboForTile.kind === 'LETHAL'
                                ? 'bg-[#991b1b] text-[#fef2f2] border-[#fca5a5]/50'
                                : comboForTile.kind === 'POD'
                                ? 'bg-[#9a3412] text-[#ffedd5] border-[#fdba74]/50'
                                : 'bg-[#0f172a]/92 text-[#fde68a] border-[#f59e0b]/60'
                            }`}
                          >
                            {comboForTile.badge}
                          </span>
                        </div>
                      )}

                      {/* Move-to-Strike Reachable Target Ring */}
                      {moveStrikeTarget && (
                        <div
                          aria-hidden="true"
                          className={`absolute inset-0.5 rounded-md border-2 border-dashed pointer-events-none z-25 flex items-start justify-center pt-0.5 ${
                            moveStrikeTarget.isLethal
                              ? 'border-[#ef4444] bg-[#991b1b]/22'
                              : 'border-[#f59e0b] bg-[#f59e0b]/18'
                          }`}
                        >
                          <span
                            className={`inline-flex items-center gap-0.5 px-1 py-0.5 rounded-xs text-[8px] font-mono font-bold leading-none shadow-sm ${
                              moveStrikeTarget.isLethal
                                ? 'bg-[#991b1b] text-[#fef2f2]'
                                : 'bg-[#0f172a] text-[#fde68a]'
                            }`}
                          >
                            {moveStrikeTarget.isLethal && (
                              <Skull className="w-2.5 h-2.5 text-[#fca5a5]" />
                            )}
                            <span>{moveStrikeTarget.isLethal ? 'LETHAL' : 'IN RANGE'}</span>
                          </span>
                        </div>
                      )}

                      {/* Lethal Skull Target Tile Stamp */}
                      {tilePreview?.isLethal && (
                        <div
                          aria-hidden="true"
                          className="absolute top-0.5 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-0.5 px-1 py-0.5 rounded-xs bg-[#991b1b] text-[#fef2f2] border border-[#fecaca]/60 text-[8px] font-mono font-bold leading-none shadow-md pointer-events-none"
                        >
                          <Skull className="w-2.5 h-2.5" />
                          <span>KILL</span>
                        </div>
                      )}

                      {/* Live Move-to-Strike Hover Preview Tooltip */}
                      {activeMovePreview && (
                        <div
                          role="tooltip"
                          className={`absolute ${
                            y <= 1 ? 'top-[104%] mt-1' : 'bottom-[104%] mb-1'
                          } ${
                            x <= 1
                              ? 'left-0'
                              : x >= GRID_COLS - 2
                              ? 'right-0'
                              : 'left-1/2 -translate-x-1/2'
                          } z-50 w-max max-w-[248px] rounded-lg border border-[#38bdf8] bg-[#0f172a] text-[#faf6f0] px-2.5 py-2 shadow-xl pointer-events-none text-left`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-[10px] font-mono font-semibold text-[#7dd3fc]">
                              Move → {String.fromCharCode(65 + x)}
                              {y + 1} · {activeMovePreview.abilityName}
                            </span>
                            {activeMovePreview.targets.some((t) => t.isLethal) && (
                              <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded-xs bg-[#991b1b] text-[#fef2f2] text-[8px] font-mono font-bold leading-none shrink-0">
                                <Skull className="w-2.5 h-2.5" />
                                <span>LETHAL</span>
                              </span>
                            )}
                          </div>

                          {activeMovePreview.tileNotes.length > 0 && (
                            <div className="text-[10px] text-[#bbf7d0] leading-tight mb-1 space-y-0.5">
                              {activeMovePreview.tileNotes.map((note, idx) => (
                                <div key={idx}>{note}</div>
                              ))}
                            </div>
                          )}

                          {activeMovePreview.targets.length > 0 ? (
                            <div className="pt-1 border-t border-slate-700/80 space-y-1">
                              <div className="text-[9px] font-mono text-slate-400">
                                Targets in range ({activeMovePreview.targets.length}):
                              </div>
                              {activeMovePreview.targets.slice(0, 3).map((tgt) => (
                                <div
                                  key={`${tgt.x}-${tgt.y}`}
                                  className="text-[10px] font-mono leading-tight flex items-center justify-between gap-2"
                                >
                                  <span className="text-slate-200 truncate max-w-[115px]">
                                    {tgt.targetName}
                                  </span>
                                  <span
                                    className={`font-semibold shrink-0 ${
                                      tgt.isLethal
                                        ? 'text-[#fca5a5]'
                                        : tgt.hasCollision
                                        ? 'text-[#fde68a]'
                                        : 'text-[#fdba74]'
                                    }`}
                                  >
                                    {tgt.headline}
                                  </span>
                                </div>
                              ))}
                              {activeMovePreview.targets.length > 3 && (
                                <div className="text-[9px] font-mono text-slate-400">
                                  +{activeMovePreview.targets.length - 3} more targets
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-[10px] text-slate-400">
                              No targets in range from this tile
                            </div>
                          )}
                        </div>
                      )}

                      {/* Live Damage / Knockback / Lethal Hover Preview Tooltip */}
                      {tilePreview && (
                        <div
                          role="tooltip"
                          className={`absolute ${
                            y <= 1 ? 'top-[104%] mt-1' : 'bottom-[104%] mb-1'
                          } ${
                            x <= 1
                              ? 'left-0'
                              : x >= GRID_COLS - 2
                              ? 'right-0'
                              : 'left-1/2 -translate-x-1/2'
                          } z-50 w-max max-w-[238px] rounded-lg border bg-[#0f172a] text-[#faf6f0] px-2.5 py-2 shadow-xl pointer-events-none text-left ${
                            tilePreview.isLethal
                              ? 'border-[#ef4444]'
                              : tilePreview.kind === 'HEAL'
                              ? 'border-[#10b981]'
                              : 'border-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-[10px] font-mono font-semibold text-slate-300 truncate">
                              {tilePreview.title}
                            </span>
                            {tilePreview.isLethal && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-[#991b1b] text-[#fef2f2] text-[9px] font-mono font-bold leading-none shrink-0">
                                <Skull className="w-2.5 h-2.5" />
                                <span>
                                  LETHAL
                                  {tilePreview.lethalCount > 1
                                    ? ` ×${tilePreview.lethalCount}`
                                    : ''}
                                </span>
                              </span>
                            )}
                          </div>

                          <div
                            className={`text-xs font-mono font-bold tabular-nums leading-snug ${
                              tilePreview.isLethal
                                ? 'text-[#fca5a5]'
                                : tilePreview.kind === 'HEAL'
                                ? 'text-[#6ee7b7]'
                                : tilePreview.kind === 'TRAP'
                                ? 'text-[#fcd34d]'
                                : 'text-[#fdba74]'
                            }`}
                          >
                            {tilePreview.headline}
                          </div>

                          {tilePreview.effects.length > 0 && (
                            <ul className="mt-1 space-y-0.5 text-[10px] text-slate-200 leading-tight">
                              {tilePreview.effects.map((eff, idx) => (
                                <li key={idx} className="flex items-start gap-1">
                                  <span className="text-slate-400">•</span>
                                  <span>{eff}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {tilePreview.secondaryHits.length > 0 && (
                            <div className="mt-1.5 pt-1 border-t border-slate-700/90 space-y-0.5 text-[10px] font-mono text-[#fed7aa] leading-tight">
                              {tilePreview.secondaryHits.map((hit, idx) => (
                                <div key={idx}>{hit}</div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Floating Combat Popups */}
                      {tilePopups.map((popup) => {
                        const toneClass =
                          popup.tone === 'heal'
                            ? 'bg-[#059669] text-white'
                            : popup.tone === 'shield'
                            ? 'bg-[#0284c7] text-white'
                            : popup.tone === 'push'
                            ? 'bg-[#ea580c] text-white'
                            : popup.tone === 'destroy'
                            ? 'bg-[#0f172a] text-[#fb923c]'
                            : 'bg-[#dc2626] text-white';

                        return (
                          <div
                            key={popup.id}
                            className={`animate-float-popup absolute -top-2 left-1/2 -translate-x-1/2 z-30 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold whitespace-nowrap shadow-md border border-white/25 pointer-events-none ${toneClass}`}
                          >
                            {popup.text}
                          </div>
                        );
                      })}

                      {/* Unit Banter Speech Bubbles */}
                      {tileBanter.map((bubble) => {
                        const placeBelow = y === 0;
                        const horizClass =
                          x === 0
                            ? 'left-0'
                            : x === GRID_COLS - 1
                            ? 'right-0'
                            : 'left-1/2 -translate-x-1/2';
                        const tailHorizClass =
                          x === 0
                            ? 'left-4'
                            : x === GRID_COLS - 1
                            ? 'right-4'
                            : 'left-1/2 -translate-x-1/2';
                        const isPlayerBubble = bubble.faction === 'PLAYER';
                        const isCrit = bubble.trigger === 'CRITICAL_ATTACK';

                        const bubbleSurface = isPlayerBubble
                          ? isCrit
                            ? 'bg-[#faf6f0] text-slate-900 border-[#ea580c]'
                            : 'bg-[#faf6f0] text-slate-900 border-slate-700'
                          : 'bg-[#1e293b] text-[#faf6f0] border-[#dc2626]';

                        const tailSurface = isPlayerBubble
                          ? isCrit
                            ? 'bg-[#faf6f0] border-[#ea580c]'
                            : 'bg-[#faf6f0] border-slate-700'
                          : 'bg-[#1e293b] border-[#dc2626]';

                        return (
                          <div
                            key={bubble.id}
                            role="status"
                            aria-live="polite"
                            className={`animate-banter-bubble absolute ${
                              placeBelow ? 'top-[96%] mt-1' : 'bottom-[96%] mb-1'
                            } ${horizClass} z-40 w-max max-w-[168px] sm:max-w-[196px] px-2.5 py-1.5 rounded-lg border shadow-md pointer-events-none text-left ${bubbleSurface}`}
                          >
                            <div
                              className={`text-[9px] font-mono font-semibold leading-none mb-0.5 ${
                                isPlayerBubble
                                  ? isCrit
                                    ? 'text-[#c2410c]'
                                    : 'text-[#1b4332]'
                                  : 'text-[#fca5a5]'
                              }`}
                            >
                              {bubble.speakerLabel}
                            </div>
                            <div className="text-[11px] font-medium leading-snug">
                              {bubble.text}
                            </div>
                            <span
                              aria-hidden="true"
                              className={`absolute w-2 h-2 rotate-45 ${tailHorizClass} ${
                                placeBelow
                                  ? '-top-1 border-t border-l'
                                  : '-bottom-1 border-r border-b'
                              } ${tailSurface}`}
                            />
                          </div>
                        );
                      })}
                      </>}
                    </button>
                  );
                })
              )}
              {hex && tiles.flat().filter((tile) => tile.terrain === 'MONOLITH' || tile.fireTurns).map((tile) => {
                const point = center(tile.x, tile.y);
                const burning = Boolean(tile.fireTurns);
                const art = burning ? 'aqueduct-burning-brush' : 'aqueduct-stone-barrier';
                return (
                  <div key={`hazard-${tile.x}-${tile.y}`} aria-hidden="true"
                    data-hazard-art={burning ? 'fire' : 'barrier'}
                    className="pointer-events-none absolute flex flex-col items-center"
                    style={{
                      left: `${point.x / boardWidth * 100}%`, top: `${point.y / boardHeight * 100}%`,
                      width: burning ? '8%' : '7%', transform: 'translate(-50%, -76%)',
                      zIndex: 10 + Math.floor(point.y / 44),
                    }}>
                    <img src={`/assets/ironbloom/environment/${art}.webp`} alt=""
                      className="aspect-square w-full object-contain object-bottom drop-shadow-md" />
                    {burning && (
                      <span className="rounded bg-[#a32919] px-1 font-mono text-[8px] font-bold text-[#fff1cf]">FIRE · {tile.fireTurns}</span>
                    )}
                  </div>
                );
              })}
              {hex && tiles.flat().filter((tile) => tile.terrain === 'SHRINE').map((tile) => {
                const point = center(tile.x, tile.y);
                const hp = tile.shrineHp ?? 0;
                const maxHp = tile.shrineMaxHp ?? 4;
                const state = hp === 0 ? 'destroyed' : hp < maxHp ? 'damaged' : 'intact';
                return (
                  <div key={`plinth-${tile.x}-${tile.y}`} aria-hidden="true"
                    data-plinth-state={state} className="pointer-events-none absolute flex flex-col items-center"
                    style={{
                      left: `${point.x / boardWidth * 100}%`, top: `${point.y / boardHeight * 100}%`,
                      width: '13%', transform: 'translate(-50%, -87%)', zIndex: 10 + Math.floor(point.y / 44),
                    }}>
                    <div className={`aspect-square w-full bg-no-repeat drop-shadow-md ${tile.shrineShielded && hp > 0 ? 'drop-shadow-[0_0_6px_#6ee7f8]' : ''}`}
                      style={{
                        backgroundImage: 'url(/assets/ironbloom/environment/aqueduct-plinth-states.webp)',
                        backgroundSize: '300% 100%',
                        backgroundPosition: `${state === 'intact' ? 0 : state === 'damaged' ? 50 : 100}% 0`,
                      }} />
                    <span className="rounded-sm bg-slate-950 px-1 text-[8px] font-semibold leading-tight text-amber-100">
                      {hp}/{maxHp} HP
                    </span>
                  </div>
                );
              })}
              {hex && units.filter((unit) => unit.hp > 0).map((unit) => {
                const point = center(unit.x, unit.y);
                const construct = tokenView === 'ICON' ? causewaySprites[unit.unitClass] : undefined;
                const portrait = getUnitPortrait(unit);
                const portraitKey = `ford-${unit.unitClass}-${unit.faction}`;
                const pilot = tokenView === 'ICON'
                  ? unit.unitClass === 'AILURUS' ? 'raid004c-kael' : unit.unitClass === 'KESTREL' ? 'raid004c-tarin' : undefined
                  : undefined;
                return (
                  <div key={unit.id} aria-hidden="true" className="pointer-events-none absolute flex flex-col items-center"
                    style={{
                      left: `${point.x / boardWidth * 100}%`, top: `${point.y / boardHeight * 100}%`,
                      width: '9%', transform: 'translate(-50%, -83%)', zIndex: 10 + Math.floor(point.y / 44),
                    }}>
                    <div className={`flex aspect-[5/4] w-full items-end justify-center drop-shadow-md ${pilot ? 'pl-[10%]' : ''}`}>
                      {pilot && <img className="mb-[6%] -mr-[13%] h-[84%] w-[37%] object-contain object-bottom"
                        src={`/assets/ironbloom/environment/${pilot}.webp`} alt="" />}
                      {tokenView === 'PORTRAIT' && portrait && !imgErrors[portraitKey] ? (
                        <img className="aspect-square w-[55%] rounded-full border-2 border-slate-900 bg-[#faf6f0] object-cover"
                          src={portrait} alt="" onError={() => setImgErrors((prior) => ({ ...prior, [portraitKey]: true }))} />
                      ) : construct ? <img className="h-full w-[80%] object-contain object-bottom"
                        src={`/assets/ironbloom/environment/${construct}.webp`} alt="" />
                        : <UnitSprite unitClass={unit.unitClass} className="h-[84%] w-[73%]" />}
                    </div>
                    <span className={`rounded-sm border border-slate-950 bg-slate-900 px-1 text-[8px] font-semibold leading-tight ${unit.faction === 'PLAYER' ? 'text-sky-200' : 'text-red-200'}`}>
                      {unit.hp} HP
                    </span>
                  </div>
                );
              })}
            </div>

            {/* SVG Overlay for Enemy Telegraphed Attack Vectors, Push Preview Arrows & Live Combat VFX */}
            <svg
              viewBox={`0 0 ${boardWidth} ${boardHeight}`}
              className={`absolute inset-0 w-full h-full pointer-events-none ${hex ? 'z-40' : 'z-20'}`}
              preserveAspectRatio="none"
            >
              <defs>
                <marker
                  id="threat-arrow"
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 Z" fill="#ef4444" />
                </marker>
                <marker
                  id="push-arrow"
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 Z" fill="#fb923c" />
                </marker>
                <marker
                  id="move-strike-arrow"
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 Z" fill="#f59e0b" />
                </marker>
              </defs>

              {units.map((u) => {
                if (u.hp <= 0 || u.faction !== 'ENEMY' || !u.intent) return null;
                const x1 = centerX(u.x, u.y);
                const y1 = centerY(u.y, u.x);
                const x2 = centerX(u.intent.targetX, u.intent.targetY);
                const y2 = centerY(u.intent.targetY, u.intent.targetX);

                return (
                  <g key={`intent-${u.id}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#ef4444"
                      strokeWidth="3.5"
                      strokeDasharray="8 6"
                      strokeOpacity="0.85"
                      markerEnd="url(#threat-arrow)"
                      className="animate-target-march"
                    />
                    {u.intent.splashCoords?.map((sc, sIdx) => (
                      <line
                        key={`splash-${u.id}-${sIdx}`}
                        x1={x2}
                        y1={y2}
                        x2={centerX(sc.x, sc.y)}
                        y2={centerY(sc.y, sc.x)}
                        stroke="#f97316"
                        strokeWidth="2.5"
                        strokeDasharray="5 5"
                        strokeOpacity="0.82"
                      />
                    ))}
                  </g>
                );
              })}

              {/* Cross-Unit / Hazard Combo Alignment Vectors */}
              {comboHighlights.map((combo) => {
                if (combo.hazardX === undefined || combo.hazardY === undefined) return null;
                return (
                  <line
                    key={`combo-${combo.x}-${combo.y}`}
                    x1={centerX(combo.x, combo.y)}
                    y1={centerY(combo.y, combo.x)}
                    x2={centerX(combo.hazardX!, combo.hazardY!)}
                    y2={centerY(combo.hazardY!, combo.hazardX!)}
                    stroke={combo.kind === 'LETHAL' ? '#ef4444' : '#f59e0b'}
                    strokeWidth="3.2"
                    strokeDasharray="6 4"
                    strokeOpacity="0.82"
                    markerEnd="url(#move-strike-arrow)"
                  />
                );
              })}

              {movementRoute.length > 1 && (
                <g data-movement-preview="true" strokeLinejoin="round" strokeLinecap="round">
                  <polyline points={routePoints(movementRoute)} fill="none" stroke="#102e38" strokeWidth="10" />
                  <polyline points={routePoints(movementRoute)} fill="none" stroke="#a3f1ff" strokeWidth="5" />
                  {movementRoute.slice(1).map(({ x, y }, index) => (
                    <circle key={`${x}-${y}`} cx={centerX(x, y)} cy={centerY(y, x)}
                      r={index === movementRoute.length - 2 ? 10 : 5}
                      fill="#a3f1ff" stroke="#102e38" strokeWidth="3" />
                  ))}
                </g>
              )}

              {/* Move-to-Strike Vectors from Hovered Blue Move Tile */}
              {moveTilePreview && !hex &&
                moveTilePreview.targets.map((tgt) => (
                  <line
                    key={`mv-tgt-${tgt.x}-${tgt.y}`}
                    x1={centerX(moveTilePreview.moveX, moveTilePreview.moveY)}
                    y1={centerY(moveTilePreview.moveY, moveTilePreview.moveX)}
                    x2={centerX(tgt.x, tgt.y)}
                    y2={centerY(tgt.y, tgt.x)}
                    stroke={tgt.isLethal ? '#ef4444' : '#f59e0b'}
                    strokeWidth="3.6"
                    strokeDasharray="7 4"
                    markerEnd="url(#move-strike-arrow)"
                  />
                ))}

              {hex && pushPreviewData && (
                <g data-shove-preview="true">
                  <polyline points={routePoints(pushPreviewData.path)} fill="none"
                    stroke="#432719" strokeWidth="10" strokeLinejoin="round" />
                  <polyline points={routePoints(pushPreviewData.path)} fill="none"
                    stroke="#fb923c" strokeWidth="5" strokeLinejoin="round" markerEnd="url(#push-arrow)" />
                  <g transform={`translate(${centerX(pushPreviewData.arrowX, pushPreviewData.arrowY)}, ${centerY(pushPreviewData.arrowY, pushPreviewData.arrowX)})`}>
                    {pushPreviewData.collision && <path d="M-10 -10l20 20m-20 0l20-20" stroke="#fff0bd" strokeWidth="4" />}
                    <text x="0" y="-20" textAnchor="middle" fill="#fff0bd" stroke="#392219"
                      strokeWidth="6" paintOrder="stroke" fontSize="22" fontWeight="750">
                      {pushPreviewData.label}
                    </text>
                  </g>
                </g>
              )}
              {!hex && pushPreviewData && (
                <line
                  x1={centerX(pushPreviewData.target.x, pushPreviewData.target.y)}
                  y1={centerY(pushPreviewData.target.y, pushPreviewData.target.x)}
                  x2={centerX(pushPreviewData.arrowX, pushPreviewData.arrowY)}
                  y2={centerY(pushPreviewData.arrowY, pushPreviewData.arrowX)}
                  stroke="#fb923c"
                  strokeWidth="4.8"
                  markerEnd="url(#push-arrow)"
                />
              )}

              {/* Live Combat VFX Bursts */}
              {vfxList.map((vfx) => {
                const x1 = centerX(vfx.fromX, vfx.fromY);
                const y1 = centerY(vfx.fromY, vfx.fromX);
                const x2 = centerX(vfx.toX, vfx.toY);
                const y2 = centerY(vfx.toY, vfx.toX);
                const strokeColor =
                  vfx.color ??
                  (vfx.kind === 'HEAL'
                    ? '#10b981'
                    : vfx.kind === 'BOLT'
                    ? '#38bdf8'
                    : vfx.kind === 'CAPTURE'
                    ? '#60a5fa'
                    : vfx.kind === 'TRAP'
                    ? '#22c55e'
                    : '#f97316');

                if (vfx.kind === 'BOLT') {
                  return (
                    <g key={vfx.id} className="animate-vfx-flash">
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={strokeColor}
                        strokeWidth="8"
                        strokeOpacity="0.45"
                        strokeLinecap="round"
                      />
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#ffffff"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle
                        cx={x2}
                        cy={y2}
                        r="28"
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="4"
                        className="animate-vfx-ring"
                      />
                    </g>
                  );
                }

                if (vfx.kind === 'SLASH') {
                  return (
                    <g key={vfx.id} className="animate-vfx-flash">
                      <path
                        d={`M ${x2 - 28} ${y2 - 22} Q ${x2 + 6} ${y2 - 6} ${x2 + 28} ${y2 + 24}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                      <path
                        d={`M ${x2 - 24} ${y2 - 18} Q ${x2 + 5} ${y2 - 5} ${x2 + 24} ${y2 + 20}`}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                      <circle
                        cx={x2}
                        cy={y2}
                        r="26"
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="3.5"
                        className="animate-vfx-ring"
                      />
                    </g>
                  );
                }

                // SHOCKWAVE / HEAL / CAPTURE / TRAP concentric burst
                return (
                  <g key={vfx.id}>
                    <circle
                      cx={x2}
                      cy={y2}
                      r="36"
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="5"
                      className="animate-vfx-ring"
                    />
                    <circle
                      cx={x2}
                      cy={y2}
                      r="18"
                      fill={strokeColor}
                      fillOpacity="0.28"
                      className="animate-vfx-flash"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Bottom Map Footer Plate */}
        <div className="mt-1.5 pl-6 flex items-center justify-between text-[10px] font-mono text-slate-300/80">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="w-3 h-3 text-[#fb923c]" />
            <span>{battlemap.label}</span>
          </span>
          <span>{hex ? 'Illustrated Hex Battlefield' : '8×6 Basin Sector Grid'}</span>
        </div>
      </div>

      {/* Compact Terrain Legend & Token Display Switch */}
      <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#0ea5e9]" />
            Move
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#ea580c]" />
            Target
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs border border-dashed border-[#dc2626]" />
            Telegraph
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f97316]" />
            Blossom (+1 Armor · +1 HP)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#4d7c0f] border border-[#1a2e05]" />
            Thicket (2 Move Cost)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#fbbf24] border border-[#92400e]" />
            High Ground (+1 Range)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rotate-45 border border-[#0ea5e9] bg-[#e0f2fe]" />
            Conduit (+1 EP)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#fb923c] border border-[#c2410c]" />
            Volatile Pod (+ Blast)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showCollisionPreview && !deploymentZoneActive && (
            <button
              type="button"
              onClick={() => setCombosEnabled((prev) => !prev)}
              aria-pressed={combosEnabled}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                combosEnabled
                  ? 'bg-[#fffbeb] text-[#92400e] border-[#f59e0b]/70 hover:border-[#d97706]'
                  : 'bg-slate-100 text-slate-500 border-slate-200 hover:text-slate-700'
              }`}
            >
              <Crosshair className="w-3 h-3" />
              <span>{combosEnabled ? 'Combos On' : 'Combos Off'}</span>
            </button>
          )}

          {onToggleBanter && (
            <button
              type="button"
              onClick={onToggleBanter}
              aria-pressed={banterEnabled}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                banterEnabled
                  ? 'bg-[#faf6f0] text-slate-900 border-slate-300 hover:border-slate-400'
                  : 'bg-slate-100 text-slate-500 border-slate-200 hover:text-slate-700'
              }`}
            >
              <MessageSquare className="w-3 h-3" />
              <span>{banterEnabled ? 'Banter On' : 'Banter Off'}</span>
            </button>
          )}

          <div
            className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
            role="group"
            aria-label="Board unit token style"
          >
            <button
              type="button"
              onClick={() => setTokenView('PORTRAIT')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tokenView === 'PORTRAIT'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Portraits
            </button>
            <button
              type="button"
              onClick={() => setTokenView('ICON')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tokenView === 'ICON'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sprites
            </button>
          </div>
        </div>
      </div>

      {/* Compact Keyboard Controls Bar */}
      <div className="mt-2 pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
        <span>
          <strong className="text-slate-700">Tab</strong> Cycle Squad ·{' '}
          <strong className="text-slate-700">Arrows</strong> Cursor ·{' '}
          <strong className="text-slate-700">Enter</strong> Confirm
        </span>
        <span>
          <strong className="text-slate-700">1–3</strong> Skills ·{' '}
          <strong className="text-slate-700">W</strong> Wait ·{' '}
          <strong className="text-slate-700">U</strong> Undo ·{' '}
          <strong className="text-slate-700">Space</strong> End Turn
        </span>
      </div>
    </div>
  );
};
