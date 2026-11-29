import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyArrangeOnShelf,
  applyChatsuiIngredient,
  applyChatsuiPrepAction,
  applyPorotoCut,
  applyPorotoPackRow,
  applyWrapProgress,
  calculateChatsuiWeight,
  computeRunSummary,
  createInitialGameState,
  DEFAULT_UPGRADES,
  getActiveFeriaOrder,
  getChatsuiSubStep,
  getLevelConfig,
  getLevelCuriosity,
  purchaseUpgrade,
  tickFeriaOrderTimer,
  POROTOS_PACK_ROWS,
} from './rules';

test('Porotos Verdes Level 1 progression and Marcelo/Lili curiosity summary', () => {
  let state = createInitialGameState('porotos', 'lili', 0, DEFAULT_UPGRADES, 1);
  assert.equal(state.stage, 'porotos_chop');
  assert.equal(state.level, 1);
  assert.equal(state.traysTarget, 2);

  for (let trayIdx = 0; trayIdx < state.traysTarget; trayIdx++) {
    for (let b = 0; b < state.beansTarget; b++) {
      for (let c = 0; c < state.cutsPerBean; c++) {
        state = applyPorotoCut(state).next;
      }
    }
    assert.equal(state.stage, 'porotos_pack');

    for (let r = 0; r < POROTOS_PACK_ROWS; r++) {
      state = applyPorotoPackRow(state).next;
    }
    assert.equal(state.stage, 'porotos_wrap');

    let wrapRes = applyWrapProgress(state, 0.5);
    assert.equal(wrapRes.wrapCompleted, false);
    state = wrapRes.next;
    wrapRes = applyWrapProgress(state, 1.0);
    assert.equal(wrapRes.wrapCompleted, true);
    state = wrapRes.next;
    assert.equal(state.stage, 'porotos_arrange');

    const shelfRes = applyArrangeOnShelf(state, trayIdx);
    assert.equal(shelfRes.accepted, true);
    assert.ok(shelfRes.coinsAwarded >= 45);
    state = shelfRes.next;

    if (trayIdx < state.traysTarget - 1) {
      assert.equal(shelfRes.shiftCompleted, false);
      assert.equal(state.stage, 'porotos_chop');
    } else {
      assert.equal(shelfRes.shiftCompleted, true);
      assert.equal(state.traysCompleted, state.traysTarget);
      assert.equal(state.shelfTrays.length, state.traysTarget);
    }
  }

  const summary = computeRunSummary(state);
  assert.equal(summary.level, 1);
  assert.equal(summary.traysCompleted, 2);
  assert.equal(summary.stars, 3);
  assert.ok(summary.coinsEarned >= 135);
  assert.ok(summary.curiosity.fact.length > 20);
  assert.ok(summary.curiosity.speaker === 'marcelo' || summary.curiosity.speaker === 'lili');
  assert.ok(summary.nextLevelPreview.includes('Nivel 2'));
});

test('Chatsui prep sequence transitions cleanly into assembly and scales with level', () => {
  let stateLv1 = createInitialGameState('chatsui', 'marcelo', 0, DEFAULT_UPGRADES, 1);
  const stateLv3 = createInitialGameState('chatsui', 'marcelo', 0, DEFAULT_UPGRADES, 3);
  assert.ok(stateLv3.traysTarget > stateLv1.traysTarget);
  assert.ok(stateLv3.prepStepTarget > stateLv1.prepStepTarget);
  assert.ok(stateLv3.scoreMultiplier > stateLv1.scoreMultiplier);

  const expectedStages = [
    'chatsui_prep_zucchini',
    'chatsui_prep_carrot_peel',
    'chatsui_prep_carrot_grate',
    'chatsui_prep_pepper',
    'chatsui_prep_mushroom',
  ];

  for (const stage of expectedStages) {
    assert.equal(stateLv1.stage, stage);
    const target = stateLv1.prepStepTarget;
    for (let i = 0; i < target; i++) {
      stateLv1 = applyChatsuiPrepAction(stateLv1).next;
    }
  }

  assert.equal(stateLv1.stage, 'chatsui_assemble');
  assert.equal(stateLv1.prepDone, true);
});

