/**
 * Yuri · ACG 放映室片单配置（#/gallery?tab=acg）
 *
 * 【如何替换海报或增补文章链接】
 * 1. 所有海报已本地压缩为 WebP 存放在 `public/assets/acg/<slug>.webp`（避免外链 403/防盗链）；
 * 2. 如需替换某部作品的海报，直接覆盖同名 `.webp` 文件即可（推荐竖版比例 3:4，宽度 600–800px）；
 * 3. 如在 `blog.doki.top` 写了对应观影笔记，填入 `blogSlug` 即可自动亮起「阅读手记 ↗」跳转按钮。
 */

export interface AcgWorkItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  poster: string;
  colors: [string, string];
  impression: string;
  blogSlug?: string;
}

export const ACG_WORKS: AcgWorkItem[] = [
  {
    id: 'bloom-into-you',
    title: '终将成为你',
    subtitle: 'やがて君になる',
    year: '2018',
    poster: './assets/acg/bloom-into-you.webp',
    colors: ['#6BA7D6', '#F39DB6'],
    impression: '电车平交道与水族馆蓝影之间，极度克制而温柔的成长抒情。',
    blogSlug: 'bloom-into-you-palette',
  },
  {
    id: 'kase-san',
    title: '牵牛花与加濑同学',
    subtitle: 'あさがおと加瀬さん。',
    year: '2018',
    poster: './assets/acg/kase-san.webp',
    colors: ['#56B881', '#F7C6D9'],
    impression: '夏日光斑、绿意花坛与田径跑道，像一杯刚冰好的气泡苏打。',
  },
  {
    id: 'kaguya-cosmic',
    title: '超时空辉夜姬！',
    subtitle: '超かぐや姫！',
    year: '2026',
    poster: './assets/acg/kaguya-cosmic.webp',
    colors: ['#F5C563', '#4F46E5'],
    impression: '月光与星海交织的奇幻舞台，古典意象折射出的轻盈幻想曲。',
  },
  {
    id: 'adachi-to-shimamura',
    title: '安达与岛村',
    subtitle: '安達としまむら',
    year: '2020',
    poster: './assets/acg/adachi-to-shimamura.webp',
    colors: ['#8EC5E8', '#F6D365'],
    impression: '体育馆二楼的午后逃课时光，细腻捕捉青春里微微摇晃的心事。',
  },
  {
    id: 'liz-and-the-blue-bird',
    title: '利兹与青鸟',
    subtitle: 'リズと青い鳥',
    year: '2018',
    poster: './assets/acg/liz-and-the-blue-bird.webp',
    colors: ['#5B9BD5', '#E8D5B7'],
    impression: '双簧管与长笛的呼吸留白，把「放手与爱」写成一首安静的水彩诗。',
  },
  {
    id: 'yuki-yuna',
    title: '结城友奈是勇者',
    subtitle: '結城友奈は勇者である',
    year: '2014',
    poster: './assets/acg/yuki-yuna.webp',
    colors: ['#F48FB1', '#4DB6AC'],
    impression: '满开樱花树下守护日常的勇气，在温柔与沉重之间彼此托举。',
  },
  {
    id: 'flip-flappers',
    title: '轻拍翻转小魔女',
    subtitle: 'フリップフラッパーズ',
    year: '2016',
    poster: './assets/acg/flip-flappers.webp',
    colors: ['#38BDF8', '#FB7185'],
    impression: '天马行空的 Pure Illusion 色彩剧场，每一帧都像翻开童话画集。',
  },
  {
    id: 'kamiina-botan',
    title: '上伊那牡丹，醉姿如百合',
    subtitle: '上伊那ぼたん、酔へる姿は百合の花',
    year: '2026',
    poster: './assets/acg/kamiina-botan.webp',
    colors: ['#E97A9A', '#7C90A0'],
    impression: '秩父微醺夜风里的柔和笔触，在轻松日常中慢慢发酵的羁绊。',
  },
  {
    id: 'aoi-hana',
    title: '青之花',
    subtitle: '青い花',
    year: '2009',
    poster: './assets/acg/aoi-hana.webp',
    colors: ['#6C9BCF', '#A7C4A0'],
    impression: '镰仓江之电与淡淡水彩线条，像一封写给旧日夏天的淡蓝色长信。',
  },
  {
    id: 'ikoku-nikki',
    title: '异国日记',
    subtitle: '違国日記',
    year: '2026',
    poster: './assets/acg/ikoku-nikki.webp',
    colors: ['#64748B', '#E5A9A9'],
    impression: '两个孤独个体在同屋檐下保持尊重的边界，缓慢学会彼此照亮。',
  },
];
