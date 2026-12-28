import type { Locale } from '../types/content';
import type { StageOrigin } from './PixelDitherStage';

interface TitleScreenProps {
  locale: Locale;
  onStartGame: (origin?: StageOrigin) => void;
}

const BASE = import.meta.env.BASE_URL || '/';

/**
 * Artist-First Welcome Page (Dom UI & UX Bible v2.0):
 * - Full-bleed animated 1x pixel artwork (`welcome-bg.webp`, 129x99, 4 frames)
 *   with zero text covering the cat & window focal area.
 * - Single animated pixel Start button (`start-button.webp`, 56x20, 24 frames)
 *   centered horizontally and positioned slightly below center, leaving clean
 *   space for a future info popup.
 */
export function TitleScreen({ locale, onStartGame }: TitleScreenProps) {
  const handleStartClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.05, Math.min(0.95, (rect.left + rect.width / 2) / Math.max(1, window.innerWidth)));
    const y = Math.max(0.05, Math.min(0.95, (rect.top + rect.height / 2) / Math.max(1, window.innerHeight)));
    onStartGame({ x, y });
  };

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-end overflow-hidden bg-[#291209]">
      {/* Full-bleed crisp 1x animated Welcome Artwork */}
      <img
        src={`${BASE}assets/ui/welcome-bg.webp`}
        alt="Dom Pixel Art — Welcome Window"
        draggable={false}
        className="pixelated pointer-events-none fixed inset-0 h-full w-full object-cover object-[46%_46%] sm:object-[50%_76%]"
      />

      {/* Soft warm atmospheric bottom fade only so the START button stands out without dimming the cat */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#291209]/72 via-[#291209]/22 to-transparent"
      />

      {/* Larger START Button positioned lower below the cat + gentle inviting golden glow aura */}
      <div className="relative z-10 mb-[6.5dvh] flex flex-col items-center p-3 sm:mb-[2.5dvh]">
        <button
          id="btn-start-game"
          type="button"
          onClick={handleStartClick}
          aria-label={locale === 'vi' ? 'Bắt đầu vào nhà Dom' : 'Start Game'}
          className="dom-btn-shell group relative min-h-[80px] min-w-[224px] p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBB871] sm:min-h-[100px] sm:min-w-[280px]"
        >
          {/* Soft warm breathing golden aura behind the button */}
          <span
            aria-hidden="true"
            className="animate-start-aura pointer-events-none absolute -inset-5 rounded-full blur-xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255, 212, 112, 0.62) 0%, rgba(251, 184, 113, 0.28) 48%, transparent 74%)',
            }}
          />

          {/* Subtle inviting golden ripple ring */}
          <span
            aria-hidden="true"
            className="animate-start-ripple pointer-events-none absolute inset-1 rounded-2xl border-2 border-[#FFDF9E]/75"
          />

          <span className="dom-btn-face relative z-10 block">
            <img
              src={`${BASE}assets/ui/start-button.webp`}
              alt="START"
              draggable={false}
              className="pixelated block h-[80px] w-[224px] drop-shadow-[0_6px_0_rgba(41,18,9,0.85)] transition-[filter] duration-200 group-hover:drop-shadow-[0_0_18px_rgba(255,214,112,0.85)] sm:h-[100px] sm:w-[280px]"
            />
          </span>
        </button>
      </div>
    </main>
  );
}
