import React from 'react';
import type { QuizMode } from '../game/types';
import { ArrowRightIcon, CheckCircleIcon } from './Icons';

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
    <div className="flex flex-col gap-4" data-quiz-mode={mode}>
      {isMultiple && (
        <p className="text-base font-bold text-[var(--accent-primary)]">
          Valitse kaikki sopivat vaihtoehdot
        </p>
      )}

      {feedbackHint && (
        <div
          id={hintId}
          role="status"
          aria-live="polite"
          className={`flex items-start gap-3 rounded-2xl border-2 px-5 py-4 text-base sm:text-lg leading-relaxed font-semibold text-[var(--text-primary)] ${
            feedbackTone === 'success'
              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]'
              : 'border-[var(--accent-warning)]/60 bg-[var(--accent-warning-soft)]'
          }`}
        >
          {feedbackTone === 'success' && (
            <CheckCircleIcon className="mt-1 h-5 w-5 shrink-0 text-[var(--accent-secondary)]" />
          )}
          <span>{feedbackHint}</span>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {options.map((opt) => {
          const isSelected = selectedIds.includes(opt.id);
          const isCorrect = correctIds.includes(opt.id);
          const isWrong = !confirmed && wrongIds.includes(opt.id);

          let styleClass =
            'border-[var(--border-hairline)] border-b-[var(--border-depth)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]';

          if (confirmed && isCorrect) {
            styleClass =
              'border-[var(--accent-secondary)] border-b-[var(--accent-secondary-depth)] bg-[var(--accent-secondary-soft)]';
          } else if (confirmed) {
            styleClass =
              'border-[var(--border-hairline)] border-b-[var(--border-hairline)] bg-[var(--bg-subtle)] opacity-55';
          } else if (isWrong) {
            styleClass =
              'border-[var(--accent-warning)] border-b-[var(--accent-warning-depth)] bg-[var(--accent-warning-soft)]';
          } else if (isSelected) {
            styleClass =
              'border-[var(--accent-primary)] border-b-[var(--accent-primary-depth)] bg-[var(--accent-primary-soft)]';
          }

          return (
            <div key={opt.id} className="flex items-center gap-2.5">
              <button
                type="button"
                role={isMultiple ? 'checkbox' : 'radio'}
                aria-checked={isSelected}
                disabled={confirmed}
                onClick={() => onSelectOption(opt.id)}
                className={`tactile-btn flex flex-1 min-h-[60px] items-center gap-3.5 rounded-2xl border-2 border-b-4 px-5 py-3.5 text-left text-base sm:text-lg font-bold text-[var(--text-primary)] disabled:cursor-default ${styleClass}`}
              >
                {isMultiple && (
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-extrabold ${
                      confirmed && isCorrect
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                        : isSelected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-depth)] bg-[var(--bg-surface)] text-transparent'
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
            <span>Jatketaan!</span>
            <ArrowRightIcon className="h-5 w-5" />
          </button>
        )
      ) : (
        <button
          type="button"
          onClick={onContinue}
          disabled={!confirmed}
          className={`tactile-btn inline-flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-lg font-bold ${
            confirmed
              ? 'border-b-4 border-[var(--accent-secondary-depth)] bg-[var(--accent-secondary)] text-white hover:bg-[var(--accent-secondary-hover)]'
              : 'border-2 border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-60 cursor-not-allowed'
          }`}
        >
          <span>Jatketaan!</span>
          <ArrowRightIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};
