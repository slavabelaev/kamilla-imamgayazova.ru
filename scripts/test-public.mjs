import { readFile } from "node:fs/promises";

const index = await readFile(new URL("../index.html", import.meta.url), "utf8");
const site = JSON.parse(await readFile(new URL("../data/site.json", import.meta.url), "utf8"));
const css = await readFile(new URL("../assets/css/site.css", import.meta.url), "utf8");
const formsJs = await readFile(new URL("../assets/js/forms.js", import.meta.url), "utf8");
const desktopCss = css.slice(css.indexOf("@media (min-width: 1024px)"));
const beforeDesktopCss = css.slice(0, css.indexOf("@media (min-width: 1024px)"));
const privacy = await readFile(new URL("../privacy/index.html", import.meta.url), "utf8");
const robots = await readFile(new URL("../robots.txt", import.meta.url), "utf8");
const sitemap = await readFile(new URL("../sitemap.xml", import.meta.url), "utf8");
const iconLinks = (html) => html.includes('rel="icon" href="/favicon.svg"')
  && html.includes('rel="icon" href="/assets/img/favicon-32.png"')
  && html.includes('rel="apple-touch-icon" href="/assets/img/apple-touch.png"');
const cname = (await readFile(new URL("../CNAME", import.meta.url), "utf8")).trim();

