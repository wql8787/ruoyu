/**
 * Gallery Curated Data for #/gallery ("幻想馆")
 *
 * Adding a new AI Art image:
 * Put your image in `public/assets/` and append one object to `AI_ARTWORKS` below.
 */

export interface ArtworkItem {
  id: string;
  title: string;
  src: string;
  aspect: 'wide' | 'square' | 'tall';
  createdAt: string;
  palette: [string, string];
  compositionNote: string;
  promptNote: string;
}

export const AI_ARTWORKS: ArtworkItem[] = [
  {
    id: 'sakura-window-portal',
    title: '樱窗微光 · Portal Horizon',
    src: './assets/bg.png',
    aspect: 'wide',
    createdAt: '2026.12',
    palette: ['#ff7aa2', '#60a5fa'],
    compositionNote:
      '以浅春樱雾与清澈晴空作为低对比视觉底色，为上层毛玻璃卡片留出通透呼吸区，避免主体抢夺前景文字焦点。',
    promptNote:
      'soft spring sakura breeze, translucent pastel sky light, airy minimalist anime scenery, gentle depth of field, clean luminous palette',
  },
  {
    id: 'galaxy-express-warp',
    title: '银河铁道 · Starlight Corridor',
    src: './assets/galaxy.jpg',
    aspect: 'square',
    createdAt: '2026.12',
    palette: ['#22d3ee', '#312e81'],
    compositionNote:
      '深邃星云与冷青星轨用于主站 Warp Gate 暗色玻璃舱，静态低速旋转、悬停加速跃迁，与主背景形成明暗呼吸对比。',
    promptNote:
      'deep indigo cosmos nebula, fine luminous stardust vortex, subtle cyan starlight glow, tranquil nocturnal atmosphere',
  },
];

export interface AcgWorkItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  colors: [string, string];
  impression: string;
  blogSlug?: string;
}

/**
 * Curated Yuri · ACG Screening Room (strictly approved works only)
 */
export const ACG_WORKS: AcgWorkItem[] = [
  {
    id: 'bloom-into-you',
    title: '终将成为你',
    subtitle: 'やがて君になる',
    year: '2018',
    colors: ['#6BA7D6', '#F39DB6'],
    impression: '电车平交道与水族馆蓝影之间，极度克制而温柔的成长抒情。',
    blogSlug: 'bloom-into-you-palette',
  },
  {
    id: 'kase-san',
    title: '牵牛花与加濑同学',
    subtitle: 'あさがおと加瀬さん。',
    year: '2018',
    colors: ['#56B881', '#F7C6D9'],
    impression: '夏日光斑、绿意花坛与田径跑道，像一杯刚冰好的气泡苏打。',
  },
  {
    id: 'kaguya-cosmic',
    title: '超时空辉夜姬！',
    subtitle: '超かぐや姫！',
    year: '2026',
    colors: ['#F5C563', '#4F46E5'],
    impression: '月光与星海交织的奇幻舞台，古典意象折射出的轻盈幻想曲。',
  },
  {
    id: 'adachi-to-shimamura',
    title: '安达与岛村',
    subtitle: '安達としまむら',
    year: '2020',
    colors: ['#8EC5E8', '#F6D365'],
    impression: '体育馆二楼的午后逃课时光，细腻捕捉青春里微微摇晃的心事。',
  },
  {
    id: 'liz-and-the-blue-bird',
    title: '利兹与青鸟',
    subtitle: 'リズと青い鳥',
    year: '2018',
    colors: ['#5B9BD5', '#E8D5B7'],
    impression: '双簧管与长笛的呼吸留白，把「放手与爱」写成一首安静的水彩诗。',
  },
  {
    id: 'yuki-yuna',
    title: '结城友奈是勇者',
    subtitle: '結城友奈は勇者である',
    year: '2014',
    colors: ['#F48FB1', '#4DB6AC'],
    impression: '满开樱花树下守护日常的勇气，在温柔与沉重之间彼此托举。',
  },
  {
    id: 'flip-flappers',
    title: '轻拍翻转小魔女',
    subtitle: 'フリップフラッパーズ',
    year: '2016',
    colors: ['#38BDF8', '#FB7185'],
    impression: '天马行空的 Pure Illusion 色彩剧场，每一帧都像翻开童话画集。',
  },
  {
    id: 'kamiina-botan',
    title: '上伊那牡丹，醉姿如百合',
    subtitle: '上伊那ぼたん、酔へる姿は百合の花',
    year: '2026',
    colors: ['#E97A9A', '#7C90A0'],
    impression: '秩父微醺夜风里的柔和笔触，在轻松日常中慢慢发酵的羁绊。',
  },
  {
    id: 'aoi-hana',
    title: '青之花',
    subtitle: '青い花',
    year: '2009',
    colors: ['#6C9BCF', '#A7C4A0'],
    impression: '镰仓江之电与淡淡水彩线条，像一封写给旧日夏天的淡蓝色长信。',
  },
  {
    id: 'ikoku-nikki',
    title: '异国日记',
    subtitle: '違国日記',
    year: '2026',
    colors: ['#64748B', '#E5A9A9'],
    impression: '两个孤独个体在同屋檐下保持尊重的边界，缓慢学会彼此照亮。',
  },
];

