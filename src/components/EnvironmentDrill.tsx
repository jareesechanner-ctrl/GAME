import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Flame, Mountain, RotateCcw, Wind } from 'lucide-react';
import { actions, applyAction, canAct, endRound, startDrill, stations } from '../utils/environmentDrill';
import type { Action, Hex, Terrain } from '../utils/environmentDrill';
import './environment-drill.css';

const artRoot = '/assets/ironbloom/environment/';
const terrainArt: Record<Terrain, string> = {
  Grass: 'field005-grass', Brush: 'field005-trees', River: 'field005-water',
  Bridge: 'field005-bridge', 'Stone barrier': 'field005-barricade',
};
const models = [
  ['raid004c-kael', 'raid004c-ailurus'],
  ['raid004c-hound'],
  ['raid004c-tarin', 'raid004c-kestrel'],
];
const commands = {
  'Raise Barrier': { station: 0, icon: Mountain, description: 'Raise stone on empty grass within two hexes.' },
  Slam: { station: 0, icon: ArrowRight, description: 'Shove an adjacent raider. Collision raises damage from 1 to 3.' },
  Ignite: { station: 1, icon: Flame, description: 'Set brush alight within four hexes. Fire deals 2 damage at the end of the round.' },
  Gale: { station: 2, icon: Wind, description: 'Choose a fire to spread it one hex east into brush.' },
};
const sameHex = (a: Hex | null | undefined, b: Hex) => a?.q === b.q && a.r === b.r;
function position(hex: Hex) {
  const column = hex.q + Math.floor(hex.r / 2) + (hex.r % 2) / 2;
  return { left: `${12 + column * 13.7}%`, top: `${23 + hex.r * 15}%` };
}

