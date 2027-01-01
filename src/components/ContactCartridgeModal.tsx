import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import type { Locale } from '../types/content';
import { siteProfile } from '../data';
import '../styles/contact-cartridge.css';

const BASE = import.meta.env.BASE_URL || '/';
const CONTACT_ASSET = (file: string) => `${BASE}assets/contact/${file}`;

type StickerKey = 'instagram' | 'facebook' | 'email';

interface DialogBeat {
  bx: string;
  by: string;
  mbx: string;
  mby: string;
  holdMs: number;
  text: Record<Locale, string>;
}

const DIALOG_BEATS: ReadonlyArray<DialogBeat> = [
  {
    bx: '4px',
    by: '-34px',
    mbx: '-10px',
    mby: '-4px',
    holdMs: 1700,
    text: {
      vi: 'Mến chào bạn.',
      en: 'Warm hello there.',
    },
  },
  {
    bx: '14px',
    by: '18px',
    mbx: '8px',
    mby: '4px',
    holdMs: 2200,
    text: {
      vi: 'Dom rất vui khi bạn\nđã tìm tới trang này.',
      en: "I'm so glad you\nfound your way here.",
    },
  },
  {
    bx: '0px',
    by: '-44px',
    mbx: '-14px',
    mby: '-8px',
    holdMs: 1800,
    text: {
      vi: 'Dom hơi hướng nội…',
      en: "I'm a bit of an introvert…",
    },
  },
  {
    bx: '12px',
    by: '12px',
    mbx: '6px',
    mby: '2px',
    holdMs: 2300,
    text: {
      vi: 'nhưng Dom cũng không ngại\nkết nối và hợp tác,',
      en: 'but I never mind\nconnecting and collaborating,',
    },
  },
  {
    bx: '2px',
    by: '-24px',
    mbx: '-6px',
    mby: '-4px',
    holdMs: 2300,
    text: {
      vi: 'hay chỉ đơn giản là\nmột buổi cà phê thư giãn.',
      en: 'or simply sharing a\nquiet cup of coffee.',
    },
  },
  {
    bx: '10px',
    by: '24px',
    mbx: '10px',
    mby: '4px',
    holdMs: 2600,
    text: {
      vi: 'Hãy **nhắn tin với Dom** nhé.',
      en: 'Feel free to **say hi to Dom**!',
    },
  },
];

const REST_REPLAY_MS = 15000;

interface StickerSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  leftPct: string;
  topPct: string;
  widthPct: string;
  heightPct: string;
  accent: string;
  tip: Record<Locale, string>;
  tornTip: Record<Locale, string>;
  reactText: Record<Locale, string>;
  url?: string;
  email?: string;
}

const IG_SOCIAL = siteProfile.socials.find((s) => s.id === 'instagram');
const FB_SOCIAL = siteProfile.socials.find((s) => s.id === 'facebook-page');

const STICKERS: Record<StickerKey, StickerSpec> = {
  instagram: {
    x: 38,
    y: 48,
    w: 81,
    h: 31,
    leftPct: '28.1481%',
    topPct: '35.5556%',
    widthPct: '60%',
    heightPct: '22.963%',
    accent: '#C94D7C',
    tip: { vi: 'Instagram · @dom.pixelart', en: 'Instagram · @dom.pixelart' },
    tornTip: { vi: 'Mở lại Instagram ↗', en: 'Open Instagram again ↗' },
    reactText: {
      vi: 'Đang mở Instagram\n**@dom.pixelart** ↗',
      en: 'Opening Instagram\n**@dom.pixelart** ↗',
    },
    url: IG_SOCIAL?.url || 'https://www.instagram.com/dom.pixelart',
  },
  facebook: {
    x: 40,
    y: 84,
    w: 33,
    h: 45,
    leftPct: '29.6296%',
    topPct: '62.2222%',
    widthPct: '24.4444%',
    heightPct: '33.3333%',
    accent: '#3B6FD8',
    tip: { vi: 'Facebook · Dom Pixel Art', en: 'Facebook · Dom Pixel Art' },
    tornTip: { vi: 'Mở lại Facebook ↗', en: 'Open Facebook again ↗' },
    reactText: {
      vi: 'Đang mở Facebook\n**Dom Pixel Art** ↗',
      en: 'Opening Facebook\n**Dom Pixel Art** ↗',
    },
    url: FB_SOCIAL?.url || 'https://www.facebook.com/profile.php?id=61577239178321',
  },
  email: {
    x: 80,
    y: 86,
    w: 39,
    h: 44,
    leftPct: '59.2593%',
    topPct: '63.7037%',
    widthPct: '28.8889%',
    heightPct: '32.5926%',
    accent: '#BF5C30',
    tip: {
      vi: `Copy Email · ${siteProfile.email}`,
      en: `Copy Email · ${siteProfile.email}`,
    },
    tornTip: { vi: 'Bấm để chép lại Email', en: 'Click to copy Email again' },
    reactText: {
      vi: `Đã chép **${siteProfile.email}**\nrồi nhé!`,
      en: `Copied **${siteProfile.email}**\nto clipboard!`,
    },
    email: siteProfile.email,
  },
};

const STICKER_KEYS: ReadonlyArray<StickerKey> = ['instagram', 'facebook', 'email'];

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const FOIL_PALETTE: ReadonlyArray<[number, number, number]> = [
  [255, 250, 232],
  [255, 224, 140],
  [150, 234, 255],
  [255, 184, 214],
  [251, 184, 113],
];

interface RichToken {
  text: string;
  bold: boolean;
}

function parseRichTokens(text: string): RichToken[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('**') && part.endsWith('**')
        ? { text: part.slice(2, -2), bold: true }
        : { text: part, bold: false }
    );
}

function renderTypedRichTokens(tokens: ReadonlyArray<RichToken>, limit: number): React.ReactNode[] {
  let remaining = limit;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < tokens.length && remaining > 0; i++) {
    const tok = tokens[i];
    const slice = tok.text.slice(0, remaining);
    remaining -= slice.length;
    out.push(tok.bold ? <strong key={i}>{slice}</strong> : <span key={i}>{slice}</span>);
  }
  return out;
}

function pickDifferent(cur: number, max: number): number {
  let next = cur;
  while (next === cur) {
    next = 1 + Math.floor(Math.random() * max);
  }
  return next;
}

