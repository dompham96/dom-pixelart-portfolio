import { useEffect, useState } from 'react';
import { X, Copy, Check, ExternalLink, Mail, ShoppingBag, Sparkles, BookOpen } from 'lucide-react';
import type { ArtworkCollection, Locale, MerchItem } from '../types/content';
import { getCollectionById, merchItems, siteProfile } from '../data';
import { getArtworkImageUrl } from '../game/sprites/placeholderArt';
import { soundEngine } from '../audio/SoundEngine';

const BASE = import.meta.env.BASE_URL || '/';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ title, subtitle, onClose, children }: ModalShellProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--dom-overlay)] p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="animate-dom-sheet relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border-[3px] border-[var(--dom-border-strong)] bg-[var(--dom-surface)] text-[var(--dom-ink)] shadow-[0_18px_48px_rgba(41,18,9,0.5),0_5px_0_var(--dom-hard-shadow)] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Bottom-Sheet Grab Handle */}
        <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[var(--dom-border)]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 bg-[var(--dom-canvas)] px-5 pb-3.5 pt-3 sm:px-6 sm:pt-4">
          <div className="min-w-0">
            <h2 className="font-pixel text-2xl font-bold tracking-wide text-[var(--dom-accent-strong)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--dom-ink-muted)] sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="dom-btn-shell h-11 w-11 shrink-0"
            aria-label="Close"
          >
            <span className="dom-btn-face flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-accent)] text-[#5C240C] shadow-[0_3px_0_var(--dom-hard-shadow)]">
              <X className="h-5 w-5" strokeWidth={2.5} />
            </span>
          </button>
        </div>

        {/* Seam #3: Pixel Bayer Dither Divider */}
        <div className="dom-bayer-seam shrink-0 opacity-75" aria-hidden="true" />

        <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

/**
 * Single Shop Item / Service Detail Popup (opened from the Shop Sub-page).
 */