export function EnvironmentDrill({ onBack }: { onBack: () => void }) {
  const [state, setState] = useState(startDrill);
  const [action, setAction] = useState<Action>('Raise Barrier');
  const [target, setTarget] = useState<Hex | null>(null);
  const command = commands[action];
  const preview = target && canAct(state, action, target) ? applyAction(state, action, target) : null;
  const forecast = endRound(state);
  const shownForecast = preview ? endRound(preview) : forecast;
  const figures = [
    ...stations.map((unit, index) => ({ ...unit, id: unit.name, models: models[index], hp: null, active: command.station === index })),
    ...state.raiders.map(unit => ({ ...unit, name: unit.id, models: ['raid004c-elite'], active: false })),
  ];
  function confirmOrder() {
    if (target) setState(current => applyAction(current, action, target));
    setTarget(null);
  }

  return (
    <main className="environment-drill">
      <div className="ed-shell">
        <nav className="ed-nav" aria-label="Drill navigation">
          <button type="button" onClick={onBack}><ArrowLeft size={16} /> Title screen</button>
          <button type="button" onClick={() => { setState(startDrill()); setAction('Raise Barrier'); setTarget(null); }}>
            <RotateCcw size={16} /> Restart drill
          </button>
        </nav>
        <header className="ed-heading">
          <div><h1>Environmental Combat Drill</h1>
            <p>Stop the Cinder raiders before they reach the west bank.</p></div>
          <span className="ed-round">Round <strong>{state.round} / 5</strong></span>
        </header>

        <section className="ed-field" aria-label="Tactical battlefield">
          <div className="ed-field-bar">
            <span className="ed-exit">← West exit</span>
            <span>Shattered Causeway</span>
            <span><Wind size={16} /> East wind</span>
          </div>
          <div className="ed-board" role="group" aria-label="Hex battlefield">
            <img className="ed-backdrop" src="/assets/ironbloom/battlemaps/shattered-causeway.jpg" alt="" />
            {state.tiles.map(tile => {
              const ally = stations.find(unit => sameHex(unit, tile));
              const raider = state.raiders.find(unit => sameHex(unit, tile));
              const legal = canAct(state, action, tile);
              const chosen = !!preview && sameHex(target, tile);
              const projectedTile = preview?.tiles.find(next => sameHex(next, tile));
              const change = projectedTile && (projectedTile.terrain !== tile.terrain || projectedTile.fire !== tile.fire);
              const landing = preview?.raiders.some(unit => sameHex(unit, tile)
                && !state.raiders.some(before => before.id === unit.id && sameHex(before, tile)));
              const intent = !state.outcome && shownForecast.raiders.some(unit => sameHex(unit, tile)
                && !(preview ?? state).raiders.some(before => before.id === unit.id && sameHex(before, tile)));
              const label = [
                `Row ${tile.r + 1}, column ${tile.q + Math.floor(tile.r / 2) + 1}`, tile.terrain,
                ally?.name, raider && `${raider.id}, ${raider.hp} HP`, tile.fire > 0 && 'Burning',
                intent && 'Forecast raider destination', legal && action,
              ].filter(Boolean).join(', ');
              return (
                <button type="button" key={`${tile.q},${tile.r}`} aria-label={label}
                  aria-disabled={!legal} aria-pressed={chosen}
                  className={`ed-hex${legal ? ' is-legal' : ''}${chosen ? ' is-chosen' : ''}${tile.fire ? ' is-burning' : ''}`}
                  style={position(tile)} onClick={() => { if (legal) setTarget(tile); }}>
                  <img className="ed-ground" src={`${artRoot}${terrainArt[change ? projectedTile.terrain : tile.terrain]}.webp`} alt="" />
                  {(tile.fire > 0 || (change && projectedTile.fire > 0)) && <Flame className="ed-fire" aria-hidden="true" />}
                  {intent && <span className="ed-intent" aria-hidden="true">◆</span>}
                  {landing && <span className="ed-intent ed-landing" aria-hidden="true">◇</span>}
                  {legal && <span className="ed-target" aria-hidden="true">+</span>}
                </button>
              );
            })}
            {figures.map(figure => (
              <div key={figure.id} aria-hidden="true" className={`ed-figure${figure.active ? ' is-active' : ''}`}
                style={{ ...position(figure), zIndex: figure.r + 2 }}>
                <div className={`ed-models${figure.models.length > 1 ? ' ed-pair' : ''}`}>
                  {figure.models.map(model => <img key={model} src={`${artRoot}${model}.webp`} alt="" />)}
                </div>
                <span className={`ed-unit-label${figure.hp !== null ? ' ed-enemy' : ''}`}>
                  {figure.name}{figure.hp !== null && <strong>{figure.hp} HP</strong>}
                </span>
              </div>
            ))}
          </div>
          <div className="ed-field-notes"><span>◆ Projected raider move</span><span>+ Valid target</span></div>
        </section>

        <section className="ed-dock" aria-label="Command dock">
          <div className="ed-actions">
            {actions.map(item => {
              const { icon: Icon, station } = commands[item];
              const spent = state.spent.includes(item);
              return <button key={item} type="button" aria-pressed={action === item} disabled={spent || !!state.outcome}
                onClick={() => { setAction(item); setTarget(null); }}>
                <Icon size={18} /><span><strong>{item}</strong><small>{spent ? 'Used this round' : stations[station].name}</small></span>
              </button>;
            })}
          </div>
          <div className="ed-orders">
            <div className="ed-feedback">
              <p role="status">{state.outcome ? state.message : preview ? preview.message : state.message}</p>
              {!state.outcome && !preview && <small>{command.description}</small>}
            </div>
            <div className="ed-order-buttons">
              <button type="button" disabled={!preview} onClick={confirmOrder}>Confirm order</button>
              <button type="button" disabled={!!state.outcome || !!preview}
                onClick={() => { setState(endRound); setTarget(null); }}>End round</button>
            </div>
          </div>
          {preview && <button type="button" className="ed-cancel" onClick={() => setTarget(null)}>Cancel preview</button>}
        </section>
      </div>
    </main>
  );
}
