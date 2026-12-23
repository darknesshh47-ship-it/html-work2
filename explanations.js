/* Пояснения к строкам учебных примеров */
const TAG_NOTES = {
  html: "корень документа", head: "сведения о документе", body: "видимое содержимое",
  meta: "настройка документа", title: "название вкладки", h1: "главный заголовок",
  h2: "заголовок раздела", h3: "подраздел", h4: "четвёртый уровень заголовка",
  h5: "пятый уровень заголовка", h6: "шестой уровень заголовка", p: "абзац",
  br: "перенос строки", hr: "переход к другой теме", strong: "важная фраза",
  b: "визуальное выделение", em: "смысловое ударение", i: "особое обозначение слова",
  u: "текстовая аннотация", mark: "выделение маркером", del: "удалённый текст",
  small: "примечание", a: "ссылка", img: "изображение", video: "видеоплеер",
  audio: "аудиоплеер", source: "источник медиа", iframe: "встроенная страница",
  ul: "маркированный список", ol: "нумерованный список", li: "пункт списка",
  table: "таблица", tr: "строка", th: "заголовочная ячейка", td: "ячейка данных",
  thead: "группа заголовочных строк", tbody: "основные строки", tfoot: "итоговые строки",
  form: "группа полей формы", label: "подпись поля", input: "поле ввода",
  button: "кнопка", textarea: "многострочное поле", select: "список выбора",
  option: "вариант выбора", div: "группа элементов", span: "фрагмент строки",
  header: "вводная часть", nav: "навигация", main: "главное содержимое",
  section: "тематический раздел", article: "самостоятельный материал",
  aside: "дополнение", footer: "нижняя часть", abbr: "сокращение",
  figure: "иллюстрация с подписью", figcaption: "подпись иллюстрации"
};
const ATTR_NOTES = {
  lang: "язык", charset: "кодировка", name: "имя", content: "значение настройки",
  href: "адрес перехода", src: "путь к файлу", alt: "описание изображения",
  width: "ширина", height: "высота", class: "имя группы", id: "уникальное имя",
  target: "место открытия", rel: "отношение ссылки", controls: "кнопки управления",
  autoplay: "автозапуск", muted: "начальное состояние без звука", loop: "повтор",
  poster: "обложка", type: "тип", for: "связь подписи с полем",
  required: "обязательное поле", placeholder: "пример ввода", value: "значение",
  title: "пояснение", colspan: "число столбцов", rowspan: "число строк"
};
function explainLines(code) {
  const lines = code.split("\n").filter(line => line.trim());
  return '<details class="line-notes"><summary>Разобрать код по строкам</summary><ol>' + lines.map(line => {
    const notes = [];
    for (const match of line.matchAll(/<!--.*?-->|<!doctype[^>]*>|<([a-z][\w-]*)\b([^>]*)>/gi)) {
      if (match[0].startsWith("<!--")) { notes.push("Комментарий остаётся в исходном коде."); continue; }
      if (/^<!doctype/i.test(match[0])) { notes.push("DOCTYPE задаёт современный режим HTML."); continue; }
      const tag = match[1].toLowerCase();
      if (!TAG_NOTES[tag]) continue;
      let note = tag + " — " + TAG_NOTES[tag];
      const attrs = Array.from(match[2].matchAll(/([a-z][\w-]*)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi), a => a[1].toLowerCase())
        .filter(a => ATTR_NOTES[a]);
      if (attrs.length) note += ". " + attrs.map(a => a + " — " + ATTR_NOTES[a]).join(". ");
      notes.push(note + ".");
    }
    return '<li><code>' + escapeHTML(line.trim()) + '</code><p>' +
      escapeHTML(notes.join(" ") || "Закрывающие теги завершают соответствующие элементы.") + '</p></li>';
  }).join("") + '</ol></details>';
}
function commonMistake(code) {
  const tips = [
    [/<img\b/i, "Проверь имя файла, расширение и папку в src. Добавь alt с описанием."],
    [/<video\b|<audio\b/i, "Проверь путь к файлу и добавь controls, чтобы увидеть кнопки плеера."],
    [/<label\b/i, "Значение for у label должно совпадать с id поля."],
    [/<a\b/i, "Проверь href. У якоря текст после # должен совпадать с id раздела."],
    [/<table\b/i, "Размещай ячейки th и td внутри строк tr."],
    [/<ul\b|<ol\b/i, "Вкладывай пункты li в ul или ol."],
    [/<h[1-6]\b/i, "Выбирай уровень заголовка по структуре страницы и закрывай парный тег."]
  ];
  const found = tips.find(([pattern]) => pattern.test(code));
  return found ? found[1] : "Проверь вложенность элементов и закрывающие теги у парных элементов.";
}
