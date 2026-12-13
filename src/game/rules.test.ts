import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceMirilka,
  advanceStoryStep,
  createInitialState,
  evaluateAnswerNeed,
  evaluateDetectorEmotion,
  evaluatePhraseChips,
  formatStorySituation,
  getBodyDataState,
  getMirilkaAllHardest,
  getMirilkaAllNeeds,
  getStorySceneEmotions,
  goBackMirilka,
  openCustomConflictScreen,
  openHouseScreen,
  openStoryPickerScreen,
  parseAutostartFlag,
  pickDetectorEmotion,
  sanitizeStickerIds,
  selectCharacterSlot,
  setMirilkaCustomAgreement,
  setMirilkaCustomHardest,
  setMirilkaCustomNeed,
  setMirilkaStory,
  startScenarioAt,
  startSetupMode,
  toggleMirilkaAgreement,
  toggleMirilkaEmotion,
  toggleMirilkaHardest,
  toggleMirilkaNeed,
  toggleMirilkaNowEmotion,
  toggleMirilkaSpoken,
  togglePhraseChipSelection,
} from './rules';
import { CHARACTERS, EMOTIONS, SCENARIOS } from './data';
import {
  analyzeCustomConflict,
  buildMirilkaAgreementSpeechText,
  sanitizeSavedConflicts,
} from './conflictAnalysis';
import {
  buildEmotionCardSpeechText,
  buildEmotionPreviewSpeechText,
} from '../utils/speech';

test('createInitialState respects autostart flag and sanitizes sticker ids', () => {
  const normal = createInitialState(['tower', 'invalid-id', 'tower']);
  assert.equal(normal.screen, 'home');
  assert.deepEqual(normal.unlockedStickers, ['tower']);

  const auto = createInitialState([], { autostart: true });
  assert.equal(auto.screen, 'story');
  assert.equal(getBodyDataState(auto), 'playing');
  assert.equal(parseAutostartFlag('?autostart=1'), true);
  assert.equal(parseAutostartFlag('?autostart=0'), false);
});

test('EMOTIONS contains all 11 required Finnish emotions with selkokieli fields', () => {
  assert.equal(EMOTIONS.length, 11);
  const ids = EMOTIONS.map((e) => e.id);
  for (const required of [
    'ilo',
    'rakkaus',
    'viha',
    'raivo',
    'arsytys',
    'harmitus',
    'pettymys',
    'suru',
    'pelko',
    'ahdistus',
    'hapea',
  ]) {
    assert.ok(ids.includes(required as (typeof EMOTIONS)[number]['id']));
  }
  for (const emo of EMOTIONS) {
    assert.ok(emo.bodyText.length > 0);
    assert.ok(emo.needText.length > 0);
    assert.ok(emo.helpText.length > 0);
  }
});

test('openHouseScreen switches cleanly to Tunteiden talo', () => {
  const houseState = openHouseScreen(createInitialState());
  assert.equal(houseState.screen, 'house');
  assert.equal(getBodyDataState(houseState), 'house');
});

test('selectCharacterSlot prevents duplicate characters by swapping slots', () => {
  let state = createInitialState();
  assert.equal(state.charAId, 'fox');
  assert.equal(state.charBId, 'bear');

  state = selectCharacterSlot(state, 'A', 'bear');
  assert.equal(state.charAId, 'bear');
  assert.equal(state.charBId, 'fox');

  state = selectCharacterSlot(state, 'B', 'bear');
  assert.equal(state.charBId, 'bear');
  assert.equal(state.charAId, 'fox');
});

