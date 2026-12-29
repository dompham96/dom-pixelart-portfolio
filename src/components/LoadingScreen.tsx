import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../types/content';

interface LoadingScreenProps {
  locale: Locale;
  durationMs?: number;
}

const BASE = import.meta.env.BASE_URL || '/';

const LOADING_TIPS: ReadonlyArray<{ vi: string; en: string }> = [
  { vi: 'Mèo cam đang nằm chặn cửa, chờ xíu nhe...', en: 'Orange cat is blocking the door, hang on...' },
  { vi: 'Đang pha ly cà phê sữa đá cho phi công...', en: 'Brewing iced milk coffee for the pilot...' },
  { vi: 'Đang quét bụi pixel trong phòng Dom...', en: "Dusting off tiny pixels in Dom's studio..." },
  { vi: 'Chờ Xpider bò qua đoạn kẹt xe Sài Gòn...', en: 'Xpider navigating Saigon rush hour...' },
  { vi: 'Đang căn lại mấy chấm pixel chạy lạc...', en: 'Rounding up a few rebellious pixels...' },
];

const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

/**
 * Option A Frameless Pixel Art + CRT Loading Screen (Light Caramel Macchiato · 1.8s):
 * - Frameless 24-frame transparent Xpider mech (`loading-screen.webp`) walking over a
 *   2-layer parallax pixel ground strip with footstep dust puffs.
 * - Minimalist stepped-pixel progress bar + compact percentage.
 * - Random bilingual Dom's Salted Joke tip in SVN-Coder's Crux (no tagline).
 * - Light cozy CRT glass overlay bridging Welcome -> Loading -> RPG seamlessly.
 */
