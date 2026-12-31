/** Saved copies of Instagram and TikTok covers (see lib/social-thumbs.ts). Built as static files. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { projects } from '../../lib/projects';
import { getThumb, realLink, socialCode } from '../../lib/social-thumbs';

export const getStaticPaths = (async () => {
  const links = projects.flatMap((p) => (p.embeds ?? []).map((e) => realLink(typeof e === 'string' ? e : e.url)));
  const codes = new Set((await Promise.all(links)).map(socialCode));
  codes.delete(undefined);
  const found = await Promise.all([...codes].map(async (code) => ({ code: code!, bytes: await getThumb(code!) })));
  return found.filter((f) => f.bytes).map(({ code, bytes }) => ({ params: { code }, props: { bytes } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(props.bytes as Uint8Array, { headers: { 'content-type': 'image/jpeg' } });
