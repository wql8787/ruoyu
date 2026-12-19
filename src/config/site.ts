export const SITE_CONFIG = {
  brand: '若愚',
  brandEn: 'Ruoyu',
  taglineCn: '在医疗现实与数字幻想之间。',
  taglineEn: 'Nursing Student & Digital Creator.',
  email: '383502661@qq.com',

  exam: {
    shortLabel: 'RN',
    title: '护士执业资格考试',
    targetDate: '2027-04-10', // 暂估日期，可随时调整
    estimated: true,
  },

  cv: {
    showRealName: false, // 默认不暴露真实姓名
    realName: '',
    displayAlias: '若愚 · Ruoyu',
    role: '护理学本科在读 · 数字内容与前端界面创作者',
    location: '中国',
    summary:
      '兼具临床护理基础训练与细腻的视觉界面审美，关注医疗科普可视化、高可读数字阅读体验与轻量化前端互动设计。',
    education: [
      {
        period: '2023 — 2027（预计）',
        institution: '护理学本科专业',
        detail: '系统修读基础护理学、内科/外科护理学、健康评估与临床见习模块',
      },
    ],
    skills: [
      {
        group: '护理专业基础',
        items: ['生命体征与 II 导联心电基础识读', '静脉输液核对与滴速换算', '无菌技术与健康宣教沟通'],
      },
      {
        group: '数字创作与开发',
        items: ['React / TypeScript / Astro / Tailwind CSS', 'Canvas 2D 数据与波形可视化', 'AI 辅助视觉构图与排版设计'],
      },
    ],
    projects: [
      {
        name: 'doki.top 星群宇宙个人生态',
        role: '独立设计与开发',
        description:
          '统一 doki.top 樱花玻璃主控台、blog.doki.top（Astro + MDX 杂志级阅读器）、#/lab 护理实验舱与 #/gallery 幻想馆，实现跨站视觉变量统一与数据互通。',
      },
      {
        name: 'ECG 波形与基础护理实验舱',
        role: '互动教学原型',
        description:
          '基于 Canvas 2D 与 Web Audio API 构建 4 种教科书经典心律走纸演示、输液滴速双向换算器、护考高频翻卡与白噪音专注钟。',
      },
    ],
  },

  // Giscus 配置预留：未填写完整时不触发报错，展示优雅待启用提示
  giscus: {
    repo: '',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
  },

  now: {
    updatedAt: '2026.12',
    status: '备考打底 · 整理星群宇宙',
    focus: '梳理基础护理高频考点，同步完善 blog.doki.top 杂志阅读体验。',
    reading: '心电图基础识读手册 / 《异国日记》',
    listening: 'Give You The World & 雨声白噪音',
    mood: '晴朗且安静',
  },
} as const;

export function getExamDaysRemaining(targetDateStr = SITE_CONFIG.exam.targetDate): number {
  const target = new Date(`${targetDateStr}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
