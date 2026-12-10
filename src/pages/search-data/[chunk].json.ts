import type { APIRoute, GetStaticPaths } from 'astro';
import { checkerDataChunks } from '../../lib/checker-search-data';

export const getStaticPaths = (() =>
  [...checkerDataChunks.keys()].map((chunk) => ({ params: { chunk } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const body = checkerDataChunks.get(params.chunk ?? '');
  if (body === undefined) return new Response(null, { status: 404 });

  return new Response(body, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
};
