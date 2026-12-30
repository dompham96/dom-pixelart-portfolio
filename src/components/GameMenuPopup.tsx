import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Clock,
  Gamepad2,
  Home,
  Moon,
  Shirt,
  Sparkles,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Locale, SeasonConfig, SeasonId } from '../types/content';
import type { TimeOfDayState } from '../game/engine/TimeOfDay';
import type { AppMode } from './TopHud';
import { seasonList } from '../data';
import { PixelFoilBanner } from './PixelFoilBanner';
import { soundEngine } from '../audio/SoundEngine';

const BASE = import.meta.env.BASE_URL || '/';

export type UiTheme = 'light' | 'dark';

interface FloatingMenuButtonProps {
  locale: Locale;
  isOpen: boolean;
  onClick: () => void;
}

/**
 * Single Floating Menu Icon (Top-Right) that hides the entire menu & utilities
 * so both the 2D RPG Game and frameless Gallery/Shop stages breathe freely.
 */
export function FloatingMenuButton({ locale, isOpen, onClick }: FloatingMenuButtonProps) {
  return (
    <div className="fixed right-3 top-3 z-40 sm:right-4 sm:top-4">
      <button
        id="hud-menu-btn"
        type="button"
        onClick={onClick}
        aria-expanded={isOpen}
        aria-label={locale === 'vi' ? 'Mở Menu điều hướng' : 'Open Navigation Menu'}
        title={locale === 'vi' ? 'Menu' : 'Menu'}
        className="dom-btn-shell h-12 w-12 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dom-accent-strong)]"
      >
        <span className="dom-btn-face flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-accent)] text-[#5C240C] shadow-[inset_0_2px_0_rgba(255,253,249,0.75),inset_0_-3px_0_#C96B34,0_4px_0_var(--dom-hard-shadow)]">
          {isOpen ? (
            <X className="h-5 w-5" strokeWidth={2.6} />
          ) : (
            <svg
              viewBox="0 0 16 16"
              className="pixelated h-5 w-5"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="2" y="3" width="12" height="2" />
              <rect x="2" y="7" width="12" height="2" />
              <rect x="2" y="11" width="12" height="2" />
            </svg>
          )}
        </span>
      </button>
    </div>
  );
}

interface GameMenuPopupProps {
  mode: AppMode;
  locale: Locale;
  theme: UiTheme;
  season: SeasonConfig;
  timeState: TimeOfDayState;
  audioEnabled: boolean;
  showDpad: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onOpenCustomizer: () => void;
  onOpenAbout: () => void;
  onOpenGallery: () => void;
  onOpenShop: () => void;
  onOpenContact: () => void;
  onReturnToGame: () => void;
  onReturnToWelcome: () => void;
  onToggleLocale: () => void;
  onToggleAudio: () => void;
  onToggleDpad: () => void;
  onChangeSeason: (id: SeasonId) => void;
  onCycleTimeMode: () => void;
}

