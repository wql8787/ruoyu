import type { PortalMode } from '../components/ModeTogglePill';

/**
 * Centralized Constellation Routing for the doki.top Universe.
 *
 * Subdomain Migration Guide:
 * When you bind dedicated subdomains (e.g. lab.doki.top / gallery.doki.top),
 * simply change `lab` and `gallery` below from '#/lab' / '#/gallery'
 * to 'https://lab.doki.top' and 'https://gallery.doki.top'.
 */
export const CONSTELLATION = {
  portal: 'https://doki.top',
  blog: 'https://blog.doki.top',
  // Future subdomain switch: change to 'https://lab.doki.top'
  lab: '#/lab',
  // Future subdomain switch: change to 'https://gallery.doki.top'
  gallery: '#/gallery',
  cv: '#/cv',
  github: 'https://github.com/wql8787',
  bilibili: 'https://space.bilibili.com/',
} as const;

export const BLOG_CATEGORIES = [
  { id: 'essays', label: '随笔', en: 'Essays', color: '#ff4d79' },
  { id: 'clinical', label: '护理笔记', en: 'Clinical', color: '#3b82f6' },
  { id: 'screening', label: '观影与番剧', en: 'Screening', color: '#ec4899' },
  { id: 'travel', label: '游记明信片', en: 'Travel', color: '#0ea5e9' },
] as const;

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/**
 * Builds a constellation href with automatic `?mode=fantasy` relay when fantasy mode is active.
 */
export function buildConstellationHref(
  baseHref: string,
  mode: PortalMode,
  extraQuery?: Record<string, string>
): string {
  if (isExternalUrl(baseHref)) {
    try {
      const url = new URL(baseHref);
      if (extraQuery) {
        Object.entries(extraQuery).forEach(([k, v]) => url.searchParams.set(k, v));
      }
      if (mode === 'fantasy') {
        url.searchParams.set('mode', 'fantasy');
      } else {
        url.searchParams.delete('mode');
      }
      return url.toString();
    } catch {
      return baseHref;
    }
  }

  // Internal hash route (e.g. '#/lab' or '#/gallery')
  const [hashPath, existingQuery = ''] = baseHref.split('?');
  const params = new URLSearchParams(existingQuery);
  if (extraQuery) {
    Object.entries(extraQuery).forEach(([k, v]) => params.set(k, v));
  }
  const qs = params.toString();
  return qs ? `${hashPath}?${qs}` : hashPath;
}

export function buildBlogPostUrl(slug: string, mode: PortalMode): string {
  return buildConstellationHref(`${CONSTELLATION.blog}/posts/${slug}/`, mode);
}

export function buildBlogCategoryUrl(category: string, mode: PortalMode): string {
  return buildConstellationHref(CONSTELLATION.blog, mode, { category });
}