test('Story Step 1 supports non-binary primary & secondary emotions and keeps sceneEmotion static until confirmed', () => {
  let state = startScenarioAt(createInitialState(), 0); // tower -> primary: harmitus, pettymys; secondary: viha, suru, arsytys
  assert.equal(state.selectedEmotionA, null);
  assert.equal(getStorySceneEmotions(state).sceneEmotionA, 'harmitus');

  // Selecting an unrelated emotion NEVER changes scene expression and gives warm selkokieli guidance (never "Väärin!" or "kuori")
  state = pickDetectorEmotion(state, 'hapea');
  assert.equal(state.selectedEmotionA, 'hapea');
  assert.equal(getStorySceneEmotions(state).sceneEmotionA, 'harmitus');

  const nudge = evaluateDetectorEmotion(state);
  assert.equal(nudge.outcome, 'hint');
  assert.equal(nudge.nextState.step, 1);
  assert.equal(nudge.nextState.step1Confirmed, false);
  assert.equal(nudge.nextState.feedbackTone, 'hint');
  assert.equal(nudge.nextState.reactionTarget, 'none');
  assert.ok(nudge.nextState.feedbackHint);
  assert.ok(!nudge.nextState.feedbackHint.includes('Väärin'));
  assert.ok(!nudge.nextState.feedbackHint.includes('kuori'));
  assert.equal(getStorySceneEmotions(nudge.nextState).sceneEmotionA, 'harmitus');

  // Selecting a logical secondary emotion (viha) validates the child's insight and names the main emotion
  const secondaryPicked = pickDetectorEmotion(nudge.nextState, 'viha');
  assert.equal(getStorySceneEmotions(secondaryPicked).sceneEmotionA, 'harmitus');
  const secondaryRes = evaluateDetectorEmotion(secondaryPicked);
  assert.equal(secondaryRes.outcome, 'secondary');
  assert.equal(secondaryRes.nextState.step1Confirmed, true);
  assert.equal(secondaryRes.nextState.feedbackTone, 'secondary');
  assert.equal(secondaryRes.nextState.reactionTarget, 'charA');
  assert.ok(
    secondaryRes.nextState.feedbackHint?.startsWith(
      'Hyvä huomio! Hahmosta voi tuntua myös siltä.'
    )
  );
  assert.equal(getStorySceneEmotions(secondaryRes.nextState).sceneEmotionA, 'rakkaus');

  // Selecting a primary emotion (pettymys or harmitus) succeeds and reacts ONLY AFTER confirmation
  let primaryState = startScenarioAt(createInitialState(), 0);
  primaryState = pickDetectorEmotion(primaryState, 'pettymys');
  assert.equal(getStorySceneEmotions(primaryState).sceneEmotionA, 'harmitus');

  const right = evaluateDetectorEmotion(primaryState);
  assert.equal(right.outcome, 'success');
  assert.equal(right.nextState.step, 1);
  assert.equal(right.nextState.step1Confirmed, true);
  assert.equal(right.nextState.feedbackTone, 'success');
  assert.equal(right.nextState.reactionTarget, 'charA');
  assert.ok(right.nextState.feedbackHint);
  assert.equal(getStorySceneEmotions(right.nextState).sceneEmotionA, 'rakkaus');

  // Pressing Jatka advances cleanly to Step 2
  const step2 = advanceStoryStep(right.nextState);
  assert.equal(step2.step, 2);
  assert.equal(step2.feedbackHint, null);

  // Verify scenarios: trip (pettymys), board (ahdistus), pen (arsytys)
  let trip = startScenarioAt(createInitialState(), 5);
  trip = pickDetectorEmotion(trip, 'pettymys');
  assert.equal(evaluateDetectorEmotion(trip).outcome, 'success');

  let board = startScenarioAt(createInitialState(), 6);
  board = pickDetectorEmotion(board, 'ahdistus');
  assert.equal(evaluateDetectorEmotion(board).outcome, 'success');

  let pen = startScenarioAt(createInitialState(), 7);
  pen = pickDetectorEmotion(pen, 'arsytys');
  assert.equal(evaluateDetectorEmotion(pen).outcome, 'success');
});

