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
    // Mix accent into warm deep cacao (#261612) so pixel art glows cleanly without neon fatigue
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

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const changed = color.toLowerCase() !== currentColorRef.current.toLowerCase();
    if (changed) {
      prevColorRef.current = currentColorRef.current;
      currentColorRef.current = color;
      originRef.current = origin;
      startTimeRef.current = prefersReduced ? -durationMs : performance.now();
    } else if (startTimeRef.current === 0) {
      prevColorRef.current = color;
      currentColorRef.current = color;
      startTimeRef.current = -durationMs;
    }

    const drawFrame = (now: number) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      // Cap internal cell grid slightly on ultra-high-res screens to keep 60fps rock-solid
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

      // Ease-out expansion like a calm pixel water droplet spreading outward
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
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function rasterizeUncropped(img: HTMLImageElement, W: number, H: number): Uint8ClampedArray {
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
 * Frameless, uncropped Pixel Art stage with Bayer 4x4 Ordered Dithering transition.
 * Renders crisp Bayer dithering during the 900ms swap, then reveals the native <img>
 * so animated GIF/WebP artworks keep playing smoothly with zero cropping.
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevSrcRef = useRef<string>(src);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const prevSrc = prevSrcRef.current;
    prevSrcRef.current = src;

    if (!prevSrc || prevSrc === src) {
      setIsTransitioning(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsTransitioning(false);
      return;
    }

    let cancelled = false;
    let rafId = 0;

    setIsTransitioning(true);

    Promise.all([loadImage(prevSrc), loadImage(src)]).then(([prevImg, nextImg]) => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas || !prevImg || !nextImg) {
        setIsTransitioning(false);
        return;
      }

      // 2x finer dither resolution (capped at 224x184) for crisp 50% smaller dither grain
      const W = 224;
      const H = 184;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsTransitioning(false);
        return;
      }

      const prevData = rasterizeUncropped(prevImg, W, H);
      const nextData = rasterizeUncropped(nextImg, W, H);
      const outImg = ctx.createImageData(W, H);
      const dst = outImg.data;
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
          setIsTransitioning(false);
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
    <div className={`relative flex items-center justify-center ${className}`}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={`pixelated h-full w-full object-contain drop-shadow-[0_22px_32px_rgba(0,0,0,0.42)] transition-opacity duration-75 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pixelated pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_22px_32px_rgba(0,0,0,0.42)] ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
