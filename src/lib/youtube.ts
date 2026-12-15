/**
 * YouTube details fetched once at build time, so videos and playlists can be added
 * with just a link: titles and lengths are filled in automatically.
 * Every lookup fails quietly — a video we can't look up still shows, just without them.
 */
import type { Project } from './projects';

type Video = NonNullable<Project['videos']>[number];

const TIMEOUT = 10_000;
const HEADERS = {
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  'accept-language': 'he-IL,he;q=0.9,en;q=0.8',
  // Skip the EU cookie-consent page.
  cookie: 'CONSENT=YES+cb; SOCS=CAI',
};

const memo = <T>(fn: (key: string) => Promise<T>) => {
  const cache = new Map<string, Promise<T>>();
  return (key: string) => {
    if (!cache.has(key)) cache.set(key, fn(key));
    return cache.get(key)!;
  };
};

async function text(url: string) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT) });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.text();
}

const fmt = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
};

/** The JSON object YouTube embeds in its pages as `var <name> = {...};`. */
function pageData(html: string, name: string): any {
  const start = html.indexOf(`var ${name} = `);
  if (start < 0) return undefined;
  const from = start + `var ${name} = `.length;
  const end = html.indexOf(';</script>', from);
  try {
    return JSON.parse(html.slice(from, end));
  } catch {
    return undefined;
  }
}

function* walk(node: any, key: string): Generator<any> {
  if (!node || typeof node !== 'object') return;
  if (key in node) yield node[key];
  for (const v of Object.values(node)) yield* walk(v, key);
}

/** Title and length of one video. */
export const videoDetails = memo(async (id: string): Promise<{ title?: string; duration?: string }> => {
  try {
    const html = await text(`https://www.youtube.com/watch?v=${id}`);
    const details = pageData(html, 'ytInitialPlayerResponse')?.videoDetails;
    if (details?.title) {
      const secs = Number(details.lengthSeconds);
      return { title: details.title, duration: secs ? fmt(secs) : undefined };
    }
  } catch {}
  try {
    const json = JSON.parse(
      await text(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`),
    );
    return { title: json.title };
  } catch {}
  console.log(`[youtube] ${id}: no details`);
  return {};
});

/** The playlist id from a playlist link (or the id itself). */
export const playlistId = (s: string) => s.match(/[?&]list=([\w-]+)/)?.[1] ?? s.trim();

/** Every video in a playlist, in order. */
export const playlistVideos = memo(async (list: string): Promise<Video[]> => {
  try {
    const data = pageData(await text(`https://www.youtube.com/playlist?list=${list}`), 'ytInitialData');
    const videos: Video[] = [];
    for (const r of walk(data, 'playlistVideoRenderer')) {
      if (!r?.videoId) continue;
      videos.push({
        provider: 'youtube',
        id: r.videoId,
        title: r.title?.runs?.map((x: any) => x.text).join('') ?? r.title?.simpleText,
        duration: r.lengthText?.simpleText,
      });
    }
    if (videos.length) {
      console.log(`[youtube] playlist ${list}: ${videos.length} videos`);
      return videos;
    }
  } catch {}
  // Fallback: the playlist's RSS feed (latest 15 videos, titles only).
  try {
    const xml = await text(`https://www.youtube.com/feeds/videos.xml?playlist_id=${list}`);
    const videos = [...xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>/g)].map(
      (m) => ({ provider: 'youtube' as const, id: m[1], title: decodeXml(m[2]) }),
    );
    console.log(`[youtube] playlist ${list}: ${videos.length} videos (from feed)`);
    return videos;
  } catch {}
  console.log(`[youtube] playlist ${list}: could not read`);
  return [];
});

const decodeXml = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

/**
 * A project's video list: its own videos, then its playlists' videos, without repeats
 * (or the main video), with missing titles and lengths filled in from YouTube.
 */
export async function projectVideos(p: Project): Promise<Video[]> {
  const fromPlaylists = (await Promise.all((p.playlists ?? []).map((l) => playlistVideos(playlistId(l))))).flat();
  const seen = new Set(p.video?.id ? [p.video.id] : []);
  const list = [...(p.videos ?? []), ...fromPlaylists].filter((v) => v.id && !seen.has(v.id) && seen.add(v.id));
  return Promise.all(
    list.map(async (v) => {
      if (v.provider !== 'youtube' || (v.title && v.duration)) return v;
      const d = await videoDetails(v.id);
      return { ...v, title: v.title || d.title, duration: v.duration || d.duration };
    }),
  );
}