const need = [
  ["title", index.includes("<title>")],
  ["book cta", index.includes(">Позвонить<") && index.includes('href="tel:+79991321509"') && !index.includes("Записаться") && !index.includes("icon-btn-phone")],
  ["telegram icon", index.includes('aria-label="Написать в Telegram"') && index.includes("icon-btn-tg")],
  ["whatsapp icon", index.includes('aria-label="Написать в WhatsApp"') && index.includes("icon-btn-wa") && index.includes('href="https://wa.me/79991321509"')],
  ["email icon", index.includes('aria-label="Написать на почту"') && index.includes("icon-btn-mail") && index.includes('href="mailto:ima-kamilla2@yandex.ru"') && css.includes(".icon-btn-mail { background: #E66C12; color: #fff; }") && css.includes(".icon-btn-mail:hover,\n.icon-btn-mail:focus-visible { background: #C65E10; color: #fff; }") && css.includes(".icon-btn-tg { background: #2AABEE; }") && css.includes(".icon-btn-wa { background: #25D366; }") && !css.includes(".icon-btn-mail { background: var(--blue)")],
  ["forms off", site.features?.forms === false && !index.includes("forms.js") && !index.includes("data-form=") && !index.includes("formsubmit.co") && !index.includes('name="_honey"') && !index.includes(">Пациентам<") && !index.includes(">Работодателям<") && !index.includes("Заявка отправлена")],
  ["form code kept", formsJs.includes("AbortController") && formsJs.includes("data-form")],
  ["no resume", !index.includes("imamgayazova-kardiolog-rezume.pdf") && !index.includes(">Резюме<") && !index.includes("Скачать резюме") && !privacy.includes("rezume") && !privacy.includes(">Резюме<") && !robots.includes("rezume") && !sitemap.includes("rezume") && !index.includes('id="employers"') && !index.includes(">Для работодателей<") && !index.includes("#employers") && !index.includes("У меня есть код") && !index.includes("/hr/") && !index.includes("gate-sheet") && !privacy.includes("закрытом разделе") && !robots.includes("/hr/") && (() => {
    const footer = index.slice(index.indexOf('class="site-footer"'), index.indexOf("</footer>"));
    return footer.includes("© 2026 ") && footer.includes('href="/privacy/">Персональные данные</a>') && footer.split('class="sep" aria-hidden="true">·</span>').length === 2 && !footer.includes(" · ");
  })()],
  ["contacts nav", index.includes('href="#contacts"') && index.includes(">Контакты<") && index.includes('id="contacts"') && index.includes('id="ask"') && index.includes("При неотложном состоянии звоните 103 или 112.")],
  ["documents nav", index.includes('href="#documents"') && index.includes(">Документы<") && index.indexOf('href="#care"') < index.indexOf('href="#documents"') && index.indexOf('href="#documents"') < index.indexOf('href="#path"') && index.includes('href="#care">Чем помогу</a>') && !index.includes(">Исследования</a>") && !index.includes("<h2>Исследования</h2>")],
  ["merged care", index.includes('id="care"') && index.includes('<h2 id="studies">Чем помогу</h2>') && index.includes(">Консультация</h3>") && index.includes(">Онлайн-консультация</h3>") && !index.includes(">Эхокардиография</h3>") && !index.includes(">ЭКГ и холтер</h3>") && index.includes('class="fold study"') && index.includes("Как подготовиться.") && index.includes("Сколько длится.") && index.includes("Что взять.") && !index.includes("Что взять с собой.") && !index.includes("Кому и зачем.") && index.includes("Файл записи отправьте в Telegram или WhatsApp после того, как договоримся о расшифровке.") && index.includes("На сайт медицинские файлы не прикладывайте.") && !index.includes("В форму на сайте") && index.includes("Назначают при боли в груди, перебоях, сердцебиении, одышке, обмороках, для контроля давления и перед некоторыми операциями.") && !index.includes("Нужна ли она вам, решает врач.") && !index.includes("общие сведения о подготовке") && !("disclaimer" in site)],
  ["sheet close", (index.match(/class="btn btn-ghost sheet-close"/g) || []).length === 2 && (index.match(/>Закрыть</g) || []).length === 2 && !index.includes("sheet-x") && index.includes('class="sheet-foot"') && index.includes('class="sheet-body"') && index.includes('id="doc-sheet-title" tabindex="-1"') && index.includes('id="book-dialog-title" tabindex="-1"')],
  ["about columns", index.includes('class="about-lead"') && index.includes('class="about-work"') && index.includes("Я выросла в семье врачей") && index.includes(">Как я работаю</h3>") && index.includes("Как проходит запись и приём")],
  ["study data kept", site.services.map((item) => item.title).join("|") === "Консультация|Онлайн-консультация" && ["ecg", "holter", "abpm", "echo", "us"].every((id) => {
    const study = site.studies.find((item) => item.id === id);
    return study?.forWhom && study.prepare && study.duration && study.bring && study.forWhom.includes(study.forWhom.slice(0, study.forWhom.indexOf(". ") + 1));
  }) && site.studies.some((item) => item.id === "ecg-reading" && item.text.startsWith("Файл записи отправьте") && !item.prepare) && site.studies.find((item) => item.id === "ecg").forWhom.endsWith("решает врач.")],
  ["no honeypot on page", !index.includes('name="_honey"')],
  ["no workplace label", !index.includes("Место работы")],
  ["privacy policy", privacy.includes("Политика обработки персональных данных") && privacy.includes('id="consent"') && privacy.includes("Редакция от 8 декабря 2026") && privacy.includes("formsubmit.co") && privacy.includes("Формы на сайте нет") && privacy.includes("GitHub Pages") && !privacy.toLowerCase().includes("чер" + "новик") && !index.toLowerCase().includes("чер" + "новик") && index.includes('href="/privacy/"') && !index.includes('type="checkbox" name="consent"')],
  ["library slider", index.includes('class="slider library-slider"') && index.includes('role="region"') && index.includes('aria-label="Библиотека"') && index.includes('tabindex="0"') && index.includes('class="book"') && beforeDesktopCss.includes("--cover-h: 168px") && !beforeDesktopCss.includes("240px") && desktopCss.includes(".library-slider { --cover-h: 240px; }") && desktopCss.includes(".library-slider .slider-nav { display: none; }") && !css.includes("touch-action") && !css.includes("column-count") && css.includes("scroll-snap-type: none") && desktopCss.includes("#contacts .split { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; }") && desktopCss.includes("justify-content: space-between; align-items: center;") && desktopCss.includes(".about-lead, .about-work { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);")],
  ["timeline 2021", (() => {
    const single = index.slice(index.indexOf('class="path-single"'), index.indexOf('class="path-cols"'));
    const cols = index.slice(index.indexOf('class="path-cols"'), index.indexOf('id="library"'));
    const firstCol = cols.indexOf('class="path-col"');
    const secondCol = cols.indexOf('class="path-col"', firstCol + 1);
    const edu = cols.slice(firstCol, secondCol);
    const work = cols.slice(secondCol);
    const eduYears = (year) => (edu.match(new RegExp(`<p class="tl-year">${year}</p>`, "g")) || []).length;
    return (single.match(/<p class="tl-year">2021<\/p>/g) || []).length === 1 && single.includes('class="tl-list"') && single.includes(">дек. 2022<") && (single.match(/<p class="tl-year">2025<\/p>/g) || []).length === 2 && single.indexOf("Ординатура по терапии") < single.indexOf("красной зоне") && single.includes("504 часа") && work.includes("красной зоне") && work.includes("Стажировка в Румынии") && !work.includes("Ординатура по терапии") && edu.includes("Ординатура по терапии") && edu.includes("504 часа") && !edu.includes("красной зоне") && eduYears("2022") === 1 && edu.includes("Декабрь. Повышение квалификации «Дифференциальный диагноз при широких тахикардиях»") && eduYears("2025") === 1 && edu.indexOf("576 часов") < edu.indexOf("Клиническая эхокардиография") && edu.indexOf("Клиническая эхокардиография") < edu.indexOf("Продолжаю учиться") && index.includes("МЕДТРЕЙН") && index.includes("Опыт работы с тяжёлыми пациентами") && index.includes("сама объясняю результат") && index.includes("Призвание") && index.includes(">2018<") && index.includes("РМАНПО") && !index.includes("4 месяца") && beforeDesktopCss.includes(".path-cols { display: none; }") && desktopCss.includes(".path-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);") && desktopCss.includes(".path-single { display: none; }");
  })()],
  ["cname", cname.length > 0],
  ["no contraindication notice", !index.includes("Имеются противопоказания") && !index.includes("необходима консультация специалиста")],
  ["no urgent block", !index.includes("Когда звонить 103") && !index.includes("class=\"notice\"") && !index.includes("Боль в груди, которая не проходит") && index.includes("Как проходит запись и приём") && index.includes("При неотложном состоянии звоните 103 или 112")],
  ["asset versions", index.includes("/assets/css/site.css?v=") && index.includes("/assets/js/public.js?v=") && !index.includes("/assets/js/forms.js?v=") && privacy.includes("/assets/css/site.css?v=")],
  ["contact cards", (() => {
    const block = index.slice(index.indexOf('id="contacts"'), index.indexOf('class="site-footer"'));
    const labels = [...block.matchAll(/<span>([^<]+)<\/span>/g)].map((match) => match[1]);
    const insta = block.slice(block.indexOf(">Instagram<"));
    const legal = "Instagram принадлежит компании Meta, признанной экстремистской организацией и запрещённой в РФ";
    const warnRule = css.slice(css.indexOf(".meta-warn {"), css.indexOf(".meta-warn svg"));
    return block.includes("<h2>Контакты</h2>") && block.includes('class="contact-cards"') && labels.join("|") === "Телефон|Telegram|WhatsApp|Почта|Instagram" && block.includes('href="tel:+79991321509"') && !block.includes("class=\"legal-note\"") && !block.includes("Позвоните или напишите") && !block.includes(">Позвонить<") && !block.includes("103 или 112") && !block.includes("В медицине с") && !block.includes("call-grid") && insta.indexOf("</a>") !== -1 && insta.indexOf('aria-label="Предупреждение о Meta"') > insta.indexOf("</a>") && block.includes('aria-describedby="meta-note"') && block.includes('role="tooltip"') && block.includes(`id="meta-note"`) && block.includes(legal) && block.includes('class="meta-warn"') && warnRule.includes("background: #e7eef3;") && warnRule.includes("color: #E66C12;") && !warnRule.includes("background: #E66C12") && css.includes(".contact-cards { display: grid; gap: 0.7rem; }") && css.includes(".contact-cards { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0.8rem 1rem; }");
  })()],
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
    const seq = ["doc-item-live", ">Терапия<", ">Функциональная диагностика<", "Ультразвуковая диагностика", "Клиническая эхокардиография", "«Кардиология»", "Цифровой госпиталь", "оценочных процедур", "тахикардиях", "авиационной и космической", "МЕДТРЕЙН", "ординатуры", "ритма и проводимости", "COVID-19", "табака", "врач-лечебник", "олимпиада", "Doctor Update"];
    const at = seq.map((text) => block.indexOf(text));
    return at.every((pos, i) => pos >= 0 && (i === 0 || pos > at[i - 1]));
  })()],
  ["no document scans", !index.includes("/assets/img/docs/") && !index.includes("doc-dialog") && !index.includes("data-doc=") && !index.includes("doc-note")],
  ["no appendix", !index.includes("prilozhenie")],
  ["no olympiad timeline", !index.includes("Благодарность за участие в олимпиаде")],
  ["no accreditation timeline", !index.includes(">Аккредитация</p>") && !/<ol class="timeline">[\s\S]*?<\/ol>/.exec(index)[0].toLowerCase().includes("аккредит")],
  ["accreditation cards", !index.includes('id="accreditation"') && !index.includes("accred-card") && (index.match(/class="doc-item doc-item-live"/g) || []).length === 2 && index.includes(">Аккредитация</span>") && index.includes(">Терапия</span>") && index.includes(">Функциональная диагностика</span>") && index.includes("до 2031 года") && index.includes("до 2027 года") && index.includes("class=\"doc-badge\">Действует</span>") && index.indexOf("до 2031 года") < index.indexOf("class=\"doc-badge\"") && index.indexOf("до 2027 года") < index.lastIndexOf("class=\"doc-badge\"") && index.includes("бумажного свидетельства нет") && !index.includes("получена в") && !index.includes("Сейчас действует по этим специальностям") && !index.includes("Аккредитация специалиста")],
  ["no hero accreditation badge", !index.includes("accred-badge") && !index.includes("Аккредитация действует") && !index.includes("<h2>Аккредитация</h2>")],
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
