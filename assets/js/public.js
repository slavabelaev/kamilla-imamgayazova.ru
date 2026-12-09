const nav = document.querySelector(".nav");
const menuButton = document.querySelector("[data-menu]");
function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
}
menuButton?.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});
nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function bindSliders() {
  document.querySelectorAll("[data-slider]").forEach((root) => {
    const track = root.querySelector(".slider-track");
    if (!track) return;
    const behavior = reduced ? "auto" : "smooth";
    const step = (direction) => track.scrollBy({ left: direction * Math.round(track.clientWidth * 0.8), behavior });
    root.querySelector("[data-prev]")?.addEventListener("click", () => step(-1));
    root.querySelector("[data-next]")?.addEventListener("click", () => step(1));
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
    });
  });
}
bindSliders();

const formTabs = document.querySelector(".form-tabs");
if (formTabs) {
  const tabs = [...formTabs.querySelectorAll("[role=tab]")];
  const panels = [...formTabs.querySelectorAll("[role=tabpanel]")];
  formTabs.classList.add("is-ready");
  function selectTab(id, focus) {
    tabs.forEach((tab) => {
      const on = tab.id === id;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.getAttribute("aria-labelledby") !== id;
    });
  }
  function tabForHash(hash) {
    return hash === "#employer-form" ? "tab-employer" : "tab-patient";
  }
  selectTab(tabForHash(location.hash), false);
  formTabs.querySelector("[role=tablist]")?.addEventListener("keydown", (event) => {
    const index = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = tabs[(index + 1) % tabs.length];
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = tabs[(index - 1 + tabs.length) % tabs.length];
    if (event.key === "Home") next = tabs[0];
    if (event.key === "End") next = tabs[tabs.length - 1];
    if (!next) return;
    event.preventDefault();
    selectTab(next.id, true);
  });
  tabs.forEach((tab) => tab.addEventListener("click", () => selectTab(tab.id, false)));
  document.querySelectorAll('a[href="#ask"], a[href="#employer-form"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      event.preventDefault();
      selectTab(tabForHash(href), false);
      history.pushState(null, "", href);
      document.getElementById("ask")?.scrollIntoView({ block: "start" });
    });
  });
  window.addEventListener("hashchange", () => selectTab(tabForHash(location.hash), false));
}

const heroActions = document.querySelector("#hero .hero-actions");
const dock = document.querySelector(".dock");
if (heroActions && dock && "IntersectionObserver" in window) {
  const navBar = document.querySelector(".nav");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.body.classList.add("dock-controlled");
  dock.classList.add("dock-instant");
  const headerOffset = () => (navBar ? Math.ceil(navBar.getBoundingClientRect().height) : 0);
  const syncDockSpace = () => {
    const shown = !dock.classList.contains("is-hidden") && getComputedStyle(dock).display !== "none";
    document.documentElement.style.setProperty("--dock", shown ? `${dock.offsetHeight}px` : "0px");
  };
  const applyDock = (heroVisible) => {
    dock.classList.toggle("is-hidden", heroVisible);
    dock.setAttribute("aria-hidden", heroVisible ? "true" : "false");
    dock.toggleAttribute("inert", heroVisible);
    document.body.classList.toggle("dock-on", !heroVisible);
    document.documentElement.classList.toggle("dock-off", heroVisible);
    syncDockSpace();
  };
  window.addEventListener("resize", syncDockSpace);
  const heroVisibleNow = () => {
    const rect = heroActions.getBoundingClientRect();
    return rect.bottom > headerOffset() && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  };
  applyDock(heroVisibleNow());
  const observer = new IntersectionObserver(([entry]) => {
    applyDock(entry.isIntersecting);
  }, { threshold: 0, rootMargin: `-${headerOffset()}px 0px 0px 0px` });
  observer.observe(heroActions);
  if (!reducedMotion) requestAnimationFrame(() => dock.classList.remove("dock-instant"));
}

function outsidePanel(event, panel) {
  const rect = panel.getBoundingClientRect();
  return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
}

function bindBackdrop(dialog) {
  const panel = dialog.querySelector(".sheet-panel");
  let downOutside = false;
  dialog.addEventListener("pointerdown", (event) => {
    downOutside = outsidePanel(event, panel);
  });
  dialog.addEventListener("pointerup", (event) => {
    const upOutside = outsidePanel(event, panel);
    if (downOutside && upOutside && dialog.open) {
      const stopClick = (clickEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        document.removeEventListener("click", stopClick, true);
      };
      document.addEventListener("click", stopClick, true);
      dialog.close();
    }
    downOutside = false;
  });
  dialog.addEventListener("pointercancel", () => {
    downOutside = false;
  });
}

const bookDialog = document.getElementById("book-dialog");
let bookOpener = null;
document.querySelectorAll(".book").forEach((button) => {
  button.addEventListener("click", () => {
    const img = document.getElementById("book-dialog-img");
    img.src = button.dataset.image;
    img.alt = button.dataset.title || "";
    document.getElementById("book-dialog-author").textContent = button.dataset.author || "";
    document.getElementById("book-dialog-title").textContent = button.dataset.title || "";
    document.getElementById("book-dialog-edition").textContent = button.dataset.edition && button.dataset.edition !== "[уточнить]"
      ? `Издание: ${button.dataset.edition}` : "";
    document.getElementById("book-dialog-why").textContent = button.dataset.why || "";
    bookOpener = button;
    bookDialog.showModal();
    document.getElementById("book-dialog-title")?.focus({ preventScroll: true });
  });
});
document.getElementById("book-dialog-close")?.addEventListener("click", () => bookDialog.close());
bookDialog?.addEventListener("close", () => {
  const opener = bookOpener;
  bookOpener = null;
  opener?.focus();
});
if (bookDialog) bindBackdrop(bookDialog);

