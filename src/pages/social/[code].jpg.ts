/** Saved copies of Instagram post covers (see lib/social-thumbs.ts). Built as static files. */
import type { APIRoute, GetStaticPaths } from 'astro';
import { projects } from '../../lib/projects';
import { getThumb, instagramCode } from '../../lib/social-thumbs';

export const getStaticPaths = (async () => {
  const codes = new Set(
    projects.flatMap((p) => (p.embeds ?? []).map((e) => instagramCode(typeof e === 'string' ? e : e.url))),
  );
  codes.delete(undefined);
  const found = await Promise.all([...codes].map(async (code) => ({ code: code!, bytes: await getThumb(code!) })));
  return found.filter((f) => f.bytes).map(({ code, bytes }) => ({ params: { code }, props: { bytes } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(props.bytes as Uint8Array, { headers: { 'content-type': 'image/jpeg' } });
