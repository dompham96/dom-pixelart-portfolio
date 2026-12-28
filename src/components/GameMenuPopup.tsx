import { useEffect } from 'react';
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

/**
 * Streamlined Frameless Popup Menu:
 * - Only contains the 4 core animated WebP PixelFoil navigation banners:
 *   About Me (Popup) • Gallery (Sub-page) • Shop (Sub-page) • Contact (Popup).
 * - Character Customizer is tucked into a dedicated Shirt Icon button at top;
 *   clicking it opens the Character Customizer Popup on demand.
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
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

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
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--dom-overlay)] p-3 backdrop-blur-[4px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'vi' ? 'Menu Dom Pixel Art' : 'Dom Pixel Art Menu'}
      onClick={onClose}
    >
      {/* Frameless Floating Column (No outer box, no permanent character panel!) */}
      <div
        className="animate-dom-sheet relative my-auto flex w-full max-w-[276px] flex-col gap-2.5 sm:max-w-[288px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row: Dedicated Character Customizer Icon + Quick Controls + Close */}
        <div className="flex items-center justify-between gap-2">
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
              onClick={onClose}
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
          aria-label={locale === 'vi' ? 'Các khu vực trang web' : 'Site Destinations'}
          className="flex flex-col gap-3"
        >
          {/* 1. About Me -> Popup */}
          <PixelFoilBanner
            src={`${BASE}assets/ui/banner-about.webp`}
            alt={locale === 'vi' ? 'Về Dom — Pixel Artist (About Me)' : 'About Me — Dom Pixel Artist'}
            nativeWidth={120}
            nativeHeight={60}
            onSelect={onOpenAbout}
          />

          {/* 2. Gallery -> Full Sub-page */}
          <PixelFoilBanner
            src={`${BASE}assets/ui/banner-gallery.webp`}
            alt={locale === 'vi' ? 'Dom Gallery — Kho tranh Pixel Art' : 'Dom Gallery'}
            nativeWidth={120}
            nativeHeight={65}
            onSelect={onOpenGallery}
          />

          {/* 3. Shop -> Full Sub-page */}
          <PixelFoilBanner
            src={`${BASE}assets/ui/banner-shop.webp`}
            alt={locale === 'vi' ? 'Shop — Merch, Commission & Collab' : 'Shop — Merch, Commission & Collab'}
            nativeWidth={120}
            nativeHeight={44}
            onSelect={onOpenShop}
          />

          {/* 4. Contact -> Popup */}
          <PixelFoilBanner
            src={`${BASE}assets/ui/banner-contact.webp`}
            alt={locale === 'vi' ? 'Liên hệ Dom (Contact)' : 'Contact Dom'}
            nativeWidth={120}
            nativeHeight={44}
            onSelect={onOpenContact}
          />
        </nav>

        {/* Discreet Utility Icon Strip (SFX / VI-EN / Time / Season / Mobile D-Pad) */}
        <div className="flex items-center justify-center gap-1.5 pt-1">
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
