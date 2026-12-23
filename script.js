/* Состояние курса и навигация */
const STORAGE_KEY = "html-school-course-v1";
const initialState = () => ({
  theme: "dark", completed: [], passed: {}, drafts: {}, last: 1, exampleIndex: 0,
  editor: '<!doctype html>\n<html lang="ru">\n<head>\n  <meta charset="utf-8">\n  <title>Мой сайт</title>\n</head>\n<body>\n  <h1>Привет, мир!</h1>\n  <p>Это моя первая страница.</p>\n</body>\n</html>'
});
function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return initialState();
    const s = Object.assign(initialState(), saved);
    s.completed = Array.isArray(s.completed) ? s.completed.filter(n => Number.isInteger(n) && n >= 1 && n <= COURSE.length) : [];
    s.passed = s.passed && typeof s.passed === "object" ? s.passed : {};
    s.drafts = s.drafts && typeof s.drafts === "object" ? s.drafts : {};
    s.theme = s.theme === "light" ? "light" : "dark";
    return s;
  } catch (_) { return initialState(); }
}
let state = readState();
let showAll = false;
let currentRoute = { type: "home" };
let toastTimer;
let previewTimer;
const app = document.getElementById("app");
const save = () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (_) { toast("Не удалось сохранить данные в браузере."); }
};
function progress() {
  return {
    completed: state.completed, passed: state.passed, last: state.last,
    percent: Math.round(state.completed.length / COURSE.length * 100),
    topicCount: Object.keys(state.passed).filter(k => /^l\d+-t\d+$/.test(k) && state.passed[k]).length,
    totalTopics: COURSE.reduce((sum, l) => sum + l.topics.length, 0)
  };
}
function taskKey(id, part) { return "l" + id + "-" + (part === "final" ? "final" : "t" + part); }
function allTopicsPassed(id) {
  return COURSE[id - 1].topics.every((_, i) => state.passed[taskKey(id, i + 1)]);
}
function routeFromHash() {
  const match = location.hash.match(/^#\/lesson\/(\d+)(?:\/(\d+|final))?\/?$/);
  if (match) {
    const id = Math.max(1, Math.min(COURSE.length, Number(match[1])));
    const part = match[2] === "final" ? "final" : Math.max(1, Math.min(COURSE[id - 1].topics.length, Number(match[2] || 1)));
    return { type: "lesson", id, part };
  }
  return location.hash === "#/editor" ? { type: "editor" } : { type: "home" };
}
function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function render() {
  currentRoute = routeFromHash();
  document.documentElement.dataset.theme = state.theme;
  const p = progress();
  if (currentRoute.type === "lesson") {
    state.last = currentRoute.id;
    save();
  }
  const content = currentRoute.type === "lesson" ? lessonPage(currentRoute.id, currentRoute.part)
    : currentRoute.type === "editor" ? editorPage() : homePage(p, showAll) + homeFooter();
  app.innerHTML = sidebar(currentRoute, p) +
    '<button class="mobile-backdrop" data-action="menu-close" aria-label="Закрыть меню"></button>' +
    '<div class="workspace">' + header(currentRoute, state.theme) +
    '<main class="main appear" id="main" tabindex="-1">' + content + '</main></div>';
  document.body.classList.remove("menu-open");
  document.title = currentRoute.type === "lesson"
    ? COURSE[currentRoute.id - 1].title + " — HTML от А до Я"
    : currentRoute.type === "editor" ? "HTML-редактор — HTML от А до Я" : "HTML от А до Я — учебная платформа";
  mountPreviews();
  if (currentRoute.type === "lesson") {
    const active = document.querySelector(".lesson-link.active");
    const scroll = document.querySelector(".side-scroll");
    if (active && scroll && active.offsetTop > scroll.clientHeight - 40) {
      scroll.scrollTop = active.offsetTop - scroll.getBoundingClientRect().top - scroll.clientHeight / 2;
    }
  }
}
function homeFooter() {
  return '<div class="lesson-controls"><button class="text-btn" data-action="reset-progress">' + icon("reset", 16) +
    ' Сбросить прогресс</button><button class="text-btn" data-action="top">' + icon("arrow", 16) + ' Вернуться наверх</button></div>';
}

/* Подсветка примеров */
function highlight(code) {
  const parts = String(code).split(/(<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][^<>]*>)/g);
  return parts.map((part, i) => {
    if (i % 2 === 0) return escapeHTML(part);
    if (part.startsWith("<!--")) return '<span class="tok-comment">' + escapeHTML(part) + '</span>';
    const bits = part.split(/("[^"]*"|'[^']*'|[\w-]+(?=\s*=))/g);
    return '<span class="tok-tag">' + bits.map((b, j) => j % 2 === 0 ? escapeHTML(b)
      : '<span class="' + (/^["']/.test(b) ? "tok-string" : "tok-attr") + '">' + escapeHTML(b) + '</span>').join("") + '</span>';
  }).join("");
}
function codeCard(code, label = "HTML") {
  return '<div class="code-card"><div class="code-head"><span>' + escapeHTML(label) + '</span>' +
    '<button data-action="copy" data-code="' + escapeHTML(code) + '">' + icon("copy", 14) + ' Копировать</button></div>' +
    '<pre class="code-display"><code>' + highlight(code) + '</code></pre></div>';
}
function previewCard(code, label = "Результат", base = "") {
  return '<div class="preview-card"><div class="preview-head"><span>' + icon("eye", 15) + ' ' + escapeHTML(label) +
    '</span></div><div class="preview-surface" data-base="' + escapeHTML(base) + '" data-preview="' + escapeHTML(code) + '"></div></div>';
}
function editorWidget(key, code, label) {
  return '<div class="code-card"><div class="code-head"><span>' + icon("code", 15) + ' ' + escapeHTML(label || "Редактор HTML") +
    '</span><span>HTML</span></div><div class="editor-area"><pre class="gutter" aria-hidden="true">' + lineNumbers(code) +
    '</pre><pre class="highlight" aria-hidden="true">' + highlight(code) + '\n</pre>' +
    '<textarea data-editor="' + escapeHTML(key) + '" aria-label="HTML-код" placeholder="Напиши HTML-код здесь…" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off">' +
    escapeHTML(code) + '</textarea></div></div>';
}
function lineNumbers(code) {
  return Array.from({ length: Math.max(1, String(code).split("\n").length) }, (_, i) => i + 1).join("\n");
}

/* Проверка структуры HTML. Браузер разбирает код в отдельный документ. */
const VOID_OR_CONTROL = new Set(["img", "input", "meta", "source", "br", "hr", "video", "audio", "iframe", "textarea", "select", "option", "button", "form", "html", "head", "body", "table", "thead", "tbody", "tfoot", "tr", "section", "main", "header", "footer", "nav", "aside", "article", "div", "ul", "ol"]);
function checkRules(code, rules) {
  const doc = new DOMParser().parseFromString(code, "text/html");
  return rules.map(rule => {
    let ok = false;
    if (rule === "!doctype") ok = /^\s*<!doctype\s+html\s*>/i.test(code);
    else if (rule === "!comment") ok = /<!--[\s\S]*?-->/.test(code);
    else if (rule.startsWith("count:")) {
      const [, count, selector] = rule.split(":");
      ok = doc.querySelectorAll(selector).length >= Number(count);
    } else {
      try {
        const structureRule = rule.replace(/\[[^\]]*\]/g, "");
        const explicit = ["html", "head", "body"].filter(tag => new RegExp("\\b" + tag + "\\b").test(structureRule));
        const written = explicit.every(tag => new RegExp("<" + tag + "(?:\\s|>)", "i").test(code));
        ok = written && Array.from(doc.querySelectorAll(rule)).some(el => {
          const targetRule = (rule.match(/(?:\[[^\]]*\]|[^\s\[])+$/) || [rule])[0];
          const attrs = Array.from(targetRule.matchAll(/\[([\w-]+)(?:[^\]]*)\]/g), m => m[1]);
          const flags = new Set(["required", "controls", "autoplay", "muted", "loop", "disabled"]);
          if (attrs.some(a => !flags.has(a) && !(el.getAttribute(a) || "").trim())) return false;
          if (["width", "height"].some(a => el.hasAttribute(a) && !(Number(el.getAttribute(a)) > 0))) return false;
          if (el.localName === "label" && el.hasAttribute("for") && !doc.getElementById(el.getAttribute("for"))) return false;
          return VOID_OR_CONTROL.has(el.localName) || Boolean(el.textContent.trim());
        });
      } catch (_) { ok = false; }
    }
    return { rule, ok };
  });
}
function ruleLabel(rule) {
  if (rule === "!doctype") return "Объявление <!doctype html>";
  if (rule === "!comment") return "HTML-комментарий";
  if (rule.startsWith("count:")) {
    const [, n, tag] = rule.split(":");
    return "Не менее " + n + " элементов " + tag;
  }
  return rule;
}
function feedbackHTML(results) {
  const passed = results.every(r => r.ok);
  return '<div class="feedback ' + (passed ? "good" : "bad") + '" role="status"><strong>' +
    (passed ? "Отлично! Все условия выполнены." : "Есть что исправить.") + '</strong><ul>' +
    results.map(r => '<li class="' + (r.ok ? "rule-good" : "rule-bad") + '">' + (r.ok ? "✓ " : "○ ") +
      escapeHTML(ruleLabel(r.rule)) + (r.ok ? " — выполнено" : " — проверь этот пункт") + '</li>').join("") + '</ul></div>';
}

/* Учебная визуализация поддерживаемых элементов HTML */
const PREVIEW_TAGS = new Set(("h1 h2 h3 h4 h5 h6 p br hr strong b em i u mark del small a img video audio source ul ol li table thead tbody tfoot tr th td form label input button textarea select option div span header nav main section article aside footer abbr figure figcaption blockquote pre code sub sup").split(" "));
const PREVIEW_ATTRS = new Set(("id class href src alt width height title placeholder required target rel type name value for lang colspan rowspan controls autoplay muted loop poster checked selected multiple").split(" "));
function renderPreview(host, code, base = host.dataset.base || "") {
  const baseURL = base ? new URL(base, location.href).href : location.href;
  const root = host.shadowRoot || host.attachShadow({ mode: "open" });
  root.replaceChildren();
  const style = document.createElement("style");
  style.textContent = " :host{display:block;color:#151515;font:16px/1.4 Georgia,serif} *{box-sizing:border-box} img,video{max-width:100%} img:not([height]),video:not([height]){height:auto} table{border-collapse:collapse} td,th{border:1px solid #a5a5a5;padding:5px 8px} input,button,textarea,select{font:14px system-ui;max-width:100%;margin:3px} a{color:#2453bd;text-decoration:underline;cursor:pointer} .note{font:13px/1.5 system-ui;color:#525a71;background:#f0f2fa;padding:8px;border-radius:6px} h1,h2,h3{line-height:1.2} ";
  root.append(style);
  const doc = new DOMParser().parseFromString(code, "text/html");
  function draw(node) {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const tag = node.localName;
    if (tag === "iframe") {
      const note = document.createElement("div");
      note.className = "note";
      const source = node.getAttribute("src") || "";
      if (/^https:\/\/www\.youtube\.com\/embed\/[A-Za-z0-9_-]{11}(?:\?[^#]*)?$/.test(source)) {
        const load = document.createElement("button");
        load.type = "button";
        load.textContent = "Загрузить плеер YouTube";
        load.addEventListener("click", () => {
          const frame = document.createElement("iframe");
          frame.src = source;
          frame.title = node.getAttribute("title") || "Видеоплеер YouTube";
          frame.width = "100%";
          frame.height = "200";
          frame.allowFullscreen = true;
          note.replaceChildren(frame);
        });
        note.append(load);
      } else {
        note.textContent = "Встроенная страница: " + (node.getAttribute("title") || source || "iframe");
      }
      return note;
    }
    if (!PREVIEW_TAGS.has(tag)) return null;
    const el = document.createElement(tag);
    for (const attr of node.attributes) {
      if (!PREVIEW_ATTRS.has(attr.name)) continue;
      if (tag === "a" && attr.name === "href") {
        el.setAttribute("data-destination", attr.value);
        try {
          const address = new URL(attr.value, baseURL);
          if (["http:", "https:", "file:", "mailto:", "tel:"].includes(address.protocol)) {
            el.setAttribute("href", attr.value.startsWith("#") ? "#" : address.href);
            if (!attr.value.startsWith("#")) el.target = "_blank";
          }
        } catch (_) { /* Адрес можно исправить в редакторе. */ }
      } else if (attr.name === "src" || attr.name === "poster") {
        try {
          const url = new URL(attr.value, baseURL);
          if (["http:", "https:", "file:"].includes(url.protocol)) el.setAttribute(attr.name, url.href);
        } catch (_) { /* Путь будет показан в сообщении о файле. */ }
      } else if (attr.name !== "target" && attr.name !== "rel") {
        el.setAttribute(attr.name, attr.value);
        if (attr.name === "muted") el.muted = true;
      }
    }
    for (const child of node.childNodes) {
      const rendered = draw(child);
      if (rendered) el.append(rendered);
    }
    if (tag === "img") el.addEventListener("error", () => {
      const note = document.createElement("span");
      note.className = "note";
      note.textContent = "Добавь файл изображения по пути из src. " + (el.getAttribute("alt") || "");
      el.replaceWith(note);
    }, { once: true });
    if (tag === "video" || tag === "audio") el.addEventListener("error", () => {
      const note = document.createElement("div");
      note.className = "note";
      note.textContent = "Проверь адрес медиафайла или добавь свой файл по указанному пути.";
      el.after(note);
    }, { once: true });
    return el;
  }
  const surface = document.createElement("div");
  for (const node of doc.body.childNodes) {
    const rendered = draw(node);
    if (rendered) surface.append(rendered);
  }
  if (!surface.textContent.trim() && !surface.children.length) {
    const note = document.createElement("div");
    note.className = "note";
    const title = doc.querySelector("title");
    const meta = Array.from(doc.querySelectorAll("meta")).map(m => m.getAttribute("charset") || m.getAttribute("name")).filter(Boolean);
    note.textContent = title ? "Название вкладки: " + title.textContent : meta.length
      ? "Сведения в head: " + meta.join(", ") : code.trim() ? "Этот код не содержит видимых элементов." : "Здесь появится результат.";
    surface.append(note);
  }
  surface.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;
    const destination = link.dataset.destination || "";
    if (destination.startsWith("#")) {
      event.preventDefault();
      const target = root.getElementById(destination.slice(1));
      if (target) { target.scrollIntoView({ block: "nearest" }); return; }
      toast("Раздел с таким id не найден.");
    } else if (!link.hasAttribute("href")) {
      event.preventDefault();
      toast("Проверь адрес ссылки.");
    }
  });
  surface.addEventListener("submit", event => {
    event.preventDefault();
    toast("Форма заполнена.");
  });
  root.append(surface);
}
/* Страницы уроков */
function lessonPage(id, part) {
  const l = COURSE[id - 1], isFinal = part === "final";
  const totalPassed = l.topics.filter((_, i) => state.passed[taskKey(id, i + 1)]).length +
    (state.passed[taskKey(id, "final")] ? 1 : 0);
  const topicLinks = l.topics.map((t, i) => {
    const n = i + 1, done = state.passed[taskKey(id, n)];
    return '<a class="toc-link ' + (part === n ? "active" : "") + '" href="' + lessonURL(id, n) + '">' +
      '<span class="toc-num">' + pad(n) + '</span><span>' + escapeHTML(t.name) + '</span>' +
      '<span data-topic-status="' + taskKey(id, n) + '">' + (done ? icon("check", 14) : "") + '</span></a>';
  }).join("");
  let body;
  if (isFinal && !allTopicsPassed(id)) {
    const next = nextPart(id, progress());
    body = '<section class="panel"><div class="panel-label">' + icon("lock", 16) + ' Итоговое задание</div>' +
      '<h2>Сначала заверши практику</h2><p>Для итогового задания выполни задания всех подтем этого урока.</p>' +
      '<a class="btn primary" href="' + lessonURL(id, next) + '">К следующей подтеме ' + icon("arrow", 16) + '</a></section>';
  } else if (isFinal) {
    body = '<section class="panel"><div class="panel-label">' + icon("target", 16) + ' Итог урока</div>' +
      '<h2>Итоговое задание</h2><p>Объедини знания из всех подтем урока.</p></section>' +
      practiceBlock(id, "final", l.final, "Сложный") +
      '<div class="lesson-controls"><button class="btn primary" data-action="mark-lesson" data-id="' + id + '" ' +
      (state.passed[taskKey(id, "final")] && !state.completed.includes(id) ? "" : "disabled") + '>' +
      icon("check", 17) + (state.completed.includes(id) ? " Урок пройден" : " Отметить урок как пройденный") + '</button></div>';
  } else {
    const t = l.topics[part - 1];
    body = '<section class="panel"><div class="panel-label">' + icon("book", 16) + ' Подтема ' + pad(part) + ' из ' + pad(l.topics.length) + '</div>' +
      '<h2>' + escapeHTML(t.name) + '</h2><p>' + escapeHTML(t.theory) + '</p>' +
      '<div class="example-grid">' + codeCard(t.example) + previewCard(t.example, "Результат", id === 14 && part === 12 ? "pages/" : "") + '</div>' +
      '<p><strong>Разбор примера.</strong> ' + escapeHTML(t.note) + '</p>' + explainLines(t.example) +
      '<p class="resource-note" style="margin-top:12px"><strong>Частая ошибка.</strong> ' + escapeHTML(commonMistake(t.example)) + '</p>' +
      (id === 1 ? '<div class="resource-note">Выполни действие в VS Code самостоятельно. Здесь проверяется написанный HTML. ' +
        '<a href="https://code.visualstudio.com/" target="_blank">Скачать VS Code</a> · ' +
        '<a href="https://code.visualstudio.com/docs/configure/keybindings" target="_blank">Сочетания клавиш</a></div>' : "") +
      '</section>' + practiceBlock(id, part, t, t.rules.length >= 3 ? "Средний" : "Лёгкий");
  }
  const prev = isFinal ? l.topics.length : part - 1;
  const next = isFinal ? null : part < l.topics.length ? part + 1 : "final";
  return '<div class="page-heading"><div class="section-kicker">Урок ' + pad(id) + ' из ' + pad(COURSE.length) + '</div>' +
    '<h1>' + escapeHTML(l.title) + '</h1><p>' + escapeHTML(l.description) + ' · ' +
    '<span data-lesson-count="' + id + '">' + totalPassed + '</span> из ' + (l.topics.length + 1) + ' заданий выполнено</p></div>' +
    '<div class="lesson-layout"><div class="lesson-content">' + body +
    '<div class="lesson-controls">' +
    (prev >= 1 ? '<a class="btn" href="' + lessonURL(id, prev) + '">' + icon("left", 16) + ' Предыдущая подтема</a>' : '<span></span>') +
    (next ? '<a class="btn primary" href="' + lessonURL(id, next) + '">' +
      (next === "final" ? "Итоговое задание" : "Следующая подтема") + ' ' + icon("arrow", 16) + '</a>' : "") + '</div>' +
    '<hr class="lesson-divider"><div class="lesson-controls">' +
    (id > 1 ? '<a class="btn" href="' + lessonURL(id - 1) + '">' + icon("left", 16) + ' Предыдущий урок</a>' : '<a class="btn" href="#/home">' + icon("left", 16) + ' На главную</a>') +
    (id < COURSE.length ? '<a class="btn" href="' + lessonURL(id + 1) + '">Следующий урок ' + icon("arrow", 16) + '</a>' : "") + '</div>' +
    '<button class="text-btn" data-action="top">' + icon("arrow", 15) + ' Вернуться наверх</button></div>' +
    '<aside class="panel toc"><h3>Оглавление урока</h3>' + topicLinks + '<hr class="toc-sep">' +
    '<a class="toc-link ' + (isFinal ? "active" : "") + '" href="' + lessonURL(id, "final") + '">' +
    '<span class="toc-num">' + icon("target", 14) + '</span><span>Итоговое задание</span>' +
    '<span data-topic-status="' + taskKey(id, "final") + '">' + (state.passed[taskKey(id, "final")] ? icon("check", 14) : "") + '</span></a></aside></div>';
}
function practiceBlock(id, part, t, level) {
  const key = taskKey(id, part), code = state.drafts[key] || "", passed = !!state.passed[key];
  const base = id === 14 && part === 12 ? "pages/" : "";
  const solution = t.solution || t.example;
  const ruleList = t.rules.map(r => '<code>' + escapeHTML(ruleLabel(r)) + '</code>').join(" ");
  return '<section class="panel practice" data-task="' + key + '">' +
    '<div class="panel-label">' + icon("terminal", 16) + ' Практика</div>' +
    '<div class="practice-title"><h2>' + (part === "final" ? "Большое задание" : "Задание: " + escapeHTML(t.name)) +
    '</h2><span class="level-badge">' + level + '</span></div>' +
    '<p>' + escapeHTML(t.task) + '</p><div class="requirements"><strong>Что использовать</strong> ' + ruleList + '</div>' +
    editorWidget(key, code, "Твой HTML") +
    '<div class="practice-actions button-row"><button class="btn primary" data-action="check" data-key="' + key + '">' + icon("check", 16) + ' Проверить</button>' +
    '<button class="btn" data-action="hint">' + icon("bulb", 16) + ' Показать подсказку</button>' +
    '<button class="btn" data-action="solution">' + icon("eye", 16) + ' Показать решение</button></div>' +
    '<div class="feedback-slot">' + (passed ? '<div class="feedback good">Задание выполнено.</div>' : "") + '</div>' +
    '<div class="reveal-box hint-box" hidden><strong>Подсказка</strong><p>' + escapeHTML(t.hint) + '</p></div>' +
    '<div class="reveal-box solution-box" hidden><strong>Решение</strong><p>' +
    escapeHTML(t.hint) + '</p><div class="example-grid">' + codeCard(solution) + previewCard(solution, "Результат", base) + '</div>' +
    explainLines(solution) + '</div>' +
    '<div class="practice-preview" style="margin-top:12px"><div class="preview-card"><div class="preview-head"><span>' +
    icon("eye", 15) + ' Предпросмотр твоего кода</span></div><div class="preview-surface" data-base="' + base + '" data-task-preview="' + key + '"></div></div></div>' +
    '</section>';
}

const EDITOR_EXAMPLES = [
  { name: "Первая страница", code: initialState().editor },
  { name: "Список", code: '<h2>Мои книги</h2>\n<ul>\n  <li>Сказки</li>\n  <li>Приключения</li>\n</ul>' },
  { name: "Галерея", code: '<h2>Галерея</h2>\n<img src="images/photo.svg" alt="Горы на закате" width="320" height="180">\n<p>Вечер у озера</p>' },
  { name: "Форма", code: '<form>\n  <label for="name">Имя</label>\n  <input id="name" name="name" required>\n  <button type="submit">Готово</button>\n</form>' },
  { name: "Таблица", code: '<table>\n  <thead><tr><th>День</th><th>Тема</th></tr></thead>\n  <tbody><tr><td>Среда</td><td>HTML</td></tr></tbody>\n</table>' }
];
let editorPreview = null;
function editorPage() {
  if (editorPreview === null) editorPreview = state.editor;
  return '<div class="editor-page"><div class="page-heading"><div class="section-kicker">Практическая среда</div>' +
    '<h1>HTML-редактор</h1><p>Изменяй код, запускай его и изучай результат.</p></div>' +
    '<section class="panel"><h2>Песочница HTML</h2><p>Выбери пример или начни с пустого поля.</p>' +
    '<div class="example-list">' + EDITOR_EXAMPLES.map((e, i) =>
      '<button class="btn" data-action="example" data-index="' + i + '">' + escapeHTML(e.name) + '</button>').join("") + '</div>' +
    '<div class="editor-grid">' + editorWidget("editor", state.editor, "index.html") + previewCard(editorPreview, "Предпросмотр") + '</div>' +
    '<div class="button-row"><button class="btn primary" data-action="run">' + icon("play", 17) + ' Запустить</button>' +
    '<button class="btn" data-action="clear">' + icon("close", 16) + ' Очистить</button>' +
    '<button class="btn" data-action="reset-editor">' + icon("reset", 16) + ' Сбросить</button></div>' +
    '<p class="resource-note" style="margin-top:14px">Предпросмотр отображает HTML-элементы курса. Код JavaScript и CSS здесь не запускается.</p></section></div>';
}
function mountPreviews() {
  document.querySelectorAll("[data-preview]").forEach(el => renderPreview(el, el.dataset.preview));
  document.querySelectorAll("[data-task-preview]").forEach(el => renderPreview(el, state.drafts[el.dataset.taskPreview] || ""));
}

function refreshProgress() {
  const p = progress();
  document.querySelectorAll("[data-percent]").forEach(el => el.textContent = p.percent + "%");
  document.querySelectorAll("[data-completed]").forEach(el => el.textContent = p.completed.length);
  document.querySelectorAll("[data-topics-completed]").forEach(el => el.textContent = p.topicCount);
  document.querySelectorAll("[data-progress-bar]").forEach(el => el.style.width = p.percent + "%");
  document.querySelectorAll("[data-topic-status]").forEach(el => {
    el.innerHTML = state.passed[el.dataset.topicStatus] ? icon("check", 14) : "";
  });
  document.querySelectorAll("[data-lesson-nav]").forEach(el => {
    const id = Number(el.dataset.lessonNav), done = state.completed.includes(id);
    const number = el.querySelector(".lesson-num");
    number.classList.toggle("done", done);
    number.innerHTML = done ? icon("check", 13) : pad(id);
  });
  document.querySelectorAll("[data-lesson-count]").forEach(el => {
    const id = Number(el.dataset.lessonCount);
    el.textContent = COURSE[id - 1].topics.filter((_, i) => state.passed[taskKey(id, i + 1)]).length +
      (state.passed[taskKey(id, "final")] ? 1 : 0);
  });
  const mark = document.querySelector('[data-action="mark-lesson"]');
  if (mark) {
    const id = Number(mark.dataset.id), done = state.completed.includes(id);
    mark.disabled = done || !state.passed[taskKey(id, "final")];
    mark.innerHTML = icon("check", 17) + (done ? " Урок пройден" : " Отметить урок как пройденный");
  }
}
function updateWidget(textarea) {
  const area = textarea.closest(".editor-area");
  area.querySelector(".highlight").innerHTML = highlight(textarea.value) + "\n";
  area.querySelector(".gutter").textContent = lineNumbers(textarea.value);
  syncScroll(textarea);
}
function syncScroll(textarea) {
  const area = textarea.closest(".editor-area");
  const high = area.querySelector(".highlight"), gutter = area.querySelector(".gutter");
  high.scrollTop = textarea.scrollTop;
  high.scrollLeft = textarea.scrollLeft;
  gutter.scrollTop = textarea.scrollTop;
}
function getTask(key) {
  const m = key.match(/^l(\d+)-(?:t(\d+)|(final))$/);
  if (!m) return null;
  const id = Number(m[1]), l = COURSE[id - 1];
  return l ? { id, task: m[3] ? l.final : l.topics[Number(m[2]) - 1] } : null;
}
function searchResults(value) {
  const box = document.getElementById("search-results");
  const q = value.toLocaleLowerCase("ru").replace(/[<>]/g, "").trim();
  if (!q) { box.hidden = true; return; }
  const results = [];
  COURSE.forEach((l, i) => {
    const nameMatch = (l.title + " " + l.description).toLocaleLowerCase("ru").includes(q);
    if (nameMatch) results.push({ id: i + 1, part: 1, title: l.title, detail: "Урок " + pad(i + 1) });
    l.topics.forEach((t, j) => {
      const text = (t.name + " " + t.theory + " " + t.example + " " + t.rules.join(" ")).toLocaleLowerCase("ru");
      if (text.includes(q)) results.push({ id: i + 1, part: j + 1, title: t.name, detail: "Урок " + pad(i + 1) + " · " + l.title });
    });
  });
  box.innerHTML = results.length ? results.slice(0, 10).map(r =>
    '<a class="search-result" href="' + lessonURL(r.id, r.part) + '"><strong>' + escapeHTML(r.title) +
    '</strong><small>' + escapeHTML(r.detail) + '</small></a>').join("")
    : '<div class="search-empty">Ничего не найдено. Попробуй другое слово.</div>';
  box.hidden = false;
}
function setEditor(code, run = true) {
  state.editor = code;
  if (run) editorPreview = code;
  const textarea = document.querySelector('[data-editor="editor"]');
  if (textarea) { textarea.value = code; updateWidget(textarea); }
  const preview = document.querySelector(".editor-page [data-preview]");
  if (run && preview) renderPreview(preview, code);
  save();
}
async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    toast("Код скопирован.");
  } catch (_) {
    const el = document.createElement("textarea");
    el.value = code;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.append(el);
    el.select();
    const copied = document.execCommand("copy");
    el.remove();
    toast(copied ? "Код скопирован." : "Не удалось скопировать код.");
  }
}
document.addEventListener("input", event => {
  const el = event.target;
  if (el.id === "search") { searchResults(el.value); return; }
  if (!el.matches("[data-editor]")) return;
  const key = el.dataset.editor;
  updateWidget(el);
  if (key === "editor") {
    state.editor = el.value;
  } else {
    state.drafts[key] = el.value;
    if (state.passed[key]) {
      delete state.passed[key];
      const info = getTask(key);
      if (info) {
        state.completed = state.completed.filter(n => n !== info.id);
        delete state.passed[taskKey(info.id, "final")];
      }
      const block = el.closest(".practice");
      block.querySelector(".feedback-slot").innerHTML = '<div class="feedback">Код изменён. Проверь его снова.</div>';
      refreshProgress();
    }
    const host = el.closest(".practice").querySelector("[data-task-preview]");
    clearTimeout(previewTimer);
    const value = el.value;
    previewTimer = setTimeout(() => { if (host.isConnected) renderPreview(host, value); }, 200);
  }
  save();
});
document.addEventListener("scroll", event => {
  if (event.target.matches && event.target.matches("[data-editor]")) syncScroll(event.target);
}, true);
document.addEventListener("keydown", event => {
  const el = event.target;
  if (el.matches && el.matches("[data-editor]") && event.key === "Tab") {
    event.preventDefault();
    const start = el.selectionStart, end = el.selectionEnd;
    el.setRangeText("  ", start, end, "end");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) && !el.isContentEditable) {
    event.preventDefault();
    document.getElementById("search").focus();
  }
  if (event.key === "Escape") {
    document.body.classList.remove("menu-open");
    const results = document.getElementById("search-results");
    if (results) results.hidden = true;
    if (el.id === "search") el.blur();
  }
});
document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!event.target.closest(".search-wrap")) {
    const results = document.getElementById("search-results");
    if (results) results.hidden = true;
  }
  if (event.target.closest(".skip-link")) {
    event.preventDefault();
    document.getElementById("main").focus();
    document.getElementById("main").scrollIntoView();
    return;
  }
  if (!button || button.disabled) {
    if (event.target.closest("a[href^='#/']")) document.body.classList.remove("menu-open");
    return;
  }
  const action = button.dataset.action;
  if (button.tagName === "A") event.preventDefault();
  if (action === "theme") {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = state.theme;
    button.innerHTML = icon(state.theme === "dark" ? "sun" : "moon", 20);
    button.setAttribute("aria-label", state.theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему");
    save();
  } else if (action === "menu" || action === "menu-close") {
    document.body.classList.toggle("menu-open", action === "menu");
  } else if (action === "all-lessons") {
    showAll = button.classList.contains("feature-card") ? true : !showAll;
    const main = document.getElementById("main");
    main.innerHTML = homePage(progress(), showAll) + homeFooter();
    document.getElementById("course-section").scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (action === "copy") {
    copyCode(button.dataset.code || "");
  } else if (action === "hint" || action === "solution") {
    const block = button.closest(".practice");
    const box = block.querySelector(action === "hint" ? ".hint-box" : ".solution-box");
    box.hidden = !box.hidden;
    button.setAttribute("aria-expanded", String(!box.hidden));
    button.innerHTML = icon(action === "hint" ? "bulb" : "eye", 16) + " " +
      (box.hidden ? "Показать " : "Скрыть ") + (action === "hint" ? "подсказку" : "решение");
    if (!box.hidden && action === "solution") {
      box.querySelectorAll("[data-preview]").forEach(el => renderPreview(el, el.dataset.preview));
    }
  } else if (action === "check") {
    const key = button.dataset.key, info = getTask(key);
    if (!info || !info.task) return;
    const block = button.closest(".practice");
    const code = block.querySelector("[data-editor]").value;
    const results = checkRules(code, info.task.rules);
    const success = results.every(r => r.ok) && (key !== taskKey(info.id, "final") || allTopicsPassed(info.id));
    block.querySelector(".feedback-slot").innerHTML = feedbackHTML(results);
    if (success) {
      state.passed[key] = true;
      state.drafts[key] = code;
      toast("Задание выполнено.");
    } else {
      delete state.passed[key];
      state.completed = state.completed.filter(n => n !== info.id);
    }
    renderPreview(block.querySelector("[data-task-preview]"), code);
    refreshProgress();
    save();
  } else if (action === "mark-lesson") {
    const id = Number(button.dataset.id);
    if (!allTopicsPassed(id) || !state.passed[taskKey(id, "final")]) return;
    if (!state.completed.includes(id)) state.completed.push(id);
    save();
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
    toast("Урок отмечен как пройденный.");
  } else if (action === "reset-progress") {
    if (!window.confirm("Сбросить выполненные задания, черновики и прогресс курса?")) return;
    state.completed = [];
    state.passed = {};
    state.drafts = {};
    state.last = 1;
    save();
    render();
    toast("Прогресс сброшен.");
  } else if (action === "run") {
    editorPreview = state.editor;
    const preview = document.querySelector(".editor-page [data-preview]");
    if (preview) renderPreview(preview, editorPreview);
    toast("Предпросмотр обновлён.");
  } else if (action === "clear") {
    setEditor("");
    toast("Редактор очищен.");
  } else if (action === "reset-editor" || action === "example") {
    const i = action === "example" ? Number(button.dataset.index) : state.exampleIndex;
    state.exampleIndex = EDITOR_EXAMPLES[i] ? i : 0;
    setEditor(EDITOR_EXAMPLES[state.exampleIndex].code);
    toast(action === "example" ? "Пример загружен." : "Пример восстановлен.");
  }
});
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
});
render();
