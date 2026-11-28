import type {
  ActiveStage,
  CharacterId,
  ChatsuiSubStep,
  ChatsuiTrayState,
  CornerSlot,
  CornerVeggie,
  FeriaOrder,
  GameMode,
  GameStateData,
  LevelDifficultyConfig,
  RunSummary,
  ShopUpgrades,
  VeggieCuriosity,
} from './types';

export const POROTOS_TRAYS_TARGET = 2;
export const CHATSUI_TRAYS_TARGET = 1;
export const FERIA_ORDERS_TARGET = 3;

export const POROTOS_BEANS_PER_TRAY = 4;
export const CUTS_PER_BEAN = 2;
export const POROTOS_PACK_ROWS = 4;

export const CHATSUI_ZUCCHINI_TARGET = 5; // 5 x 30g = 150g
export const CHATSUI_ZUCCHINI_GRAMS_EACH = 30;
export const CHATSUI_CORNER_WEIGHTS: Record<CornerSlot, number> = {
  tl: 37,
  tr: 38,
  bl: 38,
  br: 37,
}; // Sum = 150g -> 150 + 150 = 300g
export const CHATSUI_SPROUTS_TARGET = 4; // 4 x 25g = 100g -> 400g
export const CHATSUI_SPROUTS_GRAMS_EACH = 25;
export const CHATSUI_CARROT_TARGET = 3; // 3 x 10g = 30g -> 430g
export const CHATSUI_CARROT_GRAMS_EACH = 10;
export const CHATSUI_MUSHROOMS_MIN = 4;
export const CHATSUI_MUSHROOMS_MAX = 5;
export const CHATSUI_MUSHROOM_GRAMS_EACH = 8;
export const CHATSUI_PEPPERS_TARGET = 2;
export const CHATSUI_PEPPER_GRAMS_EACH = 10;

export const CHATSUI_PREP_TARGETS: Record<string, number> = {
  chatsui_prep_zucchini: 4,
  chatsui_prep_carrot_peel: 3,
  chatsui_prep_carrot_grate: 5,
  chatsui_prep_pepper: 4,
  chatsui_prep_mushroom: 4,
};

export const DEFAULT_UPGRADES: ShopUpgrades = {
  fastKnife: false,
  turboScale: false,
  sageMat: false,
  equippedMat: 'oatmeal',
  stopMotion: true,
};

export type UpgradeKey = 'fastKnife' | 'turboScale' | 'sageMat';

export interface UpgradeItem {
  key: UpgradeKey;
  name: string;
  description: string;
  cost: number;
}

export const UPGRADE_CATALOG: UpgradeItem[] = [
  {
    key: 'fastKnife',
    name: 'Cuchillo Artesanal de Lana',
    description: 'Reduce 1 corte por poroto y agiliza el picado de Chatsui.',
    cost: 120,
  },
  {
    key: 'turboScale',
    name: 'Balanza Digital Pro',
    description: 'Entrega +25% de puntaje y +$15 extra por cada bandeja pesada.',
    cost: 160,
  },
  {
    key: 'sageMat',
    name: 'Mantel Crochet Salvia',
    description: 'Desbloquea el mantel tejido verde salvia y crudo para el mesón.',
    cost: 180,
  },
];

/**
 * Curated vegetable curiosities presented by Marcelo or Lili after completing each level.
 */
export const VEGGIE_CURIOSITIES: VeggieCuriosity[] = [
  {
    id: 'poroto_corte_pluma',
    veggie: 'Poroto Verde',
    speaker: 'marcelo',
    fact: 'En Chile el poroto verde se pica a lo largo en corte pluma para que se cocine parejo en pocos minutos y conserve su color verde intenso.',
    modes: ['porotos', 'feria'],
  },
  {
    id: 'poroto_vaina_tierna',
    veggie: 'Poroto Verde',
    speaker: 'lili',
    fact: 'Botánicamente el poroto verde es una vaina cosechada tierna antes de que maduren sus semillas; aporta mucha fibra, folato y vitamina K.',
    modes: ['porotos', 'feria'],
  },
  {
    id: 'poroto_frio_crujiente',
    veggie: 'Poroto Verde',
    speaker: 'marcelo',
    fact: 'Si tras hervirlos 4 minutos los pasas por agua bien fría, cortas la cocción al instante y quedan firmes y dulces para ensalada o chacarero.',
    modes: ['porotos', 'feria'],
  },
  {
    id: 'zapallo_agua',
    veggie: 'Zapallo Italiano',
    speaker: 'lili',
    fact: 'El zapallo italiano es casi un 95% agua y pertenece a la misma familia que el melón y el pepino; su cáscara guarda la mayor parte de sus antioxidantes.',
    modes: ['chatsui', 'feria'],
  },
  {
    id: 'brocoli_coliflor_flores',
    veggie: 'Brócoli y Coliflor',
    speaker: 'marcelo',
    fact: 'El brócoli y la coliflor son en realidad racimos de flores que aún no se abren, y ambos nacen de la misma planta original: la col silvestre.',
    modes: ['chatsui', 'feria'],
  },
  {
    id: 'zanahoria_historia',
    veggie: 'Zanahoria',
    speaker: 'lili',
    fact: 'Las primeras zanahorias cultivadas hace más de mil años eran moradas y amarillas; la variedad naranjo brillante rebosa betacaroteno bueno para la vista.',
    modes: ['chatsui', 'feria'],
  },
  {
    id: 'diente_dragon_brote',
    veggie: 'Diente de Dragón',
    speaker: 'marcelo',
    fact: 'El diente de dragón es el brote tierno del poroto mungo germinado a la sombra para mantenerse blanco, crujiente y muy refrescante en el wok.',
    modes: ['chatsui', 'feria'],
  },
  {
    id: 'champinon_hongo',
    veggie: 'Champiñón',
    speaker: 'lili',
    fact: 'Los champiñones no son plantas sino hongos: crecen sin luz solar, son fuente natural de vitamina D y entregan un sabor umami delicioso al saltearlos.',
    modes: ['chatsui', 'feria'],
  },
  {
    id: 'pimenton_vitamina_c',
    veggie: 'Pimentón Rojo',
    speaker: 'marcelo',
    fact: 'El pimentón rojo es un pimentón verde que maduró por completo en la planta: así se vuelve más dulce y reúne casi el triple de vitamina C que una naranja.',
    modes: ['chatsui', 'feria'],
  },
  {
    id: 'feria_colores',
    veggie: 'Verduras de Feria',
    speaker: 'lili',
    fact: 'Cada color en una bandeja de feria aporta un nutriente distinto: el verde trae clorofila, el naranjo betacaroteno y el rojo licopeno antioxidante.',
    modes: ['porotos', 'chatsui', 'feria'],
  },
  {
    id: 'poroto_origen_america',
    veggie: 'Poroto Verde',
    speaker: 'lili',
    fact: 'Los porotos son originarios de América y se cultivan desde hace más de 7.000 años; en la feria fresca siempre se reconocen porque crujen al doblarlos.',
    modes: ['porotos', 'feria'],
  },
  {
    id: 'zapallo_flor_comestible',
    veggie: 'Zapallo Italiano',
    speaker: 'marcelo',
    fact: '¿Sabías que la flor amarilla del zapallo italiano también es comestible? En muchas cocinas se prepara rellena o salteada suavemente.',
    modes: ['chatsui', 'feria'],
  },
];

