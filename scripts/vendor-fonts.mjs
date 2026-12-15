import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const fonts = {
  'bodoni-moda-italic.woff2': 'https://fonts.gstatic.com/s/bodonimoda/v28/aFTB7PxzY382XsXX63LUYJSPUqb0qojSAq1rZLktbNxSXgM.woff2',
  'bodoni-moda-regular.woff2': 'https://fonts.gstatic.com/s/bodonimoda/v28/aFTQ7PxzY382XsXX63LUYJSKSKg.woff2',
  'cormorant-garamond-italic.woff2': 'https://fonts.gstatic.com/s/cormorantgaramond/v21/co3ZmX5slCNuHLi8bLeY9MK7whWMhyjYrEtImSo.woff2',
  'cormorant-garamond-regular.woff2': 'https://fonts.gstatic.com/s/cormorantgaramond/v21/co3bmX5slCNuHLi8bLeY9MK7whWMhyjYqXtK.woff2',
  'dm-sans-regular.woff2': 'https://fonts.gstatic.com/s/dmsans/v17/rP2Hp2ywxg089UriCZOIHQ.woff2',
  'dm-serif-display-italic.woff2': 'https://fonts.gstatic.com/s/dmserifdisplay/v17/-nFhOHM81r4j6k0gjAW3mujVU2B2G_VB0PD2.woff2',
  'dm-serif-display-regular.woff2': 'https://fonts.gstatic.com/s/dmserifdisplay/v17/-nFnOHM81r4j6k0gjAW3mujVU2B2G_Bx0g.woff2',
  'fraunces-italic.woff2': 'https://fonts.gstatic.com/s/fraunces/v40/6NUs8FyLNQOQZAnv9ZwNjucMHVn85Ni7emAe9lKqZTnbB-gzTK0K1ChJdt9hFwpX9W37ll9_mv0iQg.woff2',
  'fraunces-regular.woff2': 'https://fonts.gstatic.com/s/fraunces/v40/6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxC9TeA.woff2',
  'instrument-serif-italic.woff2': 'https://fonts.gstatic.com/s/instrumentserif/v5/jizHRFtNs2ka5fXjeivQ4LroWlx-6zAjjH7M.woff2',
  'instrument-serif-regular.woff2': 'https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-6zUTjg.woff2',
  'outfit-regular.woff2': 'https://fonts.gstatic.com/s/outfit/v15/QGYvz_MVcBeNP4NJtEtq.woff2',
  'pinyon-script-regular.woff2': 'https://fonts.gstatic.com/s/pinyonscript/v24/6xKpdSJbL9-e9LuoeQiDRQR8WOXaOg.woff2',
  'playfair-display-italic.woff2': 'https://fonts.gstatic.com/s/playfairdisplay/v40/nuFkD-vYSZviVYUb_rj3ij__anPXDTnogkk7.woff2',
  'playfair-display-regular.woff2': 'https://fonts.gstatic.com/s/playfairdisplay/v40/nuFiD-vYSZviVYUb_rj3ij__anPXDTzYgA.woff2',
};
const licenses = ['bodonimoda', 'cormorantgaramond', 'dmsans', 'dmserifdisplay', 'fraunces', 'instrumentserif', 'outfit', 'pinyonscript', 'playfairdisplay'];
const dir = resolve('public/fonts');
await mkdir(dir, { recursive: true });
for (const [name, url] of Object.entries(fonts)) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Font download failed (${response.status}): ${name}`);
  await writeFile(resolve(dir, name), new Uint8Array(await response.arrayBuffer()));
}
for (const family of licenses) {
  const response = await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${family}/OFL.txt`);
  if (!response.ok) throw new Error(`License download failed (${response.status}): ${family}`);
  await writeFile(resolve(dir, `OFL-${family}.txt`), await response.text(), 'utf8');
}
console.log(`Vendored ${Object.keys(fonts).length} font files and ${licenses.length} OFL licenses in public/fonts.`);
