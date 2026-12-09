import { jobOfferFormMarkup, patientFormMarkup } from "../assets/js/forms.js";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

const rich = (value) => esc(value).replaceAll("[уточнить]", '<span class="ph">[уточнить]</span>');

const stroke = "fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"";

function sheetClose(id) {
  return `<div class="sheet-foot"><button class="btn btn-ghost sheet-close" type="button" id="${id}">Закрыть</button></div>`;
}

const ICONS = {
  travel: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M2 12h20M12 12 7 7M12 12 7 17M12 12l8-3M12 12l8 3"/></svg>`,
  award: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle ${stroke} cx="12" cy="8" r="4"/><path ${stroke} d="M9 12.5 8 21l4-2 4 2-1-8.5"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z"/></svg>`,
  diploma: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect ${stroke} x="6" y="3" width="12" height="18" rx="1.5"/><path ${stroke} d="M9 8h6M9 12h6M9 16h4"/></svg>`,
  course: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M4 6.5h16V19H4zM12 6.5V19"/></svg>`,
  pulse: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M3 12h4l2.2-5 3.2 10 2.2-5H21"/></svg>`,
  waves: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M4 15c2-4 4-4 6 0s4 4 6 0 4-4 4 0"/><path ${stroke} d="M4 9c2-3 4-3 6 0s4 3 6 0 4-3 4 0"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M12 3 19 6v6c0 4.2-2.8 7.2-7 9-4.2-1.8-7-4.8-7-9V6z"/></svg>`
};

const ACTION_ICONS = {
  telegram: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.5 4.1 3.2 10.7c-1.15.44-1.13 1.08-.2 1.35l4.4 1.37 1.7 5.2c.21.64.1.89.7.89.34 0 .5-.16.7-.36l2.35-2.28 4.45 3.28c.8.44 1.38.21 1.58-.78l2.95-13.8c.3-1.28-.5-1.86-1.63-1.47ZM8.8 13.2l8.4-5.3c.4-.25.78-.11.46.17L9.7 14.9l-.3 3.1-1.4-4.3.8-.5z"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.92c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.11-1.81-.11-.41-.14-.95-.31-1.64-.61-2.88-1.25-4.76-4.15-4.9-4.34-.14-.2-1.16-1.54-1.16-2.94 0-1.4.73-2.09 1-2.37.26-.28.57-.35.76-.35h.55c.17 0 .41-.06.64.49.24.57.81 1.97.88 2.11.07.14.12.33.02.52-.1.2-.14.32-.28.49-.14.17-.3.38-.42.51-.14.14-.28.29-.12.56.16.28.72 1.19 1.55 1.93 1.06.95 1.96 1.24 2.24 1.38.28.14.44.12.6-.07.17-.2.7-.81.88-1.09.19-.28.37-.23.62-.14.26.09 1.63.77 1.91.91.28.14.46.21.53.32.07.12.07.67-.17 1.35z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7.1 3.6c.45-.45 1.14-.57 1.73-.3l1.7.76c.57.26.95.83.9 1.46l-.3 2.14c-.08.5-.4.93-.86 1.1l-1.1.48a10.2 10.2 0 0 0 4.63 4.63l.48-1.1c.17-.46.6-.78 1.1-.86l2.14-.3c.63-.09 1.2.29 1.46.86l.76 1.7c.27.59.15 1.28-.3 1.73l-1.2 1.2c-.46.46-1.1.7-1.76.6C9.85 18.85 5.15 14.15 4.22 7.46c-.1-.66.14-1.3.6-1.76l2.28-2.1z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11Zm1.6.8 6.4 4.2 6.4-4.2H5.6ZM18.5 18a.5.5 0 0 0 .5-.5V8.7l-6.6 4.3a.8.8 0 0 1-.8 0L5 8.7V17.5c0 .3.2.5.5.5h13Z"/></svg>`
};

function whatsappHref(contacts) {
  if (contacts.whatsappHref) return contacts.whatsappHref;
  const digits = String(contacts.phoneHref || contacts.phone || "").replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}

