/**
 * 走过的地方（#/gallery?tab=footprints）
 * 保留重庆实拍图，其余城市留待补图与碎念。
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
    id: 'chongqing',
    city: '重庆',
    region: 'CHONGQING',
    coords: '29.56° N · 106.55° E',
    gradient: 'linear-gradient(135deg, #bfdbfe 0%, #fed7aa 55%, #fbcfe8 100%)',
    accent: '#0ea5e9',
    note: '立体换乘迷宫。真走过的：较场口、两路口、红土地、大坪、牛角沱、曾家岩、皇冠大扶梯、白象居、重庆动物园。',
    photo: './assets/footprints/chongqing-twilight.webp',
    blogSlug: 'chongqing-stairs-maze',
  },
  {
    id: 'shanghai',
    city: '上海',
    region: 'SHANGHAI',
    coords: '31.23° N · 121.47° E',
    gradient: 'linear-gradient(135deg, #dbeafe 0%, #fce7f3 52%, #e0e7ff 100%)',
    accent: '#3b82f6',
    note: '日常电瓶车 40 分钟通勤根据地。风很大，但有时候吹完脑子会清醒一点。',
  },
  {
    id: 'yuncheng',
    city: '运城',
    region: 'YUNCHENG',
    coords: '35.02° N · 111.00° E',
    gradient: 'linear-gradient(135deg, #fef3c7 0%, #fce7f3 55%, #dbeafe 100%)',
    accent: '#f59e0b',
    note: '大学宿舍基地。混了好几年的地方，待补一张顺眼的图。',
  },
  {
    id: 'datong-wutaishan',
    city: '大同 / 五台山',
    region: 'DATONG · WUTAISHAN',
    coords: '40.08° N · 113.30° E',
    gradient: 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 45%, #fde68a 100%)',
    accent: '#475569',
    note: '古城与云冈石窟。风有点凉，但站在窟前确实容易安静下来。',
  },
  {
    id: 'jingdezhen',
    city: '景德镇',
    region: 'JINGDEZHEN',
    coords: '29.27° N · 117.18° E',
    gradient: 'linear-gradient(135deg, #e0f2fe 0%, #f1f5f9 55%, #ccfbf1 100%)',
    accent: '#0284c7',
    note: '待补实拍图和碎念。',
  },
  {
    id: 'changsha-hengshan',
    city: '长沙 / 衡山',
    region: 'CHANGSHA · HENGSHAN',
    coords: '28.23° N · 112.94° E',
    gradient: 'linear-gradient(135deg, #ffe4e6 0%, #fef9c3 52%, #d1fae5 100%)',
    accent: '#ff4d79',
    note: '待补实拍图和碎念。',
  },
];
