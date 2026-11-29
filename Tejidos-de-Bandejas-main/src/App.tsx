import { useCallback, useEffect, useRef, useState } from 'react';
import { CharacterCompanion } from './components/CharacterCompanion';
import { GameHud } from './components/GameHud';
import {
  PauseModal,
  ReferenceModal,
  ShopModal,
  VictoryModal,
} from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { craftAudio } from './game/audio';
import {
  computeRunSummary,
  createInitialGameState,
  DEFAULT_UPGRADES,
  getActiveTrayType,
  purchaseUpgrade,
  tickFeriaOrderTimer,
  type UpgradeKey,
} from './game/rules';
import type {
  CharacterId,
  GameMode,
  GameScreen,
  GameStateData,
  MatTheme,
  RunSummary,
  ShopUpgrades,
} from './game/types';
import { WorkbenchCanvasController } from './game/workbenchCanvas';

const BEST_STORAGE_KEY = 'las_lilis_best_scores_v2';
const WALLET_STORAGE_KEY = 'las_lilis_wallet_v2';
const UPGRADES_STORAGE_KEY = 'las_lilis_upgrades_v2';
const LEVELS_STORAGE_KEY = 'las_lilis_unlocked_levels_v1';

function loadBestScores(): Record<GameMode, number> {
  try {
    const raw = localStorage.getItem(BEST_STORAGE_KEY);
    if (!raw) return { porotos: 0, chatsui: 0, feria: 0 };
    const parsed = JSON.parse(raw) as Partial<Record<GameMode, number>>;
    return {
      porotos: Number(parsed.porotos) || 0,
      chatsui: Number(parsed.chatsui) || 0,
      feria: Number(parsed.feria) || 0,
    };
  } catch {
    return { porotos: 0, chatsui: 0, feria: 0 };
  }
}

function saveBestScore(mode: GameMode, score: number): Record<GameMode, number> {
  const prev = loadBestScores();
  const updated = { ...prev, [mode]: Math.max(prev[mode], score) };
  try {
    localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues in private mode
  }
  return updated;
}

function loadUnlockedLevels(): Record<GameMode, number> {
  try {
    const raw = localStorage.getItem(LEVELS_STORAGE_KEY);
    if (!raw) return { porotos: 1, chatsui: 1, feria: 1 };
    const parsed = JSON.parse(raw) as Partial<Record<GameMode, number>>;
    return {
      porotos: Math.max(1, Math.floor(Number(parsed.porotos) || 1)),
      chatsui: Math.max(1, Math.floor(Number(parsed.chatsui) || 1)),
      feria: Math.max(1, Math.floor(Number(parsed.feria) || 1)),
    };
  } catch {
    return { porotos: 1, chatsui: 1, feria: 1 };
  }
}

