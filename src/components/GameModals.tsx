import { ArrowRight, Check, Coins, Film, Sprout, Star, Store, X } from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { UPGRADE_CATALOG, type UpgradeKey } from '../game/rules';
import type {
  GameMode,
  MatTheme,
  RunSummary,
  ShopUpgrades,
} from '../game/types';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export function PauseModal({
  onResume,
  onRestart,
  onReturnTitle,
}: PauseModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#231910]/55 p-4"
    >
      <div className="felt-panel w-full max-w-sm rounded-3xl p-6 text-center">
        <h2
          id="pause-title"
          className="font-display text-2xl font-bold text-[#254b33]"
        >
          Puesto en Pausa
        </h2>
        <p className="mt-1 text-sm text-[#5c4636]">
          Tómate un respiro mientras ordenamos las lanas.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="felt-button-primary min-h-[46px] w-full cursor-pointer rounded-xl px-5 py-3 font-display text-base font-bold whitespace-nowrap"
          >
            Continuar
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="felt-button-secondary min-h-[44px] w-full cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
          >
            Reiniciar nivel
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="felt-button-secondary min-h-[44px] w-full cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
}

interface VictoryModalProps {
  summary: RunSummary;
  onNextLevel: () => void;
  onPlayAgain: () => void;
  onSwitchMode: (mode: GameMode) => void;
  onOpenShop: () => void;
  onReturnTitle: () => void;
}

