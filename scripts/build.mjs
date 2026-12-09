import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderPage } from "./page.mjs";
import { renderPrivacyPage } from "./privacy-page.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const crypto = globalThis.crypto;

const site = JSON.parse(await readFile(join(root, "data/site.json"), "utf8"));

function statsOf(data) {
  const specialties = [];
  for (const item of data.education) {
    if (item.specialty && !specialties.includes(item.specialty)) specialties.push(item.specialty);
  }
  const courses = data.courses.filter((course) => course.verified && Number.isFinite(course.hours));
  const hours = courses.reduce((sum, course) => sum + course.hours, 0);
  return {
    since: data.person.inMedicineSince,
    specialties,
    specialtyCount: specialties.length,
    courseCount: courses.length,
    hours
  };
}

const stats = statsOf(site);

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

function webpSize(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 ") {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === "VP8X") {
    return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
  }
  return null;
}

const bookSizes = new Map();
for (const book of site.books) {
  const buf = await readFile(join(root, book.image.replace(/^\//, "")));
  const size = webpSize(buf);
  if (!size) throw new Error(`Cannot read size of ${book.image}`);
  bookSizes.set(book.id, size);
}

async function fileHash(rel) {
  const buf = await readFile(join(root, rel));
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("").slice(0, 10);
}

const formsHash = await fileHash("assets/js/forms.js");
const assets = {
  css: `/assets/css/site.css?v=${await fileHash("assets/css/site.css")}`,
  forms: `/assets/js/forms.js?v=${formsHash}`,
  publicJs: `/assets/js/public.js?v=${await fileHash("assets/js/public.js")}`
};

const page = renderPage({ site, stats, bookSizes, assets });

try {
  const privateFields = JSON.parse(await readFile(join(root, "private/sensitive.json"), "utf8"));
  for (const value of Object.values(privateFields)) {
    if (typeof value === "string" && value && page.includes(value)) {
      throw new Error("Public page contains a value from private/sensitive.json");
    }
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
await writeFile(join(root, "index.html"), page);

await writeFile(join(root, "robots.txt"), `User-agent: *
Allow: /

Sitemap: ${site.site.url}/sitemap.xml
`);

await writeFile(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${site.site.url}/</loc>
    <lastmod>${site.site.updated}</lastmod>
  </url>
  <url>
    <loc>${site.site.url}/privacy/</loc>
    <lastmod>${site.site.updated}</lastmod>
  </url>
</urlset>
`);

await mkdir(join(root, "privacy"), { recursive: true });
await writeFile(join(root, "privacy/index.html"), renderPrivacyPage({ site, esc, assets }));

console.log(`Public stats: since ${stats.since}, specialties ${stats.specialtyCount} (${stats.specialties.join(", ")}), courses ${stats.courseCount}, hours ${stats.hours}`);
