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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--dom-canvas)] px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex flex-col items-center">
        <div className="flex h-[220px] w-[220px] items-center justify-center rounded-2xl border-2 border-[var(--dom-border)] bg-[#FFFDF9] p-3 shadow-[0_12px_32px_rgba(92,36,12,0.22)] sm:h-[268px] sm:w-[268px]">
          <img
            src={`${BASE}assets/ui/loading-screen.webp`}
            alt="Loading Dom's Studio"
            className="pixelated h-full w-full object-contain"
          />
        </div>

        {/* Crisp Bayer Dither seam accent */}
        <div className="dom-bayer-seam mt-6 w-48 opacity-85" aria-hidden="true" />

        <p className="font-pixel mt-4 text-base font-bold tracking-wider text-[var(--dom-accent-strong)] sm:text-lg">
          {locale === 'vi'
            ? 'Đang mở cửa ngôi nhà nhỏ của Dom...'
            : "Opening Dom's cozy pixel studio..."}
        </p>

        <p className="mt-1 text-xs text-[var(--dom-ink-muted)]">
          Tiny dot... touch the story
        </p>
      </div>
    </div>
  );
}
