/**
 * Cover images for Instagram posts and TikTok videos, fetched once at build time.
 *
 * TikTok covers come from the video's public page.
 * Instagram no longer gives covers through its official oEmbed API, so we read the
 * preview image from the post's public embed page (or its og:image tag). The image is
 * copied into the site at /social/<code>.jpg because Instagram's image links expire.
 * Anything that fails returns null and the page falls back to the normal embed.
 */
import { embedKind } from './embeds';

const TIMEOUT = 10_000;
const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const PREVIEW_UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';

/** The post's shortcode, e.g. "DZupchGo8Fm", if the link is an Instagram post or reel. */
export const instagramCode = (url: string) => {
  const { src, kind } = embedKind(url);
  return kind === 'instagram' ? src.match(/\/(?:p|reel|tv)\/([\w-]+)/)?.[1] : undefined;
};

/** TikTok covers are saved under "tt-<video id>". */
const TIKTOK_PREFIX = 'tt-';
/** Each TikTok video's original link, by id: TikTok's oEmbed wants the real link. */
const tiktokLinks = new Map<string, string>();

/** The file name a post's cover is saved under, if it is an Instagram post or a TikTok video. */
export const socialCode = (url: string) => {
  const { src, kind } = embedKind(url);
  if (kind === 'tiktok') {
    const id = src.match(/(\d+)$/)?.[1];
    if (!id) return undefined;
    tiktokLinks.set(id, url.split('?')[0]);
    return TIKTOK_PREFIX + id;
  }
  return instagramCode(url);
};

export const socialPlatform = (url: string) => (embedKind(url).kind === 'tiktok' ? 'tiktok' : 'instagram');

/** Videos (reels and every TikTok) get a play button on their tile. */
export const isReel = (url: string) => /\/(reel|tv)\//.test(url) || socialPlatform(url) === 'tiktok';

/** Site-relative path of a post's saved cover. */
export const thumbPath = (code: string) => `/social/${code}.jpg`;

const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&#x2F;/gi, '/').replace(/&quot;/g, '"');

async function get(url: string, ua: string) {
  const res = await fetch(url, {
    headers: { 'user-agent': ua, 'accept-language': 'en-GB,en;q=0.9' },
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res;
}

const shares = new Map<string, Promise<string>>();

/** The real address of an Instagram share link (instagram.com/share/…). Other links, and ones that can't be looked up, come back as they are. */
export function realLink(url: string): Promise<string> {
  if (!/instagram\.com\/share\//.test(url)) return Promise.resolve(url);
  let p = shares.get(url);
  if (!p) {
    p = (async () => {
      for (const ua of [BROWSER_UA, PREVIEW_UA]) {
        try {
          // A login page keeps the post's address in its own, encoded.
          const m = decodeURIComponent((await get(url, ua)).url).match(/\/(p|reel|tv)\/([\w-]+)/);
          if (m) return `https://www.instagram.com/${m[1]}/${m[2]}/`;
        } catch {}
      }
      console.log(`[social-thumbs] ${url}: could not look up this share link`);
      return url;
    })();
    shares.set(url, p);
  }
  return p;
}

/** Candidate image URLs for a post, best first. */
async function findImageUrls(code: string): Promise<string[]> {
  const found: string[] = [];
  try {
    const html = await (await get(`https://www.instagram.com/p/${code}/embed/`, BROWSER_UA)).text();
    for (const tag of html.match(/<img[^>]+EmbeddedMediaImage[^>]*>/g) ?? []) {
      const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
      if (src) found.push(decode(src));
    }
  } catch {}
  if (found.length) return found;
  try {
    const html = await (await get(`https://www.instagram.com/p/${code}/`, PREVIEW_UA)).text();
    const og =
      html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/)?.[1] ??
      html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:image"/)?.[1];
    if (og) found.push(decode(og));
  } catch {}
  return found;
}

/**
 * TikTok's cover for a video. Its oEmbed no longer includes one, so read the video's public
 * page: its data has the portrait cover ("cover", "originCover"); og:image is a wide share card,
 * used only as a last resort.
 */
async function findTiktokImageUrls(id: string): Promise<string[]> {
  const page = tiktokLinks.get(id) ?? `https://www.tiktok.com/@_/video/${id}`;
  const found: string[] = [];
  try {
    const html = await (await get(page, BROWSER_UA)).text();
    for (const field of ['cover', 'originCover', 'dynamicCover']) {
      const raw = html.match(new RegExp(`"${field}":"(https:[^"]+)"`))?.[1];
      if (raw) found.push(JSON.parse(`"${raw}"`));
    }
  } catch {}
  try {
    const html = await (await get(page, PREVIEW_UA)).text();
    const og = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/)?.[1];
    if (og) found.push(decode(og));
  } catch {}
  return [...new Set(found)];
}

/** TikTok covers are often WebP or HEIC; save every cover as a JPEG so the .jpg name is true. */
async function toJpeg(bytes: Uint8Array) {
  try {
    const sharp = (await import('sharp')).default;
    return new Uint8Array(await sharp(bytes).rotate().jpeg({ quality: 82 }).toBuffer());
  } catch {
    return bytes;
  }
}

async function download(code: string): Promise<Uint8Array | null> {
  const tiktok = code.startsWith(TIKTOK_PREFIX);
  const urls = tiktok ? await findTiktokImageUrls(code.slice(TIKTOK_PREFIX.length)) : await findImageUrls(code);
  for (const url of urls) {
    try {
      const res = await get(url, BROWSER_UA);
      if (!res.headers.get('content-type')?.startsWith('image/')) continue;
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (bytes.length > 2_000) return tiktok ? toJpeg(bytes) : bytes;
    } catch {}
  }
  return null;
}

const cache = new Map<string, Promise<Uint8Array | null>>();

/** The cover image for a post, or null if Instagram or TikTok wouldn't give us one. */
export function getThumb(code: string) {
  let p = cache.get(code);
  if (!p) {
    p = download(code).then((bytes) => {
      console.log(`[social-thumbs] ${code}: ${bytes ? `saved (${Math.round(bytes.length / 1024)} KB)` : 'no image, using embed'}`);
      return bytes;
    });
    cache.set(code, p);
  }
  return p;
}