function ctaRow(contacts) {
  const wa = whatsappHref(contacts);
  const whatsapp = wa
    ? `<a class="icon-btn icon-btn-wa" href="${esc(wa)}" rel="noopener noreferrer" aria-label="Написать в WhatsApp">${ACTION_ICONS.whatsapp}</a>`
    : "";
  const mail = contacts.emailHref
    ? `<a class="icon-btn icon-btn-mail" href="${esc(contacts.emailHref)}" aria-label="Написать на почту">${ACTION_ICONS.email}</a>`
    : "";
  return `<a class="btn btn-primary" href="${esc(contacts.phoneHref)}">Позвонить</a>
    <a class="icon-btn icon-btn-tg" href="${esc(contacts.telegramHref)}" rel="noopener noreferrer" aria-label="Написать в Telegram">${ACTION_ICONS.telegram}</a>
    ${whatsapp}
    ${mail}`;
}

const META_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M12 2.6 2.4 20.4a1.4 1.4 0 0 0 1.2 2.1h16.8a1.4 1.4 0 0 0 1.2-2.1L12 2.6zM11 9.2h2v5.3h-2V9.2zm0 6.5h2V18h-2v-2.3z"/></svg>`;

function contactCard(label, value, href, legal) {
  const external = String(href).startsWith("http") ? ' rel="noopener noreferrer"' : "";
  if (label !== "Instagram" || !legal) {
    return `<a class="contact-card" href="${esc(href)}"${external}><span>${esc(label)}</span><strong>${esc(value)}</strong></a>`;
  }
  return `<div class="contact-card contact-card-insta"><a href="${esc(href)}"${external}><span>${esc(label)}</span><strong>${esc(value)}</strong></a><span class="meta-warn-wrap"><button type="button" class="meta-warn" data-meta-warn aria-label="Предупреждение о Meta" aria-describedby="meta-note" aria-expanded="false">${META_ICON}</button><p class="meta-tip" id="meta-note" role="tooltip" hidden>${esc(legal)}</p></span></div>`;
}

function contactRow(label, value, href) {
  if (!value) return "";
  const text = rich(value);
  const shown = href
    ? `<a href="${esc(href)}"${href.startsWith("http") ? ' rel="noopener noreferrer"' : ""}>${text}</a>`
    : text;
  return `<li><span>${esc(label)}</span>${shown}</li>`;
}

function optionalLine(label, value) {
  if (!value) return "";
  return `<p><strong>${esc(label)}.</strong> ${rich(value)}</p>`;
}

function slider(label, trackClass, cards, options = {}) {
  const role = options.region ? "region" : "list";
  const rootClass = options.rootClass ? ` ${options.rootClass}` : "";
  return `<div class="slider${rootClass}" data-slider>
    <div class="slider-nav">
      <button type="button" data-prev aria-label="Прокрутить назад">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="M15 5 8 12l7 7"/></svg>
      </button>
      <button type="button" data-next aria-label="Прокрутить вперёд">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="m9 5 7 7-7 7"/></svg>
      </button>
    </div>
    <div class="${trackClass}" tabindex="0" role="${role}" aria-label="${esc(label)}">${cards}</div>
  </div>`;
}

function timelineBody(item) {
  const note = item.patient ? `<p class="tl-note">${esc(item.patient)}</p>` : "";
  return `<p class="tl-text">${esc(item.text)}</p>${note}`;
}

function calendarYear(year) {
  if (/^\d{4}[–-]\d{4}$/.test(year)) return "";
  const match = year.match(/^([а-яё]+)\.?\s+(\d{4})$/i) || year.match(/^(\d{4})$/);
  return match ? match[match.length - 1] : "";
}

function monthLabel(year) {
  const match = year.match(/^([а-яё]+)\.?\s+\d{4}$/i);
  if (!match) return "";
  const names = { дек: "Декабрь" };
  return names[match[1].toLowerCase()] || "";
}

