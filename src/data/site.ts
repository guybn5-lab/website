/**
 * Site-wide settings and copy.
 * The values live in site.json, so they can be edited at /admin/ ("Site settings")
 * or by hand. Everything with { en, he } is shown in the matching language.
 */
import type { Localized } from '../i18n/ui';
import data from './site.json';

export type VideoRef = { provider: 'vimeo' | 'youtube' | ''; id: string };

export interface SiteData {
  name: Localized;
  /** Short list of what you do — for search engines. */
  roles: { en: string[]; he: string[] };
  /** One line used in search results and link previews. */
  tagline: Localized;
  /** Home page description in search results. Falls back to the tagline. */
  searchDescription: Localized;
  /** Short paragraph shown on the home page. */
  intro: Localized;
  /** Full bio on the About page. Separate paragraphs with a blank line. Links: [words](/work/my-film/). */
  bio: Localized;
  /** Photo for link previews and search engines (the site itself shows the drawn portrait). Path under /public. */
  portrait: string;
  contact: {
    /**
     * Contact form → your inbox, without showing your address on the site.
     * Uses Web3Forms (free): get an access key at https://web3forms.com by entering the
     * address that should receive messages, then paste the key here.
     */
    formAccessKey: string;
    /** Shown publicly on the site — leave '' to keep it private. */
    email: string;
    /** e.g. '+972-50-000-0000' */
    phone: string;
    /** Digits only, e.g. '972500000000' */
    whatsapp: string;
  };
  /** Leave a url empty to hide that link. */
  social: { label: string; url: string }[];
  /** Outlets and clients — a moving strip on the About page. A client without a logo shows its name. */
  clients: { name: Localized; logo?: string; /** Slug of the project page its logo links to. */ project?: string }[];
  /** Hidden "why two names?" fun fact — a stamp under the Knowledge Sharing list on the home page. Empty story hides the stamp. */
  nameStory: { badge: Localized; title: Localized; body: Localized };
}

/** The editor leaves empty fields out of site.json, so fill them back in here. */
const json = data as Partial<SiteData>;
const empty = { en: '', he: '' };
const emptyList = { en: [], he: [] };

/** Clients used to be two lists of names ({ en: [...], he: [...] }); accept both shapes. */
function clientList(c: unknown): SiteData['clients'] {
  if (Array.isArray(c)) return c.filter((x) => x?.name);
  const old = (c ?? {}) as { en?: string[]; he?: string[] };
  return (old.en ?? []).map((en, i) => ({ name: { en, he: old.he?.[i] || en } }));
}

export const site: SiteData = {
  ...json,
  name: { ...empty, ...json.name },
  roles: { ...emptyList, ...json.roles },
  tagline: { ...empty, ...json.tagline },
  searchDescription: { ...empty, ...json.searchDescription },
  intro: { ...empty, ...json.intro },
  bio: { ...empty, ...json.bio },
  portrait: json.portrait ?? '',
  contact: {
    formAccessKey: '',
    email: '',
    phone: '',
    whatsapp: '',
    ...json.contact,
  },
  social: json.social ?? [],
  clients: clientList(json.clients),
  nameStory: {
    badge: { ...empty, ...json.nameStory?.badge },
    title: { ...empty, ...json.nameStory?.title },
    body: { ...empty, ...json.nameStory?.body },
  },
};
