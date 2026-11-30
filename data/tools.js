(function () {
  const V = FED.V;

  FED.add({
    id: 'tools-packages', block: 'tools', grades: ['J', 'M', 'S'], title: 'Пакеты: npm/pnpm, semver, lockfile', sub: 'dependencies, peerDependencies, overrides',
    tags: 'npm pnpm package.json scripts lockfile semver peerdependencies devdependencies overrides npm ci',
    matrix: ['J: package.json, scripts, lock-файл и базовая работа npm/pnpm', 'M: peerDependencies, workspaces', 'S: peerDependencies, lockfile, overrides; воспроизводимость сборки'],
    body: `
${V.code(`
{
  "name": "shop-web",
  "type": "module",
  "engines": { "node": ">=20" },
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "test": "vitest run",
    "lint": "eslint ."
  },
  "dependencies": { "vue": "^3.5.0" },          // нужно в рантайме
  "devDependencies": { "vite": "^6.0.0" },      // только для разработки и сборки
  "peerDependencies": { "vue": "^3.3.0" }       // (для библиотеки) «я работаю с ТВОИМ vue этой версии»
}
`, { lang: 'ts' })}

<h2>Semver: MAJOR.MINOR.PATCH</h2>
${V.tiles([
  { big: '2.0.0', sm: '<b>MAJOR</b>: ломающие изменения', c: 3 },
  { big: '1.3.0', sm: '<b>MINOR</b>: новая функциональность, совместимо', c: 5 },
  { big: '1.2.4', sm: '<b>PATCH</b>: исправления', c: 2 },
])}
${V.table(['Запись', 'Разрешает', 'Для 1.2.3'], [
  ['<code>^1.2.3</code>', 'minor и patch', '≥1.2.3 и &lt;2.0.0'],
  ['<code>~1.2.3</code>', 'только patch', '≥1.2.3 и &lt;1.3.0'],
  ['<code>1.2.3</code>', 'ровно эту', '1.2.3'],
], { cap: 'Для 0.x правила строже: ^0.2.3 разрешает только &lt;0.3.0' })}

<h2>Lockfile</h2>
${V.flow([
  { t: 'package.json', d: 'диапазоны: ^3.5.0', c: 0 },
  { t: 'install', d: 'резолвит дерево', c: 1 },
  { t: 'lockfile', d: 'ТОЧНЫЕ версии + хэши всех транзитивных', c: 2 },
  { t: 'CI / коллеги', d: 'npm ci / pnpm i --frozen-lockfile: то же самое дерево', c: 2 },
], { cap: 'Lockfile коммитят: без него у тебя и в CI могут оказаться разные версии зависимостей' })}
${V.table(['Команда', 'Что делает'], [
  ['<code>npm install</code>', 'ставит и может обновить lockfile'],
  ['<code>npm ci</code>', 'ставит строго по lockfile, падает при расхождении, чистит node_modules (для CI)'],
  ['<code>pnpm install --frozen-lockfile</code>', 'аналог npm ci'],
])}

<h2>pnpm: чем отличается</h2>
<ul>
<li>Глобальное content-addressable хранилище: пакет один раз на диске, в проекте жёсткие ссылки. Быстро и экономно.</li>
<li><b>Строгий node_modules</b>: доступны только объявленные зависимости. Ловит <b>phantom dependencies</b>, когда код импортирует пакет, которого нет в package.json, но он случайно оказался в node_modules через другую зависимость.</li>
<li>Встроенные workspaces для монорепозиториев.</li>
</ul>

<h2>peerDependencies и overrides</h2>
${V.code(`
// библиотека UI-kit не должна тащить свой vue: будет два рантайма → баги с реактивностью
"peerDependencies": { "vue": "^3.3.0" }

// overrides: принудительно поднять уязвимую транзитивную зависимость
"overrides": { "semver": "7.5.4" }            // npm
"pnpm": { "overrides": { "semver": "7.5.4" } } // pnpm
// ⚠️ временная мера: оставить комментарий/issue и удалить после обновления родителя
`, { lang: 'ts' })}
`,
    say: `<p>«dependencies нужны в рантайме, devDependencies только для сборки и разработки. peerDependencies объявляет библиотека, когда ожидает, что хост предоставит пакет, например vue, чтобы не было двух копий. Semver: ^ разрешает minor и patch, ~ только patch. Lockfile фиксирует точное дерево, его коммитят, а в CI ставят через npm ci или frozen-lockfile для воспроизводимости. pnpm экономит место и строгим node_modules ловит phantom dependencies. overrides использую временно, для уязвимых транзитивных зависимостей.»</p>`,
  }, [
    { type: 'mcq', q: 'Какие версии разрешает <code>^1.2.3</code>?', opts: ['Только 1.2.3', '≥1.2.3 <1.3.0', '≥1.2.3 <2.0.0', 'Любые'], a: 2 },
    { type: 'mcq', q: 'Зачем коммитить lockfile?', opts: ['Он нужен только для npm publish', 'Чтобы у всех и в CI ставились одинаковые точные версии всего дерева', 'Чтобы ускорить git', 'Не нужно коммитить'], a: 1 },
    { type: 'mcq', q: 'Чем <code>npm ci</code> отличается от <code>npm install</code>?', opts: ['Ничем', 'Ставит строго по lockfile и падает при расхождении с package.json', 'Обновляет все пакеты до latest', 'Не ставит devDependencies'], a: 1 },
    { type: 'mcq', q: 'Зачем UI-библиотеке указывать vue в peerDependencies, а не в dependencies?', opts: ['Чтобы не было двух копий vue в приложении', 'Так быстрее установка', 'Так требует npm', 'Чтобы vue не попал в бандл приложения'], a: 0 },
    { type: 'mcq', q: 'Что такое phantom dependency?', opts: ['Пакет без версии', 'Импорт пакета, который не объявлен в package.json, но доступен транзитивно', 'Удалённый пакет', 'Пакет из devDependencies в продакшене'], a: 1 },
    { type: 'oral', q: 'Как обеспечить воспроизводимую сборку фронтенда?', answer: '<p>Закоммиченный lockfile. В CI npm ci / pnpm --frozen-lockfile. Фиксированная версия Node (.nvmrc / engines / Volta / packageManager в package.json + corepack). Одинаковые скрипты локально и в CI. Кэш зависимостей по хэшу lockfile. Без случайных postinstall. Переменные окружения сборки явно задокументированы.</p>', points: ['Lockfile в репозитории', 'npm ci / frozen-lockfile', 'Фиксированная версия Node и пакетного менеджера', 'Одинаковые проверки локально и в CI', 'Кэш по хэшу lockfile'] },
  ]);

  FED.add({
    id: 'tools-vite', block: 'tools', grades: ['M', 'S'], title: 'Vite и сборка', sub: 'dev vs prod, code splitting, env',
    tags: 'vite build dev esm esbuild rollup pre-bundling code splitting dynamic import source maps tree shaking env import.meta.env',
    matrix: ['M: dynamic import/code splitting, dev vs prod build, source maps, диагностика крупных chunks', 'M: frontend env не являются секретами; build mode и runtime config', 'S: dependency pre-bundling, tree shaking, анализ production bundle'],
    body: `
<h2>Dev и prod работают по-разному</h2>
${V.flow([
  { t: 'vite dev', d: 'НЕ собирает бандл', c: 2 },
  { t: 'deps → esbuild pre-bundling', d: 'node_modules склеиваются и превращаются в ESM один раз', c: 5 },
  { t: 'свой код → native ESM', d: 'браузер сам импортирует модули, Vite трансформирует по запросу', c: 2 },
  { t: 'HMR', d: 'меняется только изменённый модуль', c: 2 },
], { cap: 'Старт мгновенный независимо от размера проекта' })}
${V.flow([
  { t: 'vite build', d: 'Rollup / Rolldown', c: 1 },
  { t: 'Tree shaking', d: 'выкидывает неиспользуемые ESM-экспорты', c: 1 },
  { t: 'Code splitting', d: 'chunks по dynamic import', c: 1 },
  { t: 'Minify + hash', d: 'app.3f9a1c.js', c: 1 },
], { cap: 'Прод: оптимизированный бандл. Поэтому баги «работает в dev, ломается в prod» бывают реальными' })}

<h2>Code splitting</h2>
${V.code(`
// статический импорт: попадает в основной chunk
import { format } from 'date-fns';

// динамический: отдельный chunk, грузится по требованию
const Chart = defineAsyncComponent(() => import('./HeavyChart.vue'));
button.onclick = async () => { const { exportPdf } = await import('./pdf'); exportPdf(); };
`, { lang: 'ts' })}
${V.layers([
  { t: 'index-[hash].js', d: 'vue, router, layout, главная страница', c: 1 },
  { t: 'UserPage-[hash].js', d: 'грузится при переходе на /users', c: 2 },
  { t: 'HeavyChart-[hash].js', d: 'грузится, когда график показывается', c: 5 },
  { t: 'vendor-charts-[hash].js', d: 'manualChunks: отдельный долгоживущий кэш', c: 6 },
], { cap: 'Цель: маленький initial bundle и стабильные vendor-chunks для кэша' })}

<h2>Крупный chunk: как разобраться</h2>
<ol>
<li>Предупреждение <code>Some chunks are larger than 500 kB</code> → <code>rollup-plugin-visualizer</code> (карта бандла).</li>
<li>Ищем: целиком импортированные библиотеки (<code>import _ from 'lodash'</code>), локали moment, иконки всем набором, дубли версий.</li>
<li>Решения: именованные импорты и ESM-версии (<code>lodash-es</code>), dynamic import, замена библиотеки, <code>manualChunks</code>.</li>
</ol>

<h2>Tree shaking работает, если…</h2>
${V.versus(`
// CommonJS: не шейкается
const utils = require('./utils');
// побочный эффект при импорте
import './polyfill-everything';`, `
// ESM: статический анализ
import { debounce } from 'lodash-es';
// package.json библиотеки:
// "sideEffects": false`, { bad: 'Мешает', good: 'Помогает', lang: 'ts' })}

<h2>Source maps</h2>
<p>Связывают минифицированный код с исходниками. В проде: <code>build.sourcemap: 'hidden'</code> (карты генерируются, но не указаны в бандле) и загружаются в Sentry. Пользователь не скачивает исходники, а стектрейсы ошибок читаемые.</p>

<h2>Env: это НЕ секреты</h2>
${V.code(`
// .env.production
VITE_API_URL=https://api.shop.com     // попадёт в бандл: видно любому в DevTools
DB_PASSWORD=...                        // без VITE_ не попадёт (и не должно быть во фронте вообще)

const api = import.meta.env.VITE_API_URL;  // подставляется НА ЭТАПЕ СБОРКИ
import.meta.env.MODE;                      // 'development' | 'production' | свой --mode
`, { lang: 'ts' })}
${V.table(['', 'Build-time env', 'Runtime config'], [
  ['Когда подставляется', 'при vite build', 'при старте или загрузке приложения'],
  ['Сменить без пересборки', '✗', '✓'],
  ['Один Docker-образ на dev/stage/prod', '✗ нужна сборка на каждое окружение', '✓'],
  ['Как сделать', 'import.meta.env', '/config.json при старте, window.__CONFIG__ от сервера, Nuxt runtimeConfig'],
])}
`,
    say: `<p>«В dev Vite не бандлит: зависимости один раз пре-бандлятся esbuild, а свой код отдаётся как native ESM с трансформацией по запросу, поэтому старт и HMR быстрые. В prod Rollup делает tree shaking, code splitting по dynamic import, минификацию и хэши. Большие chunks анализирую визуализатором и лечу динамическими импортами, ESM-версиями библиотек и manualChunks. Source maps в проде hidden с загрузкой в Sentry. Переменные VITE_ попадают в бандл, это не секреты. Если нужен один образ на все окружения, использую runtime config вместо build-time env.»</p>`,
  }, [
    { type: 'mcq', q: 'Можно ли хранить секретный ключ в <code>VITE_SECRET_KEY</code>?', opts: ['Да, .env не попадает в git', 'Нет: значение вшивается в бандл и видно в браузере', 'Да, если mode=production', 'Да, Vite шифрует переменные'], a: 1 },
    { type: 'mcq', q: 'Почему dev-сервер Vite стартует быстро даже в большом проекте?', opts: ['Использует кэш CDN', 'Не собирает бандл: отдаёт native ESM и трансформирует модули по запросу', 'Компилирует на GPU', 'Пропускает TypeScript'], a: 1 },
    { type: 'mcq', q: 'Что нужно для работы tree shaking?', opts: ['CommonJS-модули', 'ESM-импорты и отсутствие побочных эффектов при импорте', 'Минификация', 'Source maps'], a: 1 },
    { type: 'mcq', q: 'Нужно деплоить один Docker-образ на stage и prod с разными URL API. Что использовать?', opts: ['import.meta.env', 'Runtime config: загрузка конфигурации при старте', 'Разные ветки git', 'Хардкод'], a: 1 },
    { type: 'mcq', q: "Зачем <code>sourcemap: 'hidden'</code>?", opts: ['Ускорить сборку', 'Сгенерировать карты для error tracking, не ссылаясь на них из бандла', 'Отключить карты', 'Скрыть ошибки в консоли'], a: 1 },
    { type: 'oral', q: 'Бандл приложения весит 2 МБ. Как будешь уменьшать?', answer: '<p>Сначала анализ: visualizer или nuxi analyze, что занимает место. Далее: lazy-маршруты и async-компоненты для тяжёлых частей, ESM-версии и именованные импорты, замена тяжёлых библиотек (moment → date-fns/dayjs), выкинуть неиспользуемые локали и иконки, проверить дубли версий в lockfile, manualChunks для vendor-кэша, сжатие brotli на сервере. Замерить до и после.</p>', points: ['Анализ бандла', 'Code splitting', 'Tree shaking: ESM и именованные импорты', 'Замена или удаление тяжёлых библиотек', 'Дубли зависимостей', 'Измерение результата'] },
  ]);

  FED.add({
    id: 'tools-git', block: 'tools', grades: ['J', 'M', 'S'], title: 'Git и CI', sub: 'merge vs rebase, revert vs reset, quality gates',
    tags: 'git branch commit merge rebase cherry-pick revert reset conflict git flow ci pipeline',
    matrix: ['J: branch/commit/merge, простой conflict, Git Flow', 'M: rebase/cherry-pick/revert/reset, одинаковые проверки локально/CI', 'S: quality gates, caching, диагностика pipeline failure'],
    body: `
<h2>merge vs rebase</h2>
${V.git({ lanes: [{ t: 'main', c: 1 }, { t: 'feature', c: 2 }], commits: [
  { id: 'a', lane: 0, x: 0, t: 'A' }, { id: 'b', lane: 0, x: 1, parents: ['a'], t: 'B' },
  { id: 'c', lane: 1, x: 2, parents: ['b'], t: 'C' }, { id: 'd', lane: 0, x: 3, parents: ['b'], t: 'D' },
  { id: 'e', lane: 1, x: 4, parents: ['c'], t: 'E' }, { id: 'm', lane: 0, x: 5, parents: ['d', 'e'], t: 'merge' },
] }, { cap: 'merge: история сохраняется как есть, появляется merge-коммит' })}
${V.git({ lanes: [{ t: 'main', c: 1 }, { t: 'feature', c: 2 }], commits: [
  { id: 'a', lane: 0, x: 0, t: 'A' }, { id: 'b', lane: 0, x: 1, parents: ['a'], t: 'B' },
  { id: 'd', lane: 0, x: 2, parents: ['b'], t: 'D' },
  { id: 'c2', lane: 1, x: 3, parents: ['d'], t: "C'" }, { id: 'e2', lane: 1, x: 4, parents: ['c2'], t: "E'" },
] }, { cap: "rebase: коммиты C, E пересоздаются поверх D (новые хэши C', E'), история линейная" })}
${V.callout('warn', 'Золотое правило', 'Не делай rebase веток, которые уже используют другие (main, общие feature-ветки): ты переписываешь историю, и у коллег начнутся конфликты. Свою локальную ветку перед PR ребейзить нормально.')}

<h2>Отмена изменений</h2>
${V.table(['Команда', 'Что делает', 'История', 'Когда'], [
  ['<code>git revert &lt;sha&gt;</code>', 'новый коммит с обратными изменениями', 'сохраняется', 'откатить в общей ветке (main)'],
  ['<code>git reset --soft HEAD~1</code>', 'убрать коммит, изменения остаются в stage', 'переписывается', 'переделать последний локальный коммит'],
  ['<code>git reset --hard &lt;sha&gt;</code>', 'вернуть ветку и рабочую копию, изменения удалить', 'переписывается', 'локально, осторожно!'],
  ['<code>git cherry-pick &lt;sha&gt;</code>', 'скопировать один коммит в текущую ветку', 'новый коммит', 'хотфикс в release-ветку'],
  ['<code>git reflog</code>', 'журнал перемещений HEAD', '—', 'спасти «потерянное» после reset'],
])}

<h2>Конфликт</h2>
${V.code(`
<<<<<<< HEAD
const limit = 20;      ← версия в твоей ветке
=======
const limit = 50;      ← версия из вливаемой ветки
>>>>>>> feature/pagination
// выбрать/объединить → удалить маркеры → git add → git commit (или git rebase --continue)
`, { lang: 'sh' })}

<h2>Git Flow vs trunk-based</h2>
${V.table(['', 'Git Flow', 'Trunk-based'], [
  ['Ветки', 'main, develop, feature/*, release/*, hotfix/*', 'main + короткие feature-ветки (часы–дни)'],
  ['Релизы', 'плановые, через release-ветку', 'часто, из main; незавершённое прячется за feature flags'],
  ['Минусы', 'долгие ветки → большие конфликты', 'нужны хорошие тесты и CI'],
])}

<h2>CI: quality gates</h2>
${V.flow([
  { t: 'install', d: 'npm ci + кэш по lockfile', c: 0 },
  { t: 'lint', d: 'ESLint', c: 5 },
  { t: 'typecheck', d: 'vue-tsc --noEmit', c: 1 },
  { t: 'unit / component', d: 'vitest', c: 2 },
  { t: 'build', d: 'vite build', c: 4 },
  { t: 'e2e', d: 'Playwright на сборке', c: 6 },
], { cap: 'PR нельзя влить, пока не прошли все шаги. Быстрые шаги идут первыми (fail fast)' })}
${V.callout('tip', 'Локально = CI', 'Одни и те же npm-скрипты локально и в CI. pre-commit (husky + lint-staged) для быстрых проверок изменённых файлов, фиксированная версия Node. «У меня работает, в CI падает»: смотри версии Node, lockfile, переменные окружения, регистр имён файлов (Linux), таймзону, кэш.')}
`,
    say: `<p>«merge сохраняет историю и добавляет merge-коммит. rebase переносит коммиты поверх новой базы с новыми хэшами и даёт линейную историю, но публичные ветки не ребейзят. В общей ветке откатываю через revert, reset только локально, cherry-pick для переноса хотфикса. Конфликт: разбираю маркеры, оставляю нужное, git add, продолжаю. Git Flow с develop и release-ветками против trunk-based с короткими ветками и feature flags. В CI quality gates: lint, typecheck, тесты, build, e2e, локально те же скрипты.»</p>`,
  }, [
    { type: 'mcq', q: 'Нужно откатить коммит, который уже в main и есть у всех. Что использовать?', opts: ['git reset --hard', 'git revert', 'git rebase -i', 'Удалить ветку'], a: 1 },
    { type: 'mcq', q: 'Почему нельзя ребейзить общую ветку?', opts: ['rebase удаляет файлы', 'rebase переписывает историю (новые хэши), у коллег разойдётся история', 'rebase запрещён в GitHub', 'Это медленно'], a: 1 },
    { type: 'mcq', q: 'Хотфикс сделан в main, нужен в release/1.4. Что использовать?', opts: ['git merge main', 'git cherry-pick <sha>', 'git reset', 'git stash'], a: 1 },
    { type: 'mcq', q: 'Сделал <code>git reset --hard</code> и потерял коммит. Как вернуть?', opts: ['Никак', 'git reflog → найти sha → git reset --hard <sha> или cherry-pick', 'git revert HEAD', 'git pull'], a: 1 },
    { type: 'mcq', q: 'Тесты проходят локально, но падают в CI. Вероятная причина?', opts: ['CI всегда ошибается', 'Разные версии Node/зависимостей, env, регистр в путях, таймзона', 'Не хватает комментариев', 'Нужно перезапустить до зелёного'], a: 1 },
    { type: 'oral', q: 'Чем отличаются merge и rebase? Как в вашей команде принято вливать изменения?', answer: '<p>merge создаёт коммит слияния и сохраняет реальную историю с ветвлениями. rebase переносит коммиты на новую базу (новые хэши), история линейная, но она переписывается. Практика: свою ветку перед PR обновляю rebase на main, вливаю squash или merge через PR, публичные ветки не ребейзю. Важно, чтобы правило было одним для команды.</p>', points: ['merge-коммит, история как есть', 'rebase: новые хэши, линейная история', 'Не ребейзить публичные ветки', 'Squash merge как вариант', 'Командные договорённости'] },
  ]);

  FED.add({
    id: 'tools-lint', block: 'tools', grades: ['J'], title: 'ESLint, Oxlint, Prettier', sub: 'качество и форматирование кода',
    tags: 'eslint oxlint prettier lint format lint-staged husky',
    matrix: ['J: назначение ESLint/Oxlint и Prettier'],
    body: `
${V.table(['Инструмент', 'Что делает', 'Пример'], [
  ['<b>ESLint</b>', 'ищет ошибки и плохие паттерны (правила, плагины для Vue/TS)', 'no-unused-vars, vue/no-mutating-props, no-floating-promises'],
  ['<b>Oxlint</b>', 'очень быстрый линтер на Rust, совместим с частью правил ESLint', 'первый быстрый проход в CI / pre-commit'],
  ['<b>Prettier</b>', 'только форматирование: отступы, кавычки, переносы', 'не спорим о стиле на ревью'],
  ['<b>vue-tsc / tsc</b>', 'проверка типов (не линтер!)', 'Type "string" is not assignable…'],
])}
${V.flow([
  { t: 'Сохранение файла', d: 'Prettier форматирует в редакторе', c: 2 },
  { t: 'git commit', d: 'husky + lint-staged: lint/format только изменённых файлов', c: 5 },
  { t: 'CI', d: 'полный lint + typecheck', c: 1 },
])}
${V.callout('tip', 'Без конфликтов', 'Prettier отвечает за стиль, ESLint за качество. <code>eslint-config-prettier</code> отключает стилистические правила ESLint, которые спорят с Prettier.')}
`,
    say: `<p>«ESLint анализирует код и находит потенциальные ошибки и антипаттерны, есть плагины для Vue и TypeScript. Oxlint быстрая альтернатива на Rust. Prettier только форматирует, чтобы не спорить о стиле. Типы проверяет отдельно tsc или vue-tsc. Запускаю это в редакторе, в pre-commit через lint-staged и обязательно в CI.»</p>`,
  }, [
    { type: 'mcq', q: 'За что отвечает Prettier?', opts: ['Поиск багов', 'Форматирование кода', 'Проверка типов', 'Запуск тестов'], a: 1 },
    { type: 'mcq', q: 'Правило <code>vue/no-mutating-props</code> поймает…', opts: ['Ошибку типов', 'Изменение props внутри дочернего компонента', 'Неправильные отступы', 'Медленный рендер'], a: 1 },
    { type: 'mcq', q: 'Зачем lint-staged?', opts: ['Линтить только файлы, попадающие в коммит, чтобы было быстро', 'Заменяет CI', 'Форматирует git-историю', 'Проверяет типы'], a: 0 },
    { type: 'oral', q: 'Зачем в проекте и ESLint, и Prettier? Как не дать им конфликтовать?', answer: '<p>ESLint отвечает за качество (баги, антипаттерны, правила Vue/TS), Prettier за единый стиль. Стилистические правила ESLint отключаются eslint-config-prettier. Запуск: в редакторе, pre-commit на изменённых файлах, в CI на всём проекте.</p>', points: ['Разные зоны ответственности', 'eslint-config-prettier', 'Запуск в редакторе / pre-commit / CI', 'Типы проверяет tsc отдельно'] },
  ]);
})();
