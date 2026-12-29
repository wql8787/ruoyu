import {
  duskFromWindowUrl,
  hangingTempleUrl,
  lightOverWaterUrl,
  mountainTempleSunUrl,
  winterMountainMistUrl,
  yingxianPagodaUrl,
} from '../assets/gallery';
import { localRainCoverUrl, localRainIconUrl } from '../assets/works';

/**
 * Clean, restrained museum catalog data.
 * Strictly public alias only ("若愚"), no personal/private disclosures,
 * no native emoji, no cringey slogans.
 */

export const MUSEUM_OWNER = {
  name: '若愚',
  enName: 'Ruoyu',
  avatar: './assets/avatar.jpg',
  bioLines: [
    '把平时喜欢的声音、图像和一些细小念头，安放在几件透明器皿里。',
    '安静陈列，慢慢添置。',
  ],
  email: '383502661@qq.com',
  githubUrl: 'https://github.com/wql8787',
  blogUrl: 'https://blog.doki.top',
  blogPostsUrl: 'https://blog.doki.top/posts.json',
} as const;

export interface MuseumWork {
  id: string;
  title: string;
  subtitle: string;
  version: string;
  description: string;
  coverUrl: string;
  iconUrl: string;
  playUrl: string;
  downloadUrl: string;
  platforms: string;
}

export const LOCAL_RAIN_WORK: MuseumWork = {
  id: 'local-rain-under-dome',
  title: '天幕下的局部微雨',
  subtitle: 'Local Drizzle Beneath the Canopy',
  version: 'v4.0',
  description:
    '百合轻日常 · 微气候校园视觉小说。浅海学园岛的天幕之下，只有旧植物园东侧拱窗落着细雨。',
  coverUrl: localRainCoverUrl,
  iconUrl: localRainIconUrl,
  playUrl: 'https://rain.doki.top',
  downloadUrl: 'https://github.com/wql8787/local-rain-under-dome/releases/tag/v4.0',
  platforms: 'Win / Mac / Linux / Android',
};

export interface MuseumTrack {
  id: string;
  title: string;
  category: string;
  filename: string;
  src: string;
}

function encodeAudio(filename: string): string {
  return `./assets/${encodeURI(filename)}`;
}

export const MUSEUM_TRACKS: MuseumTrack[] = [
  {
    id: 'army-of-two',
    title: 'Army Of Two Street Scene',
    category: 'Instrumental',
    filename: '01. Army Of Two Street Scene.mp3',
    src: encodeAudio('01. Army Of Two Street Scene.mp3'),
  },
  {
    id: 'miserere',
    title: 'Miserere mei, Deus',
    category: 'Choral',
    filename: '04. Miserere mei, Deus.mp3',
    src: encodeAudio('04. Miserere mei, Deus.mp3'),
  },
  {
    id: 'give-you-the-world',
    title: 'Give You The World',
    category: 'Soundtrack',
    filename: '06. Give You The World.mp3',
    src: encodeAudio('06. Give You The World.mp3'),
  },
  {
    id: 'give-you-the-world-ct',
    title: 'Give You The World (C&T ver.)',
    category: 'Soundtrack',
    filename: '07. Give You The World (C&T ver.).mp3',
    src: encodeAudio('07. Give You The World (C&T ver.).mp3'),
  },
  {
    id: 'day-by-day',
    title: 'Day By Day',
    category: 'Soundtrack',
    filename: '08. Day By Day.mp3',
    src: encodeAudio('08. Day By Day.mp3'),
  },
  {
    id: 'threads',
    title: 'Threads',
    category: 'Soundtrack',
    filename: '09. Threads.mp3',
    src: encodeAudio('09. Threads.mp3'),
  },
  {
    id: 'take-me-now',
    title: 'Take Me Now',
    category: 'Soundtrack',
    filename: '10. Take Me Now.mp3',
    src: encodeAudio('10. Take Me Now.mp3'),
  },
];

export interface GalleryPiece {
  id: string;
  title: string;
  subtitle?: string;
  year: string;
  group: 'acg' | 'atmosphere';
  aspect: '5:7' | '3:4' | '4:3';
  layoutSlot?: 'portrait-hero' | 'grid' | 'banner';
  src: string;
  fallbackPalette: [string, string, string];
}

