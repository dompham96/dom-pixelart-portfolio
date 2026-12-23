import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Hand, Zap } from 'lucide-react';
import type { Direction, Locale } from '../types/content';
import type { NearbyPrompt } from '../game/engine/GameEngine';

interface MobileControlsProps {
  locale: Locale;
  showDpad: boolean;
  isRunning: boolean;
  nearby: NearbyPrompt | null;
  onDirectionChange: (dir: Direction | null) => void;
  onToggleRun: () => void;
  onInteract: () => void;
}

export function MobileControls({
  locale,
  showDpad,
  isRunning,
  nearby,
  onDirectionChange,
  onToggleRun,
  onInteract,
}: MobileControlsProps) {
  const bindHold = (dir: Direction) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      onDirectionChange(dir);
    },
    onPointerUp: () => onDirectionChange(null),
    onPointerLeave: () => onDirectionChange(null),
    onPointerCancel: () => onDirectionChange(null),
  });

  return (
    <>
      {/* Contextual interaction pill centered near bottom when standing next to frame/NPC */}
      {nearby && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
          <button
            id="btn-context-interact"
            type="button"
            onClick={onInteract}
            className="dom-btn-shell pointer-events-auto min-h-[46px]"
          >
            <span className="dom-btn-face dom-stamp-face font-pixel flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold sm:text-base">
              <Hand className="h-4 w-4" />
              <span>{nearby.label[locale]}</span>
              <span className="font-mono-code hidden rounded border border-[#5C240C]/35 px-1.5 py-0.5 text-[10px] sm:inline">
                E
              </span>
            </span>
          </button>
        </div>
      )}

      {/* Optional Virtual D-Pad + Run & Interact A Buttons */}
      {showDpad && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex items-end justify-between px-4 sm:bottom-6 sm:px-8">
          {/* Classic Cross D-Pad */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1.5 select-none">
            <div />
            <button
              type="button"
              aria-label="Move Up"
              className="pixel-btn flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--dom-surface)]/92"
              {...bindHold('up')}
            >
              <ArrowUp className="h-5 w-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Left"
              className="pixel-btn flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--dom-surface)]/92"
              {...bindHold('left')}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[var(--dom-border)] bg-[var(--dom-canvas)]/85">
              <div className="h-2.5 w-2.5 rounded-sm bg-[var(--dom-border)]" />
            </div>
            <button
              type="button"
              aria-label="Move Right"
              className="pixel-btn flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--dom-surface)]/92"
              {...bindHold('right')}
            >
              <ArrowRight className="h-5 w-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Down"
              className="pixel-btn flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--dom-surface)]/92"
              {...bindHold('down')}
            >
              <ArrowDown className="h-5 w-5" />
            </button>
            <div />
          </div>

          {/* Right Action Cluster: RUN toggle + Action Button A */}
          <div className="pointer-events-auto flex items-end gap-2">
            <button
              type="button"
              onClick={onToggleRun}
              className={`pixel-btn flex h-12 w-12 flex-col items-center justify-center rounded-xl text-[10px] font-bold ${
                isRunning
                  ? 'pixel-btn-primary'
                  : 'bg-[var(--dom-surface)]/92'
              }`}
              aria-label="Toggle Run"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{locale === 'vi' ? 'CHẠY' : 'RUN'}</span>
            </button>

            <button
              type="button"
              onClick={onInteract}
              disabled={!nearby}
              className={`pixel-btn flex h-16 w-16 flex-col items-center justify-center rounded-2xl text-sm font-bold ${
                nearby ? 'pixel-btn-primary' : 'bg-[var(--dom-surface)]/85 opacity-55'
              }`}
              aria-label="Interact"
            >
              <span>A</span>
              <span className="text-[10px]">{locale === 'vi' ? 'XEM' : 'ACT'}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