function timeline(items, options = {}) {
  const groups = [];
  for (const item of items) {
    const last = groups.at(-1);
    const key = options.mergeYears ? calendarYear(item.year) : "";
    const same = options.mergeYears
      ? Boolean(key && last?.key === key)
      : item.year === "2021" && last?.year === "2021";
    if (same) last.items.push(item);
    else groups.push({ year: item.year, key, highlight: Boolean(item.highlight), icon: item.icon, items: [item] });
  }
  const rows = groups.map((group) => {
    const merged = group.items.length > 1;
    const year = merged && group.key ? group.key : group.year;
    let body;
    if (merged) {
      const notes = [];
      const bullets = group.items.map((item) => {
        if (item.patient && !notes.includes(item.patient)) notes.push(item.patient);
        const month = monthLabel(item.year);
        const text = month ? `${month}. ${item.text}` : item.text;
        return `<li><p class="tl-text">${esc(text)}</p></li>`;
      }).join("");
      body = `<ul class="tl-list">${bullets}</ul>${notes.map((note) => `<p class="tl-note">${esc(note)}</p>`).join("")}`;
    } else {
      body = timelineBody(group.items[0]);
    }
    return `<li class="tl${group.highlight ? " is-now" : ""}">
      <span class="tl-mark">${ICONS[group.icon] || ICONS.heart}</span>
      <div>
        <p class="tl-year">${esc(year)}</p>
        ${body}
      </div>
    </li>`;
  }).join("");
  return `<ol class="timeline">${rows}</ol>`;
}

const educationIds = new Set(["bsmu-2019", "covid-2020", "residency-2021", "fd-2021", "rmanpo-2022", "avia-2022", "tachy-2022", "cardio-2025", "echo-2025", "us-2026"]);
const experienceIds = new Set(["romania-2017", "georgia-2018", "red-zone-2021", "research-2021", "practice-2023", "now"]);

function pathColumns(items) {
  const education = items.filter((item) => educationIds.has(item.id));
  const experience = items.filter((item) => experienceIds.has(item.id));
  if (education.length + experience.length !== items.length) {
    throw new Error("timeline item is neither education nor experience");
  }
  return `<div class="path-single">${timeline(items)}</div>
        <div class="path-cols">
          <div class="path-col">${timeline(education, { mergeYears: true })}</div>
          <div class="path-col">${timeline(experience)}</div>
        </div>`;
}