/** Picks a deterministic, rotating vegetable curiosity tailored to the finished mode & level. */
export function getLevelCuriosity(
  mode: GameMode,
  level: number,
  preferredSpeaker?: CharacterId
): VeggieCuriosity {
  const safeLevel = Math.max(1, Math.floor(level));
  const pool = VEGGIE_CURIOSITIES.filter((c) => c.modes.includes(mode));
  const list = pool.length > 0 ? pool : VEGGIE_CURIOSITIES;
  const chosen = list[(safeLevel - 1) % list.length];
  // Alternate or honor speaker naturally while ensuring Marcelo & Lili both appear across levels
  const speaker: CharacterId =
    safeLevel === 1 && preferredSpeaker
      ? preferredSpeaker
      : safeLevel % 2 === 1
        ? preferredSpeaker ?? chosen.speaker
        : preferredSpeaker === 'marcelo'
          ? 'lili'
          : preferredSpeaker === 'lili'
            ? 'marcelo'
            : chosen.speaker;
  return {
    ...chosen,
    speaker,
  };
}

/**
 * Computes progressive difficulty scaling for any mode and level (>= 1).
 * Level 1 is welcoming and quick to master; each subsequent level adds more trays,
 * tighter Feria timers, extra prep strokes/cuts, and higher coin/score multipliers.
 */
export function getLevelConfig(
  mode: GameMode,
  level: number,
  upgrades: ShopUpgrades = DEFAULT_UPGRADES
): LevelDifficultyConfig {
  const lv = Math.max(1, Math.floor(level));
  const scoreMultiplier = Number((1 + (lv - 1) * 0.15).toFixed(2));
  const levelBonusCoins = (lv - 1) * 15;

  const difficultyTier =
    lv === 1
      ? 'Mañana tranquila'
      : lv === 2
        ? 'Ritmo de feria'
        : lv === 3
          ? 'Hora punta'
          : lv === 4
            ? 'Feria llena'
            : 'Maestría Las LiLis';

  if (mode === 'porotos') {
    const traysTarget = Math.min(6, 1 + lv); // Lv1: 2, Lv2: 3, Lv3: 4, Lv4: 5, Lv5+: 6
    const beansPerTray = Math.min(7, 3 + Math.ceil(lv * 0.7)); // Lv1: 4, Lv2: 5, Lv3: 6...
    const rawCuts = lv >= 3 ? 3 : 2;
    const cutsPerBean = Math.max(1, rawCuts - (upgrades.fastKnife ? 1 : 0));
    return {
      level: lv,
      label: difficultyTier,
      traysTarget,
      beansPerTray,
      cutsPerBean,
      prepExtraStrokes: 0,
      feriaPorotoSeconds: 65,
      feriaChatsuiSeconds: 75,
      scoreMultiplier,
      levelBonusCoins,
      summaryHint: `${traysTarget} bandejas · ${beansPerTray} porotos c/u · x${scoreMultiplier.toFixed(2)} pts`,
    };
  }

  if (mode === 'chatsui') {
    const traysTarget = Math.min(4, lv); // Lv1: 1, Lv2: 2, Lv3: 3, Lv4+: 4
    const prepExtraStrokes = Math.min(3, Math.floor((lv - 1) * 0.75 + (lv >= 2 ? 1 : 0))); // Lv1: 0, Lv2: 1, Lv3: 2, Lv4+: 3
    return {
      level: lv,
      label: difficultyTier,
      traysTarget,
      beansPerTray: 4,
      cutsPerBean: upgrades.fastKnife ? 1 : 2,
      prepExtraStrokes,
      feriaPorotoSeconds: 65,
      feriaChatsuiSeconds: 75,
      scoreMultiplier,
      levelBonusCoins,
      summaryHint: `${traysTarget} ${traysTarget === 1 ? 'bandeja' : 'bandejas'} · picado +${prepExtraStrokes} · x${scoreMultiplier.toFixed(2)} pts`,
    };
  }

  // Día de Feria: scales order count (3 -> 4 -> 5 -> 6), beans per poroto order, and tighter timers
  const traysTarget = Math.min(6, 2 + lv); // Lv1: 3, Lv2: 4, Lv3: 5, Lv4+: 6
  const beansPerTray = Math.min(6, 2 + lv); // Lv1: 3, Lv2: 4, Lv3: 5, Lv4+: 6
  const rawCuts = lv >= 4 ? 3 : 2;
  const cutsPerBean = Math.max(1, rawCuts - (upgrades.fastKnife ? 1 : 0));
  const feriaPorotoSeconds = Math.max(38, 68 - (lv - 1) * 7);
  const feriaChatsuiSeconds = Math.max(48, 78 - (lv - 1) * 7);

  return {
    level: lv,
    label: difficultyTier,
    traysTarget,
    beansPerTray,
    cutsPerBean,
    prepExtraStrokes: 0,
    feriaPorotoSeconds,
    feriaChatsuiSeconds,
    scoreMultiplier,
    levelBonusCoins,
    summaryHint: `${traysTarget} vecinos · ${feriaPorotoSeconds}s/${feriaChatsuiSeconds}s · x${scoreMultiplier.toFixed(2)} pts`,
  };
}

