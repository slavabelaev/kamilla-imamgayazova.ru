const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

function shell({ kind, subject, email, telegramHref, phoneHref = "", whatsappHref = "", source, extra = "" }) {
  const endpoint = `https://formsubmit.co/ajax/${email}`;
  return `
    <form class="form-card" data-form="${esc(kind)}" data-endpoint="${esc(endpoint)}" data-subject="${esc(subject)}" data-source="${esc(source)}" data-mail="${esc(`mailto:${email}`)}" data-phone="${esc(phoneHref)}" data-telegram="${esc(telegramHref)}" data-whatsapp="${esc(whatsappHref)}" novalidate>
      <p class="hp" aria-hidden="true">
        <label>Не заполняйте это поле<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label>
      </p>
      ${extra}
      <label class="check">
        <input type="checkbox" name="consent" value="да" required>
        <span>Я даю <a href="/privacy/#consent">согласие на обработку персональных данных</a> (152-ФЗ).</span>
      </label>
      <button class="btn btn-primary" type="submit"><span class="btn-label">Отправить</span></button>
      <p class="form-status" data-status role="status" aria-live="polite"></p>
    </form>`;
}

function reachFields(prefix) {
  const methods = [
    { id: "phone", value: "Телефон", type: "tel", inputmode: "tel", autocomplete: "tel", placeholder: "+7 (___) ___-__-__", mask: "phone", name: "phone" },
    { id: "telegram", value: "Telegram", type: "text", inputmode: "text", autocomplete: "off", placeholder: "@username", pattern: "@[A-Za-z0-9_]{5,32}", title: "Имя в Telegram, например @username", name: "telegram" },
    { id: "whatsapp", value: "WhatsApp", type: "tel", inputmode: "tel", autocomplete: "tel", placeholder: "+7 (___) ___-__-__", mask: "phone", name: "whatsapp" },
    { id: "email", value: "Email", type: "email", inputmode: "email", autocomplete: "email", placeholder: "name@example.com", name: "reachEmail" }
  ];
  const options = methods.map((method, index) => `<option${index === 0 ? " selected" : ""}>${method.value}</option>`).join("");
  const inputs = methods.map((method) => `
    <p class="field reach-method" data-method="${method.value}">
      <label for="${prefix}-${method.id}">${method.value}</label>
      <input id="${prefix}-${method.id}" name="${method.name}" type="${method.type}" inputmode="${method.inputmode}" autocomplete="${method.autocomplete}" placeholder="${method.placeholder}"${method.pattern ? ` pattern="${method.pattern}"` : ""}${method.title ? ` title="${esc(method.title)}"` : ""}${method.mask ? ` data-mask="${method.mask}"` : ""} disabled>
    </p>`).join("");
  return `
    <div class="reach">
      <p class="field reach-choices">
        <label for="${prefix}-reach">Удобный способ связи</label>
        <select id="${prefix}-reach" name="reach">${options}</select>
      </p>
      <p class="field reach-fallback">
        <label for="${prefix}-contact">Контакт для связи</label>
        <input id="${prefix}-contact" name="contact" type="text" autocomplete="on" required>
      </p>
      <div class="reach-methods">${inputs}</div>
    </div>`;
}

export function patientFormMarkup({ email, telegramHref, phoneHref = "", whatsappHref = "", source = "Публичная страница" }) {
  return shell({
    kind: "patient",
    subject: "Сайт: запись или вопрос",
    email,
    telegramHref,
    phoneHref,
    whatsappHref,
    source,
    extra: `
      <p class="field"><label for="ask-name">Имя</label><input id="ask-name" name="name" autocomplete="name" required></p>
      ${reachFields("ask")}
      <p class="field">
          <label for="ask-topic">Тема</label>
          <select id="ask-topic" name="topic" required>
            <option value="">Выберите</option>
            <option>Консультация</option>
            <option>Онлайн-консультация</option>
            <option>Расшифровка ЭКГ/холтера</option>
            <option>ЭхоКГ/УЗИ</option>
            <option>ЭКГ/холтер</option>
            <option>Другое</option>
          </select>
      </p>
      <p class="field"><label for="ask-message">Короткий комментарий</label><textarea id="ask-message" name="message" maxlength="1000"></textarea></p>
      <p class="form-hint">Не отправляйте через форму медицинские документы, записи ЭКГ и холтера и подробности диагноза. Файл исследования отправляют в Telegram или WhatsApp после того, как мы свяжемся. При неотложном состоянии звоните 103 или 112.</p>`
  });
}