interface SmearParticle {
  start: number;
  duration: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface PaperSpark {
  start: number;
  duration: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

interface StickerAnimState {
  peeled: boolean;
  peeling: boolean;
  peelStart: number;
  hover: boolean;
  peelProg: number;
  targetHover: number;
}

export interface ContactCartridgeModalProps {
  locale: Locale;
  onClose: () => void;
}

export function ContactCartridgeModal({ locale, onClose }: ContactCartridgeModalProps) {
  const [colorIdx, setColorIdx] = useState(1);
  const [artIdx, setArtIdx] = useState(1);
  const [isHoldingBack, setIsHoldingBack] = useState(false);
  const [isOpening, setIsOpening] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  // Auto-playing 6-beat Living Dialogue state (-1 = resting/centered)
  const [dialogIdx, setDialogIdx] = useState(-1);
  const [reactionText, setReactionText] = useState<string | null>(null);
  const [bubbleEnterKey, setBubbleEnterKey] = useState(0);
  const [cameFromCenter, setCameFromCenter] = useState(false);
  const [typedLen, setTypedLen] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  const [cursorTip, setCursorTip] = useState<{
    visible: boolean;
    label: string;
    bg: string;
    x: number;
    y: number;
  }>({ visible: false, label: '', bg: '#472010', x: -999, y: -999 });

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const cartOuterRef = useRef<HTMLDivElement | null>(null);
  const cartTiltRef = useRef<HTMLDivElement | null>(null);
  const stickersCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const backFoilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubbleFrameRef = useRef<HTMLDivElement | null>(null);
  const stickerBtnRefs = useRef<Record<StickerKey, HTMLButtonElement | null>>({
    instagram: null,
    facebook: null,
    email: null,
  });

  const isClosingRef = useRef(false);
  const isHoldingBackRef = useRef(false);
  const sfxEnabledRef = useRef(true);
  const colorIdxRef = useRef(1);
  const artIdxRef = useRef(1);
  const dialogIdxRef = useRef(-1);
  const reactionTextRef = useRef<string | null>(null);
  const localeRef = useRef<Locale>(locale);
  localeRef.current = locale;

  const pointerRef = useRef({ x: 0, y: 0 });
  const glintWaveRef = useRef(1.0);
  const stickerPixelsRef = useRef<Record<StickerKey, Uint8ClampedArray | null>>({
    instagram: null,
    facebook: null,
    email: null,
  });
  const backArtMaskRef = useRef<Uint8Array | null>(null);
  const stickerStateRef = useRef<Record<StickerKey, StickerAnimState>>({
    instagram: { peeled: false, peeling: false, peelStart: 0, hover: false, peelProg: 0, targetHover: 0 },
    facebook: { peeled: false, peeling: false, peelStart: 0, hover: false, peelProg: 0, targetHover: 0 },
    email: { peeled: false, peeling: false, peelStart: 0, hover: false, peelProg: 0, targetHover: 0 },
  });

  const smearsRef = useRef<SmearParticle[]>([]);
  const sparksRef = useRef<PaperSpark[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const colorSwapTimerRef = useRef<number | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const restTimerRef = useRef<number | null>(null);

  isHoldingBackRef.current = isHoldingBack;
  colorIdxRef.current = colorIdx;
  artIdxRef.current = artIdx;
  dialogIdxRef.current = dialogIdx;
  reactionTextRef.current = reactionText;

  const isDialogVisible = reactionText !== null || dialogIdx >= 0;

  const activeRawText = useMemo(() => {
    if (reactionText !== null) return reactionText;
    if (dialogIdx >= 0 && dialogIdx < DIALOG_BEATS.length) {
      return DIALOG_BEATS[dialogIdx].text[locale];
    }
    return '';
  }, [reactionText, dialogIdx, locale]);

  const richTokens = useMemo(() => parseRichTokens(activeRawText), [activeRawText]);
  const fullPlainText = useMemo(
    () => richTokens.map((t) => t.text).join(''),
    [richTokens]
  );

  // Retro Web Audio Synthesizer (crisp paper peel, flip whoosh, typing blip, close blip)
  const ensureAudio = useCallback(() => {
    if (!sfxEnabledRef.current) return null;
    if (!audioCtxRef.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) audioCtxRef.current = new AC();
    }
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state !== 'running') {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  }, []);

  const playTypeBlip = useCallback((ch: string) => {
    const ctx = audioCtxRef.current;
    if (!sfxEnabledRef.current || !ctx || ctx.state !== 'running') return;
    if (ch === ' ' || ch === '.' || ch === ',' || ch === '\n' || ch === '…') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const pitch = 430 + ((ch.charCodeAt(0) * 17) % 140);
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.85, now + 0.028);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.026, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.034);
  }, []);