test('Story Step 2 multiple mode toggles options, validates on check, and advances via Jatka', () => {
  let state = startScenarioAt(createInitialState(), 0);
  state = { ...state, step: 2 };

  // Empty check gives hint
  assert.equal(evaluatePhraseChips(state).outcome, 'error');

  // Selecting toxic + obs fails with gentle hint
  state = togglePhraseChipSelection(state, 'obs');
  state = togglePhraseChipSelection(state, 'toxic');
  const toxicRes = evaluatePhraseChips(state);
  assert.equal(toxicRes.outcome, 'error');
  assert.equal(toxicRes.nextState.step2Confirmed, false);
  assert.equal(toxicRes.nextState.shakeTarget, 'stage');

  // Deselecting toxic leaves only obs -> incomplete hint
  state = togglePhraseChipSelection(toxicRes.nextState, 'toxic');
  assert.deepEqual(state.selectedStep2Chips, ['obs']);
  const partialRes = evaluatePhraseChips(state);
  assert.equal(partialRes.outcome, 'error');
  assert.equal(partialRes.nextState.step2Confirmed, false);

  // Adding question and checking confirms Step 2 without skipping straight away
  state = togglePhraseChipSelection(partialRes.nextState, 'question');
  const done = evaluatePhraseChips(state);
  assert.equal(done.outcome, 'success');
  assert.equal(done.nextState.step, 2);
  assert.equal(done.nextState.step2Confirmed, true);
  assert.equal(done.nextState.reactionTarget, 'charA');

  const step3 = advanceStoryStep(done.nextState);
  assert.equal(step3.step, 3);
});

test('Story Step 3 single mode immediately confirms on right answer, unlocks sticker once, and advances via Jatka', () => {
  let state = startScenarioAt(createInitialState(), 1); // game -> correctNeed: 1
  state = { ...state, step: 3 };

  // Wrong answer shows gentle hint and lets player try again
  const wrong = evaluateAnswerNeed(state, 0);
  assert.equal(wrong.outcome, 'error');
  assert.equal(wrong.newlyUnlocked, false);
  assert.equal(wrong.nextState.step3Confirmed, false);
  assert.equal(wrong.nextState.wrongNeedIdx, 0);
  assert.equal(wrong.nextState.step, 3);

  // First click on right answer immediately confirms and activates Jatka without clicking others
  const right = evaluateAnswerNeed(wrong.nextState, 1);
  assert.equal(right.outcome, 'success');
  assert.equal(right.newlyUnlocked, true);
  assert.equal(right.nextState.step, 3);
  assert.equal(right.nextState.step3Confirmed, true);
  assert.equal(right.nextState.chosenNeed, 1);
  assert.equal(right.nextState.feedbackTone, 'success');
  assert.equal(right.nextState.reactionTarget, 'both');
  assert.deepEqual(right.nextState.unlockedStickers, ['game']);
  assert.equal(getStorySceneEmotions(right.nextState).sceneEmotionA, 'ilo');
  assert.equal(getStorySceneEmotions(right.nextState).sceneEmotionB, 'ilo');

  const victory = advanceStoryStep(right.nextState);
  assert.equal(victory.step, 4);
  assert.equal(getBodyDataState(victory), 'victory');

  // Replaying scenario does not duplicate unlocked sticker
  const repeat = evaluateAnswerNeed(
    { ...victory, step: 3, step3Confirmed: false, chosenNeed: null },
    1
  );
  assert.equal(repeat.newlyUnlocked, false);
  assert.deepEqual(repeat.nextState.unlockedStickers, ['game']);
});