export function jobOfferFormMarkup({ email, telegramHref, phoneHref = "", whatsappHref = "", source = "Публичная страница", idPrefix = "offer" }) {
  return shell({
    kind: "job",
    subject: "Предложение о работе — сайт",
    email,
    telegramHref,
    phoneHref,
    whatsappHref,
    source,
    extra: `
      <div class="form-grid two">
        <p class="field"><label for="${idPrefix}-person">Имя контактного лица</label><input id="${idPrefix}-person" name="contactName" autocomplete="name" required></p>
        <p class="field"><label for="${idPrefix}-org">Организация / клиника</label><input id="${idPrefix}-org" name="clinic" autocomplete="organization" required></p>
      </div>
      <p class="field"><label for="${idPrefix}-role">Должность / вакансия</label><input id="${idPrefix}-role" name="vacancy" autocomplete="organization-title" required></p>
      <div class="form-grid two">
        <p class="field">
          <label for="${idPrefix}-format">Формат</label>
          <select id="${idPrefix}-format" name="format">
            <option value="">Выберите</option>
            <option>Полная занятость</option>
            <option>Частичная</option>
            <option>Совместительство</option>
            <option>Онлайн</option>
          </select>
        </p>
        <p class="field"><label for="${idPrefix}-city">Город</label><input id="${idPrefix}-city" name="city" autocomplete="address-level2"></p>
      </div>
      <p class="field"><label for="${idPrefix}-terms">Условия / доход</label><input id="${idPrefix}-terms" name="terms"></p>
      ${reachFields(idPrefix)}
      <p class="field"><label for="${idPrefix}-message">Сообщение</label><textarea id="${idPrefix}-message" name="note" maxlength="2000"></textarea></p>`
  });
}

export function employerFormMarkup({ email, telegramHref, source, requestAccess, idPrefix = "job" }) {
  const access = requestAccess
    ? `<label class="check"><input type="checkbox" name="access" value="да"><span>Прошу прислать доступ к резюме и документам</span></label>`
    : "";
  return shell({
    kind: "employer",
    subject: "Сайт: обращение работодателя",
    email,
    telegramHref,
    source,
    extra: `
      <div class="form-grid two">
        <p class="field"><label for="${idPrefix}-org">Организация</label><input id="${idPrefix}-org" name="organization" autocomplete="organization" required></p>
        <p class="field"><label for="${idPrefix}-person">Контактное лицо</label><input id="${idPrefix}-person" name="person" autocomplete="name" required></p>
      </div>
      <div class="form-grid two">
        <p class="field"><label for="${idPrefix}-role">Должность</label><input id="${idPrefix}-role" name="role" autocomplete="organization-title" required></p>
        <p class="field"><label for="${idPrefix}-phone">Телефон</label><input id="${idPrefix}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required></p>
      </div>
      <div class="form-grid two">
        <p class="field"><label for="${idPrefix}-email">Эл. почта</label><input id="${idPrefix}-email" name="email" type="email" inputmode="email" autocomplete="email" required></p>
        <p class="field"><label for="${idPrefix}-city">Город</label><input id="${idPrefix}-city" name="city" autocomplete="address-level2" required></p>
      </div>
      <p class="field">
        <label for="${idPrefix}-format">Вакансия или формат</label>
        <select id="${idPrefix}-format" name="format" required>
          <option value="">Выберите</option>
          <option>Полная занятость</option>
          <option>Совместительство</option>
          <option>Дежурства</option>
          <option>Другое</option>
        </select>
      </p>
      <p class="field"><label for="${idPrefix}-message">Комментарий</label><textarea id="${idPrefix}-message" name="message" maxlength="2000"></textarea></p>
      ${access}`
  });
}

