import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import type { Locale, MerchItem, ShopCategory } from '../types/content';
import { merchItems } from '../data';
import { getArtworkImageUrl } from '../game/sprites/placeholderArt';
import { soundEngine } from '../audio/SoundEngine';
import {
  PixelDitherArtwork,
  PixelDitherBackdrop,
  resolveStagePalette,
  type StageOrigin,
} from './PixelDitherStage';

interface ShopPageProps {
  locale: Locale;
  initialItemId?: string;
  onSelectItem: (item: MerchItem) => void;
  onSwitchToGame: () => void;
}

type FilterCategory = 'all' | ShopCategory;

const CATEGORY_TABS: Array<{ id: FilterCategory; label: { vi: string; en: string } }> = [
  { id: 'all', label: { vi: 'Tất cả', en: 'All' } },
  { id: 'merch', label: { vi: 'Merchandise', en: 'Merchandise' } },
  { id: 'commission', label: { vi: 'Commission', en: 'Commission' } },
  { id: 'collab', label: { vi: 'Collaboration', en: 'Collaboration' } },
];

const CATEGORY_SHORT_TAG: Record<ShopCategory, string> = {
  merch: 'MERCH',
  commission: 'COMM',
  collab: 'COLLAB',
};

export function ShopPage({
  locale,
  initialItemId,
  onSelectItem,
  onSwitchToGame,
}: ShopPageProps) {
  const [filter, setFilter] = useState<FilterCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(
    initialItemId || merchItems[0]?.id || ''
  );
  const [origin, setOrigin] = useState<StageOrigin>({ x: 0.78, y: 0.5 });
  const railRef = useRef<HTMLDivElement | null>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  useEffect(() => {
    if (initialItemId) {
      setFilter('all');
      setSelectedId(initialItemId);
    }
  }, [initialItemId]);

  const visibleItems = useMemo(() => {
    if (filter === 'all') return merchItems;
    return merchItems.filter((item) => (item.category || 'merch') === filter);
  }, [filter]);

  const activeItem = useMemo(() => {
    return visibleItems.find((i) => i.id === selectedId) ?? visibleItems[0] ?? merchItems[0];
  }, [visibleItems, selectedId]);

  const activeImgUrl = getArtworkImageUrl(activeItem.proceduralKey, activeItem.src);
  const activeCat: ShopCategory = activeItem.category || 'merch';

  const palette = useMemo(
    () => resolveStagePalette(activeItem.backdropColor, activeItem.accentColor || '#FBB871'),
    [activeItem]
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
  }, [syncScrollIndicators, visibleItems.length]);

  const updateOriginFromEvent = (event?: React.MouseEvent<HTMLButtonElement>) => {
    if (!event) {
      setOrigin({ x: 0.78, y: 0.5 });
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const cx = (rect.left + rect.width / 2) / Math.max(1, window.innerWidth);
    const cy = (rect.top + rect.height / 2) / Math.max(1, window.innerHeight);
    setOrigin({
      x: Math.max(0.02, Math.min(0.98, cx)),
      y: Math.max(0.02, Math.min(0.98, cy)),
    });
  };

  const handleSelectItem = (item: MerchItem, event?: React.MouseEvent<HTMLButtonElement>) => {
    if (item.id === activeItem.id) return;
    updateOriginFromEvent(event);
    setSelectedId(item.id);
    soundEngine.playChime();
  };

  const handleFilterChange = (
    nextFilter: FilterCategory,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (nextFilter === filter) return;
    updateOriginFromEvent(event);
    setFilter(nextFilter);
    const nextList =
      nextFilter === 'all'
        ? merchItems
        : merchItems.filter((item) => (item.category || 'merch') === nextFilter);
    if (nextList[0]) setSelectedId(nextList[0].id);
    soundEngine.playChime();
  };

  // Keyboard navigation across Shop stages
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (visibleItems.length <= 1) return;
      const curIdx = visibleItems.findIndex((i) => i.id === activeItem.id);
      if (e.code === 'ArrowRight' || e.code === 'ArrowDown') {
        const next = visibleItems[(curIdx + 1) % visibleItems.length];
        if (next) setSelectedId(next.id);
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') {
        const prev = visibleItems[(curIdx - 1 + visibleItems.length) % visibleItems.length];
        if (prev) setSelectedId(prev.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visibleItems, activeItem.id]);

  const scrollRail = (delta: number) => {
    railRef.current?.scrollBy({ top: delta, behavior: 'smooth' });
  };

  return (
    <main className="relative min-h-dvh w-full overflow-x-hidden">
      {/* Full-viewport Bayer 4x4 Pixel Dithering Ripple Backdrop */}
      <PixelDitherBackdrop color={palette.bg} origin={origin} pixelSize={3} durationMs={1100} />

      {/* Frameless Open-Stage Foreground */}
      <div
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col justify-between px-3 pb-6 pt-3.5 sm:px-7 sm:pb-8 sm:pt-5 lg:px-10"
        style={{ color: palette.ink }}
      >
        {/* Minimal Floating Header + Category Filter Pills (leaves clearance for #hud-menu-btn) */}
        <header className="flex flex-wrap items-center justify-between gap-2.5 pr-14 sm:pr-16">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              id="shop-back-game-btn"
              type="button"
              onClick={onSwitchToGame}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition hover:scale-105 active:scale-95 sm:text-sm"
              style={{
                backgroundColor: palette.chipBg,
                color: palette.ink,
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{locale === 'vi' ? 'Về Game' : 'Back to RPG'}</span>
            </button>

            {/* Frameless Category Pills directly on background */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const isSelected = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-shop-filter={tab.id}
                    onClick={(e) => handleFilterChange(tab.id, e)}
                    className="min-h-[34px] cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition hover:scale-105 active:scale-95"
                    style={{
                      backgroundColor: isSelected ? palette.accent : palette.chipBg,
                      color: isSelected ? '#291209' : palette.ink,
                    }}
                  >
                    {tab.label[locale]}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* FRAMELESS 2-PART LEVEL-SELECT STAGE */}
        <div className="my-auto flex flex-1 flex-col items-center justify-center gap-5 py-3 lg:grid lg:grid-cols-[minmax(0,1fr)_286px] lg:items-center lg:gap-8 lg:py-4">
          {/* LEFT (Desktop) / TOP (Mobile): Title ABOVE + Maximum-Size Uncropped Item Preview */}
          <section className="flex w-full flex-col items-center justify-center text-center">
            {/* Item Title ABOVE Preview (custom logo image when present, clean default font otherwise) */}
            <div className="mb-3 flex min-h-[52px] flex-col items-center justify-center sm:mb-4">
              <div
                className="font-mono-code mb-1 text-[11px] font-bold uppercase tracking-[0.18em]"
                style={{ color: palette.accent }}
              >
                {activeItem.stageCode ? `${activeItem.stageCode} • ` : ''}
                {activeItem.format[locale]}
              </div>
              {activeItem.titleLogoSrc ? (
                <img
                  src={activeItem.titleLogoSrc}
                  alt={activeItem.title[locale]}
                  draggable={false}
                  className="pixelated max-h-14 w-auto object-contain sm:max-h-16"
                />
              ) : (
                <h1
                  className="text-2xl font-bold tracking-tight sm:text-4xl lg:text-[40px] lg:leading-tight"
                  style={{ color: palette.ink }}
                >
                  {activeItem.title[locale]}
                </h1>
              )}
            </div>

            {/* Uncropped, Frameless Stage Preview (Click to open Item Detail Popup) */}
            <button
              id="shop-active-item"
              type="button"
              onClick={() => {
                soundEngine.playChime();
                onSelectItem(activeItem);
              }}
              aria-label={
                locale === 'vi'
                  ? `Xem chi tiết ${activeItem.title.vi}`
                  : `View details for ${activeItem.title.en}`
              }
              className="group relative flex w-full cursor-pointer items-center justify-center focus:outline-none"
            >
              <PixelDitherArtwork
                src={activeImgUrl}
                alt={activeItem.title[locale]}
                durationMs={900}
                className="h-[44dvh] max-h-[420px] w-full max-w-[94vw] transition-transform duration-200 group-hover:scale-[1.02] sm:h-[54dvh] sm:max-h-[520px] lg:h-[64dvh] lg:max-h-[600px] lg:max-w-[780px]"
              />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playChime();
                onSelectItem(activeItem);
              }}
              className="mt-3 cursor-pointer text-xs font-semibold underline decoration-dotted underline-offset-4 transition hover:opacity-100 sm:mt-4 sm:text-sm"
              style={{ color: palette.accent }}
            >
              {locale === 'vi'
                ? 'Bấm vào sản phẩm để xem chi tiết & đặt hàng'
                : 'Click item to view details & inquire'}
            </button>
          </section>

          {/* RIGHT (Desktop: 2-Column Scrollable Large Square Rail, Scrollbar Hidden) / BOTTOM (Mobile: Uniform Square Grid) */}
          <aside
            aria-label={locale === 'vi' ? 'Danh sách sản phẩm & dịch vụ' : 'Shop Stages'}
            className="relative flex w-full flex-col items-center lg:h-[72dvh] lg:max-h-[620px] lg:justify-center"
          >
            {canScrollUp && (
              <button
                type="button"
                onClick={() => scrollRail(-220)}
                aria-label="Scroll shop items up"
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
              <div className="grid grid-cols-3 place-items-center gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-2 lg:gap-4">
                {visibleItems.map((item) => {
                  const thumbUrl = getArtworkImageUrl(item.proceduralKey, item.src);
                  const isSelected = item.id === activeItem.id;
                  const itemCat: ShopCategory = item.category || 'merch';
                  const itemAccent = item.accentColor || '#FBB871';
                  const itemBg = item.backdropColor || '#291209';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-shop-thumb={item.id}
                      onClick={(e) => handleSelectItem(item, e)}
                      aria-label={item.title[locale]}
                      aria-pressed={isSelected}
                      title={item.title[locale]}
                      className={`group relative aspect-square w-full max-w-[106px] shrink-0 cursor-pointer overflow-hidden rounded-xl transition-all duration-200 focus:outline-none sm:max-w-[116px] lg:h-[118px] lg:w-[118px] lg:max-w-none ${
                        isSelected
                          ? 'z-10 scale-[1.06] opacity-100'
                          : 'opacity-78 hover:scale-[1.03] hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: itemBg,
                        boxShadow: isSelected
                          ? `0 0 0 3px ${palette.accent}, 0 12px 26px rgba(0,0,0,0.44)`
                          : '0 6px 16px rgba(0,0,0,0.34)',
                      }}
                    >
                      <img
                        src={thumbUrl}
                        alt={item.title[locale]}
                        draggable={false}
                        className="pixelated h-full w-full object-cover"
                      />
                      {/* Stage-select corner badges */}
                      {item.stageCode && (
                        <span className="font-mono-code absolute left-1.5 top-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[9px] font-bold text-[#FFF5EA]">
                          {item.stageCode}
                        </span>
                      )}
                      <span
                        className="font-mono-code absolute bottom-1.5 right-1.5 rounded px-1.5 py-0.5 text-[8px] font-bold text-[#291209]"
                        style={{ backgroundColor: itemAccent }}
                      >
                        {CATEGORY_SHORT_TAG[itemCat]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {canScrollDown && (
              <button
                type="button"
                onClick={() => scrollRail(220)}
                aria-label="Scroll shop items down"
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
              ? 'Chọn ô màn chơi để xem trước • Merch, Commission & Collaboration'
              : 'Pick a stage tile to preview • Merch, Commission & Collaboration'}
          </span>
          <span>{CATEGORY_SHORT_TAG[activeCat]}</span>
        </footer>
      </div>
    </main>
  );
}
