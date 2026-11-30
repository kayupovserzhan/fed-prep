(function () {
  const V = FED.V;

  FED.add({
    id: 'arch-layers', block: 'arch', grades: ['M', 'S'], title: 'Декомпозиция, слои и границы модулей', sub: 'dependency direction, SOLID, microfrontends',
    tags: 'architecture layers modules feature sliced design dependency direction public api solid patterns modular monolith microfrontend',
    matrix: ['M: декомпозиция по слоям/модулям, границы ответственности, dependency direction', 'M: SOLID/patterns, trade-offs modular monolith / microfrontend', 'S: декомпозиция по доменам, публичные границы'],
    body: `
<p class="lead">Цель архитектуры: чтобы изменение в одном месте <b>не расползалось по всему коду</b>. Для этого код делят на модули с понятной ответственностью, и зависимости идут <b>в одну сторону</b>.</p>
${V.layers([
  { t: 'app', d: 'инициализация, провайдеры, роутер, глобальные стили', c: 4 },
  { t: 'pages', d: 'страницы: собирают виджеты под маршрут', c: 1 },
  { t: 'widgets', d: 'крупные блоки: Header, ProductList', c: 6 },
  { t: 'features', d: 'действия пользователя: AddToCart, AuthByEmail', c: 2 },
  { t: 'entities', d: 'бизнес-сущности: User, Product (модель, API, карточка)', c: 5 },
  { t: 'shared', d: 'UI-kit, api-клиент, утилиты; ничего не знает о бизнесе', c: 0 },
], { cap: 'Пример слоёв (Feature-Sliced Design). Импорт разрешён только ВНИЗ: features может брать из entities и shared, но не из pages' })}

<h2>Публичный API модуля</h2>
${V.versus(`
// импорт во внутренности чужого модуля
import { mapDto } from '@/entities/user/lib/mappers/internal';
// рефакторинг user сломает 30 файлов`, `
// entities/user/index.ts: публичный API
export { UserCard } from './ui/UserCard.vue';
export { useUser } from './model/useUser';
export type { User } from './model/types';

import { UserCard, type User } from '@/entities/user';`, { bad: 'Глубокие импорты', good: 'Через index.ts', lang: 'ts' })}
${V.callout('tip', 'Границы проверяются автоматически', 'eslint-plugin-boundaries / import/no-restricted-paths / dependency-cruiser в CI. Иначе через полгода всё импортирует всё.')}

<h2>SOLID на фронтенде</h2>
${V.table(['Принцип', 'Во фронтенде это…'], [
  ['<b>S</b>ingle responsibility', 'компонент отображает, composable считает, API-модуль ходит в сеть'],
  ['<b>O</b>pen/closed', 'расширяем через props, slots, конфиг, а не правкой внутренностей для каждого случая'],
  ['<b>L</b>iskov substitution', 'любая реализация интерфейса (MockApi / HttpApi) подходит туда, где ждут интерфейс'],
  ['<b>I</b>nterface segregation', 'компонент получает только нужные props, а не весь объект «на всякий случай»'],
  ['<b>D</b>ependency inversion', 'бизнес-логика зависит от интерфейса <code>OrdersApi</code>, конкретная реализация подставляется (provide/inject, параметр)'],
])}
${V.table(['Паттерн', 'Пример'], [
  ['Adapter', 'маппинг DTO бэкенда в модель фронта'],
  ['Facade', 'useCheckout() скрывает корзину, оплату, доставку'],
  ['Strategy', 'разные калькуляторы доставки по типу'],
  ['Observer', 'реактивность, EventBus, подписки'],
  ['Repository', 'ordersRepository.list(): источник данных скрыт (API / кэш / mock)'],
])}

<h2>Modular monolith vs microfrontends</h2>
${V.table(['', 'Modular monolith', 'Microfrontends'], [
  ['Деплой', 'один', 'независимый у каждой команды'],
  ['Технологии', 'единые', 'можно разные (но лучше не надо)'],
  ['Сложность', 'ниже', 'выше: оркестрация, общие зависимости, версии'],
  ['Производительность', 'один бандл, общие зависимости', 'риск дублей фреймворков, больше JS'],
  ['UX-консистентность', 'проще', 'нужен общий дизайн-систем и контракты'],
  ['Когда', 'по умолчанию, 1–5 команд', 'много независимых команд, разный релизный цикл, legacy-миграция'],
], { cap: 'Microfrontends решают организационную проблему (независимость команд), а не техническую' })}
`,
    say: `<p>«Делю приложение на слои и модули по ответственности, зависимости направлены в одну сторону: страницы используют фичи, фичи используют сущности, сущности используют shared, но не наоборот. У модуля есть публичный API через index.ts, глубокие импорты запрещены и проверяются линтером. SOLID применяю прагматично: единственная ответственность компонентов и composables, расширение через props и слоты, зависимость от интерфейсов API. По умолчанию выбираю модульный монолит. Microfrontends оправданы, когда много независимых команд с разными релизами, ценой сложности и производительности.»</p>`,
  }, [
    { type: 'mcq', q: 'В слоистой архитектуре (shared → entities → features → pages) какой импорт нарушает правило?', opts: ['features импортирует entities', 'pages импортирует features', 'entities импортирует features', 'features импортирует shared'], a: 2 },
    { type: 'mcq', q: 'Зачем модулю публичный API (index.ts)?', opts: ['Для скорости сборки', 'Чтобы внутреннее устройство можно было менять, не ломая потребителей', 'Так требует Vite', 'Для SSR'], a: 1 },
    { type: 'mcq', q: 'Когда оправданы microfrontends?', opts: ['Всегда для больших проектов', 'Много независимых команд с разными релизными циклами', 'Чтобы ускорить загрузку', 'Когда команда из 3 человек'], a: 1 },
    { type: 'mcq', q: 'Маппинг ответа API в модель фронта лучше назвать паттерном…', opts: ['Singleton', 'Adapter', 'Observer', 'Decorator'], a: 1 },
    { type: 'mcq', q: 'Dependency inversion во фронтенде это…', opts: ['Импортировать всё из shared', 'Бизнес-логика зависит от интерфейса, конкретную реализацию (HTTP, mock) подставляют снаружи', 'Компоненты импортируют страницы', 'Использовать только классы'], a: 1 },
    { type: 'oral', q: 'Как ты организуешь структуру большого Vue-приложения?', answer: '<p>Разбиваю по доменам и слоям (например, FSD): app, pages, widgets, features, entities, shared. Каждый модуль содержит ui, model (composables/store), api, lib и публичный index.ts. Зависимости только вниз, правило закреплено линтером. Общий UI-kit и api-клиент в shared. Бизнес-логику выношу из компонентов. Стандарты фиксирую в ADR. Не переусложняю: структура растёт вместе с проектом.</p>', points: ['Деление по доменам/фичам', 'Слои и направление зависимостей', 'Публичный API модулей', 'Автоматическая проверка границ', 'Прагматизм: не переусложнять'] },
  ]);

  FED.add({
    id: 'arch-design', block: 'arch', grades: ['M', 'S'], title: 'Data flow, cross-cutting concerns, system design', sub: 'интеграционный слой, миграции без big-bang',
    tags: 'data flow integration layer dto mapping cross-cutting auth permissions feature flags error handling observability system design adr migration strangler',
    matrix: ['M: data/state flow без жёсткой связки UI, business logic и transport', 'S: integration layer; cross-cutting concerns: auth, permissions, feature flags, error handling, observability, configuration', 'S: system design: несколько вариантов, constraints/trade-offs, план миграции и риски, без big-bang rewrite'],
    body: `
<h2>Поток данных: слабая связанность</h2>
${V.flow([
  { t: 'HTTP-клиент', d: 'fetch, заголовки, ретраи, ошибки', c: 0 },
  { t: 'API / repository', d: 'эндпоинты, DTO → модель (adapter)', c: 4 },
  { t: 'Store / composable', d: 'бизнес-правила, кэш, состояние', c: 1 },
  { t: 'Компонент', d: 'отображение, события', c: 2 },
], { cap: 'Сменили бэкенд или формат ответа → правим только adapter. UI тестируется с моком repository' })}
${V.code(`
// api/orders.ts: транспорт + маппинг
interface OrderDto { order_id: number; total_cents: number; created: string }
export interface Order { id: number; total: number; createdAt: Date }

const toOrder = (d: OrderDto): Order => ({ id: d.order_id, total: d.total_cents / 100, createdAt: new Date(d.created) });

export const ordersApi = {
  async list(): Promise<Order[]> {
    const dtos = await http.get<OrderDto[]>('/orders');
    return dtos.map(toOrder);           // дальше по приложению ходит только Order
  },
};
`, { lang: 'ts' })}

<h2>Cross-cutting concerns</h2>
${V.tiles([
  { big: '🔐 Auth', sm: 'сессия, refresh, guard маршрутов, перехватчик 401', c: 1 },
  { big: '🛂 Permissions', sm: '<code>can("order:delete")</code>, директива v-can; фронт прячет кнопки, бэк запрещает', c: 4 },
  { big: '🚩 Feature flags', sm: 'выкатывать скрыто, A/B, kill switch; удалять старые флаги', c: 5 },
  { big: '⚠️ Error handling', sm: 'app.config.errorHandler, error boundaries (onErrorCaptured), единый формат, понятные сообщения', c: 3 },
  { big: '📡 Observability', sm: 'Sentry (ошибки + source maps), Web Vitals RUM, логи, трейсинг запросов (request id)', c: 6 },
  { big: '⚙️ Config', sm: 'runtime config, окружения, без секретов на клиенте', c: 2 },
], { cap: 'Решаются один раз на уровне платформы, а не в каждой фиче' })}

<h2>System design: как отвечать</h2>
${V.flow([
  { t: '1. Требования', d: 'функциональные + нефункциональные (нагрузка, SEO, офлайн, SLA)', c: 1 },
  { t: '2. Ограничения', d: 'команда, сроки, legacy, бюджет', c: 5 },
  { t: '3. 2–3 варианта', d: 'не один «правильный»', c: 4 },
  { t: '4. Trade-offs', d: 'плюсы и минусы, стоимость, риски', c: 3 },
  { t: '5. Решение + ADR', d: 'почему так, что отвергли', c: 2 },
  { t: '6. План внедрения', d: 'этапы, метрики успеха, откат', c: 6 },
], { v: true })}

<h2>Миграция без big-bang</h2>
${V.timeline({ max: 12, step: 2, unit: ' мес', labelW: 110, lanes: [
  { t: 'Legacy (Vue 2)', bars: [{ s: 0, e: 4, t: '100%', c: 3 }, { s: 4, e: 8, t: '60%', c: 3 }, { s: 8, e: 10, t: '20%', c: 3 }] },
  { t: 'Новое (Vue 3)', bars: [{ s: 2, e: 4, t: 'каркас', c: 2 }, { s: 4, e: 8, t: '40%', c: 2 }, { s: 8, e: 10, t: '80%', c: 2 }, { s: 10, e: 12, t: '100%', c: 2 }] },
] }, { cap: 'Strangler fig: новое приложение постепенно забирает маршруты (через прокси/роутинг), старое «усыхает». В любой момент есть рабочий продукт' })}
${V.callout('warn', 'Почему не переписать всё разом', 'Месяцы без бизнес-ценности, заморозка фич, «второй системный эффект», риск недоделать. Эволюционно: изолировать, покрыть тестами, заменить по частям, мерить метрики.')}
`,
    say: `<p>«Отделяю транспорт, бизнес-логику и UI: HTTP-клиент, API-слой с маппингом DTO в модель, store или composable с правилами, компоненты только отображают. Тогда изменения бэкенда локализуются в адаптере, а UI тестируется с моками. Сквозные задачи (auth, права, фичефлаги, обработка ошибок, наблюдаемость, конфиг) решаю один раз на уровне платформы. В system design сначала уточняю требования и ограничения, предлагаю несколько вариантов с trade-offs, фиксирую решение в ADR и план внедрения. Миграции делаю эволюционно по принципу strangler fig, без big-bang переписывания.»</p>`,
  }, [
    { type: 'mcq', q: 'Зачем маппить DTO бэкенда в собственную модель фронтенда?', opts: ['Чтобы было больше кода', 'Изменения формата API локализуются в одном адаптере, остальное приложение не меняется', 'Так быстрее работает JSON.parse', 'Это требование TypeScript'], a: 1 },
    { type: 'mcq', q: 'Что такое strangler fig pattern?', opts: ['Полное переписывание с нуля', 'Постепенная замена частей legacy-системы новыми, пока старая не исчезнет', 'Паттерн для Pinia', 'Способ кэширования'], a: 1 },
    { type: 'mcq', q: 'Кнопка «Удалить» скрыта для пользователей без права. Достаточно ли этого?', opts: ['Да', 'Нет: это UX, сервер обязан проверять права на каждый запрос', 'Да, если используется TypeScript', 'Да, если есть guard в роутере'], a: 1 },
    { type: 'mcq', q: 'Для чего нужен ADR (Architecture Decision Record)?', opts: ['Для деплоя', 'Зафиксировать решение, контекст, альтернативы и последствия', 'Для тестов', 'Это формат логов'], a: 1 },
    { type: 'mcq', q: 'Feature flags нужны, чтобы…', opts: ['Заменить тесты', 'Выкатывать код скрыто, включать постепенно и быстро отключать', 'Хранить секреты', 'Ускорить сборку'], a: 1 },
    { type: 'oral', q: 'Как бы ты мигрировал большое приложение с Vue 2 на Vue 3 без остановки разработки?', answer: '<p>Анализ: объём, зависимости без поддержки Vue 3, риски. Варианты: migration build (@vue/compat) внутри одного приложения или strangler fig (новое приложение забирает маршруты), сравнение trade-offs. Подготовка: тесты на критичные сценарии, обновление зависимостей, договорённости. Миграция по частям с feature flags, фичи продолжают выходить. Метрики: ошибки, Web Vitals, скорость разработки. План отката. Решение фиксирую в ADR.</p>', points: ['Анализ и ограничения', 'Несколько вариантов с trade-offs', 'Тесты как страховка', 'Поэтапность и feature flags', 'Метрики, откат, ADR'] },
  ]);
})();
