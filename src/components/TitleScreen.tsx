import { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale } from '../types/content';
import type { StageOrigin } from './PixelDitherStage';
import { soundEngine } from '../audio/SoundEngine';

interface TitleScreenProps {
  locale: Locale;
  audioEnabled: boolean;
  userMutedAudio: boolean;
  onToggleLocale: () => void;
  onToggleAudio: () => void;
  onAutoUnlockAudio: () => void;
  onStartGame: (origin?: StageOrigin) => void;
}

interface RippleWave {
  x: number;
  y: number;
  start: number;
  maxR: number;
  width: number;
  duration: number;
}

interface TileShockwave {
  x: number;
  y: number;
  start: number;
  maxR: number;
  duration: number;
}

interface SmearSpark {
  t: number;
  off: number;
  drift: number;
  size: number;
}

interface ActiveSmear {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  ctrlX: number;
  ctrlY: number;
  start: number;
  duration: number;
  toStart: boolean;
  token: number;
  sparks: SmearSpark[];
  impacted: boolean;
  onImpact: () => void;
}

const BASE = import.meta.env.BASE_URL || '/';
const ASCII_CLASSIC = ' .:-=+*#%@';
const CRT_OPACITY = 0.6;
const ASCII_BG_OPACITY = 1.0;

const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

const DIALOG_LINES: ReadonlyArray<{ vi: string; en: string }> = [
  { vi: 'Hế lu, ai đó vừa ghé chơi nè', en: 'Hi, you finally found me' },
  { vi: 'Mình là Dom - Họa nô mê game', en: "I'm Dom - a Pixel artist" },
  { vi: 'Dạo một vòng nhé ?', en: 'Wanna hear my story ?' },
];

/**
 * Production Welcome Page:
 * - Full-bleed crisp 1x animated artwork (`welcome-bg.webp`, 129x99, 4 frames)
 * - 1:1 native pixel-locked colored ASCII mouse/touch trail (Classic charset, 180px desktop / 135px mobile, 100% dark plate)
 * - Bilingual borderless stepped-pixel comic intro bubbles (2s delay -> slow RPG typing -> 1s pause -> pixel smear -> START shockwave -> 30s idle replay)
 * - Fine pixel-tile sparkling shockwave + 1:1 ASCII shockwave
 * - 60% CRT glass overlay unifying artwork, ASCII, smear, comic bubbles & START
 * - Top-right Pixel Speaker Mute/Unmute + VN / EN toggle synced with global App state
 */
