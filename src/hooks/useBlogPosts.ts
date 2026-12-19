import { useEffect, useState } from 'react';
import { CONSTELLATION } from '../config/constellation';

export interface BlogPostIndexItem {
  slug: string;
  title: string;
  summary: string;
  category: 'essays' | 'clinical' | 'screening' | 'travel';
  categoryLabel?: string;
  tags: string[];
  date: string;
  readingTime: string;
  accentColor: string;
  url: string;
}

/**
 * Silent graceful fallback snapshot used when blog.doki.top/posts.json
 * is not yet deployed or temporarily unreachable (zero console errors).
 */
const FALLBACK_POSTS: BlogPostIndexItem[] = [
  {
    slug: 'constellation-redesign',
    title: '把零散的页面收束成一片星群：doki.top 重构手记',
    summary:
      '为什么放弃单页堆砌，改用「星门 + 文字舱 + 实验舱 + 幻想馆」的冰山架构，在医疗秩序与樱花玻璃之间建立统一的视觉语法。',
    category: 'essays',
    categoryLabel: '随笔 Essays',
    tags: ['设计系统', 'Astro', '冰山架构'],
    date: '2026-12-18',
    readingTime: '3 分钟阅读',
    accentColor: '#ff4d79',
    url: `${CONSTELLATION.blog}/posts/constellation-redesign/`,
  },
  {
    slug: 'ecg-lead-ii-basics',
    title: 'II 导联心电图识读入门：从 P 波到 T 波的节律秩序',
    summary:
      '面向护理学基础学习的通用心电图读图框架：拆解标准走纸网格、P-QRS-T 波形意义，以及窦性心律、房颤与室早的典型辨识要点。',
    category: 'clinical',
    categoryLabel: '护理笔记 Clinical',
    tags: ['ECG', '护理学基础', '心律失常'],
    date: '2026-12-15',
    readingTime: '3 分钟阅读',
    accentColor: '#3b82f6',
    url: `${CONSTELLATION.blog}/posts/ecg-lead-ii-basics/`,
  },
  {
    slug: 'bloom-into-you-palette',
    title: '终将成为你：水蓝与樱粉之间的克制抒情',
    summary:
      '从电车平交道、黄昏斜坡到水族馆幽蓝，记录《终将成为你》如何用极度克制的色彩、空间构图与留白传递人物尚未说出口的心意。',
    category: 'screening',
    categoryLabel: '观影与番剧 Screening',
    tags: ['终将成为你', '色彩笔记', '番剧'],
    date: '2026-12-10',
    readingTime: '2 分钟阅读',
    accentColor: '#ec4899',
    url: `${CONSTELLATION.blog}/posts/bloom-into-you-palette/`,
  },
  {
    slug: 'chongqing-twilight-postcards',
    title: '重庆山城光影短记：嘉陵江雾气与立体阶梯',
    summary:
      '一张寄给潮湿黄昏的电子明信片——在青石台阶、穿楼轻轨与暖橘色江风之间，记录重庆特有的立体层次。',
    category: 'travel',
    categoryLabel: '游记明信片 Travel',
    tags: ['重庆', '城市漫步', '明信片'],
    date: '2026-12-03',
    readingTime: '2 分钟阅读',
    accentColor: '#0ea5e9',
    url: `${CONSTELLATION.blog}/posts/chongqing-twilight-postcards/`,
  },
];

let cachedLivePosts: BlogPostIndexItem[] | null = null;

function resolvePostsEndpoint(): string {
  // Optional dev preview override via query ?blogApi=http://localhost:4321/posts.json
  try {
    const sp = new URLSearchParams(window.location.search);
    const custom = sp.get('blogApi');
    if (custom && /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(custom)) {
      return custom;
    }
  } catch {
    // Ignore URL errors
  }
  const envUrl = import.meta.env.VITE_BLOG_POSTS_URL as string | undefined;
  return envUrl || `${CONSTELLATION.blog}/posts.json`;
}

export function useBlogPosts() {
  const [posts, setPosts] = useState<BlogPostIndexItem[]>(
    cachedLivePosts ?? FALLBACK_POSTS
  );
  const [isLive, setIsLive] = useState<boolean>(cachedLivePosts !== null);

  useEffect(() => {
    if (cachedLivePosts) return;

    // Avoid firing cross-origin fetch to old pre-deploy blog.doki.top if running on localhost
    // unless explicitly requested via ?blogApi=... (keeps local preview console 100% spotless)
    const endpoint = resolvePostsEndpoint();
    const isLocalHost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    const isRemoteBlog = endpoint.startsWith('https://blog.doki.top');
    if (isLocalHost && isRemoteBlog) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3500);

    fetch(endpoint, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) return;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return;
        const data = (await res.json()) as unknown;
        if (Array.isArray(data) && data.length > 0) {
          const valid = data.filter(
            (item): item is BlogPostIndexItem =>
              typeof item === 'object' &&
              item !== null &&
              typeof (item as BlogPostIndexItem).slug === 'string' &&
              typeof (item as BlogPostIndexItem).title === 'string'
          );
          if (valid.length > 0) {
            cachedLivePosts = valid;
            setPosts(valid);
            setIsLive(true);
          }
        }
      })
      .catch(() => {
        // Silently swallow network, timeout, or CORS errors
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, []);

  return { posts, isLive };
}
