import { Jimp } from 'jimp';
import fs from 'node:fs';

const names = ['rift','volt','bastion','bloom','frost','shade'];
const views = ['front','side','back','hero'];
const W = 460, H = 660;

async function sheet(files, cols, out, scale=0.5) {
  const imgs = await Promise.all(files.map(f => Jimp.read(f)));
  const rows = Math.ceil(imgs.length / cols);
  const canvas = new Jimp({ width: W*cols, height: H*rows, color: 0x0b0d12ff });
  imgs.forEach((img, i) => {
    canvas.composite(img, (i % cols) * W, Math.floor(i / cols) * H);
  });
  canvas.resize({ w: Math.round(W*cols*scale), h: Math.round(H*rows*scale) });
  await canvas.write(out);
  console.log(out);
}

const charFiles = [];
for (const n of names) for (const v of views) charFiles.push(`/tmp/preview/${n}_${v}.png`);
await sheet(charFiles, 4, '/tmp/preview/sheet_chars.png', 0.5);
await sheet(names.map(n => `/tmp/preview/${n}_weapon.png`), 3, '/tmp/preview/sheet_weapons.png', 0.6);