test('All 8 scenarios have valid primary/secondary emotions, selkokieli guidance, and valid correctNeed', () => {
  assert.equal(SCENARIOS.length, 8);
  const ids = new Set<string>();
  const emoIds = new Set(EMOTIONS.map((e) => e.id));
  for (const sc of SCENARIOS) {
    assert.ok(!ids.has(sc.id));
    ids.add(sc.id);
    assert.ok(emoIds.has(sc.trueEmotion));
    assert.ok(sc.primaryEmotions.includes(sc.trueEmotion));
    assert.ok(sc.primaryEmotions.length >= 1 && sc.primaryEmotions.length <= 2);
    assert.ok(sc.secondaryEmotions.length >= 2);
    for (const emo of [...sc.primaryEmotions, ...sc.secondaryEmotions]) {
      assert.ok(emoIds.has(emo));
    }
    assert.ok(sc.emotionReason.length > 0);
    assert.ok(sc.primaryFeedback.length > 0);
    assert.ok(sc.gentleGuidance.length > 0);
    assert.ok(!sc.gentleGuidance.includes('kuori'));
    assert.ok(!sc.gentleGuidance.includes('Väärin'));
    assert.ok(sc.correctNeed >= 0 && sc.correctNeed < sc.needOptions.length);
    assert.ok(
      sc.discussionQuestions.length >= 1 && sc.discussionQuestions.length <= 2
    );
    for (const q of sc.discussionQuestions) {
      assert.ok(q.trim().length > 0);
    }
  }
  assert.equal(sanitizeStickerIds(SCENARIOS.map((s) => s.id)).length, 8);
});

test('Mirilka 2-player mediation covers all 5 steps with multi-select emotions, needs, and back navigation', () => {
  let state = startSetupMode(createInitialState(), 'mirilka');
  state = { ...state, screen: 'mirilka', mirilkaStep: 1 };

  // Step 1 requires both players to share what happened (text or spoken aloud)
  assert.equal(advanceMirilka(state).mirilkaStep, 1);
  state = setMirilkaStory(state, 1, 'Meille tuli riita vuorosta.');
  assert.equal(advanceMirilka(state).mirilkaStep, 1);
  state = toggleMirilkaSpoken(state, 2);
  state = advanceMirilka(state);
  assert.equal(state.mirilkaStep, 2);

  // Step 2 supports multiple emotions, separate hardest-part selection, AND multiple needs (preset + custom)
  state = toggleMirilkaEmotion(state, 1, 'harmitus');
  state = toggleMirilkaEmotion(state, 1, 'viha');
  assert.deepEqual(state.p1Emos, ['harmitus', 'viha']);
  assert.equal(advanceMirilka(state).mirilkaStep, 2);

  state = toggleMirilkaHardest(state, 1, 'Minua ei kuunneltu');
  state = setMirilkaCustomHardest(state, 1, 'Peli keskeytyi');
  assert.deepEqual(getMirilkaAllHardest(state, 1), [
    'Minua ei kuunneltu',
    'Peli keskeytyi',
  ]);

  state = toggleMirilkaNeed(state, 1, 'kuuntelua');
  state = toggleMirilkaNeed(state, 1, 'reilun vuoron');
  state = setMirilkaCustomNeed(state, 1, 'ystävällisiä sanoja');
  assert.deepEqual(getMirilkaAllNeeds(state, 1), [
    'kuuntelua',
    'reilun vuoron',
    'ystävällisiä sanoja',
  ]);
  // Toggling an already-selected emotion removes it cleanly
  state = toggleMirilkaEmotion(state, 1, 'viha');
  assert.deepEqual(state.p1Emos, ['harmitus']);
  state = toggleMirilkaEmotion(state, 1, 'suru');
  assert.deepEqual(state.p1Emos, ['harmitus', 'suru']);

  state = advanceMirilka(state);
  assert.equal(state.mirilkaStep, 3);

  // Step 3 requires Player 2 emotion(s) AND need(s)
  state = toggleMirilkaEmotion(state, 2, 'pelko');
  state = toggleMirilkaEmotion(state, 2, 'pettymys');
  assert.equal(advanceMirilka(state).mirilkaStep, 3);
  state = toggleMirilkaNeed(state, 2, 'reilun vuoron');
  state = advanceMirilka(state);
  assert.equal(state.mirilkaStep, 4);

  // Back navigation works cleanly
  assert.equal(goBackMirilka(state).mirilkaStep, 3);

  // Step 4 requires at least one agreement (checkbox or custom)
  assert.equal(advanceMirilka(state).mirilkaStep, 4);
  state = toggleMirilkaAgreement(state, 'Vuorottelemme reilusti.');
  state = setMirilkaCustomAgreement(state, 'Leikitään yhdessä välitunnilla.');
  state = advanceMirilka(state);
  assert.equal(state.mirilkaStep, 5);

  state = toggleMirilkaNowEmotion(state, 1, 'ilo');
  state = toggleMirilkaNowEmotion(state, 1, 'rakkaus');
  state = toggleMirilkaNowEmotion(state, 2, 'rakkaus');
  assert.deepEqual(state.p1NowEmos, ['ilo', 'rakkaus']);
  assert.deepEqual(state.p2NowEmos, ['rakkaus']);

  const spoken = buildMirilkaAgreementSpeechText({
    charAName: 'Kettu Vilkku',
    charBName: 'Karhu Otso',
    p1Story: state.p1Story,
    p2Story: state.p2Story,
    p1EmoLabels: ['Harmitus', 'Suru'],
    p2EmoLabels: ['Pelko', 'Pettymys'],
    p1NowEmoLabels: ['Ilo', 'Rakkaus'],
    p2NowEmoLabels: ['Rakkaus'],
    p1Hardest: getMirilkaAllHardest(state, 1),
    p2Hardest: getMirilkaAllHardest(state, 2),
    p1Needs: getMirilkaAllNeeds(state, 1),
    p2Needs: getMirilkaAllNeeds(state, 2),
    agreements: state.mirilkaAgreements,
    customAgreement: state.mirilkaCustomAgreement,
  });
  assert.ok(spoken.includes('Sovintosopimus'));
  assert.ok(spoken.includes('Harmitus ja Suru'));
  assert.ok(spoken.includes('Vaikeinta oli: Minua ei kuunneltu ja Peli keskeytyi.'));
  assert.ok(spoken.includes('kuuntelua, reilun vuoron ja ystävällisiä sanoja'));
  assert.ok(spoken.includes('Vuorottelemme reilusti.'));
  assert.ok(spoken.includes('Leikitään yhdessä välitunnilla.'));
  assert.ok(spoken.includes('Nyt Kettu Vilkku tuntee: Ilo ja Rakkaus.'));
  assert.ok(spoken.includes('Nyt Karhu Otso tuntee: Rakkaus.'));
});

