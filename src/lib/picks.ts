import type { Lang, Localized } from '../i18n/ui';

/** The kinds of things on the "Worth stealing" page, in the order their filters appear. */
export const pickTypes = ['podcast', 'book', 'screen', 'other'] as const;
export type PickType = (typeof pickTypes)[number];

/** One recommendation on the "Worth stealing" page (a file in src/content/picks/). */
export interface Pick {
  slug: string;
  type: PickType;
  /** The work's name. Give one language only if it has a single title. */
  title: Localized | string;
  /** Author, host or director. */
  creator?: Localized | string;
  /** One or two sentences: why it's worth your time. */
  why?: Localized;
  /** The craft trick worth stealing from it. */
  steal?: Localized;
  /** Where to listen, read or watch. */
  link?: string;
  /** Image path under /public. */
  cover?: string;
  /** Lower numbers come first. */
  order?: number;
}

const modules = import.meta.glob<{ frontmatter: Omit<Pick, 'slug'> }>('../content/picks/*.md', { eager: true });

export const picks: Pick[] = Object.entries(modules)
  .map(([file, mod]) => ({ ...mod.frontmatter, slug: file.split('/').pop()!.replace(/\.md$/, '') }))
  .filter((p) => (pickTypes as readonly string[]).includes(p.type) && p.title)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

/** Text in the page's language, falling back to the other one. */
export const pickText = (v: Localized | string | undefined, lang: Lang) =>
  v == null ? '' : typeof v === 'string' ? v : v[lang] || v[lang === 'he' ? 'en' : 'he'] || '';
