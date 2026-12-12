export type CharacterId = 'fox' | 'bear' | 'bunny' | 'cat';

export type EmotionId =
  | 'ilo'
  | 'rakkaus'
  | 'viha'
  | 'raivo'
  | 'arsytys'
  | 'harmitus'
  | 'pettymys'
  | 'suru'
  | 'pelko'
  | 'ahdistus'
  | 'hapea';

export type GameMode = 'story' | 'mirilka';
export type GameScreen =
  | 'home'
  | 'select_chars'
  | 'story_picker'
  | 'story'
  | 'mirilka'
  | 'custom_conflict'
  | 'album'
  | 'house';
export type StoryStep = 1 | 2 | 3 | 4;
export type MirilkaStep = 1 | 2 | 3 | 4 | 5;
export type QuizMode = 'single' | 'multiple';
export type PhraseChipId = 'obs' | 'question' | 'toxic';
export type LegalTab = 'about' | 'privacy' | 'tos' | 'copyright' | 'disclaimer';

export interface CustomConflictDraft {
  myName: string;
  otherName: string;
  whatHappened: string;
  myReaction: string;
  myEmotion: EmotionId;
  otherEmotion: EmotionId | 'unknown';
  myNeed: string;
  nextStep: string;
}

export interface SavedCustomConflict extends CustomConflictDraft {
  id: string;
  createdAt: string;
}

export interface Character {
  id: CharacterId;
  name: string;
  color: string;
  ears: CharacterId;
}

export interface Emotion {
  id: EmotionId;
  label: string;
  feelingLabel: string;
  emoji: string;
  houseTitle: string;
  accentColor: string;
  bodyText: string;
  needText: string;
  helpText: string;
}

export interface Scenario {
  id: string;
  title: string;
  sticker: string;
  situation: string;
  maskShout: string;
  trueEmotion: EmotionId;
  primaryEmotions: readonly EmotionId[];
  secondaryEmotions: readonly EmotionId[];
  emotionReason: string;
  primaryFeedback: string;
  gentleGuidance: string;
  observationChip: string;
  toxicChip: string;
  needOptions: readonly string[];
  correctNeed: number;
  discussionQuestions: readonly string[];
}

export interface GameState {
  screen: GameScreen;
  mode: GameMode;
  charAId: CharacterId;
  charBId: CharacterId;
  scenarioIndex: number;
  step: StoryStep;
  selectedEmotionA: EmotionId | null;
  step1Confirmed: boolean;
  selectedStep2Chips: PhraseChipId[];
  step2Confirmed: boolean;
  builtObs: boolean;
  builtQuestion: boolean;
  chosenAnswerEmo: EmotionId | null;
  chosenNeed: number | null;
  wrongNeedIdx: number | null;
  step3Confirmed: boolean;
  unlockedStickers: string[];
  feedbackHint: string | null;
  feedbackTone: 'none' | 'success' | 'secondary' | 'hint';
  shakeTarget: 'none' | 'charA' | 'stage';
  reactionTarget: 'none' | 'charA' | 'both';
  mirilkaStep: MirilkaStep;
  p1Story: string;
  p2Story: string;
  p1Spoken: boolean;
  p2Spoken: boolean;
  p1Emo: EmotionId | null;
  p2Emo: EmotionId | null;
  p1NowEmo: EmotionId | null;
  p2NowEmo: EmotionId | null;
  p1Need: string;
  p2Need: string;
  mirilkaAgreements: string[];
  mirilkaCustomAgreement: string;
  muted: boolean;
}
