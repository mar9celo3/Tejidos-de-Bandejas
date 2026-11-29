export type GameScreen = 'title' | 'playing' | 'paused' | 'gameover';

export type GameMode = 'porotos' | 'chatsui' | 'feria';

export type CharacterId = 'marcelo' | 'lili';

export type FeriaCustomerId = 'rosa' | 'pedro';

export type MatTheme = 'oatmeal' | 'sage';

export interface ShopUpgrades {
  fastKnife: boolean;
  turboScale: boolean;
  sageMat: boolean;
  equippedMat: MatTheme;
  stopMotion: boolean;
}

export interface LevelDifficultyConfig {
  level: number;
  label: string;
  traysTarget: number;
  beansPerTray: number;
  cutsPerBean: number;
  prepExtraStrokes: number;
  feriaPorotoSeconds: number;
  feriaChatsuiSeconds: number;
  scoreMultiplier: number;
  levelBonusCoins: number;
  summaryHint: string;
}

export interface VeggieCuriosity {
  id: string;
  veggie: string;
  speaker: CharacterId;
  fact: string;
  modes: GameMode[];
}

export interface FeriaOrder {
  id: number;
  customerId: FeriaCustomerId;
  customerName: string;
  greeting: string;
  requestedTray: 'porotos' | 'chatsui';
  timeLimitSeconds: number;
  timeRemainingSeconds: number;
}

export type PorotosStage =
  | 'porotos_chop'
  | 'porotos_pack'
  | 'porotos_wrap'
  | 'porotos_arrange';

export type ChatsuiPrepStage =
  | 'chatsui_prep_zucchini'
  | 'chatsui_prep_carrot_peel'
  | 'chatsui_prep_carrot_grate'
  | 'chatsui_prep_pepper'
  | 'chatsui_prep_mushroom';

export type ChatsuiTrayStage =
  | 'chatsui_assemble'
  | 'chatsui_wrap'
  | 'chatsui_arrange';

export type ActiveStage = PorotosStage | ChatsuiPrepStage | ChatsuiTrayStage;

export type ChatsuiSubStep =
  | 'zucchini_150'
  | 'corners_300'
  | 'sprouts_400'
  | 'carrot_430'
  | 'mushrooms_4_5'
  | 'peppers_top';

export type CornerSlot = 'tl' | 'tr' | 'bl' | 'br';
export type CornerVeggie = 'broccoli' | 'cauliflower';

export interface ChatsuiTrayState {
  zucchiniCount: number; // 0..5 (30g each -> 150g)
  corners: Record<CornerSlot, CornerVeggie | null>; // 4 corners (+150g -> 300g)
  sproutsCount: number; // 0..4 (25g each -> +100g -> 400g)
  carrotCount: number; // 0..3 (10g each -> +30g -> 430g)
  mushroomCount: number; // 0..5 (4-5 slices)
  pepperCount: number; // 0..2 (top & bottom strips)
  selectedCornerVeggie: CornerVeggie;
}

export interface CompletedTrayRecord {
  id: number;
  mode: 'porotos' | 'chatsui';
  slotIndex: number;
  weightGrams: number;
  mushrooms?: number;
  corners?: Record<CornerSlot, CornerVeggie | null>;
}

export interface GameStateData {
  mode: GameMode;
  character: CharacterId;
  level: number;
  difficultyLabel: string;
  scoreMultiplier: number;
  prepExtraStrokes: number;
  stage: ActiveStage;
  traysCompleted: number;
  traysTarget: number;
  score: number;
  bestScore: number;
  coinsEarned: number;
  mistakes: number;
  combo: number;
  elapsedSeconds: number;
  /** Applied shop upgrades for this run */
  fastKnife: boolean;
  turboScale: boolean;
  /** Active Día de Feria customer order (null in Porotos/Chatsui modes) */
  feriaOrders: FeriaOrder[];
  currentOrderIndex: number;
  /** Porotos chopping progress */
  beansSliced: number;
  beansTarget: number;
  currentBeanCuts: number;
  cutsPerBean: number;
  /** Porotos tray packing progress (0..4 rows) */
  porotosPackedRows: number;
  /** Chatsui prep progress */
  prepDone: boolean;
  prepStepProgress: number;
  prepStepTarget: number;
  /** Chatsui tray assembly state */
  chatsuiTray: ChatsuiTrayState;
  /** Film wrap progress 0..1 */
  wrapProgress: number;
  /** Placed trays on the display counter */
  shelfTrays: CompletedTrayRecord[];
  /** Character reaction message */
  companionMood: 'happy' | 'cheering' | 'hint';
  companionLine: string;
}

export interface RunSummary {
  mode: GameMode;
  character: CharacterId;
  level: number;
  difficultyLabel: string;
  nextLevelPreview: string;
  curiosity: VeggieCuriosity;
  score: number;
  bestScore: number;
  coinsEarned: number;
  traysCompleted: number;
  traysTarget: number;
  elapsedSeconds: number;
  precisionPercent: number;
  stars: 1 | 2 | 3;
}
