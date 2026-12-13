import { EMOTIONS } from './data';
import { getEmotion } from './rules';
import type {
  CustomConflictDraft,
  Emotion,
  EmotionId,
  SavedCustomConflict,
} from './types';

export const CONFLICT_STARTERS: readonly string[] = [
  'Kaveri ei ottanut minua leikkiin.',
  'Minulle tärkeä tavara meni rikki.',
  'Toinen sanoi minulle ikävästi.',
  'Meille tuli riita vuorosta.',
] as const;

export const CONFLICT_NEEDS: readonly string[] = [
  'kuuntelua',
  'reilun vuoron',
  'omaa rauhaa',
  'anteeksipyynnön',
  'päästä mukaan leikkiin',
  'apua aikuiselta',
] as const;

export const MIRILKA_HARDEST_PARTS: readonly string[] = [
  'Minua ei kuunneltu',
  'Tilanne tuntui epäreilulta',
  'Jäin yksin tai ulkopuolelle',
  'Toinen sanoi tai teki ikävästi',
  'Minulle tärkeä asia meni rikki',
  'En saanut omaa vuoroa',
] as const;

export const CONFLICT_ACTIONS: readonly string[] = [
  'Kerron rauhallisesti, miltä minusta tuntuu.',
  'Kysyn kaverilta, miltä hänestä tuntuu.',
  'Pyydän anteeksi oman osani.',
  'Ehdotan, että vuorottelemme.',
  'Otan pienen tauon ja hengitän syvään.',
  'Pyydän aikuisen apua sopimiseen.',
] as const;

export const MIRILKA_AGREEMENTS: readonly string[] = [
  'Pyydämme anteeksi toisiltamme.',
  'Kuuntelemme toista keskeyttämättä.',
  'Vuorottelemme reilusti.',
  'Puhumme rauhallisesti ilman huutoa.',
  'Otamme toisen mukaan leikkiin.',
  'Pidämme pienen tauon, jos suututtaa.',
  'Pyydämme aikuisen apua, jos riita jatkuu.',
] as const;

export function formatFinnishList(items: readonly string[]): string {
  const cleaned = items.map((item) => item.trim()).filter(Boolean);
  if (cleaned.length === 0) return '';
  if (cleaned.length === 1) return cleaned[0];
  if (cleaned.length === 2) return `${cleaned[0]} ja ${cleaned[1]}`;
  return `${cleaned.slice(0, -1).join(', ')} ja ${cleaned[cleaned.length - 1]}`;
}

export function buildMirilkaAgreementSpeechText(params: {
  charAName: string;
  charBName: string;
  p1Story: string;
  p2Story: string;
  p1EmoLabels: string[];
  p2EmoLabels: string[];
  p1NowEmoLabels?: string[];
  p2NowEmoLabels?: string[];
  p1Hardest?: string[];
  p2Hardest?: string[];
  p1Needs: string[];
  p2Needs: string[];
  agreements: string[];
  customAgreement: string;
}): string {
  const parts: string[] = ['Sovintosopimus.'];
  if (params.p1Story.trim()) {
    parts.push(`${params.charAName} kertoi: ${params.p1Story.trim()}.`);
  }
  if (params.p2Story.trim()) {
    parts.push(`${params.charBName} kertoi: ${params.p2Story.trim()}.`);
  }

  const p1EmoText = formatFinnishList(params.p1EmoLabels);
  const p2EmoText = formatFinnishList(params.p2EmoLabels);
  const p1HardestText = formatFinnishList(params.p1Hardest ?? []);
  const p2HardestText = formatFinnishList(params.p2Hardest ?? []);
  const p1NeedText = formatFinnishList(params.p1Needs);
  const p2NeedText = formatFinnishList(params.p2Needs);

  parts.push(
    `${params.charAName} tunsi silloin: ${p1EmoText}.${
      p1HardestText ? ` Vaikeinta oli: ${p1HardestText}.` : ''
    } Hän tarvitsi: ${p1NeedText}.`
  );
  parts.push(
    `${params.charBName} tunsi silloin: ${p2EmoText}.${
      p2HardestText ? ` Vaikeinta oli: ${p2HardestText}.` : ''
    } Hän tarvitsi: ${p2NeedText}.`
  );

  const allAgreements = [
    ...params.agreements,
    ...(params.customAgreement.trim() ? [params.customAgreement.trim()] : []),
  ];
  if (allAgreements.length > 0) {
    parts.push(`Sovimme yhdessä: ${allAgreements.join(' ')}`);
  }
  const p1NowText = formatFinnishList(params.p1NowEmoLabels ?? []);
  if (p1NowText) {
    parts.push(`Nyt ${params.charAName} tuntee: ${p1NowText}.`);
  }
  const p2NowText = formatFinnishList(params.p2NowEmoLabels ?? []);
  if (p2NowText) {
    parts.push(`Nyt ${params.charBName} tuntee: ${p2NowText}.`);
  }
  parts.push('Sovimme riidan!');
  return parts.join(' ');
}

