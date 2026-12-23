import { useEffect } from 'react';
import {
  Clock,
  Dices,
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
import type {
  CharacterAppearance,
  Locale,
  SeasonConfig,
  SeasonId,
} from '../types/content';
import type { TimeOfDayState } from '../game/engine/TimeOfDay';
import type { AppMode } from './TopHud';
import { seasonList } from '../data';
import { CharacterPreviewCanvas } from './CharacterPreviewCanvas';
import { PixelFoilBanner } from './PixelFoilBanner';

export type UiTheme = 'light' | 'dark';

const BASE = import.meta.env.BASE_URL || '/';

/**
 * Crisp 16x16 Pixel Menu Icon with warm cacao outline (#3A2B22)
 * matching Dom UI & UX Bible v2.0 pixel icon language.
 */
function PixelMenuIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="12" height="3" fill="#3A2B22" />
      <rect x="3" y="3" width="10" height="1" fill="#FFFDF9" />
      <rect x="2" y="6" width="12" height="4" fill="#3A2B22" />
      <rect x="3" y="7" width="10" height="2" fill="#FBB871" />
      <rect x="2" y="11" width="12" height="3" fill="#3A2B22" />
      <rect x="3" y="12" width="10" height="1" fill="#FFFDF9" />
    </svg>
  );
}

interface FloatingMenuButtonProps {
  locale: Locale;
  isOpen: boolean;
  onClick: () => void;
}

/**
 * Single Floating Menu Icon (HUD <= 10%, >= 48x48px Zero-Clip Hitbox):
 * Hides the entire game menu under one tactile handcrafted pixel button.
 */
