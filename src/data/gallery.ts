/**
 * AI Art 画册数据配置（#/gallery?tab=art）
 */

export interface ArtworkItem {
  id: string;
  title: string;
  src: string;
  aspect: 'wide' | 'square' | 'tall';
  createdAt: string;
  palette: [string, string];
  compositionNote: string;
  lightingNote: string;
}

export const AI_ARTWORKS: ArtworkItem[] = [
  {
    id: 'seaside-sakura-crossing',
    title: '海边樱花平交道',
    src: './assets/gallery/seaside-sakura-crossing.webp',
    aspect: 'wide',
    createdAt: '2026.12',
    palette: ['#f39db6', '#6ba7d6'],
    compositionNote:
      '海边、铁轨、樱花，经典三件套凑一起反正不会难看。留白比较舒服，拿来当屏保也不抢眼。',
    lightingNote:
      '粉配浅蓝，比刺眼的大红大紫耐看很多，也顺手定了这个杂货铺的基本色温。',
  },
  {
    id: 'glass-galaxy-train',
    title: '玻璃银河列车',
    src: './assets/gallery/glass-galaxy-train.webp',
    aspect: 'wide',
    createdAt: '2026.12',
    palette: ['#38bdf8', '#312e81'],
    compositionNote:
      '跑着玩出的一张深夜火车图，水面倒影还挺顺眼，就收进藏品架了。',
    lightingNote:
      '暗蓝底配暖灯车窗，夜晚看屏幕不至于瞎眼。',
  },
  {
    id: 'sakura-window-portal',
    title: '樱花底图（全站壁纸）',
    src: './assets/bg.png',
    aspect: 'wide',
    createdAt: '2026.12',
    palette: ['#ff7aa2', '#60a5fa'],
    compositionNote:
      '现在主站和博客共用的背景底图。之前的版本因为路径丢了直接变成纯白板贴黑砖，这张终于稳住了。',
    lightingNote:
      '整体偏亮偏柔，垫在毛玻璃下面不会干扰读字。',
  },
  {
    id: 'galaxy-express-warp',
    title: '首页传送门底图',
    src: './assets/galaxy.jpg',
    aspect: 'square',
    createdAt: '2026.12',
    palette: ['#22d3ee', '#1e1b4b'],
    compositionNote:
      '首页那张黑色传送门卡片的背景纹理，平时慢慢转，鼠标挪上去会转快一点。',
    lightingNote:
      '故意压暗一点，好衬住里面的按钮和字。',
  },
];