export function purchaseUpgrade(
  coins: number,
  upgrades: ShopUpgrades,
  key: UpgradeKey
): { ok: boolean; coins: number; upgrades: ShopUpgrades } {
  const item = UPGRADE_CATALOG.find((u) => u.key === key);
  if (!item || upgrades[key] || coins < item.cost) {
    return { ok: false, coins, upgrades };
  }
  const nextUpgrades: ShopUpgrades = {
    ...upgrades,
    [key]: true,
    equippedMat: key === 'sageMat' ? 'sage' : upgrades.equippedMat,
  };
  return {
    ok: true,
    coins: coins - item.cost,
    upgrades: nextUpgrades,
  };
}

const FERIA_ORDER_TEMPLATES: Array<{
  customerId: 'rosa' | 'pedro';
  customerName: string;
  requestedTray: 'porotos' | 'chatsui';
  greeting: string;
}> = [
  {
    customerId: 'rosa',
    customerName: 'Doña Rosa',
    requestedTray: 'porotos',
    greeting: '¡Buen día! Me llevo una bandejita de porotos verdes, por favor.',
  },
  {
    customerId: 'pedro',
    customerName: 'Don Pedro',
    requestedTray: 'chatsui',
    greeting: '¡Hola vecino! Necesito un Chatsui bien armadito en balanza.',
  },
  {
    customerId: 'rosa',
    customerName: 'Doña Rosa',
    requestedTray: 'chatsui',
    greeting: '¡Qué lindos! También llevo un Chatsui para el almuerzo familiar.',
  },
  {
    customerId: 'pedro',
    customerName: 'Don Pedro',
    requestedTray: 'porotos',
    greeting: '¡Están fresquitos! Deme otra de porotos verdes picados bien parejos.',
  },
  {
    customerId: 'rosa',
    customerName: 'Doña Rosa',
    requestedTray: 'chatsui',
    greeting: '¡Llegaron visitas! ¿Me arma otro Chatsui rapidito con 430 grs?',
  },
  {
    customerId: 'pedro',
    customerName: 'Don Pedro',
    requestedTray: 'porotos',
    greeting: '¡Última corrida de feria! Una bandejita de porotos bien envuelta.',
  },
];

export function createFeriaOrders(
  level = 1,
  upgrades: ShopUpgrades = DEFAULT_UPGRADES
): FeriaOrder[] {
  const cfg = getLevelConfig('feria', level, upgrades);
  const orders: FeriaOrder[] = [];
  for (let i = 0; i < cfg.traysTarget; i++) {
    const tpl = FERIA_ORDER_TEMPLATES[i % FERIA_ORDER_TEMPLATES.length];
    const limit =
      tpl.requestedTray === 'porotos'
        ? cfg.feriaPorotoSeconds
        : cfg.feriaChatsuiSeconds;
    orders.push({
      id: i + 1,
      customerId: tpl.customerId,
      customerName: tpl.customerName,
      greeting: tpl.greeting,
      requestedTray: tpl.requestedTray,
      timeLimitSeconds: limit,
      timeRemainingSeconds: limit,
    });
  }
  return orders;
}

export function createEmptyChatsuiTray(): ChatsuiTrayState {
  return {
    zucchiniCount: 0,
    corners: {
      tl: null,
      tr: null,
      bl: null,
      br: null,
    },
    sproutsCount: 0,
    carrotCount: 0,
    mushroomCount: 0,
    pepperCount: 0,
    selectedCornerVeggie: 'broccoli',
  };
}

export function getActiveTrayType(state: GameStateData): 'porotos' | 'chatsui' {
  if (state.mode === 'porotos') return 'porotos';
  if (state.mode === 'chatsui') return 'chatsui';
  const order = state.feriaOrders[state.currentOrderIndex];
  return order ? order.requestedTray : 'porotos';
}

export function getActiveFeriaOrder(state: GameStateData): FeriaOrder | null {
  if (state.mode !== 'feria') return null;
  return state.feriaOrders[state.currentOrderIndex] ?? null;
}

