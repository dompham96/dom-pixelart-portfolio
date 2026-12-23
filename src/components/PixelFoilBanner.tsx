import { useCallback, useEffect, useRef } from 'react';
import { soundEngine } from '../audio/SoundEngine';

interface PixelFoilBannerProps {
  src: string;
  alt: string;
  nativeWidth: number;
  nativeHeight: number;
  onSelect: () => void;
  className?: string;
}

// 4x4 Bayer ordered dithering matrix (0..15)
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// Soft warm gold/holo foil palette matched to #02 Caramel Macchiato & Dom's banners
const FOIL_PALETTE: Array<[number, number, number]> = [
  [255, 248, 224], // Warm cream sparkle
  [251, 184, 113], // Caramel Gold
  [255, 220, 132], // Honey Glint
  [140, 226, 255], // Subtle Holo Cyan
  [255, 178, 206], // Subtle Holo Rose
];

/**
 * PixelFoilCard tailored for live animated 1x .webp banners:
 * - Preserves 100% native WebP frame animation via crisp `.pixelated` <img>.
 * - Layers a 1:1 native-pixel-grid 4x4 Bayer Dither Foil canvas clipped strictly
 *   to the banner's opaque pixel silhouette (transparent corners stay clean).
 * - Quick tap/click (< 8px drag) triggers `onSelect()` immediately.
 * - Desktop hover & press-and-drag tilt in 3D and slide the soft foil glint.
 */
