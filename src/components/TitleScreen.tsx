import type { Locale } from '../types/content';

interface TitleScreenProps {
  locale: Locale;
  onStartGame: () => void;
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
  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-end overflow-hidden bg-[#291209]">
      {/* Full-bleed crisp 1x animated Welcome Artwork */}
      <img
        src={`${BASE}assets/ui/welcome-bg.webp`}
        alt="Dom Pixel Art — Welcome Window"
        draggable={false}
        className="pixelated pointer-events-none fixed inset-0 h-full w-full object-cover object-[46%_50%] sm:object-[50%_72%]"
      />

      {/* Soft warm atmospheric bottom fade only so the START button stands out without dimming the cat */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#291209]/70 via-[#291209]/20 to-transparent"
      />

      {/* Single START Button: centered horizontally, resting cleanly below the cat on the lower sill/wall */}
      <div className="relative z-10 mb-[15dvh] flex flex-col items-center p-2 sm:mb-[4.5dvh]">
        <button
          id="btn-start-game"
          type="button"
          onClick={onStartGame}
          aria-label={locale === 'vi' ? 'Bắt đầu vào nhà Dom' : 'Start Game'}
          className="dom-btn-shell min-h-[60px] min-w-[168px] p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBB871]"
        >
          <span className="dom-btn-face block">
            <img
              src={`${BASE}assets/ui/start-button.webp`}
              alt="START"
              draggable={false}
              className="pixelated block h-[60px] w-[168px] drop-shadow-[0_6px_0_rgba(41,18,9,0.85)] sm:h-[68px] sm:w-[190px]"
            />
          </span>
        </button>
      </div>
    </main>
  );
}
