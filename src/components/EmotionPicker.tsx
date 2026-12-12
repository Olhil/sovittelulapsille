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
    <div className="flex flex-col gap-4">
      {feedbackHint && (
        <div
          id="step1-hint"
          role="status"
          aria-live="polite"
          className={`flex items-start gap-3 rounded-2xl border-2 px-5 py-4 text-base sm:text-lg leading-relaxed font-semibold text-[var(--text-primary)] ${
            isPositiveFeedback
              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]'
              : 'border-[var(--accent-warning)]/60 bg-[var(--accent-warning-soft)]'
          }`}
        >
          {isPositiveFeedback && (
            <CheckCircleIcon className="mt-1 h-5 w-5 shrink-0 text-[var(--accent-secondary)]" />
          )}
          <span>{feedbackHint}</span>
        </div>
      )}

      <div
        className="grid grid-cols-3 gap-3"
        role="radiogroup"
        aria-label="Miltä hahmosta tuntuu?"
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
            'border-[var(--border-hairline)] border-b-[var(--border-depth)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]';

          if (isHighlightedCorrect) {
            buttonStyle =
              'border-[var(--accent-secondary)] border-b-[var(--accent-secondary-depth)] bg-[var(--accent-secondary-soft)]';
          } else if (isValidatedSecondary) {
            buttonStyle =
              'border-[var(--accent-primary)] border-b-[var(--accent-primary-depth)] bg-[var(--accent-primary-soft)]';
          } else if (confirmed) {
            buttonStyle =
              'border-[var(--border-hairline)] border-b-[var(--border-hairline)] bg-[var(--bg-subtle)] opacity-55';
          } else if (isNudgedAttempt) {
            buttonStyle =
              'border-[var(--accent-warning)] border-b-[var(--accent-warning-depth)] bg-[var(--accent-warning-soft)]';
          } else if (isSelected) {
            buttonStyle =
              'border-[var(--accent-primary)] border-b-[var(--accent-primary-depth)] bg-[var(--accent-primary-soft)]';
          }

          return (
            <button
              key={e.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={confirmed}
              onClick={() => onSelect(e.id)}
              className={`tactile-btn relative flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 px-2 py-3 disabled:cursor-default ${buttonStyle}`}
            >
              {isHighlightedCorrect && (
                <CheckCircleIcon className="absolute right-2 top-2 h-4 w-4 text-[var(--accent-secondary)]" />
              )}
              {isValidatedSecondary && (
                <SparklesIcon className="absolute right-2 top-2 h-4 w-4 text-[var(--accent-primary)]" />
              )}
              <span
                className="text-3xl leading-none"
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
          className="tactile-btn inline-flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[var(--accent-primary-depth)] bg-[var(--accent-primary)] px-6 py-3.5 text-lg font-bold text-white hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Katsotaan yhdessä!</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onContinue}
          className="tactile-btn inline-flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[var(--accent-secondary-depth)] bg-[var(--accent-secondary)] px-6 py-3.5 text-lg font-bold text-white hover:bg-[var(--accent-secondary-hover)]"
        >
          <span>Mennään eteenpäin</span>
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};
