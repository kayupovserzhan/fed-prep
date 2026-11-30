(function () {
  const V = FED.V;

  FED.add({
    id: 'be-api', block: 'backend', grades: ['J', 'M', 'S'], title: 'Клиент-сервер, REST, ошибки, пагинация', sub: 'как фронт говорит с бэком',
    tags: 'rest api client server request response pagination cursor offset filtering sorting validation errors idempotency',
    matrix: ['J: клиент-серверная модель, методы, статусы, 401 vs 403, request/response, обработка ошибок, CORS', 'M: REST, frontend vs backend validation, authentication vs authorization, 400/401/403/404/409/422/429/5xx, pagination, headers', 'S: идемпотентность, проектирование REST endpoint, filtering/sorting/searching'],
    body: `
${V.seq([{ t: 'Браузер (клиент)', c: 2 }, { t: 'API (сервер)', c: 1 }, { t: 'База данных', c: 4 }], [
  { f: 0, to: 1, t: 'GET /api/orders?status=paid&page=2' },
  { note: 'проверка токена, прав, валидация параметров', at: 1 },
  { f: 1, to: 2, t: 'SELECT … LIMIT 20 OFFSET 20' },
  { f: 2, to: 1, t: 'строки', dash: true },
  { f: 1, to: 0, t: '200 { items, total } (JSON)', dash: true },
], { cap: 'Клиент не ходит в БД напрямую: только через API, который проверяет права' })}

<h2>REST: ресурсы + методы</h2>
${V.table(['Действие', 'Запрос', 'Ответ'], [
  ['Список заказов', '<code>GET /orders?status=paid&amp;sort=-createdAt&amp;page=2</code>', '200 { items, total }'],
  ['Один заказ', '<code>GET /orders/42</code>', '200 / 404'],
  ['Создать', '<code>POST /orders</code> + body', '201 + Location / объект'],
  ['Заменить', '<code>PUT /orders/42</code>', '200 / 204'],
  ['Изменить часть', '<code>PATCH /orders/42</code> { status }', '200'],
  ['Удалить', '<code>DELETE /orders/42</code>', '204'],
  ['Вложенный ресурс', '<code>GET /users/7/orders</code>', '200'],
], { cap: 'URL это существительные (ресурсы), действие выражено методом. Не /getOrders, не /deleteOrder?id=42' })}

<h2>Пагинация</h2>
${V.table(['', 'Offset: ?page=3&amp;limit=20', 'Cursor: ?after=eyJpZCI6NDJ9&amp;limit=20'], [
  ['Перейти на страницу N', '✓', '✗ только вперёд/назад'],
  ['Новые записи во время листания', '✗ дубли и пропуски', '✓ стабильно'],
  ['Производительность на больших offset', '✗ БД всё равно сканирует пропущенное', '✓ по индексу'],
  ['Где уместно', 'таблицы в админке', 'бесконечная лента, большие данные'],
])}

<h2>Ошибки → понятный UI</h2>
${V.table(['Статус', 'Что показать пользователю / сделать'], [
  ['400 / 422', 'ошибки у полей формы (сервер вернул { field: message })'],
  ['401', 'попробовать refresh токена → иначе на логин'],
  ['403', '«Нет доступа», не предлагать повторить'],
  ['404', 'страница «Не найдено» / убрать из списка'],
  ['409', 'конфликт: «данные изменились, обновите» / «email уже занят»'],
  ['429', 'подождать (Retry-After), не долбить повторами'],
  ['5xx / сеть', '«Что-то пошло не так» + кнопка «Повторить», логирование в Sentry'],
])}

<h2>Валидация: фронт и бэк</h2>
${V.flow([
  { t: 'Фронт-валидация', d: 'для UX: мгновенная подсказка, меньше лишних запросов', c: 2 },
  { t: 'Бэк-валидация', d: 'для БЕЗОПАСНОСТИ и целостности: запрос можно отправить в обход UI (curl)', c: 3 },
], { cap: 'Бэкенд проверяет всегда. Фронт проверяет для удобства. Общие схемы (Zod) можно переиспользовать в обоих' })}
`,
    say: `<p>«Клиент отправляет HTTP-запрос к API, сервер проверяет аутентификацию, права и входные данные, обращается к БД и отвечает статусом и телом. В REST URL описывает ресурс, а метод действие. Для списков поддерживаю фильтры, сортировку и пагинацию через query. Offset подходит для таблиц, cursor для лент и больших данных. Ошибки мапятся на UI: 422 к полям формы, 401 refresh или логин, 403 нет доступа, 409 конфликт, 5xx повтор. Фронт-валидация нужна для UX, а безопасность обеспечивает только бэкенд.»</p>`,
  }, [
    { type: 'mcq', q: 'Пользователь залогинен, но открывает чужой заказ. Какой статус корректен?', opts: ['401', '403 (или 404, чтобы не раскрывать существование)', '400', '500'], a: 1, ex: '401: «кто ты?» (нет или невалидна аутентификация). 403: «знаю, кто ты, но нельзя».' },
    { type: 'mcq', q: 'Какой эндпоинт соответствует REST для «заказы пользователя 7»?', opts: ['POST /getUserOrders', 'GET /users/7/orders', 'GET /orders/getByUser?id=7&action=list', 'DELETE /users/7'], a: 1 },
    { type: 'mcq', q: 'Достаточно ли валидации формы на фронтенде?', opts: ['Да', 'Нет: запрос можно отправить в обход UI, бэкенд обязан проверять сам', 'Да, если есть TypeScript', 'Только для паролей нет'], a: 1 },
    { type: 'mcq', q: 'В ленте с offset-пагинацией при прокрутке появляются дубли. Почему?', opts: ['Баг браузера', 'Между запросами добавились новые записи и сдвинули offset; cursor-пагинация это решает', 'Нужен Cache-Control', 'Сервер не поддерживает GET'], a: 1 },
    { type: 'mcq', q: 'Регистрация: email уже занят. Какой статус логичнее?', opts: ['200', '409 Conflict', '404', '500'], a: 1 },
    { type: 'mcq', q: 'Что вернуть при ошибках валидации полей формы?', opts: ['500 с текстом', '422 (или 400) с перечнем ошибок по полям', '200 с success: false', '302 на форму'], a: 1 },
    { type: 'oral', q: 'Спроектируй REST API для каталога товаров с фильтрами, сортировкой и пагинацией.', answer: '<p>GET /products?category=shoes&priceMin=1000&q=nike&sort=-price&limit=20&cursor=... → { items, nextCursor, total? }. GET /products/:id → 404 если нет. POST /products (201), PATCH /products/:id, DELETE (204). Мутации доступны только с правами (403). Ошибки в едином формате { code, message, fields }. Валидация query на сервере, лимит на limit. Версионирование или аддитивные изменения для совместимости.</p>', points: ['Ресурсы и методы', 'Фильтры, поиск и сортировка через query', 'Пагинация (cursor/offset) и формат ответа', 'Статусы и единый формат ошибок', 'Права и валидация на сервере'] },
  ]);

  FED.add({
    id: 'be-auth', block: 'backend', grades: ['M', 'S'], title: 'Аутентификация: сессии, JWT, access/refresh', sub: 'authn vs authz',
    tags: 'authentication authorization session jwt access token refresh token cookie',
    matrix: ['M: authentication vs authorization', 'S: session-based vs token-based, структура и ограничения JWT, access/refresh flow, HttpOnly/Secure/SameSite'],
    body: `
${V.tiles([
  { big: 'Authentication', sm: '<b>Кто ты?</b> Логин, пароль, OAuth. Ошибка → 401', c: 1 },
  { big: 'Authorization', sm: '<b>Что тебе можно?</b> Роли, права, владение ресурсом. Ошибка → 403', c: 4 },
])}

<h2>Сессии vs токены</h2>
${V.seq([{ t: 'Браузер', c: 0 }, { t: 'Сервер', c: 1 }, { t: 'Хранилище сессий', c: 5 }], [
  { f: 0, to: 1, t: 'POST /login' },
  { f: 1, to: 2, t: 'session 9f3 → user 7' },
  { f: 1, to: 0, t: 'Set-Cookie: sid=9f3; HttpOnly', dash: true },
  { f: 0, to: 1, t: 'GET /me (Cookie: sid=9f3 автоматически)' },
  { f: 1, to: 2, t: 'кто такой 9f3?' },
], { cap: 'Session-based: состояние на сервере. Легко отозвать (удалить сессию), но нужен общий стор для нескольких серверов' })}
${V.seq([{ t: 'Браузер', c: 0 }, { t: 'Сервер', c: 1 }], [
  { f: 0, to: 1, t: 'POST /login' },
  { f: 1, to: 0, t: '{ accessToken: JWT }', dash: true },
  { f: 0, to: 1, t: 'GET /me  Authorization: Bearer JWT' },
  { note: 'сервер проверяет ПОДПИСЬ, в БД не ходит', at: 1 },
], { cap: 'Token-based (JWT): stateless, хорошо масштабируется, но отозвать токен до истечения сложно' })}

<h2>Структура JWT</h2>
${V.flow([
  { t: 'Header', d: '{"alg":"HS256","typ":"JWT"}', c: 3 },
  { t: 'Payload', d: '{"sub":7,"role":"admin","exp":1735689600}', c: 4, a: '.' },
  { t: 'Signature', d: 'HMAC(header.payload, secret)', c: 6, a: '.' },
], { cap: 'Части закодированы base64url и разделены точками. Payload НЕ зашифрован: его может прочитать кто угодно' })}
${V.callout('warn', 'Ограничения JWT', '<ul><li>Нельзя мгновенно отозвать: живёт до <code>exp</code> (нужен denylist или короткий срок)</li><li>Payload читаем: никаких секретов в нём</li><li>Размер больше, чем у id сессии, уходит с каждым запросом</li><li>Смена ролей не видна до выпуска нового токена</li></ul>')}

<h2>Access + refresh</h2>
${V.seq([{ t: 'SPA', c: 2 }, { t: 'API', c: 1 }], [
  { f: 0, to: 1, t: 'GET /orders  Bearer access (15 мин)' },
  { f: 1, to: 0, t: '401 token expired', dash: true, c: 3 },
  { f: 0, to: 1, t: 'POST /auth/refresh (HttpOnly cookie с refresh)' },
  { f: 1, to: 0, t: 'новый access (+ ротация refresh)', dash: true, c: 2 },
  { f: 0, to: 1, t: 'повтор GET /orders' },
  { f: 1, to: 0, t: '200', dash: true, c: 2 },
])}
${V.code(`
let refreshing: Promise<string> | null = null;   // ОДИН refresh на все параллельные 401

async function request(url: string, init: RequestInit = {}, retried = false): Promise<Response> {
  const res = await fetch(url, { ...init, headers: { ...init.headers, Authorization: 'Bearer ' + auth.access } });
  if (res.status !== 401 || retried) return res;

  refreshing ??= refreshToken().finally(() => { refreshing = null; });
  try {
    auth.access = await refreshing;
  } catch {
    auth.logout();                               // refresh тоже протух → на логин
    throw new Error('Session expired');
  }
  return request(url, init, true);               // повторяем один раз
}
`, { lang: 'ts', label: 'Обёртка над fetch' })}
`,
    say: `<p>«Аутентификация отвечает на вопрос кто ты, её ошибка 401. Авторизация отвечает на вопрос что тебе можно, её ошибка 403. Сессии хранят состояние на сервере, браузер держит id в HttpOnly cookie, отзыв мгновенный. JWT stateless: header, payload и подпись, payload читаем, отозвать до exp сложно. Поэтому access токен короткий, refresh долгий в HttpOnly cookie с ротацией. На фронте при 401 делаю один общий refresh для всех параллельных запросов и повторяю запрос, а если refresh не удался, отправляю на логин.»</p>`,
  }, [
    { type: 'mcq', q: 'Зашифрован ли payload JWT?', opts: ['Да, AES', 'Нет: он base64url-кодирован и читается любым; подпись защищает только от подделки', 'Да, если HS256', 'Зашифрован только exp'], a: 1 },
    { type: 'mcq', q: 'Зачем access-токен делают короткоживущим?', opts: ['Чтобы экономить трафик', 'Украденный токен работает недолго; JWT сложно отозвать', 'Так требует HTTP', 'Чтобы чаще показывать логин'], a: 1 },
    { type: 'mcq', q: '5 запросов одновременно получили 401. Как правильно?', opts: ['5 параллельных refresh', 'Один общий refresh (shared promise), затем повтор всех 5', 'Разлогинить пользователя', 'Повторять запросы, пока не пройдут'], a: 1 },
    { type: 'mcq', q: 'Главный плюс session-based аутентификации перед JWT?', opts: ['Не нужен сервер', 'Сессию можно отозвать мгновенно', 'Работает без cookie', 'Меньше нагрузка на БД'], a: 1 },
    { type: 'mcq', q: 'Authorization это…', opts: ['Проверка логина и пароля', 'Проверка прав: что пользователю разрешено', 'Шифрование трафика', 'Выдача JWT'], a: 1 },
    { type: 'oral', q: 'Опиши flow access/refresh токенов и как реализовать его на фронтенде.', answer: '<p>Логин: сервер выдаёт короткий access (в ответе, храню в памяти) и долгий refresh (HttpOnly Secure SameSite cookie). Запросы идут с Bearer access. На 401 вызываю /refresh, cookie уходит автоматически, получаю новый access, сервер ротирует refresh. Повторяю исходный запрос один раз. Параллельные 401 ждут один общий промис. Если refresh не удался, logout и редирект на логин с возвратом. Можно делать проактивный refresh до exp.</p>', points: ['Короткий access, долгий refresh', 'Где хранится каждый', 'Обработка 401 и повтор запроса', 'Единый refresh для параллельных запросов', 'Logout при неудачном refresh / ротация'] },
  ]);

  FED.add({
    id: 'be-reliability', block: 'backend', grades: ['M', 'S'], title: 'Надёжность: timeout, retry, отмена, WebSocket, совместимость API', sub: 'устойчивый API-клиент',
    tags: 'timeout retry backoff jitter abortcontroller cancellation race condition websocket sse polling api compatibility versioning idempotency key',
    matrix: ['S: timeout, retry и cancellation', 'S: когда WebSocket вместо HTTP', 'S: как изменение API может сломать frontend'],
    body: `
<h2>Timeout и отмена</h2>
${V.code(`
// таймаут
const res = await fetch(url, { signal: AbortSignal.timeout(8000) });

// отмена устаревшего запроса (поиск по мере ввода)
let ctrl: AbortController | null = null;
async function search(q: string) {
  ctrl?.abort();                       // предыдущий больше не нужен
  ctrl = new AbortController();
  try {
    const r = await fetch('/api/search?q=' + encodeURIComponent(q), { signal: ctrl.signal });
    results.value = await r.json();
  } catch (e) {
    if ((e as Error).name !== 'AbortError') throw e;
  }
}
`, { lang: 'ts' })}
${V.timeline({ max: 600, step: 100, unit: 'мс', labelW: 120, lanes: [
  { t: 'запрос "ip"', bars: [{ s: 0, e: 550, t: 'медленный ответ', c: 3 }] },
  { t: 'запрос "iphone"', bars: [{ s: 150, e: 350, t: 'быстрый ответ', c: 2 }] },
], marks: [{ x: 350, t: 'показали iphone', c: 2 }, { x: 550, t: 'перезаписали старым "ip"!', c: 3 }] }, { cap: 'Race condition: без отмены старый ответ перетрёт новый' })}

<h2>Retry: только безопасное и с паузами</h2>
${V.timeline({ max: 16, step: 2, unit: 'с', labelW: 120, lanes: [
  { t: 'попытка 1', bars: [{ s: 0, e: 0.5, t: '', c: 3 }] },
  { t: 'попытка 2 (+1с)', bars: [{ s: 1.5, e: 2, t: '', c: 3 }] },
  { t: 'попытка 3 (+2с)', bars: [{ s: 4, e: 4.5, t: '', c: 3 }] },
  { t: 'попытка 4 (+4с)', bars: [{ s: 8.5, e: 9, t: '✓', c: 2 }] },
] }, { cap: 'Exponential backoff + jitter (случайная добавка), чтобы тысячи клиентов не ударили сервер одновременно' })}
${V.table(['Повторять?', 'Случай'], [
  ['✓', 'сетевая ошибка, 502/503/504, 429 (с учётом Retry-After)'],
  ['✓', 'идемпотентные методы: GET, PUT, DELETE'],
  ['⚠️ только с Idempotency-Key', 'POST (оплата, создание заказа): иначе двойное списание'],
  ['✗', '400, 401 (сначала refresh), 403, 404, 422: повтор не поможет'],
])}

<h2>WebSocket vs SSE vs polling</h2>
${V.table(['', 'Polling', 'SSE (EventSource)', 'WebSocket'], [
  ['Направление', 'клиент спрашивает', 'сервер → клиент', 'двустороннее'],
  ['Протокол', 'HTTP', 'HTTP (поток)', 'ws:// после upgrade'],
  ['Переподключение', '—', 'встроено', 'писать самому'],
  ['Пример', 'статус задачи раз в 10 с', 'уведомления, прогресс, стрим ответа LLM', 'чат, совместное редактирование, игры'],
])}

<h2>Совместимость API</h2>
${V.versus(`
// бэк переименовал поле
// было { user_name: 'Ann' }
// стало { fullName: 'Ann' }
user.user_name.toUpperCase();
// 💥 TypeError в проде у всех`, `
// аддитивные изменения: новое поле рядом со старым
// { user_name, fullName } + deprecated
// версионирование: /api/v2/...
// фронт: валидация ответа (Zod) + fallback
const name = user.fullName ?? user.user_name;`, { bad: 'Breaking change', good: 'Безопасная эволюция', lang: 'ts' })}
<ul>
<li>Breaking: удаление или переименование поля, смена типа, новое обязательное поле запроса, смена смысла статуса.</li>
<li>Защита: контрактные тесты / OpenAPI + генерация типов, runtime-валидация ответа, мобильные и старые вкладки живут на старой версии, поэтому deprecate → период совместимости → удаление.</li>
</ul>
`,
    say: `<p>«У каждого запроса есть таймаут через AbortSignal.timeout. Устаревшие запросы отменяю AbortController, иначе race condition: старый ответ перетрёт новый. Повторяю только сетевые ошибки, 5xx и 429, с экспоненциальной паузой и jitter, и только идемпотентные операции. POST повторяю лишь с idempotency key. Для однонаправленного потока событий хватит SSE, для двустороннего realtime нужен WebSocket. API должен эволюционировать аддитивно, с версиями и deprecation, а фронт защищается валидацией ответа и типами из OpenAPI.»</p>`,
  }, [
    { type: 'mcq', q: 'Можно ли автоматически повторить POST /payments после таймаута?', opts: ['Да, всегда', 'Только с Idempotency-Key, иначе возможно двойное списание', 'Нет, POST нельзя повторять никогда', 'Только при 500'], a: 1 },
    { type: 'mcq', q: 'Пользователь быстро печатает в поиске, результаты «прыгают» на старые. Причина и решение?', opts: ['Медленный CSS, нужен will-change', 'Race condition: отменять предыдущие запросы (AbortController) или игнорировать устаревшие ответы', 'Нужен WebSocket', 'Нужно увеличить таймаут'], a: 1 },
    { type: 'mcq', q: 'Что выбрать для чата с отправкой и получением сообщений в реальном времени?', opts: ['Polling раз в минуту', 'SSE', 'WebSocket', 'Обычный GET'], a: 2 },
    { type: 'mcq', q: 'Зачем jitter в retry?', opts: ['Чтобы запросы были быстрее', 'Чтобы клиенты не повторяли запрос синхронно и не создавали пиковую нагрузку', 'Чтобы обойти CORS', 'Для логирования'], a: 1 },
    { type: 'mcq', q: 'Какое изменение API НЕ ломает существующий фронтенд?', opts: ['Переименование поля', 'Добавление нового необязательного поля в ответ', 'Смена типа поля со string на number', 'Новое обязательное поле в запросе'], a: 1 },
    { type: 'oral', q: 'Как сделать надёжный API-клиент на фронтенде?', answer: '<p>Единая обёртка над fetch: базовый URL, заголовки, таймаут (AbortSignal.timeout), отмена через AbortSignal, обработка статусов с единым форматом ошибок, refresh токена на 401, retry с backoff и jitter только для сетевых, 5xx и 429 и идемпотентных запросов, логирование в Sentry, валидация ответов схемой, типы из OpenAPI. На уровне UI: статусы loading/error, кнопка повторить, защита от двойного сабмита.</p>', points: ['Таймауты и отмена', 'Единая обработка ошибок', 'Retry с ограничениями', 'Refresh токена', 'Валидация ответов / типы из контракта', 'Защита от гонок и двойных отправок'] },
  ]);

  FED.add({
    id: 'db', block: 'backend', grades: ['M', 'S'], title: 'Базы данных для фронтендера', sub: 'таблицы, связи, SQL, JOIN, индексы',
    tags: 'database sql table primary key foreign key relations join group by index normalization nosql',
    matrix: ['M: database, table, row, column; relational DB; primary key; связи 1-1, 1-N, N-N; простой SELECT с WHERE; frontend → API → backend → database', 'S: SELECT с ORDER BY и LIMIT; foreign keys; INNER/LEFT JOIN; COUNT и GROUP BY; индексы; нормализация; DB schema; SQL vs NoSQL'],
    body: `
<h2>Таблицы и связи</h2>
<figure class="viz"><div class="scroll-x"><svg class="diagram" viewBox="0 0 380 236" style="min-width:320px;max-width:600px">
  <g font-size="11.5" font-family="ui-monospace,Menlo,Consolas,monospace">
  <rect x="4" y="10" width="160" height="92" rx="8" style="fill:var(--c1s);stroke:var(--c1);stroke-width:1.5"/>
  <text x="84" y="28" text-anchor="middle" font-weight="700">users</text>
  <text x="12" y="50">🔑 id</text><text x="12" y="68">name</text><text x="12" y="86">email (unique)</text>
  <rect x="206" y="10" width="170" height="92" rx="8" style="fill:var(--c2s);stroke:var(--c2);stroke-width:1.5"/>
  <text x="291" y="28" text-anchor="middle" font-weight="700">orders</text>
  <text x="214" y="50">🔑 id</text><text x="214" y="68">🔗 user_id</text><text x="214" y="86">created_at</text>
  <rect x="206" y="140" width="170" height="90" rx="8" style="fill:var(--c5s);stroke:var(--c5);stroke-width:1.5"/>
  <text x="291" y="158" text-anchor="middle" font-weight="700">order_items</text>
  <text x="214" y="180">🔗 order_id</text><text x="214" y="198">🔗 product_id</text><text x="214" y="216">qty</text>
  <rect x="4" y="140" width="160" height="90" rx="8" style="fill:var(--c4s);stroke:var(--c4);stroke-width:1.5"/>
  <text x="84" y="158" text-anchor="middle" font-weight="700">products</text>
  <text x="12" y="180">🔑 id</text><text x="12" y="198">title</text><text x="12" y="216">price</text>
  </g>
  <path d="M164,62 L206,62" style="stroke:var(--text);stroke-width:1.6;fill:none"/><text x="168" y="56" font-size="11" font-weight="700">1</text><text x="194" y="56" font-size="11" font-weight="700">N</text>
  <path d="M291,102 L291,140" style="stroke:var(--text);stroke-width:1.6;fill:none"/><text x="297" y="125" font-size="11" font-weight="700">1 : N</text>
  <path d="M206,190 L164,190" style="stroke:var(--text);stroke-width:1.6;fill:none"/><text x="194" y="184" font-size="11" font-weight="700">N</text><text x="168" y="184" font-size="11" font-weight="700">1</text>
</svg></div><figcaption class="viz-cap">Пользователь → много заказов (1:N). Заказы ↔ товары это многие-ко-многим (N:N) через промежуточную таблицу order_items</figcaption></figure>
${V.table(['Термин', 'Смысл'], [
  ['Таблица / строка / столбец', 'сущность / одна запись / атрибут'],
  ['Primary key (PK)', 'уникальный идентификатор строки (id)'],
  ['Foreign key (FK)', 'ссылка на PK другой таблицы; БД не даст сослаться на несуществующую запись'],
  ['1 : 1', 'user ↔ profile'],
  ['1 : N', 'user → orders (FK user_id в orders)'],
  ['N : N', 'orders ↔ products через таблицу связей'],
])}

<h2>SELECT</h2>
${V.code(`
SELECT id, title, price
FROM products
WHERE price > 1000 AND category = 'shoes'
ORDER BY price DESC
LIMIT 20 OFFSET 40;          -- 3-я страница по 20
`, { lang: 'sql' })}

<h2>JOIN: попробуй</h2>
${V.w('join')}

<h2>Агрегация</h2>
${V.code(`
SELECT u.name, COUNT(o.id) AS orders_count
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.name
HAVING COUNT(o.id) > 0        -- фильтр ПОСЛЕ группировки (WHERE работает до)
ORDER BY orders_count DESC;
`, { lang: 'sql' })}

<h2>Индексы</h2>
${V.flow([
  { t: 'Без индекса', d: 'WHERE email = ? → просмотр всех строк (full scan)', c: 3 },
  { t: 'С индексом (B-tree)', d: 'как алфавитный указатель в книге → сразу нужная строка', c: 2 },
], { cap: 'Индексы ускоряют чтение (WHERE, JOIN, ORDER BY), но замедляют запись и занимают место' })}

<h2>Нормализация</h2>
${V.versus(`
orders: id | user_name | user_email | ...
-- email дублируется в каждом заказе;
-- поменял email → обновлять тысячи строк`, `
users:  id | name | email
orders: id | user_id | ...
-- данные пользователя в одном месте`, { bad: 'Дублирование', good: 'Нормализовано', lang: 'sql' })}

<h2>SQL vs NoSQL</h2>
${V.table(['', 'SQL (PostgreSQL, MySQL)', 'NoSQL (MongoDB, Redis, DynamoDB)'], [
  ['Модель', 'таблицы со строгой схемой', 'документы / ключ-значение / графы'],
  ['Связи', 'JOIN, FK, транзакции ACID', 'обычно денормализация, вложенные документы'],
  ['Масштабирование', 'чаще вертикальное, репликация', 'горизонтальное из коробки'],
  ['Когда', 'деньги, заказы, связанные данные', 'кэш, сессии, логи, гибкие документы'],
])}
`,
    say: `<p>«Реляционная БД хранит данные в таблицах. Primary key уникально идентифицирует строку, foreign key ссылается на другую таблицу. Связи бывают 1:1, 1:N и N:N через промежуточную таблицу. SELECT с WHERE, ORDER BY и LIMIT, INNER JOIN оставляет только совпадения, LEFT JOIN все строки слева с NULL. COUNT с GROUP BY для агрегации, HAVING фильтрует после группировки. Индекс ускоряет поиск и замедляет запись. Нормализация убирает дублирование. SQL подходит для связанных транзакционных данных, NoSQL для гибких документов и кэшей. Фронт с БД не общается напрямую, только через API.»</p>`,
  }, [
    { type: 'mcq', q: 'Как реализовать связь «многие ко многим» между заказами и товарами?', opts: ['Поле product_ids строкой через запятую', 'Промежуточная таблица order_items (order_id, product_id)', 'FK в обеих таблицах друг на друга', 'Это невозможно в SQL'], a: 1 },
    { type: 'mcq', q: 'Чем LEFT JOIN users → orders отличается от INNER JOIN?', opts: ['Ничем', 'LEFT вернёт и пользователей без заказов (поля заказа = NULL)', 'LEFT вернёт только заказы без пользователей', 'LEFT быстрее'], a: 1 },
    { type: 'mcq', q: 'Цена индекса?', opts: ['Замедляет SELECT', 'Замедляет INSERT/UPDATE и занимает место', 'Удаляет дубликаты', 'Ничего не стоит'], a: 1 },
    { type: 'mcq', q: 'Какой запрос вернёт количество заказов каждого пользователя?', opts: ['SELECT COUNT(*) FROM orders', 'SELECT user_id, COUNT(*) FROM orders GROUP BY user_id', 'SELECT * FROM orders ORDER BY user_id', 'SELECT DISTINCT user_id FROM orders'], a: 1 },
    { type: 'mcq', q: 'Что такое primary key?', opts: ['Самый важный столбец для бизнеса', 'Уникальный идентификатор строки в таблице', 'Ссылка на другую таблицу', 'Индекс для сортировки'], a: 1 },
    { type: 'mcq', q: 'Чем отличаются WHERE и HAVING?', opts: ['Ничем', 'WHERE фильтрует строки до группировки, HAVING группы после', 'HAVING работает только с JOIN', 'WHERE только для чисел'], a: 1 },
    { type: 'oral', q: 'Спроектируй схему БД для блога: посты, авторы, теги, комментарии.', answer: '<p>users(id, name, email unique); posts(id, author_id FK → users, title, body, created_at); comments(id, post_id FK, author_id FK, body, created_at); tags(id, name unique); post_tags(post_id FK, tag_id FK, PK(post_id, tag_id)) для N:N. Индексы: posts(author_id), comments(post_id), posts(created_at) для лент. Получить посты с тегами можно JOIN через post_tags.</p>', points: ['Сущности и PK', 'FK для 1:N (автор, комментарии)', 'Промежуточная таблица для тегов N:N', 'Уникальные ограничения', 'Индексы под частые запросы'] },
  ]);
})();
