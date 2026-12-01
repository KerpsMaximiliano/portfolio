/**
 * Build-time Open Graph images (1200×630 PNG), one per page, rendered with
 * satori from local fonts and converted with sharp. Nothing runs at request
 * time: the output is static files under /og/.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { ogCards, type OgCard } from '../../lib/og';
import { SITE_URL } from '../../config';

const fontDir = join(process.cwd(), 'node_modules/@fontsource/inter-tight/files');
const fonts = Promise.all([
  readFile(join(fontDir, 'inter-tight-latin-500-normal.woff')),
  readFile(join(fontDir, 'inter-tight-latin-700-normal.woff')),
]);

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: Array<Node | string>): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
});

const C = { bg: '#f2f4f8', surface: '#ffffff', ink: '#141821', muted: '#4d5667', accent: '#1f4fd1', glow: '#dfe7fb', good: '#1a7f4b' };
const host = new URL(SITE_URL).host;

/** Plain background with a soft accent glow in a corner and the accent bar on the left (no grid: it banded behind text). */
const frame = (...children: Node[]): Node =>
  h(
    'div',
    {
      width: '100%',
      height: '100%',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '60px 72px 56px',
      background: C.bg,
      backgroundImage: `radial-gradient(circle at 100% 0%, ${C.glow} 0%, ${C.bg} 55%)`,
      color: C.ink,
      fontFamily: 'Inter Tight',
      borderLeft: `16px solid ${C.accent}`,
    },
    ...children,
  );

const mark = h(
  'div',
  { width: 56, height: 56, borderRadius: 14, background: C.ink, color: C.bg, alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700 },
  'MK',
);

const hostLine = h('div', { fontSize: 24, color: C.accent, fontWeight: 700 }, host);

/** Home: availability, name, role and the strongest result; the name appears once. */
const homeCard = (c: OgCard): Node =>
  h(
    'div',
    {
      width: '100%',
      height: '100%',
      flexDirection: 'column',
      gap: 30,
      padding: '56px 72px',
      background: C.bg,
      backgroundImage: `radial-gradient(circle at 100% 0%, ${C.glow} 0%, ${C.bg} 55%)`,
      color: C.ink,
      fontFamily: 'Inter Tight',
      borderLeft: `16px solid ${C.accent}`,
    },
    h(
      'div',
      { alignItems: 'center', gap: 14, fontSize: 24, color: C.muted, fontWeight: 500 },
      h('div', { width: 14, height: 14, borderRadius: 7, background: C.good }),
      c.kicker,
    ),
    h(
      'div',
      { flexDirection: 'column', gap: 10, marginTop: 34 },
      h('div', { fontSize: 88, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }, 'Maximiliano Kerps'),
      h('div', { fontSize: 44, fontWeight: 700, letterSpacing: -1.5, color: C.accent }, c.title),
    ),
    h(
      'div',
      { fontSize: 30, fontWeight: 700, padding: '16px 24px', background: C.surface, borderRadius: 16, borderLeft: `6px solid ${C.good}`, marginTop: 10, alignSelf: 'flex-start' },
      `${c.proof ?? ''}.`,
    ),
    h(
      'div',
      { marginTop: 56, width: 1040, justifyContent: 'space-between', alignItems: 'center' },
      h('div', { fontSize: 24, color: C.muted, fontWeight: 500 }, c.sub),
      hostLine,
    ),
  );

/** Every other page: the name once at the top, then what the page is about. */
const pageCard = (c: OgCard): Node =>
  frame(
    h('div', { alignItems: 'center', gap: 18 }, mark, h('div', { fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }, 'Maximiliano Kerps')),
    h(
      'div',
      { flexDirection: 'column', gap: 18 },
      h('div', { fontSize: 26, color: C.muted, textTransform: 'uppercase', letterSpacing: 3, fontWeight: 500 }, c.kicker),
      h('div', { fontSize: c.title.length > 40 ? 64 : 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02, maxWidth: 1000 }, c.title),
      h('div', { fontSize: 30, color: C.muted, fontWeight: 500, maxWidth: 1000 }, c.sub),
    ),
    hostLine,
  );

const card = (c: OgCard): Node => (c.variant === 'home' ? homeCard(c) : pageCard(c));

// SKIP_OG=1 speeds up local iteration builds (the cards take ~2 minutes).
export const getStaticPaths: GetStaticPaths = () =>
  process.env.SKIP_OG ? [] : [...ogCards.values()].map((c) => ({ params: { key: c.key }, props: { card: c } }));

export const GET: APIRoute = async ({ props }) => {
  const [regular, bold] = await fonts;
  const svg = await satori(card((props as { card: OgCard }).card) as never, {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Inter Tight', data: regular, weight: 500, style: 'normal' },
      { name: 'Inter Tight', data: bold, weight: 700, style: 'normal' },
    ],
  });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
