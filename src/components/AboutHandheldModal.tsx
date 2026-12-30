import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import type { Locale } from '../types/content';
import '../styles/about-handheld.css';

const BASE = import.meta.env.BASE_URL || '/';
const ABOUT_ASSET = (file: string) => `${BASE}assets/about/${file}`;

interface BubbleGeom {
  bx: string;
  by: string;
  bw: string;
  bp: string;
  mbx: string;
  mby: string;
  mbw: string;
  mtail: string;
  mbp: string;
}

interface TitleCardStep {
  chapter: 1 | 2 | 3;
  isTitleCard: true;
  lcdBg: string;
  ditherColor: string;
  titleMain: string;
  prompt: Record<Locale, string>;
}

interface DialogueStep {
  chapter: 1 | 2 | 3;
  isTitleCard?: false;
  art: string;
  fullBleed?: boolean;
  lcdBg: string;
  ditherColor: string;
  bubble: BubbleGeom;
  text: Record<Locale, string>;
}

type StoryStep = TitleCardStep | DialogueStep;

const STORY_STEPS: StoryStep[] = [
  // ==================== CHAPTER 1: TITLE CARD ====================
  {
    chapter: 1,
    isTitleCard: true,
    lcdBg: '#3A1B0E',
    ditherColor: '#1E0C06',
    titleMain: "HI, I'M DOM",
    prompt: { vi: 'Bấm đỏ để đọc', en: 'Press red to read' },
  },
  // ==================== CHAPTER 1: HI, I'M DOM (7 beats) ====================
  {
    chapter: 1,
    art: ABOUT_ASSET('hi-dom.webp'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '2px',
      by: '-36px',
      bw: '470px',
      bp: '20px 26px',
      mbx: '-6px',
      mby: '-6px',
      mbw: '340px',
      mtail: '6px',
      mbp: '16px 20px',
    },
    text: {
      vi: 'Chào bạn, mình là Dom (tên thật là Phú Sỹ),¦nhưng cứ gọi mình là Dom nhé!',
      en: "Hi there, I'm Dom (real name Phú Sỹ),¦but just call me Dom!",
    },
  },
  {
    chapter: 1,
    art: ABOUT_ASSET('me-game.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#8C3B16',
    bubble: {
      bx: '14px',
      by: '22px',
      bw: '250px',
      bp: '16px 24px',
      mbx: '14px',
      mby: '6px',
      mbw: '232px',
      mtail: '-14px',
      mbp: '14px 18px',
    },
    text: {
      vi: 'Dom thì mê game,',
      en: 'I love video games,',
    },
  },
  {
    chapter: 1,
    art: ABOUT_ASSET('to-mo.webp'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '-2px',
      by: '-52px',
      bw: '265px',
      bp: '16px 24px',
      mbx: '-16px',
      mby: '-10px',
      mbw: '248px',
      mtail: '16px',
      mbp: '14px 18px',
    },
    text: {
      vi: 'rất thích quan sát',
      en: 'love observing tiny things,',
    },
  },
  {
    chapter: 1,
    art: ABOUT_ASSET('sleep.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#472415',
    bubble: {
      bx: '18px',
      by: '14px',
      bw: '325px',
      bp: '18px 24px',
      mbx: '10px',
      mby: '4px',
      mbw: '292px',
      mtail: '-10px',
      mbp: '15px 18px',
    },
    text: {
      vi: 'và hay chìm đắm trong¦những tưởng tượng.',
      en: 'and love getting lost¦in imagination.',
    },
  },
  {
    chapter: 1,
    art: ABOUT_ASSET('art-03.webp'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '4px',
      by: '-40px',
      bw: '445px',
      bp: '20px 26px',
      mbx: '-4px',
      mby: '-8px',
      mbw: '348px',
      mtail: '4px',
      mbp: '16px 18px',
    },
    text: {
      vi: 'Mình dễ bị phân tâm bởi những chi tiết¦nhỏ nhất, những điều thường bị bỏ quên.',
      en: 'I get distracted by the tiniest details,¦the little things people often overlook.',
    },
  },
  {
    chapter: 1,
    art: ABOUT_ASSET('panic.png'),
    lcdBg: '#FFF3DC',
    ditherColor: '#A24016',
    bubble: {
      bx: '16px',
      by: '34px',
      bw: '310px',
      bp: '18px 26px',
      mbx: '12px',
      mby: '8px',
      mbw: '272px',
      mtail: '-12px',
      mbp: '15px 20px',
    },
    text: {
      vi: 'Và mình **yêu** những điều đó!',
      en: 'And I **love** those little things!',
    },
  },
  {
    chapter: 1,
    art: ABOUT_ASSET('art-05.webp'),
    lcdBg: '#235359',
    ditherColor: '#163539',
    bubble: {
      bx: '2px',
      by: '-18px',
      bw: '430px',
      bp: '20px 26px',
      mbx: '-8px',
      mby: '-4px',
      mbw: '332px',
      mtail: '8px',
      mbp: '16px 20px',
    },
    text: {
      vi: 'Mình tin rằng... Những điều **vĩ đại**¦... xuất phát từ những điểm nhỏ bé …',
      en: 'I believe... **Great** things¦... always start from tiny dots …',
    },
  },

  // ==================== CHAPTER 2: TITLE CARD ====================
  {
    chapter: 2,
    isTitleCard: true,
    lcdBg: '#1F4B50',
    ditherColor: '#112B2E',
    titleMain: 'TINY DOT',
    prompt: { vi: 'Bấm đỏ để đọc', en: 'Press red to read' },
  },
  // ==================== CHAPTER 2: TINY DOT (6 beats) ====================
  {
    chapter: 2,
    art: ABOUT_ASSET('dom-look.png'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '12px',
      by: '-42px',
      bw: '340px',
      bp: '18px 26px',
      mbx: '10px',
      mby: '-8px',
      mbw: '302px',
      mtail: '-10px',
      mbp: '15px 20px',
    },
    text: {
      vi: 'Dom tìm thấy niềm vui¦từ những thứ nhỏ bé ấy.',
      en: 'I find genuine joy¦in those tiny little things.',
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('dom-treasure.png'),
    lcdBg: '#FFF3DC',
    ditherColor: '#5C240C',
    bubble: {
      bx: '0px',
      by: '24px',
      bw: '445px',
      bp: '20px 26px',
      mbx: '-6px',
      mby: '4px',
      mbw: '344px',
      mtail: '6px',
      mbp: '16px 18px',
    },
    text: {
      vi: 'Chúng lấp lánh mang trong mình bao lớp¦câu chuyện thú vị chờ ta khám phá.',
      en: 'They shimmer with hidden layers¦of stories waiting to be discovered.',
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('dom-gameover.png'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '16px',
      by: '-30px',
      bw: '420px',
      bp: '20px 26px',
      mbx: '8px',
      mby: '-10px',
      mbw: '326px',
      mtail: '-8px',
      mbp: '16px 18px',
    },
    text: {
      vi: 'Như cậu bé chìm đắm trong dungeon¦và vô tình tìm được lối đi bí mật.',
      en: 'Like a kid lost in a dungeon¦stumbling upon a secret passage.',
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('moment-game.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#8C3B16',
    bubble: {
      bx: '2px',
      by: '18px',
      bw: '505px',
      bp: '20px 26px',
      mbx: '-4px',
      mby: '2px',
      mbw: '354px',
      mtail: '4px',
      mbp: '16px 16px',
    },
    text: {
      vi: 'Hay những lần lắng nghe câu chuyện từ một NPC¦vô danh nhưng đầy cảm xúc. Có khi chỉ là¦những bất ngờ bên trong hòm kho báu.',
      en: 'Or listening to a heartfelt story from a¦nameless NPC. Sometimes it is just a¦little surprise inside a treasure chest.',
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('art-05.webp'),
    lcdBg: '#235359',
    ditherColor: '#163539',
    bubble: {
      bx: '14px',
      by: '-44px',
      bw: '460px',
      bp: '20px 26px',
      mbx: '6px',
      mby: '-8px',
      mbw: '346px',
      mtail: '-6px',
      mbp: '16px 18px',
    },
    text: {
      vi: 'Thời điểm này, pixel art đang là¦niềm đam mê lớn của Dom. Pixel art¦cho mình nhiều không gian để tưởng tượng,',
      en: 'Right now, pixel art is my biggest passion.¦Pixel art gives me endless space¦to let my imagination wander,',
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('panic.png'),
    lcdBg: '#FFF3DC',
    ditherColor: '#A24016',
    bubble: {
      bx: '4px',
      by: '28px',
      bw: '465px',
      bp: '20px 26px',
      mbx: '-6px',
      mby: '4px',
      mbw: '352px',
      mtail: '6px',
      mbp: '16px 16px',
    },
    text: {
      vi: 'là một thử thách thú vị trong hành trình¦sắp xếp lại những bề bộn và học cách¦**"đơn giản hóa"** những điều mình muốn nói.',
      en: 'a fun challenge along the journey¦of tidying up the clutter and learning to¦**"simplify"** what I want to say.',
    },
  },

  // ==================== CHAPTER 3: TITLE CARD ====================
  {
    chapter: 3,
    isTitleCard: true,
    lcdBg: '#522211',
    ditherColor: '#2B1108',
    titleMain: 'TOUCH\nTHE STORY',
    prompt: { vi: 'Bấm đỏ để đọc', en: 'Press red to read' },
  },
  // ==================== CHAPTER 3: TOUCH THE STORY (8 beats) ====================
  {
    chapter: 3,
    art: ABOUT_ASSET('dom-like.png'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '14px',
      by: '-36px',
      bw: '355px',
      bp: '20px 26px',
      mbx: '12px',
      mby: '-8px',
      mbw: '296px',
      mtail: '-12px',
      mbp: '16px 20px',
    },
    text: {
      vi: '**Chuyện của những chấm nhỏ**\n**Chuyện nhỏ như con thỏ.**',
      en: '**Stories of tiny dots**\n**Small as a little bunny.**',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-snack.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#8C3B16',
    bubble: {
      bx: '0px',
      by: '16px',
      bw: '505px',
      bp: '20px 26px',
      mbx: '-4px',
      mby: '2px',
      mbw: '354px',
      mtail: '4px',
      mbp: '16px 16px',
    },
    text: {
      vi: 'Với Dom đây là một quá trình quan sát tìm hiểu¦và là tình cảm đặc biệt cho những mảnh ghép¦nhỏ bé mà chúng ta đã luôn bỏ lỡ.',
      en: 'To Dom, this is a journey of quiet observation¦and a special fondness for the tiny pieces¦that we have always overlooked.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-cookie.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#472415',
    bubble: {
      bx: '12px',
      by: '-40px',
      bw: '505px',
      bp: '20px 26px',
      mbx: '4px',
      mby: '-6px',
      mbw: '354px',
      mtail: '-4px',
      mbp: '16px 16px',
    },
    text: {
      vi: 'Đó có thể là một ký ức tuổi thơ,¦một khoảnh khắc bình yên của cuộc sống¦hiện đại, hay một ước mơ nhỏ bé được giấu kín.',
      en: 'It could be a childhood memory,¦a quiet moment in modern life,¦or a tiny dream kept safely hidden.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('chung-cu.webp'),
    fullBleed: true,
    lcdBg: '#3A1B0E',
    ditherColor: '#5C240C',
    bubble: {
      bx: '4px',
      by: '26px',
      bw: '435px',
      bp: '20px 26px',
      mbx: '-10px',
      mby: '6px',
      mbw: '322px',
      mtail: '10px',
      mbp: '16px 18px',
    },
    text: {
      vi: '**Mình tìm kiếm sự đồng cảm**,¦cảm giác vỡ oà, thân thuộc mà mới lạ.',
      en: '**I look for quiet empathy**,¦that warm spark, familiar yet brand new.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-migoi.webp'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '16px',
      by: '-34px',
      bw: '510px',
      bp: '20px 26px',
      mbx: '6px',
      mby: '-8px',
      mbw: '348px',
      mtail: '-6px',
      mbp: '16px 18px',
    },
    text: {
      vi: '**Mình mong rằng**, những điều đó cho dù nhỏ bé¦tới đâu cũng cần được **trân trọng và lắng nghe**.',
      en: '**I hope** that no matter how small they are,¦these moments are **cherished and heard**.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('art-05.webp'),
    lcdBg: '#235359',
    ditherColor: '#163539',
    bubble: {
      bx: '0px',
      by: '22px',
      bw: '360px',
      bp: '18px 26px',
      mbx: '-14px',
      mby: '6px',
      mbw: '276px',
      mtail: '14px',
      mbp: '15px 18px',
    },
    text: {
      vi: 'Vì nó là một phần¦tạo nên con người chúng ta.',
      en: 'Because they are a part¦of who we truly are.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('dom-eat.png'),
    lcdBg: '#235359',
    ditherColor: '#163539',
    bubble: {
      bx: '14px',
      by: '-28px',
      bw: '465px',
      bp: '20px 26px',
      mbx: '8px',
      mby: '-6px',
      mbw: '336px',
      mtail: '-8px',
      mbp: '16px 18px',
    },
    text: {
      vi: 'Hy vọng qua những mẩu chuyện đó có thể¦giúp bạn tìm thấy một mảnh mà mình bỏ lỡ.',
      en: 'I hope through these little stories you can¦find a piece you almost missed.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('cat-closeup.webp'),
    fullBleed: true,
    lcdBg: '#2B1309',
    ditherColor: '#5C240C',
    bubble: {
      bx: '4px',
      by: '8px',
      bw: '455px',
      bp: '22px 26px',
      mbx: '0px',
      mby: '-2px',
      mbw: '358px',
      mtail: '0px',
      mbp: '16px 14px',
    },
    text: {
      vi: 'Kể mình nghe câu chuyện của bạn nhé!\nChúc bạn ngày bình yên và nhiều niềm vui.\n**Tiny dot... touch the story**',
      en: 'Tell me your story sometime!\nWishing you a peaceful, joyful day.\n**Tiny dot... touch the story**',
    },
  },
];

const CHAPTER_START_IDX: Record<1 | 2 | 3, number> = { 1: 0, 2: 8, 3: 15 };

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

function resolveResponsiveText(raw: string, _isDesktop: boolean): string {
  return raw.replace(/¦/g, ' ');
}

function renderRichSegments(text: string): React.ReactNode {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <span key={idx}>{part}</span>;
  });
}

interface SmearParticle {
  start: number;
  duration: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export function AboutHandheldModal({
  locale,
  onClose,
}: {
  locale: Locale;
  onClose: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [typedLen, setTypedLen] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const rumbleElRef = useRef<HTMLDivElement | null>(null);
  const [pressedBtn, setPressedBtn] = useState<'red' | 'teal' | null>(null);
  const [bubbleEnterKey, setBubbleEnterKey] = useState(0);
  const [cursorTip, setCursorTip] = useState<{
    visible: boolean;
    kind: 'next' | 'prev';
    x: number;
    y: number;
  }>({ visible: false, kind: 'next', x: -999, y: -999 });

  const consoleOuterRef = useRef<HTMLDivElement | null>(null);
  const consoleTiltRef = useRef<HTMLDivElement | null>(null);
  const lcdViewportRef = useRef<HTMLDivElement | null>(null);
  const lcdDitherRef = useRef<HTMLCanvasElement | null>(null);
  const foilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const smearCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubbleWrapRef = useRef<HTMLDivElement | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sfxEnabledRef = useRef(sfxEnabled);
  sfxEnabledRef.current = sfxEnabled;

  const ditherRafRef = useRef<number | null>(null);
  const smearListRef = useRef<SmearParticle[]>([]);
  const smearRafRef = useRef<number | null>(null);
  const foilTriggerGlintRef = useRef<() => void>(() => {});
  const typingTimerRef = useRef<number | null>(null);

  const step = STORY_STEPS[stepIdx];
  const fullPlainText = step.isTitleCard
    ? ''
    : resolveResponsiveText(step.text[locale], isDesktop).replace(/\*\*/g, '');

  // Track viewport breakpoint for balanced desktop vs mobile text wrapping
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Preload next 2 artworks softly so hardware button presses are instant
  useEffect(() => {
    for (const offset of [1, 2]) {
      const nextStep = STORY_STEPS[(stepIdx + offset) % STORY_STEPS.length];
      if (!nextStep.isTitleCard) {
        const img = new Image();
        img.src = nextStep.art;
      }
    }
  }, [stepIdx]);

  // Retro Web Audio Synthesizer (Button click, chapter chime, RPG typing blip)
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

  const playButtonSfx = useCallback(
    (isNext: boolean, isNewChapter: boolean) => {
      const ctx = ensureAudio();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      const oscClick = ctx.createOscillator();
      const gClick = ctx.createGain();
      oscClick.type = 'square';
      oscClick.frequency.setValueAtTime(isNext ? 260 : 210, now);
      oscClick.frequency.exponentialRampToValueAtTime(isNext ? 540 : 150, now + 0.045);
      gClick.gain.setValueAtTime(0.001, now);
      gClick.gain.linearRampToValueAtTime(0.1, now + 0.005);
      gClick.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      oscClick.connect(gClick);
      gClick.connect(ctx.destination);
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
        g.gain.linearRampToValueAtTime(isNewChapter ? 0.1 : 0.085, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    },
    [ensureAudio]
  );

  const playTypeBlip = useCallback((ch: string) => {
    const ctx = audioCtxRef.current;
    if (!sfxEnabledRef.current || !ctx || ctx.state !== 'running') return;
    if (ch === ' ' || ch === '.' || ch === ',' || ch === '\n') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const pitch = 430 + ((ch.charCodeAt(0) * 17) % 140);
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.85, now + 0.028);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  }, []);

  // Close Web Audio context on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) window.clearTimeout(typingTimerRef.current);
      if (ditherRafRef.current !== null) cancelAnimationFrame(ditherRafRef.current);
      if (smearRafRef.current !== null) cancelAnimationFrame(smearRafRef.current);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // 50% Finer Bayer 4x4 LCD Dither Transition (96 x 100 crisp square pixels!)
  const playLcdDither = useCallback((colorHex: string) => {
    const canvas = lcdDitherRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (ditherRafRef.current !== null) cancelAnimationFrame(ditherRafRef.current);

    const W = 96;
    const H = 100;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    const start = performance.now();
    const dur = 320;

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const coverage = 1 - t * t;
      ctx.clearRect(0, 0, W, H);
      if (coverage > 0.01) {
        ctx.fillStyle = colorHex;
        const threshold = coverage * 16;
        for (let y = 0; y < H; y++) {
          const row = BAYER4[y & 3];
          for (let x = 0; x < W; x++) {
            if (row[x & 3] < threshold) {
              ctx.fillRect(x, y, 1, 1);
            }
          }
        }
      }
      if (t < 1) {
        ditherRafRef.current = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        ditherRafRef.current = null;
      }
    };
    ditherRafRef.current = requestAnimationFrame(frame);
  }, []);

  // Pixel Smear Ribbon shooting from LCD viewport to Comic Speech Bubble
  const firePixelSmear = useCallback(() => {
    const canvas = smearCanvasRef.current;
    const lcd = lcdViewportRef.current;
    const bub = bubbleWrapRef.current;
    if (!canvas || !lcd || !bub) return;

    const lr = lcd.getBoundingClientRect();
    const br = bub.getBoundingClientRect();
    if (br.width === 0 || lr.width === 0) return;

    smearListRef.current.push({
      start: performance.now(),
      duration: 280,
      x0: lr.left + lr.width * 0.52,
      y0: lr.top + lr.height * 0.45,
      x1: br.left + br.width * 0.5,
      y1: br.top + br.height * 0.5,
    });

    if (smearRafRef.current !== null) return;

    const tick = (now: number) => {
      const c = smearCanvasRef.current;
      if (!c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (c.width !== Math.floor(vw * dpr) || c.height !== Math.floor(vh * dpr)) {
        c.width = Math.floor(vw * dpr);
        c.height = Math.floor(vh * dpr);
        c.style.width = `${vw}px`;
        c.style.height = `${vh}px`;
      }
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      smearListRef.current = smearListRef.current.filter((s) => now - s.start < s.duration);
      for (const s of smearListRef.current) {
        const p = Math.min(1, (now - s.start) / s.duration);
        const ease = 1 - Math.pow(1 - p, 3);
        const blocks = 14;
        for (let i = 0; i < blocks; i++) {
          const frac = i / blocks;
          const localP = Math.max(0, Math.min(1, ease * 1.35 - frac * 0.35));
          const x = s.x0 + (s.x1 - s.x0) * localP;
          const y = s.y0 + (s.y1 - s.y0) * localP;
          const alpha = (1 - p) * (0.4 + 0.6 * (1 - frac));
          const sz = Math.max(4, Math.round(14 * (1 - p * 0.55) * (1 - frac * 0.4)));
          ctx.fillStyle = i % 3 === 0 ? `rgba(251, 184, 113, ${alpha})` : `rgba(255, 253, 248, ${alpha})`;
          ctx.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
        }
      }

      if (smearListRef.current.length > 0) {
        smearRafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        smearRafRef.current = null;
      }
    };
    smearRafRef.current = requestAnimationFrame(tick);
  }, []);

  // Selective Pixel Foil Stamping on the GAME DOM Shell Casing ONLY (masked via foil-mask.png)
  useEffect(() => {
    const canvas = foilCanvasRef.current;
    const outer = consoleOuterRef.current;
    const tiltEl = consoleTiltRef.current;
    if (!canvas || !outer) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 117;
    const H = 136;
    canvas.width = W;
    canvas.height = H;

    let alive = true;
    let maskAlpha: Uint8Array | null = null;
    let rafId: number | null = null;

    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let pointerActive = false;
    let glintPhase = 0.25;
    let glintBoost = 0.65;
    let lastIdleAt = performance.now();

    const maskImg = new Image();
    maskImg.src = ABOUT_ASSET('foil-mask.png');
    maskImg.onload = () => {
      if (!alive) return;
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.drawImage(maskImg, 0, 0, W, H);
      const data = octx.getImageData(0, 0, W, H).data;
      const arr = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) {
        arr[i] = data[i * 4 + 3] > 24 ? 1 : 0;
      }
      maskAlpha = arr;
    };

    foilTriggerGlintRef.current = () => {
      glintPhase = -0.35;
      glintBoost = 1.0;
    };

    const onMove = (e: PointerEvent) => {
      const rect = outer.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerActive = true;
      targetTiltX = Math.max(-1, Math.min(1, nx));
      targetTiltY = Math.max(-1, Math.min(1, ny));
      glintBoost = Math.max(glintBoost, 0.78);
    };

    const onLeave = () => {
      pointerActive = false;
      targetTiltX = 0;
      targetTiltY = 0;
    };

    outer.addEventListener('pointermove', onMove);
    outer.addEventListener('pointerleave', onLeave);

    const imgData = ctx.createImageData(W, H);
    const buf = imgData.data;

    const loop = (now: number) => {
      if (!alive) return;

      tiltX += (targetTiltX - tiltX) * 0.12;
      tiltY += (targetTiltY - tiltY) * 0.12;

      if (tiltEl) {
        const rotY = tiltX * 7.5;
        const rotX = -tiltY * 6.5;
        tiltEl.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      if (!pointerActive && now - lastIdleAt > 3600) {
        lastIdleAt = now;
        glintPhase = -0.45;
        glintBoost = 0.72;
      }

      if (glintBoost > 0.01) {
        glintPhase += 0.022;
        if (!pointerActive && glintPhase > 1.55) {
          glintBoost *= 0.88;
        } else if (pointerActive) {
          glintBoost = Math.max(0.58, glintBoost * 0.96);
        }
      }

      if (maskAlpha) {
        buf.fill(0);
        const sweep = pointerActive ? 0.5 + tiltX * 0.42 + tiltY * 0.25 : glintPhase;
        const strength = pointerActive ? 0.88 : glintBoost;

        if (strength > 0.03) {
          for (let y = 0; y < H; y++) {
            const bayerRow = BAYER4[y & 3];
            const ny = y / H;
            for (let x = 0; x < W; x++) {
              const idx = y * W + x;
              if (!maskAlpha[idx]) continue;
              const nx = x / W;
              const diag = nx * 0.78 + ny * 0.42;
              const dist1 = Math.abs(diag - sweep);
              const dist2 = Math.abs(diag - (sweep - 0.24));
              const band1 = Math.max(0, 1 - dist1 / 0.17);
              const band2 = Math.max(0, 1 - dist2 / 0.09) * 0.55;
              const intensity = Math.min(1, (band1 + band2) * strength);
              if (intensity <= 0.06) continue;

              const threshold = (bayerRow[x & 3] + 0.5) / 16;
              if (intensity > threshold) {
                const palIdx =
                  Math.abs(Math.floor((diag * 7 + (pointerActive ? tiltX * 2 : now * 0.001)) * 2)) %
                  FOIL_PALETTE.length;
                const [r, g, b] = FOIL_PALETTE[palIdx];
                const p = idx * 4;
                buf[p] = r;
                buf[p + 1] = g;
                buf[p + 2] = b;
                buf[p + 3] = Math.min(245, Math.floor(150 + intensity * 95));
              }
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      alive = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      outer.removeEventListener('pointermove', onMove);
      outer.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Typewriter effect whenever stepIdx or locale changes on a DialogueStep
  useEffect(() => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    if (step.isTitleCard) {
      setIsTyping(false);
      setTypedLen(0);
      return;
    }

    const target = resolveResponsiveText(step.text[locale], isDesktop).replace(/\*\*/g, '');
    setIsTyping(true);
    setTypedLen(0);

    let pos = 0;
    const tick = () => {
      pos += 1;
      if (pos < target.length) {
        playTypeBlip(target[pos - 1]);
        setTypedLen(pos);
        const ch = target[pos - 1];
        const delay = ch === '.' || ch === '…' || ch === '!' ? 115 : ch === ',' || ch === '\n' ? 75 : 26;
        typingTimerRef.current = window.setTimeout(tick, delay);
      } else {
        setTypedLen(target.length);
        setIsTyping(false);
        typingTimerRef.current = null;
      }
    };

    typingTimerRef.current = window.setTimeout(tick, 80);

    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    };
  }, [stepIdx, locale, isDesktop, step, playTypeBlip]);

  const triggerRumble = useCallback((btn: 'red' | 'teal' | null) => {
    // Restart CSS rumble WITHOUT remounting the console (remounting detached foil canvas / tilt refs)
    const shakeEl = rumbleElRef.current;
    if (shakeEl) {
      shakeEl.classList.remove('is-rumbling');
      void shakeEl.offsetWidth;
      shakeEl.classList.add('is-rumbling');
    }
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(18);
      } catch {
        // Ignore haptic rejection
      }
    }
    if (btn) {
      setPressedBtn(btn);
      window.setTimeout(() => setPressedBtn((cur) => (cur === btn ? null : cur)), 135);
    }
    foilTriggerGlintRef.current();
  }, []);

  const navigateStep = useCallback(
    (delta: 1 | -1, btn: 'red' | 'teal') => {
      setHasInteracted(true);
      const isNext = delta > 0;

      if (isTyping && !step.isTitleCard) {
        if (typingTimerRef.current !== null) {
          window.clearTimeout(typingTimerRef.current);
          typingTimerRef.current = null;
        }
        setTypedLen(fullPlainText.length);
        setIsTyping(false);
        playButtonSfx(isNext, false);
        triggerRumble(btn);
        return;
      }

      const nextIdx = (stepIdx + delta + STORY_STEPS.length) % STORY_STEPS.length;
      const nextStep = STORY_STEPS[nextIdx];
      const isNewChapter = nextStep.chapter !== step.chapter || Boolean(nextStep.isTitleCard);

      playButtonSfx(isNext, isNewChapter);
      triggerRumble(btn);
      setStepIdx(nextIdx);
      playLcdDither(nextStep.ditherColor);

      if (!nextStep.isTitleCard) {
        setBubbleEnterKey((k) => k + 1);
        requestAnimationFrame(() => firePixelSmear());
      }
    },
    [
      isTyping,
      step,
      fullPlainText.length,
      stepIdx,
      playButtonSfx,
      triggerRumble,
      playLcdDither,
      firePixelSmear,
    ]
  );

  const jumpToChapter = useCallback(
    (ch: 1 | 2 | 3) => {
      setHasInteracted(true);
      const targetIdx = CHAPTER_START_IDX[ch];
      const targetStep = STORY_STEPS[targetIdx];
      playButtonSfx(true, true);
      triggerRumble(null);
      setStepIdx(targetIdx);
      playLcdDither(targetStep.ditherColor);
    },
    [playButtonSfx, triggerRumble, playLcdDither]
  );

  // Keyboard navigation + Escape close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.code === 'ArrowRight' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        navigateStep(1, 'red');
      } else if (e.code === 'ArrowLeft' || e.code === 'Backspace') {
        e.preventDefault();
        navigateStep(-1, 'teal');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, navigateStep]);

  const handleTipEnter = (kind: 'next' | 'prev') => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    setCursorTip({
      visible: true,
      kind,
      x: Math.min(window.innerWidth - 110, e.clientX + 14),
      y: Math.max(12, e.clientY - 34),
    });
  };

  const handleTipMove = (kind: 'next' | 'prev') => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    setCursorTip((prev) =>
      prev.visible && prev.kind === kind
        ? {
            ...prev,
            x: Math.min(window.innerWidth - 110, e.clientX + 14),
            y: Math.max(12, e.clientY - 34),
          }
        : prev
    );
  };

  const handleTipLeave = () => {
    setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  };

  const bubbleVars: React.CSSProperties = !step.isTitleCard
    ? ({
        '--bx': step.bubble.bx,
        '--by': step.bubble.by,
        '--bw': step.bubble.bw,
        '--bp': step.bubble.bp,
        '--mbx': step.bubble.mbx,
        '--mby': step.bubble.mby,
        '--mbw': step.bubble.mbw,
        '--mtail': step.bubble.mtail,
        '--mbp': step.bubble.mbp,
      } as React.CSSProperties)
    : {};

  return (
    <div
      className="ah-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'vi' ? 'Về Dom — Máy chơi game tương tác' : 'About Dom — Interactive Handheld'}
      onClick={onClose}
    >
      {/* Subtle CRT Overlay */}
      <div className="ah-crt-overlay" aria-hidden="true" />

      {/* Pixel Smear Ribbon Canvas */}
      <canvas ref={smearCanvasRef} className="ah-smear-canvas" aria-hidden="true" />

      {/* Cursor-Following Button Tooltip (Desktop mouse hover) */}
      <div
        className={`ah-cursor-tip ${cursorTip.visible ? 'is-visible' : ''}`}
        style={{ transform: `translate3d(${cursorTip.x}px, ${cursorTip.y}px, 0)` }}
        aria-hidden="true"
      >
        <span
          className="ah-cursor-tip-face"
          style={{ backgroundColor: cursorTip.kind === 'next' ? '#BF5C30' : '#1E6B73' }}
        >
          {cursorTip.kind === 'next'
            ? locale === 'vi'
              ? 'Tiếp ▶'
              : 'Next ▶'
            : locale === 'vi'
              ? '◀ Quay lại'
              : '◀ Back'}
        </span>
      </div>

      {/* Top-Right Minimal Controls (SFX + Close) */}
      <div className="ah-top-controls" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="ah-px-btn"
          aria-label={sfxEnabled ? 'Mute SFX' : 'Unmute SFX'}
          onClick={() => {
            const next = !sfxEnabled;
            setSfxEnabled(next);
            sfxEnabledRef.current = next;
            if (next) playButtonSfx(true, false);
          }}
        >
          <span className="ah-px-btn-face ah-px-btn-cream">
            {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </span>
        </button>

        <button
          type="button"
          className="ah-px-btn"
          aria-label={locale === 'vi' ? 'Đóng' : 'Close'}
          onClick={onClose}
        >
          <span className="ah-px-btn-face ah-px-btn-terra">
            <X className="h-4 w-4" strokeWidth={3} />
          </span>
        </button>
      </div>

      {/* Main Stage (click stopped so backdrop click closes modal cleanly) */}
      <div className="ah-stage" onClick={(e) => e.stopPropagation()}>
        {/* GAME DOM HANDHELD CONSOLE */}
        <div ref={consoleOuterRef} className="ah-console-outer">
          <div ref={rumbleElRef} className="ah-console-shake">
            <div ref={consoleTiltRef} className="ah-console-tilt">
              {/* 1. LCD SCREEN VIEWPORT */}
              <div
                ref={lcdViewportRef}
                className="ah-lcd-viewport"
                style={{ backgroundColor: step.lcdBg }}
              >
                {/* Tiny Diegetic 3-Chapter Cartridge Icon inside Top-Left of LCD */}
                <div className="ah-lcd-hud">
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 8 8"
                    className="pixelated shrink-0"
                    aria-hidden="true"
                  >
                    <rect x="1" y="0" width="6" height="8" fill="#FBB871" />
                    <rect x="2" y="1" width="4" height="3" fill="#5C240C" />
                    <rect x="2" y="5" width="4" height="1" fill="#FFF3E6" />
                  </svg>
                  {([1, 2, 3] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      className={`ah-ch-pip ${
                        step.chapter === ch ? 'is-active' : step.chapter > ch ? 'is-done' : ''
                      }`}
                      aria-label={`Chapter ${ch}`}
                      title={
                        ch === 1
                          ? "Hi, I'm Dom"
                          : ch === 2
                            ? 'Tiny dot'
                            : 'Touch the story'
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        jumpToChapter(ch);
                      }}
                    />
                  ))}
                </div>

                {/* Minimal 2-Line Chapter Title Card OR Crisp Story Artwork */}
                {step.isTitleCard ? (
                  <div key={`title-${stepIdx}`} className="ah-title-card" aria-live="polite">
                    <h2 className="ah-title-main">{step.titleMain}</h2>
                    <span className="ah-title-prompt">{step.prompt[locale]}</span>
                  </div>
                ) : (
                  <img
                    key={`art-${stepIdx}`}
                    src={step.art}
                    alt="Dom Pixel Story"
                    draggable={false}
                    className={`ah-lcd-art ${
                      step.fullBleed ? 'ah-lcd-art-bleed' : 'ah-lcd-art-contain'
                    }`}
                  />
                )}

                {/* 50% Finer Bayer 4x4 LCD Transition Canvas */}
                <canvas ref={lcdDitherRef} className="ah-lcd-dither" aria-hidden="true" />
              </div>

              {/* 2. HANDHELD CONSOLE SHELL (cutout around LCD) */}
              <img
                src={ABOUT_ASSET('shell-cutout.png')}
                alt="GAME DOM Handheld Console"
                className="ah-shell-img"
                draggable={false}
              />

              {/* 3. SELECTIVE PIXEL FOIL STAMPING ON CONSOLE CASING ONLY */}
              <canvas ref={foilCanvasRef} className="ah-foil-canvas" aria-hidden="true" />

              {/* 4. RED HARDWARE BUTTON (A · NEXT) */}
              <button
                type="button"
                aria-label={locale === 'vi' ? 'Nút Đỏ — Tiếp theo' : 'Red Button — Next'}
                className={`ah-hw-btn ah-hw-btn-red ${pressedBtn === 'red' ? 'is-pressed' : ''}`}
                onClick={() => navigateStep(1, 'red')}
                onPointerEnter={handleTipEnter('next')}
                onPointerMove={handleTipMove('next')}
                onPointerLeave={handleTipLeave}
              >
                {!hasInteracted && <span className="ah-red-beacon" aria-hidden="true" />}
                <img src={ABOUT_ASSET('btn-red.png')} alt="" draggable={false} />
              </button>

              {/* 5. TEAL HARDWARE BUTTON (B · BACK) */}
              <button
                type="button"
                aria-label={locale === 'vi' ? 'Nút Xanh — Quay lại' : 'Teal Button — Back'}
                className={`ah-hw-btn ah-hw-btn-teal ${pressedBtn === 'teal' ? 'is-pressed' : ''}`}
                onClick={() => navigateStep(-1, 'teal')}
                onPointerEnter={handleTipEnter('prev')}
                onPointerMove={handleTipMove('prev')}
                onPointerLeave={handleTipLeave}
              >
                <img src={ABOUT_ASSET('btn-teal.png')} alt="" draggable={false} />
              </button>

              {/* 6. D-PAD LEFT / RIGHT SHORTCUT ZONES */}
              <button
                type="button"
                aria-label={locale === 'vi' ? 'D-Pad Trái — Quay lại' : 'D-Pad Left — Back'}
                className="ah-dpad-zone ah-dpad-left"
                onClick={() => navigateStep(-1, 'teal')}
                onPointerEnter={handleTipEnter('prev')}
                onPointerMove={handleTipMove('prev')}
                onPointerLeave={handleTipLeave}
              />
              <button
                type="button"
                aria-label={locale === 'vi' ? 'D-Pad Phải — Tiếp theo' : 'D-Pad Right — Next'}
                className="ah-dpad-zone ah-dpad-right"
                onClick={() => navigateStep(1, 'red')}
                onPointerEnter={handleTipEnter('next')}
                onPointerMove={handleTipMove('next')}
                onPointerLeave={handleTipLeave}
              />
            </div>
          </div>
        </div>

        {/* ULTRA-MINIMAL COMIC SPEECH BUBBLE (Hidden on Chapter Title Cards) */}
        <section className="ah-bubble-slot" aria-live="polite" style={bubbleVars}>
          <div className="ah-bubble-anchor">
            <div
              ref={bubbleWrapRef}
              key={`bub-${bubbleEnterKey}`}
              className={`ah-bubble-wrap ${
                step.isTitleCard ? 'is-hidden-title' : 'is-entering'
              }`}
            >
              <div className="ah-tail-desktop" aria-hidden="true" />
              <div className="ah-bubble-face">
                <p className="ah-bubble-text">
                  {!step.isTitleCard &&
                    (isTyping ? (
                      <>
                        {fullPlainText.slice(0, typedLen)}
                        <span className="ah-typing-cursor" aria-hidden="true" />
                      </>
                    ) : (
                      renderRichSegments(resolveResponsiveText(step.text[locale], isDesktop))
                    ))}
                </p>
              </div>
              <div className="ah-tail-mobile" aria-hidden="true" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