export function ShopItemModal({
  item,
  locale,
  onClose,
  onViewCollection,
  onOpenContact,
}: {
  item: MerchItem;
  locale: Locale;
  onClose: () => void;
  onViewCollection: (col: ArtworkCollection) => void;
  onOpenContact: () => void;
}) {
  const linkedCollection = item.collectionId ? getCollectionById(item.collectionId) : undefined;
  const isService = item.category === 'commission' || item.category === 'collab';

  return (
    <ModalShell
      title={item.title[locale]}
      subtitle={`${item.stageCode ? `${item.stageCode} • ` : ''}${item.format[locale]}`}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.15fr_1fr] md:items-start">
        {/* Uncropped Pixel Preview */}
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[var(--dom-border)] bg-[#291209] p-4 shadow-[inset_0_0_24px_rgba(0,0,0,0.45)]">
          <img
            src={getArtworkImageUrl(item.proceduralKey, item.src)}
            alt={item.title[locale]}
            className="pixelated h-full w-full object-contain"
          />
        </div>

        {/* Specs & Actions */}
        <div className="flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code rounded-md border border-[var(--dom-border)] bg-[var(--dom-canvas)] px-2.5 py-1 text-[11px] font-bold text-[var(--dom-accent-strong)]">
                {item.format[locale]}
              </span>
              {item.available && (
                <span className="inline-flex items-center gap-1 rounded-md border border-[#3E8E41]/45 bg-[#3E8E41]/15 px-2 py-0.5 text-[11px] font-semibold text-[var(--dom-ink)]">
                  <Sparkles className="h-3 w-3 text-[#3E8E41]" />
                  {isService
                    ? locale === 'vi'
                      ? 'Đang mở nhận'
                      : 'Open for Inquiries'
                    : locale === 'vi'
                      ? 'Có sẵn'
                      : 'Available'}
                </span>
              )}
            </div>

            {item.description && (
              <p className="text-sm leading-[1.68] text-[var(--dom-ink)]">
                {item.description[locale]}
              </p>
            )}

            <div className="rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-canvas)] p-3.5">
              <div className="font-pixel mb-1.5 text-xs font-bold uppercase tracking-wider text-[var(--dom-accent-strong)]">
                {isService
                  ? locale === 'vi'
                    ? 'Thông tin & Quy trình'
                    : 'Details & Process'
                  : locale === 'vi'
                    ? 'Quy cách ấn phẩm'
                    : 'Print Specifications'}
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--dom-ink-muted)] sm:text-sm">
                {item.specs.map((sp, i) => (
                  <li key={i}>• {sp[locale]}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {linkedCollection && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playChime();
                  onClose();
                  onViewCollection(linkedCollection);
                }}
                className="pixel-btn flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm"
              >
                <BookOpen className="h-4 w-4" />
                <span>{locale === 'vi' ? 'Xem bộ tranh' : 'View Artbook'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playChime();
                onClose();
                onOpenContact();
              }}
              className="dom-btn-shell min-h-[44px] flex-1"
            >
              <span className="dom-btn-face dom-stamp-face font-pixel flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold">
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {isService
                    ? locale === 'vi'
                      ? 'Nhắn trao đổi'
                      : 'Send Inquiry'
                    : locale === 'vi'
                      ? 'Nhắn đặt mua'
                      : 'Order / Inquire'}
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

export function MerchModal({
  locale,
  highlightId,
  onClose,
  onViewCollection,
  onOpenContact,
}: {
  locale: Locale;
  highlightId?: string;
  onClose: () => void;
  onViewCollection: (col: ArtworkCollection) => void;
  onOpenContact: () => void;
}) {
  return (
    <ModalShell
      title={locale === 'vi' ? 'SHOP & POSTCARD' : 'SHOP & MERCHANDISE'}
      subtitle={
        locale === 'vi'
          ? 'Bộ sưu tập Postcard A5 giấy mỹ thuật C300 kèm bìa kính từ các tác phẩm của Dom'
          : 'A5 300gsm art postcards with protective sleeves crafted from Dom’s pixel works'
      }
      onClose={onClose}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {merchItems.map((item) => {
          const isHighlighted = highlightId === item.id;
          const col = item.collectionId ? getCollectionById(item.collectionId) : undefined;
          return (
            <article
              key={item.id}
              className={`flex flex-col rounded-xl border-2 bg-[var(--dom-canvas)] p-3.5 shadow-[0_4px_0_var(--dom-hard-shadow)] transition duration-200 hover:-translate-y-0.5 ${
                isHighlighted
                  ? 'border-[var(--dom-accent-strong)] ring-2 ring-[var(--dom-accent)]/50'
                  : 'border-[var(--dom-border)]'
              }`}
            >
              {/* Postage-stamp dashed inner showcase mount */}
              <div className="mb-3 aspect-[4/3] overflow-hidden rounded-lg border-2 border-dashed border-[var(--dom-border)] bg-[#291209] p-2.5">
                <img
                  src={getArtworkImageUrl(item.proceduralKey, item.src)}
                  alt={item.title[locale]}
                  className="pixelated h-full w-full object-contain"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <h3 className="font-pixel text-lg font-bold text-[var(--dom-ink)]">
                  {item.title[locale]}
                </h3>
                <span className="font-mono-code shrink-0 rounded-md border border-[var(--dom-border)] bg-[var(--dom-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dom-accent-strong)]">
                  {item.format[locale]}
                </span>
              </div>

              <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[var(--dom-ink-muted)]">
                {item.specs.map((sp, i) => (
                  <li key={i}>• {sp[locale]}</li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2 py-2 -my-2 pt-3">
                {col && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playChime();
                      onClose();
                      onViewCollection(col);
                    }}
                    className="pixel-btn min-h-[40px] flex-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
                  >
                    {locale === 'vi' ? 'Xem tác phẩm' : 'View Artwork'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playChime();
                    onClose();
                    onOpenContact();
                  }}
                  className="dom-btn-shell min-h-[40px] flex-1"
                >
                  <span className="dom-btn-face dom-stamp-face font-pixel flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold">
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>{locale === 'vi' ? 'Nhắn đặt mua' : 'Inquire'}</span>
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </ModalShell>
  );
}

export function AboutModal({
  locale,
  onClose,
  onOpenContact,
}: {
  locale: Locale;
  onClose: () => void;
  onOpenContact: () => void;
}) {
  return (
    <ModalShell
      title={locale === 'vi' ? 'VỀ DOM (PHÚ SỸ)' : 'ABOUT DOM (PHÚ SỸ)'}
      subtitle={`“${siteProfile.tagline[locale]}” • ${siteProfile.location[locale]}`}
      onClose={onClose}
    >
      <div className="space-y-4 text-sm leading-[1.65] text-[var(--dom-ink)] sm:text-base">
        {/* Handcrafted Artist Intro Banner Card */}
        <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-canvas)] p-4 sm:flex-row">
          <img
            src={`${BASE}assets/ui/banner-about.webp`}
            alt="Dom Pixel Artist"
            className="pixelated h-auto w-full max-w-[240px] shrink-0 drop-shadow-[0_4px_0_rgba(92,36,12,0.45)]"
          />
          <div className="text-center sm:text-left">
            <p className="font-pixel text-xl font-bold text-[var(--dom-accent-strong)]">
              {locale === 'vi' ? 'Chuyện của những chấm nhỏ' : 'Stories of Tiny Dots'}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--dom-ink-muted)] sm:text-sm">
              Pixel Artist • Storyteller • Game Enthusiast
            </p>
            <p className="font-mono-code mt-2 inline-block rounded-md border border-[var(--dom-border)] bg-[var(--dom-surface)] px-2.5 py-1 text-[11px] text-[var(--dom-ink-muted)]">
              {siteProfile.location[locale]}
            </p>
          </div>
        </div>

        <div className="space-y-3.5 max-w-[65ch]">
          {siteProfile.aboutParagraphs.map((p, idx) => (
            <p key={idx}>{p[locale]}</p>
          ))}
        </div>

        <div className="dom-bayer-seam my-2 opacity-60" aria-hidden="true" />

        <div className="py-2 -my-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playChime();
              onClose();
              onOpenContact();
            }}
            className="dom-btn-shell min-h-[44px]"
          >
            <span className="dom-btn-face dom-stamp-face font-pixel flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold">
              <Mail className="h-4 w-4" />
              <span>{locale === 'vi' ? 'Kết nối & Cà phê cùng Dom' : 'Connect with Dom'}</span>
            </span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function ContactModal({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteProfile.email);
      setCopied(true);
      soundEngine.playChime();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <ModalShell
      title={locale === 'vi' ? 'LIÊN HỆ VỚI DOM' : 'CONTACT DOM'}
      subtitle={
        locale === 'vi'
          ? 'Commission, hợp tác dự án, đặt Postcard hoặc cà phê trò chuyện'
          : 'Commissions, collaborations, postcards, or a quiet coffee chat'
      }
      onClose={onClose}
    >
      <p className="max-w-[65ch] text-sm leading-[1.65] text-[var(--dom-ink)] sm:text-base">
        {siteProfile.contactMessage[locale]}
      </p>

      {/* Email block */}
      <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-canvas)] p-4 shadow-[0_3px_0_var(--dom-hard-shadow)] sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-accent)] text-[#5C240C]">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <div className="font-mono-code text-[11px] uppercase text-[var(--dom-ink-muted)]">
              Email
            </div>
            <a
              href={`mailto:${siteProfile.email}`}
              className="font-mono-code text-sm font-semibold text-[var(--dom-ink)] hover:text-[var(--dom-accent-strong)]"
            >
              {siteProfile.email}
            </a>
          </div>
        </div>
        <button
          type="button"
          onClick={copyEmail}
          className="dom-btn-shell min-h-[42px]"
        >
          <span
            className={`dom-btn-face font-pixel flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-bold shadow-[0_3px_0_var(--dom-hard-shadow)] ${
              copied
                ? 'border-[#2E6B3E] bg-[#7FAD70] text-[#1D3B23]'
                : 'dom-stamp-face'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>
              {copied
                ? locale === 'vi'
                  ? 'Đã chép!'
                  : 'Copied!'
                : locale === 'vi'
                  ? 'Chép Email'
                  : 'Copy Email'}
            </span>
          </span>
        </button>
      </div>

      <div className="dom-bayer-seam my-5 opacity-65" aria-hidden="true" />

      {/* Social Links */}
      <div>
        <p className="font-pixel mb-3 text-sm font-bold uppercase tracking-wider text-[var(--dom-accent-strong)]">
          {locale === 'vi' ? 'Tìm Dom trên mạng xã hội' : 'Find Dom online'}
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {siteProfile.socials.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="pixel-btn flex min-h-[52px] items-center justify-between rounded-xl px-3.5 py-2.5 text-left"
            >
              <div className="min-w-0">
                <div className="font-pixel text-sm font-bold text-[var(--dom-ink)]">{s.label}</div>
                <div className="font-mono-code truncate text-[11px] text-[var(--dom-ink-muted)]">
                  {s.handle}
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-[var(--dom-accent-strong)]" />
            </a>
          ))}
        </div>
      </div>
    </ModalShell>
  );
}
