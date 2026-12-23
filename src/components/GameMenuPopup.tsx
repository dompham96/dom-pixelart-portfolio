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

const BASE = import.meta.env.BASE_URL || '/';

/**
 * Crisp 16x16 Pixel Menu / Book-Grid Icon with warm cacao outline (#3A2B22)
 * crafted to match Dom UI & UX Bible v2.0 pixel icon language.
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
      {/* Top bar */}
      <rect x="2" y="2" width="12" height="3" fill="#3A2B22" />
      <rect x="3" y="3" width="10" height="1" fill="#FFF3E6" />
      {/* Middle bar */}
      <rect x="2" y="6" width="12" height="4" fill="#3A2B22" />
      <rect x="3" y="7" width="10" height="2" fill="#FBB871" />
      {/* Bottom bar */}
      <rect x="2" y="11" width="12" height="3" fill="#3A2B22" />
      <rect x="3" y="12" width="10" height="1" fill="#FFF3E6" />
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
        className="dom-btn-shell h-12 w-12 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBB871]"
      >
        <span
          className="dom-btn-face flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#5C240C] bg-[#FBB871] shadow-[inset_0_2px_0_rgba(255,243,230,0.7),inset_0_-3px_0_#BF5C30,0_4px_0_#291209]"
        >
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
  season: SeasonConfig;
  timeState: TimeOfDayState;
  audioEnabled: boolean;
  showDpad: boolean;
  playerAppearance: CharacterAppearance;
  onClose: () => void;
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
 * 1-Layer Popup Menu (Dom UI & UX Bible v2.0):
 * - Palette: #02 Caramel Macchiato (Dark warm cacao #3A1B0E / #4D2413 + cream #FFF3E6 + honey #FBB871)
 * - 3 Exit Methods: X button, click dimmed backdrop, Escape key.
 * - Responsive: Centered cozy popup on Desktop, Bottom Sheet on Mobile (390px).
 * - Contains Character Customizer summary + Toy Toggles + 4 Animated WebP Banners
 *   with PixelFoilBanner (About Me -> Gallery -> Shop -> Contact).
 */
