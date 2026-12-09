import { readdir, readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { execFileSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;
const textExt = new Set([".md", ".html", ".js", ".mjs", ".cjs", ".css", ".json", ".yml", ".yaml", ".txt", ".svg", ".xml"]);
const skipText = new Set([
  "package-lock.json"
]);
const publicPdfs = new Set([
  "files/imamgayazova-kardiolog-rezume.pdf"
]);

function tracked() {
  return execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "buffer" })
    .toString("utf8")
    .split("\0")
    .filter(Boolean);
}

function looksLikeCode(token) {
  if (token.length < 20) return false;
  if (/^[0-9a-f]{40}$/i.test(token) || /^[0-9a-f]{64}$/i.test(token)) return false;
  if (!/[a-z]/i.test(token) || !/\d/.test(token)) return false;
  if (token.includes("-")) {
    const segments = token.split("-");
    if (segments.some((part) => part.length >= 7 && /^[a-z]+$/i.test(part))) return false;
  }
  if (new Set(token).size < 12) return false;
  return true;
}

const failures = [];
const files = tracked();

for (const file of files) {
  if (file.startsWith("private/") || file.includes("/private/") || file.endsWith(".env") || file.includes("access-codes")) {
    failures.push(`${file}: private or secret file is tracked`);
  }
  if (file.startsWith("hr/") || file.startsWith("assets/hr/") || file.startsWith("assets/img/docs/") || file === "assets/js/hr.js" || file === "assets/js/vault.js" || file === "assets/css/hr.css") {
    failures.push(`${file}: employer or document file is tracked`);
  }
}

let markers = [];
try {
  const sensitive = JSON.parse(await readFile(join(root, "private/sensitive.json"), "utf8"));
  markers = Object.values(sensitive).filter((value) => typeof value === "string" && value.length >= 6);
} catch {
  markers = [];
}

for (const file of files) {
  let buf;
  try {
    buf = await readFile(join(root, file));
  } catch {
    continue;
  }
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8;
  const pdf = buf.subarray(0, 5).toString("ascii") === "%PDF-";
  if (pdf && !publicPdfs.has(file)) failures.push(`${file}: plaintext PDF`);
  if (jpeg && file !== "assets/img/og.jpg") failures.push(`${file}: plaintext JPEG`);
  if (!textExt.has(extname(file)) || skipText.has(file)) continue;
  const text = buf.toString("utf8");
  if (/дата рождения[^\n]{0,80}\d{4}/i.test(text)) failures.push(`${file}: birth date wording`);
  for (const marker of markers) {
    if (text.includes(marker)) failures.push(`${file}: private marker`);
  }
  for (const match of text.matchAll(/(^|[^A-Za-z0-9])([A-Za-z0-9][A-Za-z0-9_-]{19,})(?![A-Za-z0-9])/g)) {
    const token = match[2];
    const at = match.index + match[1].length;
    const around = text.slice(Math.max(0, at - 12), at);
    if (around.includes("://") || around.includes("www.")) continue;
    if (looksLikeCode(token)) failures.push(`${file}: string looks like an access code`);
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`privacy check ok (${files.length} tracked files)`);