  const playPeelSfx = useCallback(() => {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.19);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.55;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(1600, now);
    filt.frequency.exponentialRampToValueAtTime(3400, now + 0.18);
    filt.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start(now);

    [587.33, 880].forEach((freq, i) => {
      const t = now + 0.08 + i * 0.06;
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, t);
      og.gain.setValueAtTime(0.001, t);
      og.gain.linearRampToValueAtTime(0.08, t + 0.01);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(og);
      og.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.16);
    });
  }, [ensureAudio]);

  const playFlipSfx = useCallback(() => {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(320, now);
    o.frequency.exponentialRampToValueAtTime(640, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.14);
  }, [ensureAudio]);

  const playCloseBlip = useCallback(() => {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(480, now);
    o.frequency.exponentialRampToValueAtTime(160, now + 0.14);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.16);
  }, [ensureAudio]);

  const clearDialogTimers = useCallback(() => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (restTimerRef.current !== null) {
      window.clearTimeout(restTimerRef.current);
      restTimerRef.current = null;
    }
  }, []);

  // Preload all 4 cartridge colors + 7 artworks softly & extract 1:1 RGBA sticker pixels
  useEffect(() => {
    let cancelled = false;
    const loadRgba = (src: string, w: number, h: number, cb: (data: Uint8ClampedArray) => void) => {
      const im = new Image();
      im.onload = () => {
        if (cancelled) return;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const cctx = c.getContext('2d');
        if (!cctx) return;
        cctx.imageSmoothingEnabled = false;
        cctx.drawImage(im, 0, 0, w, h);
        cb(cctx.getImageData(0, 0, w, h).data);
      };
      im.src = src;
    };

    STICKER_KEYS.forEach((key) => {
      const spec = STICKERS[key];
      loadRgba(CONTACT_ASSET(`sticker-${key}-new.webp`), spec.w, spec.h, (rgba) => {
        stickerPixelsRef.current[key] = rgba;
      });
    });

    // Warm browser cache for randomized colors & back artworks
    for (let i = 1; i <= 4; i++) {
      const f = new Image();
      f.src = CONTACT_ASSET(`front-color-${i}.webp`);
      const b = new Image();
      b.src = CONTACT_ASSET(`back-color-${i}.webp`);
    }
    for (let i = 1; i <= 7; i++) {
      const a = new Image();
      a.src = CONTACT_ASSET(`back-art-${i}.webp`);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // Extract 1:1 alpha mask for active Back Artwork whenever artIdx changes (for Selective Pixel Foil)
  useEffect(() => {
    let cancelled = false;
    const im = new Image();
    im.onload = () => {
      if (cancelled) return;
      const c = document.createElement('canvas');
      c.width = 135;
      c.height = 135;
      const cctx = c.getContext('2d');
      if (!cctx) return;
      cctx.imageSmoothingEnabled = false;
      cctx.drawImage(im, 0, 0, 135, 135);
      const data = cctx.getImageData(0, 0, 135, 135).data;
      const mask = new Uint8Array(135 * 135);
      for (let i = 0; i < mask.length; i++) {
        mask[i] = data[i * 4 + 3] > 24 ? 1 : 0;
      }
      backArtMaskRef.current = mask;
    };
    im.src = CONTACT_ASSET(`back-art-${artIdx}.webp`);
    return () => {
      cancelled = true;
    };
  }, [artIdx]);

  // Synchronized Pixel Smear shooting from Cartridge -> Bubble Ghost-Frame
  const firePixelSmear = useCallback(() => {
    const cartEl = cartOuterRef.current;
    const frameEl = bubbleFrameRef.current;
    if (!cartEl || !frameEl) return;
    const cRect = cartEl.getBoundingClientRect();
    const fRect = frameEl.getBoundingClientRect();
    if (!cRect.width || !fRect.width) return;
    const isDesk = window.innerWidth >= 768;
    const x0 = cRect.left + (isDesk ? cRect.width * 0.88 : cRect.width * 0.5);
    const y0 = cRect.top + (isDesk ? cRect.height * 0.38 : cRect.height * 0.12);
    const x1 = fRect.left + (isDesk ? 18 : fRect.width * 0.5);
    const y1 = fRect.top + (isDesk ? 42 : fRect.height - 14);
    smearsRef.current = [{ start: performance.now(), duration: 270, x0, y0, x1, y1 }];
  }, []);

  const enterRestPeriod = useCallback(() => {
    clearDialogTimers();
    setDialogIdx(-1);
    setReactionText(null);
    setIsTyping(false);
    setTypedLen(0);
    restTimerRef.current = window.setTimeout(() => {
      if (isClosingRef.current) return;
      setCameFromCenter(true);
      setReactionText(null);
      setDialogIdx(0);
      setBubbleEnterKey((k) => k + 1);
    }, REST_REPLAY_MS);
  }, [clearDialogTimers]);

  const showDialogueBeat = useCallback(
    (nextIdx: number, customReaction: string | null = null) => {
      clearDialogTimers();
      const wasHidden = dialogIdxRef.current < 0 && reactionTextRef.current === null;
      setCameFromCenter(wasHidden);
      if (customReaction !== null) {
        setReactionText(customReaction);
      } else {
        setReactionText(null);
        setDialogIdx(nextIdx);
      }
      setBubbleEnterKey((k) => k + 1);
    },
    [clearDialogTimers]
  );

  // Pocket Toss Open -> auto-start Beat 1 cleanly after landing
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIsOpening(false);
      setDialogIdx(0);
      setBubbleEnterKey(1);
      return;
    }

    openTimerRef.current = window.setTimeout(() => {
      setIsOpening(false);
      if (!isClosingRef.current) {
        setCameFromCenter(true);
        setDialogIdx(0);
        setBubbleEnterKey(1);
      }
    }, 660);

    return () => {
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  // Typewriter + Auto-Advance + 15s Auto-Replay lifecycle
  useEffect(() => {
    if (!isDialogVisible || fullPlainText.length === 0) return;
    clearDialogTimers();

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scheduleAutoNext = () => {
      const holdMs =
        reactionText !== null
          ? 3000
          : DIALOG_BEATS[Math.max(0, dialogIdx)]?.holdMs ?? 2100;
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        if (isClosingRef.current) return;
        if (reactionTextRef.current !== null) {
          if (dialogIdxRef.current >= 0 && dialogIdxRef.current < DIALOG_BEATS.length - 1) {
            showDialogueBeat(dialogIdxRef.current + 1);
          } else {
            enterRestPeriod();
          }
        } else if (dialogIdxRef.current < DIALOG_BEATS.length - 1) {
          showDialogueBeat(dialogIdxRef.current + 1);
        } else {
          enterRestPeriod();
        }
      }, holdMs);
    };

    if (reduced) {
      setTypedLen(fullPlainText.length);
      setIsTyping(false);
      scheduleAutoNext();
      return () => clearDialogTimers();
    }

    let pos = 0;
    setTypedLen(0);
    setIsTyping(true);

    const stepChar = () => {
      if (pos < fullPlainText.length) {
        pos += 1;
        setTypedLen(pos);
        const ch = fullPlainText[pos - 1];
        playTypeBlip(ch);
        const delay =
          ch === '.' || ch === '…' || ch === '!' ? 115 : ch === ',' || ch === '\n' ? 75 : 26;
        typingTimerRef.current = window.setTimeout(stepChar, delay);
      } else {
        setIsTyping(false);
        scheduleAutoNext();
      }
    };

    typingTimerRef.current = window.setTimeout(stepChar, cameFromCenter ? 180 : 35);
    return () => clearDialogTimers();
  }, [
    bubbleEnterKey,
    isDialogVisible,
    fullPlainText,
    reactionText,
    dialogIdx,
    cameFromCenter,
    clearDialogTimers,
    playTypeBlip,
    showDialogueBeat,
    enterRestPeriod,
  ]);

  // Fire Pixel Smear synchronized to committed Ghost-Frame rect
  useLayoutEffect(() => {
    if (bubbleEnterKey === 0 || !isDialogVisible) return;
    if (cameFromCenter) {
      const id = window.setTimeout(() => firePixelSmear(), 160);
      return () => window.clearTimeout(id);
    }
    firePixelSmear();
  }, [bubbleEnterKey, isDialogVisible, cameFromCenter, firePixelSmear]);

  // Cleanup all timers & Web Audio on unmount
  useEffect(() => {
    return () => {
      clearDialogTimers();
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (colorSwapTimerRef.current !== null) window.clearTimeout(colorSwapTimerRef.current);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [clearDialogTimers]);

  // Snappy Exit close sequence
  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    clearDialogTimers();
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onClose();
      return;
    }
    playCloseBlip();
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 235);
  }, [clearDialogTimers, onClose, playCloseBlip]);

  // Press-and-Hold Flip Button handlers (hold -> flip 180° + randomize color & artwork; release -> return to front)
  const resetPeeledStickers = useCallback(() => {
    STICKER_KEYS.forEach((k) => {
      const st = stickerStateRef.current[k];
      st.peeled = false;
      st.peeling = false;
      st.peelProg = 0;
    });
  }, []);

  const startHoldBack = useCallback(() => {
    if (isClosingRef.current || isHoldingBackRef.current) return;
    setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    // Immediately randomize back artwork (invisible at 0° before flip begins)
    setArtIdx((cur) => pickDifferent(cur, 7));
    setIsHoldingBack(true);
    playFlipSfx();

    // Swap cartridge color cleanly right at 90° edge-on (~150ms into 440ms flip)
    if (colorSwapTimerRef.current !== null) window.clearTimeout(colorSwapTimerRef.current);
    colorSwapTimerRef.current = window.setTimeout(() => {
      colorSwapTimerRef.current = null;
      if (!isHoldingBackRef.current) return;
      setColorIdx((cur) => pickDifferent(cur, 4));
      resetPeeledStickers();
      glintWaveRef.current = 1.0;
    }, 150);
  }, [playFlipSfx, resetPeeledStickers]);

  const endHoldBack = useCallback(() => {
    if (colorSwapTimerRef.current !== null) {
      window.clearTimeout(colorSwapTimerRef.current);
      colorSwapTimerRef.current = null;
    }
    setIsHoldingBack((prev) => {
      if (prev) {
        glintWaveRef.current = 1.0;
      }
      return false;
    });
  }, []);

  useEffect(() => {
    if (!isHoldingBack) return;
    const release = () => endHoldBack();
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('blur', release);
    };
  }, [isHoldingBack, endHoldBack]);

  // Escape key close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        requestClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  // Spawn crisp pixel paper dust on sticker peel
  const spawnPaperSparks = useCallback((btnEl: HTMLButtonElement | null) => {
    if (!btnEl) return;
    const rect = btnEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.55;
    const cy = rect.top + rect.height * 0.55;
    const cols = ['#FFFDF8', '#F6E2C6', '#FBB871', '#FFE49E'];
    const now = performance.now();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * 0.8 + Math.random() * Math.PI * 0.85;
      const spd = 28 + Math.random() * 44;
      sparksRef.current.push({
        start: now,
        duration: 420 + Math.random() * 180,
        x: cx + (Math.random() - 0.5) * rect.width * 0.35,
        y: cy + (Math.random() - 0.5) * rect.height * 0.35,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 16,
        size: i % 2 === 0 ? 6 : 4,
        color: cols[i % cols.length],
      });
    }
  }, []);

  const handleStickerClick = useCallback(
    (key: StickerKey) => {
      if (isClosingRef.current || isHoldingBackRef.current) return;
      const spec = STICKERS[key];
      const st = stickerStateRef.current[key];
      const loc = localeRef.current;

      if (spec.email && navigator.clipboard) {
        void navigator.clipboard.writeText(spec.email).catch(() => {});
      }

      if (st.peeled || st.peeling) {
        playFlipSfx();
        showDialogueBeat(dialogIdxRef.current, spec.reactText[loc]);
        if (spec.url) {
          window.open(spec.url, '_blank', 'noopener,noreferrer');
        }
        return;
      }

      st.peeling = true;
      st.peelStart = performance.now();
      playPeelSfx();
      spawnPaperSparks(stickerBtnRefs.current[key]);
      setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      showDialogueBeat(dialogIdxRef.current, spec.reactText[loc]);

      if (spec.url) {
        window.setTimeout(() => {
          window.open(spec.url, '_blank', 'noopener,noreferrer');
        }, 420);
      }
    },
    [playFlipSfx, playPeelSfx, showDialogueBeat, spawnPaperSparks]
  );

  // Manual bubble triangle controls (◀ ▶)
  const handleBubbleNext = useCallback(() => {
    ensureAudio();
    if (isTyping) {
      clearDialogTimers();
      setTypedLen(fullPlainText.length);
      setIsTyping(false);
      const holdMs =
        reactionTextRef.current !== null
          ? 2600
          : DIALOG_BEATS[Math.max(0, dialogIdxRef.current)]?.holdMs ?? 2000;
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        if (reactionTextRef.current !== null || dialogIdxRef.current >= DIALOG_BEATS.length - 1) {
          enterRestPeriod();
        } else {
          showDialogueBeat(dialogIdxRef.current + 1);
        }
      }, holdMs);
      return;
    }
    if (reactionTextRef.current !== null || dialogIdxRef.current >= DIALOG_BEATS.length - 1) {
      showDialogueBeat(0);
    } else {
      showDialogueBeat(dialogIdxRef.current + 1);
    }
  }, [ensureAudio, isTyping, clearDialogTimers, fullPlainText.length, enterRestPeriod, showDialogueBeat]);

  const handleBubblePrev = useCallback(() => {
    ensureAudio();
    const prev = dialogIdxRef.current <= 0 ? DIALOG_BEATS.length - 1 : dialogIdxRef.current - 1;
    showDialogueBeat(prev);
  }, [ensureAudio, showDialogueBeat]);

  // Screen-space coordinate hit-test for the 3 stickers (100% immune to 3D tilt/float hit-test quirks)
  const hitTestSticker = useCallback((clientX: number, clientY: number): StickerKey | null => {
    if (isHoldingBackRef.current || isClosingRef.current) return null;
    for (const key of STICKER_KEYS) {
      const btn = stickerBtnRefs.current[key];
      if (!btn) continue;
      const r = btn.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return key;
      }
    }
    return null;
  }, []);

  // Main unified RAF loop: 1:1 135x135 pure-pixel stickers + bottom-right 45° peel + Pixel Foil + Smear/Sparks
  useEffect(() => {
    const flapBuf = new Uint8Array(135 * 135);
    let rafId = 0;

    const drawBackArtFoil = (stripe: number, power: number) => {
      const c = backFoilCanvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const mask = backArtMaskRef.current;
      if (!mask || power <= 0.02) {
        ctx.clearRect(0, 0, 135, 135);
        return;
      }
      const imgData = ctx.createImageData(135, 135);
      const dst = imgData.data;
      const bandW = 0.24;
      const maxA = Math.round(175 * power);
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      for (let y = 0; y < 135; y++) {
        const row = BAYER4[y & 3];
        const ny = y / 135;
        for (let x = 0; x < 135; x++) {
          const pIdx = y * 135 + x;
          if (mask[pIdx] === 0) continue;
          const nx = x / 135;
          const diag = nx * 0.78 + ny * 0.48;
          const d1 = Math.abs(diag - stripe);
          const d2 = Math.abs(diag - (stripe - 0.26));
          const i1 = Math.max(0, 1 - d1 / bandW);
          const i2 = Math.max(0, 1 - d2 / 0.09) * 0.48;
          const intensity = Math.min(1, i1 + i2) * power;
          if (intensity <= 0.05) continue;
          if (intensity > (row[x & 3] + 0.5) / 16) {
            const wave = Math.abs(Math.floor((nx * 5 + ny * 4 + px * 3 - py * 2) * 2)) % FOIL_PALETTE.length;
            const col = intensity > 0.72 ? FOIL_PALETTE[0] : FOIL_PALETTE[wave];
            const idx = pIdx * 4;
            dst[idx] = col[0];
            dst[idx + 1] = col[1];
            dst[idx + 2] = col[2];
            dst[idx + 3] = intensity > 0.72 ? Math.min(220, maxA + 35) : maxA;
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
    };

    const renderAllStickers = (stripe: number, foilPower: number) => {
      const c = stickersCanvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const W = 135;
      const H = 135;

      if (isHoldingBackRef.current) {
        ctx.clearRect(0, 0, W, H);
        return;
      }

      const outImg = ctx.createImageData(W, H);
      const dst = outImg.data;
      const bandW = 0.24;
      const ptrX = pointerRef.current.x;
      const ptrY = pointerRef.current.y;

      for (let ki = 0; ki < STICKER_KEYS.length; ki++) {
        const key = STICKER_KEYS[ki];
        const spec = STICKERS[key];
        const st = stickerStateRef.current[key];
        const src = stickerPixelsRef.current[key];
        if (!src || st.peeled) continue;

        const { x: ox, y: oy, w, h } = spec;
        const prog = st.peelProg;
        const isFlat = prog <= 0.008;
        const maxDiag = w + h - 2;
        const K = isFlat ? maxDiag + 4 : Math.round(maxDiag * (1 - prog * 1.06));
        const detachT = prog > 0.72 ? Math.min(1, (prog - 0.72) / 0.28) : 0;
        const lift = Math.round(detachT * 11);
        const ditherKeep = (1 - detachT) * 16;

        const foilBoost = Math.min(1, foilPower + (st.hover ? 0.45 : 0));
        const stStripe = stripe + ki * 0.11;

        if (!isFlat) flapBuf.fill(0);

        for (let y = 0; y < h; y++) {
          const gy = oy + y;
          const bayerRow = BAYER4[gy & 3];
          const ny = y / h;
          for (let x = 0; x < w; x++) {
            const sIdx = (y * w + x) * 4;
            const sa = src[sIdx + 3];
            if (sa <= 24) continue;

            const diagSum = x + y;
            if (diagSum <= K) {
              const gx = ox + x;
              if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
              let r = src[sIdx];
              let g = src[sIdx + 1];
              let b = src[sIdx + 2];

              if (st.hover) {
                r = Math.min(255, Math.round(r * 1.05 + 6));
                g = Math.min(255, Math.round(g * 1.05 + 5));
                b = Math.min(255, Math.round(b * 1.05 + 4));
              }

              if (foilBoost > 0.04) {
                const nx = x / w;
                const fDiag = nx * 0.78 + ny * 0.48;
                const d1 = Math.abs(fDiag - stStripe);
                const d2 = Math.abs(fDiag - (stStripe - 0.26));
                const i1 = Math.max(0, 1 - d1 / bandW);
                const i2 = Math.max(0, 1 - d2 / 0.09) * 0.48;
                const intensity = Math.min(1, i1 + i2) * foilBoost;
                if (intensity > 0.05 && intensity > (bayerRow[gx & 3] + 0.5) / 16) {
                  const wave =
                    Math.abs(Math.floor((nx * 5 + ny * 4 + ptrX * 3 - ptrY * 2) * 2)) %
                    FOIL_PALETTE.length;
                  const col = intensity > 0.72 ? FOIL_PALETTE[0] : FOIL_PALETTE[wave];
                  const fa = Math.min(0.86, (intensity > 0.72 ? 0.78 : 0.62) * foilBoost);
                  const sr = 255 - ((255 - r) * (255 - col[0])) / 255;
                  const sg = 255 - ((255 - g) * (255 - col[1])) / 255;
                  const sb = 255 - ((255 - b) * (255 - col[2])) / 255;
                  r = Math.round(r + (sr - r) * fa);
                  g = Math.round(g + (sg - g) * fa);
                  b = Math.round(b + (sb - b) * fa);
                }
              }

              const dIdx = (gy * W + gx) * 4;
              dst[dIdx] = r;
              dst[dIdx + 1] = g;
              dst[dIdx + 2] = b;
              dst[dIdx + 3] = sa;
            } else {
              // Exact 45° integer reflection across x + y = K (ZERO anti-aliasing!)
              const rx = ox + (K - y) - lift;
              const ry = oy + (K - x) - lift;
              if (rx >= 0 && ry >= 0 && rx < W && ry < H) {
                flapBuf[ry * W + rx] = diagSum - K <= 2 ? 2 : 1;
              }
            }
          }
        }

        if (isFlat) continue;

        // Hard 1px pixel drop-shadow beneath curled corner
        for (let py = 0; py < H; py++) {
          for (let px = 0; px < W; px++) {
            if (flapBuf[py * W + px] === 0) continue;
            if (detachT > 0 && BAYER4[py & 3][px & 3] >= ditherKeep) continue;
            const sx = px + 1;
            const sy = py + 2;
            if (sx < 0 || sy < 0 || sx >= W || sy >= H || flapBuf[sy * W + sx] !== 0) continue;
            const sIdx = (sy * W + sx) * 4;
            if (dst[sIdx + 3] > 0) {
              dst[sIdx] = Math.round(dst[sIdx] * 0.56);
              dst[sIdx + 1] = Math.round(dst[sIdx + 1] * 0.5);
              dst[sIdx + 2] = Math.round(dst[sIdx + 2] * 0.46);
            } else {
              dst[sIdx] = 34;
              dst[sIdx + 1] = 14;
              dst[sIdx + 2] = 6;
              dst[sIdx + 3] = 138;
            }
          }
        }

        // Crisp 100% pixel-art curled vinyl backing (1px warm dark ink outline + crease + cream)
        for (let py = 0; py < H; py++) {
          const bayerRow = BAYER4[py & 3];
          for (let px = 0; px < W; px++) {
            const v = flapBuf[py * W + px];
            if (v === 0) continue;
            if (detachT > 0 && bayerRow[px & 3] >= ditherKeep) continue;

            const isEdge =
              px === 0 ||
              py === 0 ||
              px === W - 1 ||
              py === H - 1 ||
              flapBuf[py * W + (px - 1)] === 0 ||
              flapBuf[py * W + (px + 1)] === 0 ||
              flapBuf[(py - 1) * W + px] === 0 ||
              flapBuf[(py + 1) * W + px] === 0;

            const dIdx = (py * W + px) * 4;
            if (isEdge) {
              dst[dIdx] = 92;
              dst[dIdx + 1] = 46;
              dst[dIdx + 2] = 24;
              dst[dIdx + 3] = 255;
            } else if (v === 2) {
              dst[dIdx] = 226;
              dst[dIdx + 1] = 194;
              dst[dIdx + 2] = 156;
              dst[dIdx + 3] = 255;
            } else {
              dst[dIdx] = 255;
              dst[dIdx + 1] = 249;
              dst[dIdx + 2] = 236;
              dst[dIdx + 3] = 255;
            }
          }
        }
      }

      ctx.putImageData(outImg, 0, 0);
    };

    const tick = (now: number) => {
      const idlePhase = (now % 4600) / 4600;
      const idleWave = idlePhase < 0.28 ? Math.sin((idlePhase / 0.28) * Math.PI) * 0.72 : 0;
      glintWaveRef.current = Math.max(0, glintWaveRef.current - 0.018);
      const activeTilt = Math.min(1, Math.hypot(pointerRef.current.x, pointerRef.current.y) * 0.9);
      const foilPower = Math.min(1, Math.max(glintWaveRef.current, idleWave, activeTilt * 0.85));
      const stripe =
        glintWaveRef.current > 0.05
          ? 1.25 - glintWaveRef.current * 1.1
          : idleWave > 0.05
            ? 0.05 + (idlePhase / 0.28) * 1.2
            : 0.62 + pointerRef.current.x * 0.5 + pointerRef.current.y * 0.32;

      for (const key of STICKER_KEYS) {
        const st = stickerStateRef.current[key];
        if (st.peeling) {
          const raw = Math.min(1, (now - st.peelStart) / 480);
          const ease = raw < 0.24 ? raw * 0.85 : 0.204 + Math.pow((raw - 0.24) / 0.76, 1.3) * 0.796;
          st.peelProg = ease;
          if (raw >= 1) {
            st.peeling = false;
            st.peeled = true;
            st.peelProg = 1;
          }
        } else if (!st.peeled) {
          const target = st.targetHover ? 0.16 : 0;
          st.peelProg += (target - st.peelProg) * 0.24;
        }
      }

      renderAllStickers(stripe, foilPower);
      drawBackArtFoil(stripe, isHoldingBackRef.current ? Math.max(0.45, foilPower) : 0);

      // FX Canvas (Pixel Smear + Paper Dust)
      const fxc = fxCanvasRef.current;
      if (fxc) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        if (fxc.width !== Math.floor(vw * dpr) || fxc.height !== Math.floor(vh * dpr)) {
          fxc.width = Math.floor(vw * dpr);
          fxc.height = Math.floor(vh * dpr);
          fxc.style.width = `${vw}px`;
          fxc.style.height = `${vh}px`;
        }
        const fctx = fxc.getContext('2d');
        if (fctx) {
          fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          fctx.clearRect(0, 0, vw, vh);

          smearsRef.current = smearsRef.current.filter((s) => now - s.start < s.duration);
          for (const s of smearsRef.current) {
            const p = Math.min(1, (now - s.start) / s.duration);
            const ease = 1 - Math.pow(1 - p, 3);
            const blocks = 14;
            for (let k = 0; k < blocks; k++) {
              const frac = k / blocks;
              const localP = Math.max(0, Math.min(1, ease * 1.35 - frac * 0.35));
              const x = s.x0 + (s.x1 - s.x0) * localP;
              const y = s.y0 + (s.y1 - s.y0) * localP;
              const alpha = (1 - p) * (0.4 + 0.6 * (1 - frac));
              const sz = Math.max(4, Math.round(14 * (1 - p * 0.55) * (1 - frac * 0.4)));
              fctx.fillStyle =
                k % 3 === 0 ? `rgba(251, 184, 113, ${alpha})` : `rgba(255, 253, 248, ${alpha})`;
              fctx.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
            }
          }

          sparksRef.current = sparksRef.current.filter((sp) => now - sp.start < sp.duration);
          for (const sp of sparksRef.current) {
            const p = Math.min(1, (now - sp.start) / sp.duration);
            const ease = 1 - Math.pow(1 - p, 2.3);
            const x = sp.x + sp.vx * ease;
            const y = sp.y + sp.vy * ease + 26 * p * p;
            const sz = Math.max(2, Math.round((sp.size * (1 - p * 0.7)) / 2) * 2);
            fctx.globalAlpha = p < 0.7 ? 0.95 : Math.max(0, (1 - p) * 3.1);
            fctx.fillStyle = sp.color;
            fctx.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
          }
          fctx.globalAlpha = 1;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const activeGeom =
    reactionText !== null
      ? { bx: '8px', by: '-12px', mbx: '0px', mby: '0px' }
      : dialogIdx >= 0
        ? DIALOG_BEATS[dialogIdx]
        : { bx: '0px', by: '0px', mbx: '0px', mby: '0px' };

  const bubbleVars: CSSProperties = {
    '--bx': activeGeom.bx,
    '--by': activeGeom.by,
    '--mbx': activeGeom.mbx,
    '--mby': activeGeom.mby,
  } as CSSProperties;

  return (
    <div
      ref={backdropRef}
      className={`ct-backdrop ${isClosing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'vi' ? 'Liên hệ Dom — Băng game tương tác' : 'Contact Dom — Interactive Cartridge'}
      onClick={requestClose}
      onPointerMove={(e) => {
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        const nx = Math.max(-1, Math.min(1, (e.clientX / vw) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, (e.clientY / vh) * 2 - 1));
        pointerRef.current = { x: nx, y: ny };
        if (cartTiltRef.current && !isHoldingBackRef.current) {
          cartTiltRef.current.style.transform = `rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 8.5).toFixed(2)}deg)`;
        }
        if (e.pointerType === 'mouse') {
          const hit = hitTestSticker(e.clientX, e.clientY);
          STICKER_KEYS.forEach((k) => {
            const isHit = hit === k;
            stickerStateRef.current[k].hover = isHit;
            stickerStateRef.current[k].targetHover = isHit ? 1 : 0;
          });
          if (hit) {
            const spec = STICKERS[hit];
            const st = stickerStateRef.current[hit];
            setCursorTip({
              visible: true,
              label: st.peeled ? spec.tornTip[locale] : spec.tip[locale],
              bg: spec.accent,
              x: Math.min(window.innerWidth - 230, e.clientX + 14),
              y: Math.max(12, e.clientY - 34),
            });
          } else {
            const target = e.target as HTMLElement | null;
            if (!target?.closest?.('.ct-flip-hold-btn')) {
              setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
            }
          }
        }
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
        if (cartTiltRef.current) {
          cartTiltRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
        }
        STICKER_KEYS.forEach((k) => {
          stickerStateRef.current[k].hover = false;
          stickerStateRef.current[k].targetHover = 0;
        });
        setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }}
    >
      {/* Pixel Smear & Paper Dust Canvas */}
      <canvas ref={fxCanvasRef} className="ct-fx-canvas" aria-hidden="true" />

      {/* Simple Cursor-Following Pixel Tooltip */}
      <div
        className={`ct-cursor-tip ${cursorTip.visible ? 'is-visible' : ''}`}
        style={{ transform: `translate3d(${cursorTip.x}px, ${cursorTip.y}px, 0)` }}
        aria-hidden="true"
      >
        <span className="ct-cursor-tip-face" style={{ backgroundColor: cursorTip.bg }}>
          {cursorTip.label}
        </span>
      </div>

      {/* Top-Right Minimal Controls (SFX + Close) */}
      <div className="ct-top-controls" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="ct-px-btn"
          aria-label={sfxEnabled ? 'Mute SFX' : 'Unmute SFX'}
          onClick={() => {
            const next = !sfxEnabled;
            setSfxEnabled(next);
            sfxEnabledRef.current = next;
            if (next) playFlipSfx();
          }}
        >
          <span className="ct-px-btn-face ct-px-btn-cream">
            {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </span>
        </button>

        <button
          type="button"
          className="ct-px-btn"
          aria-label={locale === 'vi' ? 'Đóng' : 'Close'}
          onClick={requestClose}
        >
          <span className="ct-px-btn-face ct-px-btn-terra">
            <X className="h-4 w-4" strokeWidth={3} />
          </span>
        </button>
      </div>

      {/* Main Responsive Stage */}
      <div
        className={`ct-stage ${!isDialogVisible ? 'is-centered' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* GAME DOM CONTACT CARTRIDGE */}
        <div
          ref={cartOuterRef}
          className="ct-cart-outer"
          onPointerDown={(e) => {
            const target = e.target as HTMLElement | null;
            if (target?.closest?.('.ct-flip-hold-btn')) return;
            const hit = hitTestSticker(e.clientX, e.clientY);
            if (hit) {
              e.stopPropagation();
              e.preventDefault();
              handleStickerClick(hit);
            }
          }}
        >
          <div
            className={`ct-cart-toss ${isClosing ? 'is-closing' : isOpening ? 'is-opening' : ''}`}
          >
            <div className={`ct-cart-float ${!isOpening && !isClosing && !isHoldingBack ? 'is-idle-float' : ''}`}>
              <div ref={cartTiltRef} className="ct-cart-tilt">
                <div className={`ct-cart-peek ${isHoldingBack ? 'is-holding-back' : ''}`}>
                  {/* ================= FRONT FACE (4 Colors + 3 Stickers + Torn Residue) ================= */}
                  <div className={`ct-face-front ${isHoldingBack ? 'is-hidden-face' : ''}`}>
                    <img
                      src={CONTACT_ASSET(`front-color-${colorIdx}.webp`)}
                      alt="GAME DOM Contact Cartridge"
                      className="ct-layer"
                      draggable={false}
                    />

                    {/* 3 Interactive Sticker Hit Zones + Dom's Hand-Drawn Torn Paper Residue */}
                    {STICKER_KEYS.map((key) => {
                      const spec = STICKERS[key];
                      return (
                        <button
                          key={key}
                          ref={(el) => {
                            stickerBtnRefs.current[key] = el;
                          }}
                          type="button"
                          className="ct-sticker-zone"
                          data-sticker={key}
                          style={{
                            left: spec.leftPct,
                            top: spec.topPct,
                            width: spec.widthPct,
                            height: spec.heightPct,
                          }}
                          aria-label={spec.tip[locale]}
                          onClick={(e) => {
                            if (e.detail !== 0) return;
                            e.stopPropagation();
                            handleStickerClick(key);
                          }}
                        >
                          <img
                            src={CONTACT_ASSET(`sticker-${key}-torn.webp`)}
                            alt=""
                            className="ct-sticker-torn"
                            draggable={false}
                          />
                        </button>
                      );
                    })}

                    {/* Single 1:1 Native 135x135 Pure-Pixel Canvas: Intact Stickers + Pixel Foil + 45° Bottom-Right Staircase Peel */}
                    <canvas
                      ref={stickersCanvasRef}
                      width={135}
                      height={135}
                      className="ct-layer"
                      style={{ zIndex: 25 }}
                      aria-hidden="true"
                    />
                  </div>

                  {/* ================= BACK FACE (4 Colors x 7 Artworks + Selective Pixel Foil) ================= */}
                  <div className="ct-face-back" aria-hidden="true">
                    <img
                      src={CONTACT_ASSET(`back-color-${colorIdx}.webp`)}
                      alt=""
                      className="ct-layer"
                      draggable={false}
                    />
                    <img
                      src={CONTACT_ASSET(`back-art-${artIdx}.webp`)}
                      alt=""
                      className="ct-layer"
                      data-art-idx={artIdx}
                      data-color-idx={colorIdx}
                      draggable={false}
                    />
                    <canvas
                      ref={backFoilCanvasRef}
                      width={135}
                      height={135}
                      className="ct-foil-overlay"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Press-and-Hold Flip Arrow directly beneath Cartridge (Hold -> Flip 180° & Randomize; Release -> Return Front) */}
          <button
            type="button"
            aria-label={
              locale === 'vi'
                ? 'Giữ để lật xem mặt sau băng game'
                : 'Press and hold to view the back of the cartridge'
            }
            aria-pressed={isHoldingBack}
            className={`ct-flip-hold-btn ${isHoldingBack ? 'is-holding' : ''}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore synthetic pointer events without active pointerId
              }
              startHoldBack();
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              endHoldBack();
            }}
            onPointerCancel={() => endHoldBack()}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
                e.preventDefault();
                e.stopPropagation();
                startHoldBack();
              }
            }}
            onKeyUp={(e) => {
              if (e.code === 'Space' || e.code === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                endHoldBack();
              }
            }}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return;
              setCursorTip({
                visible: true,
                label: locale === 'vi' ? 'Giữ xem mặt sau' : 'Hold to flip',
                bg: '#5C240C',
                x: Math.min(window.innerWidth - 160, e.clientX + 14),
                y: Math.max(12, e.clientY - 34),
              });
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return;
              setCursorTip((prev) =>
                prev.visible
                  ? {
                      ...prev,
                      x: Math.min(window.innerWidth - 160, e.clientX + 14),
                      y: Math.max(12, e.clientY - 34),
                    }
                  : prev
              );
            }}
            onPointerLeave={() => {
              setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
            }}
          >
            <svg
              width="22"
              height="18"
              viewBox="0 0 11 9"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              <rect x="4" y="0" width="4" height="1" fill="currentColor" />
              <rect x="3" y="1" width="1" height="1" fill="currentColor" />
              <rect x="8" y="1" width="1" height="1" fill="currentColor" />
              <rect x="2" y="2" width="1" height="2" fill="currentColor" />
              <rect x="9" y="2" width="1" height="1" fill="currentColor" />
              <rect x="10" y="3" width="1" height="3" fill="currentColor" />
              <rect x="0" y="4" width="5" height="1" fill="currentColor" />
              <rect x="1" y="5" width="3" height="1" fill="currentColor" />
              <rect x="2" y="6" width="1" height="1" fill="currentColor" />
              <rect x="9" y="6" width="1" height="1" fill="currentColor" />
              <rect x="8" y="7" width="1" height="1" fill="currentColor" />
              <rect x="4" y="8" width="4" height="1" fill="currentColor" />
            </svg>
          </button>
        </div>

        {/* ULTRA-MINIMAL DOM LIVING DIALOGUE BUBBLE (Auto-plays 6 beats -> 15s rest -> Auto-replay) */}
        <section className="ct-bubble-slot" aria-live="polite" style={bubbleVars}>
          <div className="ct-bubble-anchor">
            <div ref={bubbleFrameRef} className="ct-bubble-frame">
              {/* Invisible full-size Ghost-Frame locks final (x, y) so typed letters NEVER shift */}
              <div className="ct-bubble-ghost" aria-hidden="true">
                <p className="ct-bubble-text">
                  {isDialogVisible && (
                    <>
                      {renderTypedRichTokens(richTokens, fullPlainText.length)}
                      <span className="ct-typing-cursor ct-cursor-ghost" />
                    </>
                  )}
                </p>
              </div>

              {/* Visible pixel bubble expands smoothly right & down with the cursor */}
              <div
                key={`ct-bub-${bubbleEnterKey}`}
                className={`ct-bubble-wrap ${!isDialogVisible ? 'is-hidden' : 'is-entering'}`}
              >
                <div className="ct-tail-desktop" aria-hidden="true" />
                <div className="ct-bubble-face">
                  <p className="ct-bubble-text">
                    {isDialogVisible && (
                      <>
                        {renderTypedRichTokens(
                          richTokens,
                          isTyping ? typedLen : fullPlainText.length
                        )}
                        {isTyping && <span className="ct-typing-cursor" aria-hidden="true" />}
                      </>
                    )}
                  </p>

                  {isDialogVisible && (
                    <div className="ct-bubble-nav">
                      <button
                        type="button"
                        className="ct-bubble-tri ct-bubble-tri-prev"
                        aria-label={locale === 'vi' ? 'Câu trước' : 'Previous'}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
                          handleBubblePrev();
                        }}
                      >
                        <svg
                          width="10"
                          height="12"
                          viewBox="0 0 5 7"
                          shapeRendering="crispEdges"
                          aria-hidden="true"
                        >
                          <rect x="4" y="0" width="1" height="7" fill="currentColor" />
                          <rect x="3" y="1" width="1" height="5" fill="currentColor" />
                          <rect x="2" y="2" width="1" height="3" fill="currentColor" />
                          <rect x="1" y="3" width="1" height="1" fill="currentColor" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className={`ct-bubble-tri ct-bubble-tri-next ${!isTyping ? 'is-ready' : ''}`}
                        aria-label={locale === 'vi' ? 'Câu tiếp theo' : 'Next'}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
                          handleBubbleNext();
                        }}
                      >
                        <svg
                          width="10"
                          height="12"
                          viewBox="0 0 5 7"
                          shapeRendering="crispEdges"
                          aria-hidden="true"
                        >
                          <rect x="0" y="0" width="1" height="7" fill="currentColor" />
                          <rect x="1" y="1" width="1" height="5" fill="currentColor" />
                          <rect x="2" y="2" width="1" height="3" fill="currentColor" />
                          <rect x="3" y="3" width="1" height="1" fill="currentColor" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
                <div className="ct-tail-mobile" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
