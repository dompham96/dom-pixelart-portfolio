import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ArtworkCollection,
  CharacterAppearance,
  Locale,
  MerchItem,
  SeasonId,
  TimeOfDayMode,
} from './types/content';
import { DEFAULT_ACTIVE_SEASON, getCollectionById, getMerchById, seasons } from './data';
import { loadOrCreateVisitorAppearance, saveVisitorAppearance } from './data/characterOptions';
import { soundEngine } from './audio/SoundEngine';
import { evaluateTimeOfDay, TIME_MODE_ORDER, type TimeOfDayState } from './game/engine/TimeOfDay';
import { TitleScreen } from './components/TitleScreen';
import { LoadingScreen } from './components/LoadingScreen';
import type { AppMode } from './components/TopHud';
import { FloatingMenuButton, GameMenuPopup, type UiTheme } from './components/GameMenuPopup';
import { GameView } from './components/GameView';
import { QuickGallery } from './components/QuickGallery';
import { ShopPage } from './components/ShopPage';
import { ArtworkLightbox } from './components/ArtworkLightbox';
import { DialogBox, type ActiveDialog } from './components/DialogBox';
import { AboutModal, ContactModal, ShopItemModal } from './components/InfoModals';
import { CharacterCustomizerModal } from './components/CharacterCustomizerModal';
import {
  PixelDitherPageCurtain,
  type PageTransitionRequest,
  type StageOrigin,
} from './components/PixelDitherStage';
import type { InteractionEvent } from './game/engine/GameEngine';

const THEME_STORAGE_KEY = 'dom-portfolio-theme';

const MODE_CURTAIN_COLOR: Record<AppMode, string> = {
  title: '#291209',
  game: '#291209',
  gallery: '#4B2C1B',
  shop: '#5C240C',
};

function loadInitialTheme(): UiTheme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

type OverlayState =
  | { kind: 'none' }
  | { kind: 'menu' }
  | { kind: 'artwork'; collection: ArtworkCollection }
  | { kind: 'shop_item'; item: MerchItem }
  | { kind: 'about' }
  | { kind: 'contact' }
  | { kind: 'customizer' };

