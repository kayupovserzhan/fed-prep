(function () {
  const V = FED.V;

  FED.add({
    id: 'mono', block: 'mono', grades: ['M', 'S'], title: 'Монорепозиторий на pnpm workspaces', sub: 'apps/packages, peerDeps, overrides, границы',
    tags: 'monorepo pnpm workspaces packages apps workspace protocol shared packages versioning changesets peerdependencies duplicate runtime overrides cycles boundaries',
    matrix: ['M: структура apps/packages, workspace dependencies, локальный linking без Nx/Turborepo', 'M: versioning и peerDependencies внутренних библиотек, риск дублирования framework runtime', 'M: overrides/resolutions как временный механизм', 'S: workspace boundaries, dependency graph, release strategy, контроль циклов и shared-кода'],
    body: `
<h2>Структура</h2>
${V.nest({ label: 'repo/', c: 0, vars: ['pnpm-workspace.yaml', 'package.json', 'pnpm-lock.yaml (один на всех)'], children: [
  { label: 'apps/: то, что деплоится', c: 1, vars: [], children: [
    { label: 'web (Nuxt)', c: 1, vars: ['зависит от ui, api-client'], children: [] },
    { label: 'admin (Vue)', c: 1, vars: ['зависит от ui, api-client'], children: [] },
  ] },
  { label: 'packages/: переиспользуемое', c: 2, vars: [], children: [
    { label: 'ui', c: 2, vars: ['peer: vue'], children: [] },
    { label: 'api-client', c: 2, vars: ['types'], children: [] },
    { label: 'config (eslint, tsconfig)', c: 2, vars: [], children: [] },
  ] },
] })}
${V.code(`
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'

// apps/web/package.json
"dependencies": {
  "@acme/ui": "workspace:*",        // локальный пакет: симлинк, без публикации в npm
  "@acme/api-client": "workspace:*"
}

pnpm --filter web dev                // команда в одном пакете
pnpm -r build                        // во всех, в порядке графа зависимостей
pnpm --filter "...[origin/main]" test // только затронутые изменениями
`, { lang: 'sh' })}

<h2>Граф зависимостей</h2>
${V.flow([
  { t: 'apps/web', c: 1 },
  { t: 'packages/ui', d: '', c: 2 },
  { t: 'packages/tokens', d: '', c: 2 },
], { cap: 'Правило: apps → packages. packages никогда не импортируют apps. Между packages направленный граф без циклов' })}

<h2>Главная ловушка: два экземпляра Vue</h2>
${V.versus(`
// packages/ui/package.json
"dependencies": { "vue": "^3.4.0" }
// apps/web: vue 3.5
// → в бандле ДВА vue: provide/inject не
//   работает, реактивность «теряется»,
//   instanceof ломается, бандл толще`, `
// packages/ui/package.json
"peerDependencies": { "vue": "^3.4.0" },
"devDependencies": { "vue": "^3.5.0" }
// ui использует vue ПРИЛОЖЕНИЯ
// одна копия рантайма`, { bad: 'vue в dependencies', good: 'vue в peerDependencies', lang: 'ts' })}

<h2>Версионирование внутренних пакетов</h2>
${V.table(['Стратегия', 'Как', 'Когда'], [
  ['Без версий (workspace:*)', 'всё в одном коммите, приложения всегда на последней версии', 'пакеты используются только внутри репо'],
  ['Changesets / semver', 'changeset-файл в PR → версия + CHANGELOG → публикация', 'пакеты публикуются наружу или нужны независимые релизы'],
])}

<h2>Overrides: временная заплатка</h2>
${V.code(`
// root package.json: уязвимость в транзитивной зависимости
"pnpm": {
  "overrides": {
    "postcss@<8.4.31": "^8.4.31"   // TODO(SEC-123): удалить после обновления vite-plugin-x
  }
}
`, { lang: 'ts' })}
${V.callout('warn', 'Overrides опасны', 'Принудительная версия может сломать пакет, который её не ожидает. Нужно: комментарий с причиной и тикетом, тесты, и удалить, когда родитель обновится.')}

<h2>Границы</h2>
${V.table(['Проблема', 'Симптом', 'Решение'], [
  ['Циклы', 'a → b → a, странный порядок сборки, undefined при импорте', 'madge / dependency-cruiser в CI, вынести общее вниз'],
  ['Свалка shared/utils', 'всё зависит от всего, любое изменение пересобирает всё', 'пакеты по ответственности, владельцы (CODEOWNERS)'],
  ['Глубокие импорты', "<code>@acme/ui/src/internal/x</code>", 'поле <code>exports</code> в package.json'],
  ['«Монорепо = можно всё»', 'coupling между приложениями', 'те же архитектурные границы, что и в multi-repo'],
])}
`,
    say: `<p>«Монорепо на pnpm: apps для деплоимого, packages для общего. Локальные пакеты подключаются через workspace:*, ставятся симлинками, lockfile один. Фильтрами запускаю команды в нужных пакетах или только в затронутых. Фреймворк в библиотеках объявляю в peerDependencies, иначе в приложении окажутся две копии Vue со сломанной реактивностью и inject. Если пакеты публикуются, версионирую через changesets. overrides использую временно, с комментарием и планом удаления. Монорепо не отменяет архитектурные границы: запрещаю циклы, глубокие импорты и раздутый shared.»</p>`,
  }, [
    { type: 'mcq', q: 'Что означает <code>"@acme/ui": "workspace:*"</code>?', opts: ['Скачать последнюю версию из npm', 'Использовать локальный пакет из этого монорепозитория', 'Любую версию из любого registry', 'Ошибку конфигурации'], a: 1 },
    { type: 'mcq', q: 'Почему vue в UI-библиотеке монорепо должен быть в peerDependencies?', opts: ['Так меньше lockfile', 'Иначе в приложении может оказаться два экземпляра Vue: ломаются inject и реактивность', 'pnpm не поддерживает dependencies', 'Для TypeScript'], a: 1 },
    { type: 'mcq', q: 'Как запустить тесты только в пакетах, затронутых изменениями относительно main?', opts: ['pnpm test --all', 'pnpm --filter "...[origin/main]" test', 'npm test', 'Это возможно только с Nx'], a: 1 },
    { type: 'mcq', q: 'Правильное отношение к overrides?', opts: ['Постоянное решение для всех зависимостей', 'Временная контролируемая мера с комментарием, тестами и планом удаления', 'Запрещены всегда', 'Нужны в каждом пакете'], a: 1 },
    { type: 'mcq', q: 'Пакет a импортирует b, b импортирует a. Чем это плохо?', opts: ['Ничем', 'Циклическая зависимость: непредсказуемый порядок инициализации и сборки, сильная связанность', 'Только медленнее установка', 'pnpm это исправит сам'], a: 1 },
    { type: 'oral', q: 'Какие плюсы и риски у монорепозитория? Как не превратить его в «большой ком»?', answer: '<p>Плюсы: атомарные изменения во всех пакетах, единые инструменты и версии, переиспользование, простой рефакторинг. Риски: связанность, раздутый shared, медленный CI, дубли рантаймов. Меры: apps → packages, без циклов (проверка в CI), публичные exports, peerDependencies для фреймворков, сборка и тесты только затронутого, кэш, CODEOWNERS, changesets при публикации.</p>', points: ['Атомарные изменения и единый тулинг', 'Риск coupling и большого shared', 'Направление зависимостей и запрет циклов', 'peerDependencies / дубли рантайма', 'Фильтры и кэш в CI'] },
  ]);
})();