test('formatStorySituation replaces generic Hahmo A / Hahmo B with selected names', () => {
  const text = formatStorySituation(
    SCENARIOS[0].situation,
    CHARACTERS[0],
    CHARACTERS[1]
  );
  assert.ok(text.includes('Kettu Vilkku'));
  assert.ok(text.includes('Karhu Otso'));
  assert.ok(!text.includes('Hahmo A'));
  assert.ok(!text.includes('Hahmo B'));
});

test('Emotion card speech text builders cover all 11 emotions cleanly', () => {
  for (const emo of EMOTIONS) {
    const full = buildEmotionCardSpeechText(emo);
    assert.ok(full.includes(emo.label));
    assert.ok(full.includes(emo.houseTitle));
    assert.ok(full.includes(emo.bodyText));
    assert.ok(full.includes(emo.needText));
    assert.ok(full.includes(emo.helpText));

    const preview = buildEmotionPreviewSpeechText(emo);
    assert.ok(preview.includes(emo.label));
    assert.ok(preview.includes(emo.bodyText));
  }
});

test('Story picker and custom conflict screen transitions update state cleanly', () => {
  const initial = createInitialState();
  const picker = openStoryPickerScreen(initial);
  assert.equal(picker.screen, 'story_picker');
  assert.equal(getBodyDataState(picker), 'story_picker');

  const chosen = startScenarioAt(picker, 5);
  assert.equal(chosen.screen, 'story');
  assert.equal(chosen.scenarioIndex, 5);

  const custom = openCustomConflictScreen(initial);
  assert.equal(custom.screen, 'custom_conflict');
  assert.equal(getBodyDataState(custom), 'custom_conflict');
});