export function App() {
  const [mode, setMode] = useState<AppMode>('title');
  const [hasStartedGame, setHasStartedGame] = useState(false);
  const [isLoadingGame, setIsLoadingGame] = useState(false);
  const [shopInitialItemId, setShopInitialItemId] = useState<string | undefined>(undefined);
  const loadingTimerRef = useRef<number | null>(null);
  const transitionIdRef = useRef(1);
  // Subtle Bayer 4x4 Dither Reveal right when the Welcome Page first opens!
  const [pageTransition, setPageTransition] = useState<PageTransitionRequest | null>({
    id: 1,
    kind: 'reveal',
    color: '#291209',
    origin: { x: 0.5, y: 0.5 },
  });

  const [theme, setTheme] = useState<UiTheme>(() => loadInitialTheme());
  const [locale, setLocale] = useState<Locale>('vi');
  const [seasonId, setSeasonId] = useState<SeasonId>(DEFAULT_ACTIVE_SEASON);
  const [timeMode, setTimeMode] = useState<TimeOfDayMode>('auto');
  const [timeState, setTimeState] = useState<TimeOfDayState>(() => evaluateTimeOfDay('auto'));
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [userMutedAudio, setUserMutedAudio] = useState(false);
  const [showDpad, setShowDpad] = useState(false);
  const [playerAppearance, setPlayerAppearance] = useState<CharacterAppearance>(() =>
    loadOrCreateVisitorAppearance()
  );

  const [overlay, setOverlay] = useState<OverlayState>({ kind: 'none' });
  const [activeDialog, setActiveDialog] = useState<ActiveDialog | null>(null);

  const currentSeason = seasons[seasonId];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current !== null) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    soundEngine.playChime();
  };

  const handleChangeAppearance = useCallback((next: CharacterAppearance) => {
    setPlayerAppearance(next);
    saveVisitorAppearance(next);
  }, []);

  const triggerPageDither = useCallback(
    (color: string, origin: StageOrigin, onMidpoint: () => void) => {
      transitionIdRef.current += 1;
      setPageTransition({
        id: transitionIdRef.current,
        kind: 'cover_and_reveal',
        color,
        origin,
        onMidpoint,
      });
    },
    []
  );

  const switchMode = useCallback(
    (next: AppMode, itemId?: string, origin: StageOrigin = { x: 0.5, y: 0.5 }) => {
      setActiveDialog(null);
      setOverlay({ kind: 'none' });

      if (next === mode) {
        if (next === 'shop' && itemId) setShopInitialItemId(itemId);
        return;
      }

      triggerPageDither(MODE_CURTAIN_COLOR[next], origin, () => {
        if (next === 'game') setHasStartedGame(true);
        if (next === 'shop') setShopInitialItemId(itemId);
        setMode(next);
      });
    },
    [mode, triggerPageDither]
  );

  const handleToggleLocale = useCallback(() => {
    setLocale((l) => (l === 'vi' ? 'en' : 'vi'));
  }, []);

  const handleAutoUnlockAudio = useCallback(() => {
    if (userMutedAudio) return;
    const enabled = soundEngine.enable(true);
    setAudioEnabled(enabled);
  }, [userMutedAudio]);

  const handleToggleAudio = useCallback(() => {
    const enabled = soundEngine.toggle();
    setAudioEnabled(enabled);
    setUserMutedAudio(!enabled);
  }, []);

  const handleChangeSeason = (id: SeasonId) => {
    setSeasonId(id);
    soundEngine.setTempo(seasons[id].bgmTempo);
  };

  const handleCycleTimeMode = () => {
    const idx = TIME_MODE_ORDER.indexOf(timeMode);
    const next = TIME_MODE_ORDER[(idx + 1) % TIME_MODE_ORDER.length];
    setTimeMode(next);
    setTimeState(evaluateTimeOfDay(next));
  };

  const handleStartGame = (origin: StageOrigin = { x: 0.5, y: 0.82 }) => {
    if (!audioEnabled && !userMutedAudio) {
      const enabled = soundEngine.enable(true);
      setAudioEnabled(enabled);
    }

    // Dither out from the START button into Xpider Loading Screen (first entry)
    // or directly back into the preserved RPG game spot (subsequent returns).
    if (!hasStartedGame) {
      triggerPageDither('#291209', origin, () => {
        setHasStartedGame(true);
        setMode('game');
        setIsLoadingGame(true);
        if (loadingTimerRef.current !== null) window.clearTimeout(loadingTimerRef.current);
        loadingTimerRef.current = window.setTimeout(() => {
          triggerPageDither('#FFF3E6', { x: 0.5, y: 0.5 }, () => {
            setIsLoadingGame(false);
          });
          loadingTimerRef.current = null;
        }, 1800);
      });
    } else {
      switchMode('game', undefined, origin);
    }
  };

  const handleToggleMenu = () => {
    setActiveDialog(null);
    setOverlay((prev) => (prev.kind === 'menu' ? { kind: 'none' } : { kind: 'menu' }));
    soundEngine.playChime();
  };

  const handleOpenMerchFromArtwork = useCallback(
    (merchId?: string) => {
      if (merchId) {
        const item = getMerchById(merchId);
        if (item) {
          setOverlay({ kind: 'shop_item', item });
          return;
        }
      }
      switchMode('shop', merchId);
    },
    [switchMode]
  );

  const handleGameInteract = useCallback(
    (event: InteractionEvent) => {
      if (event.kind === 'npc') {
        const { npc, dialogue } = event;
        let actionButton: ActiveDialog['actionButton'] | undefined;
        if (npc.actionButton) {
          const btn = npc.actionButton;
          actionButton = {
            label: btn.label,
            onClick: () => {
              if (btn.actionType === 'about') setOverlay({ kind: 'about' });
              else if (btn.actionType === 'merch') switchMode('shop');
              else if (btn.actionType === 'contact') setOverlay({ kind: 'contact' });
              else if (btn.actionType === 'gallery') switchMode('gallery');
              else if (btn.actionType === 'artwork' && btn.collectionId) {
                const col = getCollectionById(btn.collectionId);
                if (col) setOverlay({ kind: 'artwork', collection: col });
              }
            },
          };
        }
        setActiveDialog({
          speaker: npc.name,
          portrait: npc.spriteKey,
          lines: dialogue,
          actionButton,
        });
        return;
      }

      const action = event.prop.action;
      if (!action) return;

      switch (action.type) {
        case 'artwork': {
          const col = getCollectionById(action.collectionId);
          if (col) setOverlay({ kind: 'artwork', collection: col });
          break;
        }
        case 'merch':
          switchMode('shop');
          break;
        case 'about':
          setOverlay({ kind: 'about' });
          break;
        case 'contact':
          setOverlay({ kind: 'contact' });
          break;
        case 'gallery':
          switchMode('gallery');
          break;
        case 'dialog':
          setActiveDialog({
            speaker: action.speaker,
            portrait: action.portrait,
            lines: action.lines,
          });
          break;
      }
    },
    [switchMode]
  );

  const isGamePaused =
    mode !== 'game' || isLoadingGame || overlay.kind !== 'none' || activeDialog !== null;

  return (
    <div className="min-h-dvh w-full bg-[var(--dom-canvas)] text-[var(--dom-ink)]">
      {/* Welcome Page (Animated 1x Artwork + 1:1 ASCII Trail + 60% CRT + Comic Smear Intro + START) */}
      {mode === 'title' && (
        <TitleScreen
          locale={locale}
          audioEnabled={audioEnabled}
          userMutedAudio={userMutedAudio}
          onToggleLocale={handleToggleLocale}
          onToggleAudio={handleToggleAudio}
          onAutoUnlockAudio={handleAutoUnlockAudio}
          onStartGame={handleStartGame}
        />
      )}

      {/* Single Floating Menu Icon (Only 1 floating HUD button) */}
      {mode !== 'title' && !isLoadingGame && (
        <FloatingMenuButton
          locale={locale}
          isOpen={overlay.kind === 'menu'}
          onClick={handleToggleMenu}
        />
      )}

      {/* Keep GameView mounted once started so switching to Gallery, Shop or Welcome preserves minigame progress */}
      {hasStartedGame && (
        <GameView
          locale={locale}
          season={currentSeason}
          timeMode={timeMode}
          playerAppearance={playerAppearance}
          active={mode === 'game'}
          paused={isGamePaused}
          showDpad={showDpad}
          onInteract={handleGameInteract}
          onTimeStateChange={setTimeState}
        />
      )}

      {/* Dom Gallery Sub-page (Frameless Character-Select Concept) */}
      {mode === 'gallery' && (
        <QuickGallery
          locale={locale}
          onSelectCollection={(collection) => setOverlay({ kind: 'artwork', collection })}
          onSwitchToGame={() => switchMode('game', undefined, { x: 0.08, y: 0.06 })}
        />
      )}

      {/* Dom Shop Sub-page (Frameless Level-Select Concept: Merch, Commission, Collaboration) */}
      {mode === 'shop' && (
        <ShopPage
          locale={locale}
          initialItemId={shopInitialItemId}
          onSelectItem={(item) => setOverlay({ kind: 'shop_item', item })}
          onSwitchToGame={() => switchMode('game', undefined, { x: 0.08, y: 0.06 })}
        />
      )}

      {/* Game-Style Loading Screen (Option A Light Pixel Art + CRT · 1.8s) */}
      {isLoadingGame && <LoadingScreen locale={locale} durationMs={1800} />}

      {/* RPG Dialog Box */}
      {activeDialog && (
        <DialogBox
          dialog={activeDialog}
          locale={locale}
          onClose={() => setActiveDialog(null)}
        />
      )}

      {/* Streamlined Popup Menu (4 Animated Banners + Dedicated Avatar Customizer Icon) */}
      {overlay.kind === 'menu' && (
        <GameMenuPopup
          mode={mode}
          locale={locale}
          theme={theme}
          season={currentSeason}
          timeState={timeState}
          audioEnabled={audioEnabled}
          showDpad={showDpad}
          onClose={() => setOverlay({ kind: 'none' })}
          onToggleTheme={handleToggleTheme}
          onOpenCustomizer={() => setOverlay({ kind: 'customizer' })}
          onOpenAbout={() => setOverlay({ kind: 'about' })}
          onOpenGallery={() => switchMode('gallery', undefined, { x: 0.5, y: 0.44 })}
          onOpenShop={() => switchMode('shop', undefined, { x: 0.5, y: 0.62 })}
          onOpenContact={() => setOverlay({ kind: 'contact' })}
          onReturnToGame={() => switchMode('game', undefined, { x: 0.5, y: 0.2 })}
          onReturnToWelcome={() => switchMode('title', undefined, { x: 0.5, y: 0.2 })}
          onToggleLocale={handleToggleLocale}
          onToggleAudio={handleToggleAudio}
          onToggleDpad={() => setShowDpad((v) => !v)}
          onChangeSeason={handleChangeSeason}
          onCycleTimeMode={handleCycleTimeMode}
        />
      )}

      {/* 1-Layer Popups */}
      {overlay.kind === 'customizer' && (
        <CharacterCustomizerModal
          locale={locale}
          appearance={playerAppearance}
          onChange={handleChangeAppearance}
          onClose={() => setOverlay({ kind: 'none' })}
        />
      )}

      {overlay.kind === 'artwork' && (
        <ArtworkLightbox
          collection={overlay.collection}
          locale={locale}
          onClose={() => setOverlay({ kind: 'none' })}
          onOpenMerch={handleOpenMerchFromArtwork}
        />
      )}

      {overlay.kind === 'shop_item' && (
        <ShopItemModal
          item={overlay.item}
          locale={locale}
          onClose={() => setOverlay({ kind: 'none' })}
          onViewCollection={(collection) => setOverlay({ kind: 'artwork', collection })}
          onOpenContact={() => setOverlay({ kind: 'contact' })}
        />
      )}

      {overlay.kind === 'about' && (
        <AboutModal
          locale={locale}
          onClose={() => setOverlay({ kind: 'none' })}
          onOpenContact={() => setOverlay({ kind: 'contact' })}
        />
      )}

      {overlay.kind === 'contact' && (
        <ContactModal locale={locale} onClose={() => setOverlay({ kind: 'none' })} />
      )}

      {/* Global Bayer 4x4 Pixel Dithering Page Transition Curtain (Welcome + Sub-pages) */}
      <PixelDitherPageCurtain
        request={pageTransition}
        onComplete={() => setPageTransition(null)}
      />
    </div>
  );
}