function saveUnlockedLevel(
  mode: GameMode,
  level: number
): Record<GameMode, number> {
  const prev = loadUnlockedLevels();
  const updated = {
    ...prev,
    [mode]: Math.max(prev[mode], Math.max(1, Math.floor(level))),
  };
  try {
    localStorage.setItem(LEVELS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues
  }
  return updated;
}

function loadWalletCoins(): number {
  try {
    const raw = localStorage.getItem(WALLET_STORAGE_KEY);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
  } catch {
    return 0;
  }
}

function saveWalletCoins(coins: number): void {
  try {
    localStorage.setItem(WALLET_STORAGE_KEY, String(Math.max(0, Math.floor(coins))));
  } catch {
    // Ignore storage issues
  }
}

function loadUpgrades(): ShopUpgrades {
  try {
    const raw = localStorage.getItem(UPGRADES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_UPGRADES };
    const parsed = JSON.parse(raw) as Partial<ShopUpgrades>;
    return {
      fastKnife: Boolean(parsed.fastKnife),
      turboScale: Boolean(parsed.turboScale),
      sageMat: Boolean(parsed.sageMat),
      equippedMat:
        parsed.equippedMat === 'sage' && parsed.sageMat ? 'sage' : 'oatmeal',
      stopMotion: parsed.stopMotion !== false,
    };
  } catch {
    return { ...DEFAULT_UPGRADES };
  }
}

function saveUpgrades(upgrades: ShopUpgrades): void {
  try {
    localStorage.setItem(UPGRADES_STORAGE_KEY, JSON.stringify(upgrades));
  } catch {
    // Ignore storage issues
  }
}

function readUrlBootParams(): {
  autostart: boolean;
  mode: GameMode;
  character: CharacterId;
  level: number | null;
} {
  if (typeof window === 'undefined') {
    return { autostart: false, mode: 'porotos', character: 'lili', level: null };
  }
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const modeParam = params.get('mode');
  const charParam = params.get('char');
  const lvParam = Number(params.get('level'));
  const mode: GameMode =
    modeParam === 'chatsui'
      ? 'chatsui'
      : modeParam === 'feria'
        ? 'feria'
        : 'porotos';
  return {
    autostart,
    mode,
    character: charParam === 'marcelo' ? 'marcelo' : 'lili',
    level: Number.isFinite(lvParam) && lvParam >= 1 ? Math.floor(lvParam) : null,
  };
}

export default function App() {
  const boot = useRef(readUrlBootParams()).current;
  const [bestScores, setBestScores] = useState<Record<GameMode, number>>(() =>
    loadBestScores()
  );
  const [unlockedLevels, setUnlockedLevels] = useState<Record<GameMode, number>>(
    () => loadUnlockedLevels()
  );
  const [coins, setCoins] = useState<number>(() => loadWalletCoins());
  const [upgrades, setUpgrades] = useState<ShopUpgrades>(() => loadUpgrades());
  const [selectedMode, setSelectedMode] = useState<GameMode>(boot.mode);
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterId>(
    boot.character
  );
  const [selectedLevel, setSelectedLevel] = useState<number>(
    () => boot.level ?? loadUnlockedLevels()[boot.mode]
  );
  const [screen, setScreen] = useState<GameScreen>(
    boot.autostart ? 'playing' : 'title'
  );
  const [gameState, setGameState] = useState<GameStateData>(() =>
    createInitialGameState(
      boot.mode,
      boot.character,
      loadBestScores()[boot.mode],
      loadUpgrades(),
      boot.level ?? loadUnlockedLevels()[boot.mode]
    )
  );
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [showReference, setShowReference] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [muted, setMuted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<WorkbenchCanvasController | null>(null);
  const stateRef = useRef<GameStateData>(gameState);
  stateRef.current = gameState;
  const screenRef = useRef<GameScreen>(screen);
  screenRef.current = screen;
  const upgradesRef = useRef<ShopUpgrades>(upgrades);
  upgradesRef.current = upgrades;

  // Keep document.body.dataset.state synced immediately
  useEffect(() => {
    document.body.dataset.state = screen;
    const effectiveScreen: GameScreen =
      showReference || showShop ? 'paused' : screen;
    controllerRef.current?.setScreen(effectiveScreen);
  }, [screen, showReference, showShop]);

  // Keep canvas mat theme and stop-motion cadence synced with upgrades
  useEffect(() => {
    controllerRef.current?.setMatTheme(upgrades.equippedMat);
    controllerRef.current?.setStopMotion(upgrades.stopMotion);
  }, [upgrades.equippedMat, upgrades.stopMotion]);

  // Mount Canvas2D engine once, completely decoupled from React re-renders
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctrl = new WorkbenchCanvasController(
      canvas,
      stateRef.current,
      {
        onStateChange: (next) => {
          stateRef.current = next;
          setGameState(next);
        },
        onShiftComplete: (finalState) => {
          const runSum = computeRunSummary(finalState);
          const updatedBest = saveBestScore(finalState.mode, runSum.score);
          const updatedLevels = saveUnlockedLevel(
            finalState.mode,
            finalState.level + 1
          );
          setBestScores(updatedBest);
          setUnlockedLevels(updatedLevels);
          setSelectedLevel(updatedLevels[finalState.mode]);
          setCoins((prev) => {
            const total = prev + runSum.coinsEarned;
            saveWalletCoins(total);
            return total;
          });
          setSummary(runSum);
          document.body.dataset.state = 'gameover';
          setScreen('gameover');
        },
      },
      upgradesRef.current.equippedMat,
      upgradesRef.current.stopMotion
    );
    ctrl.setScreen(screenRef.current);
    controllerRef.current = ctrl;

    return () => {
      ctrl.destroy();
      controllerRef.current = null;
    };
  }, []);

  // Gentle 1Hz shift & Día de Feria customer patience timer while actively playing
  useEffect(() => {
    if (screen !== 'playing' || showReference || showShop) return;
    const timer = window.setInterval(() => {
      setGameState((prev) => {
        let next: GameStateData = {
          ...prev,
          elapsedSeconds: prev.elapsedSeconds + 1,
        };
        if (next.mode === 'feria') {
          next = tickFeriaOrderTimer(next);
        }
        controllerRef.current?.setGameState(next);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, showReference, showShop]);

  const handleSelectMode = useCallback(
    (mode: GameMode) => {
      setSelectedMode(mode);
      setSelectedLevel(unlockedLevels[mode] ?? 1);
    },
    [unlockedLevels]
  );

  const startRun = useCallback(
    (modeOverride?: GameMode, charOverride?: CharacterId, levelOverride?: number) => {
      const m = modeOverride ?? selectedMode;
      const c = charOverride ?? selectedCharacter;
      const lv = Math.max(
        1,
        Math.floor(
          levelOverride ??
            (modeOverride && modeOverride !== selectedMode
              ? unlockedLevels[modeOverride] ?? 1
              : selectedLevel)
        )
      );
      const fresh = createInitialGameState(
        m,
        c,
        bestScores[m],
        upgradesRef.current,
        lv
      );
      setSelectedMode(m);
      setSelectedCharacter(c);
      setSelectedLevel(lv);
      setSummary(null);
      setShowReference(false);
      setShowShop(false);
      stateRef.current = fresh;
      setGameState(fresh);
      controllerRef.current?.setGameState(fresh);
      controllerRef.current?.clearInputs();
      controllerRef.current?.setScreen('playing');
      if (m === 'feria') {
        craftAudio.playCustomerBell();
      }
      document.body.dataset.state = 'playing';
      setScreen('playing');
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      canvasRef.current?.focus();
    },
    [bestScores, selectedCharacter, selectedLevel, selectedMode, unlockedLevels]
  );

  const handleToggleMute = useCallback(() => {
    setMuted(craftAudio.toggleMute());
  }, []);

  const handlePause = useCallback(() => {
    if (screenRef.current === 'playing') {
      setShowReference(false);
      document.body.dataset.state = 'paused';
      setScreen('paused');
    } else if (screenRef.current === 'paused') {
      document.body.dataset.state = 'playing';
      setScreen('playing');
    }
  }, []);

  const handleReturnTitle = useCallback(() => {
    setShowReference(false);
    setShowShop(false);
    setSummary(null);
    document.body.dataset.state = 'title';
    setScreen('title');
  }, []);

  const handleBuyUpgrade = useCallback(
    (key: UpgradeKey) => {
      const res = purchaseUpgrade(coins, upgrades, key);
      if (!res.ok) return;
      craftAudio.playCoinClink();
      setCoins(res.coins);
      saveWalletCoins(res.coins);
      setUpgrades(res.upgrades);
      saveUpgrades(res.upgrades);
    },
    [coins, upgrades]
  );

  const handleSelectMat = useCallback((mat: MatTheme) => {
    setUpgrades((prev) => {
      if (mat === 'sage' && !prev.sageMat) return prev;
      const next: ShopUpgrades = { ...prev, equippedMat: mat };
      saveUpgrades(next);
      return next;
    });
  }, []);

  const handleToggleStopMotion = useCallback(() => {
    setUpgrades((prev) => {
      const next: ShopUpgrades = { ...prev, stopMotion: !prev.stopMotion };
      saveUpgrades(next);
      return next;
    });
  }, []);

  // Global keyboard shortcuts (Title Enter/Space, Playing Space/Enter/P/Esc/R/M)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (showShop) {
        if (e.key === 'Escape') {
          setShowShop(false);
        }
        return;
      }

      if (screenRef.current === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startRun();
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
        return;
      }

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (showReference) {
          setShowReference(false);
          return;
        }
        if (screenRef.current === 'playing' || screenRef.current === 'paused') {
          e.preventDefault();
          handlePause();
        }
        return;
      }

      if (
        (e.key === 'r' || e.key === 'R') &&
        (screenRef.current === 'playing' || screenRef.current === 'paused')
      ) {
        e.preventDefault();
        startRun(stateRef.current.mode, stateRef.current.character, stateRef.current.level);
        return;
      }

      if (
        screenRef.current === 'playing' &&
        !showReference &&
        (e.key === ' ' || e.key === 'Enter')
      ) {
        e.preventDefault();
        controllerRef.current?.triggerPrimaryAction();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePause, handleToggleMute, showReference, showShop, startRun]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#e8dcc3]">
      {/* Isolated full-bleed Canvas2D knitted workbench */}
      <div className="absolute inset-0">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          data-testid="workbench-canvas"
          aria-label="Mesón interactivo del Puesto Las LiLis"
          className="block h-full w-full outline-none"
        />
      </div>

      {/* Title Screen */}
      {screen === 'title' && (
        <div className="relative z-30 h-full w-full">
          <TitleScreen
            selectedMode={selectedMode}
            selectedCharacter={selectedCharacter}
            selectedLevel={selectedLevel}
            unlockedLevels={unlockedLevels}
            bestPorotos={bestScores.porotos}
            bestChatsui={bestScores.chatsui}
            bestFeria={bestScores.feria}
            coins={coins}
            onSelectMode={handleSelectMode}
            onSelectCharacter={setSelectedCharacter}
            onSelectLevel={setSelectedLevel}
            onStart={() => startRun()}
            onOpenShop={() => setShowShop(true)}
          />
        </div>
      )}

      {/* Active Playing HUD + Character Companion */}
      {screen !== 'title' && (
        <>
          <GameHud
            state={gameState}
            muted={muted}
            onToggleMute={handleToggleMute}
            onPause={handlePause}
            onRestart={() =>
              startRun(gameState.mode, gameState.character, gameState.level)
            }
            onShowReference={() => setShowReference(true)}
            onReturnTitle={handleReturnTitle}
          />
          <CharacterCompanion
            character={gameState.character}
            mood={gameState.companionMood}
            line={gameState.companionLine}
          />
        </>
      )}

      {/* Pause Modal */}
      {screen === 'paused' && (
        <PauseModal
          onResume={() => {
            document.body.dataset.state = 'playing';
            setScreen('playing');
          }}
          onRestart={() =>
            startRun(gameState.mode, gameState.character, gameState.level)
          }
          onReturnTitle={handleReturnTitle}
        />
      )}

      {/* Victory / Post-Level Marcelo or Lili Curiosity Modal */}
      {screen === 'gameover' && summary && (
        <VictoryModal
          summary={summary}
          onNextLevel={() =>
            startRun(summary.mode, summary.character, summary.level + 1)
          }
          onPlayAgain={() =>
            startRun(summary.mode, summary.character, summary.level)
          }
          onSwitchMode={(otherMode) => startRun(otherMode)}
          onOpenShop={() => setShowShop(true)}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {/* Real-stall photo Reference Modal */}
      {showReference && (
        <ReferenceModal
          trayType={getActiveTrayType(gameState)}
          onClose={() => setShowReference(false)}
        />
      )}

      {/* Taller del Puesto (Upgrades, Tablecloth & Stop-Motion Settings) */}
      {showShop && (
        <ShopModal
          coins={coins}
          upgrades={upgrades}
          onBuy={handleBuyUpgrade}
          onSelectMat={handleSelectMat}
          onToggleStopMotion={handleToggleStopMotion}
          onClose={() => setShowShop(false)}
        />
      )}
    </div>
  );
}
