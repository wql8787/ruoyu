/**
 * Yuri · ACG 片单配置（#/gallery?tab=acg）
 * 保留全部 10 张本地官方海报与 5:7 网格，区分「已看完」与「待刷/在看」。
 */

export interface AcgWorkItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  status: 'watched' | 'watchlist';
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
    status: 'watched',
    poster: './assets/acg/bloom-into-you.webp',
    colors: ['#6BA7D6', '#F39DB6'],
    impression: '看完发愣了半天。没有猛塞狗血，就安安静静把两个别扭的人凑到一块，后面顺手写进杂物堆了。',
    blogSlug: 'yuri-and-direnjie',
  },
  {
    id: 'kase-san',
    title: '牵牛花与加濑同学',
    subtitle: 'あさがおと加瀬さん。',
    year: '2018',
    status: 'watched',
    poster: './assets/acg/kase-san.webp',
    colors: ['#56B881', '#F7C6D9'],
    impression: '一口气看完，全程嘴角没放下来过。夏天的太阳、绿花坛和傻笑，图个轻松甜。',
  },
  {
    id: 'kaguya-cosmic',
    title: '超时空辉夜姬！',
    subtitle: '超かぐや姫！',
    year: '2026',
    status: 'watched',
    poster: './assets/acg/kaguya-cosmic.webp',
    colors: ['#F5C563', '#4F46E5'],
    impression: '看完挺上头的一部，画面好看、节奏也轻快，不拖泥带水。',
  },
  {
    id: 'adachi-to-shimamura',
    title: '安达与岛村',
    subtitle: '安達としまむら',
    year: '2020',
    status: 'watchlist',
    poster: './assets/acg/adachi-to-shimamura.webp',
    colors: ['#8EC5E8', '#F6D365'],
    impression: '待看 / 在看。听说很慢热，等哪天不想刷题了窝床上慢慢补。',
  },
  {
    id: 'liz-and-the-blue-bird',
    title: '利兹与青鸟',
    subtitle: 'リズと青い鳥',
    year: '2018',
    status: 'watchlist',
    poster: './assets/acg/liz-and-the-blue-bird.webp',
    colors: ['#5B9BD5', '#E8D5B7'],
    impression: '待刷。口碑一直很高，留个安静一点的晚上戴耳机看。',
  },
  {
    id: 'yuki-yuna',
    title: '结城友奈是勇者',
    subtitle: '結城友奈は勇者である',
    year: '2014',
    status: 'watchlist',
    poster: './assets/acg/yuki-yuna.webp',
    colors: ['#F48FB1', '#4DB6AC'],
    impression: '待刷。听说后面有刀子，还在攒心理准备。',
  },
  {
    id: 'flip-flappers',
    title: '轻拍翻转小魔女',
    subtitle: 'フリップフラッパーズ',
    year: '2016',
    status: 'watchlist',
    poster: './assets/acg/flip-flappers.webp',
    colors: ['#38BDF8', '#FB7185'],
    impression: '待看。纯粹冲着画风和奇怪想象力塞进藏品架的。',
  },
  {
    id: 'kamiina-botan',
    title: '上伊那牡丹，醉姿如百合',
    subtitle: '上伊那ぼたん、酔へる姿は百合の花',
    year: '2026',
    status: 'watchlist',
    poster: './assets/acg/kamiina-botan.webp',
    colors: ['#E97A9A', '#7C90A0'],
    impression: '在看 / 待补。题材有点意思，顺带好奇里面会调什么酒。',
  },
  {
    id: 'aoi-hana',
    title: '青之花',
    subtitle: '青い花',
    year: '2009',
    status: 'watchlist',
    poster: './assets/acg/aoi-hana.webp',
    colors: ['#6C9BCF', '#A7C4A0'],
    impression: '待刷。老片子了，一直听说淡淡的很好看，还没腾出空。',
  },
  {
    id: 'ikoku-nikki',
    title: '异国日记',
    subtitle: '違国日記',
    year: '2026',
    status: 'watchlist',
    poster: './assets/acg/ikoku-nikki.webp',
    colors: ['#64748B', '#E5A9A9'],
    impression: '在看 / 待补。两个不爱凑热闹的人住一个屋檐下，对胃口。',
  },
];

export const OMNIVORE_CORNER_ITEMS = [
  {
    title: '《神探狄仁杰》解说',
    tag: '下饭神剧',
    note: '不知道吃什么、或者脑子已经浆糊的时候，点开一集狄阁老配饭，比什么都稳。',
  },
  {
    title: '象棋残局',
    tag: '摸鱼动脑',
    note: '偶尔点两盘，虽然老是算漏一步送车，但赢了的时候贼开心。',
  },
  {
    title: '电影院 · 杜比厅',
    tag: '看片执念',
    note: '难得出门看场电影，只要排片合适尽量选杜比厅，暗部和低音确实舒服。',
  },
  {
    title: '抽卡二游（划掉）',
    tag: '玩不动',
    note: '真玩不动了，每天上班式清体力比背护考题还累，省下来时间兜风不香吗。',
  },
];
