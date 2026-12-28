import { useEffect, useRef, useState } from 'react';

const BAYER_4X4: number[][] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

export interface StageOrigin {
  /** Normalized 0..1 X position within the viewport */
  x: number;
  /** Normalized 0..1 Y position within the viewport */
  y: number;
}

export interface StagePalette {
  bg: string;
  ink: string;
  muted: string;
  accent: string;
  chipBg: string;
  isDark: boolean;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia) &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Computes a harmonious backdrop & high-contrast typography palette from an artwork's
 * explicit `backdropColor` or falls back to a warm muted tone derived from `accentColor`.
 */
export function resolveStagePalette(
  backdropColor?: string,
  accentColor = '#FBB871'
): StagePalette {
  let bg = backdropColor;
  if (!bg) {
    const [ar, ag, ab] = parseHex(accentColor);
    bg = rgbToHex(38 * 0.76 + ar * 0.24, 22 * 0.76 + ag * 0.24, 18 * 0.76 + ab * 0.24);
  }

  const [r, g, b] = parseHex(bg);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const isDark = luminance < 0.52;

  return {
    bg,
    ink: isDark ? '#FFF5EA' : '#3B1809',
    muted: isDark ? 'rgba(255, 240, 224, 0.76)' : 'rgba(92, 36, 12, 0.72)',
    accent: accentColor,
    chipBg: isDark ? 'rgba(255, 255, 255, 0.13)' : 'rgba(92, 36, 12, 0.1)',
    isDark,
  };
}

/**
 * Full-viewport Bayer 4x4 Pixel Dithering Ripple backdrop.
 * Expands radially from the clicked thumbnail coordinates with fine 3px pixel grain
 * and a relaxed 1.1s transition duration.
 */
