import React from 'react';
import type { Emotion, EmotionId } from '../game/types';
import { ArrowRightIcon, CheckCircleIcon, SparklesIcon } from './Icons';

interface EmotionPickerProps {
  emotions: readonly Emotion[];
  selectedEmotion: EmotionId | null;
  mainEmotion: EmotionId;
  primaryEmotions: readonly EmotionId[];
  confirmed: boolean;
  feedbackHint: string | null;
  feedbackTone: 'none' | 'success' | 'secondary' | 'hint';
  onSelect: (id: EmotionId) => void;
  onConfirm: () => void;
  onContinue: () => void;
}

export const EmotionPicker: React.FC<EmotionPickerProps> = ({
  emotions,
  selectedEmotion,
  mainEmotion,
  primaryEmotions,
  confirmed,
  feedbackHint,
  feedbackTone,
  onSelect,
  onConfirm,
  onContinue,
}) => {
  const isPositiveFeedback =
    feedbackTone === 'success' || feedbackTone === 'secondary';

  return (
    <div className="flex flex-col gap-3.5">
      {feedbackHint && (
        <div
          id="step1-hint"
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-base font-semibold text-[var(--text-primary)] ${
            isPositiveFeedback
              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]'
              : 'border-[var(--accent-warning)]/50 bg-[var(--accent-warning-soft)]'
          }`}
        >
          {isPositiveFeedback && (
            <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-secondary)]" />
          )}
          <span>{feedbackHint}</span>
        </div>
      )}

      <div
        className="grid grid-cols-3 gap-2.5"
        role="radiogroup"
        aria-label="Valitse hahmon tunne"
      >
        {emotions.map((e) => {
          const isSelected = selectedEmotion === e.id;
          const isMain = e.id === mainEmotion;
          const isPrimary = primaryEmotions.includes(e.id);
          const isHighlightedCorrect =
            confirmed &&
            ((feedbackTone === 'success' && isSelected && isPrimary) ||
              (feedbackTone === 'secondary' && isMain));
          const isValidatedSecondary =
            confirmed && feedbackTone === 'secondary' && isSelected && !isMain;
          const isNudgedAttempt =
            !confirmed && isSelected && feedbackTone === 'hint';

          let buttonStyle =
            'border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--accent-primary)]/45';

          if (isHighlightedCorrect) {
            buttonStyle =
              'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] ring-2 ring-[var(--accent-secondary)]/30';
          } else if (isValidatedSecondary) {
            buttonStyle =
              'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] ring-2 ring-[var(--accent-primary)]/25';
          } else if (confirmed) {
            buttonStyle =
              'border-[var(--border-hairline)] bg-[var(--bg-subtle)] opacity-55';
          } else if (isNudgedAttempt) {
            buttonStyle =
              'border-[var(--accent-warning)] bg-[var(--accent-warning-soft)]';
          } else if (isSelected) {
            buttonStyle =
              'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] ring-2 ring-[var(--accent-primary)]/25';
          }

          return (
            <button
              key={e.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={confirmed}
              onClick={() => onSelect(e.id)}
              className={`tactile-btn relative flex min-h-[82px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 transition-colors disabled:cursor-default ${buttonStyle}`}
            >
              {isHighlightedCorrect && (
                <CheckCircleIcon className="absolute right-1.5 top-1.5 h-4 w-4 text-[var(--accent-secondary)]" />
              )}
              {isValidatedSecondary && (
                <SparklesIcon className="absolute right-1.5 top-1.5 h-4 w-4 text-[var(--accent-primary)]" />
              )}
              <span
                className="text-2xl sm:text-3xl leading-none"
                aria-hidden="true"
              >
                {e.emoji}
              </span>
              <span className="text-sm sm:text-base font-bold text-[var(--text-primary)] leading-tight text-center">
                {e.feelingLabel}
              </span>
            </button>
          );
        })}
      </div>

      {!confirmed ? (
        <button
          type="button"
          onClick={onConfirm}
          disabled={!selectedEmotion}
          className="tactile-btn inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-6 py-3 text-lg font-bold text-white shadow-[0_5px_0_var(--accent-primary-depth)] hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
        >
          <SparklesIcon className="h-5 w-5" />
          <span>Tarkista tunne</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onContinue}
          className="tactile-btn inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-secondary)] px-6 py-3 text-lg font-bold text-white shadow-[0_5px_0_var(--accent-secondary-depth)] hover:bg-[var(--accent-secondary-hover)]"
        >
          <span>Jatka</span>
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};