export function createInitialGameState(
  mode: GameMode,
  character: CharacterId,
  bestScore = 0,
  upgrades: ShopUpgrades = DEFAULT_UPGRADES,
  level = 1
): GameStateData {
  const safeLevel = Math.max(1, Math.floor(level));
  const cfg = getLevelConfig(mode, safeLevel, upgrades);
  const isPorotos = mode === 'porotos';
  const isFeria = mode === 'feria';
  const feriaOrders = isFeria ? createFeriaOrders(safeLevel, upgrades) : [];
  const firstStage: ActiveStage = isPorotos
    ? 'porotos_chop'
    : isFeria
      ? feriaOrders[0].requestedTray === 'porotos'
        ? 'porotos_chop'
        : 'chatsui_assemble'
      : 'chatsui_prep_zucchini';

  const basePrepTarget = CHATSUI_PREP_TARGETS.chatsui_prep_zucchini + cfg.prepExtraStrokes;
  const prepTarget =
    firstStage === 'chatsui_prep_zucchini'
      ? Math.max(2, basePrepTarget - (upgrades.fastKnife ? 1 : 0))
      : 0;

  return {
    mode,
    character,
    level: safeLevel,
    difficultyLabel: cfg.label,
    scoreMultiplier: cfg.scoreMultiplier,
    prepExtraStrokes: cfg.prepExtraStrokes,
    stage: firstStage,
    traysCompleted: 0,
    traysTarget: cfg.traysTarget,
    score: 0,
    bestScore,
    coinsEarned: 0,
    mistakes: 0,
    combo: 0,
    elapsedSeconds: 0,
    fastKnife: upgrades.fastKnife,
    turboScale: upgrades.turboScale,
    feriaOrders,
    currentOrderIndex: 0,
    beansSliced: 0,
    beansTarget: cfg.beansPerTray,
    currentBeanCuts: 0,
    cutsPerBean: cfg.cutsPerBean,
    porotosPackedRows: 0,
    prepDone: isFeria,
    prepStepProgress: 0,
    prepStepTarget: prepTarget,
    chatsuiTray: createEmptyChatsuiTray(),
    wrapProgress: 0,
    shelfTrays: [],
    companionMood: 'happy',
    companionLine: isFeria
      ? `${feriaOrders[0].customerName}: "${feriaOrders[0].greeting}"`
      : getDefaultStageTip(firstStage, createEmptyChatsuiTray(), character),
  };
}

/** Ticks the current Día de Feria customer patience timer by 1s (clamped >= 0). */
export function tickFeriaOrderTimer(state: GameStateData): GameStateData {
  if (state.mode !== 'feria') return state;
  const order = state.feriaOrders[state.currentOrderIndex];
  if (!order || order.timeRemainingSeconds <= 0) return state;
  const updatedOrders = state.feriaOrders.map((o, idx) =>
    idx === state.currentOrderIndex
      ? { ...o, timeRemainingSeconds: Math.max(0, o.timeRemainingSeconds - 1) }
      : o
  );
  return {
    ...state,
    feriaOrders: updatedOrders,
  };
}

/** Calculates exact live gram weight displayed on the digital scale for Chatsui. */
export function calculateChatsuiWeight(tray: ChatsuiTrayState): number {
  let grams = tray.zucchiniCount * CHATSUI_ZUCCHINI_GRAMS_EACH;
  (Object.keys(CHATSUI_CORNER_WEIGHTS) as CornerSlot[]).forEach((slot) => {
    if (tray.corners[slot] !== null) {
      grams += CHATSUI_CORNER_WEIGHTS[slot];
    }
  });
  grams += tray.sproutsCount * CHATSUI_SPROUTS_GRAMS_EACH;
  grams += tray.carrotCount * CHATSUI_CARROT_GRAMS_EACH;
  grams += tray.mushroomCount * CHATSUI_MUSHROOM_GRAMS_EACH;
  grams += tray.pepperCount * CHATSUI_PEPPER_GRAMS_EACH;
  return grams;
}

/** Determines the active sub-step of Chatsui tray assembly based on current tray state. */
export function getChatsuiSubStep(tray: ChatsuiTrayState): ChatsuiSubStep {
  if (tray.zucchiniCount < CHATSUI_ZUCCHINI_TARGET) {
    return 'zucchini_150';
  }
  const filledCorners = countFilledCorners(tray.corners);
  if (filledCorners < 4) {
    return 'corners_300';
  }
  if (tray.sproutsCount < CHATSUI_SPROUTS_TARGET) {
    return 'sprouts_400';
  }
  if (tray.carrotCount < CHATSUI_CARROT_TARGET) {
    return 'carrot_430';
  }
  if (tray.mushroomCount < CHATSUI_MUSHROOMS_MIN) {
    return 'mushrooms_4_5';
  }
  return 'peppers_top';
}

export function countFilledCorners(
  corners: Record<CornerSlot, CornerVeggie | null>
): number {
  return (Object.values(corners) as Array<CornerVeggie | null>).filter(Boolean)
    .length;
}

export function getChatsuiTargetWeightLabel(subStep: ChatsuiSubStep): string {
  switch (subStep) {
    case 'zucchini_150':
      return 'Meta: 150 g';
    case 'corners_300':
      return 'Meta: 300 g';
    case 'sprouts_400':
      return 'Meta: 400 g';
    case 'carrot_430':
      return 'Meta: 430 g';
    case 'mushrooms_4_5':
      return '4–5 láminas';
    case 'peppers_top':
      return '2 tiras';
  }
}

export function getStageTitle(stage: ActiveStage, tray?: ChatsuiTrayState): string {
  switch (stage) {
    case 'porotos_chop':
      return 'Picar porotos verdes';
    case 'porotos_pack':
      return 'Llenar bandeja';
    case 'porotos_wrap':
      return 'Envolver en film';
    case 'porotos_arrange':
      return 'Ordenar en mesón';
    case 'chatsui_prep_zucchini':
      return '1. Picar zapallo';
    case 'chatsui_prep_carrot_peel':
      return '2. Pelar zanahoria';
    case 'chatsui_prep_carrot_grate':
      return '3. Rallar zanahoria';
    case 'chatsui_prep_pepper':
      return '4. Cortar pimentón';
    case 'chatsui_prep_mushroom':
      return '5. Laminar champiñón';
    case 'chatsui_assemble': {
      const sub = tray ? getChatsuiSubStep(tray) : 'zucchini_150';
      switch (sub) {
        case 'zucchini_150':
          return 'Zapallo (150 g)';
        case 'corners_300':
          return 'Esquinas (300 g)';
        case 'sprouts_400':
          return 'D. Dragón (400 g)';
        case 'carrot_430':
          return 'Zanahoria (430 g)';
        case 'mushrooms_4_5':
          return '4–5 champiñones';
        case 'peppers_top':
          return 'Tiras de pimentón';
      }
      break;
    }
    case 'chatsui_wrap':
      return 'Envolver Chatsui';
    case 'chatsui_arrange':
      return 'Entregar en mesón';
  }
}

