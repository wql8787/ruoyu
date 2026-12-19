import type { PortalMode } from '../components/ModeTogglePill';

/**
 * Centralized Routing for doki.top Cyber Junkshop.
 *
 * Subdomain Migration Guide:
 * When binding dedicated subdomains (e.g. lab.doki.top / gallery.doki.top),
 * simply change `lab` and `gallery` below from '#/lab' / '#/gallery'
 * to 'https://lab.doki.top' and 'https://gallery.doki.top'.
 */
export const CONSTELLATION = {
  portal: 'https://doki.top',
  blog: 'https://blog.doki.top',
  lab: '#/lab',
  gallery: '#/gallery',
  cv: '#/cv',
  github: 'https://github.com/wql8787',
  bilibili: 'https://space.bilibili.com/',
} as const;

export const BLOG_CATEGORIES = [
  { id: 'tinkering', label: '折腾与翻车', en: 'Tinkering', color: '#ff4d79' },
  { id: 'watching', label: '碎念与安利', en: 'Watching', color: '#ec4899' },
  { id: 'trips', label: '走过的地方', en: 'Trips', color: '#0ea5e9' },
  { id: 'notes', label: '备考小抄', en: 'Notes', color: '#3b82f6' },
] as const;

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/**
 * Builds an href with automatic `?mode=fantasy` relay when sakura mode is active.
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
