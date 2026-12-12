import React from 'react';
import type { QuizMode } from '../game/types';
import { ArrowRightIcon, CheckCircleIcon, SparklesIcon } from './Icons';

export interface QuizOption {
  id: string;
  label: string;
  icon?: string;
  speechText?: string;
}

interface QuizQuestionProps {
  mode: QuizMode;
  options: readonly QuizOption[];
  selectedIds: readonly string[];
  wrongIds?: readonly string[];
  correctIds: readonly string[];
  confirmed: boolean;
  feedbackHint: string | null;
  feedbackTone: 'none' | 'success' | 'secondary' | 'hint';
  hintId?: string;
  onSelectOption: (id: string) => void;
  onCheckMultiple?: () => void;
  onContinue: () => void;
  renderOptionSpeakButton?: (id: string, text: string) => React.ReactNode;
}

export const QuizQuestion: React.FC<QuizQuestionProps> = ({
  mode,
  options,
  selectedIds,
  wrongIds = [],
  correctIds,
  confirmed,
  feedbackHint,
  feedbackTone,
  hintId,
  onSelectOption,
  onCheckMultiple,
  onContinue,
  renderOptionSpeakButton,
}) => {
  const isMultiple = mode === 'multiple';

  return (
    <div className="flex flex-col gap-3.5" data-quiz-mode={mode}>
      {isMultiple && (
        <div className="rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-primary-soft)] px-3.5 py-2 text-sm sm:text-base font-bold text-[var(--accent-primary)]">
          Valitse kaikki sopivat vaihtoehdot
        </div>
      )}

      {feedbackHint && (
        <div
          id={hintId}
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-base font-semibold text-[var(--text-primary)] ${
            feedbackTone === 'success'
              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]'
              : 'border-[var(--accent-warning)]/50 bg-[var(--accent-warning-soft)]'
          }`}
        >
          {feedbackTone === 'success' && (
            <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-secondary)]" />
          )}
          <span>{feedbackHint}</span>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {options.map((opt) => {
          const isSelected = selectedIds.includes(opt.id);
          const isCorrect = correctIds.includes(opt.id);
          const isWrong = !confirmed && wrongIds.includes(opt.id);

          let styleClass =
            'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]';

          if (confirmed && isCorrect) {
            styleClass =
              'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] ring-2 ring-[var(--accent-secondary)]/30';
          } else if (confirmed) {
            styleClass =
              'border-[var(--border-hairline)] bg-[var(--bg-subtle)] opacity-55';
          } else if (isWrong) {
            styleClass =
              'border-[var(--accent-warning)] bg-[var(--accent-warning-soft)]';
          } else if (isSelected) {
            styleClass =
              'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] ring-2 ring-[var(--accent-primary)]/20';
          }

          return (
            <div key={opt.id} className="flex items-center gap-2">
              <button
                type="button"
                role={isMultiple ? 'checkbox' : 'radio'}
                aria-checked={isSelected}
                disabled={confirmed}
                onClick={() => onSelectOption(opt.id)}
                className={`tactile-btn flex flex-1 min-h-[54px] items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base sm:text-lg font-bold text-[var(--text-primary)] transition-colors disabled:cursor-default ${styleClass}`}
              >
                {isMultiple && (
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-extrabold ${
                      confirmed && isCorrect
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                        : isSelected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                )}

                <span className="flex-1 leading-snug">
                  {opt.icon ? `${opt.icon} ` : ''}
                  {opt.label}
                </span>

                {confirmed && isCorrect && (
                  <CheckCircleIcon className="h-5 w-5 shrink-0 text-[var(--accent-secondary)]" />
                )}
              </button>

              {renderOptionSpeakButton &&
                renderOptionSpeakButton(opt.id, opt.speechText ?? opt.label)}
            </div>
          );
        })}
      </div>

      {isMultiple ? (
        !confirmed ? (
          <button
            type="button"
            onClick={onCheckMultiple}
            disabled={selectedIds.length === 0}
            className="tactile-btn inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-6 py-3 text-lg font-bold text-white shadow-[0_5px_0_var(--accent-primary-depth)] hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
          >
            <SparklesIcon className="h-5 w-5" />
            <span>Tarkista vastaus</span>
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
        )
      ) : (
        <button
          type="button"
          onClick={onContinue}
          disabled={!confirmed}
          className={`tactile-btn inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-lg font-bold transition-colors ${
            confirmed
              ? 'bg-[var(--accent-secondary)] text-white shadow-[0_5px_0_var(--accent-secondary-depth)] hover:bg-[var(--accent-secondary-hover)]'
              : 'border-2 border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-60 cursor-not-allowed'
          }`}
        >
          <span>Jatka</span>
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};
