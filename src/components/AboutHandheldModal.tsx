import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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

type ResponsiveLineText = string | { desktop: string; mobile: string };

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
  text: Record<Locale, ResponsiveLineText>;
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
      bp: '18px 26px 38px',
      mbx: '-6px',
      mby: '-6px',
      mbw: '340px',
      mtail: '6px',
      mbp: '16px 20px 36px',
    },
    text: {
      vi: {
        desktop: 'Chào bạn, mình là Dom\n(tên thật là Phú Sỹ),\nnhưng cứ gọi mình là Dom nhé!',
        mobile: 'Chào bạn, mình là Dom\n(tên thật là Phú Sỹ),\nnhưng cứ gọi\nmình là Dom nhé!',
      },
      en: "Hi there, I'm Dom\n(real name Phú Sỹ),\nbut just call me Dom!",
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
      bp: '16px 24px 36px',
      mbx: '14px',
      mby: '6px',
      mbw: '232px',
      mtail: '-14px',
      mbp: '14px 18px 34px',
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
      bp: '16px 24px 36px',
      mbx: '-16px',
      mby: '-10px',
      mbw: '248px',
      mtail: '16px',
      mbp: '14px 18px 34px',
    },
    text: {
      vi: 'rất thích quan sát',
      en: {
        desktop: 'love observing tiny things,',
        mobile: 'love observing\ntiny things,',
      },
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
      bp: '18px 24px 36px',
      mbx: '10px',
      mby: '4px',
      mbw: '292px',
      mtail: '-10px',
      mbp: '15px 18px 34px',
    },
    text: {
      vi: 'và hay chìm đắm trong\nnhững tưởng tượng.',
      en: 'and love getting lost\nin imagination.',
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
      bp: '18px 26px 38px',
      mbx: '-4px',
      mby: '-8px',
      mbw: '348px',
      mtail: '4px',
      mbp: '16px 18px 36px',
    },
    text: {
      vi: {
        desktop: 'Mình dễ bị phân tâm\nbởi những chi tiết nhỏ nhất,\nnhững điều thường bị bỏ quên.',
        mobile: 'Mình dễ bị phân tâm bởi\nnhững chi tiết nhỏ nhất,\nnhững điều thường\nbị bỏ quên.',
      },
      en: {
        desktop: 'I get distracted by\nthe tiniest details,\nthe little things people\noften overlook.',
        mobile: 'I get distracted by\nthe tiniest details,\nthe little things\npeople often overlook.',
      },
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
      bp: '18px 26px 36px',
      mbx: '12px',
      mby: '8px',
      mbw: '272px',
      mtail: '-12px',
      mbp: '15px 20px 34px',
    },
    text: {
      vi: {
        desktop: 'Và mình **yêu** những điều đó!',
        mobile: 'Và mình **yêu**\nnhững điều đó!',
      },
      en: {
        desktop: 'And I **love** those little things!',
        mobile: 'And I **love**\nthose little things!',
      },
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
      bp: '18px 26px 38px',
      mbx: '-8px',
      mby: '-4px',
      mbw: '332px',
      mtail: '8px',
      mbp: '16px 20px 36px',
    },
    text: {
      vi: {
        desktop: 'Mình tin rằng...\nNhững điều **vĩ đại**...\nxuất phát từ những điểm nhỏ bé…',
        mobile: 'Mình tin rằng...\nNhững điều **vĩ đại**...\nxuất phát từ\nnhững điểm nhỏ bé…',
      },
      en: {
        desktop: 'I believe...\n**Great** things...\nalways start from tiny dots…',
        mobile: 'I believe...\n**Great** things...\nalways start from\ntiny dots…',
      },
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
      bp: '18px 26px 36px',
      mbx: '10px',
      mby: '-8px',
      mbw: '302px',
      mtail: '-10px',
      mbp: '15px 20px 34px',
    },
    text: {
      vi: 'Dom tìm thấy niềm vui\ntừ những thứ nhỏ bé ấy.',
      en: {
        desktop: 'I find genuine joy\nin those tiny little things.',
        mobile: 'I find genuine joy\nin those tiny\nlittle things.',
      },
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
      bp: '18px 26px 38px',
      mbx: '-6px',
      mby: '4px',
      mbw: '344px',
      mtail: '6px',
      mbp: '16px 18px 36px',
    },
    text: {
      vi: {
        desktop: 'Chúng lấp lánh mang trong mình\nbao lớp câu chuyện thú vị\nchờ ta khám phá.',
        mobile: 'Chúng lấp lánh\nmang trong mình bao lớp\ncâu chuyện thú vị\nchờ ta khám phá.',
      },
      en: {
        desktop: 'They shimmer with hidden layers\nof stories waiting to be discovered.',
        mobile: 'They shimmer with\nhidden layers of stories\nwaiting to be discovered.',
      },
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
      bp: '18px 26px 38px',
      mbx: '8px',
      mby: '-10px',
      mbw: '326px',
      mtail: '-8px',
      mbp: '16px 18px 36px',
    },
    text: {
      vi: {
        desktop: 'Như cậu bé chìm đắm trong dungeon\nvà vô tình tìm được lối đi bí mật.',
        mobile: 'Như cậu bé chìm đắm\ntrong dungeon\nvà vô tình tìm được\nlối đi bí mật.',
      },
      en: {
        desktop: 'Like a kid lost in a dungeon\nstumbling upon a secret passage.',
        mobile: 'Like a kid lost\nin a dungeon\nstumbling upon\na secret passage.',
      },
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
      bw: '420px',
      bp: '18px 26px 38px',
      mbx: '-4px',
      mby: '2px',
      mbw: '340px',
      mtail: '4px',
      mbp: '16px 18px 36px',
    },
    text: {
      vi: {
        desktop: 'Hay những lần lắng nghe\ncâu chuyện từ một NPC vô danh\nnhưng đầy cảm xúc.',
        mobile: 'Hay những lần lắng nghe\ncâu chuyện từ một NPC\nvô danh nhưng đầy cảm xúc.',
      },
      en: {
        desktop: 'Or listening to a heartfelt story\nfrom a nameless NPC.',
        mobile: 'Or listening to\na heartfelt story\nfrom a nameless NPC.',
      },
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('moment-game.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#8C3B16',
    bubble: {
      bx: '14px',
      by: '-28px',
      bw: '395px',
      bp: '18px 26px 36px',
      mbx: '8px',
      mby: '-6px',
      mbw: '322px',
      mtail: '-8px',
      mbp: '15px 18px 34px',
    },
    text: {
      vi: 'Có khi chỉ là những bất ngờ\nbên trong hòm kho báu.',
      en: {
        desktop: 'Sometimes it is just a little surprise\ninside a treasure chest.',
        mobile: 'Sometimes it is just\na little surprise\ninside a treasure chest.',
      },
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('art-05.webp'),
    lcdBg: '#235359',
    ditherColor: '#163539',
    bubble: {
      bx: '6px',
      by: '-40px',
      bw: '405px',
      bp: '18px 26px 36px',
      mbx: '-6px',
      mby: '-8px',
      mbw: '328px',
      mtail: '6px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: {
        desktop: 'Thời điểm này,\npixel art đang là niềm đam mê\nlớn của Dom.',
        mobile: 'Thời điểm này,\npixel art đang là\nniềm đam mê lớn của Dom.',
      },
      en: 'Right now, pixel art\nis my biggest passion.',
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('art-05.webp'),
    lcdBg: '#235359',
    ditherColor: '#163539',
    bubble: {
      bx: '16px',
      by: '18px',
      bw: '420px',
      bp: '18px 26px 36px',
      mbx: '8px',
      mby: '4px',
      mbw: '326px',
      mtail: '-8px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: {
        desktop: 'Pixel art cho mình\nnhiều không gian để tưởng tượng,',
        mobile: 'Pixel art cho mình\nnhiều không gian\nđể tưởng tượng,',
      },
      en: {
        desktop: 'Pixel art gives me\nendless space to imagine,',
        mobile: 'Pixel art gives me\nendless space\nto imagine,',
      },
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('panic.png'),
    lcdBg: '#FFF3DC',
    ditherColor: '#A24016',
    bubble: {
      bx: '4px',
      by: '-26px',
      bw: '405px',
      bp: '18px 26px 38px',
      mbx: '-6px',
      mby: '-6px',
      mbw: '332px',
      mtail: '6px',
      mbp: '16px 18px 36px',
    },
    text: {
      vi: {
        desktop: 'là một thử thách thú vị\ntrong hành trình sắp xếp lại\nnhững bề bộn',
        mobile: 'là một thử thách thú vị\ntrong hành trình\nsắp xếp lại những bề bộn',
      },
      en: {
        desktop: 'a fun challenge along\nthe journey of tidying up\nall the clutter',
        mobile: 'a fun challenge along\nthe journey of tidying\nup all the clutter',
      },
    },
  },
  {
    chapter: 2,
    art: ABOUT_ASSET('panic.png'),
    lcdBg: '#FFF3DC',
    ditherColor: '#A24016',
    bubble: {
      bx: '14px',
      by: '26px',
      bw: '410px',
      bp: '18px 26px 36px',
      mbx: '8px',
      mby: '6px',
      mbw: '338px',
      mtail: '-8px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: 'và học cách **"đơn giản hóa"**\nnhững điều mình muốn nói.',
      en: 'and learning to **"simplify"**\nwhat I want to say.',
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
  // ==================== CHAPTER 3: TOUCH THE STORY (13 crisp beats) ====================
  {
    chapter: 3,
    art: ABOUT_ASSET('dom-like.png'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '14px',
      by: '-36px',
      bw: '355px',
      bp: '18px 26px 38px',
      mbx: '12px',
      mby: '-8px',
      mbw: '296px',
      mtail: '-12px',
      mbp: '16px 20px 36px',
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
      bw: '410px',
      bp: '18px 26px 36px',
      mbx: '-6px',
      mby: '2px',
      mbw: '320px',
      mtail: '6px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: {
        desktop: 'Với Dom đây là một quá trình\nquan sát tìm hiểu',
        mobile: 'Với Dom đây là\nmột quá trình\nquan sát tìm hiểu',
      },
      en: 'To Dom, this is a journey\nof quiet observation',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-snack.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#8C3B16',
    bubble: {
      bx: '14px',
      by: '-30px',
      bw: '415px',
      bp: '18px 26px 38px',
      mbx: '6px',
      mby: '-6px',
      mbw: '340px',
      mtail: '-6px',
      mbp: '16px 18px 36px',
    },
    text: {
      vi: 'và là tình cảm đặc biệt\ncho những mảnh ghép nhỏ bé\nmà chúng ta đã luôn bỏ lỡ.',
      en: 'and a special fondness\nfor the tiny pieces\nwe have always overlooked.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-cookie.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#472415',
    bubble: {
      bx: '4px',
      by: '22px',
      bw: '355px',
      bp: '18px 26px 36px',
      mbx: '-8px',
      mby: '4px',
      mbw: '295px',
      mtail: '8px',
      mbp: '15px 18px 34px',
    },
    text: {
      vi: 'Đó có thể là\nmột ký ức tuổi thơ,',
      en: 'It could be\na childhood memory,',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-cookie.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#472415',
    bubble: {
      bx: '16px',
      by: '-36px',
      bw: '390px',
      bp: '18px 26px 36px',
      mbx: '8px',
      mby: '-8px',
      mbw: '326px',
      mtail: '-8px',
      mbp: '15px 18px 34px',
    },
    text: {
      vi: 'một khoảnh khắc bình yên\ncủa cuộc sống hiện đại,',
      en: 'a quiet moment\nin modern life,',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-cookie.webp'),
    lcdBg: '#FFF3DC',
    ditherColor: '#472415',
    bubble: {
      bx: '2px',
      by: '14px',
      bw: '365px',
      bp: '18px 26px 36px',
      mbx: '-6px',
      mby: '2px',
      mbw: '305px',
      mtail: '6px',
      mbp: '15px 18px 34px',
    },
    text: {
      vi: 'hay một ước mơ nhỏ bé\nđược giấu kín.',
      en: 'or a tiny dream\nkept safely hidden.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('chung-cu.webp'),
    fullBleed: true,
    lcdBg: '#3A1B0E',
    ditherColor: '#5C240C',
    bubble: {
      bx: '12px',
      by: '-26px',
      bw: '410px',
      bp: '18px 26px 38px',
      mbx: '4px',
      mby: '-6px',
      mbw: '328px',
      mtail: '-4px',
      mbp: '16px 18px 36px',
    },
    text: {
      vi: '**Mình tìm kiếm sự đồng cảm**,\ncảm giác vỡ oà,\nthân thuộc mà mới lạ.',
      en: '**I look for quiet empathy**,\nthat warm spark,\nfamiliar yet brand new.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-migoi.webp'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '2px',
      by: '24px',
      bw: '365px',
      bp: '18px 26px 36px',
      mbx: '-8px',
      mby: '4px',
      mbw: '308px',
      mtail: '8px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: '**Mình mong rằng**,\nnhững điều đó cho dù\nnhỏ bé tới đâu',
      en: '**I hope** that\nno matter how small\nthese moments are,',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('moment-migoi.webp'),
    lcdBg: '#D6EAE2',
    ditherColor: '#235359',
    bubble: {
      bx: '16px',
      by: '-30px',
      bw: '395px',
      bp: '18px 26px 36px',
      mbx: '8px',
      mby: '-8px',
      mbw: '332px',
      mtail: '-8px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: 'cũng cần được\n**trân trọng và lắng nghe**.',
      en: 'they are always\n**cherished and heard**.',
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
      bp: '18px 26px 36px',
      mbx: '-14px',
      mby: '6px',
      mbw: '276px',
      mtail: '14px',
      mbp: '15px 18px 34px',
    },
    text: {
      vi: 'Vì nó là một phần\ntạo nên con người chúng ta.',
      en: 'Because they are a part\nof who we truly are.',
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
      bw: '360px',
      bp: '18px 26px 36px',
      mbx: '6px',
      mby: '-6px',
      mbw: '290px',
      mtail: '-6px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: 'Hy vọng qua\nnhững mẩu chuyện đó',
      en: 'I hope through\nthese little stories',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('dom-eat.png'),
    lcdBg: '#235359',
    ditherColor: '#163539',
    bubble: {
      bx: '2px',
      by: '22px',
      bw: '390px',
      bp: '18px 26px 36px',
      mbx: '-6px',
      mby: '4px',
      mbw: '320px',
      mtail: '6px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: 'có thể giúp bạn tìm thấy\nmột mảnh mà mình bỏ lỡ.',
      en: 'you can find a piece\nyou almost missed.',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('cat-closeup.webp'),
    fullBleed: true,
    lcdBg: '#2B1309',
    ditherColor: '#5C240C',
    bubble: {
      bx: '2px',
      by: '18px',
      bw: '360px',
      bp: '18px 26px 36px',
      mbx: '-6px',
      mby: '2px',
      mbw: '305px',
      mtail: '6px',
      mbp: '16px 18px 34px',
    },
    text: {
      vi: 'Kể mình nghe\ncâu chuyện của bạn nhé!',
      en: 'Tell me your story\nsometime!',
    },
  },
  {
    chapter: 3,
    art: ABOUT_ASSET('cat-closeup.webp'),
    fullBleed: true,
    lcdBg: '#2B1309',
    ditherColor: '#5C240C',
    bubble: {
      bx: '10px',
      by: '-18px',
      bw: '430px',
      bp: '20px 26px 38px',
      mbx: '0px',
      mby: '-4px',
      mbw: '348px',
      mtail: '0px',
      mbp: '16px 18px 36px',
    },
    text: {
      vi: 'Chúc bạn ngày bình yên\nvà nhiều niềm vui.\n**Tiny dot... touch the story**',
      en: 'Wishing you a peaceful,\njoyful day.\n**Tiny dot... touch the story**',
    },
  },
];

const CHAPTER_START_IDX: Record<1 | 2 | 3, number> = {
  1: Math.max(0, STORY_STEPS.findIndex((s) => s.chapter === 1 && s.isTitleCard)),
  2: Math.max(0, STORY_STEPS.findIndex((s) => s.chapter === 2 && s.isTitleCard)),
  3: Math.max(0, STORY_STEPS.findIndex((s) => s.chapter === 3 && s.isTitleCard)),
};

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

interface RichToken {
  text: string;
  bold: boolean;
}

function resolveResponsiveText(raw: ResponsiveLineText, isDesktop: boolean): string {
  return typeof raw === 'string' ? raw : isDesktop ? raw.desktop : raw.mobile;
}

function parseRichTokens(text: string): RichToken[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('**') && part.endsWith('**')
        ? { text: part.slice(2, -2), bold: true }
        : { text: part, bold: false }
    );
}

function renderTypedRichTokens(tokens: ReadonlyArray<RichToken>, limit: number): React.ReactNode[] {
  let remaining = limit;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < tokens.length && remaining > 0; i++) {
    const tok = tokens[i];
    const slice = tok.text.slice(0, remaining);
    remaining -= slice.length;
    out.push(tok.bold ? <strong key={i}>{slice}</strong> : <span key={i}>{slice}</span>);
  }
  return out;
}

interface SmearParticle {
  start: number;
  duration: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface PixelPuff {
  start: number;
  duration: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

const BACK_STICKERS = [
  ABOUT_ASSET('back-sticker-1.png'),
  ABOUT_ASSET('back-sticker-2.png'),
  ABOUT_ASSET('back-sticker-3.png'),
  ABOUT_ASSET('back-sticker-4.png'),
  ABOUT_ASSET('back-sticker-5.png'),
  ABOUT_ASSET('back-sticker-6.png'),
] as const;

function pickNextBackSticker(prev: number): number {
  if (BACK_STICKERS.length <= 1) return 0;
  let next = prev;
  while (next === prev) {
    next = Math.floor(Math.random() * BACK_STICKERS.length);
  }
  return next;
}

type ConsoleMotionState = 'opening' | 'flip-side' | 'flip-center' | 'idle';

export function AboutHandheldModal({
  locale,
  onClose,
}: {
  locale: Locale;
  onClose: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [typedLen, setTypedLen] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const rumbleElRef = useRef<HTMLDivElement | null>(null);
  const [pressedBtn, setPressedBtn] = useState<'red' | 'teal' | null>(null);
  const [bubbleEnterKey, setBubbleEnterKey] = useState(0);
  const [cameFromTitle, setCameFromTitle] = useState(false);
  const [consoleMotion, setConsoleMotion] = useState<ConsoleMotionState>('opening');
  const [backStickerIdx, setBackStickerIdx] = useState(() =>
    Math.floor(Math.random() * BACK_STICKERS.length)
  );
  const [lcdPoweringOn, setLcdPoweringOn] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isHoldingBack, setIsHoldingBack] = useState(false);
  const [cursorTip, setCursorTip] = useState<{
    visible: boolean;
    kind: 'next' | 'prev' | 'flip';
    x: number;
    y: number;
  }>({ visible: false, kind: 'next', x: -999, y: -999 });

  const consoleOuterRef = useRef<HTMLDivElement | null>(null);
  const consoleTiltRef = useRef<HTMLDivElement | null>(null);
  const lcdViewportRef = useRef<HTMLDivElement | null>(null);
  const lcdDitherRef = useRef<HTMLCanvasElement | null>(null);
  const foilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const smearCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubbleFrameRef = useRef<HTMLDivElement | null>(null);
  const bubbleWrapRef = useRef<HTMLDivElement | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sfxEnabledRef = useRef(sfxEnabled);
  sfxEnabledRef.current = sfxEnabled;
  const isClosingRef = useRef(false);

  const ditherRafRef = useRef<number | null>(null);
  const smearListRef = useRef<SmearParticle[]>([]);
  const puffListRef = useRef<PixelPuff[]>([]);
  const smearRafRef = useRef<number | null>(null);
  const foilTriggerGlintRef = useRef<() => void>(() => {});
  const typingTimerRef = useRef<number | null>(null);
  const motionTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const step = STORY_STEPS[stepIdx];
  const resolvedRichText = useMemo(
    () => (step.isTitleCard ? '' : resolveResponsiveText(step.text[locale], isDesktop)),
    [step, locale, isDesktop]
  );
  const richTokens = useMemo(() => parseRichTokens(resolvedRichText), [resolvedRichText]);
  const fullPlainText = useMemo(() => resolvedRichText.replace(/\*\*/g, ''), [resolvedRichText]);

  // Track viewport breakpoint for balanced desktop vs mobile text wrapping
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Preload back shell + all 6 die-cut back stickers once so every 360° flip is instant
  useEffect(() => {
    const urls = [ABOUT_ASSET('back-shell.png'), ...BACK_STICKERS];
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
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

  const playBootChime = useCallback(() => {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    // Iconic cozy handheld 2-note power-on ping (C6 -> C7)
    [
      { freq: 1046.5, delay: 0, dur: 0.08, gain: 0.065 },
      { freq: 2093.0, delay: 0.065, dur: 0.26, gain: 0.07 },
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
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + n.dur + 0.01);
    });
  }, [ensureAudio]);

  const playCloseBlip = useCallback(() => {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.14);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }, [ensureAudio]);

  // Close Web Audio context and timers on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) window.clearTimeout(typingTimerRef.current);
      if (motionTimerRef.current !== null) window.clearTimeout(motionTimerRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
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

  // Unified fullscreen pixel VFX canvas loop (Smear Ribbons + Crisp Square Dash/Land Puffs)
  const ensureFxLoop = useCallback(() => {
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

      // 1. Speech bubble Pixel Smear Ribbons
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
          ctx.fillStyle =
            i % 3 === 0 ? `rgba(251, 184, 113, ${alpha})` : `rgba(255, 253, 248, ${alpha})`;
          ctx.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
        }
      }

      // 2. Crisp Pixel Dash Dust & Pocket-Toss Landing Sparkle Puffs (shrink by pixel steps)
      puffListRef.current = puffListRef.current.filter((pf) => now - pf.start < pf.duration);
      for (const pf of puffListRef.current) {
        const p = Math.min(1, (now - pf.start) / pf.duration);
        const ease = 1 - Math.pow(1 - p, 2.4);
        const x = pf.x + pf.vx * ease;
        const y = pf.y + pf.vy * ease + 14 * p * p;
        // Hybrid pixel dissolve: snap size down in crisp 2px steps
        const sz = Math.max(2, Math.round((pf.size * (1 - p * 0.78)) / 2) * 2);
        const alpha = p < 0.75 ? 0.94 : Math.max(0, (1 - p) * 3.8);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pf.color;
        ctx.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
      }
      ctx.globalAlpha = 1;

      if (smearListRef.current.length > 0 || puffListRef.current.length > 0) {
        smearRafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        smearRafRef.current = null;
      }
    };
    smearRafRef.current = requestAnimationFrame(tick);
  }, []);

  const emitPixelPuffs = useCallback(
    (mode: 'land' | 'dash-side' | 'dash-center') => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const outer = consoleOuterRef.current;
      if (!outer) return;
      const r = outer.getBoundingClientRect();
      if (r.width === 0) return;

      const now = performance.now();
      const desktopNow = window.innerWidth >= 768;
      const palette = ['#FFFDF8', '#FFE09E', '#FBB871', '#FFD2A0'];

      if (mode === 'land') {
        // 8 crisp pixel sparkles popping gently around lower corners as console lands
        const anchors = [
          { x: r.left + 12, y: r.bottom - 14, dx: -1, dy: -0.6 },
          { x: r.left + 26, y: r.bottom - 4, dx: -0.8, dy: 0.4 },
          { x: r.left + 8, y: r.bottom - 38, dx: -1.1, dy: -0.9 },
          { x: r.right - 12, y: r.bottom - 14, dx: 1, dy: -0.6 },
          { x: r.right - 26, y: r.bottom - 4, dx: 0.8, dy: 0.4 },
          { x: r.right - 8, y: r.bottom - 38, dx: 1.1, dy: -0.9 },
          { x: r.left + r.width * 0.25, y: r.top + 8, dx: -0.5, dy: -1.1 },
          { x: r.right - r.width * 0.25, y: r.top + 8, dx: 0.5, dy: -1.1 },
        ];
        anchors.forEach((a, idx) => {
          puffListRef.current.push({
            start: now + (idx % 3) * 18,
            duration: 340 + (idx % 3) * 45,
            x: a.x,
            y: a.y,
            vx: a.dx * (26 + (idx % 3) * 10),
            vy: a.dy * (24 + (idx % 2) * 12),
            size: idx % 2 === 0 ? 10 : 8,
            color: palette[idx % palette.length],
          });
        });
      } else {
        // 7 crisp pixel dash dust puffs kicking off the trailing edge of the hop
        const goingSide = mode === 'dash-side';
        for (let i = 0; i < 7; i++) {
          const t = (i + 0.5) / 7;
          const x = desktopNow
            ? goingSide
              ? r.right - 6
              : r.left + 6
            : r.left + r.width * (0.18 + t * 0.64);
          const y = desktopNow
            ? r.top + r.height * (0.2 + t * 0.62)
            : goingSide
              ? r.top + 10
              : r.bottom - 10;
          const vx = desktopNow
            ? (goingSide ? 1 : -1) * (34 + (i % 3) * 16)
            : (t - 0.5) * 58;
          const vy = desktopNow
            ? (t - 0.5) * 44 - 10
            : (goingSide ? -1 : 1) * (30 + (i % 3) * 14);
          puffListRef.current.push({
            start: now + i * 16,
            duration: 310 + (i % 3) * 45,
            x,
            y,
            vx,
            vy,
            size: i % 2 === 0 ? 10 : 8,
            color: palette[i % palette.length],
          });
        }
      }
      ensureFxLoop();
    },
    [ensureFxLoop]
  );

  // Pixel Smear Ribbon synchronized to the newly committed speech bubble position
  const firePixelSmear = useCallback(() => {
    const canvas = smearCanvasRef.current;
    const lcd = lcdViewportRef.current;
    const frame = bubbleFrameRef.current;
    if (!canvas || !lcd || !frame) return;

    const lr = lcd.getBoundingClientRect();
    const fr = frame.getBoundingClientRect();
    if (fr.width === 0 || lr.width === 0) return;

    const desktopNow = window.innerWidth >= 768;
    const x0 = desktopNow ? lr.left + lr.width * 0.65 : lr.left + lr.width * 0.5;
    const y0 = desktopNow ? lr.top + lr.height * 0.46 : lr.top + lr.height * 0.3;
    // Target the exact initial spawn zone of the newly committed bubble
    const x1 = desktopNow
      ? fr.left + Math.min(54, fr.width * 0.35)
      : fr.left + Math.min(64, fr.width * 0.45);
    const y1 = fr.top + Math.min(44, fr.height * 0.5);

    smearListRef.current = [
      {
        start: performance.now(),
        duration: 340,
        x0,
        y0,
        x1,
        y1,
      },
    ];

    ensureFxLoop();
  }, [ensureFxLoop]);

  // Option A Open Sequence: Pocket Toss lands -> LCD power-on flash + Foil sweep + Boot chime + Idle Float
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setConsoleMotion('idle');
      return;
    }

    const landTimer = window.setTimeout(() => {
      setLcdPoweringOn(true);
      foilTriggerGlintRef.current();
      emitPixelPuffs('land');
      playBootChime();
    }, 370);

    const flashOffTimer = window.setTimeout(() => {
      setLcdPoweringOn(false);
    }, 670);

    const settleTimer = window.setTimeout(() => {
      setConsoleMotion((cur) => (cur === 'opening' ? 'idle' : cur));
    }, 600);

    return () => {
      window.clearTimeout(landTimer);
      window.clearTimeout(flashOffTimer);
      window.clearTimeout(settleTimer);
    };
  }, [emitPixelPuffs, playBootChime]);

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

    const initialDelay = cameFromTitle ? 580 : 80;
    typingTimerRef.current = window.setTimeout(tick, initialDelay);

    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    };
  }, [stepIdx, locale, isDesktop, step, cameFromTitle, playTypeBlip]);

  // Directional Recoil on button press WITHOUT remounting console (preserves Pixel Foil & 3D tilt)
  const triggerRumble = useCallback((btn: 'red' | 'teal' | null) => {
    const shakeEl = rumbleElRef.current;
    if (shakeEl) {
      shakeEl.classList.remove('is-rumbling', 'is-recoil-next', 'is-recoil-prev');
      void shakeEl.offsetWidth;
      shakeEl.classList.add(
        btn === 'red' ? 'is-recoil-next' : btn === 'teal' ? 'is-recoil-prev' : 'is-rumbling'
      );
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

  // 360° 3D Flip position transition (Front -> Back with random sticker -> Front, continuous smooth spin)
  const triggerFlipMotion = useCallback(
    (dir: 'flip-side' | 'flip-center') => {
      if (motionTimerRef.current !== null) {
        window.clearTimeout(motionTimerRef.current);
        motionTimerRef.current = null;
      }
      // Clear hover tooltip since the console is spinning away from the cursor
      setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      // Pick a guaranteed-fresh random sticker on the back for EVERY flip
      setBackStickerIdx((prev) => pickNextBackSticker(prev));
      setConsoleMotion(dir);

      // Subtle golden sparkle burst right around the 180° back-sticker pass
      window.setTimeout(() => {
        emitPixelPuffs('land');
      }, 260);

      // Sweep Pixel Foil glint right as the front face rotates back into view
      window.setTimeout(() => {
        foilTriggerGlintRef.current();
      }, 590);

      motionTimerRef.current = window.setTimeout(() => {
        setConsoleMotion('idle');
        motionTimerRef.current = null;
      }, 740);
    },
    [emitPixelPuffs]
  );

  // Snappy Exit close sequence (Option A)
  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onClose();
      return;
    }
    playCloseBlip();
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 235);
  }, [onClose, playCloseBlip]);

  // Fire Pixel Smear synchronized to the new bubble (wait 530ms while 360° flip lands on front)
  useLayoutEffect(() => {
    if (bubbleEnterKey === 0 || step.isTitleCard) return;
    if (cameFromTitle) {
      const id = window.setTimeout(() => firePixelSmear(), 530);
      return () => window.clearTimeout(id);
    }
    firePixelSmear();
  }, [bubbleEnterKey, step.isTitleCard, cameFromTitle, firePixelSmear]);

  const navigateStep = useCallback(
    (delta: 1 | -1, btn: 'red' | 'teal') => {
      if (isClosingRef.current) return;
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
      if (Boolean(step.isTitleCard) === Boolean(nextStep.isTitleCard)) {
        triggerRumble(btn);
      } else {
        setPressedBtn(btn);
        window.setTimeout(() => setPressedBtn((cur) => (cur === btn ? null : cur)), 135);
        triggerFlipMotion(nextStep.isTitleCard ? 'flip-center' : 'flip-side');
      }

      const lcdChanged =
        Boolean(step.isTitleCard) !== Boolean(nextStep.isTitleCard) ||
        Boolean(step.isTitleCard) ||
        Boolean(nextStep.isTitleCard) ||
        (!step.isTitleCard && !nextStep.isTitleCard && step.art !== nextStep.art);

      setCameFromTitle(Boolean(step.isTitleCard));
      setStepIdx(nextIdx);
      if (lcdChanged) {
        playLcdDither(nextStep.ditherColor);
      }

      if (!nextStep.isTitleCard) {
        setBubbleEnterKey((k) => k + 1);
      }
    },
    [
      isTyping,
      step,
      fullPlainText.length,
      stepIdx,
      playButtonSfx,
      triggerRumble,
      triggerFlipMotion,
      playLcdDither,
    ]
  );

  const jumpToChapter = useCallback(
    (ch: 1 | 2 | 3) => {
      if (isClosingRef.current) return;
      const targetIdx = CHAPTER_START_IDX[ch];
      const targetStep = STORY_STEPS[targetIdx];
      playButtonSfx(true, true);
      if (!step.isTitleCard) {
        triggerFlipMotion('flip-center');
      } else {
        triggerRumble(null);
      }
      setCameFromTitle(false);
      setStepIdx(targetIdx);
      playLcdDither(targetStep.ditherColor);
    },
    [step.isTitleCard, playButtonSfx, triggerFlipMotion, triggerRumble, playLcdDither]
  );

  // Press-and-hold back peek handlers (with global release safety net)
  const startHoldBack = useCallback(() => {
    if (isClosingRef.current) return;
    if (motionTimerRef.current !== null) {
      window.clearTimeout(motionTimerRef.current);
      motionTimerRef.current = null;
    }
    setConsoleMotion('idle');
    setCursorTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    setIsHoldingBack(true);
    playButtonSfx(true, false);
  }, [playButtonSfx]);

  const endHoldBack = useCallback(() => {
    setIsHoldingBack((prev) => {
      if (prev) {
        foilTriggerGlintRef.current();
      }
      return false;
    });
  }, []);

  useEffect(() => {
    if (!isHoldingBack) return;
    const release = () => endHoldBack();
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('blur', release);
    };
  }, [isHoldingBack, endHoldBack]);

  // Keyboard navigation + Escape close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        requestClose();
      } else if (e.code === 'ArrowRight' || e.code === 'Space' || e.code === 'Enter') {
        // Don't hijack Space/Enter when focused on the hold-to-flip button itself
        if (
          (e.code === 'Space' || e.code === 'Enter') &&
          (e.target as HTMLElement | null)?.classList?.contains('ah-flip-hold-btn')
        ) {
          return;
        }
        e.preventDefault();
        navigateStep(1, 'red');
      } else if (e.code === 'ArrowLeft' || e.code === 'Backspace') {
        e.preventDefault();
        navigateStep(-1, 'teal');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose, navigateStep]);

  const handleTipEnter = (kind: 'next' | 'prev' | 'flip') => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    setCursorTip({
      visible: true,
      kind,
      x: Math.min(window.innerWidth - 150, e.clientX + 14),
      y: Math.max(12, e.clientY - 34),
    });
  };

  const handleTipMove = (kind: 'next' | 'prev' | 'flip') => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    setCursorTip((prev) =>
      prev.visible && prev.kind === kind
        ? {
            ...prev,
            x: Math.min(window.innerWidth - 150, e.clientX + 14),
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
      className={`ah-backdrop ${isClosing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'vi' ? 'Về Dom — Máy chơi game tương tác' : 'About Dom — Interactive Handheld'}
      onClick={requestClose}
    >
      {/* Pixel Smear Ribbon & Dash Puff Canvas */}
      <canvas ref={smearCanvasRef} className="ah-smear-canvas" aria-hidden="true" />

      {/* Cursor-Following Button Tooltip (Desktop mouse hover) */}
      <div
        className={`ah-cursor-tip ${cursorTip.visible ? 'is-visible' : ''}`}
        style={{ transform: `translate3d(${cursorTip.x}px, ${cursorTip.y}px, 0)` }}
        aria-hidden="true"
      >
        <span
          className="ah-cursor-tip-face"
          style={{
            backgroundColor:
              cursorTip.kind === 'next'
                ? '#BF5C30'
                : cursorTip.kind === 'prev'
                  ? '#1E6B73'
                  : '#5C240C',
          }}
        >
          {cursorTip.kind === 'next'
            ? locale === 'vi'
              ? 'Tiếp ▶'
              : 'Next ▶'
            : cursorTip.kind === 'prev'
              ? locale === 'vi'
                ? '◀ Quay lại'
                : '◀ Back'
              : locale === 'vi'
                ? 'Giữ xem mặt sau'
                : 'Hold to flip'}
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
          onClick={requestClose}
        >
          <span className="ah-px-btn-face ah-px-btn-terra">
            <X className="h-4 w-4" strokeWidth={3} />
          </span>
        </button>
      </div>

      {/* Main Stage (click stopped so backdrop click closes modal cleanly) */}
      <div
        className={`ah-stage ${step.isTitleCard ? 'is-title-stage' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* GAME DOM HANDHELD CONSOLE */}
        <div
          ref={consoleOuterRef}
          className={`ah-console-outer ${
            consoleMotion === 'opening'
              ? 'is-opening'
              : consoleMotion === 'flip-side'
                ? 'is-flip-side'
                : consoleMotion === 'flip-center'
                  ? 'is-flip-center'
                  : ''
          }`}
        >
          <div
            className={`ah-console-motion ${
              isClosing
                ? 'is-closing'
                : consoleMotion === 'idle' && !isHoldingBack
                  ? 'is-idle-float'
                  : ''
            }`}
          >
            <div ref={rumbleElRef} className="ah-console-shake">
              <div ref={consoleTiltRef} className="ah-console-tilt">
                <div
                  className={`ah-console-flipper ${
                    consoleMotion === 'flip-side'
                      ? 'is-spin-side'
                      : consoleMotion === 'flip-center'
                        ? 'is-spin-center'
                        : ''
                  }`}
                >
                  <div className={`ah-console-peek ${isHoldingBack ? 'is-holding-back' : ''}`}>
                    {/* ================= FRONT FACE ================= */}
                    <div className="ah-face-front">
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
                            key={`art-${step.art}`}
                            src={step.art}
                            alt="Dom Pixel Story"
                            draggable={false}
                            className={`ah-lcd-art ${
                              step.fullBleed ? 'ah-lcd-art-bleed' : 'ah-lcd-art-contain'
                            }`}
                          />
                        )}

                        {/* Retro Game Boy Power-On Scanline Flash when Pocket Toss lands */}
                        {lcdPoweringOn && <div className="ah-lcd-poweron" aria-hidden="true" />}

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

                      {/* 4. RED HARDWARE BUTTON (A · NEXT — Continuously blinking invite) */}
                      <button
                        type="button"
                        aria-label={locale === 'vi' ? 'Nút Đỏ — Tiếp theo' : 'Red Button — Next'}
                        className={`ah-hw-btn ah-hw-btn-red ${
                          pressedBtn === 'red' ? 'is-pressed' : 'is-blinking'
                        }`}
                        onClick={() => navigateStep(1, 'red')}
                        onPointerEnter={handleTipEnter('next')}
                        onPointerMove={handleTipMove('next')}
                        onPointerLeave={handleTipLeave}
                      >
                        <span className="ah-red-sparkles" aria-hidden="true">
                          <svg
                            width="9"
                            height="9"
                            viewBox="0 0 3 3"
                            shapeRendering="crispEdges"
                            className="ah-red-spark ah-red-spark-1"
                          >
                            <rect x="1" y="0" width="1" height="3" fill="#FFF8E2" />
                            <rect x="0" y="1" width="3" height="1" fill="#FFF8E2" />
                          </svg>
                          <svg
                            width="6"
                            height="6"
                            viewBox="0 0 2 2"
                            shapeRendering="crispEdges"
                            className="ah-red-spark ah-red-spark-2"
                          >
                            <rect x="0" y="0" width="2" height="2" fill="#FFE099" />
                          </svg>
                          <svg
                            width="9"
                            height="9"
                            viewBox="0 0 3 3"
                            shapeRendering="crispEdges"
                            className="ah-red-spark ah-red-spark-3"
                          >
                            <rect x="1" y="0" width="1" height="3" fill="#FBB871" />
                            <rect x="0" y="1" width="3" height="1" fill="#FBB871" />
                          </svg>
                        </span>
                        <img src={ABOUT_ASSET('btn-red.png')} alt="" draggable={false} />
                      </button>

                      {/* 5. TEAL HARDWARE BUTTON (B · BACK) */}
                      <button
                        type="button"
                        aria-label={locale === 'vi' ? 'Nút Xanh — Quay lại' : 'Teal Button — Back'}
                        className={`ah-hw-btn ah-hw-btn-teal ${
                          pressedBtn === 'teal' ? 'is-pressed' : ''
                        }`}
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

                    {/* ================= BACK FACE (Randomized Die-Cut Sticker) ================= */}
                    <div className="ah-face-back" aria-hidden="true">
                      <img
                        src={ABOUT_ASSET('back-shell.png')}
                        alt=""
                        className="ah-back-img"
                        draggable={false}
                      />
                      <img
                        src={BACK_STICKERS[backStickerIdx]}
                        alt=""
                        className="ah-back-sticker"
                        data-sticker-idx={backStickerIdx}
                        draggable={false}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Press-and-Hold Flip Arrow directly beneath the handheld */}
          <button
            type="button"
            aria-label={
              locale === 'vi'
                ? 'Giữ để lật xem mặt sau máy game'
                : 'Press and hold to view the back of the console'
            }
            aria-pressed={isHoldingBack}
            className={`ah-flip-hold-btn ${isHoldingBack ? 'is-holding' : ''}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore synthetic pointer events without active pointerId
              }
              startHoldBack();
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              endHoldBack();
            }}
            onPointerCancel={() => endHoldBack()}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
                e.preventDefault();
                e.stopPropagation();
                startHoldBack();
              }
            }}
            onKeyUp={(e) => {
              if (e.code === 'Space' || e.code === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                endHoldBack();
              }
            }}
            onPointerEnter={handleTipEnter('flip')}
            onPointerMove={handleTipMove('flip')}
            onPointerLeave={handleTipLeave}
          >
            <svg
              width="22"
              height="18"
              viewBox="0 0 11 9"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              {/* Crisp 11x9 minimal pixel open circular return/flip arrow */}
              <rect x="4" y="0" width="4" height="1" fill="currentColor" />
              <rect x="3" y="1" width="1" height="1" fill="currentColor" />
              <rect x="8" y="1" width="1" height="1" fill="currentColor" />
              <rect x="2" y="2" width="1" height="2" fill="currentColor" />
              <rect x="9" y="2" width="1" height="1" fill="currentColor" />
              <rect x="10" y="3" width="1" height="3" fill="currentColor" />
              <rect x="0" y="4" width="5" height="1" fill="currentColor" />
              <rect x="1" y="5" width="3" height="1" fill="currentColor" />
              <rect x="2" y="6" width="1" height="1" fill="currentColor" />
              <rect x="9" y="6" width="1" height="1" fill="currentColor" />
              <rect x="8" y="7" width="1" height="1" fill="currentColor" />
              <rect x="4" y="8" width="4" height="1" fill="currentColor" />
            </svg>
          </button>
        </div>

        {/* ULTRA-MINIMAL COMIC SPEECH BUBBLE (Hidden on Chapter Title Cards) */}
        <section className="ah-bubble-slot" aria-live="polite" style={bubbleVars}>
          <div className="ah-bubble-anchor">
            <div ref={bubbleFrameRef} className="ah-bubble-frame">
              {/* Invisible full-size ghost locks final (x, y) so typed characters NEVER jump */}
              <div className="ah-bubble-ghost" aria-hidden="true">
                <p className="ah-bubble-text">
                  {!step.isTitleCard && (
                    <>
                      {renderTypedRichTokens(richTokens, fullPlainText.length)}
                      <span className="ah-typing-cursor ah-cursor-ghost" />
                    </>
                  )}
                </p>
              </div>

              {/* Visible pixel bubble grows smoothly right & down alongside the cursor */}
              <div
                ref={bubbleWrapRef}
                key={`bub-${bubbleEnterKey}`}
                className={`ah-bubble-wrap ${
                  step.isTitleCard
                    ? 'is-hidden-title'
                    : cameFromTitle
                      ? 'is-entering from-title'
                      : 'is-entering'
                }`}
              >
                <div className="ah-tail-desktop" aria-hidden="true" />
                <div className="ah-bubble-face">
                  <p className="ah-bubble-text">
                    {!step.isTitleCard && (
                      <>
                        {renderTypedRichTokens(richTokens, isTyping ? typedLen : fullPlainText.length)}
                        {isTyping && <span className="ah-typing-cursor" aria-hidden="true" />}
                      </>
                    )}
                  </p>

                  {/* 2 Minimal Pixel Triangle Controls inside Bottom-Right Corner */}
                  {!step.isTitleCard && (
                    <div className="ah-bubble-nav">
                      <button
                        type="button"
                        className="ah-bubble-tri ah-bubble-tri-prev"
                        aria-label={locale === 'vi' ? 'Quay lại' : 'Previous'}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTipLeave();
                          navigateStep(-1, 'teal');
                        }}
                        onPointerEnter={handleTipEnter('prev')}
                        onPointerMove={handleTipMove('prev')}
                        onPointerLeave={handleTipLeave}
                      >
                        <svg
                          width="10"
                          height="12"
                          viewBox="0 0 5 7"
                          shapeRendering="crispEdges"
                          aria-hidden="true"
                        >
                          <rect x="4" y="0" width="1" height="7" fill="currentColor" />
                          <rect x="3" y="1" width="1" height="5" fill="currentColor" />
                          <rect x="2" y="2" width="1" height="3" fill="currentColor" />
                          <rect x="1" y="3" width="1" height="1" fill="currentColor" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        className={`ah-bubble-tri ah-bubble-tri-next ${
                          !isTyping ? 'is-ready' : ''
                        }`}
                        aria-label={locale === 'vi' ? 'Tiếp theo' : 'Next'}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTipLeave();
                          navigateStep(1, 'red');
                        }}
                        onPointerEnter={handleTipEnter('next')}
                        onPointerMove={handleTipMove('next')}
                        onPointerLeave={handleTipLeave}
                      >
                        <svg
                          width="10"
                          height="12"
                          viewBox="0 0 5 7"
                          shapeRendering="crispEdges"
                          aria-hidden="true"
                        >
                          <rect x="0" y="0" width="1" height="7" fill="currentColor" />
                          <rect x="1" y="1" width="1" height="5" fill="currentColor" />
                          <rect x="2" y="2" width="1" height="3" fill="currentColor" />
                          <rect x="3" y="3" width="1" height="1" fill="currentColor" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
                <div className="ah-tail-mobile" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