export function FloatingMenuButton({ locale, isOpen, onClick }: FloatingMenuButtonProps) {
  return (
    <div className="fixed right-3 top-3 z-30 p-1 sm:right-4 sm:top-4">
      <button
        id="hud-menu-btn"
        type="button"
        onClick={onClick}
        aria-label={locale === 'vi' ? 'Mở Menu' : 'Open Menu'}
        aria-expanded={isOpen}
        className="dom-btn-shell h-12 w-12 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BF5C30]"
      >
        <span className="dom-btn-face flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#5C240C] bg-[#FBB871] shadow-[inset_0_2px_0_rgba(255,253,249,0.75),inset_0_-3px_0_#BF5C30,0_4px_0_rgba(92,36,12,0.75)]">
          {isOpen ? (
            <X className="h-6 w-6 text-[#5C240C]" strokeWidth={2.75} />
          ) : (
            <PixelMenuIcon />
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
  playerAppearance: CharacterAppearance;
  onClose: () => void;
  onToggleTheme: () => void;
  onOpenCustomizer: () => void;
  onRandomizeAppearance: () => void;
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
 * Frameless Floating Menu Overlay (Dom UI & UX Bible v2.0):
 * - NO bulky outer box: the Large Character Card & 4 Animated WebP PixelFoil Banners
 *   float directly over the softly dimmed game world, aligned edge-to-edge.
 * - Supports Bright Light Mode (#02 Caramel Macchiato Light, default) & Warm Dark Mode
 *   via a dedicated Sun/Moon icon button.
 * - 3 Exit Methods: X button, click backdrop, Escape key.
 */
export function GameMenuPopup({
  mode,
  locale,
  theme,
  season,
  timeState,
  audioEnabled,
  showDpad,
  playerAppearance,
  onClose,
  onToggleTheme,
  onOpenCustomizer,
  onRandomizeAppearance,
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
    if (timeState.mode === 'auto') return <Clock className="h-3.5 w-3.5 text-[var(--dom-accent-strong)]" />;
    if (timeState.period === 'day') return <Sun className="h-3.5 w-3.5 text-[var(--dom-accent-strong)]" />;
    if (timeState.period === 'sunset') return <Sunset className="h-3.5 w-3.5 text-[var(--dom-highlight)]" />;
    return <Moon className="h-3.5 w-3.5 text-[var(--dom-accent-strong)]" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[var(--dom-overlay)] p-4 backdrop-blur-[3px] md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'vi' ? 'Menu Dom Pixel Art' : 'Dom Pixel Art Menu'}
      onClick={onClose}
    >
      {/* Floating Frameless Composition (No giant outer modal box!) */}
      <div
        className="animate-dom-sheet relative my-auto flex w-full max-w-[360px] flex-col gap-3 md:max-w-[624px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal Floating Action Controls (Light/Dark + Play/Home + Close) */}
        <div className="flex items-center justify-end gap-2 py-1">
          {mode === 'gallery' && (
            <button
              type="button"
              onClick={onReturnToGame}
              className="dom-btn-shell mr-auto min-h-[44px]"
            >
              <span className="dom-btn-face dom-stamp-face font-pixel flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold">
                <Gamepad2 className="h-4 w-4" />
                <span>{locale === 'vi' ? 'Vào nhà RPG' : 'Back to RPG'}</span>
              </span>
            </button>
          )}

          {/* Light / Dark Mode Icon Button */}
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
            <span className="dom-btn-face flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-surface)] text-[var(--dom-accent-strong)] shadow-[0_4px_0_var(--dom-hard-shadow)]">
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
            <span className="dom-btn-face flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-surface)] text-[var(--dom-ink)] shadow-[0_4px_0_var(--dom-hard-shadow)]">
              <Home className="h-4 w-4" />
            </span>
          </button>

          {/* Close Button */}
          <button
            id="menu-close-btn"
            type="button"
            onClick={onClose}
            aria-label={locale === 'vi' ? 'Đóng Menu' : 'Close Menu'}
            className="dom-btn-shell h-11 w-11"
          >
            <span className="dom-btn-face flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-accent)] text-[#5C240C] shadow-[0_4px_0_var(--dom-hard-shadow)]">
              <X className="h-5 w-5" strokeWidth={2.5} />
            </span>
          </button>
        </div>

        {/* Equal-Height Aligned 2-Column Floating Grid (Character Card | 4 Animated Banners) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[296px_304px] md:items-stretch md:gap-6">
          {/* LEFT: Large Character Card (Aligned top-to-bottom with the 4 Banners!) */}
          <section className="flex flex-col justify-between rounded-2xl border-[3px] border-[var(--dom-border-strong)] bg-[var(--dom-surface)] p-4 text-[var(--dom-ink)] shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_10px_28px_rgba(41,18,9,0.45),0_5px_0_var(--dom-hard-shadow)]">
            <div className="flex flex-col items-center text-center">
              {/* Large Crisp Pixel Avatar Showcase (scale=4!) */}
              <div className="flex h-[168px] w-full items-center justify-center rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-portrait-bg)] shadow-[inset_0_-3px_0_rgba(201,139,99,0.28)]">
                <CharacterPreviewCanvas
                  appearance={playerAppearance}
                  anim="idle"
                  facing="down"
                  scale={4}
                  width={120}
                  height={144}
                />
              </div>

              <h2 className="font-pixel mt-3.5 text-lg font-bold text-[var(--dom-ink)]">
                {locale === 'vi' ? 'Nhân vật của bạn' : 'Your Visitor Avatar'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--dom-ink-muted)]">
                {locale === 'vi'
                  ? 'Đổi kiểu tóc, áo quần & phụ kiện'
                  : 'Mix outfits, hair & accessories'}
              </p>

              {/* Stacked Action Buttons (Zero-Clip Hitbox) */}
              <div className="mt-3.5 flex w-full flex-col items-center gap-2 py-1">
                <button
                  id="menu-customize-btn"
                  type="button"
                  onClick={onOpenCustomizer}
                  className="dom-btn-shell min-h-[42px] w-full max-w-[200px]"
                >
                  <span className="dom-btn-face dom-stamp-face font-pixel flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold">
                    <Shirt className="h-4 w-4" />
                    <span>{locale === 'vi' ? 'Chỉnh nhân vật' : 'Customize'}</span>
                  </span>
                </button>

                <button
                  id="menu-randomize-btn"
                  type="button"
                  onClick={onRandomizeAppearance}
                  className="dom-btn-shell min-h-[40px] w-full max-w-[164px]"
                >
                  <span className="dom-btn-face font-pixel flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-surface-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--dom-ink)] shadow-[0_3px_0_var(--dom-hard-shadow)]">
                    <Dices className="h-3.5 w-3.5 text-[var(--dom-accent-strong)]" />
                    <span>{locale === 'vi' ? 'Ngẫu nhiên' : 'Randomize'}</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Symmetrical 2x3 Toy Toggle Grid (Aligned cleanly at bottom) */}
            <div className="mt-4 grid grid-cols-2 gap-2 border-t-2 border-[var(--dom-border)]/45 pt-3.5">
              {/* 1. SFX */}
              <button
                type="button"
                onClick={onToggleAudio}
                className="dom-toy-toggle w-full text-xs"
                aria-label="Toggle sound"
              >
                {audioEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-[var(--dom-accent-strong)]" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 shrink-0 text-[var(--dom-ink-muted)]" />
                )}
                <span className="font-pixel text-[11px]">SFX</span>
                <span className="dom-toy-track shrink-0" data-on={audioEnabled}>
                  <span className="dom-toy-thumb" />
                </span>
              </button>

              {/* 2. Language */}
              <button
                type="button"
                onClick={onToggleLocale}
                className="dom-toy-toggle w-full text-xs"
                aria-label="Switch language"
              >
                <span className="font-pixel text-[11px] font-bold text-[var(--dom-accent-strong)]">
                  {locale.toUpperCase()}
                </span>
                <span className="dom-toy-track shrink-0" data-on={locale === 'en'}>
                  <span className="dom-toy-thumb" />
                </span>
              </button>

              {/* 3. Time of Day */}
              <button
                type="button"
                onClick={onCycleTimeMode}
                className="dom-toy-toggle w-full text-xs"
                title={locale === 'vi' ? 'Đổi giờ Ngày/Đêm' : 'Switch Day/Night'}
              >
                {renderTimeIcon()}
                <span className="font-mono-code text-[11px]">{timeState.clockText}</span>
              </button>

              {/* 4. Season */}
              <button
                type="button"
                onClick={handleCycleSeason}
                className="dom-toy-toggle w-full text-xs"
                title={locale === 'vi' ? 'Đổi mùa triển lãm' : 'Switch Season'}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--dom-accent-strong)]" />
                <span className="font-pixel truncate text-[11px]">{season.badge[locale]}</span>
              </button>

              {/* 5. Virtual D-Pad */}
              <button
                type="button"
                onClick={onToggleDpad}
                className="dom-toy-toggle w-full text-xs"
                title={locale === 'vi' ? 'Bật/tắt D-Pad ảo' : 'Toggle Virtual D-Pad'}
              >
                <span className="font-pixel text-[11px]">PAD</span>
                <span className="dom-toy-track shrink-0" data-on={showDpad}>
                  <span className="dom-toy-thumb" />
                </span>
              </button>

              {/* 6. Theme Light / Dark Toy Toggle */}
              <button
                type="button"
                onClick={onToggleTheme}
                className="dom-toy-toggle w-full text-xs"
                title={locale === 'vi' ? 'Đổi Sáng / Tối' : 'Switch Light / Dark'}
              >
                {theme === 'light' ? (
                  <Sun className="h-3.5 w-3.5 shrink-0 text-[var(--dom-accent-strong)]" />
                ) : (
                  <Moon className="h-3.5 w-3.5 shrink-0 text-[var(--dom-accent-strong)]" />
                )}
                <span className="font-pixel text-[11px]">
                  {theme === 'light'
                    ? locale === 'vi'
                      ? 'Sáng'
                      : 'Light'
                    : locale === 'vi'
                      ? 'Tối'
                      : 'Dark'}
                </span>
              </button>
            </div>
          </section>

          {/* RIGHT: 4 Floating Animated WebP PixelFoil Banners (Aligned top-to-bottom with Character Card!) */}
          <nav
            aria-label={locale === 'vi' ? 'Các khu vực trang web' : 'Site Destinations'}
            className="flex flex-col justify-between gap-3"
          >
            {/* 1. About Me (120x60) */}
            <PixelFoilBanner
              src={`${BASE}assets/ui/banner-about.webp`}
              alt={locale === 'vi' ? 'Về Dom — Pixel Artist (About Me)' : 'About Me — Dom Pixel Artist'}
              nativeWidth={120}
              nativeHeight={60}
              onSelect={onOpenAbout}
            />

            {/* 2. Gallery (120x65) */}
            <PixelFoilBanner
              src={`${BASE}assets/ui/banner-gallery.webp`}
              alt={locale === 'vi' ? 'Dom Gallery — Kho tranh Pixel Art' : 'Dom Gallery'}
              nativeWidth={120}
              nativeHeight={65}
              onSelect={onOpenGallery}
            />

            {/* 3. Shop / Merchandise (120x44) */}
            <PixelFoilBanner
              src={`${BASE}assets/ui/banner-shop.webp`}
              alt={locale === 'vi' ? 'Shop — Postcard & Merchandise' : 'Shop — Merchandise'}
              nativeWidth={120}
              nativeHeight={44}
              onSelect={onOpenShop}
            />

            {/* 4. Contact (120x44) */}
            <PixelFoilBanner
              src={`${BASE}assets/ui/banner-contact.webp`}
              alt={locale === 'vi' ? 'Liên hệ Dom (Contact)' : 'Contact Dom'}
              nativeWidth={120}
              nativeHeight={44}
              onSelect={onOpenContact}
            />
          </nav>
        </div>
      </div>
    </div>
  );
}
