import React, { useEffect, useRef, useState } from 'react';
import {
  buildMirilkaAgreementSpeechText,
  CONFLICT_NEEDS,
  formatFinnishList,
  MIRILKA_AGREEMENTS,
  MIRILKA_HARDEST_PARTS,
} from '../game/conflictAnalysis';
import { EMOTIONS } from '../game/data';
import {
  canAdvanceMirilka,
  getCharacter,
  getEmotion,
  getMirilkaAllHardest,
  getMirilkaAllNeeds,
} from '../game/rules';
import type { EmotionId, GameState } from '../game/types';
import { speakFinnish, stopSpeech } from '../utils/speech';
import { useFinnishSpeechAvailable } from '../utils/useFinnishSpeech';
import {
  appendVoiceTranscript,
  useFinnishVoiceInput,
} from '../utils/useFinnishVoiceInput';
import { CharacterAvatar } from './CharacterAvatar';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  HandshakeIcon,
  MicIcon,
  StopIcon,
  VolumeOnIcon,
  XIcon,
} from './Icons';

interface MirilkaViewProps {
  state: GameState;
  onExit: () => void;
  onSetStory: (player: 1 | 2, text: string) => void;
  onToggleSpoken: (player: 1 | 2) => void;
  onToggleEmotion: (player: 1 | 2, emoId: EmotionId) => void;
  onToggleNowEmotion: (player: 1 | 2, emoId: EmotionId) => void;
  onToggleHardest: (player: 1 | 2, item: string) => void;
  onSetCustomHardest: (player: 1 | 2, text: string) => void;
  onToggleNeed: (player: 1 | 2, need: string) => void;
  onSetCustomNeed: (player: 1 | 2, text: string) => void;
  onToggleAgreement: (agreement: string) => void;
  onSetCustomAgreement: (text: string) => void;
  onBackStep: () => void;
  onAdvance: () => void;
}

