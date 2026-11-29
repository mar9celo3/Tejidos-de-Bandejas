import {
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  BookOpen,
  Home,
  Coins,
  Clock,
} from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { getActiveFeriaOrder, getStageTitle } from '../game/rules';
import type { GameStateData } from '../game/types';

interface GameHudProps {
  state: GameStateData;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onShowReference: () => void;
  onReturnTitle: () => void;
}

export function GameHud({
  state,
  muted,
  onToggleMute,
  onPause,
  onRestart,
  onShowReference,
  onReturnTitle,
}: GameHudProps) {
  const modeLabel =
    state.mode === 'porotos'
      ? 'Porotos Verdes'
      : state.mode === 'chatsui'
        ? 'Chatsui'
        : 'Día de Feria';
  const stageTitle = getStageTitle(state.stage, state.chatsuiTray);
  const activeOrder = getActiveFeriaOrder(state);

  const orderPct = activeOrder
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(
            (activeOrder.timeRemainingSeconds / activeOrder.timeLimitSeconds) *
              100
          )
        )
      )
    : 100;

  const timerBarColor =
    orderPct > 45
      ? 'bg-[#2d5a3d]'
      : orderPct > 20
        ? 'bg-[#df7724]'
        : 'bg-[#c83e2b]';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1.5 px-2.5 pt-2 sm:gap-2 sm:px-5 sm:pt-3.5">
      {/* Primary Top Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left World-Matched Stitched Status Plaque */}
        <div className="felt-panel pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-2xl px-3 py-1.5 sm:gap-4 sm:px-4 sm:py-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#5c4636] sm:text-[11px]">
              <span className="truncate">{modeLabel}</span>
              <span aria-hidden="true">·</span>
              <span
                data-testid="hud-level"
                className="font-mono-num shrink-0 font-bold text-[#2d5a3d]"
              >
                Nv.{state.level}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num shrink-0">
                {state.traysCompleted}/{state.traysTarget}
              </span>
            </div>
            <div className="truncate font-display text-sm font-bold leading-tight text-[#2d5a3d] sm:text-lg">
              {stageTitle}
            </div>
          </div>

          <div
            className="h-7 w-px shrink-0 bg-[#cbb795]"
            aria-hidden="true"
          />

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
            <div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-[#6e5846] sm:text-[10px]">
                Puntos
              </div>
              <div
                data-testid="hud-score"
                className="font-mono-num text-sm font-bold leading-none text-[#332419] sm:text-lg"
              >
                {Math.round(state.score)}
              </div>
            </div>

            {state.coinsEarned > 0 && (
              <div className="hidden sm:block">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6e5846]">
                  Monedas
                </div>
                <div className="flex items-center gap-0.5 font-mono-num text-base font-bold leading-none text-[#9e4f11]">
                  <Coins className="h-3.5 w-3.5" />+${state.coinsEarned}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Top-Right Ergonomic Utility Controls (>=44px on mobile) */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onShowReference();
            }}
            aria-label="Ver referencia de bandejas"
            title="Ver referencia de bandejas"
            className="felt-button-secondary flex h-11 w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 sm:h-10 sm:w-auto sm:px-3"
          >
            <BookOpen className="h-4 w-4 text-[#2d5a3d]" />
            <span className="hidden sm:inline">Referencia</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            title={muted ? 'Activar sonido (M)' : 'Silenciar (M)'}
            className="felt-button-secondary flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl shrink-0 sm:h-10 sm:w-10"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-[#c83e2b]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#2d5a3d]" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            aria-label="Reiniciar turno"
            title="Reiniciar (R)"
            className="felt-button-secondary hidden h-10 w-10 cursor-pointer items-center justify-center rounded-xl shrink-0 sm:flex"
          >
            <RotateCcw className="h-4 w-4 text-[#332419]" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pausar juego"
            title="Pausar (P)"
            className="felt-button-secondary flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl shrink-0 sm:h-10 sm:w-10"
          >
            <Pause className="h-4 w-4 text-[#332419]" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onReturnTitle();
            }}
            aria-label="Volver al menú principal"
            title="Menú principal"
            className="felt-button-secondary hidden h-10 w-10 cursor-pointer items-center justify-center rounded-xl shrink-0 sm:flex"
          >
            <Home className="h-4 w-4 text-[#332419]" />
          </button>
        </div>
      </div>

      {/* Día de Feria Compact Customer Order Strip */}
      {activeOrder && (
        <div
          data-testid="feria-order-banner"
          className="felt-panel pointer-events-auto flex w-full max-w-[440px] items-center gap-2.5 self-start rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2"
        >
          <img
            src={
              activeOrder.customerId === 'rosa'
                ? GAME_ASSETS.rosaCrochet
                : GAME_ASSETS.pedroCrochet
            }
            alt={activeOrder.customerName}
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-full border-2 border-[#cbb795] object-cover sm:h-10 sm:w-10"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-display font-bold text-[#332419]">
                {activeOrder.customerName}{' '}
                <span className="font-sans font-semibold text-[#2d5a3d]">
                  ·{' '}
                  {activeOrder.requestedTray === 'porotos'
                    ? 'Porotos Verdes'
                    : 'Bandeja Chatsui'}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-mono-num text-[11px] font-bold text-[#5c4636]">
                <Clock className="h-3 w-3 text-[#2d5a3d]" />
                {activeOrder.timeRemainingSeconds}s
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#e2d4b7]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${timerBarColor}`}
                style={{ width: `${orderPct}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
