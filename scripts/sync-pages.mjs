import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

await rm(path.join(root, "assets"), { recursive: true, force: true });
await rm(path.join(root, "images"), { recursive: true, force: true });
await mkdir(path.join(root, "assets"), { recursive: true });
await cp(path.join(dist, "assets"), path.join(root, "assets"), { recursive: true });
await cp(path.join(dist, "images"), path.join(root, "images"), { recursive: true });
await writeFile(path.join(root, "index.html"), await readFile(path.join(dist, "index.html")));
await cp(path.join(dist, "ft.jpeg"), path.join(root, "ft.jpeg"));
await cp(path.join(dist, "contact.vcf"), path.join(root, "contact.vcf"));
console.log("GitHub Pages files synced to repository root.");
