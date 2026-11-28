import { ChevronLeft, ChevronRight, Coins, Store } from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { getLevelConfig } from '../game/rules';
import type { CharacterId, GameMode } from '../game/types';

interface TitleScreenProps {
  selectedMode: GameMode;
  selectedCharacter: CharacterId;
  selectedLevel: number;
  unlockedLevels: Record<GameMode, number>;
  bestPorotos: number;
  bestChatsui: number;
  bestFeria: number;
  coins: number;
  onSelectMode: (mode: GameMode) => void;
  onSelectCharacter: (char: CharacterId) => void;
  onSelectLevel: (level: number) => void;
  onStart: () => void;
  onOpenShop: () => void;
}

export function TitleScreen({
  selectedMode,
  selectedCharacter,
  selectedLevel,
  unlockedLevels,
  bestPorotos,
  bestChatsui,
  bestFeria,
  coins,
  onSelectMode,
  onSelectCharacter,
  onSelectLevel,
  onStart,
  onOpenShop,
}: TitleScreenProps) {
  const bestForSelected =
    selectedMode === 'porotos'
      ? bestPorotos
      : selectedMode === 'chatsui'
        ? bestChatsui
        : bestFeria;
  const maxUnlocked = unlockedLevels[selectedMode] ?? 1;
  const activeCfg = getLevelConfig(selectedMode, selectedLevel);

  return (
    <main
      aria-label="Menú principal de Puesto Las LiLis"
      className="relative flex h-full w-full items-center overflow-x-hidden overflow-y-auto bg-[#ebe0c9]"
    >
      {/* Full-bleed handcrafted crochet market stall diorama */}
      <img
        src={GAME_ASSETS.puestoBg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-right"
      />

      {/* Mobile full-width warm linen scrim for rock-solid contrast on narrow screens */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 md:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(246,238,220,0.92) 0%, rgba(246,238,220,0.95) 68%, rgba(242,231,208,0.96) 100%)',
        }}
      />

      {/* Desktop asymmetric left-side scrim preserving the sunlit crochet stall on the right */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden md:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(246,238,220,0.96) 0%, rgba(246,238,220,0.92) 45%, rgba(246,238,220,0.34) 68%, rgba(51,36,25,0.08) 100%)',
        }}
      />

      {/* Asymmetric Left-Third Composition on desktop, clean stacked layout on mobile */}
      <div className="relative z-10 flex min-h-full w-full max-w-6xl flex-col justify-between px-4 py-4 sm:px-10 sm:py-7 lg:px-14">
        <div className="my-auto w-full max-w-[500px]">
          {/* Felt Medallion Emblem + Custom Stitched Title Lockup */}
          <div className="mb-4 flex items-center gap-3.5 sm:mb-5 sm:gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-[3px] border-[#cbb795] bg-[#f5ecd9] shadow-md sm:h-24 sm:w-24">
              <img
                src={GAME_ASSETS.logoWool}
                alt="Emblema tejido de Las LiLis"
                referrerPolicy="no-referrer"
                className="h-full w-full scale-[1.12] object-cover"
              />
            </div>

            <div className="min-w-0">
              <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-[#254b33] sm:text-4xl [text-wrap:balance]">
                Puesto Las LiLis
              </h1>
              <p className="mt-0.5 text-xs font-medium text-[#5c4636] sm:mt-1 sm:text-sm">
                Feria tejida en lana y crochet · Marcelo &amp; Lili
              </p>
            </div>
          </div>

          {/* Mode Selector (3 Modes: Porotos, Chatsui, Día de Feria) */}
          <div className="mb-3 sm:mb-3.5">
            <span className="mb-1.5 block text-xs font-semibold text-[#5c4636]">
              Modo de trabajo
            </span>
            <div
              role="group"
              aria-label="Seleccionar modo de juego"
              className="grid grid-cols-2 gap-2 sm:gap-2.5"
            >
              <button
                type="button"
                aria-pressed={selectedMode === 'porotos'}
                onClick={() => onSelectMode('porotos')}
                className={`min-h-[68px] cursor-pointer rounded-2xl border-2 px-3 py-2.5 text-left transition-transform duration-150 sm:px-3.5 sm:py-3 ${
                  selectedMode === 'porotos'
                    ? 'border-[#2d5a3d] bg-[#faf4e6] shadow-md'
                    : 'border-[#cbb795] bg-[#f5ecd9]/95 opacity-90 hover:opacity-100'
                }`}
              >
                <div className="flex items-baseline justify-between gap-1">
                  <div className="font-display text-[15px] font-bold leading-snug text-[#254b33] sm:text-base">
                    Porotos Verdes
                  </div>
                  <span className="font-mono-num text-[11px] font-bold text-[#6e5846]">
                    Nv.{unlockedLevels.porotos}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] leading-tight text-[#5c4636] sm:text-xs">
                  Picar · Embandejar · Envolver
                </div>
              </button>

              <button
                type="button"
                aria-pressed={selectedMode === 'chatsui'}
                onClick={() => onSelectMode('chatsui')}
                className={`min-h-[68px] cursor-pointer rounded-2xl border-2 px-3 py-2.5 text-left transition-transform duration-150 sm:px-3.5 sm:py-3 ${
                  selectedMode === 'chatsui'
                    ? 'border-[#2d5a3d] bg-[#faf4e6] shadow-md'
                    : 'border-[#cbb795] bg-[#f5ecd9]/95 opacity-90 hover:opacity-100'
                }`}
              >
                <div className="flex items-baseline justify-between gap-1">
                  <div className="font-display text-[15px] font-bold leading-snug text-[#254b33] sm:text-base">
                    Chatsui
                  </div>
                  <span className="font-mono-num text-[11px] font-bold text-[#6e5846]">
                    Nv.{unlockedLevels.chatsui}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] leading-tight text-[#5c4636] sm:text-xs">
                  Picar · Rallar · Balanza 430 g
                </div>
              </button>

              {/* Featured 3rd Mode: Día de Feria */}
              <button
                type="button"
                aria-pressed={selectedMode === 'feria'}
                onClick={() => onSelectMode('feria')}
                className={`col-span-2 flex min-h-[64px] cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left transition-transform duration-150 sm:py-3 ${
                  selectedMode === 'feria'
                    ? 'border-[#2d5a3d] bg-[#faf4e6] shadow-md'
                    : 'border-[#cbb795] bg-[#f5ecd9]/95 opacity-90 hover:opacity-100'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <div className="font-display text-[15px] font-bold leading-snug text-[#254b33] sm:text-base">
                      Día de Feria · Pedidos
                    </div>
                    <span className="font-mono-num text-[11px] font-bold text-[#6e5846]">
                      Nv.{unlockedLevels.feria}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] leading-tight text-[#5c4636] sm:text-xs">
                    Atiende a Doña Rosa y Don Pedro con dificultad progresiva
                  </div>
                </div>
                <div className="flex shrink-0 -space-x-2">
                  <img
                    src={GAME_ASSETS.rosaCrochet}
                    alt="Doña Rosa"
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full border-2 border-[#f5ecd9] object-cover shadow-sm"
                  />
                  <img
                    src={GAME_ASSETS.pedroCrochet}
                    alt="Don Pedro"
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full border-2 border-[#f5ecd9] object-cover shadow-sm"
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Progressive Level Selector Strip */}
          <div className="mb-3.5 flex items-center justify-between gap-2 rounded-2xl border border-[#cbb795] bg-[#f5ecd9]/95 px-3 py-2 sm:mb-4">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#254b33]">
                Nivel {selectedLevel} · {activeCfg.label}
              </div>
              <div className="truncate text-[11px] text-[#5c4636]">
                {activeCfg.summaryHint}
              </div>
            </div>

            {maxUnlocked > 1 && (
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label="Nivel anterior"
                  disabled={selectedLevel <= 1}
                  onClick={() => onSelectLevel(Math.max(1, selectedLevel - 1))}
                  className="felt-button-secondary flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-4 w-4 text-[#332419]" />
                </button>
                <span className="w-10 text-center font-mono-num text-xs font-bold text-[#332419]">
                  {selectedLevel}/{maxUnlocked}
                </span>
                <button
                  type="button"
                  aria-label="Nivel siguiente"
                  disabled={selectedLevel >= maxUnlocked}
                  onClick={() =>
                    onSelectLevel(Math.min(maxUnlocked, selectedLevel + 1))
                  }
                  className="felt-button-secondary flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronRight className="h-4 w-4 text-[#332419]" />
                </button>
              </div>
            )}
          </div>

          {/* Character Selector: Marcelo & Lili Crocheted Portraits */}
          <div className="mb-4 sm:mb-5">
            <span className="mb-1.5 block text-xs font-semibold text-[#5c4636]">
              Elige quién atiende el puesto
            </span>
            <div
              role="group"
              aria-label="Seleccionar personaje"
              className="grid grid-cols-2 gap-2 sm:gap-2.5"
            >
              <button
                type="button"
                aria-pressed={selectedCharacter === 'marcelo'}
                onClick={() => onSelectCharacter('marcelo')}
                className={`flex min-h-[62px] cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-2 text-left transition-transform duration-150 sm:gap-3 sm:p-2.5 ${
                  selectedCharacter === 'marcelo'
                    ? 'border-[#2d5a3d] bg-[#faf4e6] shadow-md'
                    : 'border-[#cbb795] bg-[#f5ecd9]/95 opacity-90 hover:opacity-100'
                }`}
              >
                <img
                  src={GAME_ASSETS.marceloCrochet}
                  alt="Marcelo tejido en crochet"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 rounded-xl border border-[#cbb795] object-cover sm:h-14 sm:w-14"
                />
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold leading-tight text-[#332419] sm:text-base">
                    Marcelo
                  </div>
                  <div className="mt-0.5 text-[11px] leading-tight text-[#5c4636] sm:text-xs">
                    Maestro del corte
                  </div>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={selectedCharacter === 'lili'}
                onClick={() => onSelectCharacter('lili')}
                className={`flex min-h-[62px] cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-2 text-left transition-transform duration-150 sm:gap-3 sm:p-2.5 ${
                  selectedCharacter === 'lili'
                    ? 'border-[#2d5a3d] bg-[#faf4e6] shadow-md'
                    : 'border-[#cbb795] bg-[#f5ecd9]/95 opacity-90 hover:opacity-100'
                }`}
              >
                <img
                  src={GAME_ASSETS.liliCrochet}
                  alt="Lili tejida en crochet"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 rounded-xl border border-[#cbb795] object-cover sm:h-14 sm:w-14"
                />
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold leading-tight text-[#332419] sm:text-base">
                    Lili
                  </div>
                  <div className="mt-0.5 text-[11px] leading-tight text-[#5c4636] sm:text-xs">
                    Reina del mesón
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Primary Start CTA + Taller del Puesto Button */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="felt-button-primary min-h-[48px] flex-1 cursor-pointer rounded-2xl px-6 py-3 font-display text-base font-bold tracking-wide whitespace-nowrap sm:flex-none sm:px-8 sm:text-lg"
            >
              Abrir Puesto · Nv. {selectedLevel}
            </button>

            <button
              type="button"
              data-testid="open-shop-btn"
              onClick={onOpenShop}
              className="felt-button-secondary flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold whitespace-nowrap"
            >
              <Store className="h-4 w-4 text-[#2d5a3d]" />
              <span>Taller</span>
              <span className="inline-flex items-center gap-0.5 font-mono-num text-[#9e4f11]">
                <Coins className="h-3.5 w-3.5" />${coins}
              </span>
            </button>
          </div>

          {bestForSelected > 0 && (
            <div className="mt-2 text-xs font-medium text-[#5c4636]">
              Mejor puntaje en este modo:{' '}
              <span className="font-mono-num font-bold text-[#254b33]">
                {bestForSelected}
              </span>
            </div>
          )}
        </div>

        {/* Single flat borderless control hint in bottom safe margin */}
        <p className="mt-4 text-[11px] font-medium text-[#5c4636] sm:text-xs">
          Toca o desliza para picar · Arrastra el papel film · Espacio acción rápida · P pausa
        </p>
      </div>
    </main>
  );
}