export function renderPage({ site, stats, bookSizes, assets }) {
  const person = site.person;
  const c = site.contacts;
  const books = site.books.map((book) => {
    const size = bookSizes.get(book.id);
    const publisher = book.publisher ? ` data-publisher="${esc(book.publisher)}"` : "";
    return `<button class="book" type="button" data-image="${esc(book.image)}" data-author="${esc(book.author)}" data-title="${esc(book.title)}" data-edition="${esc(book.edition)}" data-why="${esc(book.why)}"${publisher}>
      <img src="${esc(book.image)}" alt="${esc(`${book.author}. ${book.title}`)}" width="${size.width}" height="${size.height}" loading="lazy" decoding="async">
    </button>`;
  }).join("");
  const accreditationCards = (site.accreditation?.items || []).map((item) => {
    const until = item.validUntil ? `до ${item.validUntil} года` : "";
    return `<button class="doc-item doc-item-live" type="button" data-document aria-haspopup="dialog" aria-controls="doc-sheet" data-type="Аккредитация" data-full-title="${esc(item.specialty)}" data-description="Электронная запись об аккредитации специалиста в Федеральном регистре медицинских работников; бумажного свидетельства нет.">
      <span class="doc-icon">${ICONS.shield}</span>
      <span class="doc-copy">
        <span class="doc-type">Аккредитация</span>
        <span class="doc-title">${esc(item.specialty)}</span>
        <span class="doc-year">${until}</span>
        <span class="doc-badge">Действует</span>
      </span>
    </button>`;
  }).join("");
  const docs = accreditationCards + site.publicDocuments.map((doc) => {
    return `<button class="doc-item" type="button" data-document aria-haspopup="dialog" aria-controls="doc-sheet" data-type="${esc(doc.type)}" data-full-title="${esc(doc.title)}" data-org="${esc(doc.org)}" data-city="${esc(doc.city)}" data-period="${esc(doc.period)}" data-hours="${esc(doc.hours)}" data-description="${esc(doc.description)}">
      <span class="doc-icon">${ICONS[doc.icon] || ICONS.diploma}</span>
      <span class="doc-copy">
        <span class="doc-type">${esc(doc.cardType)}</span>
        <span class="doc-title">${esc(doc.cardTitle)}</span>
        <span class="doc-year">${esc(doc.year)}</span>
      </span>
    </button>`;
  }).join("");
  const foldMark = `<svg class="fold-icon" viewBox="0 0 24 24" aria-hidden="true"><path ${stroke} d="m6 9 6 6 6-6"/></svg>`;
  const purposeLine = (forWhom) => {
    const cut = forWhom.indexOf(". ");
    return cut === -1 ? forWhom : forWhom.slice(0, cut + 1);
  };
  const studies = site.studies.map((study) => {
    if (!study.prepare) {
      return `<div class="fold study-note">
        <p class="study-title">${esc(study.title)}</p>
        <p class="study-text">${esc(study.text)}</p>
      </div>`;
    }
    return `<details class="fold study">
      <summary><span class="study-copy"><span class="study-title">${esc(study.title)}</span><span class="study-why">${esc(purposeLine(study.forWhom))}</span></span>${foldMark}</summary>
      <p><strong>Как подготовиться.</strong> ${esc(study.prepare)}</p>
      <p><strong>Сколько длится.</strong> ${esc(study.duration)}</p>
      <p><strong>Что взять.</strong> ${esc(study.bring)}</p>
    </details>`;
  }).join("");
  const aboutAt = site.about.paragraphs[0].indexOf("Сердце редко");
  const aboutLeft = aboutAt > 0 ? site.about.paragraphs[0].slice(0, aboutAt).trimEnd() : site.about.paragraphs[0];
  const aboutRight = aboutAt > 0 ? site.about.paragraphs[0].slice(aboutAt) : "";
  const faq = site.faq.map((item) => `
    <details class="fold">
      <summary><span>${esc(item.q)}</span>${foldMark}</summary>
      <p>${rich(item.a)}</p>
    </details>`).join("");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Physician",
      name: person.fullName,
      givenName: person.givenName,
      familyName: person.familyName,
      additionalName: person.patronymic,
      jobTitle: person.jobTitle,
      medicalSpecialty: ["Кардиология", "Терапия", "Функциональная диагностика", "Ультразвуковая диагностика"],
      address: { "@type": "PostalAddress", addressLocality: person.city, addressCountry: "RU" },
      url: `${site.site.url}/`,
      image: `${site.site.url}/assets/img/og.jpg`,
      telephone: c.phoneHref?.replace(/^tel:/, ""),
      email: c.email,
      description: site.site.description,
      knowsLanguage: ["ru"],
      availableService: [...site.services, ...site.studies].map((item) => ({ "@type": "MedicalProcedure", name: item.title }))
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: site.faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a.replaceAll("[уточнить]", "уточняется") }
      }))
    }
  ];

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="referrer" content="no-referrer">
  <title>${esc(site.site.title)}</title>
  <meta name="description" content="${esc(site.site.description)}">
  <link rel="canonical" href="${esc(site.site.url)}/">
  <meta name="theme-color" content="#0f3d5e">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:title" content="${esc(site.site.title)}">
  <meta property="og:description" content="${esc(site.site.description)}">
  <meta property="og:url" content="${esc(site.site.url)}/">
  <meta property="og:image" content="${esc(site.site.url)}/assets/img/og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="1200">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch.png" sizes="180x180">
  <link rel="stylesheet" href="${esc(assets.css)}">
  <script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script>
