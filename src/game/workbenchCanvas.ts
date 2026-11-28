import { GAME_ASSETS } from './assets';
import { craftAudio } from './audio';
import {
  drawBeanSproutsHeap,
  drawBellPepperPrep,
  drawBoxGrater,
  drawBroccoliFloret,
  drawCarrotPrep,
  drawCauliflowerFloret,
  drawChatsuiContents,
  drawClingFilmOverlay,
  drawCraftTool,
  drawCuttingBoard,
  drawDigitalScale,
  drawGratedCarrotHeap,
  drawMushroomPrep,
  drawMushroomSlice,
  drawPepperStrip,
  drawPlumavitTray,
  drawPorotosInTray,
  drawRoundedRectPath,
  drawSlicedPorotoStrip,
  drawTiltShiftDepthFrame,
  drawWholePoroto,
  drawWovenBasket,
  drawZucchiniBaton,
  drawZucchiniPrep,
  fillKnittedShape,
} from './crochetArt';
import {
  applyArrangeOnShelf,
  applyChatsuiIngredient,
  applyChatsuiPrepAction,
  applyPorotoCut,
  applyPorotoPackRow,
  applyWrapProgress,
  calculateChatsuiWeight,
  CHATSUI_MUSHROOMS_MAX,
  CHATSUI_MUSHROOMS_MIN,
  getActiveTrayType,
  getChatsuiSubStep,
  getChatsuiTargetWeightLabel,
  POROTOS_PACK_ROWS,
} from './rules';
import { initAmigurumiSprites } from './spriteAtlas';
import type {
  ChatsuiTrayState,
  CornerSlot,
  CornerVeggie,
  GameScreen,
  GameStateData,
  MatTheme,
} from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface HitRegion {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
}

const PARTICLE_POOL_SIZE = 96;
const TEXT_POOL_SIZE = 16;

export interface WorkbenchCallbacks {
  onStateChange: (next: GameStateData) => void;
  onShiftComplete: (finalState: GameStateData) => void;
}

/**
 * Isolated Canvas2D knitted workbench controller with:
 * - Photographic amigurumi crochet sprite integration
 * - Stop-motion stepped diorama animation (13fps cadence) + tilt-shift framing
 * - Dynamic cursor/touch-reactive cling film reflections & corner folds
 * - Responsive desktop landscape AND mobile portrait thumb-zone layouts
 */
export class WorkbenchCanvasController {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: WorkbenchCallbacks;

  private state: GameStateData;
  private screen: GameScreen = 'title';
  private rafId: number | null = null;
  private lastTimestamp = 0;

  // Style & juice settings
  private stopMotionEnabled = true;
  private matTheme: MatTheme = 'oatmeal';
  private hitstop = 0;
  private trauma = 0;
  private scaleFlash = 0;
  private dropBounce = 0; // Tactile squash-stretch pulse on piece placement
  private animTime = 0;
  private lastCrinkleProgress = 0;

  // Pointer & drag state in virtual canvas CSS coordinates
  private pointerX = 640;
  private pointerY = 400;
  private pointerDown = false;
  private pointerType: string = 'mouse';
  private swipeAccum = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private draggingWrap = false;
  private draggingTrayOnShelf = false;

  // Pre-allocated zero-GC pools
  private particles: Particle[] = [];
  private particleCursor = 0;
  private floatingTexts: FloatingText[] = [];
  private textCursor = 0;

  // Dynamic hit regions recomputed per layout
  private hitRegions: HitRegion[] = [];

  // Cached workbench mat images + pre-scaled offscreen canvas
  private matImages: Partial<Record<MatTheme, HTMLImageElement>> = {};
  private bgCache: HTMLCanvasElement | null = null;

  private resizeObserver: ResizeObserver | null = null;
  private viewW = 1280;
  private viewH = 720;
  private dpr = 1;