export function getDefaultStageTip(
  stage: ActiveStage,
  tray: ChatsuiTrayState,
  character: CharacterId
): string {
  const isLili = character === 'lili';
  switch (stage) {
    case 'porotos_chop':
      return isLili
        ? 'Desliza o toca a lo largo del poroto para picarlo parejito.'
        : '¡Dale con ritmo! Pica cada poroto a lo largo sobre la tabla.';
    case 'porotos_pack':
      return isLili
        ? 'Acomoda los porotos picados bien derechitos en la bandeja.'
        : 'Toca la cesta o la bandeja para llenar las 4 filas.';
    case 'porotos_wrap':
      return 'Arrastra el papel film hacia abajo para sellar bien las esquinas.';
    case 'porotos_arrange':
      return isLili
        ? 'Ubica la bandeja envuelta en un espacio libre del mesón.'
        : '¡Quedó impeque! Déjala ordenadita en el mesón.';
    case 'chatsui_prep_zucchini':
      return 'Corta el zapallo italiano en bastones largos por las líneas.';
    case 'chatsui_prep_carrot_peel':
      return 'Pasa el pelador por la zanahoria hasta dejarla limpiecita.';
    case 'chatsui_prep_carrot_grate':
      return 'Desliza o toca sobre el rallador para sacar hebras de lana.';
    case 'chatsui_prep_pepper':
      return 'Corta el pimentón rojo en tiras largas y parejas.';
    case 'chatsui_prep_mushroom':
      return 'Corta los champiñones en láminas finas para decorar arriba.';
    case 'chatsui_assemble': {
      const sub = getChatsuiSubStep(tray);
      switch (sub) {
        case 'zucchini_150':
          return 'Pon zapallo italiano en la bandeja hasta marcar 150 grs.';
        case 'corners_300':
          return 'Pon brócoli y coliflor en las 4 esquinas hasta llegar a 300 grs.';
        case 'sprouts_400':
          return 'Agrega 100 grs de diente de dragón en el centro (400 grs).';
        case 'carrot_430':
          return 'Espolvorea 30 grs de zanahoria rallada encima (430 grs).';
        case 'mushrooms_4_5':
          return 'Coloca 4 o 5 láminas de champiñón al centro de la bandeja.';
        case 'peppers_top':
          return tray.mushroomCount < CHATSUI_MUSHROOMS_MAX
            ? 'Puedes poner un 5° champiñón o cerrar con 2 tiras de pimentón.'
            : 'Coloca 2 tiras de pimentón rojo arriba y abajo para terminar.';
      }
      break;
    }
    case 'chatsui_wrap':
      return 'Tira el papel film hacia abajo para envolver firme el Chatsui.';
    case 'chatsui_arrange':
      return '¡Qué linda bandeja! Déjala ordenada en el mesón del puesto.';
  }
}

/** Advance one lengthwise cut on the current poroto verde. */
export function applyPorotoCut(state: GameStateData): {
  next: GameStateData;
  beanFinished: boolean;
  stageFinished: boolean;
} {
  if (state.stage !== 'porotos_chop') {
    return { next: state, beanFinished: false, stageFinished: false };
  }
  const nextCuts = state.currentBeanCuts + 1;
  const combo = state.combo + 1;
  const points = Math.round((20 + Math.min(combo, 6) * 5) * state.scoreMultiplier);

  if (nextCuts >= state.cutsPerBean) {
    const beansSliced = state.beansSliced + 1;
    const stageFinished = beansSliced >= state.beansTarget;
    const nextStage: ActiveStage = stageFinished ? 'porotos_pack' : 'porotos_chop';
    return {
      beanFinished: true,
      stageFinished,
      next: {
        ...state,
        beansSliced,
        currentBeanCuts: 0,
        combo,
        score: state.score + points + Math.round(15 * state.scoreMultiplier),
        stage: nextStage,
        companionMood: stageFinished ? 'cheering' : 'happy',
        companionLine: stageFinished
          ? '¡Excelente picado! Ahora acomódalos en la bandeja de plumavit.'
          : getDefaultStageTip('porotos_chop', state.chatsuiTray, state.character),
      },
    };
  }

  return {
    beanFinished: false,
    stageFinished: false,
    next: {
      ...state,
      currentBeanCuts: nextCuts,
      combo,
      score: state.score + points,
      companionMood: 'happy',
    },
  };
}

/** Pack one neat row of sliced porotos verdes into the plumavit tray. */
export function applyPorotoPackRow(state: GameStateData): {
  next: GameStateData;
  stageFinished: boolean;
} {
  if (state.stage !== 'porotos_pack') {
    return { next: state, stageFinished: false };
  }
  const packed = state.porotosPackedRows + 1;
  const stageFinished = packed >= POROTOS_PACK_ROWS;
  const combo = state.combo + 1;

  return {
    stageFinished,
    next: {
      ...state,
      porotosPackedRows: packed,
      combo,
      score: state.score + Math.round(35 * state.scoreMultiplier),
      stage: stageFinished ? 'porotos_wrap' : 'porotos_pack',
      wrapProgress: 0,
      companionMood: stageFinished ? 'cheering' : 'happy',
      companionLine: stageFinished
        ? '¡Bandeja llena! Tira el papel film para envolverla firme.'
        : getDefaultStageTip('porotos_pack', state.chatsuiTray, state.character),
    },
  };
}