export function VictoryModal({
  summary,
  onNextLevel,
  onPlayAgain,
  onSwitchMode,
  onOpenShop,
  onReturnTitle,
}: VictoryModalProps) {
  const otherMode: GameMode =
    summary.mode === 'porotos'
      ? 'chatsui'
      : summary.mode === 'chatsui'
        ? 'feria'
        : 'porotos';
  const otherModeLabel =
    otherMode === 'chatsui'
      ? 'Chatsui'
      : otherMode === 'feria'
        ? 'Día de Feria'
        : 'Porotos';

  const speakerIsMarcelo = summary.curiosity.speaker === 'marcelo';
  const speakerName = speakerIsMarcelo ? 'Marcelo' : 'Lili';
  const speakerPortrait = speakerIsMarcelo
    ? GAME_ASSETS.marceloCrochet
    : GAME_ASSETS.liliCrochet;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#231910]/60 p-3 sm:p-4"
    >
      <div className="felt-panel max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-3xl p-4 text-center sm:p-6">
        {/* Level Completion Title + Stars */}
        <div className="flex flex-col items-center">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6e5846]">
            Nivel {summary.level} · {summary.difficultyLabel}
          </div>
          <h2
            id="victory-title"
            className="mt-0.5 font-display text-2xl font-extrabold text-[#254b33]"
          >
            {summary.mode === 'feria'
              ? `¡Nivel ${summary.level} de Feria Listo!`
              : `¡Nivel ${summary.level} Completado!`}
          </h2>

          <div
            aria-label={`${summary.stars} de 3 estrellas`}
            className="mt-2 flex items-center justify-center gap-2"
          >
            {[1, 2, 3].map((idx) => (
              <Star
                key={idx}
                className={`h-6 w-6 sm:h-7 sm:w-7 ${
                  idx <= summary.stars
                    ? 'fill-[#df7724] text-[#9e4f11]'
                    : 'fill-[#e6dbc5] text-[#bfa882]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Marcelo or Lili Vegetable Curiosity Card */}
        <section
          data-testid="curiosity-card"
          aria-label={`Curiosidad de ${speakerName} sobre ${summary.curiosity.veggie}`}
          className="mt-3.5 flex items-start gap-3 rounded-2xl border-2 border-[#bfa882] bg-[#faf4e6] p-3 text-left shadow-sm sm:gap-3.5 sm:p-3.5"
        >
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#cbb795] bg-[#f5ecd9] shadow-sm sm:h-20 sm:w-20">
            <img
              src={speakerPortrait}
              alt={
                speakerIsMarcelo
                  ? 'Marcelo tejido en crochet contando una curiosidad'
                  : 'Lili tejida en crochet contando una curiosidad'
              }
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#2d5a3d] sm:text-xs">
              <Sprout className="h-3.5 w-3.5 shrink-0 text-[#2d5a3d]" />
              <span>Dato de {speakerName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#9e4f11]">{summary.curiosity.veggie}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#332419] sm:text-[13px]">
              “{summary.curiosity.fact}”
            </p>
          </div>
        </section>

        {/* 4 Tabular Mastery Metrics including Feria Coins */}
        <div className="mt-3.5 grid grid-cols-4 gap-1.5 rounded-2xl border border-[#d6c4a5] bg-[#f3ead6] p-2.5 sm:gap-2.5 sm:p-3">
          <div>
            <div className="text-[10px] font-semibold text-[#6e5846] sm:text-[11px]">
              Bandejas
            </div>
            <div className="font-mono-num text-base font-bold text-[#332419] sm:text-lg">
              {summary.traysCompleted}/{summary.traysTarget}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-[#6e5846] sm:text-[11px]">
              Precisión
            </div>
            <div className="font-mono-num text-base font-bold text-[#254b33] sm:text-lg">
              {summary.precisionPercent}%
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-[#6e5846] sm:text-[11px]">
              Monedas
            </div>
            <div className="font-mono-num text-base font-bold text-[#9e4f11] sm:text-lg">
              +${summary.coinsEarned}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-[#6e5846] sm:text-[11px]">
              Puntaje
            </div>
            <div className="font-mono-num text-base font-bold text-[#332419] sm:text-lg">
              {summary.score}
            </div>
          </div>
        </div>

        {/* Progressive Next Level Preview */}
        <div className="mt-2.5 text-[11px] font-medium text-[#5c4636] sm:text-xs">
          Siguiente desafío: <strong className="text-[#254b33]">{summary.nextLevelPreview}</strong>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            data-start="true"
            data-testid="next-level-btn"
            onClick={onNextLevel}
            className="felt-button-primary flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-base font-bold whitespace-nowrap"
          >
            <span>Siguiente Nivel (Nv. {summary.level + 1})</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={onPlayAgain}
              className="felt-button-secondary min-h-[44px] cursor-pointer rounded-xl px-2 py-2 text-xs font-semibold whitespace-nowrap sm:text-sm"
            >
              Repetir
            </button>
            <button
              type="button"
              onClick={onOpenShop}
              className="felt-button-secondary flex min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold whitespace-nowrap sm:text-sm"
            >
              <Store className="h-3.5 w-3.5 text-[#2d5a3d]" />
              <span>Taller</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode(otherMode)}
              className="felt-button-secondary min-h-[44px] cursor-pointer rounded-xl px-2 py-2 text-xs font-semibold whitespace-nowrap sm:text-sm"
            >
              {otherModeLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={onReturnTitle}
            className="felt-button-secondary min-h-[40px] w-full cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap sm:text-sm"
          >
            Menú principal
          </button>
        </div>
      </div>
    </div>
  );
}

interface ReferenceModalProps {
  trayType: 'porotos' | 'chatsui';
  onClose: () => void;
}

export function ReferenceModal({ trayType, onClose }: ReferenceModalProps) {
  const isChatsui = trayType === 'chatsui';
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ref-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#231910]/55 p-4"
    >
      <div className="felt-panel relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl p-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar referencia"
          className="felt-button-secondary absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl"
        >
          <X className="h-4 w-4 text-[#332419]" />
        </button>

        <h2
          id="ref-title"
          className="pr-10 font-display text-xl font-bold text-[#254b33]"
        >
          {isChatsui
            ? 'Receta Bandeja de Chatsui'
            : 'Referencia Porotos Verdes'}
        </h2>

        <div className="mt-3 overflow-hidden rounded-2xl border-2 border-[#cbb795] bg-[#e6dbc5]">
          <img
            src={isChatsui ? GAME_ASSETS.refChatsui : GAME_ASSETS.refPorotos}
            alt={
              isChatsui
                ? 'Foto de referencia de bandejas de Chatsui del Puesto Las LiLis'
                : 'Foto de referencia de bandejas de Porotos Verdes envueltos'
            }
            referrerPolicy="no-referrer"
            className="h-44 w-full object-cover sm:h-48"
          />
        </div>

        {isChatsui ? (
          <ol className="mt-3.5 space-y-1.5 text-xs leading-relaxed text-[#332419] sm:text-sm">
            <li>1. Base de zapallo italiano picado — 150 grs</li>
            <li>2. Brócoli y coliflor en las 4 esquinas — llegar a 300 grs</li>
            <li>3. Diente de dragón en el centro — +100 grs (400 grs)</li>
            <li>4. Zanahoria rallada encima — +30 grs (430 grs)</li>
            <li>5. Coronar con 4–5 láminas de champiñón y tiras de pimentón</li>
            <li>6. Envolver firme en papel film y ordenar en el mesón</li>
          </ol>
        ) : (
          <ol className="mt-3.5 space-y-1.5 text-xs leading-relaxed text-[#332419] sm:text-sm">
            <li>1. Picar los porotos verdes a lo largo en tiras parejas</li>
            <li>2. Acomodar las tiras ordenadas en la bandeja de plumavit</li>
            <li>3. Estirar el papel film para sellar bien la bandeja</li>
            <li>4. Dejar las bandejas ordenadas en el mesón del puesto</li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="felt-button-primary mt-4 min-h-[44px] w-full cursor-pointer rounded-xl px-4 py-2.5 font-display text-sm font-bold"
        >
          Volver al mesón
        </button>
      </div>
    </div>
  );
}

interface ShopModalProps {
  coins: number;
  upgrades: ShopUpgrades;
  onBuy: (key: UpgradeKey) => void;
  onSelectMat: (mat: MatTheme) => void;
  onToggleStopMotion: () => void;
  onClose: () => void;
}

export function ShopModal({
  coins,
  upgrades,
  onBuy,
  onSelectMat,
  onToggleStopMotion,
  onClose,
}: ShopModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231910]/60 p-3 sm:p-4"
    >
      <div className="felt-panel relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl p-5 sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar taller"
          className="felt-button-secondary absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl"
        >
          <X className="h-4 w-4 text-[#332419]" />
        </button>

        <div className="pr-12">
          <h2
            id="shop-title"
            className="font-display text-xl font-extrabold text-[#254b33] sm:text-2xl"
          >
            Taller del Puesto
          </h2>
          <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-[#5c4636] sm:text-sm">
            <span>Tus Monedas de Feria:</span>
            <span
              data-testid="shop-coins"
              className="inline-flex items-center gap-1 rounded-lg border border-[#d6c4a5] bg-[#f3ead6] px-2 py-0.5 font-mono-num text-sm font-bold text-[#9e4f11]"
            >
              <Coins className="h-3.5 w-3.5" />${coins}
            </span>
          </div>
        </div>

        {/* Upgrade Items */}
        <div className="mt-4 space-y-2.5">
          {UPGRADE_CATALOG.map((item) => {
            const owned = upgrades[item.key];
            const canAfford = coins >= item.cost;
            return (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[#d6c4a5] bg-[#f5ecd9] p-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-[#332419] sm:text-base">
                    {item.name}
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-[#5c4636]">
                    {item.description}
                  </p>
                </div>

                {owned ? (
                  <span className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#2d5a3d] bg-[#e5f0e7] px-3.5 py-2 text-xs font-bold text-[#254b33]">
                    <Check className="h-4 w-4" />
                    Equipado
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuy(item.key)}
                    className={`min-h-[44px] shrink-0 rounded-xl px-4 py-2 font-mono-num text-sm font-bold whitespace-nowrap transition-opacity ${
                      canAfford
                        ? 'felt-button-primary cursor-pointer'
                        : 'cursor-not-allowed border border-[#cbb795] bg-[#e6dbc5] text-[#7c6a57] opacity-80'
                    }`}
                  >
                    Comprar ${item.cost}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Tablecloth Switcher & Stop-Motion Style Setting */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-[#d6c4a5] bg-[#f3ead6] p-3.5 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 text-xs font-bold text-[#5c4636]">
              Mantel del mesón
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onSelectMat('oatmeal')}
                className={`min-h-[40px] cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-bold ${
                  upgrades.equippedMat === 'oatmeal'
                    ? 'border-[#2d5a3d] bg-[#faf4e6] text-[#254b33]'
                    : 'border-[#cbb795] bg-[#ebe0c9] text-[#5c4636]'
                }`}
              >
                Avena
              </button>
              <button
                type="button"
                disabled={!upgrades.sageMat}
                onClick={() => onSelectMat('sage')}
                className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-xs font-bold ${
                  !upgrades.sageMat
                    ? 'cursor-not-allowed border-[#d6c4a5] bg-[#e8decb] text-[#8d7b67]'
                    : upgrades.equippedMat === 'sage'
                      ? 'cursor-pointer border-[#2d5a3d] bg-[#e5f0e7] text-[#254b33]'
                      : 'cursor-pointer border-[#cbb795] bg-[#ebe0c9] text-[#5c4636]'
                }`}
              >
                {upgrades.sageMat ? 'Salvia' : 'Salvia ($180)'}
              </button>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#5c4636]">
              <Film className="h-3.5 w-3.5 text-[#2d5a3d]" />
              <span>Estilo Stop-Motion</span>
            </div>
            <button
              type="button"
              onClick={onToggleStopMotion}
              className={`min-h-[40px] w-full cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold ${
                upgrades.stopMotion
                  ? 'border-[#2d5a3d] bg-[#faf4e6] text-[#254b33]'
                  : 'border-[#cbb795] bg-[#ebe0c9] text-[#5c4636]'
              }`}
            >
              {upgrades.stopMotion
                ? 'Artesanal (13 fps · Activo)'
                : 'Fluido clásico (60 fps)'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="felt-button-primary mt-4 min-h-[44px] w-full cursor-pointer rounded-xl px-4 py-2.5 font-display text-sm font-bold"
        >
          Listo
        </button>
      </div>
    </div>
  );
}
