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
  myEmotions?: EmotionId[];
  otherEmotion: EmotionId | 'unknown';
  otherEmotions?: EmotionId[];
  myNeed: string;
  myNeeds?: string[];
  customNeed?: string;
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
  p1Emos: EmotionId[];
  p2Emos: EmotionId[];
  p1NowEmos: EmotionId[];
  p2NowEmos: EmotionId[];
  p1Hardest: string[];
  p2Hardest: string[];
  p1CustomHardest: string;
  p2CustomHardest: string;
  p1Needs: string[];
  p2Needs: string[];
  p1CustomNeed: string;
  p2CustomNeed: string;
  mirilkaAgreements: string[];
  mirilkaCustomAgreement: string;
  muted: boolean;
}
