import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { ArtworkCollection, Locale } from '../types/content';
import { artworkCollections } from '../data';
import { getArtworkImageUrl } from '../game/sprites/placeholderArt';
import { soundEngine } from '../audio/SoundEngine';
import {
  PixelDitherArtwork,
  PixelDitherBackdrop,
  resolveStagePalette,
  type StageOrigin,
} from './PixelDitherStage';

interface QuickGalleryProps {
  locale: Locale;
  onSelectCollection: (collection: ArtworkCollection) => void;
  onSwitchToGame: () => void;
}

/** Curated atmospheric backdrop tones harmonized with each pixel art series */
const GALLERY_BACKDROPS: Record<string, string> = {
  'sai-gon-tales': '#4B2C1B',
  'the-mam-ment': '#51311E',
  'trung-thu-vui-ky': '#53222A',
  'qua-o-cua-so': '#1F3349',
  'ran-an-task': '#1D3C2A',
  'ma-lon': '#2E214A',
  astrovert: '#1A2444',
  'ink-the-game': '#391F40',
};

export function QuickGallery({
  locale,
  onSelectCollection,
  onSwitchToGame,
}: QuickGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [origin, setOrigin] = useState<StageOrigin>({ x: 0.78, y: 0.5 });
  const railRef = useRef<HTMLDivElement | null>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const activeCollection = artworkCollections[selectedIndex] ?? artworkCollections[0];
  const activeCover = activeCollection.items[0];
  const activeImgUrl = getArtworkImageUrl(activeCover.proceduralKey, activeCover.src);

  const palette = useMemo(
    () =>
      resolveStagePalette(
        activeCollection.backdropColor || GALLERY_BACKDROPS[activeCollection.id],
        activeCollection.accentColor
      ),
    [activeCollection]
  );

  const syncScrollIndicators = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollUp(el.scrollTop > 6);
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 6);
  }, []);

  useEffect(() => {
    syncScrollIndicators();
    window.addEventListener('resize', syncScrollIndicators);
    return () => window.removeEventListener('resize', syncScrollIndicators);
  }, [syncScrollIndicators]);

  const handleSelectProject = useCallback(
    (idx: number, event?: React.MouseEvent<HTMLButtonElement>) => {
      if (idx === selectedIndex) return;
      if (event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const cx = (rect.left + rect.width / 2) / Math.max(1, window.innerWidth);
        const cy = (rect.top + rect.height / 2) / Math.max(1, window.innerHeight);
        setOrigin({
          x: Math.max(0.02, Math.min(0.98, cx)),
          y: Math.max(0.02, Math.min(0.98, cy)),
        });
      } else {
        setOrigin({ x: 0.78, y: 0.5 });
      }
      setSelectedIndex(idx);
      soundEngine.playChime();
    },
    [selectedIndex]
  );

  // Keyboard navigation (character-select feel on desktop)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'ArrowRight' || e.code === 'ArrowDown') {
        setSelectedIndex((prev) => (prev + 1) % artworkCollections.length);
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') {
        setSelectedIndex((prev) => (prev - 1 + artworkCollections.length) % artworkCollections.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const scrollRail = (delta: number) => {
    railRef.current?.scrollBy({ top: delta, behavior: 'smooth' });
  };

  return (
    <main className="relative min-h-dvh w-full overflow-x-hidden">
      {/* Full-viewport Bayer 4x4 Pixel Dithering Ripple Backdrop (3px fine grain, 1.1s calm wave) */}
      <PixelDitherBackdrop color={palette.bg} origin={origin} pixelSize={3} durationMs={1100} />

      {/* Frameless Foreground Stage */}
      <div
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col justify-between px-3 pb-6 pt-3.5 sm:px-7 sm:pb-8 sm:pt-5 lg:px-10"
        style={{ color: palette.ink }}
      >
        {/* Minimal Floating Header (leaves right clearance for fixed #hud-menu-btn) */}
        <header className="flex items-center justify-between gap-3 pr-14 sm:pr-16">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <button
              id="gallery-back-game-btn"
              type="button"
              onClick={onSwitchToGame}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold backdrop-blur-[2px] transition hover:scale-105 active:scale-95 sm:text-sm"
              style={{
                backgroundColor: palette.chipBg,
                color: palette.ink,
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{locale === 'vi' ? 'Về Game' : 'Back to RPG'}</span>
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-xs font-bold uppercase tracking-[0.2em] opacity-75">
                DOM GALLERY
              </span>
              <span className="opacity-40">•</span>
              <span className="font-mono-code text-xs font-semibold" style={{ color: palette.accent }}>
                {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                {String(artworkCollections.length).padStart(2, '0')}
              </span>
            </div>
          </div>

          <span className="font-mono-code text-xs font-semibold sm:hidden" style={{ color: palette.accent }}>
            {String(selectedIndex + 1).padStart(2, '0')} /{' '}
            {String(artworkCollections.length).padStart(2, '0')}
          </span>
        </header>

        {/* FRAMELESS 2-PART CHARACTER-SELECT STAGE */}
        <div className="my-auto flex flex-1 flex-col items-center justify-center gap-5 py-3 lg:grid lg:grid-cols-[minmax(0,1fr)_224px] lg:items-center lg:gap-8 lg:py-4">
          {/* LEFT (Desktop) / TOP (Mobile): Title ABOVE + Maximum-Size Uncropped Artwork */}
          <section className="flex w-full flex-col items-center justify-center text-center">
            {/* Project Title ABOVE Artwork (custom title image when provided, default font otherwise) */}
            <div className="mb-3 flex min-h-[44px] flex-col items-center justify-center sm:mb-4">
              {activeCollection.titleLogoSrc ? (
                <img
                  src={activeCollection.titleLogoSrc}
                  alt={activeCollection.title[locale]}
                  draggable={false}
                  className="pixelated max-h-14 w-auto object-contain sm:max-h-16"
                />
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <h1
                    className="text-2xl font-bold tracking-tight sm:text-4xl lg:text-[42px] lg:leading-tight"
                    style={{ color: palette.ink }}
                  >
                    {activeCollection.title[locale]}
                  </h1>
                  {activeCollection.status === 'coming_soon' && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        backgroundColor: palette.chipBg,
                        color: palette.accent,
                      }}
                    >
                      <Sparkles className="h-3 w-3" />
                      {locale === 'vi' ? 'Sắp ra mắt' : 'Coming Soon'}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Uncropped, Frameless Artwork Stage (Click to open Project Detail Popup) */}
            <button
              id="gallery-active-artwork"
              type="button"
              onClick={() => {
                soundEngine.playChime();
                onSelectCollection(activeCollection);
              }}
              aria-label={
                locale === 'vi'
                  ? `Xem chi tiết dự án ${activeCollection.title.vi}`
                  : `View details for ${activeCollection.title.en}`
              }
              className="group relative flex w-full cursor-pointer items-center justify-center focus:outline-none"
            >
              <PixelDitherArtwork
                src={activeImgUrl}
                alt={activeCollection.title[locale]}
                durationMs={900}
                className="h-[46dvh] max-h-[440px] w-full max-w-[94vw] transition-transform duration-200 group-hover:scale-[1.02] sm:h-[56dvh] sm:max-h-[540px] lg:h-[66dvh] lg:max-h-[620px] lg:max-w-[820px]"
              />
            </button>

            {/* Subtle click-for-detail invitation directly on backdrop */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playChime();
                onSelectCollection(activeCollection);
              }}
              className="mt-3 cursor-pointer text-xs font-semibold underline decoration-dotted underline-offset-4 transition hover:opacity-100 sm:mt-4 sm:text-sm"
              style={{ color: palette.accent }}
            >
              {locale === 'vi'
                ? 'Bấm vào tác phẩm để xem chi tiết'
                : 'Click artwork to open project details'}
            </button>
          </section>

          {/* RIGHT (Desktop: 2-Column Scrollable Rail, Scrollbar Hidden) / BOTTOM (Mobile: Uniform Circle Grid) */}
          <aside
            aria-label={locale === 'vi' ? 'Danh sách dự án' : 'Project Roster'}
            className="relative flex w-full flex-col items-center lg:h-[72dvh] lg:max-h-[620px] lg:justify-center"
          >
            {/* Subtle desktop up-scroll cue (only visible when scrolled down) */}
            {canScrollUp && (
              <button
                type="button"
                onClick={() => scrollRail(-180)}
                aria-label="Scroll projects up"
                className="mb-1 hidden h-7 w-7 cursor-pointer items-center justify-center rounded-full transition hover:scale-110 lg:flex"
                style={{ backgroundColor: palette.chipBg, color: palette.ink }}
              >
                <ChevronUp className="h-4 w-4" />
              </button>
            )}

            <div
              ref={railRef}
              onScroll={syncScrollIndicators}
              className="dom-no-scrollbar w-full overflow-x-visible lg:max-h-full lg:overflow-y-auto lg:px-3 lg:py-4"
            >
              <div className="grid grid-cols-4 place-items-center gap-3.5 sm:grid-cols-4 sm:gap-5 lg:grid-cols-2 lg:gap-5">
                {artworkCollections.map((col, idx) => {
                  const cover = col.items[0];
                  const thumbUrl = getArtworkImageUrl(cover.proceduralKey, cover.src);
                  const isSelected = idx === selectedIndex;
                  const thumbBg = col.backdropColor || GALLERY_BACKDROPS[col.id] || '#291209';

                  return (
                    <button
                      key={col.id}
                      type="button"
                      data-gallery-thumb={col.id}
                      onClick={(e) => handleSelectProject(idx, e)}
                      aria-label={col.title[locale]}
                      aria-pressed={isSelected}
                      title={col.title[locale]}
                      className={`group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-full transition-all duration-200 focus:outline-none sm:h-[74px] sm:w-[74px] lg:h-[82px] lg:w-[82px] ${
                        isSelected
                          ? 'z-10 scale-110 opacity-100'
                          : 'opacity-75 hover:scale-105 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: thumbBg,
                        boxShadow: isSelected
                          ? `0 0 0 3px ${palette.accent}, 0 10px 22px rgba(0,0,0,0.42)`
                          : '0 5px 14px rgba(0,0,0,0.32)',
                      }}
                    >
                      <img
                        src={thumbUrl}
                        alt={col.title[locale]}
                        draggable={false}
                        className={`pixelated h-full w-full object-cover ${
                          col.status === 'coming_soon' ? 'opacity-80' : ''
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subtle desktop down-scroll cue (only visible when more projects below) */}
            {canScrollDown && (
              <button
                type="button"
                onClick={() => scrollRail(180)}
                aria-label="Scroll projects down"
                className="mt-1 hidden h-7 w-7 cursor-pointer items-center justify-center rounded-full transition hover:scale-110 lg:flex"
                style={{ backgroundColor: palette.chipBg, color: palette.ink }}
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            )}
          </aside>
        </div>

        {/* Clean Minimal Footer Hint */}
        <footer className="hidden items-center justify-between text-[11px] opacity-65 sm:flex">
          <span>
            {locale === 'vi'
              ? 'Chọn vòng tròn để đổi tác phẩm • Dùng phím ← / →'
              : 'Pick a circle to switch works • Use ← / → keys'}
          </span>
          <span>{activeCollection.year}</span>
        </footer>
      </div>
    </main>
  );
}
