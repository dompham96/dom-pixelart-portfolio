import type { SeasonId, SurfaceType, TimePeriod } from '../types/content';

export interface AudioManifest {
  bgm?: Record<string, string>; // e.g. "default_night", "default_day", "tet_night", "default"
  ambient?: Record<string, string>; // e.g. "day", "night"
  sfx?: Record<string, string>; // e.g. "meow", "chime", "blip", "step_grass", "step_wood"
}

/**
 * Tiny valid 0.1s silent PCM WAV data URI used to switch iOS Safari out of
 * ringer-muted ambient mode into Media Playback mode so Web Audio plays reliably
 * on iPhone/iPad even when the hardware silent switch is enabled.
 */
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

/**
 * Hybrid Web Audio Engine:
 * - Cross-browser & iOS-Safari resilient: synchronously unlocks AudioContext inside
 *   user gestures, sets navigator.audioSession = 'playback' (iOS 17+), plays silent
 *   HTML <audio> unlock for iOS silent-switch bypass, and handles 'interrupted' state.
 * - File-first: automatically uses real .mp3/.ogg files from public/assets/audio/manifest.json.
 * - Procedural fallback: clear, warm lo-fi/chiptune BGM, surface-aware footsteps,
 *   cute cat meow, and gentle day/night ambient layer.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lofiBgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private sharedNoiseBuffer: AudioBuffer | null = null;
  private unlockAudioEl: HTMLAudioElement | null = null;
  private globalUnlockBound = false;
  private stateListeners = new Set<() => void>();

  private enabled = false;
  private manifestLoaded = false;
  private manifest: AudioManifest = {};

  private seasonId: SeasonId = 'default';
  private period: TimePeriod = 'night';
  private indoors = false;
  private tempo = 94;

  // Procedural BGM & ambient timers
  private bgmTimer: number | null = null;
  private ambientTimer: number | null = null;
  private noteIndex = 0;

  // File-based BGM & Ambient playback with smooth crossfade / indoor filter
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmSourceKey: string | null = null;
  private bgmGain: GainNode | null = null;

  private ambientAudio: HTMLAudioElement | null = null;
  private ambientSourceKey: string | null = null;
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;

  // Cached decoded SFX buffers
  private sfxBuffers = new Map<string, AudioBuffer | 'loading' | 'failed'>();

  // Cozy Upbeat Lo-Fi Jazz-Pop (Fmaj9 -> G6/9 -> Em7 -> Am9)
  private readonly lofiChords = [
    [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
    [196.0, 246.94, 293.66, 329.63, 440.0], // G6/9
    [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
    [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
  ];

  private readonly lofiBass = [
    87.31, 0, 0, 87.31, 0, 130.81, 0, 0,
    98.0, 0, 0, 98.0, 0, 146.83, 0, 0,
    82.41, 0, 0, 82.41, 0, 123.47, 0, 0,
    110.0, 0, 0, 110.0, 0, 130.81, 146.83, 0,
  ];

  private readonly lofiMelody = [
    659.25, 0, 783.99, 659.25, 0, 523.25, 587.33, 659.25,
    587.33, 0, 493.88, 587.33, 0, 659.25, 783.99, 0,
    783.99, 0, 659.25, 587.33, 0, 493.88, 587.33, 659.25,
    523.25, 0, 587.33, 659.25, 783.99, 0, 659.25, 0,
  ];

  private notifyStateChange(): void {
    this.stateListeners.forEach((fn) => fn());
  }

  public subscribeState(listener: () => void): () => void {
    this.stateListeners.add(listener);
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  public isContextRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public initManifest(): void {
    if (this.manifestLoaded || typeof window === 'undefined') return;
    this.manifestLoaded = true;

    const base = import.meta.env?.BASE_URL || '/';
    void fetch(`${base}assets/audio/manifest.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AudioManifest | null) => {
        if (!data) return;
        this.manifest = data;
        if (this.enabled) {
          this.syncTracks();
        }
      })
      .catch(() => {
        // Silent fallback to procedural audio
      });
  }

  private resolveUrl(relPath: string): string {
    const base = import.meta.env?.BASE_URL || '/';
    if (relPath.startsWith('http') || relPath.startsWith('/')) return relPath;
    return `${base}${relPath}`;
  }

  private bindGlobalReunlock(): void {
    if (this.globalUnlockBound || typeof window === 'undefined') return;
    this.globalUnlockBound = true;

    const onUserGesture = () => {
      if (!this.enabled) return;
      const ctx = this.ctx;
      if (ctx && ctx.state !== 'running') {
        this.playSilentUnlockPulse(ctx);
        void ctx
          .resume()
          .then(() => {
            this.notifyStateChange();
            if (this.enabled) this.syncTracks();
          })
          .catch(() => {
            // Ignore blocked resume outside gesture
          });
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible' || !this.enabled) return;
      const ctx = this.ctx;
      if (ctx && ctx.state !== 'running') {
        void ctx
          .resume()
          .then(() => {
            this.notifyStateChange();
            if (this.enabled) this.syncTracks();
          })
          .catch(() => {
            // Will resume on next touch/pointer gesture
          });
      }
    };

    window.addEventListener('pointerdown', onUserGesture, { passive: true });
    window.addEventListener('touchstart', onUserGesture, { passive: true });
    window.addEventListener('touchend', onUserGesture, { passive: true });
    window.addEventListener('keydown', onUserGesture, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  /**
   * Synchronously nudges/resumes the shared AudioContext inside a user gesture
   * (or immediately on modal mount triggered by a tap) without changing user mute state.
   */
  public unlockIfEnabled(): void {
    if (!this.enabled) return;
    this.bindGlobalReunlock();
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state !== 'running') {
      this.playSilentUnlockPulse(ctx);
      void ctx
        .resume()
        .then(() => {
          this.notifyStateChange();
          if (this.enabled) this.syncTracks();
        })
        .catch(() => {
          // Ignore if called outside gesture
        });
    }
  }

  /**
   * Runs a Web Audio synthesis callback immediately if the shared AudioContext
   * is running, or resumes it (with iOS silent-switch unlock) and fires once running
   * so mobile taps never silently drop SFX.
   */
  private runWhenRunning(
    fn: (ctx: AudioContext, out: AudioNode) => void,
    allowAsyncResume = true
  ): void {
    if (!this.enabled) return;
    this.bindGlobalReunlock();
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.sfxGain || this.getOutputNode(ctx);

    if (ctx.state === 'running') {
      fn(ctx, out);
      return;
    }

    if (!allowAsyncResume) return;

    this.playSilentUnlockPulse(ctx);
    void ctx
      .resume()
      .then(() => {
        this.notifyStateChange();
        if (this.enabled && ctx.state === 'running') {
          fn(ctx, out);
        }
      })
      .catch(() => {
        // Ignore if autoplay-blocked outside gesture
      });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Clean, direct masterGain -> destination (universally reliable across all WebViews & Safari)
      const master = this.ctx.createGain();
      master.gain.value = 0.85;
      master.connect(this.ctx.destination);
      this.masterGain = master;

      const lofiGain = this.ctx.createGain();
      lofiGain.gain.value = 0.52;
      lofiGain.connect(master);
      this.lofiBgmGain = lofiGain;

      const sfxGain = this.ctx.createGain();
      sfxGain.gain.value = 0.88;
      sfxGain.connect(master);
      this.sfxGain = sfxGain;

      // Pre-build 0.5s soft white noise buffer (zero GC per drum hit or smear whoosh!)
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.5));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.sharedNoiseBuffer = buf;

      this.ctx.onstatechange = () => {
        this.notifyStateChange();
      };
    }
    return this.ctx;
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.masterGain || ctx.destination;
  }

  private playSilentUnlockPulse(ctx: AudioContext): void {
    try {
      // 1. iOS 17+ AudioSession API: ensure playback even when hardware ringer switch is muted
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // Ignore unsupported browsers
    }

    try {
      // 2. Synchronous 1-sample Web Audio buffer unlock (required by Safari)
      const buf = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore
    }

    try {
      // 3. Synchronous HTML <audio> unlock (switches iOS Safari out of muted ambient mode)
      if (!this.unlockAudioEl) {
        const el = new Audio(SILENT_WAV_DATA_URI);
        el.setAttribute('playsinline', 'true');
        el.volume = 0.01;
        this.unlockAudioEl = el;
      }
      void this.unlockAudioEl.play().catch(() => {
        // Ignore if autoplay policy rejects outside gesture
      });
    } catch {
      // Ignore
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getDebugState(): string {
    return this.ctx ? this.ctx.state : 'uninitialized';
  }

  public setTempo(bpm: number): void {
    this.tempo = bpm;
    if (this.enabled && !this.bgmAudio) {
      this.stopProceduralBgm();
      this.startProceduralBgm();
    }
  }

  public setEnvironment(seasonId: SeasonId, period: TimePeriod, indoors: boolean): void {
    const trackChanged = this.seasonId !== seasonId || this.period !== period;
    const indoorChanged = this.indoors !== indoors;
    this.seasonId = seasonId;
    this.period = period;
    this.indoors = indoors;

    if (!this.enabled) return;

    if (trackChanged) {
      this.syncTracks();
    }
    if (indoorChanged) {
      this.applyIndoorFilter();
    }
  }

  private activateAudioPipeline(playConfirm = true): void {
    this.bindGlobalReunlock();
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Unlock synchronously inside the user click/tap gesture!
    this.playSilentUnlockPulse(ctx);
    if (ctx.state !== 'running') {
      void ctx.resume().then(() => {
        this.notifyStateChange();
        if (this.enabled) this.syncTracks();
      });
    }

    if (playConfirm) {
      this.playButtonClick();
    }
    this.syncTracks();
    this.applyIndoorFilter();
    this.notifyStateChange();
  }

  public toggle(): boolean {
    // If enabled logically but browser blocked autoplay, first click on Speaker unlocks & keeps ON!
    if (this.enabled && this.ctx && this.ctx.state !== 'running') {
      this.activateAudioPipeline(true);
      return true;
    }

    this.enabled = !this.enabled;
    this.initManifest();

    if (this.enabled) {
      this.activateAudioPipeline(true);
    } else {
      this.stopAllLoops();
      this.notifyStateChange();
    }
    return this.enabled;
  }

  public enable(silent = false): boolean {
    if (!this.enabled) {
      this.enabled = true;
      this.initManifest();
      this.activateAudioPipeline(!silent);
      return true;
    }
    const ctx = this.ctx;
    if (ctx && ctx.state !== 'running') {
      this.playSilentUnlockPulse(ctx);
      void ctx.resume().then(() => {
        this.notifyStateChange();
        if (this.enabled) this.syncTracks();
      });
    }
    this.notifyStateChange();
    return true;
  }

  private resolveBgmPath(): { key: string; url: string } | null {
    const bgm = this.manifest.bgm;
    if (!bgm) return null;
    const periodKey = this.period === 'day' ? 'day' : 'night';
    const candidates = [
      `${this.seasonId}_${periodKey}`,
      this.seasonId,
      `default_${periodKey}`,
      'default',
    ];
    for (const key of candidates) {
      if (bgm[key]) return { key, url: this.resolveUrl(bgm[key]) };
    }
    return null;
  }

  private resolveAmbientPath(): { key: string; url: string } | null {
    const amb = this.manifest.ambient;
    if (!amb) return null;
    const key = this.period === 'day' ? 'day' : 'night';
    if (amb[key]) return { key, url: this.resolveUrl(amb[key]) };
    return null;
  }

  private syncTracks(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bgmMatch = this.resolveBgmPath();
    if (bgmMatch) {
      this.stopProceduralBgm();
      if (this.bgmSourceKey !== bgmMatch.key) {
        this.crossfadeFileBgm(ctx, bgmMatch.key, bgmMatch.url);
      }
    } else {
      this.stopFileBgm();
      this.startProceduralBgm();
    }

    const ambMatch = this.resolveAmbientPath();
    if (ambMatch) {
      this.stopProceduralAmbient();
      if (this.ambientSourceKey !== ambMatch.key) {
        this.startFileAmbient(ctx, ambMatch.key, ambMatch.url);
      }
    } else {
      this.stopFileAmbient();
      this.startProceduralAmbient();
    }
  }

  private crossfadeFileBgm(ctx: AudioContext, key: string, url: string): void {
    this.stopFileBgm();
    const audio = new Audio(url);
    audio.loop = true;
    audio.crossOrigin = 'anonymous';

    const source = ctx.createMediaElementSource(audio);
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 1.2);

    source.connect(gain);
    gain.connect(this.getOutputNode(ctx));

    this.bgmAudio = audio;
    this.bgmGain = gain;
    this.bgmSourceKey = key;

    void audio.play().catch(() => {
      this.stopFileBgm();
      this.startProceduralBgm();
    });
  }

  private stopFileBgm(): void {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.src = '';
      this.bgmAudio = null;
    }
    this.bgmGain = null;
    this.bgmSourceKey = null;
  }

  private startFileAmbient(ctx: AudioContext, key: string, url: string): void {
    this.stopFileAmbient();
    const audio = new Audio(url);
    audio.loop = true;
    audio.crossOrigin = 'anonymous';

    const source = ctx.createMediaElementSource(audio);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.indoors ? 650 : 12000, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(this.indoors ? 0.12 : 0.3, ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx));

    this.ambientAudio = audio;
    this.ambientFilter = filter;
    this.ambientGain = gain;
    this.ambientSourceKey = key;

    void audio.play().catch(() => {
      this.stopFileAmbient();
      this.startProceduralAmbient();
    });
  }

  private stopFileAmbient(): void {
    if (this.ambientAudio) {
      this.ambientAudio.pause();
      this.ambientAudio.src = '';
      this.ambientAudio = null;
    }
    this.ambientFilter = null;
    this.ambientGain = null;
    this.ambientSourceKey = null;
  }

  private applyIndoorFilter(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.ambientFilter && this.ambientGain) {
      this.ambientFilter.frequency.exponentialRampToValueAtTime(
        this.indoors ? 620 : 12000,
        now + 0.45
      );
      this.ambientGain.gain.linearRampToValueAtTime(
        this.indoors ? 0.1 : 0.28,
        now + 0.45
      );
    }
    if (this.bgmGain) {
      this.bgmGain.gain.linearRampToValueAtTime(this.indoors ? 0.42 : 0.34, now + 0.45);
    }
  }

  private playWarmRhodesChord(ctx: AudioContext, freqs: number[], now: number): void {
    const out = this.lofiBgmGain || this.getOutputNode(ctx);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(1450, now);
    lpf.frequency.exponentialRampToValueAtTime(620, now + 1.8);
    lpf.connect(out);

    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f + (i - 2) * 0.35, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.042, now + 0.04 + i * 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
      osc.connect(g);
      g.connect(lpf);
      osc.start(now + i * 0.01);
      osc.stop(now + 2.3);
    });
  }

  private playLofiKick(ctx: AudioContext, now: number): void {
    const out = this.lofiBgmGain || this.getOutputNode(ctx);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.11);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  private playLofiSnare(ctx: AudioContext, now: number): void {
    if (!this.sharedNoiseBuffer) return;
    const out = this.lofiBgmGain || this.getOutputNode(ctx);
    const src = ctx.createBufferSource();
    src.buffer = this.sharedNoiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, now);
    bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.085, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now);
    src.stop(now + 0.1);
  }

  private playLofiHat(ctx: AudioContext, now: number, accent: boolean): void {
    if (!this.sharedNoiseBuffer) return;
    const out = this.lofiBgmGain || this.getOutputNode(ctx);
    const src = ctx.createBufferSource();
    src.buffer = this.sharedNoiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6400, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(accent ? 0.032 : 0.017, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.035);
    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(now);
    src.stop(now + 0.04);
  }

  private playNextBgmBeat(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const out = this.lofiBgmGain || this.getOutputNode(ctx);

    const s = this.noteIndex % 32;
    const bar = Math.floor(s / 8);
    const beatStep = s % 8;
    const swingSec = s % 2 === 1 ? 0.022 : 0;
    const now = ctx.currentTime + swingSec;

    if (beatStep === 0) {
      this.playWarmRhodesChord(ctx, this.lofiChords[bar], now);
    }

    const bassFreq = this.lofiBass[s];
    if (bassFreq > 0) {
      const osc = ctx.createOscillator();
      const lpf = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassFreq, now);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(340, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.44);
    }

    const melFreq = this.lofiMelody[s];
    if (melFreq > 0) {
      const osc = ctx.createOscillator();
      const lpf = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(melFreq, now);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(2200, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.068, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.36);
    }

    if (beatStep === 0 || beatStep === 3 || (bar % 2 === 1 && beatStep === 5)) {
      this.playLofiKick(ctx, now);
    }
    if (beatStep === 2 || beatStep === 6) {
      this.playLofiSnare(ctx, now);
    }
    this.playLofiHat(ctx, now, beatStep % 2 === 0);

    this.noteIndex = (this.noteIndex + 1) % 32;
  }

  private startProceduralBgm(): void {
    if (this.bgmTimer !== null) return;
    const bpm = Math.max(76, this.tempo || 94);
    const stepMs = Math.round((60000 / bpm) / 2);
    this.playNextBgmBeat();
    this.bgmTimer = window.setInterval(() => this.playNextBgmBeat(), stepMs);
  }

  private stopProceduralBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startProceduralAmbient(): void {
    if (this.ambientTimer !== null) return;
    this.ambientTimer = window.setInterval(() => {
      if (!this.enabled) return;
      const gainScale = this.indoors ? 0.3 : 1.0;
      if (this.period === 'night') {
        if (Math.random() < 0.6) {
          const f = 3200 + Math.random() * 240;
          this.playTone(f, 0.045, 'sine', 0.025 * gainScale);
          window.setTimeout(() => this.playTone(f + 45, 0.045, 'sine', 0.02 * gainScale), 75);
        }
      } else {
        if (Math.random() < 0.45) {
          const base = 1550 + Math.random() * 380;
          this.playTone(base, 0.09, 'sine', 0.032 * gainScale, base * 1.15);
          window.setTimeout(
            () => this.playTone(base * 1.18, 0.1, 'sine', 0.026 * gainScale, base * 1.02),
            100
          );
        }
      }
    }, 2400);
  }

  private stopProceduralAmbient(): void {
    if (this.ambientTimer !== null) {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  private stopAllLoops(): void {
    this.stopProceduralBgm();
    this.stopProceduralAmbient();
    this.stopFileBgm();
    this.stopFileAmbient();
  }

  private tryPlayCustomSfx(key: string, volume = 0.6, allowAsyncResume = true): boolean {
    const relPath = this.manifest.sfx?.[key];
    if (!relPath) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    const cached = this.sfxBuffers.get(key);
    if (cached && cached !== 'loading' && cached !== 'failed') {
      this.runWhenRunning((activeCtx, out) => {
        const src = activeCtx.createBufferSource();
        const gain = activeCtx.createGain();
        src.buffer = cached;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(out);
        src.start();
      }, allowAsyncResume);
      return true;
    }

    if (!cached) {
      this.sfxBuffers.set(key, 'loading');
      void fetch(this.resolveUrl(relPath))
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject()))
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => {
          this.sfxBuffers.set(key, decoded);
        })
        .catch(() => {
          this.sfxBuffers.set(key, 'failed');
        });
    }
    return false;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainValue: number,
    endFreq?: number,
    allowAsyncResume = true
  ): void {
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      const attack = Math.min(0.02, duration * 0.25);
      const sustainEnd = Math.max(attack, duration * 0.55);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainValue, now + attack);
      gain.gain.setValueAtTime(gainValue * 0.85, now + sustainEnd);
      gain.gain.linearRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    }, allowAsyncResume);
  }

  private playFilteredNoise(
    duration: number,
    filterFreq: number,
    gainValue: number,
    allowAsyncResume = true
  ): void {
    this.runWhenRunning((ctx, out) => {
      const src = ctx.createBufferSource();
      if (this.sharedNoiseBuffer && duration <= 0.48) {
        src.buffer = this.sharedNoiseBuffer;
      } else {
        const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        src.buffer = buffer;
      }

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainValue, now + 0.01);
      gain.gain.linearRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(now);
      src.stop(now + duration + 0.02);
    }, allowAsyncResume);
  }

  public playStep(surface: SurfaceType = 'wood', isRunning = false): void {
    if (!this.enabled) return;
    const customKey = `step_${surface}`;
    if (this.tryPlayCustomSfx(customKey, isRunning ? 0.55 : 0.4, false)) return;

    const boost = isRunning ? 1.28 : 1.0;
    switch (surface) {
      case 'grass':
        this.playFilteredNoise(0.065, 1150 + Math.random() * 300, 0.15 * boost, false);
        break;
      case 'stone':
        this.playTone(250 + Math.random() * 45, 0.05, 'triangle', 0.13 * boost, 145, false);
        break;
      case 'carpet':
        this.playTone(105 + Math.random() * 18, 0.055, 'sine', 0.11 * boost, 72, false);
        break;
      case 'wood':
      default:
        this.playTone(165 + Math.random() * 28, 0.06, 'triangle', 0.13 * boost, 112, false);
        break;
    }
  }

  public playMeow(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('meow', 0.65)) return;
    this.playTone(620, 0.11, 'triangle', 0.22, 880);
    window.setTimeout(() => {
      this.playTone(860, 0.19, 'triangle', 0.2, 540);
    }, 95);
  }

  public playBlip(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('blip', 0.35)) return;
    this.playTone(540 + Math.random() * 60, 0.045, 'square', 0.075);
  }

  public playTypeBlip(ch: string): void {
    if (!this.enabled || !ch || ch === ' ') return;
    if (this.tryPlayCustomSfx('type_blip', 0.32, false)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      const baseFreq = 460 + (ch.charCodeAt(0) % 9) * 28;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.032);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.046);
    }, false);
  }

  public playBubblePop(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('bubble_pop', 0.45)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(290, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.085);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.12);
    });
  }

  public playSmearWhoosh(toStart = false): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('smear', 0.5)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;

      if (this.sharedNoiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.sharedNoiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 2.4;
        bp.frequency.setValueAtTime(toStart ? 900 : 650, now);
        bp.frequency.exponentialRampToValueAtTime(toStart ? 2900 : 2100, now + 0.14);
        bp.frequency.exponentialRampToValueAtTime(480, now + 0.28);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(toStart ? 0.18 : 0.13, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        src.connect(bp);
        bp.connect(g);
        g.connect(out);
        src.start(now);
        src.stop(now + 0.3);
      }

      const osc = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(toStart ? 560 : 420, now);
      osc.frequency.exponentialRampToValueAtTime(toStart ? 980 : 760, now + 0.11);
      osc.frequency.exponentialRampToValueAtTime(toStart ? 260 : 320, now + 0.24);
      g2.gain.setValueAtTime(0.001, now);
      g2.gain.linearRampToValueAtTime(0.11, now + 0.03);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(g2);
      g2.connect(out);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  public playShockwaveBoom(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('shockwave', 0.55)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;

      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(165, now);
      sub.frequency.exponentialRampToValueAtTime(52, now + 0.26);
      sg.gain.setValueAtTime(0.24, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      sub.connect(sg);
      sg.connect(out);
      sub.start(now);
      sub.stop(now + 0.3);

      [698.46, 880.0, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + i * 0.045;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.11, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.44);
      });
    });
  }

  public playButtonClick(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('click', 0.4)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.06);
    });
  }

  public playStartConfirm(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('start_confirm', 0.6)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + i * 0.06;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    });
  }

  /**
   * GAME DOM handheld hardware button click + chapter chime (mobile-resilient).
   */
  public playHandheldButton(isNext = true, isNewChapter = false): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx(isNewChapter ? 'chapter_chime' : 'handheld_btn', 0.5)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      const oscClick = ctx.createOscillator();
      const gClick = ctx.createGain();
      oscClick.type = 'square';
      oscClick.frequency.setValueAtTime(isNext ? 260 : 210, now);
      oscClick.frequency.exponentialRampToValueAtTime(isNext ? 540 : 150, now + 0.045);
      gClick.gain.setValueAtTime(0.001, now);
      gClick.gain.linearRampToValueAtTime(0.13, now + 0.005);
      gClick.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      oscClick.connect(gClick);
      gClick.connect(out);
      oscClick.start(now);
      oscClick.stop(now + 0.065);

      const notes = isNewChapter
        ? [523.25, 659.25, 783.99, 1046.5]
        : isNext
          ? [523.25, 783.99]
          : [440.0, 349.23];

      notes.forEach((freq, i) => {
        const t = now + 0.03 + i * 0.055;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(isNewChapter ? 0.14 : 0.11, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    });
  }

  /**
   * Iconic cozy handheld 2-note power-on ping (C6 -> C7).
   */
  public playHandheldBoot(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('handheld_boot', 0.5)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      [
        { freq: 1046.5, delay: 0, dur: 0.08, gain: 0.095 },
        { freq: 2093.0, delay: 0.065, dur: 0.26, gain: 0.1 },
      ].forEach((n) => {
        const t = now + n.delay;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(n.freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(n.gain, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t + n.dur);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + n.dur + 0.01);
      });
    });
  }

  public playChime(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('chime', 0.5)) return;
    this.playTone(523.25, 0.18, 'triangle', 0.22);
    window.setTimeout(() => this.playTone(659.25, 0.24, 'triangle', 0.2), 95);
  }

  public playPageFlip(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('page_flip', 0.45)) return;
    // Soft two-step paper rustle + gentle spine settle
    this.playFilteredNoise(0.085, 1950 + Math.random() * 260, 0.14);
    window.setTimeout(() => {
      this.playFilteredNoise(0.06, 1250 + Math.random() * 180, 0.09);
    }, 55);
  }

  /**
   * Crisp paper sticker peel rip + cheerful two-note retro chime (mobile-resilient).
   */
  public playStickerPeel(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('sticker_peel', 0.55)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;

      const noiseSrc = ctx.createBufferSource();
      if (this.sharedNoiseBuffer) {
        noiseSrc.buffer = this.sharedNoiseBuffer;
      } else {
        const len = Math.max(1, Math.floor(ctx.sampleRate * 0.2));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        noiseSrc.buffer = buf;
      }

      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.Q.value = 1.6;
      filt.frequency.setValueAtTime(1600, now);
      filt.frequency.exponentialRampToValueAtTime(3400, now + 0.18);

      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.24, now + 0.045);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      noiseSrc.connect(filt);
      filt.connect(ng);
      ng.connect(out);
      noiseSrc.start(now);
      noiseSrc.stop(now + 0.21);

      [587.33, 880].forEach((freq, i) => {
        const t = now + 0.08 + i * 0.06;
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        og.gain.setValueAtTime(0.001, t);
        og.gain.linearRampToValueAtTime(0.13, t + 0.01);
        og.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(og);
        og.connect(out);
        osc.start(t);
        osc.stop(t + 0.17);
      });
    });
  }

  /**
   * Snappy retro cartridge flip whoosh (upward to Back Face, softer downward back to Front).
   */
  public playCartridgeFlip(toBack = true): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('cartridge_flip', 0.5)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      if (toBack) {
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.11);
      } else {
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.1);
      }
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(toBack ? 0.13 : 0.095, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.14);
    });
  }

  /**
   * Crisp retro downward popup close blip.
   */
  public playPopupClose(): void {
    if (!this.enabled) return;
    if (this.tryPlayCustomSfx('popup_close', 0.45)) return;
    this.runWhenRunning((ctx, out) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.14);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.16);
    });
  }
}

export const soundEngine = new SoundEngine();