</head>
<body>
  <a class="skip" href="#main">К содержанию</a>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="#hero"><img class="brand-mark" src="/favicon.svg" alt="" width="34" height="34"><span class="brand-text"><span class="brand-role">${esc(person.brandOverline)}</span><span class="brand-name">${esc(person.givenName)} ${esc(person.familyName)}</span></span></a>
      <button class="menu-btn" type="button" data-menu aria-expanded="false" aria-controls="site-nav" aria-label="Открыть меню">
        <span class="menu-icons">
          <svg class="menu-icon menu-burger" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          <svg class="menu-icon menu-close" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </span>
      </button>
      <ul class="nav-links" id="site-nav">
        <li><a href="#care">Чем помогу</a></li>
        <li><a href="#about">Обо мне</a></li>
        <li><a href="#documents">Документы</a></li>
        <li><a href="#path">Путь</a></li>
        <li><a href="${site.features?.forms ? "#ask" : "#contacts"}">${site.features?.forms ? "Запись" : "Контакты"}</a></li>
      </ul>
    </div>
  </header>
  <main id="main">
    <section class="hero" id="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">${esc(person.city)} · ${esc(person.patients)}</p>
          <h1>${esc(person.familyName)}<br>${esc(person.givenName)} ${esc(person.patronymic)}</h1>
          <p class="headline">${esc(person.headline)}</p>
          <p class="practice">${esc(person.practice)}</p>
        </div>
        <img class="hero-photo" src="${esc(person.photoHeroSmall)}" srcset="${esc(person.photoHeroSmall)} ${person.photoSmallWidth}w, ${esc(person.photoHero)} ${person.photoWidth}w" sizes="(max-width: 800px) 112px, 380px" width="${person.photoSmallWidth}" height="${person.photoSmallHeight}" alt="Имамгаязова Камилла Эльдаровна в белом медицинском халате, со стетоскопом" fetchpriority="high" decoding="async">
        <div class="hero-actions cta-row">
          ${ctaRow(c)}
        </div>
      </div>
    </section>

    <section class="section" id="care">
      <div class="wrap">
        <h2 id="studies">Чем помогу</h2>
        <ul class="services">
          ${site.services.map((item) => `<li><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></li>`).join("")}
        </ul>
        ${optionalLine("Адрес приёма", site.optional.address)}
        ${optionalLine("Стоимость", site.optional.prices)}
        ${optionalLine("Какие области УЗИ", site.optional.ultrasoundScope)}
        <div class="folds">${studies}</div>
      </div>
    </section>

    <section class="section" id="about">
      <div class="wrap prose about-wrap">
        <h2>${esc(site.about.title)}</h2>
        <p class="about-lead"><span>${esc(aboutLeft)} </span><span>${esc(aboutRight)}</span></p>
        <h3>${esc(site.about.workTitle)}</h3>
        <div class="about-work">
          <p>${esc(site.about.paragraphs[1])}</p>
          <p>${esc(site.about.paragraphs[2])}</p>
        </div>
      </div>
    </section>

    <section class="section" id="visit">
      <div class="wrap">
        <h2>${esc(site.visit.title)}</h2>
        <ol class="steps">${site.visit.steps.map((step) => `<li>${esc(step)}</li>`).join("")}</ol>
        ${optionalLine("Телефон, если отклеился датчик", site.optional.clinicPhone)}
        ${optionalLine("Направление", site.optional.referral)}
        ${optionalLine("Длительность приёма", site.optional.visitMinutes)}
        <h3>Вопросы</h3>
        <div class="folds">${faq}</div>
      </div>
    </section>

    <section class="section" id="documents">
      <div class="wrap">
        <h2>Документы</h2>
        <p class="doc-caption">Оригиналы документов предъявляются по запросу</p>
      </div>
      ${slider("Документы", "slider-track doc-track", docs, { region: true, rootClass: "doc-slider" })}
    </section>

    <section class="section" id="path">
      <div class="wrap path-wrap">
        <h2>Образование и опыт</h2>
        <p class="lede">Короткая лента. Список документов — в разделе выше.</p>
        ${pathColumns(site.timeline.filter((item) => item.id !== "accreditation"))}
      </div>
    </section>

    <section class="section" id="library">
      <div class="wrap">
        <h2>Библиотека</h2>
        <p class="lede">Книги с рабочей полки. Нажмите на обложку.</p>
      </div>
      ${slider("Библиотека", "slider-track cover-reel", books, { region: true, rootClass: "library-slider" })}
    </section>

    <section class="section" id="contacts">
      <div class="wrap">
        ${site.features?.forms ? `<div class="split">
        <div>
          <h2>Контакты</h2>
          <ul class="contact-list">
            ${contactRow("Город", person.city)}
            ${contactRow("Телефон", c.phone, c.phoneHref)}
            ${contactRow("Почта", c.email, c.emailHref)}
            ${contactRow("Telegram", c.telegram, c.telegramHref)}
            ${contactRow("WhatsApp", c.whatsapp, c.whatsappHref)}
            ${contactRow("Instagram", c.instagram, c.instagramHref)}
          </ul>
          <p class="legal-note">${esc(c.instagramLegal)}</p>
          <p class="since">В медицине с ${stats.since}. ${stats.hours} ч по удостоверениям о повышении квалификации.</p>
        </div>
        <div class="form-tabs" id="ask">
          <div class="form-tablist" role="tablist" aria-label="Формы">
            <button type="button" role="tab" id="tab-patient" aria-controls="panel-patient" aria-selected="true">Пациентам</button>
            <button type="button" role="tab" id="tab-employer" aria-controls="panel-employer" aria-selected="false" tabindex="-1">Работодателям</button>
          </div>
          <div class="form-panel" role="tabpanel" id="panel-patient" aria-labelledby="tab-patient">
            <h2>Записаться или задать вопрос</h2>
            ${patientFormMarkup({ email: c.email, telegramHref: c.telegramHref, phoneHref: c.phoneHref, whatsappHref: c.whatsappHref })}
          </div>
          <div class="form-panel" role="tabpanel" id="panel-employer" aria-labelledby="tab-employer">
            <h2 id="employer-form">Предложение о работе</h2>
            ${jobOfferFormMarkup({ email: c.email, telegramHref: c.telegramHref, phoneHref: c.phoneHref, whatsappHref: c.whatsappHref, source: "Публичная страница" })}
          </div>
        </div>
      </div>` : `<div id="ask">
          <h2>Контакты</h2>
          <div class="contact-cards">
            ${[
              ["Телефон", c.phone, c.phoneHref],
              ["Telegram", c.telegram, c.telegramHref],
              ["WhatsApp", c.whatsapp, c.whatsappHref],
              ["Почта", c.email, c.emailHref],
              ["Instagram", c.instagram, c.instagramHref]
            ].filter(([, value]) => value).map(([label, value, href]) => contactCard(label, value, href, c.instagramLegal)).join("")}
          </div>
        </div>`}
      </div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="wrap">
      <p class="footer-line"><span class="footer-keep">© 2026 ${esc(person.fullName)}<span class="sep" aria-hidden="true">·</span></span><span class="footer-rest">${esc(person.city)}</span></p>
      <p class="footer-line"><span class="footer-keep"><a href="/files/imamgayazova-kardiolog-rezume.pdf" target="_blank" rel="noopener">Резюме</a><span class="sep" aria-hidden="true">·</span></span><span class="footer-rest"><a href="/privacy/">Персональные данные</a></span></p>
    </div>
  </footer>
  <nav class="dock cta-row" aria-label="Быстрые действия">
    ${ctaRow(c)}
  </nav>

  <dialog class="sheet-dialog doc-sheet" id="doc-sheet" aria-modal="true" aria-labelledby="doc-sheet-title">
    <div class="sheet-panel">
      <div class="sheet-body">
        <p class="doc-sheet-type" id="doc-sheet-type"></p>
        <h3 id="doc-sheet-title" tabindex="-1"></h3>
        <dl class="doc-sheet-facts">
          <div><dt>Организация</dt><dd id="doc-sheet-org"></dd></div>
          <div><dt>Город</dt><dd id="doc-sheet-city"></dd></div>
          <div><dt>Срок</dt><dd id="doc-sheet-period"></dd></div>
          <div id="doc-sheet-hours-row"><dt>Объём</dt><dd id="doc-sheet-hours"></dd></div>
        </dl>
        <div class="doc-sheet-rows" id="doc-sheet-rows" hidden></div>
        <p class="doc-sheet-text" id="doc-sheet-text"></p>
      </div>
      ${sheetClose("doc-sheet-close")}
    </div>
  </dialog>

  <dialog class="sheet-dialog book-dialog" id="book-dialog" aria-modal="true" aria-labelledby="book-dialog-title">
    <div class="sheet-panel">
      <div class="sheet-body">
        <img id="book-dialog-img" alt="">
        <p id="book-dialog-author"></p>
        <h3 id="book-dialog-title" tabindex="-1"></h3>
        <p id="book-dialog-edition"></p>
        <p id="book-dialog-why"></p>
      </div>
      ${sheetClose("book-dialog-close")}
    </div>
  </dialog>
  ${site.features?.forms ? `<script type="module" src="${esc(assets.forms)}"></script>` : ""}
  <script type="module" src="${esc(assets.publicJs)}"></script>
</body>
</html>`;
}
