/**
 * AI Art 画册数据配置（#/gallery?tab=art）
 *
 * 【如何新增或替换作品】
 * 1. 将图片压缩为 WebP（推荐宽度 1200–1600px）放入 `public/assets/gallery/`；
 * 2. 在下方 `AI_ARTWORKS` 数组里新增或修改对应条目的 `src`、标题与构图思路即可。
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
    title: '海边樱花平交道 · Coastal Sakura Crossing',
    src: './assets/gallery/seaside-sakura-crossing.webp',
    aspect: 'wide',
    createdAt: '2026.12',
    palette: ['#f39db6', '#6ba7d6'],
    compositionNote:
      '铁轨斜向延伸把视线引向远方海平线，左侧盛放的樱树与右侧白色护栏形成轻盈对角呼应，保留大片晴空与积云呼吸感。',
    lightingNote:
      '午后清透自然光；樱雾粉与澄澈海蓝低对比并置，暗部阴影偏向柔和灰紫而非死黑，契合 doki.top 樱花玻璃主视觉。',
  },
  {
    id: 'glass-galaxy-train',
    title: '玻璃银河列车 · Crystal Galaxy Express',
    src: './assets/gallery/glass-galaxy-train.webp',
    aspect: 'wide',
    createdAt: '2026.12',
    palette: ['#38bdf8', '#312e81'],
    compositionNote:
      '通透晶面列车沿高架铁桥驶向深空，下方镜面海湾完整倒映车厢微光与银河斜带，与主站 Warp Gate 银河铁道意象遥相呼应。',
    lightingNote:
      '冷青星尘高光叠合窗内暖橘柔灯，在靛蓝夜色中制造安静而克制的冷暖视觉锚点。',
  },
  {
    id: 'sakura-window-portal',
    title: '樱窗微光 · Portal Horizon',
    src: './assets/bg.png',
    aspect: 'wide',
    createdAt: '2026.12',
    palette: ['#ff7aa2', '#60a5fa'],
    compositionNote:
      '作为 doki.top 主站与 blog.doki.top 共享的视觉底图，以浅春樱花与柔焦天光铺底，为上层毛玻璃卡片留出通透呼吸区。',
    lightingNote:
      '整体高明度低饱和柔光处理，避免强烈局部反差干扰前景卡片与长文阅读。',
  },
  {
    id: 'galaxy-express-warp',
    title: '银河星云 · Starlight Vortex',
    src: './assets/galaxy.jpg',
    aspect: 'square',
    createdAt: '2026.12',
    palette: ['#22d3ee', '#1e1b4b'],
    compositionNote:
      '主站 Warp Gate 暗色玻璃舱旋转底纹，静态低速流转、悬停加速跃迁，与主背景形成明暗节奏反差。',
    lightingNote:
      '深邃星云纹理配合青白星尘粒子，压低整体亮度以衬托前景列车与文字胶囊。',
  },
];
