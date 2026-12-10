// Builds src/ into dist/: minifies CSS and JS, gives each asset a content-hashed
// name under /assets/ (cached for a year by src/_headers), and rewrites the
// references in index.html and app.js to point at the hashed files.
import { transform } from "esbuild";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";

const SRC = "src";
const OUT = "dist";

const read = (name) => readFile(`${SRC}/${name}`, "utf8");
const hash = (text) => createHash("sha256").update(text).digest("hex").slice(0, 10);
const minify = async (code, loader) =>
  (await transform(code, { loader, minify: true, legalComments: "none" })).code;

function replaceOnce(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`${where}: expected 1 "${from}", found ${n}`);
  return text.replace(from, () => to);
}

async function emit(name, text) {
  const dot = name.lastIndexOf(".");
  const file = `assets/${name.slice(0, dot)}.${hash(text)}${name.slice(dot)}`;
  await writeFile(`${OUT}/${file}`, text);
  console.log(`  ${file}  ${(text.length / 1024).toFixed(0)} KiB`);
  return file; // relative, so the site also works under a sub-path (GitHub Pages /learnapp/)
}

await rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}/assets`, { recursive: true });

const prep = await emit("prep-data.json", JSON.stringify(JSON.parse(await read("prep-data.json"))));
const app = replaceOnce(await read("app.js"), `"prep-data.json"`, JSON.stringify(prep), "app.js");

const css = await emit("styles.css", await minify(await read("styles.css"), "css"));
const content = await emit("content.js", await minify(await read("content.js"), "js"));
const appJs = await emit("app.js", await minify(app, "js"));

let html = await read("index.html");
html = replaceOnce(html, `href="styles.css"`, `href="${css}"`, "index.html");
html = replaceOnce(html, `src="content.js"`, `src="${content}"`, "index.html");
html = replaceOnce(html, `src="app.js"`, `src="${appJs}"`, "index.html");
await writeFile(`${OUT}/index.html`, html);
await copyFile(`${SRC}/_headers`, `${OUT}/_headers`);
console.log(`Built ${OUT}/`);