export function PixelFoilBanner({
  src,
  alt,
  nativeWidth,
  nativeHeight,
  onSelect,
  className = '',
}: PixelFoilBannerProps) {
  const shellRef = useRef<HTMLButtonElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const foilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const alphaMaskRef = useRef<Uint8Array | null>(null);

  const stateRef = useRef({
    rafId: 0,
    hovering: false,
    dragging: false,
    pointerId: -1,
    downX: 0,
    downY: 0,
    movedDist: 0,
    targetX: 0,
    targetY: 0,
    tiltX: 0,
    tiltY: 0,
    foilAlpha: 0,
    reducedMotion: false,
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      stateRef.current.reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
    }
    return () => {
      if (stateRef.current.rafId) {
        cancelAnimationFrame(stateRef.current.rafId);
        stateRef.current.rafId = 0;
      }
    };
  }, []);

  const extractAlphaMask = useCallback(() => {
    const img = imgRef.current;
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const probe = document.createElement('canvas');
    probe.width = nativeWidth;
    probe.height = nativeHeight;
    const pctx = probe.getContext('2d');
    if (!pctx) return;
    pctx.imageSmoothingEnabled = false;
    pctx.clearRect(0, 0, nativeWidth, nativeHeight);
    pctx.drawImage(img, 0, 0, nativeWidth, nativeHeight);
    const data = pctx.getImageData(0, 0, nativeWidth, nativeHeight).data;
    const mask = new Uint8Array(nativeWidth * nativeHeight);
    for (let i = 0; i < mask.length; i++) {
      mask[i] = data[i * 4 + 3] > 24 ? 1 : 0;
    }
    alphaMaskRef.current = mask;
  }, [nativeWidth, nativeHeight]);

  const drawFoilOverlay = useCallback(
    (tiltX: number, tiltY: number, foilAlpha: number) => {
      const canvas = foilCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (foilAlpha <= 0.015) {
        ctx.clearRect(0, 0, nativeWidth, nativeHeight);
        return;
      }

      const mask = alphaMaskRef.current;
      const imgData = ctx.createImageData(nativeWidth, nativeHeight);
      const dst = imgData.data;

      const stripeCenter = 0.6 + tiltX * 0.54 + tiltY * 0.34;
      const bandWidth = 0.17;
      const maxAlpha = Math.round(132 * foilAlpha); // Soft, refined foil glare

      for (let y = 0; y < nativeHeight; y++) {
        const bayerRow = BAYER4[y & 3];
        const ny = y / nativeHeight;
        for (let x = 0; x < nativeWidth; x++) {
          const pIdx = y * nativeWidth + x;
          if (mask && mask[pIdx] === 0) continue;

          const nx = x / nativeWidth;
          const diag = nx * 0.78 + ny * 0.42;
          const d1 = Math.abs(diag - stripeCenter);
          const d2 = Math.abs(diag - (stripeCenter - 0.22));
          const i1 = Math.max(0, 1 - d1 / bandWidth);
          const i2 = Math.max(0, 1 - d2 / 0.065) * 0.42;
          const intensity = Math.min(1, i1 + i2) * foilAlpha;

          if (intensity <= 0.04) continue;

          const thresh = ((bayerRow[x & 3] + 0.5) / 16) * 1.06;
          if (intensity > thresh) {
            const wave =
              Math.abs(Math.floor((nx * 5 + ny * 3 + tiltX * 3.5 - tiltY * 2) * 2)) %
              FOIL_PALETTE.length;
            const col = intensity > 0.72 ? FOIL_PALETTE[0] : FOIL_PALETTE[wave];
            const idx = pIdx * 4;
            dst[idx] = col[0];
            dst[idx + 1] = col[1];
            dst[idx + 2] = col[2];
            dst[idx + 3] = intensity > 0.72 ? Math.min(165, maxAlpha + 26) : maxAlpha;
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
    },
    [nativeWidth, nativeHeight]
  );

  const ensureLoop = useCallback(() => {
    const st = stateRef.current;
    if (st.rafId !== 0) return;

    const tick = () => {
      const s = stateRef.current;
      const active = s.hovering || s.dragging;
      const ease = s.dragging ? 0.24 : 0.16;

      s.tiltX += (s.targetX - s.tiltX) * ease;
      s.tiltY += (s.targetY - s.tiltY) * ease;

      const targetFoil = s.dragging ? 1 : s.hovering ? 0.78 : 0;
      s.foilAlpha += (targetFoil - s.foilAlpha) * 0.18;

      if (!active && Math.abs(s.tiltX) < 0.004 && Math.abs(s.tiltY) < 0.004 && s.foilAlpha < 0.01) {
        s.tiltX = 0;
        s.tiltY = 0;
        s.foilAlpha = 0;
        if (tiltRef.current) {
          tiltRef.current.style.transform = '';
          tiltRef.current.style.filter = 'drop-shadow(0 4px 0 rgba(41, 18, 9, 0.75))';
        }
        drawFoilOverlay(0, 0, 0);
        s.rafId = 0;
        return;
      }

      const maxY = s.dragging ? 16 : 9;
      const maxX = s.dragging ? 13 : 7;
      const rotY = s.reducedMotion ? 0 : s.tiltX * maxY;
      const rotX = s.reducedMotion ? 0 : -s.tiltY * maxX;
      const scale = s.dragging ? 1.03 : s.hovering ? 1.02 : 1;
      const shX = Math.round(-s.tiltX * 6);
      const shY = Math.round(5 - s.tiltY * 4);

      if (tiltRef.current) {
        tiltRef.current.style.transform = `perspective(680px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale})`;
        tiltRef.current.style.filter = `drop-shadow(${shX}px ${shY}px 0 rgba(41, 18, 9, 0.78))`;
      }

      drawFoilOverlay(s.tiltX, s.tiltY, s.foilAlpha);
      s.rafId = requestAnimationFrame(tick);
    };

    st.rafId = requestAnimationFrame(tick);
  }, [drawFoilOverlay]);

  const updatePointerCoords = (clientX: number, clientY: number) => {
    const el = shellRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    stateRef.current.targetX = Math.max(-1, Math.min(1, nx));
    stateRef.current.targetY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    stateRef.current.hovering = true;
    updatePointerCoords(e.clientX, e.clientY);
    ensureLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = stateRef.current;
    if (st.dragging && e.pointerId === st.pointerId) {
      st.movedDist = Math.hypot(e.clientX - st.downX, e.clientY - st.downY);
      updatePointerCoords(e.clientX, e.clientY);
      ensureLoop();
    } else if (st.hovering && e.pointerType === 'mouse') {
      updatePointerCoords(e.clientX, e.clientY);
      ensureLoop();
    }
  };

  const handlePointerLeave = () => {
    const st = stateRef.current;
    st.hovering = false;
    if (!st.dragging) {
      st.targetX = 0;
      st.targetY = 0;
      ensureLoop();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = stateRef.current;
    st.dragging = true;
    st.pointerId = e.pointerId;
    st.downX = e.clientX;
    st.downY = e.clientY;
    st.movedDist = 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    updatePointerCoords(e.clientX, e.clientY);
    ensureLoop();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = stateRef.current;
    if (!st.dragging || e.pointerId !== st.pointerId) return;
    const wasQuickClick = st.movedDist < 9;
    st.dragging = false;
    st.pointerId = -1;
    if (!st.hovering) {
      st.targetX = 0;
      st.targetY = 0;
    }
    ensureLoop();

    if (wasQuickClick) {
      soundEngine.playChime();
      onSelect();
    }
  };

  const handlePointerCancel = () => {
    const st = stateRef.current;
    st.dragging = false;
    st.pointerId = -1;
    st.hovering = false;
    st.targetX = 0;
    st.targetY = 0;
    ensureLoop();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      soundEngine.playChime();
      onSelect();
    }
  };

  return (
    <button
      ref={shellRef}
      type="button"
      aria-label={alt}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      className={`group relative block w-full cursor-pointer touch-pan-y select-none border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBB871] ${className}`}
    >
      <div
        ref={tiltRef}
        className="relative w-full will-change-transform"
        style={{
          aspectRatio: `${nativeWidth} / ${nativeHeight}`,
          filter: 'drop-shadow(0 4px 0 rgba(41, 18, 9, 0.75))',
        }}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          draggable={false}
          onLoad={extractAlphaMask}
          className="pixelated pointer-events-none block h-full w-full object-contain"
        />
        <canvas
          ref={foilCanvasRef}
          width={nativeWidth}
          height={nativeHeight}
          aria-hidden="true"
          className="pixelated pointer-events-none absolute inset-0 h-full w-full"
        />
      </div>
    </button>
  );
}