export const MirilkaView: React.FC<MirilkaViewProps> = ({
  state,
  onExit,
  onSetStory,
  onToggleSpoken,
  onToggleEmotion,
  onToggleNowEmotion,
  onToggleHardest,
  onSetCustomHardest,
  onToggleNeed,
  onSetCustomNeed,
  onToggleAgreement,
  onSetCustomAgreement,
  onBackStep,
  onAdvance,
}) => {
  const charA = getCharacter(state.charAId);
  const charB = getCharacter(state.charBId);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const canSpeakFinnish = useFinnishSpeechAvailable();
  const voice = useFinnishVoiceInput();

  const latestTextRef = useRef({
    p1Story: state.p1Story,
    p2Story: state.p2Story,
    p1CustomHardest: state.p1CustomHardest,
    p2CustomHardest: state.p2CustomHardest,
    p1CustomNeed: state.p1CustomNeed,
    p2CustomNeed: state.p2CustomNeed,
    customAgreement: state.mirilkaCustomAgreement,
  });

  latestTextRef.current = {
    p1Story: state.p1Story,
    p2Story: state.p2Story,
    p1CustomHardest: state.p1CustomHardest,
    p2CustomHardest: state.p2CustomHardest,
    p1CustomNeed: state.p1CustomNeed,
    p2CustomNeed: state.p2CustomNeed,
    customAgreement: state.mirilkaCustomAgreement,
  };

  const canProceed = canAdvanceMirilka(state);

  useEffect(() => {
    stopSpeech();
    setSpeakingKey(null);
  }, [state.muted]);

  useEffect(() => {
    stopSpeech();
    setSpeakingKey(null);
    voice.stopListening();
    voice.clearError();
  }, [state.mirilkaStep, voice.stopListening, voice.clearError]);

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
    voice.stopListening();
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

  const handleVoiceDictate = (
    key: string,
    onFinalTranscript: (spoken: string) => void
  ) => {
    setSpeakingKey(null);
    voice.toggleListening(key, onFinalTranscript);
  };

  const renderVoiceButton = (
    key: string,
    onFinalTranscript: (spoken: string) => void,
    ariaLabel: string,
    extraClass = ''
  ) => {
    if (!voice.supported) return null;
    const active = voice.listeningKey === key;
    return (
      <button
        type="button"
        onClick={() => handleVoiceDictate(key, onFinalTranscript)}
        aria-label={active ? 'Pysäytä puheen tunnistus' : ariaLabel}
        aria-pressed={active}
        className={`tactile-btn inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2 text-base font-bold whitespace-nowrap ${
          active
            ? 'border-[var(--accent-danger)] bg-[var(--accent-danger)] text-white'
            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)]/50 hover:bg-[var(--accent-primary-soft)]'
        } ${extraClass}`}
      >
        {active ? (
          <StopIcon className="h-5 w-5 shrink-0" />
        ) : (
          <MicIcon className="h-5 w-5 shrink-0" />
        )}
        <span>{active ? 'Kuunnellaan...' : 'Sanele'}</span>
      </button>
    );
  };

  const renderVoiceStatus = (key: string) => {
    const isListening = voice.listeningKey === key;
    const hasError = voice.errorKey === key && Boolean(voice.errorMessage);
    if (!isListening && !hasError) return null;

    if (isListening) {
      return (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-xl border border-[var(--accent-danger)]/40 bg-[var(--accent-danger-soft)] px-3 py-2 text-sm sm:text-base font-bold text-[var(--text-primary)]"
        >
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent-danger)] animate-pulse"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">
            {voice.interimText
              ? `Kuunnellaan: «${voice.interimText}»`
              : 'Puhu rauhassa mikrofoniin...'}
          </span>
        </div>
      );
    }

    return (
      <div
        role="alert"
        className="rounded-xl border border-[var(--accent-warning)]/40 bg-[var(--accent-warning-soft)] px-3 py-2 text-sm font-bold text-[var(--text-primary)]"
      >
        {voice.errorMessage}
      </div>
    );
  };

  const renderSpeakButton = (key: string, text: string, label: string) => {
    if (!canSpeakFinnish) return null;
    const active = speakingKey === key;
    return (
      <button
        type="button"
        onClick={() => handleToggleSpeech(key, text)}
        aria-label={active ? 'Pysäytä puhe' : label}
        aria-pressed={active}
        className={`tactile-btn inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm sm:text-base font-bold whitespace-nowrap ${
          active
            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)]'
        }`}
      >
        {active ? (
          <StopIcon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
        ) : (
          <VolumeOnIcon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
        )}
        <span>{active ? 'Pysäytä' : 'Kuuntele'}</span>
      </button>
    );
  };

  const renderPlayerFeelingAndNeed = (player: 1 | 2) => {
    const speakerChar = player === 1 ? charA : charB;
    const listenerChar = player === 1 ? charB : charA;
    const selectedEmos = player === 1 ? state.p1Emos : state.p2Emos;
    const selectedHardest = player === 1 ? state.p1Hardest : state.p2Hardest;
    const customHardestVal =
      player === 1 ? state.p1CustomHardest : state.p2CustomHardest;
    const selectedNeeds = player === 1 ? state.p1Needs : state.p2Needs;
    const customNeedVal =
      player === 1 ? state.p1CustomNeed : state.p2CustomNeed;
    const previewEmo =
      selectedEmos[selectedEmos.length - 1] ?? 'harmitus';

    const accentBorder =
      player === 1
        ? 'border-[var(--accent-primary)]'
        : 'border-[var(--accent-secondary)]';
    const accentSoft =
      player === 1
        ? 'bg-[var(--accent-primary-soft)]'
        : 'bg-[var(--accent-secondary-soft)]';
    const accentText =
      player === 1
        ? 'text-[var(--accent-primary)]'
        : 'text-[var(--accent-secondary)]';

    return (
      <div className="space-y-5">
        {/* Question 1: Feelings (multi-select) */}
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border-2 ${accentBorder} ${accentSoft} px-4 py-3.5`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <CharacterAvatar
              character={speakerChar}
              emotionId={previewEmo}
              size={64}
            />
            <div className="space-y-0.5 min-w-0">
              <div className={`text-sm sm:text-base font-bold ${accentText}`}>
                {listenerChar.name} kuuntelee · {speakerChar.name} vastaa
              </div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                Miltä sinusta tuntui silloin?
              </h2>
              <p className="text-sm font-semibold text-[var(--text-muted)]">
                Voit valita yhden tai useamman tunteen.
              </p>
            </div>
          </div>

          {renderSpeakButton(
            `p${player}-emo-q`,
            `${speakerChar.name}: Miltä sinusta tuntui silloin? Voit valita yhden tai useamman tunteen. ${listenerChar.name} kuuntelee rauhassa.`,
            'Kuuntele tunnekysymys'
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {EMOTIONS.map((e) => {
            const active = selectedEmos.includes(e.id);
            return (
              <button
                key={`p${player}-${e.id}`}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleEmotion(player, e.id)}
                className={`tactile-btn relative flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2.5 ${
                  active
                    ? `${accentBorder} ${accentSoft}`
                    : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--accent-primary)]/40'
                }`}
              >
                {active && (
                  <CheckCircleIcon
                    className={`absolute top-2 right-2 h-4 w-4 ${accentText}`}
                  />
                )}
                <span className="text-2xl sm:text-3xl" aria-hidden="true">
                  {e.emoji}
                </span>
                <span className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                  {e.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Question 2: What was hardest? (separate card) */}
        <div className="space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                Mikä oli vaikeinta?
              </h3>
              <p className="text-sm font-semibold text-[var(--text-muted)]">
                Voit valita yhden tai useamman – tai kertoa omin sanoin.
              </p>
            </div>
            {renderSpeakButton(
              `p${player}-hardest-q`,
              `${speakerChar.name}: Mikä tilanteessa oli sinulle vaikeinta? Voit valita yhden tai useamman vaihtoehdon tai kertoa omin sanoin.`,
              'Kuuntele kysymys: Mikä oli vaikeinta'
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {MIRILKA_HARDEST_PARTS.map((item) => {
              const active = selectedHardest.includes(item);
              return (
                <button
                  key={`p${player}-hardest-${item}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleHardest(player, item)}
                  className={`tactile-btn flex min-h-[48px] items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-left text-base font-bold ${
                    active
                      ? `${accentBorder} ${accentSoft} text-[var(--text-primary)]`
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]/40'
                  }`}
                >
                  <CheckCircleIcon
                    className={`h-5 w-5 shrink-0 ${
                      active ? accentText : 'text-[var(--text-muted)]/35'
                    }`}
                  />
                  <span>{item}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={140}
                value={customHardestVal}
                onChange={(e) => onSetCustomHardest(player, e.target.value)}
                placeholder={
                  voice.supported
                    ? 'Tai kirjoita tai sanele, mikä oli vaikeinta...'
                    : 'Tai kirjoita, mikä oli vaikeinta...'
                }
                className="min-h-[48px] flex-1 rounded-2xl border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-base font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              {renderVoiceButton(
                `hardest-p${player}`,
                (spoken) => {
                  const curr =
                    player === 1
                      ? latestTextRef.current.p1CustomHardest
                      : latestTextRef.current.p2CustomHardest;
                  const next = appendVoiceTranscript(curr, spoken, 140);
                  if (player === 1) {
                    latestTextRef.current.p1CustomHardest = next;
                  } else {
                    latestTextRef.current.p2CustomHardest = next;
                  }
                  onSetCustomHardest(player, next);
                },
                `Sanele mikä oli vaikeinta: ${speakerChar.name}`
              )}
            </div>
            {renderVoiceStatus(`hardest-p${player}`)}
          </div>
        </div>

        {/* Question 3: What do you need now? (separate card) */}
        <div className="space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                Mitä tarvitset nyt?
              </h3>
              <p className="text-sm font-semibold text-[var(--text-muted)]">
                Voit valita yhden tai useamman tarpeen.
              </p>
            </div>
            {renderSpeakButton(
              `p${player}-need-q`,
              `${speakerChar.name}: Mitä tarvitset nyt, jotta tulee parempi olo? Voit valita yhden tai useamman tarpeen.`,
              'Kuuntele kysymys: Mitä tarvitset nyt'
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {CONFLICT_NEEDS.map((need) => {
              const active = selectedNeeds.includes(need);
              return (
                <button
                  key={`p${player}-need-${need}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleNeed(player, need)}
                  className={`tactile-btn flex min-h-[48px] items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-left text-base font-bold ${
                    active
                      ? `${accentBorder} ${accentSoft} text-[var(--text-primary)]`
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]/40'
                  }`}
                >
                  <CheckCircleIcon
                    className={`h-5 w-5 shrink-0 ${
                      active ? accentText : 'text-[var(--text-muted)]/35'
                    }`}
                  />
                  <span>{need}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={120}
                value={customNeedVal}
                onChange={(e) => onSetCustomNeed(player, e.target.value)}
                placeholder={
                  voice.supported
                    ? 'Tai kirjoita tai sanele oma tarve...'
                    : 'Tai kirjoita oma tarve...'
                }
                className="min-h-[48px] flex-1 rounded-2xl border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-base font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              {renderVoiceButton(
                `need-p${player}`,
                (spoken) => {
                  const curr =
                    player === 1
                      ? latestTextRef.current.p1CustomNeed
                      : latestTextRef.current.p2CustomNeed;
                  const next = appendVoiceTranscript(curr, spoken, 120);
                  if (player === 1) {
                    latestTextRef.current.p1CustomNeed = next;
                  } else {
                    latestTextRef.current.p2CustomNeed = next;
                  }
                  onSetCustomNeed(player, next);
                },
                `Sanele oma tarve: ${speakerChar.name}`
              )}
            </div>
            {renderVoiceStatus(`need-p${player}`)}
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-3">
          <button
            type="button"
            onClick={onBackStep}
            className="tactile-btn inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-3 text-lg font-bold text-[var(--text-primary)] hover:brightness-95 sm:w-1/3"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            <span>Takaisin</span>
          </button>

          <button
            type="button"
            disabled={!canProceed}
            onClick={onAdvance}
            className={`tactile-btn inline-flex min-h-[58px] items-center justify-center gap-2 rounded-2xl border-b-4 px-6 py-3.5 text-lg font-bold text-white disabled:opacity-45 disabled:pointer-events-none sm:w-2/3 ${
              player === 1
                ? 'border-[var(--accent-primary-depth)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)]'
                : 'border-[var(--accent-secondary-depth)] bg-[var(--accent-secondary)] hover:bg-[var(--accent-secondary-hover)]'
            }`}
          >
            <span>
              {player === 1
                ? `Mennään eteenpäin: ${charB.name}`
                : 'Jatketaan ratkaisuun!'}
            </span>
            <ArrowRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  };

  const p1EmotionObjs = state.p1Emos.map((id) => getEmotion(id));
  const p2EmotionObjs = state.p2Emos.map((id) => getEmotion(id));
  const p1NowEmotionObjs = state.p1NowEmos.map((id) => getEmotion(id));
  const p2NowEmotionObjs = state.p2NowEmos.map((id) => getEmotion(id));
  const p1AllHardest = getMirilkaAllHardest(state, 1);
  const p2AllHardest = getMirilkaAllHardest(state, 2);
  const p1AllNeeds = getMirilkaAllNeeds(state, 1);
  const p2AllNeeds = getMirilkaAllNeeds(state, 2);

  const p1EmoText = formatFinnishList(p1EmotionObjs.map((e) => e.label));
  const p2EmoText = formatFinnishList(p2EmotionObjs.map((e) => e.label));
  const p1HardestText = formatFinnishList(p1AllHardest);
  const p2HardestText = formatFinnishList(p2AllHardest);
  const p1NeedsText = formatFinnishList(p1AllNeeds);
  const p2NeedsText = formatFinnishList(p2AllNeeds);

  const allAgreements = [
    ...state.mirilkaAgreements,
    ...(state.mirilkaCustomAgreement.trim()
      ? [state.mirilkaCustomAgreement.trim()]
      : []),
  ];

  const finalAgreementSpeech =
    p1EmotionObjs.length > 0 && p2EmotionObjs.length > 0
      ? buildMirilkaAgreementSpeechText({
          charAName: charA.name,
          charBName: charB.name,
          p1Story: state.p1Story,
          p2Story: state.p2Story,
          p1EmoLabels: p1EmotionObjs.map((e) => e.label),
          p2EmoLabels: p2EmotionObjs.map((e) => e.label),
          p1NowEmoLabels: p1NowEmotionObjs.map((e) => e.label),
          p2NowEmoLabels: p2NowEmotionObjs.map((e) => e.label),
          p1Hardest: p1AllHardest,
          p2Hardest: p2AllHardest,
          p1Needs: p1AllNeeds,
          p2Needs: p2AllNeeds,
          agreements: state.mirilkaAgreements,
          customAgreement: state.mirilkaCustomAgreement,
        })
      : '';

  return (
    <section
      aria-label="Sovintopeli kahdelle"
      className="flex flex-col gap-5 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-8 shadow-[var(--shadow-card)]"
    >
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm sm:text-base font-semibold text-[var(--text-muted)] tabular-nums">
            <span className="text-[var(--accent-secondary)] font-bold">
              Sovittelu kahdelle
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {state.mirilkaStep === 5
                ? 'Sopimus valmis'
                : `Vaihe ${state.mirilkaStep}/4`}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <HandshakeIcon className="h-6 w-6 text-[var(--accent-secondary)] shrink-0" />
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              {state.mirilkaStep === 1 && '1. Mitä tapahtui?'}
              {state.mirilkaStep === 2 && `2. ${charA.name}: tunne ja tarve`}
              {state.mirilkaStep === 3 && `3. ${charB.name}: tunne ja tarve`}
              {state.mirilkaStep === 4 && '4. Korjaus ja sopimus'}
              {state.mirilkaStep === 5 && 'Sovintosopimus'}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopSpeech();
            voice.stopListening();
            onExit();
          }}
          aria-label="Sulje peli ja palaa etusivulle"
          className="tactile-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:brightness-95 shrink-0"
        >
          <XIcon className="h-5 w-5" />
        </button>
      </div>

      {/* STEP 1: Both tell what happened without interrupting */}
      {state.mirilkaStep === 1 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-subtle)] px-4 py-3.5">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
              Mitä tapahtui sinun mielestä? Kumpikin kertoo vuorollaan.
            </h2>
            {renderSpeakButton(
              'step1-q',
              `Vaihe yksi. Mitä tapahtui sinun mielestä? Ensin kertoo ${charA.name} ja ${charB.name} kuuntelee keskeyttämättä. Sitten kertoo ${charB.name} ja ${charA.name} kuuntelee.`,
              'Kuuntele kysymys'
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              {
                player: 1 as const,
                char: charA,
                story: state.p1Story,
                spoken: state.p1Spoken,
                border: 'border-[var(--accent-primary)]/40',
                activeBtn:
                  'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white',
              },
              {
                player: 2 as const,
                char: charB,
                story: state.p2Story,
                spoken: state.p2Spoken,
                border: 'border-[var(--accent-secondary)]/40',
                activeBtn:
                  'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white',
              },
            ].map(({ player, char, story, spoken, border, activeBtn }) => {
              const done = spoken || story.trim().length > 0;
              return (
                <div
                  key={char.id}
                  className={`flex flex-col gap-3 rounded-2xl border-2 ${border} bg-[var(--bg-subtle)] p-4`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CharacterAvatar
                        character={char}
                        emotionId={done ? 'ilo' : 'harmitus'}
                        size={54}
                      />
                      <span className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                        {char.name}
                      </span>
                    </div>
                    {renderSpeakButton(
                      `step1-p${player}`,
                      `${char.name}: Kerro omin sanoin, mitä tapahtui sinun mielestä.`,
                      `Kuuntele ${char.name} kysymys`
                    )}
                  </div>

                  <textarea
                    rows={2}
                    maxLength={220}
                    value={story}
                    onChange={(e) => onSetStory(player, e.target.value)}
                    placeholder={
                      voice.supported
                        ? 'Kirjoita, sanele mikrofonilla tai kerro ääneen...'
                        : 'Kirjoita lyhyesti (tai kerro ääneen)...'
                    }
                    className="w-full rounded-2xl border-2 border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none resize-none"
                  />

                  {renderVoiceStatus(`story-p${player}`)}

                  <div
                    className={`grid gap-2 ${
                      voice.supported
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : 'grid-cols-1'
                    }`}
                  >
                    {renderVoiceButton(
                      `story-p${player}`,
                      (spoken) => {
                        const curr =
                          player === 1
                            ? latestTextRef.current.p1Story
                            : latestTextRef.current.p2Story;
                        const next = appendVoiceTranscript(curr, spoken, 220);
                        if (player === 1) {
                          latestTextRef.current.p1Story = next;
                        } else {
                          latestTextRef.current.p2Story = next;
                        }
                        onSetStory(player, next);
                      },
                      `Sanele mitä tapahtui: ${char.name}`,
                      'w-full'
                    )}

                    <button
                      type="button"
                      aria-pressed={spoken}
                      onClick={() => onToggleSpoken(player)}
                      className={`tactile-btn inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2 text-base font-bold ${
                        spoken
                          ? activeBtn
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:brightness-95'
                      }`}
                    >
                      <CheckCircleIcon className="h-5 w-5 shrink-0" />
                      <span>{spoken ? 'Kerrottu ääneen' : 'Kerroin ääneen'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!canProceed}
            onClick={onAdvance}
            className="tactile-btn inline-flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[var(--accent-primary-depth)] bg-[var(--accent-primary)] px-6 py-3.5 text-lg font-bold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-45 disabled:pointer-events-none"
          >
            <span>Mennään eteenpäin</span>
            <ArrowRightIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* STEP 2: Player 1 Feelings & Need */}
      {state.mirilkaStep === 2 && renderPlayerFeelingAndNeed(1)}

      {/* STEP 3: Player 2 Feelings & Need */}
      {state.mirilkaStep === 3 && renderPlayerFeelingAndNeed(2)}

      {/* STEP 4: Mutual Understanding, Repair & Agreement for Next Time */}
      {state.mirilkaStep === 4 &&
        p1EmotionObjs.length > 0 &&
        p2EmotionObjs.length > 0 && (
        <div className="space-y-5">
          {/* Empathy Recap: Understand how the other felt */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                Ymmärrämmekö, miltä toisesta tuntui?
              </h2>
              {renderSpeakButton(
                'step4-recap',
                `Ymmärrämmekö, miltä toisesta tuntui? ${charA.name} tunsi: ${p1EmoText}.${
                  p1HardestText ? ` Vaikeinta oli: ${p1HardestText}.` : ''
                } Hän tarvitsi: ${p1NeedsText}. ${charB.name} tunsi: ${p2EmoText}.${
                  p2HardestText ? ` Vaikeinta oli: ${p2HardestText}.` : ''
                } Hän tarvitsi: ${p2NeedsText}.`,
                'Kuuntele molempien tunteet'
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  char: charA,
                  emos: p1EmotionObjs,
                  hardestText: p1HardestText,
                  needsText: p1NeedsText,
                  needsCount: p1AllNeeds.length,
                },
                {
                  char: charB,
                  emos: p2EmotionObjs,
                  hardestText: p2HardestText,
                  needsText: p2NeedsText,
                  needsCount: p2AllNeeds.length,
                },
              ].map(({ char, emos, hardestText, needsText, needsCount }) => (
                <div
                  key={`recap-${char.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
                >
                  <CharacterAvatar
                    character={char}
                    emotionId={emos[emos.length - 1].id}
                    size={54}
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-base font-extrabold text-[var(--text-primary)]">
                      {char.name}:{' '}
                      {emos.map((e) => `${e.emoji} ${e.label}`).join(', ')}
                    </div>
                    {hardestText && (
                      <div className="text-sm font-semibold text-[var(--text-muted)]">
                        Vaikeinta: {hardestText}
                      </div>
                    )}
                    <div className="text-sm sm:text-base font-semibold text-[var(--text-muted)]">
                      {needsCount > 1 ? 'Tarpeet' : 'Tarve'}: {needsText}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Repair & Future Agreement Question */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                Miten korjaamme tilanteen? Mitä sovimme jatkossa?
              </h2>
              {renderSpeakButton(
                'step4-agree',
                'Miten voimme korjata tilanteen nyt? Ja mitä sovimme seuraavaa kertaa varten? Valitkaa yhdessä yksi tai useampi sopimus.',
                'Kuuntele sovintokysymys'
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MIRILKA_AGREEMENTS.map((agreement) => {
                const selected = state.mirilkaAgreements.includes(agreement);
                return (
                  <button
                    key={agreement}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onToggleAgreement(agreement)}
                    className={`tactile-btn flex min-h-[52px] items-center gap-2.5 rounded-2xl border-2 px-4 py-3 text-left text-base font-bold ${
                      selected
                        ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/50'
                    }`}
                  >
                    <CheckCircleIcon
                      className={`h-5 w-5 shrink-0 ${
                        selected
                          ? 'text-[var(--accent-secondary)]'
                          : 'text-[var(--text-muted)]/40'
                      }`}
                    />
                    <span>{agreement}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  maxLength={180}
                  value={state.mirilkaCustomAgreement}
                  onChange={(e) => onSetCustomAgreement(e.target.value)}
                  placeholder={
                    voice.supported
                      ? 'Tai kirjoita tai sanele oma sopimus...'
                      : 'Tai kirjoita oma sopimus...'
                  }
                  className="min-h-[48px] flex-1 rounded-2xl border-2 border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-base font-semibold text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none"
                />
                {renderVoiceButton(
                  'agreement-custom',
                  (spoken) => {
                    const next = appendVoiceTranscript(
                      latestTextRef.current.customAgreement,
                      spoken,
                      180
                    );
                    latestTextRef.current.customAgreement = next;
                    onSetCustomAgreement(next);
                  },
                  'Sanele oma sopimus'
                )}
              </div>
              {renderVoiceStatus('agreement-custom')}
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-3">
            <button
              type="button"
              onClick={onBackStep}
              className="tactile-btn inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-5 py-3 text-lg font-bold text-[var(--text-primary)] hover:brightness-95 sm:w-1/3"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              <span>Takaisin</span>
            </button>

            <button
              type="button"
              disabled={!canProceed}
              onClick={onAdvance}
              className="tactile-btn inline-flex min-h-[58px] items-center justify-center gap-2 rounded-2xl border-b-4 border-[var(--accent-secondary-depth)] bg-[var(--accent-secondary)] px-6 py-3.5 text-lg font-bold text-white hover:bg-[var(--accent-secondary-hover)] disabled:opacity-45 disabled:pointer-events-none sm:w-2/3"
            >
              <HandshakeIcon className="h-5 w-5" />
              <span>Valmis! Sopimus tehty!</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: Final Peace Agreement Card + End-of-Meeting "How do you feel now?" */}
      {state.mirilkaStep === 5 &&
        p1EmotionObjs.length > 0 &&
        p2EmotionObjs.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-stretch justify-around gap-4 rounded-3xl border border-[var(--border-hairline)] bg-gradient-to-b from-[var(--bg-stage-top)] to-[var(--bg-stage-bottom)] p-5 no-select">
            {[
              {
                char: charA,
                thenEmos: p1EmotionObjs,
                nowEmos: p1NowEmotionObjs,
                needsText: p1NeedsText,
                needsCount: p1AllNeeds.length,
              },
              {
                char: charB,
                thenEmos: p2EmotionObjs,
                nowEmos: p2NowEmotionObjs,
                needsText: p2NeedsText,
                needsCount: p2AllNeeds.length,
              },
            ].map(({ char, thenEmos, nowEmos, needsText, needsCount }) => (
              <div
                key={char.id}
                className="flex w-1/2 flex-col items-center gap-2"
              >
                <CharacterAvatar
                  character={char}
                  emotionId={nowEmos[nowEmos.length - 1]?.id ?? 'ilo'}
                  size={92}
                />
                <span className="rounded-xl bg-[var(--bg-surface)] px-3.5 py-1.5 text-base font-bold text-[var(--text-primary)] shadow-sm">
                  {char.name}
                </span>
                <div className="w-full rounded-2xl border-2 border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] px-3 py-2 text-center text-sm sm:text-base font-semibold text-[var(--text-primary)] space-y-0.5">
                  <div>
                    Silloin:{' '}
                    {thenEmos.map((e) => `${e.emoji} ${e.label}`).join(', ')}
                  </div>
                  {nowEmos.length > 0 && (
                    <div className="font-bold text-[var(--accent-primary)]">
                      Nyt:{' '}
                      {nowEmos.map((e) => `${e.emoji} ${e.label}`).join(', ')}
                    </div>
                  )}
                  <div className="text-[var(--text-muted)] text-sm">
                    {needsCount > 1 ? 'Tarpeet' : 'Tarve'}: {needsText}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border-2 border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                Meidän sopimus:
              </div>
              {renderSpeakButton(
                'step5-all',
                finalAgreementSpeech,
                'Kuuntele sopimus'
              )}
            </div>

            <ul className="space-y-1.5 text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {allAgreements.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <CheckCircleIcon className="h-5 w-5 text-[var(--accent-secondary)] shrink-0 mt-1" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Closing Mediation Question: How do you feel NOW? */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                  Miltä sinusta tuntuu nyt?
                </h2>
                <p className="text-sm font-semibold text-[var(--text-muted)]">
                  Voit valita yhden tai useamman tunteen.
                </p>
              </div>
              {renderSpeakButton(
                'step5-now-q',
                `Tapaamisen lopuksi: Miltä sinusta tuntuu nyt? Sekä ${charA.name} että ${charB.name} voivat valita yhden tai useamman tunteen nyt.`,
                'Kuuntele kysymys: Miltä sinusta tuntuu nyt'
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[
                {
                  player: 1 as const,
                  char: charA,
                  selectedNow: state.p1NowEmos,
                  accentBorder: 'border-[var(--accent-primary)]',
                  accentSoft: 'bg-[var(--accent-primary-soft)]',
                  accentText: 'text-[var(--accent-primary)]',
                },
                {
                  player: 2 as const,
                  char: charB,
                  selectedNow: state.p2NowEmos,
                  accentBorder: 'border-[var(--accent-secondary)]',
                  accentSoft: 'bg-[var(--accent-secondary-soft)]',
                  accentText: 'text-[var(--accent-secondary)]',
                },
              ].map(
                ({
                  player,
                  char,
                  selectedNow,
                  accentBorder,
                  accentSoft,
                  accentText,
                }) => (
                  <div
                    key={`now-${char.id}`}
                    className="space-y-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <div className="text-base font-extrabold text-[var(--text-primary)]">
                      {char.name}:
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                      {EMOTIONS.map((e) => {
                        const active = selectedNow.includes(e.id);
                        return (
                          <button
                            key={`now-p${player}-${e.id}`}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onToggleNowEmotion(player, e.id)}
                            className={`tactile-btn relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 p-1.5 ${
                              active
                                ? `${accentBorder} ${accentSoft}`
                                : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--accent-primary)]/40'
                            }`}
                          >
                            {active && (
                              <CheckCircleIcon
                                className={`absolute top-1 right-1 h-3.5 w-3.5 ${accentText}`}
                              />
                            )}
                            <span className="text-xl" aria-hidden="true">
                              {e.emoji}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-tight">
                              {e.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              voice.stopListening();
              onExit();
            }}
            className="tactile-btn min-h-[58px] w-full rounded-2xl border-b-4 border-[var(--accent-primary-depth)] bg-[var(--accent-primary)] px-6 py-3.5 text-lg font-bold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            Sovimme riidan! ✋
          </button>
        </div>
      )}
    </section>
  );
};
