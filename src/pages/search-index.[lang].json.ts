import type { APIRoute, GetStaticPaths } from 'astro';
import { LANGS, type Lang } from '../i18n/types';
import { searchIndex, searchGroups } from '../lib/search';

/** /search-index.es.json and /search-index.en.json, fetched lazily by the command palette. */
export const getStaticPaths: GetStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));

export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as Lang;
  const body = JSON.stringify({ groups: searchGroups(lang), items: searchIndex(lang) });
  return new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