export function PixelDitherBackdrop({
  color,
  origin,
  pixelSize = 3,
  durationMs = 1100,
}: {
  color: string;
  origin: StageOrigin;
  pixelSize?: number;
  durationMs?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentColorRef = useRef<string>(color);
  const prevColorRef = useRef<string>(color);
  const originRef = useRef<StageOrigin>(origin);
  const startTimeRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const changed = color.toLowerCase() !== currentColorRef.current.toLowerCase();
    if (changed) {
      prevColorRef.current = currentColorRef.current;
      currentColorRef.current = color;
      originRef.current = origin;
      startTimeRef.current = prefersReducedMotion() ? -durationMs : performance.now();
    } else if (startTimeRef.current === 0) {
      prevColorRef.current = color;
      currentColorRef.current = color;
      startTimeRef.current = -durationMs;
    }

    const drawFrame = (now: number) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const effPixel = vw > 1600 ? pixelSize + 1 : pixelSize;
      const cw = Math.max(64, Math.ceil(vw / effPixel));
      const ch = Math.max(64, Math.ceil(vh / effPixel));

      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const rawT =
        startTimeRef.current < 0
          ? 1
          : Math.min(1, Math.max(0, (now - startTimeRef.current) / durationMs));

      if (rawT >= 1) {
        ctx.fillStyle = currentColorRef.current;
        ctx.fillRect(0, 0, cw, ch);
        return;
      }

      const prevRgb = parseHex(prevColorRef.current);
      const nextRgb = parseHex(currentColorRef.current);
      const img = ctx.createImageData(cw, ch);
      const data = img.data;

      const t = 1 - Math.pow(1 - rawT, 2.2);
      const ox = originRef.current.x * cw;
      const oy = originRef.current.y * ch;
      const maxDist = Math.hypot(Math.max(ox, cw - ox), Math.max(oy, ch - oy));
      const feather = Math.max(36, maxDist * 0.28);
      const currentR = t * (maxDist + feather);

      let ptr = 0;
      for (let y = 0; y < ch; y++) {
        const bRow = BAYER_4X4[y & 3];
        const dy = y - oy;
        for (let x = 0; x < cw; x++) {
          const dx = x - ox;
          const dist = Math.hypot(dx, dy);
          const localP = (currentR - dist) / feather;
          const useNew = localP > bRow[x & 3];
          const rgb = useNew ? nextRgb : prevRgb;
          data[ptr++] = rgb[0];
          data[ptr++] = rgb[1];
          data[ptr++] = rgb[2];
          data[ptr++] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      rafRef.current = requestAnimationFrame(drawFrame);
    };

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(drawFrame);

    const onResize = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(drawFrame);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [color, origin, pixelSize, durationMs]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pixelated pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => resolve(img))
          .catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function rasterizeExactContain(img: HTMLImageElement, W: number, H: number): Uint8ClampedArray {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) return new Uint8ClampedArray(W * H * 4);
  ctx.imageSmoothingEnabled = false;

  const natW = Math.max(1, img.naturalWidth || img.width);
  const natH = Math.max(1, img.naturalHeight || img.height);
  const scale = Math.min(W / natW, H / natH);
  const dw = Math.max(1, Math.round(natW * scale));
  const dh = Math.max(1, Math.round(natH * scale));
  const dx = Math.floor((W - dw) / 2);
  const dy = Math.floor((H - dh) / 2);

  ctx.drawImage(img, dx, dy, dw, dh);
  return ctx.getImageData(0, 0, W, H).data;
}

/**
 * Zero-Flicker, Frameless, Uncropped Pixel Art Stage with Bayer 4x4 Ordered Dithering.
 *
 * Key anti-flicker guarantees:
 * 1. The underlying `<img>` stays visible showing the previous image until the
 *    overlay `<canvas>` has decoded both images and painted frame 0 at the exact
 *    container aspect ratio (eliminating layout jump and empty-frame flash).
 * 2. Once frame 0 is painted on `<canvas>`, the underlying `<img>` swaps to the
 *    new decoded `src` behind the opaque canvas.
 * 3. When dithering reaches 100%, the canvas hides cleanly in one frame right over
 *    the already-decoded `<img>` (so GIF/WebP animations keep playing with zero blink!).
 */
export function PixelDitherArtwork({
  src,
  alt,
  durationMs = 900,
  className = '',
}: {
  src: string;
  alt: string;
  durationMs?: number;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const committedSrcRef = useRef<string>(src);
  const [displayedSrc, setDisplayedSrc] = useState<string>(src);
  const [showOverlayCanvas, setShowOverlayCanvas] = useState(false);

  useEffect(() => {
    const prevSrc = committedSrcRef.current;
    if (!prevSrc || prevSrc === src) {
      setDisplayedSrc(src);
      setShowOverlayCanvas(false);
      return;
    }

    if (prefersReducedMotion()) {
      committedSrcRef.current = src;
      setDisplayedSrc(src);
      setShowOverlayCanvas(false);
      return;
    }

    let cancelled = false;
    let rafId = 0;

    // Decode both images BEFORE showing overlay canvas so there is zero blank flash
    Promise.all([loadImage(prevSrc), loadImage(src)]).then(([prevImg, nextImg]) => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      const box = containerRef.current;

      if (!canvas || !box || !prevImg || !nextImg) {
        committedSrcRef.current = src;
        setDisplayedSrc(src);
        setShowOverlayCanvas(false);
        return;
      }

      // Match the exact displayed box aspect ratio so the canvas aligns 1:1 with `object-contain` <img>!
      const rect = box.getBoundingClientRect();
      const boxW = Math.max(120, Math.round(rect.width));
      const boxH = Math.max(120, Math.round(rect.height));
      const ditherCell = Math.max(2, Math.round(Math.max(boxW, boxH) / 230));
      const W = Math.max(64, Math.round(boxW / ditherCell));
      const H = Math.max(64, Math.round(boxH / ditherCell));

      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        committedSrcRef.current = src;
        setDisplayedSrc(src);
        setShowOverlayCanvas(false);
        return;
      }

      const prevData = rasterizeExactContain(prevImg, W, H);
      const nextData = rasterizeExactContain(nextImg, W, H);
      const outImg = ctx.createImageData(W, H);
      const dst = outImg.data;

      // Paint frame 0 (100% prevImg) onto canvas FIRST, then reveal overlay & swap underlying <img>
      dst.set(prevData);
      ctx.putImageData(outImg, 0, 0);
      setShowOverlayCanvas(true);
      committedSrcRef.current = src;
      setDisplayedSrc(src);

      const start = performance.now();
      const feather = 0.44;

      const step = (now: number) => {
        if (cancelled) return;
        const rawT = Math.min(1, Math.max(0, (now - start) / durationMs));
        const t = 1 - Math.pow(1 - rawT, 1.9);

        let ptr = 0;
        for (let y = 0; y < H; y++) {
          const bRow = BAYER_4X4[y & 3];
          for (let x = 0; x < W; x++) {
            const sweep = (1 - x / W) * 0.35;
            const localP = (t * (1 + feather + 0.35) - sweep) / feather;
            const useNew = rawT >= 1 || localP > bRow[x & 3];
            const srcBuf = useNew ? nextData : prevData;
            dst[ptr] = srcBuf[ptr];
            dst[ptr + 1] = srcBuf[ptr + 1];
            dst[ptr + 2] = srcBuf[ptr + 2];
            dst[ptr + 3] = srcBuf[ptr + 3];
            ptr += 4;
          }
        }
        ctx.putImageData(outImg, 0, 0);

        if (rawT < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          // Hold final 100% nextImg frame for 1 paint cycle so underlying decoded <img> is guaranteed ready, then drop overlay cleanly!
          rafId = requestAnimationFrame(() => {
            if (!cancelled) setShowOverlayCanvas(false);
          });
        }
      };

      rafId = requestAnimationFrame(step);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [src, durationMs]);

  return (
    <div ref={containerRef} className={`relative flex items-center justify-center ${className}`}>
      <img
        src={displayedSrc}
        alt={alt}
        draggable={false}
        className="pixelated h-full w-full object-contain drop-shadow-[0_22px_32px_rgba(0,0,0,0.42)]"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pixelated pointer-events-none absolute inset-0 z-10 h-full w-full drop-shadow-[0_22px_32px_rgba(0,0,0,0.42)] ${
          showOverlayCanvas ? 'visible' : 'invisible'
        }`}
      />
    </div>
  );
}

export interface PageTransitionRequest {
  id: number;
  kind: 'reveal' | 'cover_and_reveal';
  color: string;
  origin: StageOrigin;
  onMidpoint?: () => void;
}

/**
 * Full-screen Bayer 4x4 Pixel Dithering Page Curtain for Welcome Page entrance
 * and smooth sub-page navigation (Welcome -> Game, Game <-> Gallery <-> Shop).
 */
export function PixelDitherPageCurtain({
  request,
  onComplete,
}: {
  request: PageTransitionRequest | null;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!request) return;

    if (prefersReducedMotion()) {
      request.onMidpoint?.();
      onCompleteRef.current();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      request.onMidpoint?.();
      onCompleteRef.current();
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      request.onMidpoint?.();
      onCompleteRef.current();
      return;
    }

    let cancelled = false;
    let rafId = 0;

    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const pixelSize = vw > 1600 ? 4 : 3;
    const cw = Math.max(64, Math.ceil(vw / pixelSize));
    const ch = Math.max(64, Math.ceil(vh / pixelSize));
    canvas.width = cw;
    canvas.height = ch;

    const rgb = parseHex(request.color);
    const img = ctx.createImageData(cw, ch);
    const data = img.data;

    const ox = request.origin.x * cw;
    const oy = request.origin.y * ch;
    const maxDist = Math.hypot(Math.max(ox, cw - ox), Math.max(oy, ch - oy));
    const feather = Math.max(34, maxDist * 0.28);

    const coverMs = request.kind === 'reveal' ? 0 : 420;
    const holdMs = request.kind === 'reveal' ? 60 : 80;
    const revealMs = 540;

    let midpointFired = request.kind === 'reveal';
    const start = performance.now();

    const step = (now: number) => {
      if (cancelled) return;
      const elapsed = now - start;

      if (elapsed < coverMs) {
        // Phase 1: Radial Bayer ripple CLOSING from clicked origin
        const rawT = Math.min(1, elapsed / coverMs);
        const t = 1 - Math.pow(1 - rawT, 2.0);
        const currentR = t * (maxDist + feather);

        let ptr = 0;
        for (let y = 0; y < ch; y++) {
          const bRow = BAYER_4X4[y & 3];
          const dy = y - oy;
          for (let x = 0; x < cw; x++) {
            const dx = x - ox;
            const dist = Math.hypot(dx, dy);
            const localP = (currentR - dist) / feather;
            const covered = localP > bRow[x & 3];
            data[ptr++] = rgb[0];
            data[ptr++] = rgb[1];
            data[ptr++] = rgb[2];
            data[ptr++] = covered ? 255 : 0;
          }
        }
        ctx.putImageData(img, 0, 0);
        rafId = requestAnimationFrame(step);
        return;
      }

      if (!midpointFired) {
        midpointFired = true;
        // Solid cover frame while switching React page view behind the curtain
        ctx.fillStyle = request.color;
        ctx.fillRect(0, 0, cw, ch);
        request.onMidpoint?.();
        rafId = requestAnimationFrame(step);
        return;
      }

      const revealElapsed = elapsed - coverMs - holdMs;
      if (revealElapsed < 0) {
        ctx.fillStyle = request.color;
        ctx.fillRect(0, 0, cw, ch);
        rafId = requestAnimationFrame(step);
        return;
      }

      // Phase 2: Radial Bayer ripple OPENING outward to reveal the new page!
      const rawT = Math.min(1, revealElapsed / revealMs);
      const t = 1 - Math.pow(1 - rawT, 2.1);
      const currentR = t * (maxDist + feather);

      let ptr = 0;
      for (let y = 0; y < ch; y++) {
        const bRow = BAYER_4X4[y & 3];
        const dy = y - oy;
        for (let x = 0; x < cw; x++) {
          const dx = x - ox;
          const dist = Math.hypot(dx, dy);
          const localP = (currentR - dist) / feather;
          const revealed = rawT >= 1 || localP > bRow[x & 3];
          data[ptr++] = rgb[0];
          data[ptr++] = rgb[1];
          data[ptr++] = rgb[2];
          data[ptr++] = revealed ? 0 : 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      if (rawT < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        onCompleteRef.current();
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [request]);

  if (!request) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pixelated pointer-events-none fixed inset-0 z-[70] h-full w-full"
    />
  );
}