const EMOTION_FEELING_CLAUSE: Record<EmotionId, string> = {
  ilo: 'Minusta tuntuu iloiselta',
  rakkaus: 'Minusta tuntuu lämpimältä',
  viha: 'Minusta tuntuu vihaiselta',
  raivo: 'Minusta tuntuu tosi vihaiselta',
  arsytys: 'Minua ärsyttää',
  harmitus: 'Minua harmittaa',
  pettymys: 'Minusta tuntuu pettyneeltä',
  suru: 'Minusta tuntuu surulliselta',
  pelko: 'Minua pelottaa',
  ahdistus: 'Minua ahdistaa',
  hapea: 'Minua hävettää',
};

const EMOTION_FEELING_ADJECTIVE: Record<EmotionId, string> = {
  ilo: 'iloiselta',
  rakkaus: 'lämpimältä',
  viha: 'vihaiselta',
  raivo: 'tosi vihaiselta',
  arsytys: 'ärsyyntyneeltä',
  harmitus: 'harmistuneelta',
  pettymys: 'pettyneeltä',
  suru: 'surulliselta',
  pelko: 'pelokkaalta',
  ahdistus: 'ahdistuneelta',
  hapea: 'nololta',
};

export interface ConflictAnalysisResult {
  myName: string;
  otherName: string;
  whatHappened: string;
  myReaction: string;
  myEmotion: Emotion;
  myEmotions: Emotion[];
  myEmotionLabels: string;
  otherEmotion: Emotion | null;
  otherEmotions: Emotion[];
  otherEmotionLabels: string | null;
  myNeed: string;
  myNeeds: string[];
  myNeedsText: string;
  nextStep: string;
  iMessage: string;
  otherPerspectiveText: string;
  calmTip: string;
  fullSpeechText: string;
}

