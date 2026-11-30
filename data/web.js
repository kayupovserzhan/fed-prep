(function () {
  const V = FED.V;

  // ============ Как работает браузер ============
  FED.add({
    id: 'web-browser', block: 'web', grades: ['J', 'M', 'S'], title: 'Как браузер показывает страницу', sub: 'critical rendering path, reflow, Web Vitals',
    tags: 'browser rendering dns dom cssom render tree layout paint composite reflow repaint defer async web vitals lcp inp cls',
    matrix: ['J: цепочка URL → запрос → HTML/CSS/JS → отображение', 'M: DNS, DOM/CSSOM, render tree, layout, paint', 'S: critical rendering path, layout/paint/composite, long tasks, Web Vitals; профилирование UI'],
    body: `
<h2>От URL до пикселей</h2>
${V.flow([
  { t: 'URL', d: 'парсинг, проверка кэша', c: 0 },
  { t: 'DNS', d: 'домен → IP', c: 6 },
  { t: 'TCP + TLS', d: 'соединение и шифрование', c: 6 },
  { t: 'HTTP-запрос', d: 'GET / → HTML', c: 1 },
  { t: 'Парсинг HTML → DOM', d: 'встретил CSS/JS: догружает', c: 2 },
  { t: 'CSS → CSSOM', d: '', c: 2 },
  { t: 'Render tree', d: 'DOM + CSSOM, только видимое', c: 5 },
  { t: 'Layout', d: 'геометрия: размеры и позиции', c: 4 },
  { t: 'Paint', d: 'пиксели по слоям', c: 3 },
  { t: 'Composite', d: 'склейка слоёв на GPU', c: 1 },
], { cap: 'Critical rendering path: всё, что нужно для первого кадра' })}

<h2>Что блокирует рендер</h2>
<ul><li><b>CSS блокирует рендер</b>: без CSSOM браузер не знает, как рисовать.</li><li><b>Обычный &lt;script&gt; блокирует парсер</b>: HTML ждёт загрузки и выполнения.</li></ul>
${V.timeline({ max: 10, step: 2, unit: '', labelW: 110, lanes: [
  { t: '<script>', bars: [{ s: 0, e: 3, t: 'парсинг', c: 2 }, { s: 3, e: 6, t: 'загрузка', c: 5 }, { s: 6, e: 7, t: 'exec', c: 3 }, { s: 7, e: 10, t: 'парсинг', c: 2 }] },
  { t: 'async', bars: [{ s: 0, e: 4, t: 'парсинг', c: 2 }, { s: 4, e: 5, t: 'exec', c: 3 }, { s: 5, e: 8, t: 'парсинг', c: 2 }] },
  { t: '  загрузка', bars: [{ s: 1, e: 4, t: 'параллельно', c: 5 }] },
  { t: 'defer', bars: [{ s: 0, e: 7, t: 'парсинг не прерывается', c: 2 }, { s: 7, e: 8, t: 'exec', c: 3 }] },
  { t: '  загрузка', bars: [{ s: 1, e: 4, t: 'параллельно', c: 5 }] },
] }, { cap: 'async выполняется сразу после загрузки (порядок не гарантирован). defer выполняется после парсинга, по порядку. type="module" ведёт себя как defer' })}

<h2>Reflow, repaint, composite</h2>
${V.table(['Изменение', 'Layout', 'Paint', 'Composite', 'Цена'], [
  ['width, height, top, margin, font-size', '✓', '✓', '✓', '💰💰💰'],
  ['color, background, box-shadow', '✗', '✓', '✓', '💰💰'],
  ['transform, opacity', '✗', '✗', '✓', '💰'],
], { cap: 'Анимируй transform и opacity: они выполняются на GPU без пересчёта геометрии' })}
${V.versus(`
// layout thrashing: чтение-запись по очереди
items.forEach((el) => {
  const h = el.offsetHeight;      // чтение → форсированный layout
  el.style.height = h + 10 + 'px'; // запись → layout устарел
});`, `
// сначала все чтения, потом все записи
const hs = items.map((el) => el.offsetHeight);
items.forEach((el, i) => {
  el.style.height = hs[i] + 10 + 'px';
});`, { bad: 'N принудительных layout', good: 'Один layout' })}

<h2>Core Web Vitals</h2>
${V.tiles([
  { big: 'LCP ≤ 2.5s', sm: '<b>Largest Contentful Paint</b>: когда отрисован самый большой элемент (герой-картинка, заголовок)', c: 2 },
  { big: 'INP ≤ 200ms', sm: '<b>Interaction to Next Paint</b>: задержка реакции на клик или ввод. Враги: long tasks', c: 1 },
  { big: 'CLS ≤ 0.1', sm: '<b>Cumulative Layout Shift</b>: «прыжки» контента. Лечится размерами для img и резервом места', c: 4 },
])}
${V.table(['Метрика плохая', 'Частые причины', 'Что делать'], [
  ['LCP', 'тяжёлая картинка, медленный сервер, render-blocking CSS/JS', 'preload LCP-изображения, SSR/CDN, сжатие, fetchpriority="high"'],
  ['INP', 'long tasks > 50 мс, тяжёлые обработчики, огромный DOM', 'разбить задачи, Web Worker, виртуализация, debounce'],
  ['CLS', 'img без размеров, вставка баннеров, веб-шрифты', 'width/height или aspect-ratio, резерв места, font-display'],
])}
`,
    say: `<p>«Браузер резолвит DNS, устанавливает TCP и TLS, отправляет запрос, парсит HTML в DOM и CSS в CSSOM, строит render tree, считает layout, рисует paint и склеивает слои в composite. CSS блокирует рендер, обычный script блокирует парсер, поэтому использую defer или module. Изменение геометрии вызывает layout, цвета вызывают paint, transform и opacity только composite. Избегаю layout thrashing. Качество оцениваю по Web Vitals: LCP, INP, CLS, профилирую во вкладке Performance.»</p>`,
  }, [
    { type: 'mcq', q: 'Чем <code>defer</code> отличается от <code>async</code>?', opts: ['Ничем', 'defer выполняется после парсинга HTML и по порядку; async сразу после загрузки, порядок не гарантирован', 'async блокирует парсер', 'defer работает только для модулей'], a: 1 },
    { type: 'mcq', q: 'Анимацию какого свойства браузер выполнит дешевле всего?', opts: ['left', 'width', 'transform', 'margin-top'], a: 2 },
    { type: 'mcq', q: 'Что такое layout thrashing?', opts: ['Слишком много CSS-файлов', 'Чередование чтения геометрии и записи стилей, которое вызывает много принудительных layout', 'Мигание при загрузке шрифтов', 'Ошибка гидрации'], a: 1 },
    { type: 'mcq', q: 'Картинки без width/height сдвигают контент при загрузке. Какая метрика страдает?', opts: ['LCP', 'INP', 'CLS', 'TTFB'], a: 2 },
    { type: 'mcq', q: 'Что идёт раньше при открытии сайта по домену?', opts: ['TLS handshake', 'DNS lookup', 'Парсинг HTML', 'Layout'], a: 1 },
    { type: 'mcq', q: 'Что измеряет INP?', opts: ['Время до первого байта', 'Задержку от взаимодействия пользователя до следующей отрисовки', 'Скорость загрузки картинок', 'Сдвиги макета'], a: 1 },
    { type: 'oral', q: 'Что происходит, когда пользователь вводит URL и нажимает Enter?', answer: '<p>Парсинг URL, проверка кэша / HSTS → DNS → TCP + TLS → HTTP-запрос, сервер отвечает HTML → парсинг в DOM, параллельная загрузка ресурсов (CSS блокирует рендер, sync JS блокирует парсер) → CSSOM → render tree → layout → paint → composite. Дальше JS навешивает интерактивность, догружаются картинки, срабатывают DOMContentLoaded/load.</p>', points: ['DNS, TCP, TLS', 'HTTP-запрос и ответ', 'DOM и CSSOM', 'Блокирующие ресурсы (CSS, sync script, defer/async)', 'Render tree → layout → paint → composite'] },
  ]);

  // ============ HTTP и кэш ============
  FED.add({
    id: 'web-http', block: 'web', grades: ['J', 'M', 'S'], title: 'HTTP: методы, статусы, заголовки, кэш', sub: 'Cache-Control, ETag, HTTP/2/3',
    tags: 'http methods status codes headers cache-control etag 304 redirect http2 http3 quic tls cdn',
    matrix: ['J: основные методы, status codes 2xx/4xx/5xx, назначение headers', 'M: headers, redirects, Cache-Control, reflow/repaint и DevTools Performance', 'S: HTTP/1.1 vs HTTP/2/3, TLS, CDN, Cache-Control/ETag, invalidation; stale data'],
    body: `
<h2>Анатомия запроса и ответа</h2>
${V.code(`
GET /api/products?page=2 HTTP/1.1        ← метод, путь, версия
Host: shop.example.com
Accept: application/json                 ← заголовки
Authorization: Bearer eyJhbGci...
                                         ← пустая строка, дальше тело (у GET нет)

HTTP/1.1 200 OK                          ← статус
Content-Type: application/json; charset=utf-8
Cache-Control: max-age=60
ETag: "a1b2c3"

{"items":[...],"total":120}              ← тело
`, { lang: 'sh' })}

<h2>Методы</h2>
${V.table(['Метод', 'Смысл', 'Тело', 'Безопасный', 'Идемпотентный'], [
  ['GET', 'получить', '✗', '✓', '✓'],
  ['POST', 'создать / действие', '✓', '✗', '✗'],
  ['PUT', 'заменить целиком', '✓', '✗', '✓'],
  ['PATCH', 'изменить частично', '✓', '✗', '✗*'],
  ['DELETE', 'удалить', 'обычно ✗', '✗', '✓'],
], { cap: 'Идемпотентный: повтор запроса даёт тот же итоговый результат на сервере. *PATCH может быть идемпотентным по реализации' })}

<h2>Статус-коды</h2>
${V.tiles([
  { big: '200', sm: 'OK', c: 2 }, { big: '201', sm: 'Created: ресурс создан', c: 2 }, { big: '204', sm: 'No Content: успех без тела', c: 2 },
  { big: '301 / 308', sm: 'перемещён навсегда', c: 6 }, { big: '302 / 307', sm: 'временный редирект', c: 6 }, { big: '304', sm: 'Not Modified: бери из кэша', c: 6 },
  { big: '400', sm: 'Bad Request: кривой запрос', c: 5 }, { big: '401', sm: 'Unauthorized: не аутентифицирован', c: 5 }, { big: '403', sm: 'Forbidden: нет прав', c: 5 },
  { big: '404', sm: 'Not Found', c: 5 }, { big: '409', sm: 'Conflict: конфликт версий / дубль', c: 5 }, { big: '422', sm: 'Unprocessable: ошибки валидации', c: 5 },
  { big: '429', sm: 'Too Many Requests: rate limit', c: 5 }, { big: '500', sm: 'Internal Server Error', c: 3 }, { big: '502 / 503 / 504', sm: 'шлюз / недоступен / таймаут', c: 3 },
], { cap: '2xx успех · 3xx перенаправление · 4xx ошибка клиента · 5xx ошибка сервера' })}
${V.callout('info', '307/308 vs 301/302', '307 и 308 гарантируют, что метод и тело сохранятся (POST останется POST). При 301 и 302 браузеры исторически меняют POST на GET.')}

<h2>Кэширование</h2>
${V.flow([
  { t: 'Нужен ресурс', c: 0 },
  { t: 'Есть в кэше и свежий (max-age)?', d: '→ взять из кэша, без сети', c: 2 },
  { t: 'Устарел, но есть ETag?', d: '→ запрос с If-None-Match', c: 5 },
  { t: '304 Not Modified', d: '→ кэш снова свежий, тело не передаётся', c: 6 },
  { t: '200 + новое тело', d: '→ обновить кэш', c: 1, a: 'или' },
], { v: true })}
${V.seq([{ t: 'Браузер', c: 0 }, { t: 'Сервер', c: 1 }], [
  { f: 0, to: 1, t: 'GET /app.css' },
  { f: 1, to: 0, t: '200, ETag: "v1", Cache-Control: no-cache', dash: true },
  { note: 'no-cache: хранить можно, но перед использованием проверить', at: 0, span: 1 },
  { f: 0, to: 1, t: 'GET /app.css, If-None-Match: "v1"' },
  { f: 1, to: 0, t: '304 Not Modified (без тела)', dash: true, c: 2 },
])}
${V.table(['Директива Cache-Control', 'Значение'], [
  ['<code>max-age=N</code>', 'свежий N секунд, можно не ходить в сеть'],
  ['<code>no-cache</code>', 'хранить можно, но <b>всегда ревалидировать</b> (а не «не кэшировать»!)'],
  ['<code>no-store</code>', 'не хранить вообще (персональные данные)'],
  ['<code>private</code> / <code>public</code>', 'только браузер / можно CDN и прокси'],
  ['<code>immutable</code>', 'не ревалидировать даже при перезагрузке'],
  ['<code>stale-while-revalidate=N</code>', 'отдать устаревшее сразу, обновить в фоне'],
])}
${V.callout('tip', 'Стратегия для SPA', '<code>index.html</code>: <code>no-cache</code> (всегда свежий список ассетов). <code>app.3f9a1c.js</code> (хэш в имени): <code>max-age=31536000, immutable</code>. Новый деплой даёт новые имена файлов, поэтому старый кэш не мешает.')}

<h2>HTTP/1.1 vs HTTP/2 vs HTTP/3</h2>
${V.table(['', 'HTTP/1.1', 'HTTP/2', 'HTTP/3'], [
  ['Транспорт', 'TCP', 'TCP', 'QUIC поверх UDP'],
  ['Параллельные запросы', '~6 соединений на домен', 'мультиплексирование в одном соединении', 'мультиплексирование'],
  ['Head-of-line blocking', 'на уровне HTTP', 'на уровне TCP (потеря пакета тормозит все потоки)', 'нет: потоки независимы'],
  ['Заголовки', 'текст', 'бинарные, сжатие HPACK', 'QPACK'],
  ['Установка соединения', 'TCP + TLS', 'TCP + TLS', '1-RTT, 0-RTT при повторе'],
], { cap: 'Под HTTP/2 устарели доменный шардинг и склейка всех файлов в один бандл' })}
${V.callout('info', 'CDN', 'Сеть серверов ближе к пользователю: меньше задержка, кэш статики, защита от DDoS. Инвалидация: хэши в именах файлов или purge по пути/тегу.')}
`,
    say: `<p>«Методы: GET читает, POST создаёт, PUT заменяет, PATCH частично меняет, DELETE удаляет. GET, PUT и DELETE идемпотентны. Статусы: 2xx успех, 3xx редиректы и 304, 4xx ошибки клиента (401 не аутентифицирован, 403 нет прав, 422 валидация, 429 лимит), 5xx ошибки сервера. Кэш: max-age для свежести, no-cache для обязательной ревалидации через ETag и 304, no-store запрещает хранение. Для SPA index.html отдаю с no-cache, а хэшированные ассеты с годовым immutable. HTTP/2 мультиплексирует потоки в одном TCP, HTTP/3 на QUIC убирает блокировку TCP.»</p>`,
  }, [
    { type: 'mcq', q: 'Что означает <code>Cache-Control: no-cache</code>?', opts: ['Ничего не кэшировать', 'Хранить можно, но перед использованием ревалидировать у сервера', 'Кэшировать только на CDN', 'Кэшировать навсегда'], a: 1, ex: 'Не хранить вообще: это no-store.' },
    { type: 'mcq', q: 'Что значит ответ 304?', opts: ['Ресурс перемещён', 'Ресурс не изменился, используй кэшированную копию', 'Нужно авторизоваться', 'Сервер перегружен'], a: 1 },
    { type: 'mcq', q: 'Какой кэш выставить для <code>app.3f9a1c.js</code> с хэшем в имени?', opts: ['no-store', 'no-cache', 'max-age=31536000, immutable', 'max-age=0'], a: 2 },
    { type: 'mcq', q: 'Что решает HTTP/3 по сравнению с HTTP/2?', opts: ['Добавляет мультиплексирование', 'Убирает head-of-line blocking на уровне TCP за счёт QUIC/UDP', 'Отменяет TLS', 'Позволяет больше 6 соединений'], a: 1 },
    { type: 'mcq', q: 'Какие методы идемпотентны?', opts: ['GET, POST', 'GET, PUT, DELETE', 'POST, PATCH', 'Только GET'], a: 1 },
    { type: 'mcq', q: 'Сервер вернул 500 на сохранение формы. Чья ошибка?', opts: ['Клиента: неверные данные', 'Сервера', 'Сети', 'Браузера'], a: 1, ex: 'Ошибки валидации данных клиента обычно 400/422.' },
    { type: 'oral', q: 'Как бы ты настроил кэширование для SPA, чтобы пользователи сразу получали новую версию после деплоя?', answer: '<p>Сборщик добавляет хэш содержимого в имена JS/CSS. Эти файлы отдаю с Cache-Control: public, max-age=31536000, immutable. index.html отдаю с no-cache (ревалидация по ETag), поэтому после деплоя браузер получит новый HTML со ссылками на новые файлы. API: по ситуации, private/no-store для персональных данных. На CDN purge index.html при деплое. Учитываю service worker, если он есть.</p>', points: ['Хэши в именах файлов', 'Долгий immutable для ассетов', 'no-cache + ETag для index.html', 'Разные политики для API', 'CDN purge / service worker'] },
  ]);

  // ============ Безопасность ============
  FED.add({
    id: 'web-security', block: 'web', grades: ['M', 'S'], title: 'Безопасность: SOP, CORS, XSS, CSRF, cookies, CSP', sub: 'атаки и защита',
    tags: 'security same origin policy cors preflight xss csrf cookie httponly secure samesite csp token storage',
    matrix: ['M: Same-Origin Policy, CORS/preflight, XSS/CSRF, HttpOnly/Secure/SameSite', 'S: CSP, cookie flags и token storage; реальные attack vectors и mitigation'],
    body: `
<h2>Same-Origin Policy</h2>
<p><b>Origin</b> = протокол + хост + порт. Скрипт может свободно читать ответы только своего origin.</p>
${V.table(['Сравниваем с https://shop.com', 'Same origin?', 'Почему'], [
  ['https://shop.com/cart', '✓', 'путь не важен'],
  ['http://shop.com', '✗', 'другой протокол'],
  ['https://api.shop.com', '✗', 'другой хост (поддомен тоже!)'],
  ['https://shop.com:8443', '✗', 'другой порт'],
])}

<h2>CORS: как сервер разрешает чужой origin</h2>
${V.seq([{ t: 'Браузер (shop.com)', c: 0 }, { t: 'api.shop.com', c: 1 }], [
  { note: 'PUT + JSON + Authorization → «непростой» запрос → preflight', at: 0 },
  { f: 0, to: 1, t: 'OPTIONS /orders  Origin: https://shop.com' },
  { f: 1, to: 0, t: 'Access-Control-Allow-Origin: https://shop.com, Allow-Methods: PUT', dash: true, c: 2 },
  { f: 0, to: 1, t: 'PUT /orders (настоящий запрос)' },
  { f: 1, to: 0, t: '200 + Access-Control-Allow-Origin', dash: true, c: 2 },
], { cap: 'Без нужных заголовков браузер не отдаст ответ JS-коду (запрос при этом мог дойти до сервера!)' })}
${V.table(['Простой запрос (без preflight)', 'Нужен preflight'], [
  ['GET, HEAD, POST', 'PUT, PATCH, DELETE'],
  ['Content-Type: text/plain, form-urlencoded, multipart', 'Content-Type: application/json'],
  ['только «безопасные» заголовки', 'Authorization, X-Custom-Header'],
])}
${V.callout('warn', 'Важно про CORS', '<ul><li>CORS это защита <b>в браузере</b>. curl и сервер-сервер его не замечают.</li><li>CORS настраивается на <b>сервере</b>, на фронте «починить» нельзя (только прокси в dev или BFF).</li><li>С cookies (<code>credentials: "include"</code>) нельзя <code>Allow-Origin: *</code>, нужен конкретный origin и <code>Allow-Credentials: true</code>.</li></ul>')}

<h2>XSS: внедрение скрипта</h2>
${V.flow([
  { t: 'Злоумышленник', d: 'оставляет комментарий: &lt;img src=x onerror="steal()"&gt;', c: 3 },
  { t: 'Сайт', d: 'вставляет его как HTML (v-html / innerHTML)', c: 5 },
  { t: 'Жертва', d: 'открывает страницу → скрипт выполняется в её сессии', c: 3 },
  { t: 'Итог', d: 'кража токенов из localStorage, действия от имени пользователя', c: 3 },
])}
${V.versus(`
<div v-html="comment.text" />
<!-- любой HTML пользователя → XSS -->`, `
<div>{{ comment.text }}</div>
<!-- интерполяция экранирует HTML -->
<!-- если HTML нужен: DOMPurify.sanitize() -->`, { bad: 'Уязвимо', good: 'Безопасно', lang: 'html' })}
${V.code(`
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-r4nd0m';     ← только свои и помеченные nonce скрипты
  img-src 'self' https://cdn.shop.com;
  connect-src 'self' https://api.shop.com;
  frame-ancestors 'none';               ← защита от clickjacking
`, { lang: 'sh', label: 'CSP: второй рубеж против XSS' })}

<h2>CSRF: запрос от имени пользователя</h2>
${V.seq([{ t: 'evil.com', c: 3 }, { t: 'Браузер жертвы', c: 0 }, { t: 'bank.com', c: 1 }], [
  { f: 0, to: 1, t: 'страница с автосабмит-формой' },
  { f: 1, to: 2, t: 'POST /transfer + cookie сессии автоматически!', c: 3 },
  { note: 'Сервер видит валидную cookie → выполняет перевод', at: 2 },
])}
<p><b>Защита:</b> <code>SameSite=Lax/Strict</code> у cookie (браузер не отправит её с кросс-сайтового POST), CSRF-токен в форме или заголовке, проверка <code>Origin</code>, неизменяющие GET.</p>

<h2>Флаги cookie</h2>
${V.table(['Флаг', 'Что делает', 'Защищает от'], [
  ['<code>HttpOnly</code>', 'JS не может прочитать (document.cookie)', 'кражи через XSS'],
  ['<code>Secure</code>', 'только по HTTPS', 'перехвата в сети'],
  ['<code>SameSite=Strict</code>', 'не отправляется ни с одного чужого сайта', 'CSRF (но ломает переходы по ссылкам с залогином)'],
  ['<code>SameSite=Lax</code>', 'отправляется только при навигации GET верхнего уровня', 'CSRF в большинстве случаев (дефолт в Chrome)'],
  ['<code>SameSite=None; Secure</code>', 'всегда (кросс-сайт)', 'ничего, нужно для встраиваемых виджетов'],
])}

<h2>Где хранить токен</h2>
${V.table(['', 'localStorage', 'Память (переменная)', 'HttpOnly cookie'], [
  ['Читается из JS (XSS украдёт)', '✓ уязвимо', '✓ но живёт до перезагрузки', '✗ защищено'],
  ['Отправляется автоматически (CSRF)', '✗', '✗', '✓ нужен SameSite / токен'],
  ['Переживает перезагрузку', '✓', '✗', '✓'],
], { cap: 'Частое решение: access token в памяти (короткий), refresh token в HttpOnly Secure SameSite cookie' })}
`,
    say: `<p>«Origin это протокол, хост и порт. SOP запрещает читать ответы чужого origin. CORS это механизм на стороне сервера: заголовки Access-Control-Allow-*. Для непростых запросов (PUT, JSON, Authorization) браузер сначала шлёт preflight OPTIONS. XSS: внедрение скрипта через неэкранированный вывод, защищают экранирование, отказ от v-html или санитайзинг и CSP. CSRF: запрос от имени пользователя с его cookie, защищают SameSite, CSRF-токен и проверка Origin. Cookie с сессией ставлю HttpOnly, Secure, SameSite. Токен в localStorage уязвим к XSS, поэтому лучше refresh в HttpOnly cookie, а access в памяти.»</p>`,
  }, [
    { type: 'mcq', q: 'Одинаков ли origin у <code>https://a.com</code> и <code>https://a.com:8443</code>?', opts: ['Да', 'Нет: разный порт', 'Да, если один сертификат', 'Зависит от браузера'], a: 1 },
    { type: 'mcq', q: 'Какой запрос вызовет preflight?', opts: ['GET без заголовков', 'POST с Content-Type: application/json', 'GET картинки через img', 'POST формы text/plain'], a: 1 },
    { type: 'mcq', q: 'В консоли CORS error. Где исправлять?', opts: ['Добавить mode: "no-cors" в fetch', 'На сервере: вернуть Access-Control-Allow-Origin и т.д. (или проксировать через свой бэкенд)', 'Отключить SOP в браузере', 'Добавить заголовок Origin вручную'], a: 1, ex: 'no-cors даст opaque-ответ, который нельзя прочитать.' },
    { type: 'mcq', q: 'Чем опасен <code>v-html="userComment"</code>?', opts: ['Медленным рендером', 'XSS: выполнится внедрённый пользователем HTML/JS', 'Ошибкой гидрации', 'Ничем'], a: 1 },
    { type: 'mcq', q: 'Что даёт флаг <code>HttpOnly</code>?', opts: ['Cookie передаётся только по HTTP', 'Cookie нельзя прочитать из JavaScript', 'Cookie не уходит на другие сайты', 'Cookie удаляется при закрытии вкладки'], a: 1 },
    { type: 'mcq', q: 'Какой флаг cookie в первую очередь защищает от CSRF?', opts: ['HttpOnly', 'Secure', 'SameSite', 'Max-Age'], a: 2 },
    { type: 'oral', q: 'Где хранить JWT на фронтенде? Какие риски у каждого варианта?', answer: '<p>localStorage: просто, но любой XSS читает токен. Память: XSS не прочитает его постфактум, но токен теряется при перезагрузке. HttpOnly cookie: недоступна JS, но отправляется автоматически, поэтому нужна защита от CSRF (SameSite, CSRF-токен, проверка Origin). Компромисс: короткий access token в памяти, refresh token в HttpOnly; Secure; SameSite cookie, refresh по 401. Плюс CSP и экранирование против XSS.</p>', points: ['Риск XSS для localStorage', 'Риск CSRF для cookie', 'HttpOnly + Secure + SameSite', 'Схема access в памяти + refresh в cookie', 'CSP / экранирование как базовая защита'] },
  ]);

  // ============ Хранилища и DOM ============
  FED.add({
    id: 'web-storage', block: 'web', grades: ['J'], title: 'Storage и DOM', sub: 'localStorage, sessionStorage, cookie, IndexedDB',
    tags: 'localstorage sessionstorage cookie indexeddb dom performance',
    matrix: ['J: localStorage/sessionStorage/cookie; влияние тяжёлого DOM/JS на UI'],
    body: `
${V.table(['', 'localStorage', 'sessionStorage', 'Cookie', 'IndexedDB'], [
  ['Объём', '~5–10 МБ', '~5 МБ', '~4 КБ на cookie', 'сотни МБ+'],
  ['Живёт', 'пока не удалят', 'пока открыта вкладка', 'до Expires / сессии', 'пока не удалят'],
  ['Видно', 'всем вкладкам origin', 'только этой вкладке', 'origin + сервер', 'всем вкладкам origin'],
  ['Уходит на сервер', '✗', '✗', '✓ с каждым запросом', '✗'],
  ['API', 'синхронный, строки', 'синхронный, строки', 'document.cookie / заголовки', 'асинхронный, объекты'],
  ['Для чего', 'настройки, черновики', 'состояние шага формы', 'сессия, авторизация', 'офлайн-данные, кэш'],
])}
${V.code(`
localStorage.setItem('theme', 'dark');
const settings = JSON.parse(localStorage.getItem('settings') ?? '{}'); // хранятся только СТРОКИ

window.addEventListener('storage', (e) => {   // срабатывает в ДРУГИХ вкладках
  if (e.key === 'theme') applyTheme(e.newValue);
});
`)}
${V.callout('warn', 'Осторожно', '<ul><li>Не храни там токены и персональные данные: доступно любому скрипту на странице (XSS).</li><li>localStorage синхронный: большие JSON блокируют main thread.</li><li>В приватном режиме и при запрете cookies доступ может бросить исключение, оборачивай в try/catch.</li></ul>')}

<h2>Почему тяжёлый DOM тормозит</h2>
${V.flow([
  { t: 'Много узлов', d: '10 000+ элементов', c: 3 },
  { t: 'Дольше style и layout', d: 'на каждое изменение', c: 5 },
  { t: 'Больше памяти', d: '', c: 5 },
  { t: 'Медленный отклик', d: 'клики, скролл (плохой INP)', c: 3 },
])}
<ul><li>Рендерь только видимое: пагинация, виртуализация, lazy-блоки.</li><li>Не держи огромный скрытый DOM через <code>v-show</code>, если он редко нужен (<code>v-if</code>).</li><li>Тяжёлые вычисления не в обработчиках событий.</li></ul>
`,
    say: `<p>«localStorage живёт бессрочно и общий для вкладок, sessionStorage живёт пока открыта вкладка. Оба синхронные, около 5 МБ, хранят только строки. Cookie маленькие и отправляются на сервер с каждым запросом, поэтому подходят для сессии с флагами HttpOnly и Secure. Для больших офлайн-данных есть асинхронный IndexedDB. В storage не храню токены, потому что их читает любой скрипт при XSS. Большой DOM замедляет layout и отклик, поэтому рендерю только видимое.»</p>`,
  }, [
    { type: 'mcq', q: 'Сколько живут данные в sessionStorage?', opts: ['Бессрочно', 'Пока открыта вкладка', '24 часа', 'До перезагрузки страницы'], a: 1, ex: 'Перезагрузку sessionStorage переживает, а закрытие вкладки нет.' },
    { type: 'mcq', q: 'Какое хранилище автоматически отправляется на сервер с каждым запросом?', opts: ['localStorage', 'sessionStorage', 'Cookie', 'IndexedDB'], a: 2 },
    { type: 'output', q: 'Что выведет код?', code: `
localStorage.setItem('n', 5);
console.log(typeof localStorage.getItem('n'));`, opts: ["'number'", "'string'", "'object'", "'undefined'"], a: 1, ex: 'Значения приводятся к строке.' },
    { type: 'mcq', q: 'Где хранить 50 МБ данных для офлайн-режима?', opts: ['localStorage', 'Cookie', 'IndexedDB', 'sessionStorage'], a: 2 },
    { type: 'oral', q: 'Сравни localStorage, sessionStorage и cookie. Что из этого подходит для токена авторизации?', answer: '<p>localStorage: бессрочно, общий для вкладок, ~5 МБ, синхронный, только строки. sessionStorage: та же модель, но одна вкладка. Cookie: ~4 КБ, отправляется на сервер, флаги HttpOnly/Secure/SameSite. Для авторизации лучше HttpOnly cookie: JS не может её прочитать. Web Storage уязвим к XSS.</p>', points: ['Время жизни каждого', 'Область видимости (вкладки/сервер)', 'Объём и синхронность', 'Cookie и флаги', 'Риски XSS для токенов'] },
  ]);
})();
