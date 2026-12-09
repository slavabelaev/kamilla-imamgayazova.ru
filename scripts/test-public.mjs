import { readFile } from "node:fs/promises";

const index = await readFile(new URL("../index.html", import.meta.url), "utf8");
const privacy = await readFile(new URL("../privacy/index.html", import.meta.url), "utf8");
const robots = await readFile(new URL("../robots.txt", import.meta.url), "utf8");
const iconLinks = (html) => html.includes('rel="icon" href="/favicon.svg"')
  && html.includes('rel="icon" href="/assets/img/favicon-32.png"')
  && html.includes('rel="apple-touch-icon" href="/assets/img/apple-touch.png"');
const cname = (await readFile(new URL("../CNAME", import.meta.url), "utf8")).trim();

const need = [
  ["title", index.includes("<title>")],
  ["book cta", index.includes("Записаться")],
  ["telegram icon", index.includes('aria-label="Написать в Telegram"') && index.includes("icon-btn-tg")],
  ["whatsapp icon", index.includes('aria-label="Написать в WhatsApp"') && index.includes("icon-btn-wa") && index.includes('href="https://wa.me/79991321509"')],
  ["phone icon", index.includes('aria-label="Позвонить"') && index.includes("icon-btn-phone")],
  ["patient form", index.includes('data-form="patient"')],
  ["job form", index.includes('data-form="job"') && index.includes("Предложение о работе — сайт") && index.includes("Имя контактного лица") && index.includes("Организация / клиника")],
  ["resume footer", index.includes('href="/files/imamgayazova-kardiolog-rezume.pdf"') && index.includes('target="_blank"') && index.includes('rel="noopener"') && index.includes(">Резюме<") && !index.includes("download=") && !index.includes('id="employers"') && !index.includes(">Для работодателей<") && !index.includes(">Скачать резюме<") && !index.includes("#employers") && !index.includes("У меня есть код") && !index.includes("/hr/") && !index.includes("gate-sheet") && !privacy.includes("закрытом разделе") && !robots.includes("/hr/")],
  ["no footer resume", !index.includes("Скачать резюме (PDF)") && !privacy.includes("Скачать резюме (PDF)")],
  ["form tabs", index.includes(">Пациентам<") && index.includes(">Работодателям<")],
  ["documents nav", index.includes('href="#documents"') && index.includes(">Документы<") && index.indexOf('href="#documents"') < index.indexOf('href="#path"') && index.indexOf('href="#studies"') < index.indexOf('href="#documents"')],
  ["honeypot", index.includes('name="_honey"')],
  ["no workplace label", !index.includes("Место работы")],
  ["privacy policy", privacy.includes("Политика обработки персональных данных") && privacy.includes('id="consent"') && privacy.includes("Редакция от 8 декабря 2026") && privacy.includes("formsubmit.co") && privacy.includes("GitHub Pages") && !privacy.toLowerCase().includes("чер" + "новик") && !index.toLowerCase().includes("чер" + "новик") && index.includes('href="/privacy/#consent"') && index.includes('type="checkbox" name="consent"') && !index.includes('name="consent" value="да" checked')],
  ["library slider", index.includes('class="slider library-slider"') && index.includes('role="region"') && index.includes('aria-label="Библиотека"') && index.includes('tabindex="0"') && index.includes('class="book"')],
  ["timeline 2021", (index.match(/<p class="tl-year">2021<\/p>/g) || []).length === 1 && index.includes('class="tl-list"') && index.includes("Ординатура по терапии") && index.includes("красной зоне") && index.includes("504 часа") && index.includes("МЕДТРЕЙН") && index.includes("Опыт работы с тяжёлыми пациентами") && index.includes("сама объясняю результат") && index.includes("Призвание") && index.includes(">2018<") && index.includes("РМАНПО") && !index.includes("4 месяца")],
  ["cname", cname.length > 0],
  ["no contraindication notice", !index.includes("Имеются противопоказания") && !index.includes("необходима консультация специалиста")],
  ["no urgent block", !index.includes("Когда звонить 103") && !index.includes("class=\"notice\"") && !index.includes("Боль в груди, которая не проходит") && index.includes("Как проходит запись и приём") && index.includes("При неотложном состоянии звоните 103 или 112")],
  ["asset versions", index.includes("/assets/css/site.css?v=") && index.includes("/assets/js/public.js?v=") && index.includes("/assets/js/forms.js?v=") && privacy.includes("/assets/css/site.css?v=")],
  ["timeline", index.includes("class=\"timeline\"") && index.includes("Сейчас")],
  ["patient caption", index.includes("Кардиология — мой осознанный выбор ещё со студенчества.")],
  ["research point", index.includes("Младший научный сотрудник отдела профилактики когнитивных и психоэмоциональных нарушений")],
  ["research patient", index.includes("Вела научную работу: изучала, как тревога, депрессия и астения влияют")],
  ["no orcid", !index.includes("ORCID") && !index.includes("0000-0002")],
  ["no sputnik", !/спутник/i.test(index)],
  ["about", index.includes("Я выросла в семье врачей")],
  ["online", index.includes("Онлайн-консультация")],
  ["docs", index.includes('id="documents"') && index.includes("Оригиналы документов предъявляются по запросу") && !index.includes("на приёме или работодателю") && index.includes('class="slider doc-slider"') && index.includes("slider-track doc-track") && index.includes('aria-label="Документы"') && index.includes("data-prev") && index.includes("data-next") && index.includes('class="doc-item"') && index.includes('id="doc-sheet"') && index.includes('aria-modal="true"') && index.includes("Диплом об окончании ординатуры (с приложением)") && index.includes("Клиническая эхокардиография") && index.includes("Дифференциальный диагноз при широких тахикардиях") && index.includes("коронавирусной инфекции COVID-19") && index.includes("Благодарственное письмо") && index.includes("Всероссийская студенческая олимпиада по хирургии с международным участием") && index.includes(">Диплом<") && index.includes(">Удостоверение ПК<") && index.includes(">2021<")],
  ["document order", (() => {
    const block = index.slice(index.indexOf('id="documents"'), index.indexOf('id="path"'));
    const seq = ["Аккредитация специалиста", "Ультразвуковая диагностика", "Клиническая эхокардиография", "«Кардиология»", "Цифровой госпиталь", "оценочных процедур", "тахикардиях", "авиационной и космической", "МЕДТРЕЙН", "ординатуры", "ритма и проводимости", "COVID-19", "табака", "врач-лечебник", "олимпиада", "Doctor Update"];
    const at = seq.map((text) => block.indexOf(text));
    return at.every((pos, i) => pos >= 0 && (i === 0 || pos > at[i - 1]));
  })()],
  ["no document scans", !index.includes("/assets/img/docs/") && !index.includes("doc-dialog") && !index.includes("data-doc=") && !index.includes("doc-note")],
  ["no appendix", !index.includes("prilozhenie")],
  ["no olympiad timeline", !index.includes("Благодарность за участие в олимпиаде")],
  ["no accreditation timeline", !index.includes(">Аккредитация</p>") && !/<ol class="timeline">[\s\S]*?<\/ol>/.exec(index)[0].toLowerCase().includes("аккредит")],
  ["accreditation block", index.includes('id="accreditation"') && index.includes("Функциональная диагностика") && index.includes("до 2031 года") && index.includes("до 2027 года") && !index.includes("получена в") && !index.includes("Сейчас действует по этим специальностям")],
  ["no hero accreditation badge", !index.includes("accred-badge") && !index.includes("Аккредитация действует")],
  ["olympiad document stays", index.includes("олимпиада по хирургии с международным участием")],
  ["brand mark", index.includes('class="brand-mark"') && privacy.includes('class="brand-mark"')],
  ["icons on pages", iconLinks(index) && iconLinks(privacy)]
];
const bad = need.filter(([, ok]) => !ok).map(([name]) => name);
if (bad.length) {
  console.error(bad.join(", "));
  process.exit(1);
}

try {
  const notes = JSON.parse(await readFile(new URL("../private/employer-timeline.json", import.meta.url), "utf8"));
  for (const value of Object.values(notes)) {
    if (value && index.includes(value)) {
      console.error("employer caption is on the public page");
      process.exit(1);
    }
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
try {
  const papers = JSON.parse(await readFile(new URL("../private/publications.json", import.meta.url), "utf8"));
  for (const paper of papers) {
    if (index.includes(paper.title) || index.includes(paper.url)) {
      console.error("publication is on the public page");
      process.exit(1);
    }
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
console.log("public checks ok");