/** Advance one action in any of the 5 Chatsui prep steps. */
export function applyChatsuiPrepAction(state: GameStateData): {
  next: GameStateData;
  stepFinished: boolean;
  allPrepFinished: boolean;
} {
  const prepOrder: ActiveStage[] = [
    'chatsui_prep_zucchini',
    'chatsui_prep_carrot_peel',
    'chatsui_prep_carrot_grate',
    'chatsui_prep_pepper',
    'chatsui_prep_mushroom',
  ];
  const idx = prepOrder.indexOf(state.stage);
  if (idx === -1) {
    return { next: state, stepFinished: false, allPrepFinished: false };
  }

  const nextProg = state.prepStepProgress + 1;
  const combo = state.combo + 1;
  const stepFinished = nextProg >= state.prepStepTarget;

  if (!stepFinished) {
    return {
      stepFinished: false,
      allPrepFinished: false,
      next: {
        ...state,
        prepStepProgress: nextProg,
        combo,
        score: state.score + Math.round(25 * state.scoreMultiplier),
        companionMood: 'happy',
      },
    };
  }

  const allPrepFinished = idx === prepOrder.length - 1;
  const nextStage: ActiveStage = allPrepFinished
    ? 'chatsui_assemble'
    : prepOrder[idx + 1];
  const rawTarget = allPrepFinished
    ? 0
    : (CHATSUI_PREP_TARGETS[nextStage] ?? 4) + state.prepExtraStrokes;
  const nextTarget = allPrepFinished
    ? 0
    : Math.max(2, rawTarget - (state.fastKnife ? 1 : 0));

  return {
    stepFinished: true,
    allPrepFinished,
    next: {
      ...state,
      stage: nextStage,
      prepDone: allPrepFinished ? true : state.prepDone,
      prepStepProgress: 0,
      prepStepTarget: nextTarget,
      combo,
      score: state.score + Math.round(60 * state.scoreMultiplier),
      companionMood: 'cheering',
      companionLine: getDefaultStageTip(nextStage, state.chatsuiTray, state.character),
    },
  };
}

export type ChatsuiIngredientAction =
  | { type: 'zucchini' }
  | { type: 'corner'; slot: CornerSlot; veggie?: CornerVeggie }
  | { type: 'sprouts' }
  | { type: 'carrot' }
  | { type: 'mushroom' }
  | { type: 'pepper' };

