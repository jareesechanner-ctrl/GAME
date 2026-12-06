import React, { useState } from 'react';
import { ArrowLeft, Flame, Mountain, RotateCcw, Wind } from 'lucide-react';
import { actions, applyAction, canAct, endRound, startDrill, stations } from '../utils/environmentDrill';
import type { Action, Terrain } from '../utils/environmentDrill';

const descriptions: Record<Action, string> = {
  'Raise Barrier': 'Ailurus raises stone on empty grass within two hexes.',
  Slam: 'Ailurus pushes an adjacent raider. An obstruction raises damage from 1 to 3.',
  Ignite: 'Scorched Hound ignites brush within four hexes.',
  Gale: 'Kestrel spreads an existing fire one hex east into brush within reach.',
};
const colors: Record<Terrain, string> = {
  Grass: '#466553',
  Brush: '#244934',
  River: '#276278',
  Bridge: '#795332',
  'Stone barrier': '#595969',
};
const portraits = ['/assets/ironbloom/ailurus.jpeg', '/assets/ironbloom/hound.jpeg', '/assets/ironbloom/kestrel.jpeg'];
const shape = 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)';

export function EnvironmentDrill({ onBack }: { onBack: () => void }) {
  const [state, setState] = useState(startDrill);
  const [action, selectAction] = useState<Action>('Raise Barrier');
  return (
    <main className="min-h-screen bg-[#f5efe6] px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap justify-between gap-3">
          <button type="button" onClick={onBack} className="inline-flex items-center gap-2 font-semibold">
            <ArrowLeft size={18} /> Title screen
          </button>
          <button type="button" onClick={() => { setState(startDrill()); selectAction('Raise Barrier'); }}
            className="inline-flex items-center gap-2 font-semibold">
            <RotateCcw size={17} /> Restart drill
          </button>
        </div>
        <h1 className="mt-5 font-display text-4xl font-bold">Environmental Combat Drill</h1>
        <p className="mt-2">Stop both raiders before they reach the west edge or the fifth round ends.</p>
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_17rem]">
          <section aria-label="Hex battlefield" className="rounded-2xl bg-[#182c25] p-3 text-white sm:p-5">
            <div className="flex justify-between gap-3 text-sm">
              <span>West exit</span><span>Round {state.round} / 5</span><span>Gale → East</span>
            </div>
            <div className="relative mx-auto my-4 aspect-[13/8] max-h-[32rem] w-full max-w-2xl">
              {state.tiles.map(tile => {
                const col = tile.q + Math.floor(tile.r / 2);
                const station = stations.findIndex(unit => unit.q === tile.q && unit.r === tile.r);
                const enemy = state.raiders.find(unit => unit.q === tile.q && unit.r === tile.r);
                const legal = canAct(state, action, tile);
                const label = [
                  `Row ${tile.r + 1}, column ${col + 1}`, tile.terrain,
                  station >= 0 ? stations[station].name : '', enemy ? `${enemy.id}, ${enemy.hp} HP` : '',
                  tile.fire ? `Burning for ${tile.fire} rounds` : '', legal ? action : '',
                ].filter(Boolean).join(', ');
                return (
                  <button type="button" key={`${tile.q},${tile.r}`} aria-label={label} title={label}
                    aria-disabled={!legal}
                    onClick={() => setState(current => applyAction(current, action, tile))}
                    className="group absolute grid place-items-center rounded focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-disabled:cursor-default"
                    style={{ left: `${(col + (tile.r % 2) / 2) * 15.38}%`,
                      top: `${tile.r * 18.75}%`, width: '15.38%', height: '25%' }}>
                    <span className="absolute inset-[1px]" style={{
                      clipPath: shape,
                      background: legal ? '#ffdd83' : '#122019',
                    }} />
                    <span className="absolute" style={{
                      inset: legal ? '4px' : '2px', clipPath: shape,
                      background: tile.fire ? '#a84022' : colors[tile.terrain],
                    }} />
                    <span className="relative flex min-w-0 flex-col items-center font-bold leading-tight">
                      {station >= 0 && (
                        <img alt="" src={portraits[station]} className="aspect-square w-7 rounded-full object-cover sm:w-11" />
                      )}
                      {enemy && <span className="rounded-md bg-red-950 px-1 text-xs sm:px-2 sm:text-sm">{enemy.id.slice(-1)} · {enemy.hp} HP</span>}
                      {tile.fire > 0 && <Flame size={16} aria-hidden="true" />}
                      {tile.terrain === 'Stone barrier' && <Mountain size={20} aria-hidden="true" />}
                      {station < 0 && !enemy && !tile.fire && tile.terrain !== 'Stone barrier'
                        && <span className="text-[9px] sm:text-xs">{tile.terrain}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            <p role="status" className="min-h-10 text-sm">{state.message}</p>
          </section>
          <aside className="rounded-2xl border border-stone-300 bg-white p-4">
            <h2 className="font-display text-xl font-bold">Construct actions</h2>
            <p className="mt-1 text-sm text-slate-700">Each action can be used once per round. Select an action, then a highlighted hex.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {actions.map(item => (
                <button type="button" key={item} aria-pressed={action === item}
                  disabled={!!state.outcome || state.spent.includes(item)}
                  onClick={() => selectAction(item)}
                  className="rounded-lg border border-stone-300 px-2 py-2 text-sm font-semibold aria-pressed:bg-[#f9e4aa] disabled:opacity-50">
                  {item}{state.spent.includes(item) ? ' ✓' : ''}
                </button>
              ))}
            </div>
            <p className="mt-3 min-h-12 text-sm">{action === 'Gale' && <Wind size={16} className="mr-1 inline" aria-hidden="true" />}{descriptions[action]}</p>
            <button type="button" disabled={!!state.outcome} onClick={() => setState(endRound)}
              className="mt-3 w-full rounded-lg bg-[#1b4332] px-4 py-2 font-semibold text-white disabled:opacity-50">
              End round
            </button>
            <p className="mt-4 border-t border-stone-200 pt-3 text-sm text-slate-700">
              A barrier behind a raider makes Slam hit harder. Ignite brush upwind of a raider, then use Gale on the fire.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
