import React, { useEffect, useMemo, useState } from 'react';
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
import { useFinnishSpeechAvailable } from '../utils/useFinnishSpeech';
import { CharacterAvatar } from './CharacterAvatar';
import { EmotionPicker } from './EmotionPicker';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  SparklesIcon,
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

/**
 * Splits a story paragraph into short, child-friendly 1–2 sentence beats
 * so no screen ever confronts a 6–10-year-old with a wall of text.
 */
function splitIntoStoryBeats(text: string): string[] {
  const sentences = text
    .split(/(?<=[.!?»])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 2) {
    return [text];
  }

  const beats: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    beats.push(sentences.slice(i, i + 2).join(' '));
  }
  return beats;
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
  const [discussionOpen, setDiscussionOpen] = useState(true);
  const [introBeatIdx, setIntroBeatIdx] = useState<number>(0);
  const canSpeakFinnish = useFinnishSpeechAvailable();

  const situationText = useMemo(
    () => formatStorySituation(sc.situation, charA, charB),
    [sc.situation, charA, charB]
  );

  const storyBeats = useMemo(
    () => splitIntoStoryBeats(situationText),
    [situationText]
  );

  // Show calm step-by-step intro cards only at the very start of Step 1 before choosing
  const isIntroCardActive =
    state.step === 1 &&
    !state.step1Confirmed &&
    state.selectedEmotionA === null &&
    introBeatIdx < storyBeats.length;

  useEffect(() => {
    stopSpeech();
    setSpeakingKey(null);
  }, [state.scenarioIndex, state.step, introBeatIdx, state.muted]);

  useEffect(() => {
    setDiscussionOpen(true);
    setIntroBeatIdx(0);
  }, [state.scenarioIndex]);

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
      rate: 0.9,
      onEnd: () => setSpeakingKey((curr) => (curr === key ? null : curr)),
    });
    if (!started) {
      setSpeakingKey(null);
    }
  };

  const renderSpeakBtn = (
    key: string,
    text: string,
    ariaLabel: string,
    compact = false
  ) => {
    if (!canSpeakFinnish) return null;
    const active = speakingKey === key;
    return (
      <button
        type="button"
        onClick={() => handleToggleSpeech(key, text)}
        aria-label={active ? 'Pysäytä puhe' : ariaLabel}
        aria-pressed={active}
        className={`tactile-btn inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 font-bold whitespace-nowrap ${
          compact ? 'min-w-[46px] px-2.5' : 'px-3.5 py-2 text-sm sm:text-base'
        } ${
          active
            ? 'border-[var(--accent-primary)] border-b-[var(--accent-primary-depth)] bg-[var(--accent-primary)] text-white'
            : 'border-[var(--border-hairline)] border-b-[var(--border-depth)] bg-[var(--bg-surface)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)]'
        }`}
      >
        {active ? (
          <StopIcon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
        ) : (
          <VolumeOnIcon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
        )}
        {!compact && <span>{active ? 'Pysäytä' : 'Kuuntele'}</span>}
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

  const currentBeatText = storyBeats[Math.min(introBeatIdx, storyBeats.length - 1)];
  const isLastIntroBeat = introBeatIdx >= storyBeats.length - 1;

  return (
    <section
      aria-label={`Tarina: ${sc.title}`}
      className="flex flex-col gap-6 rounded-3xl border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-8 shadow-[var(--shadow-card)]"
    >
      {/* Clean Uncluttered Story Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[var(--text-muted)] tabular-nums">
            <span>
              Tarina {state.scenarioIndex + 1}/{SCENARIOS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isVictory
                ? 'Valmis'
                : isIntroCardActive
                  ? 'Luetaan tarina'
                  : `Vaihe ${state.step}/3`}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
            {sc.title}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenStoryPicker}
            aria-label="Valitse toinen tarina"
            className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--border-hairline)] border-b-4 border-b-[var(--border-depth)] bg-[var(--bg-subtle)] px-3 py-2 text-sm sm:text-base font-bold text-[var(--text-primary)] hover:brightness-95 whitespace-nowrap"
          >
            <BookOpenIcon className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
            <span className="hidden sm:inline">Tarinat</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            aria-label="Sulje tarina ja palaa etusivulle"
            className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[var(--border-hairline)] border-b-4 border-b-[var(--border-depth)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:brightness-95 shrink-0"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Step-by-step Picture-Book Intro Card (2–3 short sentences max per screen) */}
      {isIntroCardActive ? (
        <div className="flex flex-col items-center gap-6">
          <div className="flex w-full items-stretch justify-around gap-4 rounded-3xl border-2 border-[var(--border-hairline)] bg-[var(--bg-stage-top)] p-6 sm:p-8 no-select">
            <div className="flex w-1/2 flex-col items-center gap-3">
              <CharacterAvatar
                character={charA}
                emotionId={isLastIntroBeat ? sceneEmotionA : 'ilo'}
                size={108}
                showArmor={isLastIntroBeat}
              />
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] text-center">
                {charA.name}
              </span>
              {isLastIntroBeat && (
                <div className="w-full max-w-xs rounded-2xl border-2 border-[var(--accent-danger)]/70 bg-[var(--accent-danger-soft)] px-4 py-3 text-center text-base font-bold text-[var(--text-primary)]">
                  {sc.maskShout}
                </div>
              )}
            </div>

            <div className="flex w-1/2 flex-col items-center gap-3">
              <CharacterAvatar
                character={charB}
                emotionId={isLastIntroBeat ? sceneEmotionB : 'ilo'}
                size={108}
              />
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] text-center">
                {charB.name}
              </span>
            </div>
          </div>

          <div className="flex w-full max-w-2xl flex-col gap-4 rounded-3xl bg-[var(--bg-subtle)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <p className="flex-1 text-lg sm:text-xl leading-relaxed font-semibold text-[var(--text-primary)]">
                {currentBeatText}
              </p>
              {renderSpeakBtn(
                `intro-${introBeatIdx}`,
                isLastIntroBeat
                  ? `${currentBeatText} ${charA.name} sanoo: ${sc.maskShout}`
                  : currentBeatText,
                'Kuuntele tarina'
              )}
            </div>

            <button
              type="button"
              onClick={() => setIntroBeatIdx((i) => i + 1)}
              className="tactile-btn inline-flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[var(--accent-primary-depth)] bg-[var(--accent-primary)] px-6 py-3.5 text-lg font-bold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              <span>{isLastIntroBeat ? 'Mennään eteenpäin' : 'Eteenpäin'}</span>
              <ArrowRightIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : (
        /* Interactive 2-column Desktop / 1-column Mobile Stage + Action Panel */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Calm Illustrated Stage */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            <div
              id="stage-box"
              className={`flex items-stretch justify-around gap-3 rounded-3xl border-2 border-[var(--border-hairline)] bg-[var(--bg-stage-top)] p-5 sm:p-6 no-select ${
                state.shakeTarget === 'stage' ? 'animate-shake' : ''
              }`}
            >
              <div
                id="charA-box"
                className={`flex w-1/2 flex-col items-center justify-between gap-3 ${
                  state.shakeTarget === 'charA' ? 'animate-shake' : ''
                } ${charANodding ? 'animate-nod' : ''}`}
              >
                <CharacterAvatar
                  character={charA}
                  emotionId={sceneEmotionA}
                  size={100}
                  showArmor={!isVictory}
                  armorBroken={
                    state.step >= 3 || (state.step === 2 && state.step2Confirmed)
                  }
                />
                <span className="text-base font-bold text-[var(--text-primary)] text-center">
                  {charA.name}
                </span>
                <div
                  className={`flex min-h-[72px] w-full items-center justify-center rounded-2xl border-2 px-3.5 py-2.5 text-center text-sm sm:text-base font-bold leading-snug ${
                    charABubbleSoftened
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--accent-danger)]/70 bg-[var(--accent-danger-soft)] text-[var(--text-primary)]'
                  }`}
                >
                  {charABubbleText}
                </div>
              </div>

              <div
                id="charB-box"
                className={`flex w-1/2 flex-col items-center justify-between gap-3 ${
                  charBNodding ? 'animate-nod' : ''
                }`}
              >
                <CharacterAvatar
                  character={charB}
                  emotionId={sceneEmotionB}
                  size={100}
                />
                <span className="text-base font-bold text-[var(--text-primary)] text-center">
                  {charB.name}
                </span>
                <div
                  className={`flex min-h-[72px] w-full items-center justify-center rounded-2xl border-2 px-3.5 py-2.5 text-center text-sm sm:text-base font-bold leading-snug ${
                    state.step >= 3 || (state.step === 2 && state.step2Confirmed)
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  {charBBubbleText}
                </div>
              </div>
            </div>

            {/* Quiet 1-line story replay button so the child can re-listen anytime */}
            {canSpeakFinnish && !isVictory && (
              <div className="flex items-center justify-end">
                {renderSpeakBtn(
                  'story',
                  `${sc.title}. ${situationText} ${charA.name} sanoo: ${sc.maskShout}`,
                  'Kuuntele tarina uudelleen'
                )}
              </div>
            )}
          </div>

          {/* Interactive Step Panel */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            {state.step === 1 && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                    Miltä hahmosta tuntuu?
                  </h2>
                  {renderSpeakBtn(
                    'step1-q',
                    `Miltä hahmosta tuntuu? ${charA.name} huutaa: ${sc.maskShout}. Katso hahmon ilmettä ja valitse tunne.`,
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
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                    Mitä sinä ajattelet? Mitä kaverille voi sanoa?
                  </h2>
                  {renderSpeakBtn(
                    'step2-q',
                    'Mitä sinä ajattelet? Mitä kaverille voi sanoa? Valitse kaikki sopivat vaihtoehdot.',
                    'Kuuntele kysymys'
                  )}
                </div>

                {builtPhrase && (
                  <div className="flex min-h-[60px] items-center justify-center rounded-2xl border-2 border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] px-5 py-3.5 text-center text-base sm:text-lg font-bold text-[var(--text-primary)]">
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
                    renderSpeakBtn(`chip-${id}`, text, `Kuuntele: ${text}`, true)
                  }
                />
              </>
            )}

            {state.step === 3 && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-[var(--accent-primary)]">
                      {trueEmo.emoji} {charA.name} on {trueEmo.feelingLabel}
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                      «Minusta tuntuu {trueEmo.feelingLabel}, koska...»
                    </h2>
                  </div>
                  {renderSpeakBtn(
                    'step3-q',
                    `${charA.name} on ${trueEmo.feelingLabel}. Minusta tuntuu ${trueEmo.feelingLabel}, koska... Mitä sinä ajattelet?`,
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
                    renderSpeakBtn(
                      `need-opt-${id}`,
                      text,
                      `Kuuntele vaihtoehto`,
                      true
                    )
                  }
                />
              </>
            )}

            {state.step === 4 && (
              <div className="space-y-5">
                <div className="rounded-3xl border-2 border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] p-6 text-center space-y-2">
                  <div className="inline-flex items-center justify-center gap-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                    <CheckCircleIcon className="h-7 w-7 text-[var(--accent-secondary)]" />
                    <span>Hienosti tehty! Hahmot sopivat!</span>
                  </div>
                  <p className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                    Sait tarran: <strong>{sc.sticker}</strong>
                  </p>
                </div>

                {/* Adult-Child Discussion Card (Keskusteluvinkki aikuiselle) */}
                <div className="rounded-3xl border-2 border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setDiscussionOpen((open) => !open)}
                      aria-expanded={discussionOpen}
                      aria-controls="discussion-questions-panel"
                      className="flex flex-1 items-center gap-2.5 text-left min-h-[44px]"
                    >
                      <SparklesIcon className="h-5 w-5 shrink-0 text-[var(--accent-warning)]" />
                      <div className="flex flex-col">
                        <span className="font-display text-lg font-bold text-[var(--text-primary)] leading-tight">
                          Jutelkaa yhdessä
                        </span>
                        <span className="text-sm font-semibold text-[var(--text-muted)]">
                          Keskusteluvinkki aikuiselle
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {discussionOpen &&
                        renderSpeakBtn(
                          'discussion-q',
                          `Jutelkaa yhdessä. ${sc.discussionQuestions.join(' ')}`,
                          'Kuuntele keskustelukysymykset'
                        )}
                      <button
                        type="button"
                        onClick={() => setDiscussionOpen((open) => !open)}
                        aria-expanded={discussionOpen}
                        aria-controls="discussion-questions-panel"
                        aria-label={
                          discussionOpen
                            ? 'Piilota keskustelukysymykset'
                            : 'Näytä keskustelukysymykset'
                        }
                        className="tactile-btn inline-flex min-h-[44px] items-center justify-center rounded-2xl border-2 border-[var(--border-hairline)] border-b-4 border-b-[var(--border-depth)] bg-[var(--bg-surface)] px-3.5 text-sm font-bold text-[var(--text-primary)] hover:brightness-95"
                      >
                        {discussionOpen ? 'Piilota' : 'Avaa'}
                      </button>
                    </div>
                  </div>

                  {discussionOpen && (
                    <ul
                      id="discussion-questions-panel"
                      className="space-y-2.5 pt-1"
                    >
                      {sc.discussionQuestions.map((question) => (
                        <li
                          key={question}
                          className="flex items-start gap-2.5 rounded-2xl bg-[var(--bg-surface)] px-4 py-3 text-base sm:text-lg font-semibold leading-relaxed text-[var(--text-primary)]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 text-[var(--accent-primary)]"
                          >
                            💬
                          </span>
                          <span>{question}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={onExit}
                    className="tactile-btn min-h-[54px] rounded-2xl border-2 border-[var(--border-hairline)] border-b-4 border-b-[var(--border-depth)] bg-[var(--bg-surface)] px-4 py-3 text-base sm:text-lg font-bold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Valikkoon
                  </button>
                  <button
                    type="button"
                    onClick={onOpenStoryPicker}
                    className="tactile-btn inline-flex min-h-[54px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--accent-primary)]/40 border-b-4 border-b-[var(--accent-primary)]/60 bg-[var(--accent-primary-soft)] px-4 py-3 text-base sm:text-lg font-bold text-[var(--accent-primary)] hover:brightness-95"
                  >
                    <BookOpenIcon className="h-4 w-4 shrink-0" />
                    <span>Tarinat</span>
                  </button>
                  <button
                    type="button"
                    onClick={onNextScenario}
                    className="tactile-btn inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-b-4 border-[var(--accent-secondary-depth)] bg-[var(--accent-secondary)] px-4 py-3 text-base sm:text-lg font-bold text-white hover:bg-[var(--accent-secondary-hover)]"
                  >
                    <span>Jatketaan!</span>
                    <ArrowRightIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
