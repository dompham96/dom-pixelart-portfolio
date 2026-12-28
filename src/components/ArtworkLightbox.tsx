import { useEffect, useState } from 'react';
import {
  ExternalLink,
  Play,
  ShoppingBag,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ArtworkCollection, Locale } from '../types/content';
import { getArtworkImageUrl } from '../game/sprites/placeholderArt';
import { getMerchById } from '../data';
import { soundEngine } from '../audio/SoundEngine';

interface ArtworkLightboxProps {
  collection: ArtworkCollection;
  locale: Locale;
  onClose: () => void;
  onOpenMerch: (merchId?: string) => void;
}

/**
 * Clean Vertical-Scroll Project Detail Popup (replaces the old flipbook UI).
 * Shows the project's full artwork stack (uncropped, zoomable), complete story,
 * YouTube links, and linked Postcard/Merch cards in one effortless vertical scroll.
 */
export function ArtworkLightbox({
  collection,
  locale,
  onClose,
  onOpenMerch,
}: ArtworkLightboxProps) {
  const [zoomMap, setZoomMap] = useState<Record<string, 1 | 2 | 3>>({});

  useEffect(() => {
    setZoomMap({});
  }, [collection.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const cycleZoom = (itemId: string) => {
    setZoomMap((prev) => {
      const cur = prev[itemId] ?? 1;
      const next: 1 | 2 | 3 = cur === 1 ? 2 : cur === 2 ? 3 : 1;
      return { ...prev, [itemId]: next };
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--dom-overlay)] p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={collection.title[locale]}
      onClick={onClose}
    >
      <div
        className="animate-dom-sheet relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border-[3px] border-[var(--dom-border-strong)] bg-[var(--dom-surface)] text-[var(--dom-ink)] shadow-[0_20px_54px_rgba(41,18,9,0.52),0_5px_0_var(--dom-hard-shadow)] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Bottom-Sheet Grab Handle */}
        <div className="flex justify-center bg-[var(--dom-canvas)] pt-2 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[var(--dom-border)]" />
        </div>

        {/* Sticky Popup Header */}
        <div className="flex items-start justify-between gap-3 bg-[var(--dom-canvas)] px-5 pb-3.5 pt-3 sm:px-6 sm:pt-4">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: collection.accentColor }}
              />
              <span className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--dom-ink-muted)]">
                {collection.dateStamp || collection.year} • {collection.items.length}{' '}
                {locale === 'vi'
                  ? 'tác phẩm'
                  : collection.items.length > 1
                    ? 'works'
                    : 'work'}
              </span>
              {collection.status === 'coming_soon' && (
                <span className="font-pixel inline-flex items-center gap-1 rounded-md border border-[var(--dom-accent-strong)]/60 bg-[var(--dom-accent)]/25 px-2 py-0.5 text-[10px] font-bold text-[var(--dom-ink)]">
                  <Sparkles className="h-3 w-3 text-[var(--dom-accent-strong)]" />
                  {locale === 'vi' ? 'Sắp ra mắt' : 'Coming Soon'}
                </span>
              )}
            </div>

            <h2 className="font-pixel text-2xl font-bold tracking-wide text-[var(--dom-accent-strong)] sm:text-3xl">
              {collection.title[locale]}
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--dom-ink-muted)] sm:text-sm">
              {collection.subtitle[locale]}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="dom-btn-shell h-11 w-11 shrink-0"
            aria-label={locale === 'vi' ? 'Đóng' : 'Close'}
          >
            <span className="dom-btn-face flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-accent)] text-[#5C240C] shadow-[0_3px_0_var(--dom-hard-shadow)]">
              <X className="h-5 w-5" strokeWidth={2.5} />
            </span>
          </button>
        </div>

        {/* Seam #3: Pixel Bayer Dither Divider */}
        <div className="dom-bayer-seam shrink-0 opacity-75" aria-hidden="true" />

        {/* Vertical Scroll Content Body */}
        <div className="dom-no-scrollbar flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Artworks List (Full Uncropped Stack) */}
          <div className="space-y-5">
            {collection.items.map((item, idx) => {
              const imgUrl = getArtworkImageUrl(item.proceduralKey, item.src);
              const zoom = zoomMap[item.id] ?? 1;
              const linkedMerch = item.merchId ? getMerchById(item.merchId) : undefined;

              return (
                <figure key={item.id} className="space-y-2.5">
                  {/* Uncropped Pixel Artwork Stage */}
                  <div className="relative flex min-h-[220px] w-full items-center justify-center overflow-auto rounded-xl border-2 border-[var(--dom-border)] bg-[#291209] p-4 shadow-[inset_0_0_24px_rgba(0,0,0,0.45)] sm:min-h-[300px]">
                    <img
                      src={imgUrl}
                      alt={item.title[locale]}
                      style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                      className="pixelated max-h-[52dvh] w-full object-contain transition-transform duration-150"
                    />
                  </div>

                  {/* Artwork Meta & Controls Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {collection.items.length > 1 && (
                          <span className="font-mono-code text-[11px] font-bold text-[var(--dom-accent-strong)]">
                            {String(idx + 1).padStart(2, '0')}/
                            {String(collection.items.length).padStart(2, '0')}
                          </span>
                        )}
                        <span className="font-pixel text-sm font-bold text-[var(--dom-ink)] sm:text-base">
                          {item.title[locale]}
                        </span>
                        {item.dimensions && (
                          <span className="font-mono-code rounded-md border border-[var(--dom-border)] bg-[var(--dom-canvas)] px-2 py-0.5 text-[11px] text-[var(--dom-ink-muted)]">
                            {item.dimensions}
                          </span>
                        )}
                      </div>
                      {item.caption && (
                        <p className="mt-1 text-xs italic leading-relaxed text-[var(--dom-ink-muted)] sm:text-sm">
                          “{item.caption[locale]}”
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => cycleZoom(item.id)}
                        className="pixel-btn flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold"
                      >
                        {zoom === 3 ? (
                          <ZoomOut className="h-3.5 w-3.5" />
                        ) : (
                          <ZoomIn className="h-3.5 w-3.5" />
                        )}
                        <span>{zoom === 1 ? 'FIT' : `${zoom}X`}</span>
                      </button>

                      {linkedMerch && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playChime();
                            onOpenMerch(linkedMerch.id);
                          }}
                          className="dom-btn-shell shrink-0"
                        >
                          <span className="dom-btn-face dom-stamp-face font-pixel flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold">
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>{linkedMerch.format[locale]}</span>
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </figure>
              );
            })}
          </div>

          {/* Story Section */}
          {collection.story.length > 0 && (
            <section className="space-y-3 border-t-2 border-[var(--dom-border)]/55 pt-5">
              <h3 className="font-pixel text-xs font-bold uppercase tracking-widest text-[var(--dom-accent-strong)]">
                {locale === 'vi' ? 'Câu chuyện đằng sau' : 'Behind the Pixels'}
              </h3>
              <div className="space-y-3 text-sm leading-[1.72] text-[var(--dom-ink)] sm:text-base">
                {collection.story.map((para, i) => (
                  <p key={i}>{para[locale]}</p>
                ))}
              </div>
            </section>
          )}

          {/* YouTube Episodes Section */}
          {collection.youtubeIds && collection.youtubeIds.length > 0 && (
            <section className="border-t-2 border-[var(--dom-border)]/55 pt-5">
              <h3 className="font-pixel mb-2.5 text-xs font-bold uppercase tracking-widest text-[var(--dom-accent-strong)]">
                {locale === 'vi' ? 'Xem hoạt ảnh trên YouTube' : 'Watch Animations on YouTube'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {collection.youtubeIds.map((vid, idx) => (
                  <a
                    key={vid}
                    href={`https://www.youtube.com/watch?v=${vid}`}
                    target="_blank"
                    rel="noreferrer"
                    className="pixel-btn flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                  >
                    <Play className="h-3.5 w-3.5 fill-current text-[var(--dom-accent-strong)]" />
                    <span>{locale === 'vi' ? `Tập ${idx + 1}` : `Episode ${idx + 1}`}</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