export function LoadingScreen({ locale, durationMs = 1800 }: LoadingScreenProps) {
  const roadCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const [tipIndex] = useState(() => Math.floor(Math.random() * LOADING_TIPS.length));

  useEffect(() => {
    const roadCanvas = roadCanvasRef.current;
    if (!roadCanvas) return;
    const ctx = roadCanvas.getContext('2d');
    if (!ctx) return;

    const ROAD_W = 110;
    const ROAD_H = 14;
    roadCanvas.width = ROAD_W;
    roadCanvas.height = ROAD_H;

    const pebbles = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 11 + Math.random() * 7) % (ROAD_W + 20),
      y: 7 + Math.floor(Math.random() * 5),
      w: Math.random() < 0.45 ? 3 : 2,
      isGrass: Math.random() < 0.36,
    }));

    const dust: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];
    let lastDustTime = 0;
    const startTime = performance.now();
    // Reach 100% slightly before exit dither so visitor cleanly sees completion
    const fillDuration = Math.max(600, durationMs - 140);
    let rafId = 0;

    const renderFrame = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.max(0, Math.min(1, elapsed / fillDuration));
      const eased =
        rawT < 0.72
          ? (rawT / 0.72) * 0.78
          : 0.78 + Math.pow((rawT - 0.72) / 0.28, 0.84) * 0.22;
      const pct = Math.min(100, Math.round(eased * 100));

      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${pct}%`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${String(pct).padStart(2, '0')}%`;
      }

      // Draw crisp parallax pixel ground & footstep dust right beneath Xpider's legs
      ctx.clearRect(0, 0, ROAD_W, ROAD_H);

      // Soft horizon ground line with Bayer 4x4 dithered ends
      for (let x = 2; x < ROAD_W - 2; x++) {
        const edge = Math.min(x / 18, (ROAD_W - 1 - x) / 18, 1);
        if (edge > BAYER_4[5 & 3][x & 3]) {
          ctx.fillStyle = 'rgba(140, 77, 46, 0.34)';
          ctx.fillRect(x, 6, 1, 1);
        }
      }

      // Scrolling earth pebbles & green grass blades
      const speed = rawT >= 1 ? 0.14 : 0.65;
      for (let i = 0; i < pebbles.length; i++) {
        const p = pebbles[i];
        p.x -= speed;
        if (p.x < -4) p.x = ROAD_W + 6 + Math.random() * 14;
        const gx = Math.round(p.x);
        if (gx < 2 || gx > ROAD_W - 4) continue;
        const edgeFade = Math.min(gx / 16, (ROAD_W - gx) / 16, 1);
        if (edgeFade < BAYER_4[p.y & 3][gx & 3]) continue;

        if (p.isGrass) {
          ctx.fillStyle = '#6A8F58';
          ctx.fillRect(gx, 4, 1, 2);
          ctx.fillRect(gx + 1, 5, 1, 1);
        } else {
          ctx.fillStyle = 'rgba(140, 77, 46, 0.42)';
          ctx.fillRect(gx, p.y, p.w, 1);
        }
      }

      // Footstep dust puffs kicked up behind Xpider's spider claws
      if (rawT < 1 && now - lastDustTime > 155) {
        lastDustTime = now;
        const legX = Math.random() < 0.5 ? 36 + Math.random() * 8 : 62 + Math.random() * 8;
        dust.push({
          x: legX,
          y: 6,
          vx: -0.45 - Math.random() * 0.35,
          vy: -0.14 - Math.random() * 0.14,
          life: 1.0,
        });
      }
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.012;
        d.life -= 0.048;
        if (d.life <= 0) {
          dust.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(158, 89, 56, ${(d.life * 0.56).toFixed(2)})`;
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 1);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [durationMs]);

  const tipText = LOADING_TIPS[tipIndex][locale];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 text-center select-none"
      style={{
        background: 'radial-gradient(circle at 50% 44%, #FFECD8 0%, #FFF3E6 68%)',
      }}
      role="status"
      aria-live="polite"
    >
      <div className="relative z-10 flex w-full max-w-[460px] flex-col items-center">
        {/* Frameless 24-frame Xpider + Subtle Ambient Glows + Parallax Pixel Ground */}
        <div className="relative flex w-full flex-col items-center justify-center">
          {/* Soft warm headlight glow ahead of Xpider */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[54%] top-[46%] h-[140px] w-[200px] -translate-y-1/2 rounded-full blur-2xl sm:h-[170px] sm:w-[240px]"
            style={{
              background:
                'radial-gradient(ellipse at 12% 50%, rgba(251, 184, 113, 0.34) 0%, transparent 72%)',
            }}
          />
          {/* Subtle cyan rear engine glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[55%] top-[52%] h-[110px] w-[130px] -translate-y-1/2 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 75% 50%, rgba(88, 188, 198, 0.18) 0%, transparent 72%)',
            }}
          />

          <div className="relative z-10 h-[204px] w-[204px] sm:h-[252px] sm:w-[252px]">
            <img
              src={`${BASE}assets/ui/loading-screen.webp`}
              alt={locale === 'vi' ? 'Đang tới nhà Dom' : "Heading to Dom's Studio"}
              draggable={false}
              className="pixelated block h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(92,36,12,0.18)]"
            />
          </div>

          <canvas
            ref={roadCanvasRef}
            aria-hidden="true"
            className="pixelated pointer-events-none relative z-20 -mt-5 h-[42px] w-[300px] sm:-mt-6 sm:h-[48px] sm:w-[390px]"
          />
        </div>

        {/* Simplified Minimalist Stepped-Pixel Progress Bar */}
        <div className="mt-4 flex w-full max-w-[264px] items-center gap-3 sm:max-w-[300px]">
          <div
            className="relative h-[10px] flex-1 overflow-hidden bg-[#EBD4BC]"
            style={{
              clipPath:
                'polygon(3px 0, calc(100% - 3px) 0, calc(100% - 3px) 3px, 100% 3px, 100% calc(100% - 3px), calc(100% - 3px) calc(100% - 3px), calc(100% - 3px) 100%, 3px 100%, 3px calc(100% - 3px), 0 calc(100% - 3px), 0 3px, 3px 3px)',
            }}
          >
            <div
              ref={progressFillRef}
              className="h-full"
              style={{
                width: '0%',
                background: 'linear-gradient(90deg, #BF5C30 0%, #E88B4D 68%, #FBB871 100%)',
              }}
            />
          </div>
          <span
            ref={pctRef}
            className="font-dom w-10 text-right text-base font-bold tabular-nums text-[#8C4D2E]"
          >
            00%
          </span>
        </div>

        {/* Single Dom's Salted Joke Loading Tip (SVN-Coder's Crux, NO Tagline) */}
        <p className="font-dom mt-4 min-h-[1.8em] text-xl leading-snug tracking-wide text-[#5C240C] sm:text-2xl">
          {tipText}
        </p>
      </div>

      {/* Subtle Cozy Light CRT Glass Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[25] overflow-hidden"
        style={{ opacity: 0.28 }}
      >
        <div className="crt-scanlines absolute inset-0" />
        <div className="crt-beam absolute inset-x-0 top-0" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 48%, transparent 56%, rgba(92, 36, 12, 0.14) 84%, rgba(58, 22, 8, 0.34) 100%)',
          }}
        />
      </div>
    </div>
  );
}
