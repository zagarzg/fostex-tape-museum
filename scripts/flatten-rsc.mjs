// Next 16's static export writes segment payloads as nested folders
// (__next.machines/$d$slug/__PAGE__.txt) while the client router requests the
// flat dotted name (__next.machines.$d$slug.__PAGE__.txt). Plain static hosts
// can't map one to the other, so we write a flat copy next to each folder.
import { readdir, copyFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const root = "out";
let count = 0;

async function walk(dir) {
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    if ((await stat(p)).isDirectory()) {
      if (name.startsWith("__next.")) await flatten(dir, p);
      else await walk(p);
    }
  }
}

async function flatten(parent, top) {
  const files = [];
  const collect = async (d) => {
    for (const n of await readdir(d)) {
      const p = join(d, n);
      if ((await stat(p)).isDirectory()) await collect(p);
      else files.push(p);
    }
  };
  await collect(top);
  for (const f of files) {
    const flat = relative(parent, f).split(sep).join(".");
    await copyFile(f, join(parent, flat));
    count++;
  }
}

await walk(root);
console.log(`flatten-rsc: wrote ${count} flat payload files`);