interface MenuSparkle {
  start: number;
  duration: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

const BANNER_TOSS_STYLES: ReadonlyArray<CSSProperties> = [
  {
    '--gm-delay': '0ms',
    '--gm-exit-delay': '55ms',
    '--gm-tilt': '-8deg',
    '--gm-counter': '3deg',
  } as CSSProperties,
  {
    '--gm-delay': '55ms',
    '--gm-exit-delay': '36ms',
    '--gm-tilt': '7deg',
    '--gm-counter': '-2.8deg',
  } as CSSProperties,
  {
    '--gm-delay': '110ms',
    '--gm-exit-delay': '18ms',
    '--gm-tilt': '-6deg',
    '--gm-counter': '2.4deg',
  } as CSSProperties,
  {
    '--gm-delay': '165ms',
    '--gm-exit-delay': '0ms',
    '--gm-tilt': '7deg',
    '--gm-counter': '-2.6deg',
  } as CSSProperties,
];

/**
 * Streamlined Frameless Popup Menu:
 * - Only contains the 4 core animated WebP PixelFoil navigation banners:
 *   About Me (Popup) • Gallery (Sub-page) • Shop (Sub-page) • Contact (Popup).
 * - Uses Option A Pocket Toss open & Snappy Exit close (matching GAME DOM handheld,
 *   without Living Toy idle float).
 */
export function GameMenuPopup({
  mode,
  locale,
  theme,
  season,
  timeState,
  audioEnabled,
  showDpad,
  onClose,
  onToggleTheme,
  onOpenCustomizer,
  onOpenAbout,
  onOpenGallery,
  onOpenShop,
  onOpenContact,
  onReturnToGame,
  onReturnToWelcome,
  onToggleLocale,
  onToggleAudio,
  onToggleDpad,
  onChangeSeason,
  onCycleTimeMode,
}: GameMenuPopupProps) {
  const [isOpening, setIsOpening] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const isClosingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onClose();
      return;
    }
    soundEngine.playBlip();
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 245);
  }, [onClose]);

  useEffect(() => {
    const settleTimer = window.setTimeout(() => setIsOpening(false), 740);
    return () => {
      window.clearTimeout(settleTimer);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Pocket Toss landing sparkles + subtle retro pop chime (matches GAME DOM open juice)
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIsOpening(false);
      return;
    }

    let rafId = 0;
    const sparkles: MenuSparkle[] = [];

    const soundTimer = window.setTimeout(() => {
      soundEngine.playBubblePop();
    }, 180);

    const burstTimer = window.setTimeout(() => {
      const nav = navRef.current;
      const canvas = fxCanvasRef.current;
      if (!nav || !canvas) return;
      const rect = nav.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const colors = ['#FFF6E5', '#FBB871', '#E26A3E', '#9EE6FF'];
      const now = performance.now();

      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
        const rx = rect.width * 0.46;
        const ry = rect.height * 0.42;
        const speed = 28 + Math.random() * 28;
        sparkles.push({
          start: now,
          duration: 380 + Math.random() * 140,
          x: cx + Math.cos(angle) * rx,
          y: cy + Math.sin(angle) * ry,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 14,
          size: i % 2 === 0 ? 6 : 4,
          color: colors[i % colors.length],
        });
      }

      const tick = (tNow: number) => {
        const c = fxCanvasRef.current;
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        if (c.width !== Math.floor(vw * dpr) || c.height !== Math.floor(vh * dpr)) {
          c.width = Math.floor(vw * dpr);
          c.height = Math.floor(vh * dpr);
          c.style.width = `${vw}px`;
          c.style.height = `${vh}px`;
        }
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, vw, vh);

        let alive = 0;
        for (const sp of sparkles) {
          const p = (tNow - sp.start) / sp.duration;
          if (p >= 1) continue;
          alive++;
          const ease = 1 - Math.pow(1 - p, 2.4);
          const x = sp.x + sp.vx * ease;
          const y = sp.y + sp.vy * ease + 12 * p * p;
          const sz = Math.max(2, Math.round((sp.size * (1 - p * 0.78)) / 2) * 2);
          ctx.globalAlpha = p < 0.75 ? 0.92 : Math.max(0, (1 - p) * 3.6);
          ctx.fillStyle = sp.color;
          ctx.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
        }
        ctx.globalAlpha = 1;

        if (alive > 0) {
          rafId = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, vw, vh);
          rafId = 0;
        }
      };

      rafId = requestAnimationFrame(tick);
    }, 310);

    return () => {
      window.clearTimeout(soundTimer);
      window.clearTimeout(burstTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const handleCycleSeason = () => {
    const idx = seasonList.findIndex((s) => s.id === season.id);
    const next = seasonList[(idx + 1) % seasonList.length];
    onChangeSeason(next.id);
  };

  const renderTimeIcon = () => {
    if (timeState.mode === 'auto')
      return <Clock className="h-4 w-4 text-[var(--dom-accent-strong)]" />;
    if (timeState.period === 'day')
      return <Sun className="h-4 w-4 text-[var(--dom-accent-strong)]" />;
    if (timeState.period === 'sunset')
      return <Sunset className="h-4 w-4 text-[var(--dom-highlight)]" />;
    return <Moon className="h-4 w-4 text-[var(--dom-accent-strong)]" />;
  };

  return (
    <div
      className={`gm-backdrop ${isClosing ? 'is-closing' : ''} fixed inset-0 z-50 flex items-center justify-center ${
        isOpening || isClosing ? 'overflow-hidden' : 'overflow-x-hidden overflow-y-auto'
      } bg-[var(--dom-overlay)] p-3 backdrop-blur-[4px] sm:p-4`}
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'vi' ? 'Menu Dom Pixel Art' : 'Dom Pixel Art Menu'}
      onClick={requestClose}
    >
      {/* Crisp pixel sparkle burst on Pocket Toss landing */}
      <canvas ref={fxCanvasRef} className="gm-fx-canvas" aria-hidden="true" />

      {/* Frameless Floating Column (No outer box, no permanent character panel!) */}
      <div
        className="relative z-10 my-auto flex w-full max-w-[276px] flex-col gap-2.5 sm:max-w-[288px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row: Dedicated Character Customizer Icon + Quick Controls + Close */}
        <div
          className="gm-utility-row flex items-center justify-between gap-2"
          style={{ '--gm-util-delay': '130ms' } as CSSProperties}
        >
          <div className="flex items-center gap-1.5">
            {/* Dedicated Character Customizer Icon (Opens Popup on Click) */}
            <button
              id="menu-customize-btn"
              type="button"
              onClick={onOpenCustomizer}
              title={locale === 'vi' ? 'Tùy chỉnh nhân vật' : 'Customize Visitor Avatar'}
              aria-label={locale === 'vi' ? 'Tùy chỉnh nhân vật' : 'Customize Visitor Avatar'}
              className="dom-btn-shell h-11 w-11"
            >
              <span className="dom-btn-face dom-stamp-face flex h-10 w-10 items-center justify-center rounded-xl text-[#5C240C]">
                <Shirt className="h-4 w-4" strokeWidth={2.4} />
              </span>
            </button>

            {/* Return to RPG Game button when currently on Gallery or Shop Sub-page */}
            {(mode === 'gallery' || mode === 'shop') && (
              <button
                id="menu-game-btn"
                type="button"
                onClick={onReturnToGame}
                title={locale === 'vi' ? 'Quay lại nhà RPG' : 'Return to 2D RPG Game'}
                aria-label={locale === 'vi' ? 'Quay lại nhà RPG' : 'Return to 2D RPG Game'}
                className="dom-btn-shell h-11"
              >
                <span className="dom-btn-face font-pixel flex h-10 items-center gap-1.5 rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-surface)] px-3 text-xs font-bold text-[var(--dom-ink)] shadow-[0_3px_0_var(--dom-hard-shadow)]">
                  <Gamepad2 className="h-4 w-4 text-[var(--dom-accent-strong)]" />
                  <span>RPG</span>
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Light / Dark Mode Toggle */}
            <button
              id="menu-theme-btn"
              type="button"
              onClick={onToggleTheme}
              title={
                theme === 'light'
                  ? locale === 'vi'
                    ? 'Chuyển sang chế độ Tối'
                    : 'Switch to Dark Mode'
                  : locale === 'vi'
                    ? 'Chuyển sang chế độ Sáng'
                    : 'Switch to Light Mode'
              }
              aria-label={
                theme === 'light'
                  ? locale === 'vi'
                    ? 'Chuyển sang chế độ Tối'
                    : 'Switch to Dark Mode'
                  : locale === 'vi'
                    ? 'Chuyển sang chế độ Sáng'
                    : 'Switch to Light Mode'
              }
              className="dom-btn-shell h-11 w-11"
            >
              <span className="dom-btn-face flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-surface)] text-[var(--dom-accent-strong)] shadow-[0_3px_0_var(--dom-hard-shadow)]">
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </span>
            </button>

            {/* Back to Welcome */}
            <button
              id="menu-home-btn"
              type="button"
              onClick={onReturnToWelcome}
              title={locale === 'vi' ? 'Về trang Welcome' : 'Back to Welcome'}
              aria-label={locale === 'vi' ? 'Về trang Welcome' : 'Back to Welcome'}
              className="dom-btn-shell h-11 w-11"
            >
              <span className="dom-btn-face flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-surface)] text-[var(--dom-ink)] shadow-[0_3px_0_var(--dom-hard-shadow)]">
                <Home className="h-4 w-4" />
              </span>
            </button>

            {/* Close Menu */}
            <button
              id="menu-close-btn"
              type="button"
              onClick={requestClose}
              aria-label={locale === 'vi' ? 'Đóng Menu' : 'Close Menu'}
              className="dom-btn-shell h-11 w-11"
            >
              <span className="dom-btn-face flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-accent)] text-[#5C240C] shadow-[0_3px_0_var(--dom-hard-shadow)]">
                <X className="h-5 w-5" strokeWidth={2.5} />
              </span>
            </button>
          </div>
        </div>

        {/* CORE MENU: ONLY the 4 Floating Animated WebP PixelFoil Banners */}
        <nav
          ref={navRef}
          aria-label={locale === 'vi' ? 'Các khu vực trang web' : 'Site Destinations'}
          className="flex flex-col gap-3"
        >
          {/* 1. About Me -> Popup */}
          <div className="gm-banner-slot" style={BANNER_TOSS_STYLES[0]}>
            <PixelFoilBanner
              src={`${BASE}assets/ui/banner-about.webp`}
              alt={locale === 'vi' ? 'Về Dom — Pixel Artist (About Me)' : 'About Me — Dom Pixel Artist'}
              nativeWidth={120}
              nativeHeight={60}
              onSelect={onOpenAbout}
            />
          </div>

          {/* 2. Gallery -> Full Sub-page */}
          <div className="gm-banner-slot" style={BANNER_TOSS_STYLES[1]}>
            <PixelFoilBanner
              src={`${BASE}assets/ui/banner-gallery.webp`}
              alt={locale === 'vi' ? 'Dom Gallery — Kho tranh Pixel Art' : 'Dom Gallery'}
              nativeWidth={120}
              nativeHeight={65}
              onSelect={onOpenGallery}
            />
          </div>

          {/* 3. Shop -> Full Sub-page */}
          <div className="gm-banner-slot" style={BANNER_TOSS_STYLES[2]}>
            <PixelFoilBanner
              src={`${BASE}assets/ui/banner-shop.webp`}
              alt={locale === 'vi' ? 'Shop — Merch, Commission & Collab' : 'Shop — Merch, Commission & Collab'}
              nativeWidth={120}
              nativeHeight={44}
              onSelect={onOpenShop}
            />
          </div>

          {/* 4. Contact -> Popup */}
          <div className="gm-banner-slot" style={BANNER_TOSS_STYLES[3]}>
            <PixelFoilBanner
              src={`${BASE}assets/ui/banner-contact.webp`}
              alt={locale === 'vi' ? 'Liên hệ Dom (Contact)' : 'Contact Dom'}
              nativeWidth={120}
              nativeHeight={44}
              onSelect={onOpenContact}
            />
          </div>
        </nav>

        {/* Discreet Utility Icon Strip (SFX / VI-EN / Time / Season / Mobile D-Pad) */}
        <div
          className="gm-utility-row flex items-center justify-center gap-1.5 pt-1"
          style={{ '--gm-util-delay': '230ms' } as CSSProperties}
        >
          <button
            type="button"
            onClick={onToggleAudio}
            title={audioEnabled ? 'Mute SFX' : 'Enable SFX'}
            aria-label="Toggle sound"
            className="dom-btn-shell h-10 w-10"
          >
            <span className="dom-btn-face flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-surface)] text-[var(--dom-ink)] shadow-[0_2px_0_var(--dom-hard-shadow)]">
              {audioEnabled ? (
                <Volume2 className="h-4 w-4 text-[var(--dom-accent-strong)]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[var(--dom-ink-muted)]" />
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLocale}
            title={locale === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
            aria-label="Switch language"
            className="dom-btn-shell h-10 w-10"
          >
            <span className="dom-btn-face font-pixel flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-surface)] text-xs font-bold text-[var(--dom-accent-strong)] shadow-[0_2px_0_var(--dom-hard-shadow)]">
              {locale.toUpperCase()}
            </span>
          </button>

          <button
            type="button"
            onClick={onCycleTimeMode}
            title={
              locale === 'vi'
                ? `Đổi giờ Ngày/Đêm (${timeState.clockText})`
                : `Cycle Day/Night (${timeState.clockText})`
            }
            aria-label="Cycle time of day"
            className="dom-btn-shell h-10 w-10"
          >
            <span className="dom-btn-face flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-surface)] shadow-[0_2px_0_var(--dom-hard-shadow)]">
              {renderTimeIcon()}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCycleSeason}
            title={`${locale === 'vi' ? 'Đổi mùa' : 'Season'}: ${season.badge[locale]}`}
            aria-label="Cycle season"
            className="dom-btn-shell h-10 w-10"
          >
            <span className="dom-btn-face flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-surface)] text-[var(--dom-accent-strong)] shadow-[0_2px_0_var(--dom-hard-shadow)]">
              <Sparkles className="h-4 w-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDpad}
            title={locale === 'vi' ? 'Bật/tắt D-Pad ảo' : 'Toggle Virtual D-Pad'}
            aria-label="Toggle virtual D-Pad"
            className="dom-btn-shell h-10 px-0.5"
          >
            <span
              className={`dom-btn-face font-pixel flex h-9 items-center justify-center rounded-xl border-2 px-2.5 text-[11px] font-bold shadow-[0_2px_0_var(--dom-hard-shadow)] ${
                showDpad
                  ? 'border-[var(--dom-border-strong)] bg-[var(--dom-accent)] text-[#5C240C]'
                  : 'border-[var(--dom-border)] bg-[var(--dom-surface)] text-[var(--dom-ink-muted)]'
              }`}
            >
              PAD
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
