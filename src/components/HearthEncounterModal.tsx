import React, { useState } from 'react';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import { HearthEncounterChoice, HearthEncounterSpec } from '../types/game';
import { CLAN_PROFILES } from '../data/clans';
import { ClanEmblem } from './ClanEmblem';

interface HearthEncounterModalProps {
  open: boolean;
  encounter: HearthEncounterSpec | null;
  kennelCount: number;
  onSelectChoice: (
    encounter: HearthEncounterSpec,
    choice: HearthEncounterChoice
  ) => void;
  onClose: () => void;
  onOpenKennel: () => void;
}

export const HearthEncounterModal: React.FC<HearthEncounterModalProps> = ({
  open,
  encounter,
  kennelCount,
  onSelectChoice,
  onClose,
  onOpenKennel,
}) => {
  const [imgError, setImgError] = useState<boolean>(false);
  const [resolvedChoice, setResolvedChoice] =
    useState<HearthEncounterChoice | null>(null);

  if (!open || !encounter) return null;

  const clan = CLAN_PROFILES[encounter.clanId];

  const handleChoose = (choice: HearthEncounterChoice) => {
    setResolvedChoice(choice);
    onSelectChoice(encounter, choice);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hearth-encounter-title"
    >
      <div className="w-full max-w-2xl bg-[#faf6f0] border border-slate-300 rounded-2xl shadow-xl overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ClanEmblem clanId={encounter.clanId} className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase tracking-wide text-[#1b4332] font-semibold">
                Season {encounter.season} Hearth Visitor · {clan.name}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {clan.style} · {encounter.roleLabel}
              </div>
            </div>
          </div>

          {!resolvedChoice && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close visitor dialog"
              className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-20 h-20 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
              {!imgError ? (
                <img
                  src={encounter.portraitSrc}
                  alt={encounter.characterName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <ClanEmblem clanId={encounter.clanId} className="w-12 h-12" />
              )}
            </div>
            <div className="min-w-0 space-y-1.5">
              <div className="text-xs font-mono text-[#ea580c] font-semibold">
                {encounter.characterName}
              </div>
              <h2
                id="hearth-encounter-title"
                className="font-display text-2xl font-bold text-slate-900"
              >
                {encounter.title}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {encounter.dialogue}
              </p>
            </div>
          </div>

          {!resolvedChoice ? (
            <div className="space-y-2.5">
              <div className="text-xs font-mono text-slate-500">
                Choose how the Sunpetal Kin responds:
              </div>
              <div className="grid grid-cols-1 gap-3">
                {encounter.choices.map((choice) => {
                  const blockedByFullKennel =
                    Boolean(choice.adoptCandidateId) && kennelCount >= 9;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={blockedByFullKennel}
                      onClick={() => handleChoose(choice)}
                      className="text-left p-4 rounded-xl border border-slate-300 bg-white hover:border-[#ea580c] hover:bg-[#fff7ed]/40 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {choice.label}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#ea580c] shrink-0" />
                      </div>
                      <div className="text-xs font-mono text-[#1b4332]">
                        {blockedByFullKennel
                          ? 'Kennel Full (9/9) — Release 1 construct in Kennel & Hearth first'
                          : choice.effectSummary}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#1b4332]">
                <Sparkles className="w-4 h-4" />
                <span>{resolvedChoice.label}</span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                {resolvedChoice.outcomeText}
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                {(resolvedChoice.adoptCandidateId ||
                  resolvedChoice.promoteLowestGrowth) && (
                  <button
                    type="button"
                    onClick={() => {
                      setResolvedChoice(null);
                      onOpenKennel();
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Inspect in Kennel &amp; Hearth
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setResolvedChoice(null);
                    onClose();
                  }}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#1b4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Continue Campaign
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
