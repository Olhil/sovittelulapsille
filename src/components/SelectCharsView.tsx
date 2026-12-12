import React from 'react';
import { CHARACTERS } from '../game/data';
import { getCharacter } from '../game/rules';
import type { CharacterId, GameMode } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';

interface SelectCharsViewProps {
  mode: GameMode;
  charAId: CharacterId;
  charBId: CharacterId;
  onSelectChar: (slot: 'A' | 'B', id: CharacterId) => void;
  onBack: () => void;
  onLaunch: () => void;
}

export const SelectCharsView: React.FC<SelectCharsViewProps> = ({
  charAId,
  charBId,
  onSelectChar,
  onBack,
  onLaunch,
}) => {
  const charA = getCharacter(charAId);
  const charB = getCharacter(charBId);

  return (
    <section
      aria-label="Hahmojen valinta"
      className="flex flex-col gap-6 rounded-3xl border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-[var(--shadow-card)]"
    >
      <div className="text-center space-y-1">
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[var(--text-primary)]">
          Ketkä lähtevät seikkailuun?
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-muted)]">
          Valitse kaksi kaverusta mukaan tarinaan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Character 1 */}
        <div className="space-y-3 rounded-3xl bg-[var(--bg-subtle)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-[var(--accent-primary)]">
              Hahmo 1
            </span>
            <span className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {charA.name}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CHARACTERS.map((c) => {
              const selected = charAId === c.id;
              return (
                <button
                  key={`A-${c.id}`}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Valitse Hahmo 1: ${c.name}`}
                  onClick={() => onSelectChar('A', c.id)}
                  className={`tactile-btn flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 p-2.5 ${
                    selected
                      ? 'border-[var(--accent-primary)] border-b-[var(--accent-primary-depth)] bg-[var(--accent-primary-soft)]'
                      : 'border-[var(--border-hairline)] border-b-[var(--border-depth)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)]'
                  }`}
                >
                  <CharacterAvatar character={c} emotionId="ilo" size={56} />
                  <span className="text-sm sm:text-base font-bold text-[var(--text-primary)] whitespace-nowrap">
                    {c.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Character 2 */}
        <div className="space-y-3 rounded-3xl bg-[var(--bg-subtle)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-[var(--accent-secondary)]">
              Hahmo 2
            </span>
            <span className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {charB.name}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CHARACTERS.map((c) => {
              const selected = charBId === c.id;
              return (
                <button
                  key={`B-${c.id}`}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Valitse Hahmo 2: ${c.name}`}
                  onClick={() => onSelectChar('B', c.id)}
                  className={`tactile-btn flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 p-2.5 ${
                    selected
                      ? 'border-[var(--accent-secondary)] border-b-[var(--accent-secondary-depth)] bg-[var(--accent-secondary-soft)]'
                      : 'border-[var(--border-hairline)] border-b-[var(--border-depth)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)]'
                  }`}
                >
                  <CharacterAvatar character={c} emotionId="ilo" size={56} />
                  <span className="text-sm sm:text-base font-bold text-[var(--text-primary)] whitespace-nowrap">
                    {c.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3.5">
        <button
          type="button"
          onClick={onBack}
          className="tactile-btn inline-flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-hairline)] border-b-4 border-b-[var(--border-depth)] bg-[var(--bg-surface)] px-5 py-3 text-lg font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] sm:w-1/3"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          <span>Takaisin</span>
        </button>

        <button
          type="button"
          data-start="true"
          onClick={onLaunch}
          className="tactile-btn inline-flex min-h-[58px] items-center justify-center gap-2 rounded-2xl border-b-4 border-[var(--accent-primary-depth)] bg-[var(--accent-primary)] px-6 py-3.5 text-lg font-bold text-white hover:bg-[var(--accent-primary-hover)] sm:w-2/3"
        >
          <span>Lähdetään mukaan!</span>
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
};
