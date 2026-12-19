/**
 * Footprints 城市明信片配置（#/gallery?tab=footprints）
 *
 * 【如何为城市补充或替换实拍/氛围配图】
 * 1. 将图片压缩为 WebP（推荐宽度 1200–1600px）放入 `public/assets/footprints/`；
 * 2. 在对应城市条目中添加 `photo: './assets/footprints/<文件名>.webp'` 即可自动启用图文卡片；
 * 3. 未配置 `photo` 的城市自动使用精致氛围渐变渲染，零 404。
 */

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
    photo: './assets/footprints/chongqing-twilight.webp',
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
