import type { Category, Lang, Localized } from '../i18n/ui';
import type { VideoRef } from '../data/site';

export interface Credit {
  role: Localized;
  name: Localized | string;
}

export interface Project {
  slug: string;
  category: Category;
  title: Localized;
  /** Page title for search engines, when it should say more than the heading. */
  seoTitle?: Localized;
  /** podcast | podcast-series | daily-podcast | videocast | video | podcast-video | reporting | workshop */
  format?: string;
  year?: number | string;
  /** Outlet, channel, client or institution. */
  client?: Localized;
  role?: Localized;
  duration?: string;
  /** Short line under the title, e.g. "#1 on Apple Podcasts in Israel". */
  highlight?: Localized;
  award?: boolean;
  summary?: Localized;
  description?: Localized;
  /** Text blocks with their own headings, shown after the description. */
  sections?: { title: Localized; text: Localized }[];
  faq?: { question: Localized; answer: Localized }[];
  /** Consulting page: projects that show the experience behind it, each with a short line. */
  experience?: { title: Localized; items: { project: string; title?: Localized; text: Localized }[] };
  /** Consulting page: the last part, next to the contact button. */
  start?: { title: Localized; text: Localized };
  video?: VideoRef;
  /** Spotify show or episode, e.g. { type: show, id: 00XeZtXvboICEFbEOBOgO0 } */
  spotify?: { type: 'show' | 'episode'; id: string };
  /** Extra videos shown as a list. Title and length are filled in from YouTube when left out. */
  videos?: { provider: 'youtube' | 'vimeo'; id: string; title?: Localized | string; duration?: string }[];
  /** YouTube playlist links (or ids); their videos are added after `videos`. */
  playlists?: string[];
  /**
   * Extra content embedded on the project page — paste normal share links:
   * episodes (Spotify / Apple Podcasts), Instagram posts & reels, TikToks, YouTube videos…
   */
  embeds?: (string | { url: string; title?: Localized | string })[];
  /** Your own square picture, or words, instead of Instagram's picture of a post in `embeds` (the same link). */
  postCovers?: { url: string; image?: string; text?: Localized | string }[];
  /** Individual episodes with their own audio player (title, date, audio mp3, page url, image…). */
  episodes?: {
    title: string;
    date?: string;
    description?: string;
    url?: string;
    audio?: string;
    duration?: string;
    image?: string;
  }[];
  /** Links to listen or watch elsewhere. */
  links?: { label: Localized | string; url: string }[];
  /** Image path under /public. Falls back to the YouTube thumbnail, then a placeholder. */
  cover?: string;
  stills?: string[];
  credits?: Credit[];
  festivals?: { en: string[]; he: string[] };
  /** Lower numbers come first. Ties are broken by year, newest first. */
  order?: number;
}

/** First four-digit year in `year` (handles ranges like "2021–2023"). */
function startYear(p: { year?: number | string }) {
  return Number(String(p.year ?? '').match(/\d{4}/)?.[0] ?? 0);
}

const modules = import.meta.glob<{ frontmatter: Omit<Project, 'slug'> }>('../content/projects/*.md', {
  eager: true,
});

export const projects: Project[] = Object.entries(modules)
  .map(([file, mod]) => ({
    ...mod.frontmatter,
    slug: file.split('/').pop()!.replace(/\.md$/, ''),
  }))
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || startYear(b) - startYear(a));

/** The consulting page is a project too; the menu, home page and other projects link to it. */
export const consulting = projects.find((p) => p.slug === 'consulting');
export const consultingPath = '/work/consulting/';

export const byCategory = (category: Category) => projects.filter((p) => p.category === category);

export const localize = (value: Localized | string | undefined, lang: Lang) =>
  value == null ? '' : typeof value === 'string' ? value : value[lang] || value.en || value.he;

/**
 * A length like "8 episodes", "45 min" or "1 hr", written once in English, in the page's language.
 * Anything it doesn't recognise is shown as written.
 */
export function localDuration(value: string | undefined, lang: Lang) {
  if (!value) return '';
  if (lang !== 'he') return value;
  return value
    .replace(/\b1\s*episodes?\b/i, 'פרק אחד')
    .replace(/(\d+)\s*episodes?\b/gi, '$1 פרקים')
    .replace(/(\d+)\s*seasons?\b/gi, (_, n) => (n === '1' ? 'עונה אחת' : `${n} עונות`))
    .replace(/(\d+)\s*(?:minutes?|mins?)\b/gi, '$1 דק׳')
    .replace(/(\d+)\s*(?:hours?|hrs?|h)\b/gi, (_, n) => (n === '1' ? 'שעה' : `${n} שעות`));
}

/** A YouTube or Vimeo video's id, also when the whole link was pasted in its place. */
const videoId = (id: string) =>
  id.match(/(?:v=|youtu\.be\/|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1] ?? id.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1] ?? id;

export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${videoId(id)}/maxresdefault.jpg`;

export const coverFor = (p: Project) => {
  if (p.cover) return p.cover;
  if (p.video?.provider === 'youtube' && p.video.id) return youtubeThumb(p.video.id);
  return '';
};

export const embedUrl = (video: VideoRef | undefined) => {
  if (!video?.id) return '';
  if (video.provider === 'youtube')
    return `https://www.youtube-nocookie.com/embed/${videoId(video.id)}?autoplay=1&rel=0&modestbranding=1`;
  if (video.provider === 'vimeo') return `https://player.vimeo.com/video/${videoId(video.id)}?autoplay=1&dnt=1&title=0&byline=0&portrait=0`;
  return '';
};

/** The main audio player for a project: its Spotify show/episode, else its Apple Podcasts page. */
export const mainPlayerUrl = (p: Project) => {
  if (p.spotify?.id) return `https://open.spotify.com/${p.spotify.type}/${p.spotify.id}`;
  return p.links?.find((l) => /podcasts\.apple\.com\/.*\/id\d+/.test(l.url))?.url ?? '';
};

/** Split text into paragraphs on blank lines. */
export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
