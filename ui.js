/* Общие элементы интерфейса */
const ICONS = {
  code: '<path d="m8 8-5 4 5 4m8-8 5 4-5 4m-3-11-2 14"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2z"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',
  file: '<path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v6h5M8 13h7m-7 4h7"/>',
  text: '<path d="M4 6h16M12 6v14M8 20h8"/>',
  type: '<path d="M4 6h12M10 6v14M6 20h8m3-7h4m-2-2v5"/>',
  link: '<path d="M10 13a4 4 0 0 0 6 .3l3-3a4 4 0 0 0-5.7-5.7l-2 2m2.7 4.4a4 4 0 0 0-6-.3l-3 3a4 4 0 0 0 5.7 5.7l2-2"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 3 3 3-4 6 6"/>',
  play: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 8 6 4-6 4z"/>',
  audio: '<path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 4v16"/>',
  form: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8m-8 5h8m-8 4h4"/>',
  sliders: '<path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5m-18 5 9 5 9-5"/>',
  message: '<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 9h8m-8 4h5"/>',
  rocket: '<path d="M14 5c3-2 6-2 7-2 0 3-1 7-4 10l-5 5-6-6 5-5 3-2zM7 11l-4 1-1 5 5-1m6 1-1 5 5-1 1-5"/><circle cx="16" cy="8" r="1.5"/>',
  book: '<path d="M12 6c-3-3-6-3-9-2v14c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2zm0 0v14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon: '<path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  bulb: '<path d="M9 18h6m-5 3h4m-5-6c0-2-3-3-3-7a6 6 0 1 1 12 0c0 4-3 5-3 7z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
};
function icon(name, size = 20) {
  return '<svg class="icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.file) + '</svg>';
}
function escapeHTML(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
function plural(n, one, few, many) {
  const a = n % 10, b = n % 100;
  return b >= 11 && b <= 14 ? many : a === 1 ? one : a >= 2 && a <= 4 ? few : many;
}
const pad = n => String(n).padStart(2, "0");
const lessonURL = (n, part = 1) => '#/lesson/' + n + '/' + part;
const featureColors = ["violet", "cyan", "blue", "pink"];

function sidebar(route, progress) {
  const active = route.type === "lesson" ? route.id : 0;
  return '<aside class="sidebar" id="sidebar">' +
    '<a class="brand" href="#/home"><span class="brand-mark">' + icon("code", 26) + '</span><span><strong>HTML Школа</strong><small>Учебная платформа</small></span></a>' +
    '<div class="side-scroll"><nav class="side-main" aria-label="Основная навигация">' +
    '<a class="side-link ' + (route.type === "home" ? "active" : "") + '" href="#/home">' + icon("home") + '<span>Главная</span></a>' +
    '<a class="side-link ' + (route.type === "editor" ? "active" : "") + '" href="#/editor">' + icon("terminal") + '<span>HTML-редактор</span></a></nav>' +
    '<div class="side-label">Программа курса <span>24</span></div>' +
    '<nav class="lesson-nav" aria-label="Уроки курса">' + COURSE.map((l, i) => {
      const n = i + 1, done = progress.completed.includes(n);
      return '<a href="' + lessonURL(n) + '" data-lesson-nav="' + n + '" class="lesson-link ' + (active === n ? "active" : "") + '" ' + (active === n ? 'aria-current="page"' : "") + '><span class="lesson-num ' + (done ? "done" : "") + '">' + (done ? icon("check", 13) : pad(n)) + '</span><span>' + escapeHTML(l.title) + '</span></a>';
    }).join("") + '</nav></div>' +
    '<div class="side-progress"><div class="side-progress-head"><span>' + icon("target", 18) + ' Твой прогресс</span><b data-percent>' + progress.percent + '%</b></div>' +
    '<div class="progress-track"><span data-progress-bar style="width:' + progress.percent + '%"></span></div>' +
    '<small><span data-completed>' + progress.completed.length + '</span> из 24 уроков пройдено</small>' +
    '<small class="topic-progress"><span data-topics-completed>' + progress.topicCount + '</span> из ' + progress.totalTopics + ' подтем выполнено</small></div></aside>';
}

function header(route, theme) {
  const crumb = route.type === "lesson" ? 'Урок ' + pad(route.id) : route.type === "editor" ? "HTML-редактор" : "Главная";
  return '<header class="topbar"><div class="top-left"><button class="icon-btn menu-toggle" data-action="menu" aria-label="Открыть меню">' + icon("menu") + '</button>' +
    '<div class="breadcrumbs"><span>Учебная платформа</span>' + icon("chevron", 15) + '<strong>' + crumb + '</strong></div></div>' +
    '<div class="top-actions"><div class="search-wrap"><label class="search-box">' + icon("search", 19) +
    '<input id="search" type="search" placeholder="Поиск по урокам и тегам" autocomplete="off" aria-label="Поиск по урокам и тегам"><kbd>/</kbd></label>' +
    '<div class="search-results" id="search-results" hidden></div></div>' +
    '<button class="icon-btn theme-btn" data-action="theme" aria-label="' + (theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему") + '" title="Сменить тему">' + icon(theme === "dark" ? "sun" : "moon", 20) + '</button></div></header>';
}

function homePage(progress, showAll) {
  const next = nextLesson(progress);
  const features = [
    ["book", "24+ урока", "От основ до проекта", 'data-action="all-lessons"'],
    ["target", "Практические задания", "После каждой подтемы", 'href="' + lessonURL(next) + '"'],
    ["terminal", "Интерактивный редактор", "Пиши и проверяй код", 'href="#/editor"'],
    ["rocket", "Создай свой первый сайт", "Итоговый проект", 'href="' + lessonURL(24) + '"']
  ];
  return '<section class="hero"><div class="hero-grid"></div><div class="hero-copy">' +
    '<div class="eyebrow"><span class="eyebrow-dot"></span> Интерактивный курс</div>' +
    '<h1>HTML от А до Я</h1><p>Научись создавать сайты с нуля. Изучай HTML, выполняй задания и создавай собственные проекты.</p>' +
    '<div class="hero-actions"><a class="btn primary" href="' + lessonURL(1) + '">' + icon("play", 19) + ' Начать обучение</a>' +
    '<a class="btn secondary" href="' + lessonURL(next, nextPart(next, progress)) + '">' + icon("arrow", 18) + ' Продолжить обучение</a></div></div>' +
    '<img class="hero-art" src="images/hero-code.svg" alt="" width="460" height="300"></section>' +
    '<section class="features" aria-label="Возможности курса">' + features.map((f, i) =>
      '<a class="feature-card ' + featureColors[i] + '" ' + (i === 0 ? 'href="#/home" ' : "") + f[3] + '><span class="feature-icon">' + icon(f[0], 23) + '</span>' +
      '<span class="feature-arrow">' + icon("chevron", 15) + '</span><strong>' + f[1] + '</strong><small>' + f[2] + '</small></a>').join("") + '</section>' +
    '<section class="course-section" id="course-section"><div class="section-heading"><div><div class="section-kicker">Учебный маршрут</div><h2>Программа курса <span class="count-pill">24 урока</span></h2>' +
    '<p>Изучай темы по порядку и закрепляй знания на практике.</p></div>' +
    '<button class="text-btn" data-action="all-lessons">' + (showAll ? "Свернуть" : "Все уроки") + ' ' + icon(showAll ? "down" : "arrow", 17) + '</button></div>' +
    '<div class="course-grid">' + (showAll ? COURSE : COURSE.slice(0, 6)).map((l, i) => {
      const n = i + 1, done = progress.completed.includes(n);
      return '<a class="course-card" href="' + lessonURL(n) + '"><div class="course-card-top"><span class="course-icon ' + featureColors[i % 4] + '">' + icon(l.icon, 24) + '</span>' +
        '<span class="lesson-tag">' + (done ? icon("check", 13) + ' Пройдено' : 'Урок ' + pad(n)) + '</span></div>' +
        '<h3>' + escapeHTML(l.title) + '</h3><p>' + escapeHTML(l.description) + '</p>' +
        '<div class="card-bottom"><span>' + icon("book", 15) + ' ' + l.topics.length + ' ' + plural(l.topics.length, "подтема", "подтемы", "подтем") + '</span><span class="card-arrow">' + icon("arrow", 17) + '</span></div></a>';
    }).join("") + '</div></section>';
}

function nextLesson(progress) {
  if (Number.isInteger(progress.last) && progress.last >= 1 && progress.last <= COURSE.length &&
      !progress.completed.includes(progress.last)) return progress.last;
  for (let n = 1; n <= COURSE.length; n++) if (!progress.completed.includes(n)) return n;
  return COURSE.length;
}
function nextPart(n, progress) {
  const i = COURSE[n - 1].topics.findIndex((_, j) => !progress.passed['l' + n + '-t' + (j + 1)]);
  return i < 0 ? "final" : i + 1;
}
