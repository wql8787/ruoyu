import { useEffect, useState } from 'react';
import { CONSTELLATION } from '../config/constellation';

export interface BlogPostIndexItem {
  slug: string;
  title: string;
  summary: string;
  category: 'tinkering' | 'watching' | 'trips' | 'notes';
  categoryLabel?: string;
  tags: string[];
  date: string;
  readingTime: string;
  accentColor: string;
  url: string;
}

/**
 * Local snapshot fallback when blog.doki.top/posts.json is unreachable.
 */
const FALLBACK_POSTS: BlogPostIndexItem[] = [
  {
    slug: 'rebuild-disaster-log',
    title: '这破网站重做了 N 遍：顺便记录 AI 是怎么把它改成白板黑砖头的',
    summary:
      '从黑屏单页到白板贴黑砖、红毛线心电图、播放键贴底，再到把两个仓库彻底洗掉中二味。一篇带点自嘲的翻车纪念册。',
    category: 'tinkering',
    categoryLabel: '折腾与翻车 Tinkering',
    tags: ['建站翻车', 'Astro', '改版记录'],
    date: '2026-12-19',
    readingTime: '3 分钟阅读',
    accentColor: '#ff4d79',
    url: `${CONSTELLATION.blog}/posts/rebuild-disaster-log/`,
  },
  {
    slug: 'pc-build-usb-trap',
    title: '第一次自己装台式机：为什么我一拔 U 盘，电脑就直接失忆了',
    summary:
      '兴冲冲装完系统以为大功告成，结果拔掉装机 U 盘重启直接找不到引导。记一下这个让人当场沉默的经典坑。',
    category: 'tinkering',
    categoryLabel: '折腾与翻车 Tinkering',
    tags: ['装机', '引导分区', 'U盘'],
    date: '2026-12-16',
    readingTime: '3 分钟阅读',
    accentColor: '#f43f5e',
    url: `${CONSTELLATION.blog}/posts/pc-build-usb-trap/`,
  },
  {
    slug: 'yuri-and-direnjie',
    title: '一边看〈终将成为你〉发愣，一边拿〈神探狄仁杰〉下饭',
    summary:
      '坦白一下我的电子榨菜口味：既爱看慢吞吞的纯爱百合，也离不开元芳和杜比厅，顺带聊聊为什么实在玩不动抽卡二游。',
    category: 'watching',
    categoryLabel: '碎念与安利 Watching',
    tags: ['终将成为你', '神探狄仁杰', '追番'],
    date: '2026-12-12',
    readingTime: '3 分钟阅读',
    accentColor: '#ec4899',
    url: `${CONSTELLATION.blog}/posts/yuri-and-direnjie/`,
  },
  {
    slug: 'chongqing-stairs-maze',
    title: '重庆坡道与换乘站暴走实录：两路口、红土地与走不完的扶梯',
    summary:
      '从较场口、白象居到皇冠大扶梯和重庆动物园，加上两路口、大坪、牛角沱、曾家岩、红土地这一串换乘迷宫。',
    category: 'trips',
    categoryLabel: '走过的地方 Trips',
    tags: ['重庆', '地铁换乘', '暴走'],
    date: '2026-12-08',
    readingTime: '3 分钟阅读',
    accentColor: '#0ea5e9',
    url: `${CONSTELLATION.blog}/posts/chongqing-stairs-maze/`,
  },
  {
    slug: 'ecg-lead-ii-cheatsheet',
    title: '护理草稿：我自己老记混的 II 导联看图小抄',
    summary:
      '背题背烦了整理出来的通用读图小抄：格子怎么算、P-QRS-T 顺序，以及四种常考心律怎么一眼区分。',
    category: 'notes',
    categoryLabel: '备考小抄 Notes',
    tags: ['ECG', '护考草稿', '心律'],
    date: '2026-12-04',
    readingTime: '3 分钟阅读',
    accentColor: '#3b82f6',
    url: `${CONSTELLATION.blog}/posts/ecg-lead-ii-cheatsheet/`,
  },
];

let cachedLivePosts: BlogPostIndexItem[] | null = null;

function resolvePostsEndpoint(): string {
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
