import { readFile, writeFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(await readFile(join(root, "data/site.json"), "utf8"));
const person = site.person;
const contacts = site.contacts;
const outDir = join(root, "files");
const outPdf = join(outDir, "imamgayazova-kardiolog-rezume.pdf");
const htmlPath = join("/tmp", "imamgayazova-resume.html");

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

const blob = JSON.stringify(site);
const methods = [
  ["ЭКГ", /ЭКГ/],
  ["Холтер", /холтер/i],
  ["СМАД", /СМАД/],
  ["ЭхоКГ", /ЭхоКГ|эхокардиограф/i],
  ["УЗИ", /УЗИ/]
].filter(([, pattern]) => pattern.test(blob)).map(([name]) => name);

const timeline = (site.timeline || []).filter((item) => item.id !== "accreditation" && !/аккредит/i.test(item.text || ""));
const accreditation = site.accreditation?.items || [];

const summary = [
  "Врач-кардиолог, терапевт, функциональная диагностика.",
  `${person.patients}: ${person.practice.charAt(0).toLowerCase()}${person.practice.slice(1)}.`,
  `В медицине с ${person.inMedicineSince} года.`
].join(" ");

const contactBits = [
  contacts.phone,
  contacts.email,
  contacts.telegram ? `Telegram ${contacts.telegram}` : "",
  contacts.whatsapp ? `WhatsApp ${contacts.whatsapp}` : "",
  site.site.url.replace(/^https:\/\//, "")
].filter(Boolean);

const logo = await readFile(join(root, "favicon.svg"), "utf8");
const fontRegular = join(root, "scripts/fonts/PTSans-Regular.ttf");
const fontBold = join(root, "scripts/fonts/PTSans-Bold.ttf");

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<title>${esc(person.fullName)} — резюме</title>
<style>
@font-face { font-family: Resume; font-weight: 400; src: url("file://${fontRegular}") format("truetype"); }
@font-face { font-family: Resume; font-weight: 700; src: url("file://${fontBold}") format("truetype"); }
@page { size: A4; margin: 12mm 14mm 14mm; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; color: #1c2430; background: #fff; font-family: Resume, sans-serif; font-size: 10.5pt; line-height: 1.4; }
.band { height: 6px; background: #0b3a5b; margin: -12mm -14mm 8mm; }
.head { display: flex; gap: 10px; align-items: center; }
.mark { width: 36px; height: 36px; flex: none; }
.mark svg { width: 36px; height: 36px; display: block; }
h1 { margin: 0; color: #0b3a5b; font-size: 18pt; font-weight: 700; line-height: 1.1; }
.role { margin: 2px 0 0; color: #0b3a5b; font-weight: 700; }
.contacts { margin: 6px 0 0; color: #4e5963; }
.contacts span { white-space: nowrap; }
h2 { margin: 12px 0 4px; color: #0b3a5b; font-size: 12pt; font-weight: 700; border-bottom: 1px solid #d5e0e6; padding-bottom: 2px; }
p { margin: 0 0 4px; }
.pills { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.pill { border: 1px solid #0b3a5b; color: #0b3a5b; border-radius: 999px; padding: 2px 8px; font-weight: 700; font-size: 9.5pt; }
.acc { margin: 2px 0; }
.acc b { color: #0b3a5b; }
.timeline { columns: 2; column-gap: 16px; margin: 4px 0 0; }
.tl { break-inside: avoid; display: grid; grid-template-columns: 92px 1fr; gap: 6px; margin: 0 0 5px; }
.year { white-space: nowrap; }
.year { color: #0b3a5b; font-weight: 700; }
</style>
</head>
<body>
<div class="band"></div>
<header class="head">
  <div class="mark">${logo}</div>
  <div>
    <h1>${esc(person.fullName)}</h1>
    <p class="role">Врач-кардиолог, терапевт, функциональная диагностика</p>
    <p class="contacts">${contactBits.map((bit) => `<span>${esc(bit)}</span>`).join(" · ")}</p>
  </div>
</header>
<h2>О враче</h2>
<p>${esc(summary)}</p>
<h2>Методы</h2>
<div class="pills">${methods.map((item) => `<span class="pill">${esc(item)}</span>`).join("")}</div>
<h2>Аккредитация</h2>
${accreditation.map((item) => {
  const when = [item.obtained ? `с ${item.obtained} года` : "", item.validUntil ? `до ${item.validUntil} года` : ""].filter(Boolean).join(", ");
  return `<p class="acc"><b>${esc(item.specialty)}</b> — действует${when ? `, ${esc(when)}` : ""}</p>`;
}).join("")}
<h2>Образование и опыт</h2>
<div class="timeline">
${timeline.map((item) => `<div class="tl"><div class="year">${esc(item.year)}</div><div>${esc(item.text)}</div></div>`).join("")}
</div>
</body>
</html>`;

await mkdir(outDir, { recursive: true });
await writeFile(htmlPath, html);

await new Promise((resolve, reject) => {
  const chrome = spawn("google-chrome", [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--remote-debugging-port=0",
    `--user-data-dir=/tmp/resume-chrome-${process.pid}`,
    "--no-pdf-header-footer",
    `--print-to-pdf=${outPdf}`,
    `file://${htmlPath}`
  ], { stdio: ["ignore", "pipe", "pipe"] });
  const timer = setTimeout(() => chrome.kill("SIGKILL"), 25000);
  let err = "";
  const written = new Promise((done) => {
    chrome.stderr.on("data", (chunk) => {
      err += chunk;
      if (err.includes("bytes written to file")) done();
    });
  });
  chrome.on("error", reject);
  chrome.on("close", async (code) => {
    clearTimeout(timer);
    const pdf = await readFile(outPdf).catch(() => Buffer.alloc(0));
    if (pdf.includes(Buffer.from("%%EOF"))) resolve();
    else reject(new Error(`chrome exit ${code}\n${err.slice(-800)}`));
  });
  written.then(() => chrome.kill("SIGTERM"));
});

console.log(`resume pdf: ${outPdf}`);