function cleanSentence(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

function stripTrailingPunctuation(raw: string): string {
  return cleanSentence(raw).replace(/[.!?]+$/, '');
}

function lowercaseFirst(raw: string): string {
  if (!raw) return raw;
  return raw.charAt(0).toLowerCase() + raw.slice(1);
}

function uniqueEmotionIds(ids: readonly EmotionId[]): EmotionId[] {
  const seen = new Set<EmotionId>();
  const out: EmotionId[] = [];
  for (const id of ids) {
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

function uniqueStrings(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const cleaned = cleanSentence(item);
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(cleaned);
    }
  }
  return out;
}

export function analyzeCustomConflict(
  draft: CustomConflictDraft
): ConflictAnalysisResult {
  const rawMyName = cleanSentence(draft.myName);
  const rawOtherName = cleanSentence(draft.otherName);
  const myName = rawMyName || 'Minä';
  const otherName = rawOtherName || 'Kaveri';
  const whatHappened = cleanSentence(draft.whatHappened);
  const myReaction = cleanSentence(draft.myReaction);

  const myEmotionIds = uniqueEmotionIds(
    draft.myEmotions && draft.myEmotions.length > 0
      ? draft.myEmotions
      : [draft.myEmotion]
  );
  const myEmotions = myEmotionIds.map((id) => getEmotion(id));
  const myEmotion = myEmotions[0];
  const myEmotionLabels = formatFinnishList(myEmotions.map((e) => e.label));

  const otherEmotionIds = uniqueEmotionIds(
    draft.otherEmotions && draft.otherEmotions.length > 0
      ? draft.otherEmotions
      : draft.otherEmotion !== 'unknown'
        ? [draft.otherEmotion]
        : []
  );
  const otherEmotions = otherEmotionIds.map((id) => getEmotion(id));
  const otherEmotion = otherEmotions[0] ?? null;
  const otherEmotionLabels =
    otherEmotions.length > 0
      ? formatFinnishList(otherEmotions.map((e) => e.label))
      : null;

  const combinedNeeds = uniqueStrings([
    ...(draft.myNeeds ?? []),
    ...(draft.customNeed ? [draft.customNeed] : []),
    ...(!draft.myNeeds?.length && !draft.customNeed?.trim() && draft.myNeed
      ? [draft.myNeed]
      : []),
  ]);
  const myNeeds = combinedNeeds.length > 0 ? combinedNeeds : [CONFLICT_NEEDS[0]];
  const myNeedsText = formatFinnishList(myNeeds);
  const myNeed = myNeedsText;
  const nextStep = cleanSentence(draft.nextStep) || CONFLICT_ACTIONS[0];

  const feelingClause =
    myEmotions.length === 1
      ? EMOTION_FEELING_CLAUSE[myEmotion.id]
      : `Minusta tuntuu ${formatFinnishList(
          myEmotions.map((e) => EMOTION_FEELING_ADJECTIVE[e.id])
        )}`;

  const strippedEvent = stripTrailingPunctuation(whatHappened);
  const startsWithNamedPerson =
    (rawOtherName && strippedEvent.startsWith(rawOtherName)) ||
    (rawMyName && strippedEvent.startsWith(rawMyName));
  const eventClause = startsWithNamedPerson
    ? strippedEvent
    : lowercaseFirst(strippedEvent);
  const needClauses = myNeeds.map((n) =>
    lowercaseFirst(stripTrailingPunctuation(n))
  );
  const needClause = formatFinnishList(needClauses);

  const iMessage = eventClause
    ? `«${feelingClause}, kun ${eventClause}. Tarvitsen ${needClause}. Miltä sinusta tuntuu?»`
    : `«${feelingClause}. Tarvitsen ${needClause}. Miltä sinusta tuntuu?»`;

  const otherPerspectiveText = otherEmotionLabels
    ? `${otherName} voi tuntea: ${otherEmotionLabels}. ${otherEmotions[0].needText}`
    : `Et tiedä vielä, miltä ${otherName} tuntee. Voit kysyä rauhallisesti: «Miltä sinusta tuntuu?»`;

  const calmTip = myEmotion.helpText;

  const fullSpeechText = [
    'Oman riidan purku.',
    `Mitä tapahtui: ${whatHappened}.`,
    `${myName} tuntee: ${myEmotionLabels}. ${myEmotion.bodyText}`,
    `Mitä voit sanoa: ${iMessage}`,
    otherPerspectiveText,
    `Rauhoittumisvinkki: ${calmTip}`,
    `Seuraava askel: ${nextStep}`,
  ].join(' ');

  return {
    myName,
    otherName,
    whatHappened,
    myReaction,
    myEmotion,
    myEmotions,
    myEmotionLabels,
    otherEmotion,
    otherEmotions,
    otherEmotionLabels,
    myNeed,
    myNeeds,
    myNeedsText,
    nextStep,
    iMessage,
    otherPerspectiveText,
    calmTip,
    fullSpeechText,
  };
}

export function sanitizeSavedConflicts(raw: unknown): SavedCustomConflict[] {
  if (!Array.isArray(raw)) return [];
  const validEmoIds = new Set<string>(EMOTIONS.map((e) => e.id));
  const cleaned: SavedCustomConflict[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<SavedCustomConflict>;
    if (
      typeof obj.id !== 'string' ||
      typeof obj.whatHappened !== 'string' ||
      !obj.whatHappened.trim()
    ) {
      continue;
    }

    const rawMyEmotions = Array.isArray(obj.myEmotions)
      ? obj.myEmotions.filter(
          (e): e is EmotionId => typeof e === 'string' && validEmoIds.has(e)
        )
      : [];
    const fallbackMyEmotion =
      typeof obj.myEmotion === 'string' && validEmoIds.has(obj.myEmotion)
        ? (obj.myEmotion as EmotionId)
        : null;
    const myEmotions = uniqueEmotionIds(
      rawMyEmotions.length > 0
        ? rawMyEmotions
        : fallbackMyEmotion
          ? [fallbackMyEmotion]
          : []
    );
    if (myEmotions.length === 0) {
      continue;
    }

    const rawOtherEmotions = Array.isArray(obj.otherEmotions)
      ? obj.otherEmotions.filter(
          (e): e is EmotionId => typeof e === 'string' && validEmoIds.has(e)
        )
      : [];
    const fallbackOther: EmotionId | 'unknown' =
      typeof obj.otherEmotion === 'string' && validEmoIds.has(obj.otherEmotion)
        ? (obj.otherEmotion as EmotionId)
        : 'unknown';
    const otherEmotions = uniqueEmotionIds(
      rawOtherEmotions.length > 0
        ? rawOtherEmotions
        : fallbackOther !== 'unknown'
          ? [fallbackOther]
          : []
    );

    const rawNeeds = Array.isArray(obj.myNeeds)
      ? uniqueStrings(
          obj.myNeeds
            .filter((n): n is string => typeof n === 'string')
            .map((n) => n.slice(0, 120))
        )
      : [];
    const customNeed =
      typeof obj.customNeed === 'string' ? obj.customNeed.slice(0, 120) : '';
    const legacyNeed =
      typeof obj.myNeed === 'string' && obj.myNeed.trim()
        ? obj.myNeed.slice(0, 120)
        : '';

    const normalizedNeeds =
      rawNeeds.length > 0
        ? rawNeeds
        : customNeed.trim()
          ? []
          : legacyNeed && CONFLICT_NEEDS.includes(legacyNeed)
            ? [legacyNeed]
            : legacyNeed
              ? []
              : [CONFLICT_NEEDS[0]];

    const normalizedCustomNeed =
      customNeed.trim() ||
      (!rawNeeds.length && legacyNeed && !CONFLICT_NEEDS.includes(legacyNeed)
        ? legacyNeed
        : '');

    const displayNeed =
      formatFinnishList([
        ...normalizedNeeds,
        ...(normalizedCustomNeed ? [normalizedCustomNeed] : []),
      ]) || CONFLICT_NEEDS[0];

    cleaned.push({
      id: obj.id,
      createdAt:
        typeof obj.createdAt === 'string' && obj.createdAt.trim()
          ? obj.createdAt
          : '',
      myName: typeof obj.myName === 'string' ? obj.myName.slice(0, 30) : 'Minä',
      otherName:
        typeof obj.otherName === 'string' ? obj.otherName.slice(0, 30) : 'Kaveri',
      whatHappened: obj.whatHappened.slice(0, 260),
      myReaction:
        typeof obj.myReaction === 'string' ? obj.myReaction.slice(0, 160) : '',
      myEmotion: myEmotions[0],
      myEmotions,
      otherEmotion: otherEmotions[0] ?? 'unknown',
      otherEmotions,
      myNeed: displayNeed,
      myNeeds: normalizedNeeds,
      customNeed: normalizedCustomNeed,
      nextStep:
        typeof obj.nextStep === 'string' && obj.nextStep.trim()
          ? obj.nextStep.slice(0, 160)
          : CONFLICT_ACTIONS[0],
    });

    if (cleaned.length >= 20) break;
  }

  return cleaned;
}