export const GALLERY_PIECES: GalleryPiece[] = [
  // 10 official 5:7 ACG posters
  {
    id: 'bloom-into-you',
    title: '终将成为你',
    subtitle: 'やがて君になる',
    year: '2018',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/bloom-into-you.webp',
    fallbackPalette: ['#6BA7D6', '#F39DB6', '#334E68'],
  },
  {
    id: 'kase-san',
    title: '牵牛花与加濑同学',
    subtitle: 'あさがおと加瀬さん。',
    year: '2018',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/kase-san.webp',
    fallbackPalette: ['#56B881', '#F7C6D9', '#3B6E5C'],
  },
  {
    id: 'liz-and-the-blue-bird',
    title: '利兹与青鸟',
    subtitle: 'リズと青い鳥',
    year: '2018',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/liz-and-the-blue-bird.webp',
    fallbackPalette: ['#5B9BD5', '#E8D5B7', '#2F4D6B'],
  },
  {
    id: 'adachi-to-shimamura',
    title: '安达与岛村',
    subtitle: '安達としまむら',
    year: '2020',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/adachi-to-shimamura.webp',
    fallbackPalette: ['#8EC5E8', '#F6D365', '#466A87'],
  },
  {
    id: 'kaguya-cosmic',
    title: '超时空辉夜姬！',
    subtitle: '超かぐや姫！',
    year: '2026',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/kaguya-cosmic.webp',
    fallbackPalette: ['#F5C563', '#4F46E5', '#2E2A6E'],
  },
  {
    id: 'ikoku-nikki',
    title: '异国日记',
    subtitle: '違国日記',
    year: '2026',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/ikoku-nikki.webp',
    fallbackPalette: ['#64748B', '#E5A9A9', '#3F4B5B'],
  },
  {
    id: 'kamiina-botan',
    title: '上伊那牡丹，醉姿如百合',
    subtitle: '上伊那ぼたん、酔へる姿は百合の花',
    year: '2026',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/kamiina-botan.webp',
    fallbackPalette: ['#E97A9A', '#7C90A0', '#5C3B4E'],
  },
  {
    id: 'aoi-hana',
    title: '青之花',
    subtitle: '青い花',
    year: '2009',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/aoi-hana.webp',
    fallbackPalette: ['#6C9BCF', '#A7C4A0', '#486075'],
  },
  {
    id: 'flip-flappers',
    title: '轻拍翻转小魔女',
    subtitle: 'フリップフラッパーズ',
    year: '2016',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/flip-flappers.webp',
    fallbackPalette: ['#38BDF8', '#FB7185', '#274C6B'],
  },
  {
    id: 'yuki-yuna',
    title: '结城友奈是勇者',
    subtitle: '結城友奈は勇者である',
    year: '2014',
    group: 'acg',
    aspect: '5:7',
    src: './assets/acg/yuki-yuna.webp',
    fallbackPalette: ['#F48FB1', '#4DB6AC', '#3E5C5A'],
  },
  // 6 Real Travel & Light Photographs (EXIF stripped, Vite content-hashed)
  {
    id: 'yingxian-pagoda',
    title: '应县木塔',
    year: '2026',
    group: 'atmosphere',
    aspect: '3:4',
    layoutSlot: 'portrait-hero',
    src: yingxianPagodaUrl,
    fallbackPalette: ['#8E352B', '#6A513E', '#586470'],
  },
  {
    id: 'winter-mountain-mist',
    title: '冬山云隙',
    year: '2026',
    group: 'atmosphere',
    aspect: '4:3',
    layoutSlot: 'grid',
    src: winterMountainMistUrl,
    fallbackPalette: ['#708AA6', '#B9987A', '#475569'],
  },
  {
    id: 'hanging-temple',
    title: '悬空寺',
    year: '2026',
    group: 'atmosphere',
    aspect: '4:3',
    layoutSlot: 'grid',
    src: hangingTempleUrl,
    fallbackPalette: ['#9D7A58', '#6B7E8C', '#4A433B'],
  },
  {
    id: 'mountain-temple-sun',
    title: '山寺晴光',
    year: '2026',
    group: 'atmosphere',
    aspect: '4:3',
    layoutSlot: 'grid',
    src: mountainTempleSunUrl,
    fallbackPalette: ['#C89A62', '#5A85B0', '#54463C'],
  },
  {
    id: 'dusk-from-window',
    title: '归途暮色',
    year: '2026',
    group: 'atmosphere',
    aspect: '4:3',
    layoutSlot: 'grid',
    src: duskFromWindowUrl,
    fallbackPalette: ['#E08446', '#6D728A', '#3B3646'],
  },
  {
    id: 'light-over-water',
    title: '云隙水光',
    year: '2025',
    group: 'atmosphere',
    aspect: '4:3',
    layoutSlot: 'banner',
    src: lightOverWaterUrl,
    fallbackPalette: ['#7D8B9B', '#B89E82', '#47525E'],
  },
];

export type SunPresetId = 'morning' | 'afternoon' | 'dusk' | 'night';

export const SUN_PRESETS: Record<SunPresetId, { progress: number; label: string }> = {
  morning: { progress: 0.16, label: '晨曦' },
  afternoon: { progress: 0.5, label: '黄金午后' },
  dusk: { progress: 0.78, label: '黄昏夕照' },
  night: { progress: 0.94, label: '微蓝夜幕' },
};

export function getSunPresetFromProgress(p: number): SunPresetId {
  if (p < 0.28) return 'morning';
  if (p < 0.7) return 'afternoon';
  if (p < 0.85) return 'dusk';
  return 'night';
}

export function getInitialSunProgress(): number {
  try {
    const params = new URLSearchParams(window.location.search);
    const presetParam = params.get('light');
    if (presetParam === 'morning') return SUN_PRESETS.morning.progress;
    if (presetParam === 'afternoon') return SUN_PRESETS.afternoon.progress;
    if (presetParam === 'dusk') return SUN_PRESETS.dusk.progress;
    if (presetParam === 'night') return SUN_PRESETS.night.progress;
    const raw = params.get('sun');
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) return Math.max(0.02, Math.min(0.98, parsed));
    }
  } catch {
    // Ignore URL errors
  }
  const now = new Date();
  const h = now.getHours() + now.getMinutes() / 60;
  // Map 06:00 -> 0.12 (morning), 14:00 -> 0.50 (golden afternoon), 18:30 -> 0.78 (dusk), 21:00+ -> 0.94 (blue night)
  if (h >= 6 && h <= 21) {
    return Math.max(0.06, Math.min(0.94, 0.08 + ((h - 6) / 15) * 0.86));
  }
  return 0.94;
}
