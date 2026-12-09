const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

function shell({ kind, subject, email, telegramHref, source, extra = "" }) {
  const endpoint = `https://formsubmit.co/ajax/${email}`;
  return `
    <form class="form-card" data-form="${esc(kind)}" data-endpoint="${esc(endpoint)}" data-subject="${esc(subject)}" data-source="${esc(source)}" data-mail="${esc(`mailto:${email}`)}" data-telegram="${esc(telegramHref)}" novalidate>
      <p class="hp" aria-hidden="true">
        <label>Не заполняйте это поле<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label>
      </p>
      ${extra}
      <label class="check">
        <input type="checkbox" name="consent" value="да" required>
        <span>Я даю <a href="/privacy/#consent">согласие на обработку персональных данных</a> (152-ФЗ).</span>
      </label>
      <button class="btn btn-primary" type="submit">Отправить</button>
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

export function patientFormMarkup({ email, telegramHref, source = "Публичная страница" }) {
  return shell({
    kind: "patient",
    subject: "Сайт: запись или вопрос",
    email,
    telegramHref,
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

export function jobOfferFormMarkup({ email, telegramHref, source = "Публичная страница", idPrefix = "offer" }) {
  return shell({
    kind: "job",
    subject: "Предложение о работе — сайт",
    email,
    telegramHref,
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

function fallback(form, box) {
  box.replaceChildren();
  box.append(document.createTextNode("Не удалось отправить. Напишите напрямую: "));
  const mail = document.createElement("a");
  mail.href = form.dataset.mail;
  mail.textContent = "на почту";
  const tg = document.createElement("a");
  tg.href = form.dataset.telegram;
  tg.target = "_blank";
  tg.rel = "noopener noreferrer";
  tg.textContent = "в Telegram";
  box.append(mail, document.createTextNode(" или "), tg, document.createTextNode("."));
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
  const idle = button.textContent;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    box.className = "form-status";
    box.textContent = "";
    if (!form.reportValidity()) return;
    const honey = form.querySelector("[name=_honey]");
    if (honey && honey.value.trim()) {
      box.className = "form-status is-ok";
      box.textContent = "Сообщение отправлено.";
      form.reset();
      syncReach(form);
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
    button.disabled = true;
    box.textContent = "Отправляем…";
    try {
      const response = await fetch(form.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error(String(response.status));
      const payload = await response.json().catch(() => ({}));
      if (payload.success === false || payload.success === "false") throw new Error("rejected");
      box.className = "form-status is-ok";
      box.textContent = "Сообщение отправлено. Ответ придёт выбранным способом связи.";
      form.reset();
      syncReach(form);
    } catch {
      box.className = "form-status is-error";
      fallback(form, box);
    } finally {
      button.disabled = false;
      button.textContent = idle;
    }
  });
}

export function bindForms(root = document) {
  root.querySelectorAll("form[data-form]").forEach((form) => {
    if (form.dataset.bound === "1") return;
    form.dataset.bound = "1";
    bind(form);
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => bindForms());
  else bindForms();
}
