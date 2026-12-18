// Builds the web cut-outs from source-images/cutouts/*.png (background already
// removed, see README) into transparent WebP files, and writes their sizes to
// src/data/cutout-sizes.json. Re-run with `npm run images`.
import sharp from "sharp";
import { mkdir, readdir, writeFile } from "node:fs/promises";

const srcDir = "source-images/cutouts";
const out = "public/images/cutouts";
await mkdir(out, { recursive: true });

const sizes = {};
for (const file of (await readdir(srcDir)).filter((f) => f.endsWith(".png")).sort()) {
  const slug = file.replace(/\.png$/, "");
  const meta = await sharp(`${srcDir}/${file}`).metadata();
  const widths = [...new Set([800, 1400, Math.min(meta.width, 2000)].filter((w) => w <= meta.width))];
  if (!widths.length) widths.push(meta.width);
  for (const w of widths) {
    await sharp(`${srcDir}/${file}`)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 82, alphaQuality: 90, effort: 5 })
      .toFile(`${out}/${slug}-${w}.webp`);
  }
  sizes[slug] = { width: meta.width, height: meta.height, widths };
  console.log("built", slug, meta.width, meta.height);
}
await writeFile("src/data/cutout-sizes.json", JSON.stringify(sizes, null, 2) + "\n");

// Film grain: a small tile of random luminance noise, overlaid at low opacity.
{
  const size = 192;
  const buf = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = Math.floor(Math.random() * 256);
    buf[i * 4] = v; buf[i * 4 + 1] = v; buf[i * 4 + 2] = v; buf[i * 4 + 3] = 255;
  }
  await sharp(buf, { raw: { width: size, height: size, channels: 4 } }).png({ compressionLevel: 9 }).toFile("public/images/grain.png");
  console.log("built grain");
}
