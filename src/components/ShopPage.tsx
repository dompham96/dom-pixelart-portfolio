import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Locale, MerchItem, ShopCategory } from '../types/content';
import { merchItems } from '../data';
import { getArtworkImageUrl } from '../game/sprites/placeholderArt';
import { soundEngine } from '../audio/SoundEngine';
import '../styles/shop.css';

interface ShopPageProps {
  locale: Locale;
  initialItemId?: string;
  onSelectItem: (item: MerchItem) => void;
  onSwitchToGame: () => void;
}

interface ShopTabMeta {
  id: ShopCategory;
  num: string;
  label: { vi: string; en: string };
  tagline: { vi: string; en: string };
  cta: { vi: string; en: string };
  bannerDesktop: string;
  bannerMobile: string;
  focalPos: string;
  openBg: string;
  openInk: string;
  openInkSoft: string;
  badgeBg: string;
  badgeInk: string;
  btnEdge: string;
  ditherColor: string;
}

const BASE = import.meta.env.BASE_URL || '/';

const SHOP_TABS: ShopTabMeta[] = [
  {
    id: 'merch',
    num: '01',
    label: { vi: 'MERCHANDISE', en: 'MERCHANDISE' },
    tagline: {
      vi: 'Postcard A5 giấy mỹ thuật C300 & ấn phẩm sưu tầm của Dom',
      en: '300gsm matte A5 art postcards & collectible pixel goods',
    },
    cta: { vi: 'Đặt mua Postcard →', en: 'Order Postcards →' },
    bannerDesktop: `${BASE}assets/shop/merch-desktop.webp`,
    bannerMobile: `${BASE}assets/shop/merch-mobile.webp`,
    focalPos: '50% 48%',
    openBg: '#FBB871',
    openInk: '#5C240C',
    openInkSoft: '#7A3516',
    badgeBg: '#5C240C',
    badgeInk: '#FFF3E6',
    btnEdge: '#2D1005',
    ditherColor: '#5C240C',
  },
  {
    id: 'commission',
    num: '02',
    label: { vi: 'COMMISSION', en: 'COMMISSION' },
    tagline: {
      vi: 'Đặt vẽ tranh kể chuyện cá nhân, nhân vật game & hoạt ảnh pixel',
      en: 'Personal story illustrations, 2D game sprites & pixel animations',
    },
    cta: { vi: 'Gửi Brief Commission →', en: 'Request Commission →' },
    bannerDesktop: `${BASE}assets/shop/commission-desktop.webp`,
    bannerMobile: `${BASE}assets/shop/commission-mobile.webp`,
    focalPos: '50% 42%',
    openBg: '#B54E22',
    openInk: '#FFF3E6',
    openInkSoft: '#FFDAC0',
    badgeBg: '#FBB871',
    badgeInk: '#5C240C',
    btnEdge: '#66280C',
    ditherColor: '#472415',
  },
  {
    id: 'collab',
    num: '03',
    label: { vi: 'COLLABORATION', en: 'COLLABORATION' },
    tagline: {
      vi: 'Đồng sáng tạo cùng Local Brand, quán cà phê, workshop & triển lãm',
      en: 'Co-creating with local brands, cozy cafes, workshops & exhibitions',
    },
    cta: { vi: 'Trao đổi Hợp Tác →', en: 'Discuss Collaboration →' },
    bannerDesktop: `${BASE}assets/shop/collab-desktop.webp`,
    bannerMobile: `${BASE}assets/shop/collab-mobile.webp`,
    focalPos: '47% 46%',
    openBg: 'var(--shop-ticket-3-bg)',
    openInk: '#FFF3E6',
    openInkSoft: 'var(--shop-ticket-3-soft)',
    badgeBg: '#FBB871',
    badgeInk: '#5C240C',
    btnEdge: '#2A0F04',
    ditherColor: '#2E1106',
  },
];

const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

function resolveInitialCategory(initialItemId?: string): ShopCategory {
  if (!initialItemId) return 'merch';
  const found = merchItems.find((item) => item.id === initialItemId);
  return found?.category || 'merch';
}