/** Validates & applies an ingredient addition during Chatsui assembly on the digital scale. */
export function applyChatsuiIngredient(
  state: GameStateData,
  action: ChatsuiIngredientAction
): {
  next: GameStateData;
  accepted: boolean;
  trayReadyToWrap: boolean;
} {
  if (state.stage !== 'chatsui_assemble') {
    return { next: state, accepted: false, trayReadyToWrap: false };
  }

  const tray = state.chatsuiTray;
  const subStep = getChatsuiSubStep(tray);
  const scaleMult = (state.turboScale ? 1.25 : 1) * state.scoreMultiplier;

  const reject = (hint: string) => ({
    accepted: false,
    trayReadyToWrap: false,
    next: {
      ...state,
      mistakes: state.mistakes + 1,
      combo: 0,
      companionMood: 'hint' as const,
      companionLine: hint,
    },
  });

  if (action.type === 'zucchini') {
    if (subStep !== 'zucchini_150') {
      return reject(
        getDefaultStageTip('chatsui_assemble', tray, state.character)
      );
    }
    const nextTray: ChatsuiTrayState = {
      ...tray,
      zucchiniCount: tray.zucchiniCount + 1,
    };
    const nextSub = getChatsuiSubStep(nextTray);
    const doneSub = nextSub !== 'zucchini_150';
    return {
      accepted: true,
      trayReadyToWrap: false,
      next: {
        ...state,
        chatsuiTray: nextTray,
        combo: state.combo + 1,
        score: state.score + Math.round(30 * scaleMult),
        companionMood: doneSub ? 'cheering' : 'happy',
        companionLine: doneSub
          ? '¡Justo 150 grs de zapallo italiano! Ahora brócoli y coliflor en cada esquina.'
          : getDefaultStageTip('chatsui_assemble', nextTray, state.character),
      },
    };
  }

  if (action.type === 'corner') {
    if (subStep !== 'corners_300') {
      return reject(
        getDefaultStageTip('chatsui_assemble', tray, state.character)
      );
    }
    if (tray.corners[action.slot] !== null) {
      return reject('Esa esquina ya tiene verdura. ¡Prueba en una esquina libre!');
    }
    const veggie: CornerVeggie = action.veggie ?? tray.selectedCornerVeggie;
    const filled = Object.values(tray.corners).filter(Boolean) as CornerVeggie[];
    const brocCount = filled.filter((v) => v === 'broccoli').length;
    const caulCount = filled.filter((v) => v === 'cauliflower').length;
    let finalVeggie = veggie;
    if (filled.length === 3 && brocCount === 3 && veggie === 'broccoli') {
      finalVeggie = 'cauliflower';
    } else if (filled.length === 3 && caulCount === 3 && veggie === 'cauliflower') {
      finalVeggie = 'broccoli';
    }

    const nextCorners = { ...tray.corners, [action.slot]: finalVeggie };
    const nextSelected: CornerVeggie =
      finalVeggie === 'broccoli' ? 'cauliflower' : 'broccoli';
    const nextTray: ChatsuiTrayState = {
      ...tray,
      corners: nextCorners,
      selectedCornerVeggie: nextSelected,
    };
    const doneSub = countFilledCorners(nextCorners) === 4;
    return {
      accepted: true,
      trayReadyToWrap: false,
      next: {
        ...state,
        chatsuiTray: nextTray,
        combo: state.combo + 1,
        score: state.score + Math.round(35 * scaleMult),
        companionMood: doneSub ? 'cheering' : 'happy',
        companionLine: doneSub
          ? '¡300 grs exactos! Ahora 100 grs de diente de dragón en el centro.'
          : getDefaultStageTip('chatsui_assemble', nextTray, state.character),
      },
    };
  }

  if (action.type === 'sprouts') {
    if (subStep !== 'sprouts_400') {
      return reject(
        getDefaultStageTip('chatsui_assemble', tray, state.character)
      );
    }
    const nextTray: ChatsuiTrayState = {
      ...tray,
      sproutsCount: tray.sproutsCount + 1,
    };
    const doneSub = nextTray.sproutsCount >= CHATSUI_SPROUTS_TARGET;
    return {
      accepted: true,
      trayReadyToWrap: false,
      next: {
        ...state,
        chatsuiTray: nextTray,
        combo: state.combo + 1,
        score: state.score + Math.round(35 * scaleMult),
        companionMood: doneSub ? 'cheering' : 'happy',
        companionLine: doneSub
          ? '¡400 grs! Pon encima 30 grs de zanahoria rallada.'
          : getDefaultStageTip('chatsui_assemble', nextTray, state.character),
      },
    };
  }

  if (action.type === 'carrot') {
    if (subStep !== 'carrot_430') {
      return reject(
        getDefaultStageTip('chatsui_assemble', tray, state.character)
      );
    }
    const nextTray: ChatsuiTrayState = {
      ...tray,
      carrotCount: tray.carrotCount + 1,
    };
    const doneSub = nextTray.carrotCount >= CHATSUI_CARROT_TARGET;
    return {
      accepted: true,
      trayReadyToWrap: false,
      next: {
        ...state,
        chatsuiTray: nextTray,
        combo: state.combo + 1,
        score: state.score + Math.round(35 * scaleMult),
        companionMood: doneSub ? 'cheering' : 'happy',
        companionLine: doneSub
          ? '¡430 grs clavados! Ahora coloca 4 o 5 láminas de champiñón.'
          : getDefaultStageTip('chatsui_assemble', nextTray, state.character),
      },
    };
  }

  if (action.type === 'mushroom') {
    if (
      (subStep !== 'mushrooms_4_5' && subStep !== 'peppers_top') ||
      tray.mushroomCount >= CHATSUI_MUSHROOMS_MAX ||
      tray.pepperCount > 0
    ) {
      return reject(
        getDefaultStageTip('chatsui_assemble', tray, state.character)
      );
    }
    const nextTray: ChatsuiTrayState = {
      ...tray,
      mushroomCount: tray.mushroomCount + 1,
    };
    const unlockedPeppers = nextTray.mushroomCount >= CHATSUI_MUSHROOMS_MIN;
    return {
      accepted: true,
      trayReadyToWrap: false,
      next: {
        ...state,
        chatsuiTray: nextTray,
        combo: state.combo + 1,
        score: state.score + Math.round(35 * scaleMult),
        companionMood: unlockedPeppers ? 'cheering' : 'happy',
        companionLine: getDefaultStageTip(
          'chatsui_assemble',
          nextTray,
          state.character
        ),
      },
    };
  }

  if (action.type === 'pepper') {
    if (subStep !== 'peppers_top') {
      return reject(
        getDefaultStageTip('chatsui_assemble', tray, state.character)
      );
    }
    const nextTray: ChatsuiTrayState = {
      ...tray,
      pepperCount: tray.pepperCount + 1,
    };
    const trayReadyToWrap = nextTray.pepperCount >= CHATSUI_PEPPERS_TARGET;
    return {
      accepted: true,
      trayReadyToWrap,
      next: {
        ...state,
        chatsuiTray: nextTray,
        combo: state.combo + 1,
        score: state.score + Math.round(45 * scaleMult),
        stage: trayReadyToWrap ? 'chatsui_wrap' : 'chatsui_assemble',
        wrapProgress: 0,
        companionMood: trayReadyToWrap ? 'cheering' : 'happy',
        companionLine: trayReadyToWrap
          ? '¡Hermoso Chatsui! Ahora envuélvelo bien con papel film.'
          : '¡Falta una tira de pimentón rojo para coronar la bandeja!',
      },
    };
  }

  return reject('Sigue el orden de la receta del Puesto Las LiLis.');
}

/** Update cling-film wrap progress (0..1). Transitions to arrange stage at >= 0.96. */
export function applyWrapProgress(
  state: GameStateData,
  newProgress: number
): { next: GameStateData; wrapCompleted: boolean } {
  if (state.stage !== 'porotos_wrap' && state.stage !== 'chatsui_wrap') {
    return { next: state, wrapCompleted: false };
  }
  const clamped = Math.max(state.wrapProgress, Math.min(1, newProgress));
  if (clamped >= 0.96) {
    const trayType = getActiveTrayType(state);
    const nextStage: ActiveStage =
      trayType === 'porotos' ? 'porotos_arrange' : 'chatsui_arrange';
    return {
      wrapCompleted: true,
      next: {
        ...state,
        wrapProgress: 1,
        score: state.score + Math.round(80 * state.scoreMultiplier),
        stage: nextStage,
        companionMood: 'cheering',
        companionLine: getDefaultStageTip(
          nextStage,
          state.chatsuiTray,
          state.character
        ),
      },
    };
  }
  return {
    wrapCompleted: false,
    next: {
      ...state,
      wrapProgress: clamped,
    },
  };
}

