import { CHARACTERS, EMOTIONS, SCENARIOS } from './data';
import type {
  Character,
  CharacterId,
  Emotion,
  EmotionId,
  GameMode,
  GameState,
  PhraseChipId,
  Scenario,
} from './types';

export function createInitialState(
  unlockedStickers: string[] = [],
  options: { autostart?: boolean; muted?: boolean } = {}
): GameState {
  const validStickers = sanitizeStickerIds(unlockedStickers);
  return {
    screen: options.autostart ? 'story' : 'home',
    mode: 'story',
    charAId: 'fox',
    charBId: 'bear',
    scenarioIndex: 0,
    step: 1,
    selectedEmotionA: null,
    step1Confirmed: false,
    selectedStep2Chips: [],
    step2Confirmed: false,
    builtObs: false,
    builtQuestion: false,
    chosenAnswerEmo: null,
    chosenNeed: null,
    wrongNeedIdx: null,
    step3Confirmed: false,
    unlockedStickers: validStickers,
    feedbackHint: null,
    feedbackTone: 'none',
    shakeTarget: 'none',
    reactionTarget: 'none',
    mirilkaStep: 1,
    p1Story: '',
    p2Story: '',
    p1Spoken: false,
    p2Spoken: false,
    p1Emo: null,
    p2Emo: null,
    p1NowEmo: null,
    p2NowEmo: null,
    p1Need: '',
    p2Need: '',
    mirilkaAgreements: [],
    mirilkaCustomAgreement: '',
    muted: Boolean(options.muted),
  };
}

export function sanitizeStickerIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const validIds = new Set(SCENARIOS.map((s) => s.id));
  const unique: string[] = [];
  for (const item of ids) {
    if (typeof item === 'string' && validIds.has(item) && !unique.includes(item)) {
      unique.push(item);
    }
  }
  return unique;
}