  constructor(
    canvas: HTMLCanvasElement,
    initialState: GameStateData,
    callbacks: WorkbenchCallbacks,
    initialMat: MatTheme = 'oatmeal',
    stopMotion = true
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas2D context unavailable');
    }
    this.ctx = ctx;
    this.state = initialState;
    this.callbacks = callbacks;
    this.matTheme = initialMat;
    this.stopMotionEnabled = stopMotion;

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 5,
        color: '#6ba854',
        life: 0,
        maxLife: 0.6,
        rot: 0,
        vrot: 0,
      });
    }
    for (let i = 0; i < TEXT_POOL_SIZE; i++) {
      this.floatingTexts.push({
        active: false,
        x: 0,
        y: 0,
        text: '',
        color: '#2d5a3d',
        life: 0,
        maxLife: 0.9,
      });
    }

    // Load both knitted tablecloth themes
    const loadMat = (theme: MatTheme, src: string) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        this.matImages[theme] = img;
        if (this.matTheme === theme) {
          this.rebuildBgCache();
          this.render();
        }
      };
    };
    loadMat('oatmeal', GAME_ASSETS.tableMat);
    loadMat('sage', GAME_ASSETS.tableMatSage);

    // Decode photographic amigurumi vegetable sheets
    initAmigurumiSprites(() => {
      this.render();
    });

    this.handleResize();
    this.bindEvents();
    this.render();
  }

  public setMatTheme(theme: MatTheme): void {
    if (this.matTheme === theme) return;
    this.matTheme = theme;
    this.rebuildBgCache();
    this.render();
  }

  public setStopMotion(enabled: boolean): void {
    this.stopMotionEnabled = enabled;
  }

  public setGameState(next: GameStateData): void {
    this.state = next;
    if (this.screen !== 'playing') {
      this.render();
    }
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    if (screen === 'playing') {
      this.startLoop();
    } else {
      this.clearInputs();
      this.stopLoop();
      this.render();
    }
  }

  public clearInputs(): void {
    this.pointerDown = false;
    this.draggingWrap = false;
    this.draggingTrayOnShelf = false;
    this.swipeAccum = 0;
  }

  /** Keyboard or mobile quick-action trigger. */
  public triggerPrimaryAction(): void {
    if (this.screen !== 'playing') return;
    const { cx, cy } = this.getWorkspaceMetrics();
    const s = this.state;

    if (s.stage === 'porotos_chop') {
      this.performPorotoCut(cx, cy);
      return;
    }
    if (s.stage === 'porotos_pack') {
      this.performPorotoPack(cx, cy);
      return;
    }
    if (s.stage === 'porotos_wrap' || s.stage === 'chatsui_wrap') {
      this.advanceWrap(s.wrapProgress + 0.34, cx, cy);
      return;
    }
    if (s.stage === 'porotos_arrange' || s.stage === 'chatsui_arrange') {
      const nextFree = this.findNextFreeShelfSlot();
      if (nextFree !== -1) {
        this.performArrangeShelf(nextFree, cx, cy);
      }
      return;
    }
    if (s.stage.startsWith('chatsui_prep_')) {
      this.performChatsuiPrep(cx, cy);
      return;
    }
    if (s.stage === 'chatsui_assemble') {
      const sub = getChatsuiSubStep(s.chatsuiTray);
      if (sub === 'zucchini_150') {
        this.performChatsuiAdd({ type: 'zucchini' }, cx, cy);
      } else if (sub === 'corners_300') {
        const slot = this.findNextFreeCorner();
        if (slot) {
          this.performChatsuiAdd({ type: 'corner', slot }, cx, cy);
        }
      } else if (sub === 'sprouts_400') {
        this.performChatsuiAdd({ type: 'sprouts' }, cx, cy);
      } else if (sub === 'carrot_430') {
        this.performChatsuiAdd({ type: 'carrot' }, cx, cy);
      } else if (sub === 'mushrooms_4_5') {
        this.performChatsuiAdd({ type: 'mushroom' }, cx, cy);
      } else if (sub === 'peppers_top') {
        this.performChatsuiAdd({ type: 'pepper' }, cx, cy);
      }
    }
  }

  public destroy(): void {
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('blur', this.onWindowBlur);
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('blur', this.onWindowBlur);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    if (this.canvas.parentElement) {
      this.resizeObserver.observe(this.canvas.parentElement);
    }
  }

  private handleResize(): void {
    const parent = this.canvas.parentElement;
    const rect = parent
      ? parent.getBoundingClientRect()
      : { width: window.innerWidth, height: window.innerHeight };
    this.viewW = Math.max(320, Math.floor(rect.width));
    this.viewH = Math.max(320, Math.floor(rect.height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    this.canvas.width = Math.floor(this.viewW * this.dpr);
    this.canvas.height = Math.floor(this.viewH * this.dpr);
    this.canvas.style.width = `${this.viewW}px`;
    this.canvas.style.height = `${this.viewH}px`;
    this.rebuildBgCache();
    this.render();
  }

  private rebuildBgCache(): void {
    if (typeof document === 'undefined') return;
    const cache = this.bgCache ?? document.createElement('canvas');
    cache.width = this.viewW;
    cache.height = this.viewH;
    const bctx = cache.getContext('2d');
    if (!bctx) return;

    bctx.fillStyle = '#c8aa82';
    bctx.fillRect(0, 0, this.viewW, this.viewH);

    const activeImg = this.matImages[this.matTheme] ?? this.matImages.oatmeal;
    if (activeImg) {
      const imgRatio = activeImg.width / activeImg.height;
      const viewRatio = this.viewW / this.viewH;
      let drawW = this.viewW;
      let drawH = this.viewH;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        drawH = this.viewW / imgRatio;
        dy = (this.viewH - drawH) / 2;
      } else {
        drawW = this.viewH * imgRatio;
        dx = (this.viewW - drawW) / 2;
      }
      bctx.drawImage(activeImg, dx, dy, drawW, drawH);

      const vignette = bctx.createRadialGradient(
        this.viewW / 2,
        this.viewH / 2,
        Math.min(this.viewW, this.viewH) * 0.14,
        this.viewW / 2,
        this.viewH / 2,
        Math.max(this.viewW, this.viewH) * 0.72
      );
      vignette.addColorStop(0, 'rgba(250, 244, 230, 0.30)');
      vignette.addColorStop(1, 'rgba(54, 38, 22, 0.24)');
      bctx.fillStyle = vignette;
      bctx.fillRect(0, 0, this.viewW, this.viewH);
    } else {
      bctx.fillStyle = '#e8dcc3';
      bctx.fillRect(0, 0, this.viewW, this.viewH);
    }

    drawTiltShiftDepthFrame(bctx, this.viewW, this.viewH);
    this.bgCache = cache;
  }

  private onWindowBlur = (): void => {
    this.clearInputs();
  };

  private screenToLocal(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  private getWorkspaceMetrics(): {
    cx: number;
    cy: number;
    scale: number;
    isPortrait: boolean;
    topSafe: number;
    bottomSafe: number;
  } {
    const isPortrait = this.viewW < 768;
    const isFeria = this.state.mode === 'feria';
    const topSafe = isPortrait ? (isFeria ? 114 : 68) : isFeria ? 118 : 76;
    const bottomSafe = isPortrait ? 78 : 34;
    const availW = this.viewW - (isPortrait ? 18 : 36);
    const availH = Math.max(260, this.viewH - topSafe - bottomSafe);

    const scale = isPortrait
      ? Math.min(1.0, Math.min(availW / 380, availH / 580))
      : Math.min(1.08, Math.min(availW / 870, availH / 540));

    return {
      cx: this.viewW / 2,
      cy: topSafe + availH / 2,
      scale: Math.max(0.55, scale),
      isPortrait,
      topSafe,
      bottomSafe,
    };
  }

  private hitTest(x: number, y: number): HitRegion | null {
    for (let i = this.hitRegions.length - 1; i >= 0; i--) {
      const r = this.hitRegions[i];
      if (r.radius !== undefined) {
        const dx = x - r.x;
        const dy = y - r.y;
        if (dx * dx + dy * dy <= r.radius * r.radius) {
          return r;
        }
      } else if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return r;
      }
    }
    return null;
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (this.screen !== 'playing') return;
    this.pointerType = e.pointerType || 'mouse';
    const pt = this.screenToLocal(e.clientX, e.clientY);
    this.pointerX = pt.x;
    this.pointerY = pt.y;
    this.lastPointerX = pt.x;
    this.lastPointerY = pt.y;
    this.pointerDown = true;
    this.swipeAccum = 0;

    const hit = this.hitTest(pt.x, pt.y);
    const stage = this.state.stage;

    if (stage === 'porotos_chop') {
      if (hit?.id === 'cut_zone') {
        this.performPorotoCut(pt.x, pt.y);
      }
      return;
    }

    if (stage === 'porotos_pack') {
      if (hit?.id === 'porotos_basket' || hit?.id === 'pack_tray') {
        this.performPorotoPack(pt.x, pt.y);
      }
      return;
    }

    if (stage === 'porotos_wrap' || stage === 'chatsui_wrap') {
      if (hit?.id === 'wrap_zone' || hit?.id === 'wrap_bar') {
        this.draggingWrap = true;
        this.advanceWrap(this.state.wrapProgress + 0.25, pt.x, pt.y);
      }
      return;
    }

    if (stage === 'porotos_arrange' || stage === 'chatsui_arrange') {
      if (hit?.id.startsWith('shelf_slot_')) {
        const idx = Number(hit.id.replace('shelf_slot_', ''));
        this.performArrangeShelf(idx, pt.x, pt.y);
      } else if (hit?.id === 'floating_tray') {
        this.draggingTrayOnShelf = true;
      }
      return;
    }

    if (stage.startsWith('chatsui_prep_')) {
      if (hit?.id === 'prep_zone') {
        this.performChatsuiPrep(pt.x, pt.y);
      }
      return;
    }

    if (stage === 'chatsui_assemble') {
      if (!hit) return;
      if (hit.id === 'basket_zucchini') {
        this.performChatsuiAdd({ type: 'zucchini' }, pt.x, pt.y);
      } else if (hit.id === 'basket_broccoli') {
        this.selectCornerVeggieAndPlace('broccoli', pt.x, pt.y);
      } else if (hit.id === 'basket_cauliflower') {
        this.selectCornerVeggieAndPlace('cauliflower', pt.x, pt.y);
      } else if (hit.id.startsWith('corner_')) {
        const slot = hit.id.replace('corner_', '') as CornerSlot;
        this.performChatsuiAdd({ type: 'corner', slot }, pt.x, pt.y);
      } else if (hit.id === 'basket_sprouts') {
        this.performChatsuiAdd({ type: 'sprouts' }, pt.x, pt.y);
      } else if (hit.id === 'basket_carrot') {
        this.performChatsuiAdd({ type: 'carrot' }, pt.x, pt.y);
      } else if (hit.id === 'basket_mushroom') {
        this.performChatsuiAdd({ type: 'mushroom' }, pt.x, pt.y);
      } else if (hit.id === 'basket_pepper') {
        this.performChatsuiAdd({ type: 'pepper' }, pt.x, pt.y);
      } else if (hit.id === 'assemble_tray_center') {
        const sub = getChatsuiSubStep(this.state.chatsuiTray);
        if (sub === 'zucchini_150') {
          this.performChatsuiAdd({ type: 'zucchini' }, pt.x, pt.y);
        } else if (sub === 'sprouts_400') {
          this.performChatsuiAdd({ type: 'sprouts' }, pt.x, pt.y);
        } else if (sub === 'carrot_430') {
          this.performChatsuiAdd({ type: 'carrot' }, pt.x, pt.y);
        } else if (sub === 'mushrooms_4_5') {
          this.performChatsuiAdd({ type: 'mushroom' }, pt.x, pt.y);
        } else if (sub === 'peppers_top') {
          this.performChatsuiAdd({ type: 'pepper' }, pt.x, pt.y);
        }
      }
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    const pt = this.screenToLocal(e.clientX, e.clientY);
    const dx = pt.x - this.lastPointerX;
    const dy = pt.y - this.lastPointerY;
    this.pointerX = pt.x;
    this.pointerY = pt.y;
    this.lastPointerX = pt.x;
    this.lastPointerY = pt.y;

    if (this.screen !== 'playing' || !this.pointerDown) return;
    const dist = Math.hypot(dx, dy);
    const stage = this.state.stage;

    if (
      this.draggingWrap &&
      (stage === 'porotos_wrap' || stage === 'chatsui_wrap')
    ) {
      const { cy, scale } = this.getWorkspaceMetrics();
      const trayH = (stage === 'porotos_wrap' ? 230 : 255) * scale;
      const topY = cy - trayH / 2 - 12;
      const progress = (pt.y - topY) / (trayH + 24);
      if (progress > this.state.wrapProgress) {
        this.advanceWrap(progress, pt.x, pt.y);
      }
      return;
    }

    if (stage === 'porotos_chop' || stage.startsWith('chatsui_prep_')) {
      const hit = this.hitTest(pt.x, pt.y);
      if (hit && (hit.id === 'cut_zone' || hit.id === 'prep_zone')) {
        this.swipeAccum += dist;
        const threshold =
          this.pointerType === 'touch'
            ? stage === 'chatsui_prep_carrot_grate'
              ? 44
              : 58
            : stage === 'chatsui_prep_carrot_grate'
              ? 56
              : 76;
        if (this.swipeAccum >= threshold) {
          this.swipeAccum = 0;
          if (stage === 'porotos_chop') {
            this.performPorotoCut(pt.x, pt.y);
          } else {
            this.performChatsuiPrep(pt.x, pt.y);
          }
        }
      }
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.draggingTrayOnShelf && this.screen === 'playing') {
      const pt = this.screenToLocal(e.clientX, e.clientY);
      const hit = this.hitTest(pt.x, pt.y);
      if (hit?.id.startsWith('shelf_slot_')) {
        const idx = Number(hit.id.replace('shelf_slot_', ''));
        this.performArrangeShelf(idx, pt.x, pt.y);
      }
    }
    this.pointerDown = false;
    this.draggingWrap = false;
    this.draggingTrayOnShelf = false;
    this.swipeAccum = 0;
  };

  private findNextFreeCorner(): CornerSlot | null {
    const order: CornerSlot[] = ['tl', 'tr', 'br', 'bl'];
    for (const slot of order) {
      if (this.state.chatsuiTray.corners[slot] === null) return slot;
    }
    return null;
  }

  private findNextFreeShelfSlot(): number {
    for (let i = 0; i < this.state.traysTarget; i++) {
      if (!this.state.shelfTrays.some((t) => t.slotIndex === i)) return i;
    }
    return -1;
  }

  private selectCornerVeggieAndPlace(
    veggie: CornerVeggie,
    x: number,
    y: number
  ): void {
    const sub = getChatsuiSubStep(this.state.chatsuiTray);
    if (sub !== 'corners_300') {
      this.performChatsuiAdd({ type: 'corner', slot: 'tl', veggie }, x, y);
      return;
    }
    const nextFree = this.findNextFreeCorner();
    if (!nextFree) return;
    this.performChatsuiAdd({ type: 'corner', slot: nextFree, veggie }, x, y);
  }

  private performPorotoCut(x: number, y: number): void {
    const res = applyPorotoCut(this.state);
    this.state = res.next;
    this.hitstop = 0.04;
    this.dropBounce = 1;
    this.trauma = Math.min(1, this.trauma + 0.25);
    craftAudio.playChop(this.state.combo);
    this.spawnYarnBurst(x, y, res.beanFinished ? 14 : 8, '#6ba854', '#c9e0a6');
    this.spawnFloatingText(
      x,
      y - 18,
      res.beanFinished ? '¡Poroto picado!' : '+25',
      '#2d5a3d'
    );
    if (res.stageFinished) {
      craftAudio.playScaleMilestone();
    }
    this.callbacks.onStateChange(this.state);
  }

  private performPorotoPack(x: number, y: number): void {
    const res = applyPorotoPackRow(this.state);
    this.state = res.next;
    this.dropBounce = 1;
    craftAudio.playPlop(this.state.porotosPackedRows);
    this.spawnYarnBurst(x, y, 10, '#6ba854', '#eef5cf');
    this.spawnFloatingText(x, y - 16, '+35', '#2d5a3d');
    if (res.stageFinished) {
      craftAudio.playScaleMilestone();
    }
    this.callbacks.onStateChange(this.state);
  }

  private performChatsuiPrep(x: number, y: number): void {
    const prevStage = this.state.stage;
    const res = applyChatsuiPrepAction(this.state);
    this.state = res.next;
    this.hitstop = 0.035;
    this.dropBounce = 1;
    this.trauma = Math.min(1, this.trauma + 0.2);

    if (prevStage === 'chatsui_prep_carrot_peel') {
      craftAudio.playScrape(false);
      this.spawnYarnBurst(x, y, 10, '#f28524', '#d66c1c');
    } else if (prevStage === 'chatsui_prep_carrot_grate') {
      craftAudio.playScrape(true);
      this.spawnYarnBurst(x, y, 12, '#f5922f', '#faad4b');
    } else {
      craftAudio.playChop(this.state.combo);
      const color =
        prevStage === 'chatsui_prep_zucchini'
          ? '#3b7d42'
          : prevStage === 'chatsui_prep_pepper'
            ? '#cc3325'
            : '#f2e8d6';
      this.spawnYarnBurst(x, y, 11, color, '#faf4e6');
    }

    this.spawnFloatingText(
      x,
      y - 18,
      res.stepFinished ? '¡Listo!' : '+25',
      '#2d5a3d'
    );
    if (res.stepFinished) {
      craftAudio.playScaleMilestone();
    }
    this.callbacks.onStateChange(this.state);
  }

  private performChatsuiAdd(
    action: Parameters<typeof applyChatsuiIngredient>[1],
    x: number,
    y: number
  ): void {
    const prevSub = getChatsuiSubStep(this.state.chatsuiTray);
    const res = applyChatsuiIngredient(this.state, action);
    this.state = res.next;

    if (!res.accepted) {
      craftAudio.playHintBump();
      this.trauma = Math.min(1, this.trauma + 0.16);
      this.spawnFloatingText(x, y - 16, 'Sigue la receta', '#c83e2b');
      this.callbacks.onStateChange(this.state);
      return;
    }

    this.dropBounce = 1;
    const nextSub = getChatsuiSubStep(this.state.chatsuiTray);
    const grams = calculateChatsuiWeight(this.state.chatsuiTray);
    const colorMap: Record<string, [string, string]> = {
      zucchini: ['#336b3a', '#e8ebd3'],
      corner: ['#386e39', '#f2e8cf'],
      sprouts: ['#f8f5ea', '#e8d78b'],
      carrot: ['#f5922f', '#df6b16'],
      mushroom: ['#f2e8d6', '#7b6852'],
      pepper: ['#c92e20', '#ffe5d4'],
    };
    const [c1, c2] = colorMap[action.type] ?? ['#5c8a67', '#faf4e6'];

    this.spawnYarnBurst(x, y, 11, c1, c2);
    if (nextSub !== prevSub || res.trayReadyToWrap) {
      this.scaleFlash = 0.7;
      craftAudio.playScaleMilestone();
      this.spawnFloatingText(x, y - 22, `${grams} g ✓`, '#2d5a3d');
    } else {
      craftAudio.playPlop(this.state.combo);
      this.spawnFloatingText(x, y - 18, `${grams} g`, '#2d5a3d');
    }
    this.callbacks.onStateChange(this.state);
  }

  private advanceWrap(newProgress: number, x: number, y: number): void {
    const res = applyWrapProgress(this.state, newProgress);
    this.state = res.next;
    if (this.state.wrapProgress - this.lastCrinkleProgress >= 0.14) {
      this.lastCrinkleProgress = this.state.wrapProgress;
      craftAudio.playFilmCrinkle(this.state.wrapProgress);
    }
    if (res.wrapCompleted) {
      this.lastCrinkleProgress = 0;
      this.draggingWrap = false;
      this.dropBounce = 1;
      craftAudio.playScaleMilestone();
      this.spawnYarnBurst(x, y, 16, '#ffffff', '#c8e4f5');
      this.spawnFloatingText(x, y - 22, '¡Sellado!', '#2d5a3d');
    }
    this.callbacks.onStateChange(this.state);
  }

  private performArrangeShelf(slotIndex: number, x: number, y: number): void {
    const res = applyArrangeOnShelf(this.state, slotIndex);
    this.state = res.next;
    if (!res.accepted) {
      craftAudio.playHintBump();
      this.callbacks.onStateChange(this.state);
      return;
    }
    this.dropBounce = 1;
    craftAudio.playShelfPlace();
    if (this.state.mode === 'feria' && !res.shiftCompleted) {
      window.setTimeout(() => craftAudio.playCustomerBell(), 240);
    } else {
      craftAudio.playCoinClink();
    }
    this.spawnYarnBurst(x, y, 18, '#df7724', '#5c8a67');
    this.spawnFloatingText(x, y - 24, `+$${res.coinsAwarded}`, '#2d5a3d');
    this.callbacks.onStateChange(this.state);
    if (res.shiftCompleted) {
      craftAudio.playVictoryFanfare();
      this.callbacks.onShiftComplete(this.state);
    }
  }

  private spawnYarnBurst(
    x: number,
    y: number,
    count: number,
    colorA: string,
    colorB: string
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const ang = Math.random() * Math.PI * 2;
      const speed = 55 + Math.random() * 140;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(ang) * speed;
      p.vy = Math.sin(ang) * speed - 40;
      p.size = 4 + Math.random() * 5;
      p.color = i % 2 === 0 ? colorA : colorB;
      p.maxLife = 0.42 + Math.random() * 0.28;
      p.life = p.maxLife;
      p.rot = Math.random() * Math.PI * 2;
      p.vrot = (Math.random() - 0.5) * 9;
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string
  ): void {
    const ft = this.floatingTexts[this.textCursor];
    this.textCursor = (this.textCursor + 1) % TEXT_POOL_SIZE;
    ft.active = true;
    ft.x = x;
    ft.y = y;
    ft.text = text;
    ft.color = color;
    ft.maxLife = 0.85;
    ft.life = ft.maxLife;
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      // Stop-motion cadence (~15fps visual step feels authentic AND ultra light on mobile battery!)
      const minStep = this.stopMotionEnabled ? 0.045 : 0.016;
      if (rawDt < minStep) {
        this.rafId = requestAnimationFrame(tick);
        return;
      }
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private getVisualTime(): number {
    return this.stopMotionEnabled
      ? Math.floor(this.animTime * 12) / 12
      : this.animTime;
  }

  private getBounceScale(): { sx: number; sy: number } {
    if (this.dropBounce <= 0.02) return { sx: 1, sy: 1 };
    const b = this.stopMotionEnabled
      ? Math.round(this.dropBounce * 4) / 4
      : this.dropBounce;
    return {
      sx: 1 + b * 0.045,
      sy: 1 - b * 0.04,
    };
  }

  private update(dt: number): void {
    this.animTime += dt;
    this.trauma = Math.max(0, this.trauma - dt * 2.4);
    this.scaleFlash = Math.max(0, this.scaleFlash - dt * 1.6);
    this.dropBounce = Math.max(0, this.dropBounce - dt * 5.2);

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
    }

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    for (let i = 0; i < TEXT_POOL_SIZE; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) continue;
      ft.life -= dt;
      if (ft.life <= 0) {
        ft.active = false;
        continue;
      }
      ft.y -= 42 * dt;
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawWorkbenchBackground(ctx);

    if (this.screen === 'title') {
      ctx.restore();
      return;
    }

    const shakeMag = this.trauma * this.trauma * 7;
    if (shakeMag > 0.1) {
      ctx.translate(
        (Math.random() - 0.5) * shakeMag,
        (Math.random() - 0.5) * shakeMag
      );
    }

    this.hitRegions = [];
    const m = this.getWorkspaceMetrics();

    switch (this.state.stage) {
      case 'porotos_chop':
        this.renderPorotosChop(ctx, m.cx, m.cy, m.scale, m.isPortrait);
        break;
      case 'porotos_pack':
        this.renderPorotosPack(ctx, m.cx, m.cy, m.scale, m.isPortrait);
        break;
      case 'porotos_wrap':
        this.renderWrapStation(ctx, m.cx, m.cy, m.scale, 'porotos', m.isPortrait);
        break;
      case 'porotos_arrange':
        this.renderShelfStation(ctx, m.cx, m.cy, m.scale, m.isPortrait);
        break;
      case 'chatsui_prep_zucchini':
      case 'chatsui_prep_carrot_peel':
      case 'chatsui_prep_carrot_grate':
      case 'chatsui_prep_pepper':
      case 'chatsui_prep_mushroom':
        this.renderChatsuiPrep(ctx, m.cx, m.cy, m.scale, m.isPortrait);
        break;
      case 'chatsui_assemble':
        this.renderChatsuiAssemble(
          ctx,
          m.cx,
          m.cy,
          m.scale,
          m.isPortrait,
          m.topSafe
        );
        break;
      case 'chatsui_wrap':
        this.renderWrapStation(ctx, m.cx, m.cy, m.scale, 'chatsui', m.isPortrait);
        break;
      case 'chatsui_arrange':
        this.renderShelfStation(ctx, m.cx, m.cy, m.scale, m.isPortrait);
        break;
    }

    // Pooled wool fluff particles
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating score / gram / coin popups
    for (let i = 0; i < TEXT_POOL_SIZE; i++) {
      const ft = this.floatingTexts[i];
      if (!ft.active) continue;
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 18px "Fraunces", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#faf4e6';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawWorkbenchBackground(ctx: CanvasRenderingContext2D): void {
    if (this.bgCache) {
      ctx.drawImage(this.bgCache, 0, 0);
    } else {
      ctx.fillStyle = '#e8dcc3';
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }
  }

  private renderPorotosChop(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    isPortrait: boolean
  ): void {
    const boardScale = isPortrait ? scale * 0.78 : scale;
    const boardW = 460 * boardScale;
    const boardH = 260 * boardScale;
    const boardX = isPortrait ? cx : cx - 48 * scale;
    const boardY = isPortrait ? cy - 66 * scale : cy;
    const bounce = this.getBounceScale();

    drawCuttingBoard(ctx, boardX, boardY, boardW, boardH);

    ctx.save();
    ctx.translate(boardX + 10 * boardScale, boardY);
    ctx.scale(boardScale * bounce.sx, boardScale * bounce.sy);
    drawWholePoroto(ctx, 0, 0, 275, this.state.currentBeanCuts);
    ctx.restore();

    this.drawBoardProgressDots(
      ctx,
      boardX + 10 * boardScale,
      boardY + boardH / 2 - 26 * boardScale,
      this.state.beansSliced,
      this.state.beansTarget,
      `Porotos picados: ${this.state.beansSliced}/${this.state.beansTarget}`
    );

    this.hitRegions.push({
      id: 'cut_zone',
      x: boardX - boardW / 2,
      y: boardY - boardH / 2,
      w: boardW,
      h: boardH,
    });

    // Woven basket: right on desktop, cleanly centered below on mobile portrait
    const basketX = isPortrait ? cx : cx + 275 * scale;
    const basketY = isPortrait ? cy + 128 * scale : cy;
    const basketR = (isPortrait ? 58 : 64) * scale;

    drawWovenBasket(
      ctx,
      basketX,
      basketY,
      basketR,
      '#84a976',
      '#e9e0cb',
      `Picados (${this.state.beansSliced})`,
      false
    );
    ctx.save();
    ctx.translate(basketX, basketY);
    ctx.scale(scale * 0.52, scale * 0.52);
    for (let i = 0; i < this.state.beansSliced * 2; i++) {
      const ang = ((i * 37) % 90 - 45) * (Math.PI / 180);
      drawSlicedPorotoStrip(
        ctx,
        ((i % 3) - 1) * 14,
        (Math.floor(i / 3) - 1.5) * 11,
        118,
        13,
        ang
      );
    }
    ctx.restore();

    if (this.screen === 'playing' && this.pointerType !== 'touch') {
      drawCraftTool(ctx, this.pointerX + 26, this.pointerY - 8, 'knife', this.pointerDown);
    }
  }

  private renderPorotosPack(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    isPortrait: boolean
  ): void {
    const trayScale = isPortrait ? scale * 0.96 : scale;
    const trayW = 350 * trayScale;
    const trayH = 240 * trayScale;
    const trayX = isPortrait ? cx : cx + 58 * scale;
    const trayY = isPortrait ? cy - 58 * scale : cy;

    const basketX = isPortrait ? cx : cx - 230 * scale;
    const basketY = isPortrait ? cy + 148 * scale : cy;
    const basketR = (isPortrait ? 60 : 72) * scale;

    drawWovenBasket(
      ctx,
      basketX,
      basketY,
      basketR,
      '#84a976',
      '#e9e0cb',
      'Toca para poner porotos',
      true
    );
    ctx.save();
    ctx.translate(basketX, basketY);
    ctx.scale(scale * 0.58, scale * 0.58);
    for (let i = 0; i < 8; i++) {
      drawSlicedPorotoStrip(
        ctx,
        ((i % 3) - 1) * 12,
        (i - 3.5) * 10,
        122,
        13,
        ((i % 2) - 0.5) * 0.14
      );
    }
    ctx.restore();

    this.hitRegions.push({
      id: 'porotos_basket',
      x: basketX,
      y: basketY,
      w: 0,
      h: 0,
      radius: basketR + 18,
    });

    const bounce = this.getBounceScale();
    ctx.save();
    ctx.translate(trayX, trayY);
    ctx.scale(trayScale * bounce.sx, trayScale * bounce.sy);
    drawPlumavitTray(ctx, 0, 0, 350, 240);

    const usableH = 240 - 44;
    const rowH = usableH / POROTOS_PACK_ROWS;
    if (this.state.porotosPackedRows < POROTOS_PACK_ROWS) {
      const nextY =
        -usableH / 2 + rowH * this.state.porotosPackedRows + 4;
      drawRoundedRectPath(ctx, -(350 - 44) / 2, nextY, 350 - 44, rowH - 8, 10);
      ctx.fillStyle = 'rgba(107, 168, 84, 0.16)';
      ctx.fill();
      ctx.strokeStyle = '#4f9147';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    drawPorotosInTray(ctx, 0, 0, 350, 240, this.state.porotosPackedRows);
    ctx.restore();

    this.drawBoardProgressDots(
      ctx,
      trayX,
      trayY + trayH / 2 + 24 * scale,
      this.state.porotosPackedRows,
      POROTOS_PACK_ROWS,
      `Filas en bandeja (${this.state.porotosPackedRows}/${POROTOS_PACK_ROWS})`
    );

    this.hitRegions.push({
      id: 'pack_tray',
      x: trayX - trayW / 2,
      y: trayY - trayH / 2,
      w: trayW,
      h: trayH,
    });
  }

  private renderChatsuiPrep(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    isPortrait: boolean
  ): void {
    const boardScale = isPortrait ? scale * 0.78 : scale;
    const boardW = 480 * boardScale;
    const boardH = 290 * boardScale;
    drawCuttingBoard(ctx, cx, cy, boardW, boardH);

    const prog = this.state.prepStepProgress;
    const target = this.state.prepStepTarget;
    const bounce = this.getBounceScale();
    const vTime = this.getVisualTime();

    ctx.save();
    ctx.translate(cx + 10 * boardScale, cy);
    ctx.scale(boardScale * bounce.sx, boardScale * bounce.sy);

    if (this.state.stage === 'chatsui_prep_zucchini') {
      drawZucchiniPrep(ctx, 0, -4, prog, target);
    } else if (this.state.stage === 'chatsui_prep_carrot_peel') {
      drawCarrotPrep(ctx, 0, -4, prog / Math.max(1, target), 0);
    } else if (this.state.stage === 'chatsui_prep_carrot_grate') {
      drawBoxGrater(ctx, 56, -8, prog);
      const bob = Math.sin(vTime * 6) * 8;
      ctx.save();
      ctx.translate(-90, -14 + bob);
      ctx.rotate(0.28);
      drawCarrotPrep(ctx, 0, 0, 1, prog / Math.max(1, target));
      ctx.restore();
    } else if (this.state.stage === 'chatsui_prep_pepper') {
      drawBellPepperPrep(ctx, 0, -2, prog, target);
    } else if (this.state.stage === 'chatsui_prep_mushroom') {
      drawMushroomPrep(ctx, 0, 0, prog, target);
    }
    ctx.restore();

    const actionHint =
      this.state.stage === 'chatsui_prep_carrot_peel'
        ? `Desliza o toca para pelar (${prog}/${target})`
        : this.state.stage === 'chatsui_prep_carrot_grate'
          ? `Desliza o toca para rallar (${prog}/${target})`
          : `Desliza o toca para cortar (${prog}/${target})`;

    this.drawBoardProgressDots(
      ctx,
      cx + 8 * boardScale,
      cy + boardH / 2 - 26 * boardScale,
      prog,
      target,
      actionHint
    );

    this.hitRegions.push({
      id: 'prep_zone',
      x: cx - boardW / 2,
      y: cy - boardH / 2,
      w: boardW,
      h: boardH,
    });

    if (this.screen === 'playing' && this.pointerType !== 'touch') {
      const tool =
        this.state.stage === 'chatsui_prep_carrot_peel' ? 'peeler' : 'knife';
      if (this.state.stage !== 'chatsui_prep_carrot_grate') {
        drawCraftTool(ctx, this.pointerX + 26, this.pointerY - 8, tool, this.pointerDown);
      }
    }
  }

  private renderChatsuiAssemble(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    isPortrait: boolean,
    topSafe: number
  ): void {
    const tray = this.state.chatsuiTray;
    const subStep = getChatsuiSubStep(tray);
    const grams = calculateChatsuiWeight(tray);
    const targetLabel = getChatsuiTargetWeightLabel(subStep);
    const bounce = this.getBounceScale();

    const trayW = 286;
    const trayH = 256;
    const trayScale = isPortrait ? Math.min(scale * 0.92, (this.viewW - 70) / 340) : scale;
    const trayCy = isPortrait
      ? topSafe + (trayH * trayScale) / 2 + 24
      : cy - 18 * scale;

    // 1. Digital Scale + Plumavit Tray + Layered Amigurumi Chatsui Veggies
    ctx.save();
    ctx.translate(cx, trayCy);
    ctx.scale(trayScale, trayScale);
    drawDigitalScale(
      ctx,
      0,
      0,
      trayW,
      trayH,
      grams,
      targetLabel,
      this.scaleFlash > 0
    );
    ctx.scale(bounce.sx, bounce.sy);
    drawPlumavitTray(ctx, 0, 0, trayW, trayH);
    drawChatsuiContents(
      ctx,
      0,
      0,
      trayW,
      trayH,
      tray,
      subStep === 'corners_300'
    );
    ctx.restore();

    this.hitRegions.push({
      id: 'assemble_tray_center',
      x: cx - (trayW * trayScale) / 2,
      y: trayCy - (trayH * trayScale) / 2,
      w: trayW * trayScale,
      h: trayH * trayScale,
    });

    if (subStep === 'corners_300') {
      const innerW = (trayW - 34) * trayScale;
      const innerH = (trayH - 34) * trayScale;
      const corners: Array<{ slot: CornerSlot; x: number; y: number }> = [
        { slot: 'tl', x: cx - innerW * 0.34, y: trayCy - innerH * 0.33 },
        { slot: 'tr', x: cx + innerW * 0.34, y: trayCy - innerH * 0.33 },
        { slot: 'bl', x: cx - innerW * 0.34, y: trayCy + innerH * 0.33 },
        { slot: 'br', x: cx + innerW * 0.34, y: trayCy + innerH * 0.33 },
      ];
      for (const c of corners) {
        if (tray.corners[c.slot] === null) {
          this.hitRegions.push({
            id: `corner_${c.slot}`,
            x: c.x,
            y: c.y,
            w: 0,
            h: 0,
            radius: Math.max(30, 34 * trayScale),
          });
        }
      }
    }

    // 2. Ingredient Baskets: Horizontal flank on desktop, 2-row ergonomic thumb dock on mobile portrait!
    const mushHighlight =
      subStep === 'mushrooms_4_5' ||
      (subStep === 'peppers_top' &&
        tray.mushroomCount < CHATSUI_MUSHROOMS_MAX &&
        tray.pepperCount === 0);

    type BasketSpec = {
      id: string;
      x: number;
      y: number;
      r: number;
      rim: string;
      label: string;
      highlighted: boolean;
      selected?: boolean;
      drawContent: (s: number) => void;
    };

    const baskets: BasketSpec[] = [];

    if (isPortrait) {
      // Ergonomic bottom thumb-zone 2-row grid (4 top, 3 bottom)
      const scaleBottom = trayCy + (trayH * trayScale) / 2 + 66 * trayScale;
      const dockAvailH = Math.max(150, this.viewH - 76 - scaleBottom);
      const r = Math.min(34, Math.max(26, (this.viewW - 44) / 10.6));
      const row1Y = scaleBottom + Math.min(54, dockAvailH * 0.28);
      const row2Y = row1Y + Math.min(104, Math.max(82, dockAvailH * 0.48));
      const colStep4 = Math.min(92, (this.viewW - 24) / 4);
      const colStep3 = Math.min(112, (this.viewW - 32) / 3);
      const x4 = (idx: number) => cx + (idx - 1.5) * colStep4;
      const x3 = (idx: number) => cx + (idx - 1) * colStep3;

      baskets.push(
        {
          id: 'basket_zucchini',
          x: x4(0),
          y: row1Y,
          r,
          rim: '#4f7a68',
          label: 'Zapallo',
          highlighted: subStep === 'zucchini_150',
          drawContent: (s) => {
            drawZucchiniBaton(ctx, 0, -8, 56 * s, 12 * s, -0.15);
            drawZucchiniBaton(ctx, 0, 7, 56 * s, 12 * s, 0.12);
          },
        },
        {
          id: 'basket_broccoli',
          x: x4(1),
          y: row1Y,
          r,
          rim: '#5c8a67',
          label: 'Brócoli',
          highlighted: subStep === 'corners_300',
          selected:
            subStep === 'corners_300' && tray.selectedCornerVeggie === 'broccoli',
          drawContent: (s) => drawBroccoliFloret(ctx, 0, 2, 0.72 * s, 0),
        },
        {
          id: 'basket_cauliflower',
          x: x4(2),
          y: row1Y,
          r,
          rim: '#c7b089',
          label: 'Coliflor',
          highlighted: subStep === 'corners_300',
          selected:
            subStep === 'corners_300' &&
            tray.selectedCornerVeggie === 'cauliflower',
          drawContent: (s) => drawCauliflowerFloret(ctx, 0, 2, 0.72 * s, 0),
        },
        {
          id: 'basket_sprouts',
          x: x4(3),
          y: row1Y,
          r,
          rim: '#b89c72',
          label: 'D. Dragón',
          highlighted: subStep === 'sprouts_400',
          drawContent: (s) => {
            ctx.scale(0.42 * s, 0.42 * s);
            drawBeanSproutsHeap(ctx, 0, 0, 2);
          },
        },
        {
          id: 'basket_carrot',
          x: x3(0),
          y: row2Y,
          r,
          rim: '#df7724',
          label: 'Zanahoria',
          highlighted: subStep === 'carrot_430',
          drawContent: (s) => drawGratedCarrotHeap(ctx, 0, 0, 22 * s, 16),
        },
        {
          id: 'basket_mushroom',
          x: x3(1),
          y: row2Y,
          r,
          rim: '#8f7a62',
          label: `Champiñón (${tray.mushroomCount})`,
          highlighted: mushHighlight,
          drawContent: (s) => {
            drawMushroomSlice(ctx, -4, -3, 0.64 * s, -0.15);
            drawMushroomSlice(ctx, 6, 4, 0.64 * s, 0.14);
          },
        },
        {
          id: 'basket_pepper',
          x: x3(2),
          y: row2Y,
          r,
          rim: '#c83e2b',
          label: `Pimentón (${tray.pepperCount}/2)`,
          highlighted: subStep === 'peppers_top',
          drawContent: (s) => {
            drawPepperStrip(ctx, 0, -6, 44 * s, -0.12, false);
            drawPepperStrip(ctx, 0, 7, 42 * s, 0.14, true);
          },
        }
      );
    } else {
      const r = 42 * scale;
      const leftX = cx - (trayW / 2 + 120) * scale;
      const rightX1 = cx + (trayW / 2 + 114) * scale;
      const rightX2 = cx + (trayW / 2 + 232) * scale;
      const sprY = trayCy - 72 * scale;
      const mushY = trayCy + 72 * scale;

      baskets.push(
        {
          id: 'basket_zucchini',
          x: leftX,
          y: trayCy - 126 * scale,
          r,
          rim: '#4f7a68',
          label: 'Zapallo (+30g)',
          highlighted: subStep === 'zucchini_150',
          drawContent: (s) => {
            ctx.scale(0.64 * s, 0.64 * s);
            drawZucchiniBaton(ctx, 0, -10, 68, 15, -0.15);
            drawZucchiniBaton(ctx, 0, 8, 68, 15, 0.12);
          },
        },
        {
          id: 'basket_broccoli',
          x: leftX,
          y: trayCy + 2 * scale,
          r,
          rim: '#5c8a67',
          label: 'Brócoli',
          highlighted: subStep === 'corners_300',
          selected:
            subStep === 'corners_300' && tray.selectedCornerVeggie === 'broccoli',
          drawContent: (s) => drawBroccoliFloret(ctx, 0, 2, 0.9 * s, 0),
        },
        {
          id: 'basket_cauliflower',
          x: leftX,
          y: trayCy + 130 * scale,
          r,
          rim: '#c7b089',
          label: 'Coliflor',
          highlighted: subStep === 'corners_300',
          selected:
            subStep === 'corners_300' &&
            tray.selectedCornerVeggie === 'cauliflower',
          drawContent: (s) => drawCauliflowerFloret(ctx, 0, 2, 0.9 * s, 0),
        },
        {
          id: 'basket_sprouts',
          x: rightX1,
          y: sprY,
          r,
          rim: '#b89c72',
          label: 'D. Dragón (+25g)',
          highlighted: subStep === 'sprouts_400',
          drawContent: (s) => {
            ctx.scale(0.52 * s, 0.52 * s);
            drawBeanSproutsHeap(ctx, 0, 0, 2);
          },
        },
        {
          id: 'basket_carrot',
          x: rightX2,
          y: sprY,
          r,
          rim: '#df7724',
          label: 'Zanahoria (+10g)',
          highlighted: subStep === 'carrot_430',
          drawContent: (s) => {
            ctx.scale(0.64 * s, 0.64 * s);
            drawGratedCarrotHeap(ctx, 0, 0, 34, 24);
          },
        },
        {
          id: 'basket_mushroom',
          x: rightX1,
          y: mushY,
          r,
          rim: '#8f7a62',
          label: `Champiñón (${tray.mushroomCount}/${CHATSUI_MUSHROOMS_MIN}-${CHATSUI_MUSHROOMS_MAX})`,
          highlighted: mushHighlight,
          drawContent: (s) => {
            ctx.scale(0.88 * s, 0.88 * s);
            drawMushroomSlice(ctx, -6, -4, 0.85, -0.15);
            drawMushroomSlice(ctx, 8, 6, 0.85, 0.12);
          },
        },
        {
          id: 'basket_pepper',
          x: rightX2,
          y: mushY,
          r,
          rim: '#c83e2b',
          label: `Pimentón (${tray.pepperCount}/2)`,
          highlighted: subStep === 'peppers_top',
          drawContent: (s) => {
            ctx.scale(0.72 * s, 0.72 * s);
            drawPepperStrip(ctx, 0, -9, 62, -0.12, false);
            drawPepperStrip(ctx, 0, 9, 60, 0.14, true);
          },
        }
      );
    }

    for (const b of baskets) {
      drawWovenBasket(
        ctx,
        b.x,
        b.y,
        b.r,
        b.rim,
        '#ebe3ce',
        b.label,
        b.highlighted,
        b.selected
      );
      ctx.save();
      ctx.translate(b.x, b.y);
      b.drawContent(isPortrait ? 1 : scale);
      ctx.restore();
      this.hitRegions.push({
        id: b.id,
        x: b.x,
        y: b.y,
        w: 0,
        h: 0,
        radius: Math.max(b.r + 12, 34),
      });
    }
  }

  private renderWrapStation(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    trayType: 'porotos' | 'chatsui',
    isPortrait: boolean
  ): void {
    const trayW = trayType === 'porotos' ? 350 : 292;
    const trayH = trayType === 'porotos' ? 240 : 262;
    const wScale = isPortrait ? Math.min(scale * 0.96, (this.viewW - 44) / (trayW + 40)) : scale;
    // Dynamic sheen angle responds smoothly to live pointer/touch X!
    const glintShift = Math.max(-1, Math.min(1, (this.pointerX - cx) / Math.max(120, this.viewW * 0.35)));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(wScale, wScale);

    drawPlumavitTray(ctx, 0, 0, trayW, trayH);
    if (trayType === 'porotos') {
      drawPorotosInTray(ctx, 0, 0, trayW, trayH, POROTOS_PACK_ROWS);
    } else {
      drawChatsuiContents(ctx, 0, 0, trayW, trayH, this.state.chatsuiTray, false);
    }
    drawClingFilmOverlay(
      ctx,
      0,
      0,
      trayW,
      trayH,
      this.state.wrapProgress,
      true,
      glintShift
    );
    ctx.restore();

    this.hitRegions.push({
      id: 'wrap_zone',
      x: cx - (trayW * wScale) / 2 - 36,
      y: cy - (trayH * wScale) / 2 - 52,
      w: trayW * wScale + 72,
      h: trayH * wScale + 104,
    });
  }

  private renderShelfStation(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    isPortrait: boolean
  ): void {
    const slotCount = this.state.traysTarget;
    const activeTrayType = getActiveTrayType(this.state);
    const twoRows = slotCount > 3;
    const cols = twoRows ? Math.ceil(slotCount / 2) : Math.max(1, slotCount);
    const rows = twoRows ? 2 : 1;

    const baseShelfW = isPortrait
      ? cols >= 3
        ? 410
        : cols === 2
          ? 356
          : 260
      : cols >= 3
        ? 680
        : cols === 2
          ? 520
          : 340;
    const sScale = isPortrait
      ? Math.min(scale * 0.9, (this.viewW - 24) / (baseShelfW + 10))
      : scale;
    const shelfW = baseShelfW * sScale;
    const shelfH = (twoRows ? (isPortrait ? 270 : 316) : isPortrait ? 196 : 236) * sScale;
    const shelfY = cy + (twoRows ? (isPortrait ? 84 : 82) : isPortrait ? 70 : 68) * sScale;

    // 1. Display counter ("Mesón del Puesto Las LiLis")
    ctx.save();
    ctx.fillStyle = 'rgba(42, 28, 16, 0.24)';
    drawRoundedRectPath(
      ctx,
      cx - shelfW / 2 + 6,
      shelfY - shelfH / 2 + 10,
      shelfW,
      shelfH,
      24
    );
    ctx.fill();

    drawRoundedRectPath(
      ctx,
      cx - shelfW / 2,
      shelfY - shelfH / 2,
      shelfW,
      shelfH,
      22
    );
    fillKnittedShape(ctx, '#4f6d52', '#263b28', 3.2);

    ctx.fillStyle = '#faf4e6';
    ctx.font = `700 ${isPortrait ? 12.5 : 15}px "Fraunces", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.state.mode === 'feria'
        ? 'Mesón de Entregas — Toca un espacio libre'
        : 'Mesón Puesto Las LiLis — Elige un espacio',
      cx,
      shelfY - shelfH / 2 + 24 * sScale
    );
    ctx.restore();

    // 2. Render slots & previously ordered wrapped trays (supports 1..6 trays & mixed Feria orders)
    const headerH = 42 * sScale;
    const gridH = shelfH - headerH - 14 * sScale;
    const rowH = gridH / rows;
    const miniW = twoRows
      ? isPortrait
        ? cols >= 3
          ? 108
          : 132
        : 150
      : isPortrait
        ? cols >= 3
          ? 114
          : 140
        : 164;
    const miniH = twoRows
      ? isPortrait
        ? 86
        : 106
      : isPortrait
        ? cols >= 3
          ? 98
          : 120
        : 132;
    const vTime = this.getVisualTime();

    for (let i = 0; i < slotCount; i++) {
      const rowIdx = twoRows ? Math.floor(i / cols) : 0;
      const itemsInThisRow = twoRows
        ? rowIdx === 0
          ? cols
          : slotCount - cols
        : slotCount;
      const colIdx = twoRows ? i % cols : i;
      const rowSlotW = (shelfW - 32 * sScale) / Math.max(1, itemsInThisRow);
      const slotCx =
        cx - shelfW / 2 + 16 * sScale + rowSlotW * (colIdx + 0.5);
      const slotCy =
        shelfY - shelfH / 2 + headerH + rowH * (rowIdx + 0.5);
      const existing = this.state.shelfTrays.find((t) => t.slotIndex === i);

      if (existing) {
        ctx.save();
        ctx.translate(slotCx, slotCy);
        ctx.scale(sScale * 0.9, sScale * 0.9);
        drawPlumavitTray(ctx, 0, 0, miniW, miniH);
        if (existing.mode === 'porotos') {
          drawPorotosInTray(ctx, 0, 0, miniW, miniH, POROTOS_PACK_ROWS);
        } else {
          const mockTray: ChatsuiTrayState = {
            zucchiniCount: 5,
            corners: existing.corners ?? {
              tl: 'broccoli',
              tr: 'cauliflower',
              bl: 'cauliflower',
              br: 'broccoli',
            },
            sproutsCount: 4,
            carrotCount: 3,
            mushroomCount: existing.mushrooms ?? 4,
            pepperCount: 2,
            selectedCornerVeggie: 'broccoli',
          };
          ctx.save();
          ctx.scale(miniW / 286, miniH / 256);
          drawChatsuiContents(ctx, 0, 0, 286, 256, mockTray, false);
          ctx.restore();
        }
        drawClingFilmOverlay(ctx, 0, 0, miniW, miniH, 1, false, 0.2);
        ctx.restore();
      } else {
        const pulse = 0.72 + Math.sin(vTime * 4 + i) * 0.18;
        ctx.save();
        drawRoundedRectPath(
          ctx,
          slotCx - (miniW * sScale * 0.86) / 2,
          slotCy - (miniH * sScale * 0.86) / 2,
          miniW * sScale * 0.86,
          miniH * sScale * 0.86,
          14
        );
        ctx.fillStyle = `rgba(250, 244, 230, ${0.2 * pulse})`;
        ctx.fill();
        ctx.strokeStyle = '#faf4e6';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#faf4e6';
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Lugar ${i + 1}`, slotCx, slotCy);
        ctx.restore();

        this.hitRegions.push({
          id: `shelf_slot_${i}`,
          x: slotCx - (miniW * sScale) / 2,
          y: slotCy - (miniH * sScale) / 2,
          w: miniW * sScale,
          h: miniH * sScale,
        });
      }
    }

    // 3. Ready wrapped tray hovering above the counter
    const bob = Math.sin(vTime * 3.2) * 5;
    const trayPosX = this.draggingTrayOnShelf ? this.pointerX : cx;
    const trayPosY = this.draggingTrayOnShelf
      ? this.pointerY
      : cy - (twoRows ? (isPortrait ? 132 : 148) : isPortrait ? 116 : 134) * sScale + bob;

    ctx.save();
    ctx.translate(trayPosX, trayPosY);
    ctx.scale(sScale * 0.78, sScale * 0.78);
    const w = activeTrayType === 'porotos' ? 230 : 196;
    const h = activeTrayType === 'porotos' ? 156 : 176;
    drawPlumavitTray(ctx, 0, 0, w, h);
    if (activeTrayType === 'porotos') {
      drawPorotosInTray(ctx, 0, 0, w, h, POROTOS_PACK_ROWS);
    } else {
      ctx.save();
      ctx.scale(w / 286, h / 256);
      drawChatsuiContents(ctx, 0, 0, 286, 256, this.state.chatsuiTray, false);
      ctx.restore();
    }
    drawClingFilmOverlay(ctx, 0, 0, w, h, 1, false, -0.15);
    ctx.restore();

    this.hitRegions.push({
      id: 'floating_tray',
      x: trayPosX - (w * sScale * 0.78) / 2,
      y: trayPosY - (h * sScale * 0.78) / 2,
      w: w * sScale * 0.78,
      h: h * sScale * 0.78,
    });
  }

  private drawBoardProgressDots(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    current: number,
    total: number,
    caption: string
  ): void {
    ctx.save();
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#3d2a1b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption, cx, cy - 14);

    const spacing = 18;
    const startX = cx - ((total - 1) * spacing) / 2;
    for (let i = 0; i < total; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * spacing, cy + 6, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = i < current ? '#2d5a3d' : '#e8dcc3';
      ctx.fill();
      ctx.strokeStyle = '#5c4636';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }
}
