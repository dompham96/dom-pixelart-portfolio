import { useEffect, useRef, useState } from 'react';
import type {
  CharacterAppearance,
  Direction,
  Locale,
  MapZone,
  SeasonConfig,
  TimeOfDayMode,
} from '../types/content';
import type { TimeOfDayState } from '../game/engine/TimeOfDay';
import { domHouseMap } from '../data';
import { DOM_NPC_APPEARANCE } from '../data/characterOptions';
import { GameEngine, type InteractionEvent, type NearbyPrompt } from '../game/engine/GameEngine';
import { MobileControls } from './MobileControls';

interface GameViewProps {
  locale: Locale;
  season: SeasonConfig;
  timeMode: TimeOfDayMode;
  playerAppearance?: CharacterAppearance;
  active: boolean;
  paused: boolean;
  showDpad: boolean;
  onInteract: (event: InteractionEvent) => void;
  onTimeStateChange: (state: TimeOfDayState) => void;
}

export function GameView({
  locale,
  season,
  timeMode,
  playerAppearance = DOM_NPC_APPEARANCE,
  active,
  paused,
  showDpad,
  onInteract,
  onTimeStateChange,
}: GameViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const interactRef = useRef(onInteract);
  const timeStateCbRef = useRef(onTimeStateChange);
  const activeRef = useRef(active);
  const pausedRef = useRef(paused);
  interactRef.current = onInteract;
  timeStateCbRef.current = onTimeStateChange;
  activeRef.current = active;
  pausedRef.current = paused;

  const [nearby, setNearby] = useState<NearbyPrompt | null>(null);
  const [currentZone, setCurrentZone] = useState<MapZone | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(
      canvas,
      domHouseMap,
      season,
      timeMode,
      (ev) => interactRef.current(ev),
      (prompt) => setNearby(prompt),
      (zone) => setCurrentZone(zone),
      (state) => timeStateCbRef.current(state),
      playerAppearance
    );
    engineRef.current = engine;

    const onResize = () => {
      if (activeRef.current) engine.resize();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!activeRef.current || pausedRef.current) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      engine.handleKeyDown(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => engine.handleKeyUp(e.code);

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setSeason(season);
  }, [season]);

  useEffect(() => {
    engineRef.current?.setTimeMode(timeMode);
  }, [timeMode]);

  useEffect(() => {
    engineRef.current?.setPlayerAppearance(playerAppearance);
  }, [playerAppearance]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    engineRef.current?.setActive(active);
  }, [active]);

  const handleDirectionChange = (dir: Direction | null) => {
    engineRef.current?.setVirtualDirection(dir);
  };

  const handleToggleRun = () => {
    setIsRunning((prev) => {
      const next = !prev;
      engineRef.current?.setVirtualRun(next);
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active || paused) return;
    engineRef.current?.handlePointerTap(e.clientX, e.clientY);
  };

  const zoneTitle = currentZone ? currentZone.name[locale] : domHouseMap.name[locale];

  return (
    <div
      className={`relative h-dvh w-full overflow-hidden bg-[#291209] ${
        active ? 'block' : 'hidden'
      }`}
      aria-hidden={!active}
    >
      {/* Minimal top-left zone pill (HUD <= 10%, Light/Dark adaptive) */}
      <div className="pointer-events-none fixed left-3 top-3 z-10 rounded-xl border-2 border-[var(--dom-border-strong)] bg-[var(--dom-surface)]/92 px-3 py-1.5 text-xs text-[var(--dom-ink)] shadow-[0_3px_0_var(--dom-hard-shadow)] backdrop-blur-[2px] sm:left-4 sm:top-4">
        <span className="font-pixel font-bold text-[var(--dom-accent-strong)]">{zoneTitle}</span>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        className="pixelated block h-full w-full cursor-pointer touch-none"
      />

      {active && !paused && (
        <MobileControls
          locale={locale}
          showDpad={showDpad}
          isRunning={isRunning}
          nearby={nearby}
          onDirectionChange={handleDirectionChange}
          onToggleRun={handleToggleRun}
          onInteract={() => engineRef.current?.triggerInteract()}
        />
      )}
    </div>
  );
}
