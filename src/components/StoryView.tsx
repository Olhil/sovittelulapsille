import React, { useEffect, useState } from 'react';
import { CONFLICT_EMOTIONS, SCENARIOS } from '../game/data';
import {
  formatStorySituation,
  getCharacter,
  getEmotion,
  getScenario,
  getStorySceneEmotions,
} from '../game/rules';
import type { EmotionId, GameState, PhraseChipId } from '../game/types';
import { speakFinnish, stopSpeech } from '../utils/speech';
import { CharacterAvatar } from './CharacterAvatar';
import { EmotionPicker } from './EmotionPicker';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  StopIcon,
  VolumeOnIcon,
  XIcon,
} from './Icons';
import { QuizQuestion, type QuizOption } from './QuizQuestion';

interface StoryViewProps {
  state: GameState;
  onExit: () => void;
  onOpenStoryPicker: () => void;
  onPickDetectorEmotion: (id: EmotionId) => void;
  onCheckDetectorEmotion: () => void;
  onTogglePhraseChip: (chip: PhraseChipId) => void;
  onCheckPhraseChips: () => void;
  onSelectAnswerNeed: (idx: number) => void;
  onAdvanceStoryStep: () => void;
  onNextScenario: () => void;
}

export const StoryView: React.FC<StoryViewProps> = ({
  state,
  onExit,
  onOpenStoryPicker,
  onPickDetectorEmotion,
  onCheckDetectorEmotion,
  onTogglePhraseChip,
  onCheckPhraseChips,
  onSelectAnswerNeed,
  onAdvanceStoryStep,
  onNextScenario,
}) => {
  const sc = getScenario(state.scenarioIndex);
  const charA = getCharacter(state.charAId);
  const charB = getCharacter(state.charBId);
  const trueEmo = getEmotion(sc.trueEmotion);
  const isVictory = state.step === 4;
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const situationText = formatStorySituation(sc.situation, charA, charB);

  useEffect(() => {
    stopSpeech();
    setSpeakingKey(null);
  }, [state.scenarioIndex, state.step, state.muted]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handleToggleSpeech = (key: string, text: string) => {
    if (speakingKey === key) {
      stopSpeech();
      setSpeakingKey(null);
      return;
    }
    setSpeakingKey(key);
    const started = speakFinnish(text, {
      muted: state.muted,
      onEnd: () => setSpeakingKey((curr) => (curr === key ? null : curr)),
    });
    if (!started) {
      setSpeakingKey(null);
    }
  };

  const renderSpeakBtn = (key: string, text: string, ariaLabel: string) => {
    const active = speakingKey === key;
    return (
      <button
        type="button"
        onClick={() => handleToggleSpeech(key, text)}
        aria-label={active ? 'Pysäytä puhe' : ariaLabel}
        aria-pressed={active}
        className={`tactile-btn inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border ${
          active
            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)]'
        }`}
      >
        {active ? (
          <StopIcon className="h-5 w-5" />
        ) : (
          <VolumeOnIcon className="h-5 w-5" />
        )}
      </button>
    );
  };

  // Decoupled scene expressions: only react AFTER player confirms an answer
  const { sceneEmotionA, sceneEmotionB } = getStorySceneEmotions(state);

  const charABubbleText =
    isVictory || (state.step === 3 && state.step3Confirmed)
      ? '«Kiitos kun kysyit! Sovitaan vaan!»'
      : state.step === 1 && state.step1Confirmed
        ? `«Niin... olen oikeasti ${trueEmo.feelingLabel}.»`
        : sc.maskShout;

  const charABubbleSoftened =
    isVictory ||
    (state.step === 1 && state.step1Confirmed) ||
    (state.step === 3 && state.step3Confirmed);

  const charBBubbleText =
    state.step === 1
      ? '«Miksi hän huutaa?..»'
      : state.step === 2
        ? state.step2Confirmed
          ? `«${sc.observationChip} Miltä sinusta tuntuu nyt?»`
          : '«Mitä minä sanon?»'
        : state.step === 3
          ? '«Miltä sinusta tuntuu nyt?»'
          : '«Ymmärrän! Sovitaan vaan!»';

  const builtPhrase = state.step2Confirmed
    ? `${sc.observationChip} Miltä sinusta tuntuu nyt?`
    : '';

  const step2Options: readonly QuizOption[] = [
    {
      id: 'obs',
      icon: '👀',
      label: sc.observationChip,
      speechText: sc.observationChip,
    },
    {
      id: 'question',
      icon: '💬',
      label: 'Miltä sinusta tuntuu nyt?',
      speechText: 'Miltä sinusta tuntuu nyt?',
    },
    {
      id: 'toxic',
      icon: '⚡',
      label: sc.toxicChip,
      speechText: sc.toxicChip,
    },
  ];

  const step3Options: readonly QuizOption[] = sc.needOptions.map((opt, idx) => ({
    id: String(idx),
    label: `«...${opt}»`,
    speechText: `Minusta tuntuu ${trueEmo.feelingLabel}, koska ${opt}`,
  }));

  const charANodding =
    state.reactionTarget === 'charA' || state.reactionTarget === 'both';
  const charBNodding = state.reactionTarget === 'both';

  return (
    <section
      aria-label={`Tarina: ${sc.title}`}
      className="flex flex-col gap-5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)]"
    >
      {/* Story Top Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-semibold text-[var(--text-muted)] tabular-nums">
            <span className="text-[var(--accent-primary)] font-bold">
              Tarina {state.scenarioIndex + 1}/{SCENARIOS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isVictory ? 'Valmis' : `Vaihe ${state.step}/3`}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {sc.title}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenStoryPicker}
            aria-label="Valitse toinen tarina"
            className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--accent-primary-soft)] px-2.5 sm:px-3.5 py-2 text-sm sm:text-base font-bold text-[var(--accent-primary)] hover:brightness-95 whitespace-nowrap"
          >
            <BookOpenIcon className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Valitse tarina</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            aria-label="Sulje tarina ja palaa etusivulle"
            className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:brightness-95 shrink-0"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Situation Context */}
      <div className="flex items-start justify-between gap-3 rounded-2xl bg-[var(--bg-subtle)] px-4 py-3.5">
        <p className="flex-1 text-base sm:text-lg leading-relaxed text-[var(--text-primary)]">
          {situationText}
        </p>
        {renderSpeakBtn(
          'story',
          `${sc.title}. ${situationText} ${charA.name} sanoo: ${sc.maskShout}`,
          'Kuuntele tarina'
        )}
      </div>

      {/* Responsive 2-column Desktop / 1-column Mobile Stage + Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Stage */}
        <div
          id="stage-box"
          className={`lg:col-span-6 flex items-stretch justify-around gap-3 rounded-3xl border border-[var(--border-hairline)] bg-gradient-to-b from-[var(--bg-stage-top)] to-[var(--bg-stage-bottom)] p-4 sm:p-5 no-select ${
            state.shakeTarget === 'stage' ? 'animate-shake' : ''
          }`}
        >
          <div
            id="charA-box"
            className={`flex w-1/2 flex-col items-center justify-between gap-2.5 ${
              state.shakeTarget === 'charA' ? 'animate-shake' : ''
            } ${charANodding ? 'animate-nod' : ''}`}
          >
            <CharacterAvatar
              character={charA}
              emotionId={sceneEmotionA}
              size={96}
              showArmor={!isVictory}
              armorBroken={
                state.step >= 3 || (state.step === 2 && state.step2Confirmed)
              }
            />
            <span className="rounded-xl bg-[var(--bg-surface)] px-3 py-1 text-sm sm:text-base font-bold text-[var(--text-primary)] shadow-sm text-center">
              {charA.name}
            </span>
            <div
              className={`flex min-h-[68px] w-full items-center justify-center rounded-2xl border-2 px-3 py-2 text-center text-sm sm:text-base font-semibold ${
                charABubbleSoftened
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--accent-danger)] bg-[var(--accent-danger-soft)] text-[var(--text-primary)]'
              }`}
            >
              {charABubbleText}
            </div>
          </div>

          <div
            id="charB-box"
            className={`flex w-1/2 flex-col items-center justify-between gap-2.5 ${
              charBNodding ? 'animate-nod' : ''
            }`}
          >
            <CharacterAvatar
              character={charB}
              emotionId={sceneEmotionB}
              size={96}
            />
            <span className="rounded-xl bg-[var(--bg-surface)] px-3 py-1 text-sm sm:text-base font-bold text-[var(--text-primary)] shadow-sm text-center">
              {charB.name}
            </span>
            <div
              className={`flex min-h-[68px] w-full items-center justify-center rounded-2xl border-2 px-3 py-2 text-center text-sm sm:text-base font-semibold ${
                state.step >= 3 || (state.step === 2 && state.step2Confirmed)
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              {charBBubbleText}
            </div>
          </div>
        </div>

        {/* Interactive Step Panel */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {state.step === 1 && (
            <>
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-subtle)] px-4 py-2.5">
                <span className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  Miltä {charA.name} tuntee oikeasti?
                </span>
                {renderSpeakBtn(
                  'step1-q',
                  `Miltä ${charA.name} tuntee oikeasti? ${charA.name} huutaa: ${sc.maskShout}. Katso hahmon ilmettä ja valitse tunne.`,
                  'Kuuntele kysymys'
                )}
              </div>

              <EmotionPicker
                emotions={CONFLICT_EMOTIONS}
                selectedEmotion={state.selectedEmotionA}
                mainEmotion={sc.trueEmotion}
                primaryEmotions={sc.primaryEmotions}
                confirmed={state.step1Confirmed}
                feedbackHint={state.feedbackHint}
                feedbackTone={state.feedbackTone}
                onSelect={onPickDetectorEmotion}
                onConfirm={onCheckDetectorEmotion}
                onContinue={onAdvanceStoryStep}
              />
            </>
          )}

          {state.step === 2 && (
            <>
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-subtle)] px-4 py-2.5">
                <span className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  Mitä sanot ja kysyt kaverilta?
                </span>
                {renderSpeakBtn(
                  'step2-q',
                  'Mitä sanot ja kysyt kaverilta? Valitse kaikki sopivat vaihtoehdot ja paina Tarkista vastaus.',
                  'Kuuntele kysymys'
                )}
              </div>

              {builtPhrase && (
                <div className="flex min-h-[58px] items-center justify-center rounded-2xl border-2 border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] px-4 py-3 text-center text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  «{builtPhrase}»
                </div>
              )}

              <QuizQuestion
                mode="multiple"
                options={step2Options}
                selectedIds={state.selectedStep2Chips}
                wrongIds={
                  state.feedbackTone === 'hint' &&
                  state.selectedStep2Chips.includes('toxic')
                    ? ['toxic']
                    : []
                }
                correctIds={['obs', 'question']}
                confirmed={state.step2Confirmed}
                feedbackHint={state.feedbackHint}
                feedbackTone={state.feedbackTone}
                hintId="step2-hint"
                onSelectOption={(id) => onTogglePhraseChip(id as PhraseChipId)}
                onCheckMultiple={onCheckPhraseChips}
                onContinue={onAdvanceStoryStep}
                renderOptionSpeakButton={(id, text) =>
                  renderSpeakBtn(`chip-${id}`, text, `Kuuntele: ${text}`)
                }
              />
            </>
          )}

          {state.step === 3 && (
            <>
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-subtle)] px-4 py-2.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold text-[var(--accent-primary)]">
                    {trueEmo.emoji} {charA.name} on {trueEmo.feelingLabel}
                  </span>
                  <span className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    «Minusta tuntuu {trueEmo.feelingLabel}, koska...»
                  </span>
                </div>
                {renderSpeakBtn(
                  'step3-q',
                  `${charA.name} on ${trueEmo.feelingLabel}. Minusta tuntuu ${trueEmo.feelingLabel}, koska... Valitse sopiva syy.`,
                  'Kuuntele kysymys'
                )}
              </div>

              <QuizQuestion
                mode="single"
                options={step3Options}
                selectedIds={
                  state.chosenNeed !== null ? [String(state.chosenNeed)] : []
                }
                wrongIds={
                  state.wrongNeedIdx !== null
                    ? [String(state.wrongNeedIdx)]
                    : []
                }
                correctIds={[String(sc.correctNeed)]}
                confirmed={state.step3Confirmed}
                feedbackHint={state.feedbackHint}
                feedbackTone={state.feedbackTone}
                hintId="step3-hint"
                onSelectOption={(id) => onSelectAnswerNeed(Number(id))}
                onContinue={onAdvanceStoryStep}
                renderOptionSpeakButton={(id, text) =>
                  renderSpeakBtn(`need-opt-${id}`, text, `Kuuntele vaihtoehto`)
                }
              />
            </>
          )}

          {state.step === 4 && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] p-5 text-center space-y-2">
                <div className="inline-flex items-center justify-center gap-2 font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
                  <CheckCircleIcon className="h-7 w-7 text-[var(--accent-secondary)]" />
                  <span>Riita loppui! Hahmot sopivat!</span>
                </div>
                <p className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                  Sait tarran: <strong>{sc.sticker}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={onExit}
                  className="tactile-btn min-h-[52px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3 text-base sm:text-lg font-bold text-[var(--text-primary)] hover:brightness-95"
                >
                  Valikkoon
                </button>
                <button
                  type="button"
                  onClick={onOpenStoryPicker}
                  className="tactile-btn inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--accent-primary)]/35 bg-[var(--accent-primary-soft)] px-4 py-3 text-base sm:text-lg font-bold text-[var(--accent-primary)] hover:brightness-95"
                >
                  <BookOpenIcon className="h-4 w-4 shrink-0" />
                  <span>Tarinat</span>
                </button>
                <button
                  type="button"
                  onClick={onNextScenario}
                  className="tactile-btn inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[var(--accent-secondary)] px-4 py-3 text-base sm:text-lg font-bold text-white shadow-[0_5px_0_var(--accent-secondary-depth)] hover:bg-[var(--accent-secondary-hover)]"
                >
                  <span>Seuraava</span>
                  <ArrowRightIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
