import { href, localHref, type Lang } from '../i18n/ui';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Text with links written as [words](address). An address inside the site has no language in it,
 * e.g. [The Guardian](/work/today-in-focus/), and opens the page in the visitor's language.
 */
export const withLinks = (text: string, lang: Lang) =>
  escape(text).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, words, to) => {
    if (to.startsWith('/images/')) return `<a href="${href(to)}">${words}</a>`;
    if (to.startsWith('/')) return `<a href="${localHref(lang, to)}">${words}</a>`;
    return /^(https?:|mailto:)/.test(to) ? `<a href="${to}">${words}</a>` : words;
  });

/** A big heading on two lines: the first word, then the rest. */
export const twoLines = (text: string) => {
  const [first, ...rest] = text.trim().split(' ');
  return [first, rest.join(' ')].filter(Boolean);
};
