/**
 * Raster icons from the "MK" monogram of public/favicon.svg, drawn with the
 * site's font (satori turns the text into paths, so the result does not
 * depend on the fonts of the machine running it):
 *
 * - public/favicon.ico            32 px (a PNG inside an ICO container), for
 *                                 crawlers and apps that request /favicon.ico
 * - public/apple-touch-icon.png  180 px, iOS home screen and link previews
 * - public/icons/icon-192.png    web app manifest
 * - public/icons/icon-512.png    web app manifest
 * - public/icons/maskable-512.png  manifest, "maskable": the mark inside the
 *                                 central safe zone, the color to the edges
 *
 * The output is committed; run `npm run icons` after changing the mark.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import sharp from 'sharp';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const font = await readFile(root('node_modules/@fontsource/inter-tight/files/inter-tight-latin-700-normal.woff'));

const BG = '#17181c';
const INK = '#f6f4ef';

/**
 * The monogram on a square canvas. `inset` is the share of the side kept
 * around the tile (maskable icons); `radius` rounds the tile itself.
 */
const svg = (size, { radius, inset = 0, fullBleed = false }) => {
  const tile = Math.round(size * (1 - inset * 2));
  return satori(
    {
      type: 'div',
      props: {
        style: {
          display: 'flex',
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
          background: fullBleed ? BG : 'transparent',
        },
        children: {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              width: tile,
              height: tile,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radius * tile,
              background: BG,
              color: INK,
              fontFamily: 'Inter Tight',
              fontWeight: 700,
              fontSize: tile * 0.42,
              letterSpacing: -tile * 0.01,
            },
            children: 'MK',
          },
        },
      },
    },
    { width: size, height: size, fonts: [{ name: 'Inter Tight', data: font, weight: 700, style: 'normal' }] },
  );
};

const png = async (size, opts) => sharp(Buffer.from(await svg(size, opts))).png({ compressionLevel: 9 }).toBuffer();

/** An ICO file holding one PNG image (supported by every browser since IE Vista era). */
const ico = (image, size) => {
  const header = Buffer.alloc(6 + 16);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(size, 6); // width
  header.writeUInt8(size, 7); // height
  header.writeUInt8(0, 8); // no palette
  header.writeUInt8(0, 9); // reserved
  header.writeUInt16LE(1, 10); // color planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(image.length, 14); // image size
  header.writeUInt32LE(6 + 16, 18); // image offset
  return Buffer.concat([header, image]);
};

await mkdir(root('public/icons'), { recursive: true });
const outputs = [
  ['public/favicon.ico', ico(await png(32, { radius: 0.22 }), 32)],
  // iOS rounds the corners itself and shows transparency as black: full bleed.
  ['public/apple-touch-icon.png', await png(180, { radius: 0, fullBleed: true })],
  ['public/icons/icon-192.png', await png(192, { radius: 0.22 })],
  ['public/icons/icon-512.png', await png(512, { radius: 0.22 })],
  // Maskable: launchers crop to any shape inside the central 80%.
  ['public/icons/maskable-512.png', await png(512, { radius: 0, inset: 0.1, fullBleed: true })],
];
for (const [path, data] of outputs) {
  await writeFile(root(path), data);
  console.log(`${path}: ${data.length} bytes`);
}