/** Place the wrapped tray onto a slot on the stall display counter (or deliver in Feria). */
export function applyArrangeOnShelf(
  state: GameStateData,
  slotIndex: number
): {
  next: GameStateData;
  accepted: boolean;
  shiftCompleted: boolean;
  coinsAwarded: number;
} {
  if (state.stage !== 'porotos_arrange' && state.stage !== 'chatsui_arrange') {
    return { next: state, accepted: false, shiftCompleted: false, coinsAwarded: 0 };
  }
  const maxSlots = state.traysTarget;
  if (slotIndex < 0 || slotIndex >= maxSlots) {
    return { next: state, accepted: false, shiftCompleted: false, coinsAwarded: 0 };
  }
  if (state.shelfTrays.some((t) => t.slotIndex === slotIndex)) {
    return {
      accepted: false,
      shiftCompleted: false,
      coinsAwarded: 0,
      next: {
        ...state,
        companionMood: 'hint',
        companionLine: 'Ese espacio ya está ocupado. ¡Elige un lugar libre en el mesón!',
      },
    };
  }

  const activeTrayType = getActiveTrayType(state);
  const weightGrams =
    activeTrayType === 'porotos' ? 250 : calculateChatsuiWeight(state.chatsuiTray);

  // Coin reward calculation (includes Feria speed tip, progressive level bonus & Balanza Pro)
  const activeOrder = getActiveFeriaOrder(state);
  const feriaTip =
    activeOrder && activeOrder.timeRemainingSeconds > 0
      ? Math.round((activeOrder.timeRemainingSeconds / activeOrder.timeLimitSeconds) * 28)
      : 0;
  const scaleBonusCoins =
    activeTrayType === 'chatsui' && state.turboScale ? 15 : 0;
  const levelTrayBonus = (state.level - 1) * 5;
  const coinsAwarded = 45 + feriaTip + scaleBonusCoins + levelTrayBonus;

  const newRecord = {
    id: state.shelfTrays.length + 1,
    mode: activeTrayType,
    slotIndex,
    weightGrams,
    mushrooms:
      activeTrayType === 'chatsui' ? state.chatsuiTray.mushroomCount : undefined,
    corners:
      activeTrayType === 'chatsui' ? { ...state.chatsuiTray.corners } : undefined,
  };

  const traysCompleted = state.traysCompleted + 1;
  const shiftCompleted = traysCompleted >= state.traysTarget;
  const newScore =
    state.score + Math.round((120 + feriaTip * 4) * state.scoreMultiplier);
  const bestScore = Math.max(state.bestScore, newScore);
  const totalCoins = state.coinsEarned + coinsAwarded;

  if (shiftCompleted) {
    return {
      accepted: true,
      shiftCompleted: true,
      coinsAwarded,
      next: {
        ...state,
        traysCompleted,
        score: newScore,
        bestScore,
        coinsEarned: totalCoins,
        shelfTrays: [...state.shelfTrays, newRecord],
        companionMood: 'cheering',
        companionLine:
          state.mode === 'feria'
            ? `¡Nivel ${state.level} de Feria redondo! Todos los vecinos se fueron felices.`
            : `¡Nivel ${state.level} completado! El mesón de Las LiLis quedó impecable.`,
      },
    };
  }

  // Advance to next tray / next Feria customer order
  const nextOrderIndex =
    state.mode === 'feria' ? state.currentOrderIndex + 1 : state.currentOrderIndex;
  const nextOrder =
    state.mode === 'feria' ? state.feriaOrders[nextOrderIndex] : null;
  const nextTrayType = nextOrder
    ? nextOrder.requestedTray
    : state.mode === 'porotos'
      ? 'porotos'
      : 'chatsui';

  const nextStage: ActiveStage =
    nextTrayType === 'porotos' ? 'porotos_chop' : 'chatsui_assemble';
  const freshTray = createEmptyChatsuiTray();

  return {
    accepted: true,
    shiftCompleted: false,
    coinsAwarded,
    next: {
      ...state,
      traysCompleted,
      currentOrderIndex: nextOrderIndex,
      score: newScore,
      bestScore,
      coinsEarned: totalCoins,
      stage: nextStage,
      beansSliced: 0,
      currentBeanCuts: 0,
      porotosPackedRows: 0,
      chatsuiTray: freshTray,
      wrapProgress: 0,
      shelfTrays: [...state.shelfTrays, newRecord],
      companionMood: 'cheering',
      companionLine: nextOrder
        ? `¡+$${coinsAwarded}! Ahora llega ${nextOrder.customerName}: "${nextOrder.greeting}"`
        : state.mode === 'porotos'
          ? `¡Bandeja ${traysCompleted}/${state.traysTarget} lista! (+$${coinsAwarded})`
          : `¡Bandeja ${traysCompleted}/${state.traysTarget} lista! Armemos la siguiente.`,
    },
  };
}

export function computeRunSummary(state: GameStateData): RunSummary {
  const precisionPercent = Math.max(
    65,
    Math.min(100, Math.round(100 - state.mistakes * 6))
  );
  const parSeconds =
    state.mode === 'porotos'
      ? 65 * state.traysTarget
      : state.mode === 'chatsui'
        ? 110 + 55 * state.traysTarget
        : 60 * state.traysTarget;
  const timeBonus = Math.max(
    0,
    Math.round((parSeconds - state.elapsedSeconds) * 1.8 * state.scoreMultiplier)
  );
  const finalScore = state.score + timeBonus;
  const bestScore = Math.max(state.bestScore, finalScore);

  let stars: 1 | 2 | 3 = 3;
  if (precisionPercent < 82 || state.elapsedSeconds > parSeconds + 35) {
    stars = 2;
  }
  if (precisionPercent < 70) {
    stars = 1;
  }

  const levelCfg = getLevelConfig(state.mode, state.level);
  const nextCfg = getLevelConfig(state.mode, state.level + 1);
  const shiftBonusCoins = stars * 15 + levelCfg.levelBonusCoins;
  const curiosity = getLevelCuriosity(state.mode, state.level, state.character);

  return {
    mode: state.mode,
    character: state.character,
    level: state.level,
    difficultyLabel: state.difficultyLabel,
    nextLevelPreview: `Nivel ${nextCfg.level} (${nextCfg.label}): ${nextCfg.summaryHint}`,
    curiosity,
    score: finalScore,
    bestScore,
    coinsEarned: state.coinsEarned + shiftBonusCoins,
    traysCompleted: state.traysCompleted,
    traysTarget: state.traysTarget,
    elapsedSeconds: Math.round(state.elapsedSeconds),
    precisionPercent,
    stars,
  };
}
