import type { APIRoute } from 'astro';
import { siteDaten } from './lib/site';

export const GET: APIRoute = async () => {
  const site = await siteDaten();
  const body = site.noindex ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