export function TitleScreen({
  locale,
  audioEnabled,
  userMutedAudio,
  onToggleLocale,
  onToggleAudio,
  onAutoUnlockAudio,
  onStartGame,
}: TitleScreenProps) {
  const srcImgRef = useRef<HTMLImageElement | null>(null);
  const asciiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const smearCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dialogLayerRef = useRef<HTMLDivElement | null>(null);
  const shockwaveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const startBtnRef = useRef<HTMLButtonElement | null>(null);

  const sequenceTokenRef = useRef(0);
  const activeTimersRef = useRef<number[]>([]);
  const replayIntervalRef = useRef<number | null>(null);
  const activeSmearsRef = useRef<ActiveSmear[]>([]);
  const ripplesRef = useRef<RippleWave[]>([]);
  const tileShocksRef = useRef<TileShockwave[]>([]);
  const userClickedStartRef = useRef(false);
  const isStartingRef = useRef(false);
  const localeRef = useRef<Locale>(locale);
  localeRef.current = locale;

  const [audioRunning, setAudioRunning] = useState<boolean>(() => soundEngine.isContextRunning());

  useEffect(() => {
    setAudioRunning(soundEngine.isContextRunning());
    return soundEngine.subscribeState(() => {
      setAudioRunning(soundEngine.isContextRunning());
    });
  }, []);

  // Auto-unlock Web Audio on first user interaction anywhere on Welcome (unless explicitly muted)
  useEffect(() => {
    if (userMutedAudio) return;
    const onFirstGesture = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('#btn-welcome-sound')) return;
      if (!userMutedAudio && (!soundEngine.isEnabled() || !soundEngine.isContextRunning())) {
        onAutoUnlockAudio();
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, [userMutedAudio, onAutoUnlockAudio]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    activeTimersRef.current.push(id);
    return id;
  }, []);

  const clearDialogTimers = useCallback(() => {
    activeTimersRef.current.forEach((id) => window.clearTimeout(id));
    activeTimersRef.current = [];
    activeSmearsRef.current = [];
    const smearCanvas = smearCanvasRef.current;
    if (smearCanvas) {
      const sctx = smearCanvas.getContext('2d');
      sctx?.clearRect(0, 0, smearCanvas.width, smearCanvas.height);
    }
    if (replayIntervalRef.current !== null) {
      window.clearInterval(replayIntervalRef.current);
      replayIntervalRef.current = null;
    }
  }, []);

  const spawnRipple = useCallback((x: number, y: number, dramatic = false) => {
    const maxR = Math.hypot(window.innerWidth, window.innerHeight) * (dramatic ? 0.95 : 0.78);
    ripplesRef.current.push({
      x,
      y,
      start: performance.now(),
      maxR,
      width: dramatic ? 115 : 75,
      duration: dramatic ? 1500 : 1250,
    });
    if (ripplesRef.current.length > 4) {
      ripplesRef.current.shift();
    }
  }, []);

  const triggerStartShockwave = useCallback(
    (playBoom = true) => {
      const startBtn = startBtnRef.current;
      if (!startBtn) return;

      const rect = startBtn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // 1. Pop the START button with absorbed energy
      startBtn.classList.remove('animate-start-absorb');
      void startBtn.offsetWidth;
      startBtn.classList.add('animate-start-absorb');

      // 2. Fine pixel-tile sparkling shockwave bursting from START center
      const isMobile = window.innerWidth < 640;
      tileShocksRef.current.push({
        x: cx,
        y: cy,
        start: performance.now(),
        maxR: isMobile ? 250 : 390,
        duration: 960,
      });
      if (tileShocksRef.current.length > 4) {
        tileShocksRef.current.shift();
      }

      // 3. Radiate a crisp 1:1 pixel-locked ASCII shockwave right from START
      spawnRipple(cx, cy, true);

      if (playBoom) {
        soundEngine.playShockwaveBoom();
      }
    },
    [spawnRipple]
  );

  // Main 1:1 Pixel-Locked ASCII Trail + Pixel-Art Smear + Fine Tile Shockwave RAF Loop
  useEffect(() => {
    const srcImg = srcImgRef.current;
    const asciiCanvas = asciiCanvasRef.current;
    const smearCanvas = smearCanvasRef.current;
    const shockCanvas = shockwaveCanvasRef.current;
    if (!srcImg || !asciiCanvas || !smearCanvas || !shockCanvas) return;

    const ctx = asciiCanvas.getContext('2d');
    const smearCtx = smearCanvas.getContext('2d');
    const shockCtx = shockCanvas.getContext('2d');
    if (!ctx || !smearCtx || !shockCtx) return;

    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!sampleCtx) return;

    let natW = 129;
    let natH = 99;
    let heat = new Float32Array(natW * natH);
    let lastSampleTime = 0;
    let cachedPixels: Uint8ClampedArray | null = null;
    let shockDirty = false;
    let rafId = 0;

    const pointer = { x: -9999, y: -9999, active: false, lastMove: 0 };

    const resizeAll = () => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const isMobile = vw < 640;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      asciiCanvas.width = Math.floor(vw * dpr);
      asciiCanvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const px = isMobile ? 5 : 6;
      smearCanvas.width = Math.max(1, Math.ceil(vw / px));
      smearCanvas.height = Math.max(1, Math.ceil(vh / px));
      smearCanvas.dataset.px = String(px);

      // Finer pixel grid (3px mobile / 4px desktop) for delicate sparkling tile shockwaves
      const tilePx = isMobile ? 3 : 4;
      shockCanvas.width = Math.max(1, Math.ceil(vw / tilePx));
      shockCanvas.height = Math.max(1, Math.ceil(vh / tilePx));
      shockCanvas.dataset.px = String(tilePx);
    };

    const sampleNativePixels = (now: number) => {
      if (!srcImg.complete || !srcImg.naturalWidth) return null;
      if (cachedPixels && now - lastSampleTime < 85) return cachedPixels;
      lastSampleTime = now;
      if (srcImg.naturalWidth !== natW || srcImg.naturalHeight !== natH) {
        natW = srcImg.naturalWidth;
        natH = srcImg.naturalHeight;
        heat = new Float32Array(natW * natH);
      }
      if (sampleCanvas.width !== natW || sampleCanvas.height !== natH) {
        sampleCanvas.width = natW;
        sampleCanvas.height = natH;
      }
      sampleCtx.imageSmoothingEnabled = false;
      sampleCtx.clearRect(0, 0, natW, natH);
      sampleCtx.drawImage(srcImg, 0, 0, natW, natH);
      cachedPixels = sampleCtx.getImageData(0, 0, natW, natH).data;
      return cachedPixels;
    };

    const renderSmears = (now: number) => {
      const sw = smearCanvas.width;
      const sh = smearCanvas.height;
      smearCtx.clearRect(0, 0, sw, sh);
      const smears = activeSmearsRef.current;
      if (smears.length === 0) return;

      const px = Number(smearCanvas.dataset.px) || 6;
      const alive: ActiveSmear[] = [];

      for (let i = 0; i < smears.length; i++) {
        const sm = smears[i];
        if (sm.token !== sequenceTokenRef.current) continue;

        const rawT = (now - sm.start) / sm.duration;
        if (rawT >= 0.62 && !sm.impacted) {
          sm.impacted = true;
          sm.onImpact();
        }
        if (rawT >= 1.0) continue;
        alive.push(sm);

        const tHead = 1 - Math.pow(1 - Math.min(1, rawT / 0.72), 3);
        const tTail = Math.pow(Math.max(0, (rawT - 0.12) / 0.88), 2.1);
        if (tHead <= tTail) continue;

        const steps = 34;
        const pts: Array<{ gx: number; gy: number; rad: number; u: number }> = [];
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const t = tTail + (tHead - tTail) * u;
          const omt = 1 - t;
          const wx = omt * omt * sm.x1 + 2 * omt * t * sm.ctrlX + t * t * sm.x2;
          const wy = omt * omt * sm.y1 + 2 * omt * t * sm.ctrlY + t * t * sm.y2;
          const profile = Math.sin(Math.pow(u, 0.75) * Math.PI * 0.92);
          const fadeOut = rawT > 0.7 ? 1 - (rawT - 0.7) / 0.3 : 1;
          const maxR = (sm.toStart ? 4.4 : 4.0) * fadeOut;
          const rad = Math.max(0.6, profile * maxR);
          pts.push({ gx: Math.round(wx / px), gy: Math.round(wy / px), rad, u });
        }

        // Stepped pixel drop-shadow
        smearCtx.fillStyle = 'rgba(32, 12, 5, 0.52)';
        for (let s = 0; s < pts.length; s++) {
          const p = pts[s];
          const r = Math.ceil(p.rad);
          for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              if (dx * dx + dy * dy <= p.rad * p.rad + 0.35) {
                smearCtx.fillRect(p.gx + dx + 1, p.gy + dy + 1, 1, 1);
              }
            }
          }
        }

        // Bayer-dithered warm cream/gold pixel smear body
        for (let s = 0; s < pts.length; s++) {
          const p = pts[s];
          const r = Math.ceil(p.rad);
          for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              const d2 = dx * dx + dy * dy;
              const r2 = p.rad * p.rad;
              if (d2 <= r2 + 0.25) {
                const gx = p.gx + dx;
                const gy = p.gy + dy;
                if (p.u < 0.32) {
                  const bayer = BAYER_4[((gy % 4) + 4) % 4][((gx % 4) + 4) % 4];
                  if (p.u / 0.32 < bayer) continue;
                }
                const isCore = d2 <= r2 * 0.56 && p.u > 0.16;
                smearCtx.fillStyle = isCore ? '#FFFDF8' : sm.toStart ? '#FFDF8E' : '#F6E2C6';
                smearCtx.fillRect(gx, gy, 1, 1);
              }
            }
          }
        }

        // Crisp pixel motion sparks
        for (let k = 0; k < sm.sparks.length; k++) {
          const sp = sm.sparks[k];
          if (sp.t < tTail || sp.t > tHead) continue;
          const omt = 1 - sp.t;
          const bx = omt * omt * sm.x1 + 2 * omt * sp.t * sm.ctrlX + sp.t * sp.t * sm.x2;
          const by = omt * omt * sm.y1 + 2 * omt * sp.t * sm.ctrlY + sp.t * sp.t * sm.y2;
          const age = Math.max(0, Math.min(1, (tHead - sp.t) / Math.max(0.05, tHead - tTail)));
          const sx = Math.round((bx + sp.off * (0.4 + age * 0.8)) / px);
          const sy = Math.round((by + sp.drift * (0.4 + age * 0.8)) / px);
          smearCtx.fillStyle = age < 0.5 ? '#FFFDF8' : '#FFE49E';
          smearCtx.fillRect(sx, sy, sp.size, sp.size);
        }
      }

      activeSmearsRef.current = alive;
    };

    const renderTileShocks = (now: number) => {
      const shocks = tileShocksRef.current;
      const sw = shockCanvas.width;
      const sh = shockCanvas.height;
      if (shocks.length === 0) {
        if (shockDirty) {
          shockCtx.clearRect(0, 0, sw, sh);
          shockDirty = false;
        }
        return;
      }

      shockCtx.clearRect(0, 0, sw, sh);
      shockDirty = true;

      const tilePx = Number(shockCanvas.dataset.px) || 4;
      const alive: TileShockwave[] = [];

      for (let i = 0; i < shocks.length; i++) {
        const s = shocks[i];
        const rawP = (now - s.start) / s.duration;
        if (rawP >= 1) continue;
        alive.push(s);

        // Quantize progress to crisp 18-step pixel cadence
        const p = Math.floor(rawP * 18) / 18;
        const ease = 1 - Math.pow(1 - p, 2.45);
        const fade = Math.max(0, 1 - rawP);
        const gcx = s.x / tilePx;
        const gcy = s.y / tilePx;
        const r = (18 + ease * s.maxR) / tilePx;
        const band = tilePx <= 3 ? 9 : 11;
        const step = 2;
        const shimmerTick = Math.floor(rawP * 12) * 17;

        const minX = Math.max(0, Math.floor((gcx - r - band) / step) * step);
        const maxX = Math.min(sw - 1, Math.ceil(gcx + r + band));
        const minY = Math.max(0, Math.floor((gcy - r - band) / step) * step);
        const maxY = Math.min(sh - 1, Math.ceil(gcy + r + band));

        for (let gy = minY; gy <= maxY; gy += step) {
          const dy = gy - gcy;
          for (let gx = minX; gx <= maxX; gx += step) {
            const dx = gx - gcx;
            const d = Math.hypot(dx, dy);
            const diff = Math.abs(d - r);
            if (diff > band * 0.65) continue;

            const falloff = 1 - diff / (band * 0.65);
            const hash = (((gx * 73 + gy * 139 + shimmerTick) % 16) + 16) % 16 / 16;
            if (fade * (0.45 + falloff * 0.85) > hash) {
              shockCtx.fillStyle =
                diff < 1.8
                  ? '#FFF8E2'
                  : hash > 0.42
                    ? '#FBB871'
                    : '#E26A3E';
              // Delicate fine 1x1 pixel tile (3px mobile / 4px desktop)
              shockCtx.fillRect(gx, gy, 1, 1);
            }
          }
        }
      }

      tileShocksRef.current = alive;
    };

    const renderFrame = (now: number) => {
      renderSmears(now);
      renderTileShocks(now);

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      ctx.clearRect(0, 0, vw, vh);

      ripplesRef.current = ripplesRef.current.filter((rp) => now - rp.start < rp.duration);
      const ripples = ripplesRef.current;
      const pxActive = pointer.active && now - pointer.lastMove < 1800;

      // Zero-CPU idle sleep when mouse/touch is still and all trail heat & ripples decayed
      if (!pxActive && ripples.length === 0) {
        let hasActiveHeat = false;
        for (let i = 0; i < heat.length; i++) {
          if (heat[i] > 0.02) {
            hasActiveHeat = true;
            break;
          }
        }
        if (!hasActiveHeat) {
          rafId = window.requestAnimationFrame(renderFrame);
          return;
        }
      }

      const pixels = sampleNativePixels(now);
      if (!pixels) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      const isMobile = vw < 640;
      const scale = Math.max(vw / natW, vh / natH);
      const dw = natW * scale;
      const dh = natH * scale;
      const posX = isMobile ? 0.46 : 0.5;
      const posY = isMobile ? 0.46 : 0.76;
      const offsetX = (vw - dw) * posX;
      const offsetY = (vh - dh) * posY;

      const cellPx = scale;
      const maxCharIdx = ASCII_CLASSIC.length - 1;
      const rPx = isMobile ? 135 : 180;
      const crtAmt = CRT_OPACITY;

      const minIx = Math.max(0, Math.floor(-offsetX / scale));
      const maxIx = Math.min(natW - 1, Math.ceil((vw - offsetX) / scale));
      const minIy = Math.max(0, Math.floor(-offsetY / scale));
      const maxIy = Math.min(natH - 1, Math.ceil((vh - offsetY) / scale));

      ctx.font = `700 ${Math.max(8, Math.round(cellPx * 1.12))}px 'SVN-Coders-Crux', ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let iy = minIy; iy <= maxIy; iy++) {
        const y0 = offsetY + iy * scale;
        const cy = y0 + cellPx * 0.5;

        for (let ix = minIx; ix <= maxIx; ix++) {
          const idx = iy * natW + ix;
          const x0 = offsetX + ix * scale;
          const cx = x0 + cellPx * 0.5;

          const dist = pxActive ? Math.hypot(cx - pointer.x, cy - pointer.y) : 99999;

          let rippleEnergy = 0;
          for (let k = 0; k < ripples.length; k++) {
            const rp = ripples[k];
            const prog = (now - rp.start) / rp.duration;
            const waveR = prog * rp.maxR;
            const dRing = Math.abs(Math.hypot(cx - rp.x, cy - rp.y) - waveR);
            if (dRing < rp.width) {
              const e = (1 - dRing / rp.width) * (1 - prog * 0.65);
              if (e > rippleEnergy) rippleEnergy = e;
            }
          }

          if (dist < rPx) {
            const boost = Math.pow(1 - dist / rPx, 1.35);
            if (boost > heat[idx]) heat[idx] = boost;
          }
          if (rippleEnergy > heat[idx]) heat[idx] = rippleEnergy;
          heat[idx] *= 0.93;
          if (heat[idx] < 0.02) heat[idx] = 0;

          const vis = heat[idx];
          if (vis <= 0.02) continue;

          const pIdx = idx * 4;
          const r = pixels[pIdx];
          const g = pixels[pIdx + 1];
          const b = pixels[pIdx + 2];

          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const charIdx = Math.max(lum > 0.06 ? 1 : 0, Math.round(lum * maxCharIdx));
          const ch = ASCII_CLASSIC[charIdx];

          // 100% dark warm-black CRT plate locked 1:1 to exact artwork pixel bounds
          ctx.fillStyle = `rgba(12, 5, 2, ${(ASCII_BG_OPACITY * vis).toFixed(3)})`;
          ctx.fillRect(Math.floor(x0), Math.floor(y0), Math.ceil(cellPx) + 0.5, Math.ceil(cellPx) + 0.5);

          if (lum > 0.25) {
            const bloomA = (0.15 * crtAmt * vis * lum).toFixed(3);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${bloomA})`;
            ctx.fillRect(x0 - 0.5, y0 - 0.5, cellPx + 1, cellPx + 1);
          }

          if (ch !== ' ') {
            const alpha = Math.min(1, vis * 1.15);
            if (vis > 0.4) {
              const split = 1.0 * crtAmt;
              const ca = (0.28 * crtAmt * vis).toFixed(3);
              ctx.fillStyle = `rgba(255, 76, 60, ${ca})`;
              ctx.fillText(ch, cx - split, cy + 0.5);
              ctx.fillStyle = `rgba(76, 214, 255, ${ca})`;
              ctx.fillText(ch, cx + split, cy + 0.5);
            }
            const lift = lum < 0.18 ? 1.35 : 1.12;
            const pr = Math.min(255, Math.round(r * lift + (lum < 0.18 ? 16 : 6)));
            const pg = Math.min(255, Math.round(g * lift + (lum < 0.18 ? 12 : 4)));
            const pb = Math.min(255, Math.round(b * lift + (lum < 0.18 ? 10 : 4)));
            ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${alpha.toFixed(3)})`;
            ctx.fillText(ch, cx, cy + 0.5);
          }
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.lastMove = performance.now();
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('#btn-welcome-lang') ||
        target?.closest('#btn-welcome-sound') ||
        target?.closest('#btn-start-game')
      ) {
        return;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.lastMove = performance.now();
      spawnRipple(e.clientX, e.clientY, false);
    };

    resizeAll();
    window.addEventListener('resize', resizeAll);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeAll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [spawnRipple]);

  // Comic Intro Dialog Sequence (2s initial delay -> RPG typing -> 1s pause -> Pixel Smear -> START Shockwave -> 30s auto-replay)
  const runComicIntroSequence = useCallback(
    async (initialDelayMs: number) => {
      sequenceTokenRef.current += 1;
      const myToken = sequenceTokenRef.current;
      clearDialogTimers();

      const dialogLayer = dialogLayerRef.current;
      const startBtn = startBtnRef.current;
      if (!dialogLayer || !startBtn) return;
      dialogLayer.innerHTML = '';

      const sleep = (ms: number) =>
        new Promise<boolean>((resolve) => {
          schedule(() => resolve(myToken === sequenceTokenRef.current), ms);
        });

      const launchPixelSmear = (x1: number, y1: number, x2: number, y2: number, toStart: boolean) =>
        new Promise<boolean>((resolve) => {
          const dx = x2 - x1;
          const dy = y2 - y1;
          const dist = Math.max(40, Math.hypot(dx, dy));
          const nx = -dy / dist;
          const ny = dx / dist;
          const curveDir = dx >= 0 ? -1 : 1;
          const bend = Math.min(95, dist * 0.16) * curveDir;
          const ctrlX = (x1 + x2) * 0.5 + nx * bend;
          const ctrlY = (y1 + y2) * 0.5 + ny * bend;

          const duration = toStart ? 360 : 340;
          const sparks: SmearSpark[] = [];
          for (let i = 0; i < 10; i++) {
            sparks.push({
              t: 0.15 + Math.random() * 0.75,
              off: (Math.random() - 0.5) * 44,
              drift: (Math.random() - 0.5) * 20,
              size: Math.random() < 0.45 ? 2 : 1,
            });
          }

          const smear: ActiveSmear = {
            x1,
            y1,
            x2,
            y2,
            ctrlX,
            ctrlY,
            start: performance.now(),
            duration,
            toStart,
            token: myToken,
            sparks,
            impacted: false,
            onImpact: () => resolve(myToken === sequenceTokenRef.current),
          };
          activeSmearsRef.current.push(smear);
          schedule(() => {
            if (!smear.impacted) {
              smear.impacted = true;
              resolve(myToken === sequenceTokenRef.current);
            }
          }, Math.round(duration * 0.62) + 60);
        });

      const computeBubblePositions = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isMobile = vw < 640;
        const sRect = startBtn.getBoundingClientRect();
        const startCenterX = sRect.left + sRect.width / 2;
        const startTopY = sRect.top;
        const startOnLeft = Math.random() < 0.5;

        const x1 = isMobile
          ? startOnLeft
            ? 48
            : 52
          : startOnLeft
            ? 30 + Math.random() * 9
            : 61 + Math.random() * 9;
        const y1 = isMobile ? 20 + Math.random() * 3 : 18 + Math.random() * 4;

        const x2 = isMobile
          ? startOnLeft
            ? 52
            : 48
          : startOnLeft
            ? 61 + Math.random() * 9
            : 30 + Math.random() * 9;
        const y2 = isMobile ? 35 + Math.random() * 3 : 34 + Math.random() * 4;

        let b3X: number;
        let b3Y: number;
        if (isMobile) {
          const jitterX = (Math.random() - 0.5) * 18;
          b3X = Math.max(vw * 0.44, Math.min(vw * 0.56, startCenterX + jitterX));
          b3Y = Math.min(vh * 0.52, startTopY - 210);
        } else {
          // Strictly HIGHER than START while keeping the orange cat unobstructed
          const placeRightOfStart = startOnLeft;
          const sideOffset = Math.max(sRect.width * 0.5 + 195, vw * 0.27) + Math.random() * 18;
          b3X = placeRightOfStart
            ? Math.min(vw - 220, startCenterX + sideOffset)
            : Math.max(220, startCenterX - sideOffset);
          b3Y = Math.max(vh * 0.54, startTopY - 96 - Math.random() * 16);
        }

        return [
          { cx: (x1 / 100) * vw, cy: (y1 / 100) * vh },
          { cx: (x2 / 100) * vw, cy: (y2 / 100) * vh },
          { cx: b3X, cy: b3Y },
        ];
      };

      const smearOutBubble = (
        wrap: HTMLDivElement,
        fromX: number,
        fromY: number,
        toX: number,
        toY: number
      ) => {
        const dx = toX - fromX;
        const dy = toY - fromY;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const angleDeg = Math.atan2(dy, dx) * (180 / Math.PI);
        const kick = Math.min(72, dist * 0.24);
        const kx = (dx / dist) * kick;
        const ky = (dy / dist) * kick;

        wrap.style.animation = 'none';
        wrap.style.transition =
          'transform 145ms cubic-bezier(0.55, 0.04, 0.85, 0.22), opacity 130ms ease-in';
        void wrap.offsetWidth;
        wrap.style.transform = `translate(calc(-50% + ${kx.toFixed(1)}px), calc(-50% + ${ky.toFixed(1)}px)) rotate(${angleDeg.toFixed(1)}deg) scale(1.58, 0.24)`;
        wrap.style.opacity = '0';
        schedule(() => wrap.remove(), 170);
      };

      if (initialDelayMs > 0) {
        if (!(await sleep(initialDelayMs))) return;
      }

      const positions = computeBubblePositions();

      for (let idx = 0; idx < DIALOG_LINES.length; idx++) {
        if (myToken !== sequenceTokenRef.current) return;

        const pos = positions[idx];
        const wrap = document.createElement('div');
        wrap.className = 'comic-bubble-wrap font-dom';
        wrap.style.left = `${pos.cx}px`;
        wrap.style.top = `${pos.cy}px`;

        const face = document.createElement('div');
        face.className = 'comic-bubble-face';

        const textWrap = document.createElement('div');
        textWrap.className =
          'comic-bubble-text text-[26px] tracking-wide sm:text-[39px] sm:whitespace-nowrap';

        const textSpan = document.createElement('span');
        const caret = document.createElement('span');
        caret.className = 'welcome-typing-caret';

        textWrap.appendChild(textSpan);
        textWrap.appendChild(caret);
        face.appendChild(textWrap);
        wrap.appendChild(face);
        dialogLayer.appendChild(wrap);

        soundEngine.playBubblePop();

        const fullText = DIALOG_LINES[idx][localeRef.current];
        for (let c = 0; c < fullText.length; c++) {
          if (myToken !== sequenceTokenRef.current) return;
          const ch = fullText[c];
          textSpan.textContent += ch;
          soundEngine.playTypeBlip(ch);

          let delay = 60;
          if (ch === ',' || ch === '-') delay = 190;
          else if (ch === '?' || ch === '!') delay = 220;
          else if (ch === ' ') delay = 42;

          if (!(await sleep(delay))) return;
        }
        caret.style.display = 'none';

        const holdMs = idx < DIALOG_LINES.length - 1 ? 1000 : 1100;
        if (!(await sleep(holdMs))) return;

        if (idx < DIALOG_LINES.length - 1) {
          const nextPos = positions[idx + 1];
          soundEngine.playSmearWhoosh(false);
          smearOutBubble(wrap, pos.cx, pos.cy, nextPos.cx, nextPos.cy);
          if (!(await launchPixelSmear(pos.cx, pos.cy, nextPos.cx, nextPos.cy, false))) return;
        } else {
          const sRect = startBtn.getBoundingClientRect();
          const sx = sRect.left + sRect.width / 2;
          const sy = sRect.top + sRect.height / 2;
          soundEngine.playSmearWhoosh(true);
          smearOutBubble(wrap, pos.cx, pos.cy, sx, sy);
          if (!(await launchPixelSmear(pos.cx, pos.cy, sx, sy, true))) return;
          triggerStartShockwave(true);
        }
      }

      if (!(await sleep(360))) return;
      dialogLayer.innerHTML = '';

      // Wait 30s idle -> auto-replay comic sequence from start if user hasn't clicked START
      let secsLeft = 30;
      replayIntervalRef.current = window.setInterval(() => {
        if (myToken !== sequenceTokenRef.current || userClickedStartRef.current) {
          if (replayIntervalRef.current !== null) {
            window.clearInterval(replayIntervalRef.current);
            replayIntervalRef.current = null;
          }
          return;
        }
        secsLeft -= 1;
        if (secsLeft <= 0) {
          if (replayIntervalRef.current !== null) {
            window.clearInterval(replayIntervalRef.current);
            replayIntervalRef.current = null;
          }
          void runComicIntroSequence(0);
        }
      }, 1000);
    },
    [clearDialogTimers, schedule, triggerStartShockwave]
  );

  // Kick off the 2s-delayed intro on mount, and replay smoothly when switching VN <-> EN
  const hasMountedRef = useRef(false);
  useEffect(() => {
    const delay = hasMountedRef.current ? 320 : 2000;
    hasMountedRef.current = true;
    userClickedStartRef.current = false;
    void runComicIntroSequence(delay);
    return () => {
      sequenceTokenRef.current += 1;
      clearDialogTimers();
    };
  }, [locale, runComicIntroSequence, clearDialogTimers]);

  const handleLangClick = () => {
    if (!userMutedAudio && (!soundEngine.isEnabled() || !soundEngine.isContextRunning())) {
      onAutoUnlockAudio();
    }
    soundEngine.playButtonClick();
    onToggleLocale();
  };

  const handleSoundClick = () => {
    onToggleAudio();
  };

  const handleStartClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isStartingRef.current) return;
    isStartingRef.current = true;
    userClickedStartRef.current = true;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.05, Math.min(0.95, (rect.left + rect.width / 2) / Math.max(1, window.innerWidth)));
    const y = Math.max(0.05, Math.min(0.95, (rect.top + rect.height / 2) / Math.max(1, window.innerHeight)));

    if (!userMutedAudio && (!soundEngine.isEnabled() || !soundEngine.isContextRunning())) {
      onAutoUnlockAudio();
    }
    soundEngine.playStartConfirm();
    clearDialogTimers();
    if (dialogLayerRef.current) {
      dialogLayerRef.current.innerHTML = '';
    }
    triggerStartShockwave(false);

    // Brief 220ms pause so the visitor feels the single golden ring burst before Bayer page dither
    schedule(() => {
      onStartGame({ x, y });
    }, 220);
  };

  const isSoundVisuallyOn = !userMutedAudio;
  const showUnlockDot = !userMutedAudio && (!audioEnabled || !audioRunning);

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-end overflow-hidden bg-[#291209] select-none">
      {/* Full-bleed crisp 1x animated Welcome Artwork */}
      <img
        ref={srcImgRef}
        src={`${BASE}assets/ui/welcome-bg.webp`}
        alt="Dom Pixel Art — Welcome Window"
        draggable={false}
        className="pixelated pointer-events-none fixed inset-0 h-full w-full object-cover object-[46%_46%] sm:object-[50%_76%]"
        style={{
          filter: `contrast(${(1 + CRT_OPACITY * 0.08).toFixed(3)}) saturate(${(1 + CRT_OPACITY * 0.1).toFixed(3)})`,
        }}
      />

      {/* 1:1 Pixel-Locked Colored ASCII Mouse/Touch Trail Canvas */}
      <canvas
        ref={asciiCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      />

      {/* Soft warm atmospheric bottom fade for START button readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[12] h-40 bg-gradient-to-t from-[#291209]/72 via-[#291209]/22 to-transparent"
      />

      {/* Fine Pixel-Tile Sparkling Shockwave Canvas */}
      <canvas
        ref={shockwaveCanvasRef}
        aria-hidden="true"
        className="pixelated pointer-events-none fixed inset-0 z-[14] h-full w-full"
      />

      {/* Crisp Pixel-Art Smear Trail Canvas (Bubble -> Bubble -> START) */}
      <canvas
        ref={smearCanvasRef}
        aria-hidden="true"
        className="pixelated pointer-events-none fixed inset-0 z-[16] h-full w-full"
      />

      {/* Borderless Stepped-Pixel Comic Dialog Bubbles Host */}
      <div
        ref={dialogLayerRef}
        aria-live="polite"
        className="pointer-events-none fixed inset-0 z-[18]"
      />

      {/* Top-Right Sound Mute + VN / EN Language Switch Controls */}
      <div className="fixed right-3 top-3 z-[25] flex items-center gap-2 sm:right-4 sm:top-4">
        <button
          id="btn-welcome-sound"
          type="button"
          onClick={handleSoundClick}
          aria-label={isSoundVisuallyOn ? 'Tắt âm thanh' : 'Mở âm thanh'}
          title={locale === 'vi' ? 'Tắt / Mở nhạc nền & SFX' : 'Toggle Music & SFX'}
          className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border-2 border-[#5C240C] bg-[#FFFDF8] text-[#5C240C] shadow-[inset_0_-3px_0_#E8D0B5,0_4px_0_#291209] transition-transform duration-150 hover:-translate-y-0.5 hover:scale-105 active:translate-y-0.5 active:scale-95"
        >
          {isSoundVisuallyOn ? (
            <svg viewBox="0 0 16 16" className="h-5 w-5" fill="currentColor" shapeRendering="crispEdges">
              <path d="M2 6h3v4H2zM5 5h1v6H5zM6 4h1v8H6zM7 3h1v10H7zM9 6h1v4H9zM10 5h1v1h-1zM10 10h1v1h-1zM12 4h1v8h-1zM11 3h1v1h-1zM11 12h1v1h-1z" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 16 16"
              className="h-5 w-5 text-[#9E5938]"
              fill="currentColor"
              shapeRendering="crispEdges"
            >
              <path d="M2 6h3v4H2zM5 5h1v6H5zM6 4h1v8H6zM7 3h1v10H7zM10 5h1v1h-1zM11 6h1v1h-1zM12 7h1v2h-1zM11 9h1v1h-1zM10 10h1v1h-1zM14 5h-1v1h1zM13 6h-1v1h1zM13 9h-1v1h1zM14 10h-1v1h1z" />
            </svg>
          )}
          {showUnlockDot && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-1 -top-1 h-3 w-3 animate-ping rounded-full border border-[#5C240C] bg-[#FBB871]"
            />
          )}
        </button>

        <button
          id="btn-welcome-lang"
          type="button"
          onClick={handleLangClick}
          aria-label="Chuyển ngôn ngữ VN / EN"
          className="font-dom flex h-11 min-w-[78px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#5C240C] bg-[#FFFDF8] px-3 text-lg font-bold tracking-wider text-[#5C240C] shadow-[inset_0_-3px_0_#E8D0B5,0_4px_0_#291209] transition-transform duration-150 hover:-translate-y-0.5 hover:scale-105 active:translate-y-0.5 active:scale-95"
        >
          <span className={locale === 'vi' ? 'text-[#BF5C30]' : 'opacity-40'}>VN</span>
          <span className="opacity-35">/</span>
          <span className={locale === 'en' ? 'text-[#BF5C30]' : 'opacity-40'}>EN</span>
        </button>
      </div>

      {/* Larger START Button positioned lower below the cat + gentle inviting golden glow aura & pixel sparkles */}
      <div className="relative z-[20] mb-[6.5dvh] flex flex-col items-center p-3 sm:mb-[2.5dvh]">
        <button
          ref={startBtnRef}
          id="btn-start-game"
          type="button"
          onClick={handleStartClick}
          aria-label={locale === 'vi' ? 'Bắt đầu vào nhà Dom' : 'Start Game'}
          className="dom-btn-shell group relative min-h-[80px] min-w-[224px] p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBB871] sm:min-h-[100px] sm:min-w-[280px]"
        >
          <span
            aria-hidden="true"
            className="animate-start-aura pointer-events-none absolute -inset-5 rounded-full blur-xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255, 212, 112, 0.56) 0%, rgba(251, 184, 113, 0.24) 48%, transparent 74%)',
            }}
          />
          {/* Pure-Pixel Twinkling Sparkles around START (replaces smooth vector rectangle) */}
          <span aria-hidden="true" className="pointer-events-none absolute -inset-4 z-20">
            <svg
              width="12"
              height="12"
              viewBox="0 0 3 3"
              shapeRendering="crispEdges"
              className="start-sparkle left-[4%] top-[8%]"
              style={{ animationDelay: '0ms' }}
            >
              <rect x="1" y="0" width="1" height="3" fill="#FFF8E2" />
              <rect x="0" y="1" width="3" height="1" fill="#FFF8E2" />
            </svg>
            <svg
              width="12"
              height="12"
              viewBox="0 0 3 3"
              shapeRendering="crispEdges"
              className="start-sparkle right-[5%] top-[10%]"
              style={{ animationDelay: '520ms' }}
            >
              <rect x="1" y="0" width="1" height="3" fill="#FBB871" />
              <rect x="0" y="1" width="3" height="1" fill="#FBB871" />
            </svg>
            <svg
              width="8"
              height="8"
              viewBox="0 0 2 2"
              shapeRendering="crispEdges"
              className="start-sparkle left-[28%] top-[2%]"
              style={{ animationDelay: '920ms' }}
            >
              <rect x="0" y="0" width="2" height="2" fill="#FFE49E" />
            </svg>
            <svg
              width="12"
              height="12"
              viewBox="0 0 3 3"
              shapeRendering="crispEdges"
              className="start-sparkle bottom-[10%] right-[12%]"
              style={{ animationDelay: '280ms' }}
            >
              <rect x="1" y="0" width="1" height="3" fill="#FFF8E2" />
              <rect x="0" y="1" width="3" height="1" fill="#FFF8E2" />
            </svg>
            <svg
              width="8"
              height="8"
              viewBox="0 0 2 2"
              shapeRendering="crispEdges"
              className="start-sparkle bottom-[8%] left-[12%]"
              style={{ animationDelay: '740ms' }}
            >
              <rect x="0" y="0" width="2" height="2" fill="#FBB871" />
            </svg>
            <svg
              width="12"
              height="12"
              viewBox="0 0 3 3"
              shapeRendering="crispEdges"
              className="start-sparkle right-[1%] top-[52%]"
              style={{ animationDelay: '1240ms' }}
            >
              <rect x="1" y="0" width="1" height="3" fill="#FFE49E" />
              <rect x="0" y="1" width="3" height="1" fill="#FFE49E" />
            </svg>
          </span>
          <span className="dom-btn-face relative z-10 block">
            <img
              src={`${BASE}assets/ui/start-button.webp`}
              alt="START"
              draggable={false}
              className="pixelated block h-[80px] w-[224px] drop-shadow-[0_6px_0_rgba(41,18,9,0.85)] transition-[filter] duration-200 group-hover:drop-shadow-[0_0_18px_rgba(255,214,112,0.85)] sm:h-[100px] sm:w-[280px]"
            />
          </span>
        </button>
      </div>

      {/* Unified Cozy Retro CRT Glass Overlay (60%, sits over artwork, ASCII, smear, comic bubbles & START) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[26] overflow-hidden"
        style={{ opacity: CRT_OPACITY }}
      >
        <div className="crt-scanlines absolute inset-0" />
        <div className="crt-beam absolute inset-x-0 top-0" />
        <div className="crt-vignette absolute inset-0" />
      </div>
    </main>
  );
}