test('Chatsui digital scale hits exact recipe gram milestones: 150g -> 300g -> 400g -> 430g + 4-5 mushrooms + peppers', () => {
  let state = createInitialGameState('chatsui', 'marcelo', 0, DEFAULT_UPGRADES, 2);
  while (state.stage !== 'chatsui_assemble') {
    state = applyChatsuiPrepAction(state).next;
  }

  assert.equal(calculateChatsuiWeight(state.chatsuiTray), 0);
  assert.equal(getChatsuiSubStep(state.chatsuiTray), 'zucchini_150');

  const bad = applyChatsuiIngredient(state, { type: 'sprouts' });
  assert.equal(bad.accepted, false);
  assert.equal(bad.next.mistakes, 1);

  for (let i = 0; i < 5; i++) {
    state = applyChatsuiIngredient(state, { type: 'zucchini' }).next;
  }
  assert.equal(calculateChatsuiWeight(state.chatsuiTray), 150);

  for (const slot of ['tl', 'tr', 'br', 'bl'] as const) {
    state = applyChatsuiIngredient(state, { type: 'corner', slot }).next;
  }
  assert.equal(calculateChatsuiWeight(state.chatsuiTray), 300);

  for (let i = 0; i < 4; i++) {
    state = applyChatsuiIngredient(state, { type: 'sprouts' }).next;
  }
  assert.equal(calculateChatsuiWeight(state.chatsuiTray), 400);

  for (let i = 0; i < 3; i++) {
    state = applyChatsuiIngredient(state, { type: 'carrot' }).next;
  }
  assert.equal(calculateChatsuiWeight(state.chatsuiTray), 430);

  for (let i = 0; i < 5; i++) {
    state = applyChatsuiIngredient(state, { type: 'mushroom' }).next;
  }
  assert.equal(state.chatsuiTray.mushroomCount, 5);

  state = applyChatsuiIngredient(state, { type: 'pepper' }).next;
  const pep2 = applyChatsuiIngredient(state, { type: 'pepper' });
  assert.equal(pep2.trayReadyToWrap, true);
  state = pep2.next;
  assert.equal(state.stage, 'chatsui_wrap');

  state = applyWrapProgress(state, 1).next;
  const placed1 = applyArrangeOnShelf(state, 0);
  assert.equal(placed1.accepted, true);
  assert.equal(placed1.shiftCompleted, false);
  assert.equal(placed1.next.traysTarget, 2);
});

test('Modo Día de Feria scales orders & timers progressively across levels', () => {
  const cfg1 = getLevelConfig('feria', 1, DEFAULT_UPGRADES);
  const cfg3 = getLevelConfig('feria', 3, DEFAULT_UPGRADES);
  assert.equal(cfg1.traysTarget, 3);
  assert.equal(cfg3.traysTarget, 5);
  assert.ok(cfg3.feriaPorotoSeconds < cfg1.feriaPorotoSeconds);
  assert.ok(cfg3.feriaChatsuiSeconds < cfg1.feriaChatsuiSeconds);

  const upgraded = { ...DEFAULT_UPGRADES, fastKnife: true, turboScale: true };
  let state = createInitialGameState('feria', 'lili', 0, upgraded, 1);
  assert.equal(state.traysTarget, 3);
  assert.equal(state.cutsPerBean, 1);
  assert.equal(getActiveFeriaOrder(state)?.customerName, 'Doña Rosa');
  assert.equal(state.stage, 'porotos_chop');

  const ticked = tickFeriaOrderTimer(state);
  assert.equal(
    getActiveFeriaOrder(ticked)?.timeRemainingSeconds,
    (getActiveFeriaOrder(state)?.timeRemainingSeconds ?? 0) - 1
  );
  state = ticked;

  for (let b = 0; b < state.beansTarget; b++) {
    state = applyPorotoCut(state).next;
  }
  for (let r = 0; r < POROTOS_PACK_ROWS; r++) {
    state = applyPorotoPackRow(state).next;
  }
  state = applyWrapProgress(state, 1).next;
  const delivered1 = applyArrangeOnShelf(state, 0);
  assert.equal(delivered1.accepted, true);
  assert.ok(delivered1.coinsAwarded > 45);
  state = delivered1.next;

  assert.equal(getActiveFeriaOrder(state)?.customerName, 'Don Pedro');
  assert.equal(state.stage, 'chatsui_assemble');
});

test('Progressive difficulty increases across levels and curiosities rotate Marcelo & Lili', () => {
  const p1 = getLevelConfig('porotos', 1);
  const p2 = getLevelConfig('porotos', 2);
  const p3 = getLevelConfig('porotos', 3);
  assert.ok(p2.traysTarget > p1.traysTarget);
  assert.ok(p3.cutsPerBean >= p2.cutsPerBean);
  assert.ok(p3.levelBonusCoins > p1.levelBonusCoins);

  const c1 = getLevelCuriosity('chatsui', 1, 'lili');
  const c2 = getLevelCuriosity('chatsui', 2, 'lili');
  const c3 = getLevelCuriosity('chatsui', 3, 'lili');
  assert.notEqual(c1.id, c2.id);
  assert.notEqual(c2.id, c3.id);
  assert.equal(c1.speaker, 'lili');
  assert.equal(c2.speaker, 'marcelo');
  assert.equal(c3.speaker, 'lili');
});

test('Shop upgrades purchase validation and mat equipping', () => {
  const fail = purchaseUpgrade(80, DEFAULT_UPGRADES, 'fastKnife');
  assert.equal(fail.ok, false);
  assert.equal(fail.coins, 80);

  const buyKnife = purchaseUpgrade(200, DEFAULT_UPGRADES, 'fastKnife');
  assert.equal(buyKnife.ok, true);
  assert.equal(buyKnife.coins, 80);
  assert.equal(buyKnife.upgrades.fastKnife, true);

  const buyMat = purchaseUpgrade(200, buyKnife.upgrades, 'sageMat');
  assert.equal(buyMat.ok, true);
  assert.equal(buyMat.upgrades.sageMat, true);
  assert.equal(buyMat.upgrades.equippedMat, 'sage');
});