test('analyzeCustomConflict builds selkokieli breakdown, I-message, and sanitizes saved entries', () => {
  const result = analyzeCustomConflict({
    myName: 'Leo',
    otherName: 'Milo',
    whatHappened: 'Milo otti palloni ilman lupaa.',
    myReaction: 'Huusin hänelle.',
    myEmotion: 'viha',
    otherEmotion: 'pelko',
    myNeed: 'reilun vuoron',
    nextStep: 'Ehdotan, että vuorottelemme.',
  });

  assert.equal(result.myName, 'Leo');
  assert.equal(result.otherName, 'Milo');
  assert.equal(result.myEmotion.id, 'viha');
  assert.equal(result.otherEmotion?.id, 'pelko');
  assert.ok(result.iMessage.includes('Minusta tuntuu vihaiselta'));
  assert.ok(result.iMessage.includes('Milo otti palloni ilman lupaa'));
  assert.ok(result.iMessage.includes('reilun vuoron'));
  assert.ok(result.otherPerspectiveText.includes('Milo'));
  assert.ok(result.fullSpeechText.includes('Oman riidan purku'));

  const unknownOther = analyzeCustomConflict({
    myName: '',
    otherName: '',
    whatHappened: 'Kaveri ei vastannut.',
    myReaction: '',
    myEmotion: 'suru',
    otherEmotion: 'unknown',
    myNeed: 'kuuntelua',
    nextStep: 'Kysyn kaverilta, miltä hänestä tuntuu.',
  });
  assert.equal(unknownOther.myName, 'Minä');
  assert.equal(unknownOther.otherName, 'Kaveri');
  assert.equal(unknownOther.otherEmotion, null);
  assert.ok(unknownOther.otherPerspectiveText.includes('Miltä sinusta tuntuu?'));

  const multi = analyzeCustomConflict({
    myName: 'Leo',
    otherName: 'Milo',
    whatHappened: 'Milo otti palloni ilman lupaa.',
    myReaction: 'Huusin hänelle.',
    myEmotion: 'viha',
    myEmotions: ['viha', 'suru'],
    otherEmotion: 'pelko',
    otherEmotions: ['pelko', 'hapea'],
    myNeed: 'kuuntelua',
    myNeeds: ['kuuntelua', 'reilun vuoron'],
    customNeed: 'yhteiset säännöt',
    nextStep: 'Ehdotan, että vuorottelemme.',
  });
  assert.equal(multi.myEmotions.length, 2);
  assert.equal(multi.myEmotionLabels, 'Viha ja Suru');
  assert.equal(multi.otherEmotionLabels, 'Pelko ja Häpeä');
  assert.ok(multi.iMessage.includes('Minusta tuntuu vihaiselta ja surulliselta'));
  assert.ok(
    multi.iMessage.includes('kuuntelua, reilun vuoron ja yhteiset säännöt')
  );

  const sanitized = sanitizeSavedConflicts([
    {
      id: 'c1',
      createdAt: '24.11.2026',
      myName: 'Leo',
      otherName: 'Milo',
      whatHappened: 'Riita pallosta',
      myReaction: '',
      myEmotion: 'harmitus',
      otherEmotion: 'invalid-emo',
      myNeed: 'kuuntelua',
      nextStep: 'Hengitän syvään.',
    },
    { id: 'bad', whatHappened: '', myEmotion: 'nope' },
  ]);
  assert.equal(sanitized.length, 1);
  assert.equal(sanitized[0].otherEmotion, 'unknown');
  assert.deepEqual(sanitized[0].myEmotions, ['harmitus']);
  assert.deepEqual(sanitized[0].myNeeds, ['kuuntelua']);
});
