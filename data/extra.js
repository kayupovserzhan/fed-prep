(function () {
  const V = FED.V;

  FED.add({
    id: 'html-semantics', block: 'extra', grades: ['J', 'M'], title: 'Семантический HTML', sub: 'теги со смыслом, формы, SEO',
    tags: 'html semantic header main nav article section button form label seo',
    matrix: ['Вне матрицы, но спрашивают почти всегда'],
    body: `
<p class="lead">Семантика означает, что тег описывает <b>смысл</b> содержимого, а не внешний вид. Это нужно скринридерам, поисковикам, браузеру (поведение по умолчанию) и коллегам.</p>
${V.layers([
  { t: '&lt;header&gt;', d: 'шапка страницы или секции: логотип, навигация', c: 1 },
  { t: '&lt;nav&gt;', d: 'основная навигация', c: 6 },
  { t: '&lt;main&gt;', d: 'главный контент (один на странице)', c: 2 },
  { t: '&lt;article&gt; / &lt;section&gt;', d: 'самостоятельная единица / тематический раздел с заголовком', c: 5 },
  { t: '&lt;aside&gt;', d: 'побочное: фильтры, реклама', c: 4 },
  { t: '&lt;footer&gt;', d: 'подвал', c: 0 },
], { cap: 'Типичный скелет страницы' })}
${V.versus(`
<div class="btn" onclick="save()">Сохранить</div>
<!-- нет фокуса с клавиатуры, Enter/Space
     не работают, скринридер не знает,
     что это кнопка -->`, `
<button type="button" @click="save">Сохранить</button>
<!-- фокус, клавиатура, роль: бесплатно -->`, { bad: 'div вместо кнопки', good: 'button', lang: 'html' })}
${V.table(['Нужно', 'Тег'], [
  ['Действие на странице', '<code>&lt;button&gt;</code>'],
  ['Переход по адресу', '<code>&lt;a href&gt;</code>'],
  ['Заголовки по иерархии (не по размеру!)', '<code>&lt;h1&gt;</code>…<code>&lt;h6&gt;</code>, без пропусков уровней'],
  ['Список', '<code>&lt;ul&gt;/&lt;ol&gt;</code> + <code>&lt;li&gt;</code>'],
  ['Табличные данные', '<code>&lt;table&gt;</code> с <code>&lt;th scope&gt;</code>'],
  ['Подпись поля', '<code>&lt;label for&gt;</code>'],
  ['Картинка со смыслом / декоративная', '<code>alt="описание"</code> / <code>alt=""</code>'],
])}
${V.code(`
<form @submit.prevent="onSubmit">
  <label for="email">Email</label>
  <input id="email" type="email" autocomplete="email" required
         :aria-invalid="!!errors.email" aria-describedby="email-err" />
  <p id="email-err" v-if="errors.email">{{ errors.email }}</p>
  <button type="submit">Войти</button>   <!-- Enter в поле отправит форму -->
</form>
`, { lang: 'html' })}
`,
    say: `<p>«Семантический HTML описывает смысл: header, nav, main, article, section, footer, правильная иерархия заголовков, button для действий и ссылки для переходов, label у полей, alt у картинок. Это даёт доступность (скринридеры и клавиатура), SEO и правильное поведение браузера по умолчанию без лишнего JS.»</p>`,
  }, [
    { type: 'mcq', q: 'Чем <code>&lt;div @click&gt;</code> хуже <code>&lt;button&gt;</code>?', opts: ['Ничем', 'Нет фокуса с клавиатуры, Enter/Space и роли для скринридера', 'div медленнее рендерится', 'button нельзя стилизовать'], a: 1 },
    { type: 'mcq', q: 'Когда использовать <code>&lt;a&gt;</code>, а когда <code>&lt;button&gt;</code>?', opts: ['Без разницы', 'a для перехода по адресу, button для действия на странице', 'a только для внешних ссылок', 'button только в формах'], a: 1 },
    { type: 'mcq', q: 'Какой alt у декоративной картинки-разделителя?', opts: ['alt="картинка"', 'alt="" (пустой)', 'без атрибута alt', 'alt="decor.png"'], a: 1 },
    { type: 'oral', q: 'Зачем нужна семантическая вёрстка?', answer: '<p>Доступность: скринридеры строят навигацию по landmarks и заголовкам, нативные элементы дают фокус и клавиатуру. SEO: поисковики понимают структуру. Поведение по умолчанию: submit формы по Enter, переходы по ссылкам. Поддерживаемость: код читается.</p>', points: ['Доступность (роли, клавиатура)', 'SEO', 'Нативное поведение', 'Читаемость кода', 'Примеры тегов'] },
  ]);

  FED.add({
    id: 'css-layout', block: 'extra', grades: ['J', 'M'], title: 'CSS: box model, Flexbox, Grid', sub: 'интерактивные песочницы',
    tags: 'css box model box-sizing flexbox grid layout responsive media query',
    matrix: ['Вне матрицы, классика собеседований'],
    body: `
<h2>Box model</h2>
${V.w('box')}
${V.callout('tip', 'Почти везде пишут', '<code>*, *::before, *::after { box-sizing: border-box; }</code>: тогда width включает padding и border, и считать проще.')}

<h2>Flexbox: одно направление</h2>
${V.w('flex')}
${V.table(['Свойство элемента', 'Что делает'], [
  ['<code>flex: 1</code>', 'занять свободное место (grow 1, shrink 1, basis 0)'],
  ['<code>flex-shrink: 0</code>', 'не сжиматься (иконки, аватары)'],
  ['<code>min-width: 0</code>', 'разрешить сжатие ниже ширины контента (иначе длинный текст ломает layout)'],
  ['<code>align-self</code>', 'выравнивание одного элемента'],
  ['<code>order</code>', 'визуальный порядок (на порядок фокуса не влияет!)'],
])}

<h2>Grid: две оси</h2>
${V.code(`
.layout {
  display: grid;
  grid-template-columns: 240px 1fr;            /* сайдбар + контент */
  grid-template-areas: "aside main";
  gap: 16px;
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); /* адаптив без media queries */
  gap: 12px;
}
@media (max-width: 640px) {
  .layout { grid-template-columns: 1fr; grid-template-areas: "main" "aside"; }
}
`, { lang: 'css' })}
<div class="viz"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px">${Array.from({ length: 7 }, (_, i) => `<div class="tile col-${(i % 6) + 1}" style="text-align:center;font-weight:700">card ${i + 1}</div>`).join('')}</div>
<div class="viz-cap">Живой пример <code>repeat(auto-fill, minmax(110px, 1fr))</code>: поверни телефон или измени ширину окна</div></div>
${V.table(['', 'Flexbox', 'Grid'], [
  ['Оси', 'одна (строка ИЛИ столбец)', 'две (строки И столбцы)'],
  ['Подход', 'от контента', 'от сетки'],
  ['Лучше для', 'панели, тулбары, выравнивание внутри', 'макет страницы, галереи, формы в колонках'],
])}
`,
    say: `<p>«Box model: content, padding, border, margin. При content-box width это только контент, при border-box он включает padding и border, поэтому глобально ставлю border-box. Flexbox раскладывает по одной оси: justify-content по главной, align-items по поперечной, flex: 1 растягивает. Grid работает с двумя осями: шаблоны колонок, areas, repeat(auto-fill, minmax()) для адаптивной сетки без медиазапросов. Flex беру для компонентов, grid для макетов.»</p>`,
  }, [
    { type: 'mcq', q: 'width: 200px; padding: 20px; border: 5px; box-sizing: content-box. Видимая ширина?', opts: ['200px', '250px', '225px', '240px'], a: 1, ex: '200 + 2·20 + 2·5 = 250. С border-box было бы 200.' },
    { type: 'mcq', q: 'Как отцентрировать элемент по обеим осям во flex-контейнере?', opts: ['text-align: center', 'justify-content: center; align-items: center', 'margin: center', 'vertical-align: middle'], a: 1 },
    { type: 'mcq', q: 'Длинный текст во flex-элементе не даёт ему сжаться и ломает строку. Что поможет?', opts: ['flex-grow: 0', 'min-width: 0 (+ overflow/ellipsis)', 'display: block', 'z-index'], a: 1 },
    { type: 'mcq', q: 'Что делает <code>repeat(auto-fill, minmax(200px, 1fr))</code>?', opts: ['Ровно 200 колонок', 'Столько колонок шириной от 200px, сколько влезает, с растяжением на остаток', 'Одна колонка', 'Ошибка синтаксиса'], a: 1 },
    { type: 'oral', q: 'Когда выбрать Flexbox, а когда Grid?', answer: '<p>Flexbox для одномерной раскладки от контента: тулбары, кнопки в ряд, выравнивание внутри карточки. Grid для двумерной раскладки от сетки: макет страницы, галереи, сложные формы, grid-template-areas, auto-fill/minmax для адаптивности. Часто вместе: grid для каркаса, flex внутри блоков.</p>', points: ['Одна ось vs две оси', 'Контент-first vs сетка-first', 'Примеры для каждого', 'Совместное использование'] },
  ]);

  FED.add({
    id: 'css-cascade', block: 'extra', grades: ['J', 'M'], title: 'Каскад, специфичность, позиционирование', sub: 'почему стиль не применился и z-index не работает',
    tags: 'css cascade specificity important position relative absolute fixed sticky z-index stacking context',
    matrix: ['Вне матрицы'],
    body: `
<h2>Какой стиль победит</h2>
${V.flow([
  { t: '1. Важность', d: '!important (лучше избегать)', c: 3 },
  { t: '2. @layer', d: 'порядок каскадных слоёв', c: 4 },
  { t: '3. Специфичность', d: 'ID > класс > тег', c: 1 },
  { t: '4. Порядок', d: 'при равенстве побеждает позднее правило', c: 2 },
], { cap: 'Inline style="" сильнее любого селектора (кроме !important)' })}
${V.w('spec')}

<h2>position</h2>
${V.table(['Значение', 'Относительно чего', 'В потоке?'], [
  ['<code>static</code>', '—', '✓'],
  ['<code>relative</code>', 'своего обычного места', '✓ (место сохраняется)'],
  ['<code>absolute</code>', 'ближайшего предка с position ≠ static', '✗'],
  ['<code>fixed</code>', 'окна (viewport)*', '✗'],
  ['<code>sticky</code>', 'прилипает при скролле внутри родителя', '✓'],
], { cap: '*если у предка есть transform/filter, fixed позиционируется относительно него' })}

<h2>Почему z-index: 9999 не помогает</h2>
${V.nest({ label: 'body', c: 0, vars: [], children: [
  { label: '.header (position: relative; z-index: 2)', c: 2, vars: ['.dropdown z-index: 9999'], children: [] },
  { label: '.modal-root (position: relative; z-index: 3)', c: 1, vars: ['.modal z-index: 1'], children: [] },
] }, { cap: 'dropdown заперт в контексте наложения .header (2), поэтому .modal (внутри 3) всё равно выше' })}
<p><b>Контекст наложения</b> создают: position + z-index, <code>opacity &lt; 1</code>, <code>transform</code>, <code>filter</code>, <code>isolation: isolate</code> и др. z-index сравнивается только внутри одного контекста. Решение для модалок и дропдаунов: рендерить их в конце body через <code>&lt;Teleport to="body"&gt;</code>.</p>
`,
    say: `<p>«Каскад: сначала важность (!important), затем слои, затем специфичность (ID, классы и атрибуты и псевдоклассы, теги), а при равенстве порядок правил. Inline-стили сильнее селекторов. position: relative смещает элемент от своего места и становится точкой отсчёта для absolute, fixed привязан к viewport, sticky прилипает при скролле. z-index работает внутри контекста наложения, который создают z-index, opacity, transform и т.д., поэтому модалки выношу через Teleport.»</p>`,
  }, [
    { type: 'mcq', q: 'Что специфичнее: <code>#nav a</code> или <code>.menu .item .link a</code>?', opts: ['#nav a', '.menu .item .link a', 'Одинаково', 'Зависит от порядка'], a: 0, ex: '(1,0,1) против (0,3,1): один ID сильнее любого количества классов.' },
    { type: 'mcq', q: 'Относительно чего позиционируется <code>position: absolute</code>?', opts: ['Окна', 'Ближайшего предка с position не static', 'Родителя всегда', 'Документа всегда'], a: 1 },
    { type: 'mcq', q: 'У дропдауна z-index: 9999, но он под модалкой с z-index: 10. Вероятная причина?', opts: ['Баг браузера', 'Дропдаун внутри другого контекста наложения с меньшим z-index', 'z-index больше 999 не работает', 'Нужно !important'], a: 1 },
    { type: 'oral', q: 'Как браузер решает, какой CSS-стиль применить к элементу?', answer: '<p>Собирает все подходящие объявления. Сравнивает происхождение и важность (!important), каскадные слои, специфичность (a, b, c: ID / классы, атрибуты и псевдоклассы / теги и псевдоэлементы), при равенстве побеждает последнее. Inline-стили выше селекторов. Наследуемые свойства берутся от родителя, если не заданы.</p>', points: ['!important', '@layer', 'Специфичность (a,b,c)', 'Порядок объявления', 'Inline-стили и наследование'] },
  ]);

  FED.add({
    id: 'a11y', block: 'extra', grades: ['J', 'M', 'S'], title: 'Доступность (a11y)', sub: 'клавиатура, ARIA, контраст',
    tags: 'accessibility a11y aria keyboard focus contrast screen reader wcag',
    matrix: ['Вне матрицы, но часто спрашивают'],
    body: `
${V.tiles([
  { big: '⌨️', sm: '<b>Клавиатура</b>: всё доступно через Tab/Enter/Space/Esc, виден фокус (:focus-visible)', c: 1 },
  { big: '🔊', sm: '<b>Скринридер</b>: семантика, label, alt, понятные имена кнопок', c: 2 },
  { big: '🎨', sm: '<b>Контраст</b>: текст ≥ 4.5:1 (WCAG AA), не только цветом передавать смысл', c: 5 },
  { big: '🔍', sm: '<b>Масштаб</b>: rem-единицы, не ломается при 200% зуме', c: 4 },
])}
${V.callout('info', 'Первое правило ARIA', 'Не используй ARIA, если есть нативный элемент. <code>&lt;button&gt;</code> лучше, чем <code>&lt;div role="button" tabindex="0"&gt;</code> с ручной обработкой клавиш.')}
${V.code(`
<!-- кнопка-иконка: нужно доступное имя -->
<button aria-label="Закрыть" @click="close"><XIcon aria-hidden="true" /></button>

<!-- динамические сообщения озвучиваются -->
<div role="status" aria-live="polite">{{ savedMessage }}</div>

<!-- раскрывашка -->
<button :aria-expanded="open" aria-controls="menu" @click="open = !open">Меню</button>
<ul id="menu" v-show="open">…</ul>
`, { lang: 'html' })}
<h2>Модальное окно: чек-лист</h2>
${V.flow([
  { t: 'Открыли', d: 'фокус внутрь (на заголовок или первое поле)', c: 1 },
  { t: 'Внутри', d: 'focus trap: Tab не уходит за модалку; role="dialog" aria-modal; aria-labelledby', c: 5 },
  { t: 'Esc', d: 'закрывает', c: 4 },
  { t: 'Закрыли', d: 'фокус возвращается на кнопку, открывшую модалку', c: 2 },
], { cap: 'Нативный <dialog> с showModal() даёт большую часть этого бесплатно' })}
<p><b>Как проверять:</b> пройти страницу только клавиатурой, Lighthouse/axe DevTools, включить скринридер (VoiceOver / NVDA), проверить контраст.</p>
`,
    say: `<p>«Доступность это клавиатура, скринридеры, контраст и масштабирование. Начинаю с семантического HTML и нативных элементов, ARIA добавляю только когда нативного нет: aria-label для иконок, aria-expanded для раскрывашек, aria-live для динамических сообщений. Фокус всегда виден. В модалке фокус переносится внутрь, удерживается, закрывается по Esc и возвращается на исходную кнопку. Проверяю клавиатурой, axe/Lighthouse и скринридером.»</p>`,
  }, [
    { type: 'mcq', q: 'Кнопка содержит только SVG-иконку. Что добавить?', opts: ['title на svg', 'aria-label="Закрыть" на button (и aria-hidden на иконку)', 'Ничего', 'role="img"'], a: 1 },
    { type: 'mcq', q: 'Первое правило ARIA?', opts: ['Добавлять role ко всем div', 'Не использовать ARIA, если есть подходящий нативный элемент', 'Всегда aria-live', 'aria-hidden на всё декоративное и интерактивное'], a: 1 },
    { type: 'mcq', q: 'Куда вернуть фокус после закрытия модального окна?', opts: ['На body', 'На элемент, который открыл модалку', 'На первую ссылку страницы', 'Никуда'], a: 1 },
    { type: 'mcq', q: 'Как сделать, чтобы скринридер озвучил «Сохранено» после сохранения?', opts: ['alert()', 'Контейнер с role="status" / aria-live="polite"', 'console.log', 'title'], a: 1 },
    { type: 'oral', q: 'Как ты делаешь интерфейс доступным? Что проверяешь в первую очередь?', answer: '<p>Семантика и нативные элементы, label у полей, alt у картинок, иерархия заголовков. Клавиатура: всё достижимо, видимый focus-visible, логичный порядок, модалки с focus trap и Esc. Контраст по WCAG AA, смысл не только цветом. ARIA точечно: имена, состояния, live regions. Проверка: только клавиатурой, axe/Lighthouse, скринридер, зум 200%.</p>', points: ['Семантический HTML', 'Клавиатура и фокус', 'Контраст и цвет', 'ARIA только по необходимости', 'Инструменты проверки'] },
  ]);
})();
