import type { Locale } from '../types/content';

interface LoadingScreenProps {
  locale: Locale;
}

const BASE = import.meta.env.BASE_URL || '/';

/**
 * Game-Style Loading Screen per Dom UI & UX Bible v2.0:
 * Uses Dom's animated 1x Xpider pixel artwork (`loading-screen.webp`) on warm
 * #02 Caramel Macchiato cacao canvas instead of a cold spinner.
 */
export function LoadingScreen({ locale }: LoadingScreenProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#3A1B0E] px-6 text-center"
      role="status"
      aria-live="polite"
    >
      {/* Warm cream parchment spotlight behind Xpider so dark leg outlines & grass read crisply */}
      <div className="relative flex flex-col items-center">
        <div
          className="flex h-[220px] w-[220px] items-center justify-center rounded-2xl border-2 border-[#7A3E24] bg-[#FFF3E6] p-3 shadow-[0_12px_36px_rgba(41,18,9,0.65)] sm:h-[268px] sm:w-[268px]"
        >
          <img
            src={`${BASE}assets/ui/loading-screen.webp`}
            alt="Loading Dom's Studio"
            className="pixelated h-full w-full object-contain"
          />
        </div>

        {/* Crisp Bayer Dither seam accent */}
        <div className="dom-bayer-seam mt-6 w-48 opacity-85" aria-hidden="true" />

        <p className="font-pixel mt-4 text-base tracking-wider text-[#FBB871] sm:text-lg">
          {locale === 'vi'
            ? 'Đang mở cửa ngôi nhà nhỏ của Dom...'
            : "Opening Dom's cozy pixel studio..."}
        </p>

        <p className="mt-1 text-xs text-[#D9B69E]">
          {locale === 'vi'
            ? 'Tiny dot... touch the story'
            : 'Tiny dot... touch the story'}
        </p>
      </div>
    </div>
  );
}