const LABELS = {
  name: "Имя",
  contact: "Контакт для связи",
  reach: "Удобный способ связи",
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  reachEmail: "Email",
  channel: "Удобный способ связи",
  topic: "Тема",
  message: "Комментарий",
  organization: "Организация",
  person: "Контактное лицо",
  contactName: "Имя контактного лица",
  clinic: "Организация / клиника",
  note: "Сообщение",
  role: "Должность",
  vacancy: "Должность / вакансия",
  phone: "Телефон",
  email: "Эл. почта",
  format: "Формат",
  city: "Город",
  terms: "Условия / доход",
  access: "Доступ к резюме и документам",
  consent: "Согласие на обработку персональных данных"
};

function contactLink(href, text, external) {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = text;
  if (external) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function fallback(form, box, lead) {
  box.className = "form-status is-error";
  box.replaceChildren();
  box.append(document.createTextNode(lead));
  const links = [
    form.dataset.phone ? contactLink(form.dataset.phone, "позвонить") : null,
    form.dataset.telegram ? contactLink(form.dataset.telegram, "Telegram", true) : null,
    form.dataset.whatsapp ? contactLink(form.dataset.whatsapp, "WhatsApp", true) : null,
    form.dataset.mail ? contactLink(form.dataset.mail, "почту") : null
  ].filter(Boolean);
  links.forEach((link, index) => {
    if (index) box.append(document.createTextNode(index === links.length - 1 ? " или " : ", "));
    box.append(link);
  });
  box.append(document.createTextNode("."));
}

function showSuccess(form) {
  const panel = document.createElement("div");
  panel.className = "form-success";
  panel.setAttribute("role", "status");
  panel.tabIndex = -1;
  panel.textContent = "Заявка отправлена. Мы свяжемся с вами.";
  form.replaceWith(panel);
  panel.focus();
}

function setSending(button, on) {
  const label = button.querySelector(".btn-label");
  button.disabled = on;
  button.setAttribute("aria-busy", String(on));
  if (on) {
    if (label) label.hidden = true;
    if (!button.querySelector(".btn-wait")) {
      const wait = document.createElement("span");
      wait.className = "btn-wait";
      const spinner = document.createElement("span");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.className = "visually-hidden";
      text.textContent = "Отправляем…";
      wait.append(spinner, text);
      button.append(wait);
    }
  } else {
    if (label) label.hidden = false;
    button.querySelector(".btn-wait")?.remove();
  }
}

function needsActivation(message) {
  return /activ/i.test(message);
}

function failAndPost(form, box, button, data) {
  fallback(form, box, "Не удалось отправить. Напишите напрямую: ");
  setSending(button, false);
  form.removeAttribute("aria-busy");
  postClassic(form, data);
}

function postClassic(form, data) {
  const classic = document.createElement("form");
  classic.method = "POST";
  classic.action = form.dataset.endpoint.replace("/ajax/", "/");
  classic.referrerPolicy = "origin";
  classic.acceptCharset = "UTF-8";
  const next = new URL(location.href);
  next.hash = "ask";
  next.searchParams.set("sent", form.dataset.form || "1");
  const fields = { ...data, _next: next.toString(), _captcha: "false" };
  for (const [name, value] of Object.entries(fields)) {
    if (value == null || value === "") continue;
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = String(value);
    classic.append(input);
  }
  document.body.append(classic);
  classic.submit();
}

function maskPhone(input) {
  let digits = input.value.replace(/\D/g, "");
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (digits && !digits.startsWith("7")) digits = `7${digits}`;
  digits = digits.slice(0, 11);
  let formatted = "+7";
  if (digits.length > 1) formatted += ` (${digits.slice(1, 4)}`;
  if (digits.length >= 4) formatted += ")";
  if (digits.length >= 5) formatted += ` ${digits.slice(4, 7)}`;
  if (digits.length >= 8) formatted += `-${digits.slice(7, 9)}`;
  if (digits.length >= 10) formatted += `-${digits.slice(9, 11)}`;
  input.value = digits ? formatted : "";
  input.setCustomValidity(digits && digits.length < 11 ? "Введите номер полностью: +7 и 10 цифр" : "");
}

function applyReach(form) {
  const reach = form.querySelector(".reach");
  if (!reach) return;
  const selected = reach.querySelector("select[name=reach]")?.value;
  reach.querySelectorAll(".reach-method").forEach((block) => {
    const input = block.querySelector("input");
    const on = block.dataset.method === selected;
    block.classList.toggle("is-on", on);
    input.disabled = !on;
    input.required = on;
    if (!on) input.setCustomValidity("");
  });
}

function syncReach(form) {
  const reach = form.querySelector(".reach");
  if (!reach?.classList.contains("is-ready")) return;
  const fallback = reach.querySelector(".reach-fallback input");
  if (fallback) {
    fallback.disabled = true;
    fallback.required = false;
  }
  applyReach(form);
}

function bindReach(form) {
  const reach = form.querySelector(".reach");
  if (!reach) return;
  reach.classList.add("is-ready");
  reach.querySelector("select[name=reach]")?.addEventListener("change", () => applyReach(form));
  reach.querySelectorAll("[data-mask=phone]").forEach((input) => {
    input.addEventListener("focus", () => {
      if (!input.value) input.value = "+7";
    });
    input.addEventListener("input", () => maskPhone(input));
  });
  syncReach(form);
}

function bind(form) {
  bindReach(form);
  const box = form.querySelector("[data-status]");
  const button = form.querySelector("[type=submit]");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    box.className = "form-status";
    box.textContent = "";
    if (!form.reportValidity()) return;
    const honey = form.querySelector("[name=_honey]");
    if (honey && honey.value.trim()) {
      showSuccess(form);
      return;
    }
    const data = { _template: "table", _captcha: "false", _honey: "", _subject: form.dataset.subject, Источник: form.dataset.source };
    for (const [key, value] of new FormData(form)) {
      if (key === "_honey" || value === "") continue;
      data[LABELS[key] || key] = value;
    }
    if (form.dataset.form === "employer" || form.dataset.form === "job") {
      const email = form.querySelector("[name=email]")?.value?.trim();
      if (email) data._replyto = email;
    }
    const reachMail = form.querySelector(".reach-method.is-on input[name=reachEmail]");
    if (reachMail && !reachMail.disabled && reachMail.value.trim()) data._replyto = reachMail.value.trim();
    setSending(button, true);
    form.setAttribute("aria-busy", "true");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
        referrerPolicy: "origin",
        signal: controller.signal
      });
      const payload = await response.json().catch(() => ({}));
      const message = String(payload.message || "");
      if (response.ok && String(payload.success) === "true") {
        showSuccess(form);
        return;
      }
      if (needsActivation(message)) {
        fallback(form, box, "Форма ещё не подтверждена. На почту пришло письмо от FormSubmit со ссылкой Activate Form — его нужно открыть один раз, иначе заявки не доходят. Пока напишите напрямую: ");
        setSending(button, false);
        form.removeAttribute("aria-busy");
        return;
      }
      failAndPost(form, box, button, data);
    } catch {
      failAndPost(form, box, button, data);
    } finally {
      clearTimeout(timer);
    }
  });
}

export function bindForms(root = document) {
  const sent = typeof location !== "undefined" ? new URLSearchParams(location.search).get("sent") : "";
  root.querySelectorAll("form[data-form]").forEach((form) => {
    if (sent && sent === form.dataset.form) {
      showSuccess(form);
      return;
    }
    if (form.dataset.bound === "1") return;
    form.dataset.bound = "1";
    bind(form);
  });
  if (sent && typeof history !== "undefined") {
    const url = new URL(location.href);
    url.searchParams.delete("sent");
    history.replaceState(null, "", url);
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => bindForms());
  else bindForms();
}
