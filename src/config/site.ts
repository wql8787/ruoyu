export const SITE_CONFIG = {
  brand: '若愚',
  brandEn: 'Ruoyu',
  taglineCn: '白天实习背题，晚上写代码、调怪饮料和发呆。',
  taglineEn: '护理本科 · 业余瞎折腾 · 赛博杂货铺',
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
    role: '护理学本科在读 · 业余前端折腾玩家',
    location: '中国',
    summary:
      '白天在病房实习背考点，晚上折腾 React / Astro 个人站点、可视化小工具和乱七八糟的网页玩具。',
    education: [
      {
        period: '2023 — 2027（预计）',
        institution: '护理学本科专业',
        detail: '修读基础护理学、内科/外科护理学、健康评估与临床见习模块',
      },
    ],
    skills: [
      {
        group: '护理专业基础',
        items: ['生命体征与 II 导联心电基础识读', '静脉输液核对与滴速换算', '无菌技术与基础宣教沟通'],
      },
      {
        group: '业余开发与折腾',
        items: ['React / TypeScript / Astro / Tailwind CSS', 'Canvas 2D 波形与动效', 'AI 辅助写页面和排错'],
      },
    ],
    projects: [
      {
        name: 'doki.top 赛博杂货铺',
        role: '独立折腾',
        description:
          '统一 doki.top 樱花玻璃主站、blog.doki.top（Astro + MDX 杂物堆）、#/lab 小玩具页与 #/gallery 藏品架，共享配色变量与数据接口。',
      },
      {
        name: '小玩具：转盘、ECG 波形与备考小抄',
        role: '纯前端练习',
        description:
          '包含自定义抽签转盘、Canvas 2D 四种经典心律走纸演示、输液滴速换算器、护考翻卡与三路白噪音番茄钟。',
      },
    ],
  },

  // Giscus 配置预留：未填写完整时不触发报错，展示静默占位提示
  giscus: {
    repo: '',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
  },

  now: {
    updatedAt: '2026.12',
    status: '白天背题，晚上翻新杂货铺',
    focus: '顺手把两个仓库的装腔文案全洗了一遍，顺便刷点护考基础题。',
    reading: 'II 导联看图小抄 / 《异国日记》',
    listening: 'Give You The World & 合成雨声',
    mood: '还算松弛',
  },
} as const;

export function getExamDaysRemaining(targetDateStr = SITE_CONFIG.exam.targetDate): number {
  const target = new Date(`${targetDateStr}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