export interface FootprintItem {
  id: string;
  city: string;
  region: string;
  coords: string;
  gradient: string;
  accent: string;
  note: string;
  photo?: string;
  blogSlug?: string;
}

export const FOOTPRINTS: FootprintItem[] = [
  {
    id: 'shanghai',
    city: '上海',
    region: 'SHANGHAI',
    coords: '31.23° N · 121.47° E',
    gradient: 'linear-gradient(135deg, #dbeafe 0%, #fce7f3 52%, #e0e7ff 100%)',
    accent: '#3b82f6',
    note: '梧桐树影与黄浦江晚风，摩登街角总藏着安静的咖啡香。',
  },
  {
    id: 'yuncheng',
    city: '运城',
    region: 'YUNCHENG',
    coords: '35.02° N · 111.00° E',
    gradient: 'linear-gradient(135deg, #fef3c7 0%, #fce7f3 55%, #dbeafe 100%)',
    accent: '#f59e0b',
    note: '河东大地的开阔天际线与盐湖微风，黄昏云层总是落得很低。',
  },
  {
    id: 'datong-wutaishan',
    city: '大同 / 五台山',
    region: 'DATONG · WUTAISHAN',
    coords: '40.08° N · 113.30° E',
    gradient: 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 45%, #fde68a 100%)',
    accent: '#475569',
    note: '石窟风化千年的静谧石色，与山间清凉松风和远处钟声。',
  },
  {
    id: 'chongqing',
    city: '重庆',
    region: 'CHONGQING',
    coords: '29.56° N · 106.55° E',
    gradient: 'linear-gradient(135deg, #bfdbfe 0%, #fed7aa 55%, #fbcfe8 100%)',
    accent: '#0ea5e9',
    note: '嘉陵江薄雾、青石立体阶梯与傍晚六点层层亮起的暖橘色灯火。',
    blogSlug: 'chongqing-twilight-postcards',
  },
  {
    id: 'jingdezhen',
    city: '景德镇',
    region: 'JINGDEZHEN',
    coords: '29.27° N · 117.18° E',
    gradient: 'linear-gradient(135deg, #e0f2fe 0%, #f1f5f9 55%, #ccfbf1 100%)',
    accent: '#0284c7',
    note: '影青釉色与细雨里的陶艺集市，连空气都带着温润瓷土质感。',
  },
  {
    id: 'changsha-hengshan',
    city: '长沙 / 衡山',
    region: 'CHANGSHA · HENGSHAN',
    coords: '28.23° N · 112.94° E',
    gradient: 'linear-gradient(135deg, #ffe4e6 0%, #fef9c3 52%, #d1fae5 100%)',
    accent: '#ff4d79',
    note: '湘江夜色的鲜活烟火气，转过山路便撞见南岳云雾与翠绿松林。',
  },
];