const docSheet = document.getElementById("doc-sheet");
const docSheetClose = document.getElementById("doc-sheet-close");
let docOpener = null;

function setFact(id, value) {
  const node = document.getElementById(id);
  node.textContent = value;
  node.parentElement.hidden = !value;
}

function fillDocSheet(button) {
  const text = (name) => button.dataset[name] || "";
  document.getElementById("doc-sheet-type").textContent = text("type");
  document.getElementById("doc-sheet-title").textContent = text("fullTitle");
  setFact("doc-sheet-org", text("org"));
  setFact("doc-sheet-city", text("city"));
  setFact("doc-sheet-period", text("period"));
  setFact("doc-sheet-hours", text("hours"));
  const host = document.getElementById("doc-sheet-rows");
  host.replaceChildren();
  const raw = text("rows");
  if (raw) {
    for (const item of JSON.parse(raw)) {
      const line = document.createElement("p");
      line.textContent = `${item.specialty} — ${item.line}`;
      host.append(line);
    }
    host.hidden = false;
  } else {
    host.hidden = true;
  }
  document.getElementById("doc-sheet-text").textContent = text("description");
}

function openDocSheet(button) {
  if (!docSheet) return;
  docOpener = button;
  fillDocSheet(button);
  document.documentElement.classList.add("doc-open");
  if (!docSheet.open) docSheet.showModal();
  document.getElementById("doc-sheet-title")?.focus({ preventScroll: true });
}

document.querySelectorAll("[data-document]").forEach((button) => {
  let startX = 0;
  let startY = 0;
  let dragged = false;
  button.addEventListener("pointerdown", (event) => {
    startX = event.clientX;
    startY = event.clientY;
    dragged = false;
  });
  button.addEventListener("pointermove", (event) => {
    if (Math.hypot(event.clientX - startX, event.clientY - startY) > 10) dragged = true;
  });
  button.addEventListener("click", () => {
    if (dragged) {
      dragged = false;
      return;
    }
    openDocSheet(button);
  });
});

const metaWarn = document.querySelector("[data-meta-warn]");
const metaNote = document.getElementById("meta-note");
if (metaWarn && metaNote) {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let hover = false;
  let focus = false;
  let pinned = false;
  let dismissed = false;
  const placeTip = () => {
    const btn = metaWarn.getBoundingClientRect();
    const margin = 8;
    const gap = 10;
    metaNote.style.left = "0px";
    metaNote.style.top = "0px";
    const width = metaNote.offsetWidth;
    const height = metaNote.offsetHeight;
    const side = btn.top - height - gap < margin ? "below" : "above";
    let left = btn.right - width;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
    const top = side === "above" ? btn.top - height - gap : btn.bottom + gap;
    const wrap = metaWarn.parentElement.getBoundingClientRect();
    metaNote.style.left = `${left - wrap.left}px`;
    metaNote.style.top = `${top - wrap.top}px`;
    metaNote.dataset.side = side;
    const arrow = btn.left + btn.width / 2 - left;
    metaNote.style.setProperty("--arrow", `${Math.max(14, Math.min(arrow, width - 14))}px`);
  };
  const syncTip = () => {
    const open = !dismissed && (pinned || hover || focus);
    metaWarn.setAttribute("aria-expanded", String(open));
    metaNote.hidden = !open;
    if (open) placeTip();
  };
  if (finePointer) {
    metaWarn.addEventListener("pointerenter", () => {
      hover = true;
      dismissed = false;
      syncTip();
    });
    metaWarn.addEventListener("pointerleave", () => {
      hover = false;
      syncTip();
    });
    metaWarn.addEventListener("focus", () => {
      focus = true;
      dismissed = false;
      syncTip();
    });
    metaWarn.addEventListener("blur", () => {
      focus = false;
      dismissed = false;
      syncTip();
    });
  }
  metaWarn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (finePointer) return;
    pinned = !pinned;
    dismissed = false;
    syncTip();
  });
  document.addEventListener("pointerdown", (event) => {
    if (metaNote.hidden) return;
    if (metaWarn.contains(event.target) || metaNote.contains(event.target)) return;
    pinned = false;
    hover = false;
    dismissed = true;
    syncTip();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || metaNote.hidden) return;
    pinned = false;
    hover = false;
    dismissed = true;
    syncTip();
  });
  window.addEventListener("resize", () => {
    if (!metaNote.hidden) placeTip();
  });
  window.addEventListener("scroll", () => {
    if (!metaNote.hidden) placeTip();
  }, true);
}

docSheetClose?.addEventListener("click", () => docSheet?.close());
if (docSheet) bindBackdrop(docSheet);
docSheet?.addEventListener("close", () => {
  document.documentElement.classList.remove("doc-open");
  const opener = docOpener;
  docOpener = null;
  opener?.focus();
});
