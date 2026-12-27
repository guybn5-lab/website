/**
 * Structured data (schema.org) for search engines and AI assistants.
 * Mainly says that the English and Hebrew names belong to one person.
 */
import { site } from '../data/site';
import { href, languages, type Lang } from '../i18n/ui';

/** Every version of the name people may search for; the current page's own name is left out. */
const allNames = [site.name.en, site.name.he, 'Guy Bin Nun', 'Guy Bin-Nun Szafman'];

export function structuredData(
  lang: Lang,
  base: URL | undefined,
  service?: { name: string; description: string; url: string },
) {
  const abs = (path: string) => new URL(href(path), base).href;
  const personId = abs('/#person');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: site.name[lang],
        alternateName: allNames.filter((n) => n && n !== site.name[lang]),
        description: site.tagline[lang],
        jobTitle: site.roles[lang],
        url: abs(`/${lang}/about/`),
        ...(site.portrait && { image: abs(site.portrait) }),
        sameAs: site.social.map((s) => s.url).filter(Boolean),
      },
      {
        '@type': 'WebSite',
        '@id': abs('/#website'),
        url: abs('/'),
        name: site.name[lang],
        inLanguage: languages,
        publisher: { '@id': personId },
      },
      ...(service
        ? [{ '@type': 'Service', ...service, serviceType: service.name, provider: { '@id': personId } }]
        : []),
    ],
  };
}
