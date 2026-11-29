import { GAME_ASSETS } from '../game/assets';
import type { CharacterId } from '../game/types';

interface CharacterCompanionProps {
  character: CharacterId;
  mood: 'happy' | 'cheering' | 'hint';
  line: string;
}

export function CharacterCompanion({
  character,
  mood,
  line,
}: CharacterCompanionProps) {
  const isMarcelo = character === 'marcelo';
  const portraitSrc = isMarcelo
    ? GAME_ASSETS.marceloCrochet
    : GAME_ASSETS.liliCrochet;
  const name = isMarcelo ? 'Marcelo' : 'Lili';

  return (
    <aside
      aria-label={`Acompañante ${name}`}
      className="pointer-events-none fixed inset-x-2.5 bottom-2 z-20 flex items-center sm:inset-x-auto sm:bottom-4 sm:left-4 sm:max-w-[375px] sm:items-end sm:gap-2.5"
    >
      {/* Mobile Compact Slim Companion Bar (<= 56px tall to respect <= 15% mobile HUD budget) */}
      <div
        className={`felt-panel flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-1.5 sm:hidden ${
          mood === 'hint' ? 'border-[#c83e2b]' : ''
        }`}
      >
        <div
          className={`h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#bfa882] bg-[#f5ecd9] transition-transform duration-150 ${
            mood === 'cheering' ? '-translate-y-0.5 scale-[1.03]' : ''
          }`}
        >
          <img
            src={portraitSrc}
            alt={isMarcelo ? 'Marcelo tejido en crochet' : 'Lili tejida en crochet'}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="line-clamp-2 text-[11px] leading-snug text-[#332419]">
            <span className="font-display font-bold text-[#2d5a3d]">
              {name}:{' '}
            </span>
            {line}
          </p>
        </div>
      </div>

      {/* Desktop Portrait + Speech Plaque */}
      <div
        className={`relative hidden h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[#bfa882] bg-[#f5ecd9] shadow-md transition-transform duration-150 sm:block ${
          mood === 'cheering' ? '-translate-y-1 scale-[1.03]' : ''
        }`}
      >
        <img
          src={portraitSrc}
          alt={isMarcelo ? 'Marcelo tejido en crochet' : 'Lili tejida en crochet'}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>

      <div
        className={`felt-panel hidden rounded-2xl px-3.5 py-2.5 text-left sm:block ${
          mood === 'hint' ? 'border-[#c83e2b]' : ''
        }`}
      >
        <div className="mb-0.5 flex items-center gap-2 text-xs font-semibold text-[#5c4636]">
          <span className="font-display text-sm font-bold text-[#2d5a3d]">
            {name}
          </span>
          <span aria-hidden="true">·</span>
          <span>Puesto Las LiLis</span>
        </div>
        <p className="text-[13px] leading-snug text-[#332419]">{line}</p>
      </div>
    </aside>
  );
}