export function getCharacter(id: CharacterId): Character {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

export function getEmotion(id: EmotionId): Emotion {
  return EMOTIONS.find((e) => e.id === id) ?? EMOTIONS[0];
}

export function getScenario(index: number): Scenario {
  const safeIndex = ((index % SCENARIOS.length) + SCENARIOS.length) % SCENARIOS.length;
  return SCENARIOS[safeIndex];
}

export function getBodyDataState(state: GameState): string {
  switch (state.screen) {
    case 'home':
      return 'title';
    case 'select_chars':
      return 'selecting';
    case 'story_picker':
      return 'story_picker';
    case 'story':
      return state.step === 4 ? 'victory' : 'playing';
    case 'mirilka':
      return 'mirilka';
    case 'custom_conflict':
      return 'custom_conflict';
    case 'album':
      return 'album';
    case 'house':
      return 'house';
  }
}

export function navigateHome(state: GameState): GameState {
  return {
    ...state,
    screen: 'home',
    feedbackHint: null,
    shakeTarget: 'none',
  };
}

export function openAlbumScreen(state: GameState): GameState {
  return {
    ...state,
    screen: 'album',
    feedbackHint: null,
    shakeTarget: 'none',
  };
}

export function openHouseScreen(state: GameState): GameState {
  return {
    ...state,
    screen: 'house',
    feedbackHint: null,
    shakeTarget: 'none',
  };
}

export function openStoryPickerScreen(state: GameState): GameState {
  return {
    ...state,
    screen: 'story_picker',
    feedbackHint: null,
    shakeTarget: 'none',
  };
}

export function openCustomConflictScreen(state: GameState): GameState {
  return {
    ...state,
    screen: 'custom_conflict',
    feedbackHint: null,
    shakeTarget: 'none',
  };
}

export function startSetupMode(
  state: GameState,
  mode: GameMode,
  scenarioIndex?: number
): GameState {
  return {
    ...state,
    mode,
    screen: 'select_chars',
    scenarioIndex:
      typeof scenarioIndex === 'number'
        ? ((scenarioIndex % SCENARIOS.length) + SCENARIOS.length) % SCENARIOS.length
        : state.scenarioIndex,
    feedbackHint: null,
    shakeTarget: 'none',
  };
}

export function selectCharacterSlot(
  state: GameState,
  slot: 'A' | 'B',
  charId: CharacterId
): GameState {
  if (slot === 'A') {
    if (charId === state.charBId) {
      return { ...state, charAId: charId, charBId: state.charAId };
    }
    return { ...state, charAId: charId };
  }
  if (charId === state.charAId) {
    return { ...state, charBId: charId, charAId: state.charBId };
  }
  return { ...state, charBId: charId };
}

export function launchSelectedMode(state: GameState): GameState {
  if (state.mode === 'story') {
    return startScenarioAt(state, state.scenarioIndex);
  }
  return {
    ...state,
    screen: 'mirilka',
    mirilkaStep: 1,
    p1Story: '',
    p2Story: '',
    p1Spoken: false,
    p2Spoken: false,
    p1Emo: null,
    p2Emo: null,
    p1NowEmo: null,
    p2NowEmo: null,
    p1Need: '',
    p2Need: '',
    mirilkaAgreements: [],
    mirilkaCustomAgreement: '',
    feedbackHint: null,
    shakeTarget: 'none',
  };
}

export function startScenarioAt(state: GameState, idx: number): GameState {
  const normalized = ((idx % SCENARIOS.length) + SCENARIOS.length) % SCENARIOS.length;
  return {
    ...state,
    screen: 'story',
    mode: 'story',
    scenarioIndex: normalized,
    step: 1,
    selectedEmotionA: null,
    step1Confirmed: false,
    selectedStep2Chips: [],
    step2Confirmed: false,
    builtObs: false,
    builtQuestion: false,
    chosenAnswerEmo: null,
    chosenNeed: null,
    wrongNeedIdx: null,
    step3Confirmed: false,
    feedbackHint: null,
    feedbackTone: 'none',
    shakeTarget: 'none',
    reactionTarget: 'none',
  };
}

/**
 * Computes the static scene emotions shown on stage characters.
 * Strictly decoupled from uncommitted user selections (`selectedEmotionA`)
 * so the character's expression only reacts AFTER confirmation.
 */
export function getStorySceneEmotions(state: GameState): {
  sceneEmotionA: EmotionId;
  sceneEmotionB: EmotionId;
} {
  const sc = getScenario(state.scenarioIndex);
  if (state.step === 4) {
    return { sceneEmotionA: 'ilo', sceneEmotionB: 'ilo' };
  }
  if (state.step === 3 && state.step3Confirmed) {
    return { sceneEmotionA: 'ilo', sceneEmotionB: 'ilo' };
  }
  if (
    (state.step === 1 && state.step1Confirmed) ||
    (state.step === 2 && state.step2Confirmed)
  ) {
    return { sceneEmotionA: 'rakkaus', sceneEmotionB: 'pelko' };
  }
  return { sceneEmotionA: sc.trueEmotion, sceneEmotionB: 'pelko' };
}

export function pickDetectorEmotion(state: GameState, emoId: EmotionId): GameState {
  if (state.step !== 1 || state.step1Confirmed) return state;
  return {
    ...state,
    selectedEmotionA: emoId,
    feedbackHint: null,
    feedbackTone: 'none',
    shakeTarget: 'none',
  };
}

export function evaluateDetectorEmotion(
  state: GameState
): { nextState: GameState; outcome: 'success' | 'secondary' | 'hint' } {
  if (state.step !== 1 || state.step1Confirmed) {
    return { nextState: state, outcome: 'success' };
  }
  if (!state.selectedEmotionA) {
    return {
      outcome: 'hint',
      nextState: {
        ...state,
        feedbackHint: 'Valitse ensin yksi tunne alapuolelta.',
        feedbackTone: 'hint',
        shakeTarget: 'none',
      },
    };
  }

  const sc = getScenario(state.scenarioIndex);
  const mainEmo = getEmotion(sc.trueEmotion);

  if (sc.primaryEmotions.includes(state.selectedEmotionA)) {
    return {
      outcome: 'success',
      nextState: {
        ...state,
        step1Confirmed: true,
        feedbackHint: `Hienosti huomattu! ${sc.primaryFeedback.replace(/^Hienoa!\s*/i, '')}`,
        feedbackTone: 'success',
        shakeTarget: 'none',
        reactionTarget: 'charA',
      },
    };
  }

  if (sc.secondaryEmotions.includes(state.selectedEmotionA)) {
    return {
      outcome: 'secondary',
      nextState: {
        ...state,
        step1Confirmed: true,
        feedbackHint: `Hyvä huomio! Hahmosta voi tuntua myös siltä. Tässä tilanteessa hän on kuitenkin erityisesti ${mainEmo.feelingLabel}, koska ${sc.emotionReason}.`,
        feedbackTone: 'secondary',
        shakeTarget: 'none',
        reactionTarget: 'charA',
      },
    };
  }

  return {
    outcome: 'hint',
    nextState: {
      ...state,
      feedbackHint: `Hyvä arvaus! Mietitään vielä hetki... ${sc.gentleGuidance}`,
      feedbackTone: 'hint',
      shakeTarget: 'none',
      reactionTarget: 'none',
    },
  };
}

export function togglePhraseChipSelection(
  state: GameState,
  chipType: PhraseChipId
): GameState {
  if (state.step !== 2 || state.step2Confirmed) return state;
  const exists = state.selectedStep2Chips.includes(chipType);
  const selectedStep2Chips = exists
    ? state.selectedStep2Chips.filter((c) => c !== chipType)
    : [...state.selectedStep2Chips, chipType];

  return {
    ...state,
    selectedStep2Chips,
    feedbackHint: null,
    feedbackTone: 'none',
    shakeTarget: 'none',
  };
}

export function evaluatePhraseChips(
  state: GameState
): { nextState: GameState; outcome: 'success' | 'error' } {
  if (state.step !== 2 || state.step2Confirmed) {
    return { nextState: state, outcome: 'success' };
  }

  const selected = state.selectedStep2Chips;
  const hasObs = selected.includes('obs');
  const hasQuestion = selected.includes('question');
  const hasToxic = selected.includes('toxic');

  if (selected.length === 0) {
    return {
      outcome: 'error',
      nextState: {
        ...state,
        feedbackHint: 'Valitse ensin ne vaihtoehdot, jotka auttavat kaveria.',
        feedbackTone: 'hint',
        shakeTarget: 'none',
      },
    };
  }

  if (hasToxic) {
    return {
      outcome: 'error',
      nextState: {
        ...state,
        feedbackHint:
          'Hyvä arvaus! Mietitään vielä hetki... Syyttely tekee kaverille pahan mielen. Valitse vain rauhalliset sanat.',
        feedbackTone: 'hint',
        shakeTarget: 'stage',
      },
    };
  }

  if (!hasObs || !hasQuestion) {
    return {
      outcome: 'error',
      nextState: {
        ...state,
        feedbackHint:
          'Hyvä alku! Vielä toinenkin rauhallinen lause sopii mukaan.',
        feedbackTone: 'hint',
        shakeTarget: 'none',
      },
    };
  }

  return {
    outcome: 'success',
    nextState: {
      ...state,
      step2Confirmed: true,
      builtObs: true,
      builtQuestion: true,
      feedbackHint:
        'Hienosti huomattu! Rauhalliset sanat ja kysymys auttavat kaveria puhumaan.',
      feedbackTone: 'success',
      shakeTarget: 'none',
      reactionTarget: 'charA',
    },
  };
}

export function selectAnswerEmotion(state: GameState, emoId: EmotionId): GameState {
  if (state.step !== 3 || state.step3Confirmed) return state;
  return {
    ...state,
    chosenAnswerEmo: emoId,
    feedbackHint: null,
    feedbackTone: 'none',
    shakeTarget: 'none',
  };
}

export function evaluateAnswerNeed(
  state: GameState,
  needIdx: number
): { nextState: GameState; outcome: 'success' | 'error'; newlyUnlocked: boolean } {
  if (state.step !== 3 || state.step3Confirmed) {
    return { nextState: state, outcome: 'success', newlyUnlocked: false };
  }

  const sc = getScenario(state.scenarioIndex);
  if (needIdx === sc.correctNeed) {
    const alreadyUnlocked = state.unlockedStickers.includes(sc.id);
    const unlockedStickers = alreadyUnlocked
      ? state.unlockedStickers
      : [...state.unlockedStickers, sc.id];

    return {
      outcome: 'success',
      newlyUnlocked: !alreadyUnlocked,
      nextState: {
        ...state,
        chosenAnswerEmo: sc.trueEmotion,
        chosenNeed: needIdx,
        wrongNeedIdx: null,
        step3Confirmed: true,
        unlockedStickers,
        feedbackHint:
          'Hienosti huomattu! Kun kerromme syyn rauhallisesti, kaveri ymmärtää meitä.',
        feedbackTone: 'success',
        shakeTarget: 'none',
        reactionTarget: 'both',
      },
    };
  }

  return {
    outcome: 'error',
    newlyUnlocked: false,
    nextState: {
      ...state,
      wrongNeedIdx: needIdx,
      feedbackHint:
        'Hyvä arvaus! Mietitään vielä hetki... Miksi hahmolle tuli paha mieli tässä tarinassa?',
      feedbackTone: 'hint',
      shakeTarget: 'none',
      reactionTarget: 'none',
    },
  };
}

export function advanceStoryStep(state: GameState): GameState {
  const sc = getScenario(state.scenarioIndex);
  if (state.step === 1 && state.step1Confirmed) {
    return {
      ...state,
      step: 2,
      feedbackHint: null,
      feedbackTone: 'none',
      shakeTarget: 'none',
      reactionTarget: 'none',
    };
  }
  if (state.step === 2 && state.step2Confirmed) {
    return {
      ...state,
      step: 3,
      chosenAnswerEmo: sc.trueEmotion,
      feedbackHint: null,
      feedbackTone: 'none',
      shakeTarget: 'none',
      reactionTarget: 'none',
    };
  }
  if (state.step === 3 && state.step3Confirmed) {
    return {
      ...state,
      step: 4,
      feedbackHint: null,
      feedbackTone: 'none',
      shakeTarget: 'none',
      reactionTarget: 'none',
    };
  }
  return state;
}

export function setMirilkaStory(
  state: GameState,
  player: 1 | 2,
  story: string
): GameState {
  const trimmedSlice = story.slice(0, 220);
  if (player === 1) {
    return { ...state, p1Story: trimmedSlice };
  }
  return { ...state, p2Story: trimmedSlice };
}

export function toggleMirilkaSpoken(
  state: GameState,
  player: 1 | 2
): GameState {
  if (player === 1) {
    return { ...state, p1Spoken: !state.p1Spoken };
  }
  return { ...state, p2Spoken: !state.p2Spoken };
}

export function pickMirilkaEmotion(
  state: GameState,
  player: 1 | 2,
  emoId: EmotionId
): GameState {
  if (player === 1) {
    return { ...state, p1Emo: emoId };
  }
  return { ...state, p2Emo: emoId };
}

export function pickMirilkaNowEmotion(
  state: GameState,
  player: 1 | 2,
  emoId: EmotionId
): GameState {
  if (player === 1) {
    return { ...state, p1NowEmo: emoId };
  }
  return { ...state, p2NowEmo: emoId };
}

export function setMirilkaNeed(
  state: GameState,
  player: 1 | 2,
  need: string
): GameState {
  const safeNeed = need.slice(0, 120);
  if (player === 1) {
    return { ...state, p1Need: safeNeed };
  }
  return { ...state, p2Need: safeNeed };
}

export function toggleMirilkaAgreement(
  state: GameState,
  agreement: string
): GameState {
  const exists = state.mirilkaAgreements.includes(agreement);
  const next = exists
    ? state.mirilkaAgreements.filter((item) => item !== agreement)
    : [...state.mirilkaAgreements, agreement];
  return { ...state, mirilkaAgreements: next };
}

export function setMirilkaCustomAgreement(
  state: GameState,
  text: string
): GameState {
  return { ...state, mirilkaCustomAgreement: text.slice(0, 180) };
}

export function canAdvanceMirilka(state: GameState): boolean {
  if (state.mirilkaStep === 1) {
    const p1Done = state.p1Spoken || state.p1Story.trim().length > 0;
    const p2Done = state.p2Spoken || state.p2Story.trim().length > 0;
    return p1Done && p2Done;
  }
  if (state.mirilkaStep === 2) {
    return Boolean(state.p1Emo) && state.p1Need.trim().length > 0;
  }
  if (state.mirilkaStep === 3) {
    return Boolean(state.p2Emo) && state.p2Need.trim().length > 0;
  }
  if (state.mirilkaStep === 4) {
    return (
      state.mirilkaAgreements.length > 0 ||
      state.mirilkaCustomAgreement.trim().length > 0
    );
  }
  return false;
}

export function advanceMirilka(state: GameState): GameState {
  if (!canAdvanceMirilka(state)) return state;
  if (state.mirilkaStep === 1) return { ...state, mirilkaStep: 2 };
  if (state.mirilkaStep === 2) return { ...state, mirilkaStep: 3 };
  if (state.mirilkaStep === 3) return { ...state, mirilkaStep: 4 };
  if (state.mirilkaStep === 4) return { ...state, mirilkaStep: 5 };
  return state;
}

export function goBackMirilka(state: GameState): GameState {
  if (state.mirilkaStep === 2) return { ...state, mirilkaStep: 1 };
  if (state.mirilkaStep === 3) return { ...state, mirilkaStep: 2 };
  if (state.mirilkaStep === 4) return { ...state, mirilkaStep: 3 };
  if (state.mirilkaStep === 5) return { ...state, mirilkaStep: 4 };
  return state;
}

export function parseAutostartFlag(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1';
}

export function formatStorySituation(
  situation: string,
  charA: Character,
  charB: Character
): string {
  return situation
    .replace(/Hahmo A:n/g, `${charA.name}:n`)
    .replace(/Hahmo A:lle/g, `${charA.name}:lle`)
    .replace(/Hahmo A/g, charA.name)
    .replace(/Hahmo B:n/g, `${charB.name}:n`)
    .replace(/Hahmo B/g, charB.name);
}