export function ShopPage({
  locale,
  initialItemId,
  onSelectItem,
  onSwitchToGame,
}: ShopPageProps) {
  const [activeTabId, setActiveTabId] = useState<ShopCategory>(() =>
    resolveInitialCategory(initialItemId)
  );
  // Incrementing key forces squash-stretch & staggered card pop-in to replay cleanly
  const [openPulse, setOpenPulse] = useState<number>(1);

  const deckRef = useRef<HTMLDivElement | null>(null);
  const panelRefs = useRef<Record<ShopCategory, HTMLElement | null>>({
    merch: null,
    commission: null,
    collab: null,
  });
  const ditherCanvasRefs = useRef<Record<ShopCategory, HTMLCanvasElement | null>>({
    merch: null,
    commission: null,
    collab: null,
  });
  const ditherRafRef = useRef<Record<ShopCategory, number | null>>({
    merch: null,
    commission: null,
    collab: null,
  });

  const itemsByCategory = useMemo(() => {
    const grouped: Record<ShopCategory, MerchItem[]> = {
      merch: [],
      commission: [],
      collab: [],
    };
    merchItems.forEach((item) => {
      const cat: ShopCategory = item.category || 'merch';
      grouped[cat].push(item);
    });
    return grouped;
  }, []);

  useEffect(() => {
    if (initialItemId) {
      setActiveTabId(resolveInitialCategory(initialItemId));
      setOpenPulse((n) => n + 1);
    }
  }, [initialItemId]);

  const playBayerDitherReveal = useCallback((tabId: ShopCategory, fillColor: string) => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const canvas = ditherCanvasRefs.current[tabId];
    const deck = deckRef.current;
    if (!canvas || !deck || reduced) return;

    const existingRaf = ditherRafRef.current[tabId];
    if (existingRaf !== null) {
      window.cancelAnimationFrame(existingRaf);
      ditherRafRef.current[tabId] = null;
    }

    const CELL = 3; // Exact 1:1 square 3x3 CSS px pixel cells (zero stretch during flex bounce!)
    const deckRect = deck.getBoundingClientRect();
    const isDesktop = window.innerWidth >= 768;
    const panelEl = panelRefs.current[tabId];
    const targetCssW = Math.ceil(
      isDesktop ? Math.max(deckRect.width - 180, 420) : Math.max(deckRect.width, 320)
    );
    const targetCssH = Math.ceil(
      isDesktop
        ? Math.max(deckRect.height, 490)
        : Math.max(panelEl?.scrollHeight || 620, 620)
    );

    const w = Math.ceil(targetCssW / CELL);
    const h = Math.ceil(targetCssH / CELL);

    canvas.width = w;
    canvas.height = h;
    canvas.style.width = `${w * CELL}px`;
    canvas.style.height = `${h * CELL}px`;
    canvas.style.opacity = '1';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const start = performance.now();
    const duration = 600;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = fillColor;

      for (let y = 0; y < h; y++) {
        const bRow = BAYER_4[y & 3];
        const ny = y / h;
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const wave = nx * 0.68 + ny * 0.32;
          const localP = Math.max(0, Math.min(1, t * 1.55 - wave * 0.55));
          if (1 - localP > bRow[x & 3]) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }

      if (t < 1) {
        ditherRafRef.current[tabId] = window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
        canvas.style.opacity = '0';
        ditherRafRef.current[tabId] = null;
      }
    };

    ditherRafRef.current[tabId] = window.requestAnimationFrame(step);
  }, []);

  // Trigger Bayer 4x4 square pixel dither on initial mount & every tab switch
  useEffect(() => {
    const tabMeta = SHOP_TABS.find((t) => t.id === activeTabId);
    if (!tabMeta) return;
    const raf = window.requestAnimationFrame(() => {
      playBayerDitherReveal(tabMeta.id, tabMeta.ditherColor);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTabId, openPulse, playBayerDitherReveal]);

  // Cancel any active dither animations on unmount
  useEffect(() => {
    return () => {
      (Object.keys(ditherRafRef.current) as ShopCategory[]).forEach((key) => {
        const id = ditherRafRef.current[key];
        if (id !== null) window.cancelAnimationFrame(id);
      });
    };
  }, []);

  const handleSelectTab = (tabId: ShopCategory) => {
    if (tabId === activeTabId) return;
    soundEngine.playBubblePop();
    setActiveTabId(tabId);
    setOpenPulse((n) => n + 1);
  };

  // Keyboard arrow navigation across the 3 ticket tabs
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const curIdx = SHOP_TABS.findIndex((t) => t.id === activeTabId);
      if (e.code === 'ArrowRight') {
        const next = SHOP_TABS[(curIdx + 1) % SHOP_TABS.length];
        if (next) handleSelectTab(next.id);
      } else if (e.code === 'ArrowLeft') {
        const prev = SHOP_TABS[(curIdx - 1 + SHOP_TABS.length) % SHOP_TABS.length];
        if (prev) handleSelectTab(prev.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTabId]);

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden bg-[var(--dom-canvas)] px-3 py-4 text-[var(--dom-ink)] sm:px-6 sm:py-5">
      {/* Top Header Bar (leaves clearance on right for #hud-menu-btn) */}
      <header className="mb-3 flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-3 pr-14 sm:mb-4 sm:pr-16">
        <div className="flex items-center gap-3.5">
          <button
            id="shop-back-game-btn"
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onSwitchToGame();
            }}
            className="shop-px-btn"
            style={{ ['--px-edge' as string]: '#2B1005' }}
          >
            <span className="shop-px-btn-face shop-notch-sm min-h-[40px] bg-[#5C240C] px-4 py-1.5 text-base text-[#FFF3E6] hover:bg-[#BF5C30]">
              {locale === 'vi' ? '← Về Game' : '← Back to RPG'}
            </span>
          </button>

          <h1 className="font-pixel text-3xl font-bold tracking-wide text-[var(--dom-ink)] sm:text-4xl">
            DOM SHOP
          </h1>
        </div>
      </header>

      {/* Interlocked 3-Ticket Pixel Accordion Deck (4-2-1-2-4 Corners + Animated Spines) */}
      <div
        ref={deckRef}
        id="shop-ticket-deck"
        className="shop-ticket-deck"
        role="tablist"
        aria-label={locale === 'vi' ? 'Danh mục Dom Shop' : 'Dom Shop Categories'}
      >
        {SHOP_TABS.map((tab) => {
          const isOpen = tab.id === activeTabId;
          const items = itemsByCategory[tab.id];
          const gridCols =
            items.length >= 4
              ? 'grid-cols-2 sm:grid-cols-3'
              : items.length === 2
                ? 'grid-cols-1 sm:grid-cols-2'
                : 'grid-cols-1';

          return (
            <section
              key={tab.id}
              ref={(el) => {
                panelRefs.current[tab.id] = el;
              }}
              data-tab-id={tab.id}
              role="tab"
              aria-selected={isOpen}
              tabIndex={0}
              onClick={() => handleSelectTab(tab.id)}
              onMouseEnter={() => {
                if (!isOpen) soundEngine.playBlip();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectTab(tab.id);
                }
              }}
              className={`shop-ticket-panel ${isOpen ? 'is-open just-opened' : ''}`}
              style={{ backgroundColor: tab.openBg }}
            >
              {/* Animated Lossless Pixel Banner (Visible ONLY on collapsed spines!) */}
              <picture className="shop-ticket-bg-picture">
                <source media="(min-width: 768px)" srcSet={tab.bannerDesktop} />
                <img
                  src={tab.bannerMobile}
                  alt={tab.label[locale]}
                  className="shop-ticket-bg-img pixelated"
                  style={{ objectPosition: tab.focalPos }}
                  draggable={false}
                />
              </picture>

              {/* Warm Readability Scrim over collapsed animated spine */}
              <div className="shop-ticket-scrim" aria-hidden="true" />

              {/* Exact 1:1 Square 3x3px Bayer 4x4 Pixel Dither Overlay */}
              <canvas
                ref={(el) => {
                  ditherCanvasRefs.current[tab.id] = el;
                }}
                aria-hidden="true"
                className="pixelated pointer-events-none absolute left-0 top-0 z-30 opacity-0"
              />

              {/* COLLAPSED SPINE (White Drop-Shadow Typography over Animated Banner) */}
              <div className="shop-ticket-spine">
                <div className="shop-spine-title-wrap flex items-center gap-2.5 md:flex-col">
                  <span className="shop-spine-vertical-title shop-banner-text-lg font-pixel text-2xl font-bold tracking-wider md:text-3xl">
                    {tab.label[locale]}
                  </span>
                </div>

                <div className="shop-banner-text-sm flex items-center gap-2 md:flex-col md:gap-1">
                  <span className="font-pixel text-xl font-bold">{tab.num}</span>
                  <span className="text-lg font-bold md:hidden">+</span>
                </div>
              </div>

              {/* EXPANDED BODY (Clean #02 Caramel Macchiato Color Slab) */}
              <div className="shop-ticket-body-wrap">
                <div
                  className="shop-ticket-body relative z-10 flex flex-col justify-between p-4 sm:p-5 md:px-6 md:py-5"
                  style={{ color: tab.openInk }}
                >
                  {/* Clean Editorial Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className="shop-notch-sm px-2.5 py-0.5 text-xs font-bold sm:text-sm"
                          style={{
                            backgroundColor: tab.badgeBg,
                            color: tab.badgeInk,
                          }}
                        >
                          {tab.num}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-widest opacity-85 sm:text-sm">
                          {items.length} {locale === 'vi' ? 'mục' : 'items'}
                        </span>
                      </div>
                      <h2 className="font-pixel mt-0.5 text-2xl font-bold tracking-wide sm:text-3xl">
                        {tab.label[locale]}
                      </h2>
                      <p
                        className="text-sm sm:text-base"
                        style={{ color: tab.openInkSoft }}
                      >
                        {tab.tagline[locale]}
                      </p>
                    </div>
                  </div>

                  {/* Product Cards Grid (2-1-2 Pixel Corner Rhythm + 3D Drop Shadow) */}
                  <div
                    key={isOpen ? `${tab.id}-${openPulse}` : tab.id}
                    className={`shop-no-scrollbar mt-3 grid flex-1 content-start gap-2.5 overflow-y-auto pb-1.5 pr-0.5 ${gridCols}`}
                  >
                    {items.map((item, itemIdx) => {
                      const imgUrl = getArtworkImageUrl(item.proceduralKey, item.src);
                      const isSingle = items.length === 1;
                      const isPair = items.length === 2;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.playButtonClick();
                            onSelectItem(item);
                          }}
                          className={`shop-px-card group ${isOpen ? 'shop-card-enter' : ''}`}
                          style={
                            isOpen
                              ? { animationDelay: `${120 + itemIdx * 55}ms` }
                              : undefined
                          }
                        >
                          <div
                            className={`shop-px-card-face shop-notch-md flex flex-col ${
                              isSingle ? 'p-4' : isPair ? 'p-3' : 'p-2'
                            }`}
                          >
                            <div
                              className={
                                isSingle
                                  ? 'flex flex-col gap-4 sm:flex-row sm:items-center'
                                  : isPair
                                    ? 'flex flex-col gap-2'
                                    : 'flex flex-col gap-1'
                              }
                            >
                              <div
                                className={`shop-notch-sm relative flex items-center justify-center bg-[#3A1B0E] ${
                                  isSingle
                                    ? 'h-[155px] w-full shrink-0 p-3 sm:h-[184px] sm:w-[240px]'
                                    : isPair
                                      ? 'h-[136px] w-full p-2 sm:h-[156px]'
                                      : 'aspect-[4/3] w-full p-1.5 md:aspect-auto md:h-[94px]'
                                }`}
                              >
                                <img
                                  src={imgUrl}
                                  alt={item.title[locale]}
                                  className="pixelated h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                                  draggable={false}
                                />
                                {item.stageCode && (
                                  <span className="shop-notch-sm absolute left-1.5 top-1.5 bg-[#FBB871] px-1.5 py-0.5 text-[11px] font-bold text-[#5C240C]">
                                    {item.stageCode}
                                  </span>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div
                                  className={`truncate font-bold leading-snug ${
                                    items.length >= 4
                                      ? 'text-sm sm:text-base'
                                      : 'text-base sm:text-lg'
                                  }`}
                                >
                                  {item.title[locale]}
                                </div>
                                <div className="text-[11px] leading-tight text-[#8C4D2E] sm:text-xs">
                                  {item.format[locale]}
                                </div>
                                {items.length <= 2 && item.description && (
                                  <p className="mt-1 line-clamp-2 text-xs text-[#7A3516] sm:text-sm">
                                    {item.description[locale]}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Ticket Action Bar with Chunky 3D Pixel-Bevel CTA Button */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 pt-1">
                    <span className="text-sm font-bold opacity-80">
                      {locale === 'vi'
                        ? 'Bấm vào từng thẻ để xem thông tin chi tiết'
                        : 'Click any card to inspect details'}
                    </span>

                    {items[0] && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.playButtonClick();
                          onSelectItem(items[0]);
                        }}
                        className="shop-px-btn"
                        style={{ ['--px-edge' as string]: tab.btnEdge }}
                      >
                        <span
                          className="shop-px-btn-face shop-notch-sm min-h-[44px] px-5 py-2 text-base sm:text-lg"
                          style={{
                            backgroundColor: tab.badgeBg,
                            color: tab.badgeInk,
                          }}
                        >
                          {tab.cta[locale]}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Subtle Footer Hint */}
      <p className="mt-3 text-center text-sm tracking-wide text-[var(--dom-ink-muted)] sm:text-base">
        {locale === 'vi'
          ? 'Bấm vào từng vé để xổ danh mục · Bấm vào từng món để xem chi tiết'
          : 'Click any ticket tab to bounce open · Click any card for details'}
      </p>

      {/* Cozy Retro CRT Glass Overlay (Unifies Shop Stage w/ Welcome & Loading) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        style={{ opacity: 0.34 }}
      >
        <div className="shop-crt-scanlines absolute inset-0" />
        <div className="shop-crt-beam absolute inset-x-0 top-0" />
        <div className="shop-crt-vignette absolute inset-0" />
      </div>
    </main>
  );
}