export function GameMenuPopup({
  mode,
  locale,
  season,
  timeState,
  audioEnabled,
  showDpad,
  playerAppearance,
  onClose,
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
    if (timeState.mode === 'auto') return <Clock className="h-3.5 w-3.5 text-[#FBB871]" />;
    if (timeState.period === 'day') return <Sun className="h-3.5 w-3.5 text-[#FBB871]" />;
    if (timeState.period === 'sunset') return <Sunset className="h-3.5 w-3.5 text-[#EB9C5C]" />;
    return <Moon className="h-3.5 w-3.5 text-[#FFEAD8]" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#200E07]/78 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'vi' ? 'Menu Dom Pixel Art' : 'Dom Pixel Art Menu'}
      onClick={onClose}
    >
      <div
        className="animate-dom-sheet relative flex max-h-[92dvh] w-full max-w-[428px] flex-col overflow-hidden rounded-t-2xl border-2 border-[#7A3E24] bg-[#4D2413] text-[#FFEAD8] shadow-[inset_0_2px_0_rgba(255,234,216,0.12),0_20px_50px_rgba(24,10,4,0.85)] sm:rounded-2xl md:max-w-[680px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Bottom-Sheet Grab Handle */}
        <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[#D9B69E]/45" />
        </div>

        {/* Popup Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#7A3E24]/60 px-4 pb-2.5 pt-2.5 sm:px-5 sm:pt-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 bg-[#FBB871]" />
            <h2 className="font-pixel text-lg font-bold tracking-wider text-[#FBB871]">
              {locale === 'vi' ? 'MENU NGÔI NHÀ DOM' : "DOM'S STUDIO MENU"}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 py-1">
            {mode === 'gallery' && (
              <button
                type="button"
                onClick={onReturnToGame}
                className="dom-btn-shell min-h-[40px] px-1"
              >
                <span className="dom-btn-face dom-stamp-face font-pixel flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold">
                  <Gamepad2 className="h-3.5 w-3.5" />
                  <span>{locale === 'vi' ? 'Vào Game' : 'Play'}</span>
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onReturnToWelcome}
              title={locale === 'vi' ? 'Về trang Welcome' : 'Back to Welcome'}
              aria-label={locale === 'vi' ? 'Về trang Welcome' : 'Back to Welcome'}
              className="dom-btn-shell h-11 w-11"
            >
              <span className="dom-btn-face flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#7A3E24] bg-[#3A1B0E] text-[#FBB871] shadow-[0_2px_0_#291209]">
                <Home className="h-4 w-4" />
              </span>
            </button>

            <button
              id="menu-close-btn"
              type="button"
              onClick={onClose}
              aria-label={locale === 'vi' ? 'Đóng Menu' : 'Close Menu'}
              className="dom-btn-shell h-11 w-11"
            >
              <span className="dom-btn-face flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#7A3E24] bg-[#3A1B0E] text-[#FFEAD8] shadow-[0_2px_0_#291209]">
                <X className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Content: 1-column Bottom Sheet on Mobile, crisp 2-column Showcase on Desktop */}
        <div className="overflow-y-auto px-4 pb-5 pt-3 sm:px-5 sm:pb-5">
          <div className="flex flex-col gap-3 md:grid md:grid-cols-[260px_1fr] md:items-start md:gap-5">
            {/* SECTION 1: Character Customization Card + Quick Toy Toggles */}
            <section className="rounded-xl border-2 border-[#7A3E24] bg-[#3A1B0E] p-3.5">
              <div className="flex items-center gap-3 md:flex-col md:text-center">
                {/* Warm cream pixel avatar stage */}
                <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg border-2 border-[#5C240C] bg-[#FFF3E6] shadow-[inset_0_-2px_0_#E8CBB0] md:h-20 md:w-20">
                  <CharacterPreviewCanvas
                    appearance={playerAppearance}
                    anim="idle"
                    facing="down"
                    scale={2}
                    width={48}
                    height={56}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-pixel text-sm font-bold text-[#FFEAD8] md:text-base">
                    {locale === 'vi' ? 'Nhân vật của bạn' : 'Your Visitor Avatar'}
                  </p>
                  <p className="text-xs text-[#D9B69E]">
                    {locale === 'vi'
                      ? 'Đổi kiểu tóc, áo quần & phụ kiện'
                      : 'Mix outfits, hair & accessories'}
                  </p>

                  {/* Zero-Clip Hitbox row (py-2 -my-2) */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 py-2 -my-2 md:justify-center">
                    {/* Signature Button #1: Ink Stamp */}
                    <button
                      id="menu-customize-btn"
                      type="button"
                      onClick={onOpenCustomizer}
                      className="dom-btn-shell min-h-[40px]"
                    >
                      <span className="dom-btn-face dom-stamp-face font-pixel flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold">
                        <Shirt className="h-3.5 w-3.5" />
                        <span>{locale === 'vi' ? 'Chỉnh nhân vật' : 'Customize'}</span>
                      </span>
                    </button>

                    <button
                      id="menu-randomize-btn"
                      type="button"
                      onClick={onRandomizeAppearance}
                      title={locale === 'vi' ? 'Đổi ngẫu nhiên' : 'Randomize'}
                      aria-label={locale === 'vi' ? 'Đổi ngẫu nhiên' : 'Randomize'}
                      className="dom-btn-shell min-h-[40px]"
                    >
                      <span className="dom-btn-face font-pixel flex items-center gap-1 rounded-lg border-2 border-[#7A3E24] bg-[#4D2413] px-2.5 py-1.5 text-xs text-[#FBB871] shadow-[0_3px_0_#291209]">
                        <Dices className="h-3.5 w-3.5" />
                        <span>{locale === 'vi' ? 'Ngẫu nhiên' : 'Random'}</span>
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Compact Toy Toggle Utility Controls (Zero-Clip Hitbox padding) */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#7A3E24]/60 pt-3 py-2 -mb-2">
                {/* SFX Toy Toggle */}
                <button
                  type="button"
                  onClick={onToggleAudio}
                  className="dom-toy-toggle text-xs"
                  aria-label="Toggle sound"
                >
                  {audioEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#FBB871]" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-[#D9B69E]" />
                  )}
                  <span className="font-pixel text-[11px]">SFX</span>
                  <span className="dom-toy-track" data-on={audioEnabled}>
                    <span className="dom-toy-thumb" />
                  </span>
                </button>

                {/* Language Toy Toggle */}
                <button
                  type="button"
                  onClick={onToggleLocale}
                  className="dom-toy-toggle text-xs"
                  aria-label="Switch language"
                >
                  <span className="font-pixel text-[11px] text-[#FBB871]">
                    {locale.toUpperCase()}
                  </span>
                  <span className="dom-toy-track" data-on={locale === 'en'}>
                    <span className="dom-toy-thumb" />
                  </span>
                </button>

                {/* Time of Day */}
                <button
                  type="button"
                  onClick={onCycleTimeMode}
                  className="dom-toy-toggle text-xs"
                  title={locale === 'vi' ? 'Đổi giờ Ngày/Đêm' : 'Switch Day/Night'}
                >
                  {renderTimeIcon()}
                  <span className="font-mono-code text-[11px]">{timeState.clockText}</span>
                </button>

                {/* Season */}
                <button
                  type="button"
                  onClick={handleCycleSeason}
                  className="dom-toy-toggle text-xs"
                  title={locale === 'vi' ? 'Đổi mùa triển lãm' : 'Switch Season'}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#FBB871]" />
                  <span className="font-pixel text-[11px]">{season.badge[locale]}</span>
                </button>

                {/* D-Pad Toy Toggle */}
                <button
                  type="button"
                  onClick={onToggleDpad}
                  className="dom-toy-toggle text-xs"
                  title={locale === 'vi' ? 'Bật/tắt D-Pad ảo' : 'Toggle Virtual D-Pad'}
                >
                  <span className="font-pixel text-[11px]">PAD</span>
                  <span className="dom-toy-track" data-on={showDpad}>
                    <span className="dom-toy-thumb" />
                  </span>
                </button>
              </div>
            </section>

            {/* Seam #3: Pixel Bayer Dither Divider (Mobile only between sections) */}
            <div className="dom-bayer-seam opacity-80 md:hidden" aria-hidden="true" />

            {/* SECTION 2: 4 Animated WebP Banners with PixelFoilCard (Exact order from Dom's layout!) */}
            <nav
              aria-label={locale === 'vi' ? 'Các khu vực trang web' : 'Site Destinations'}
              className="mx-auto flex w-full max-w-[360px] flex-col gap-2.5 py-0.5 md:max-w-[288px]"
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
    </div>
  );
}
