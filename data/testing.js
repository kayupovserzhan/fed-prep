(function () {
  const V = FED.V;

  FED.add({
    id: 'testing-strategy', block: 'testing', grades: ['J', 'M', 'S'], title: 'Стратегия тестирования', sub: 'unit / component / integration / E2E / contract',
    tags: 'testing unit component integration e2e contract pyramid trophy risk coverage quality gates',
    matrix: ['J: разница unit/component/E2E, пример, что стоит тестировать', 'M: выбор unit/component/E2E по риску', 'S: test strategy по рискам, contract tests; что тестировать на каждом уровне'],
    body: `
${V.pyramid([
  { t: 'E2E', d: 'Playwright/Cypress: реальный браузер, весь стек. Мало, критичные сценарии', c: 3, w: 34 },
  { t: 'Integration / Component', d: 'Vue Test Utils + Vitest: компонент с детьми, стором, замоканной сетью', c: 5, w: 62 },
  { t: 'Unit', d: 'Vitest: чистые функции, composables, утилиты. Много, быстро', c: 2, w: 92 },
], { cap: 'Чем выше, тем дороже, медленнее, хрупче, но ближе к реальному пользователю' })}
${V.table(['Уровень', 'Что тестируем', 'Скорость', 'Пример'], [
  ['Unit', 'логика без UI', '⚡ мс', 'formatPrice(1000) → "1 000 ₽", useCart().total'],
  ['Component', 'компонент как пользователь: рендер, клики, emits', '⚡ мс', 'LoginForm показывает ошибку при пустом email'],
  ['Integration', 'несколько частей вместе: страница + store + mock API', '🚶 сотни мс', 'страница каталога фильтрует товары'],
  ['E2E', 'реальный сценарий в браузере', '🐢 секунды', 'логин → добавить в корзину → оформить заказ'],
  ['Contract', 'фронт и бэк согласны о формате API', '⚡', 'ответ /orders соответствует OpenAPI-схеме'],
])}

<h2>Что тестировать: по риску</h2>
${V.flow([
  { t: 'Высокий риск', d: 'деньги, авторизация, оформление заказа, сложные вычисления → E2E + unit', c: 3 },
  { t: 'Средний', d: 'формы, фильтры, состояния ошибок → component', c: 5 },
  { t: 'Низкий', d: 'статичная вёрстка, простые обёртки → можно не тестировать или snapshot-free визуальные тесты', c: 2 },
], { v: true })}
${V.callout('tip', 'Хороший тест', '<ul><li>Проверяет <b>поведение</b>, а не реализацию: «после клика видно сообщение», а не «вызван метод handleClick»</li><li>Выживает рефакторинг</li><li>Падает по одной понятной причине</li><li>Детерминирован: без реальной сети, времени, порядка запуска</li></ul>')}

<h2>Coverage</h2>
<p>Coverage показывает, какой код выполнялся в тестах, но не то, что его <b>проверили</b>. 100% coverage с плохими assert-ами бесполезны. Ориентир: покрыть критичное и ветки ошибок, а не гнаться за процентом.</p>

<h2>Contract testing</h2>
${V.flow([
  { t: 'OpenAPI / схема', d: 'единый контракт', c: 1 },
  { t: 'Генерация типов', d: 'openapi-typescript для фронта', c: 4 },
  { t: 'Проверка в CI', d: 'моки и реальные ответы соответствуют схеме (Pact, schemathesis)', c: 2 },
], { cap: 'Ловит «бэк переименовал поле» до продакшена' })}
`,
    say: `<p>«Unit проверяет чистую логику и composables, быстро и много. Component-тесты проверяют компонент глазами пользователя: рендер, взаимодействие, события. Integration тестирует связку страницы, стора и замоканного API. E2E прогоняет критичные пользовательские сценарии в реальном браузере, их мало, потому что они медленные и хрупкие. Contract-тесты фиксируют формат API между фронтом и бэком. Что и где тестировать, выбираю по риску: деньги и авторизация на нескольких уровнях. Тестирую поведение, а не реализацию. Coverage это сигнал, а не цель.»</p>`,
  }, [
    { type: 'mcq', q: 'Сценарий «логин → корзина → оплата» лучше всего проверяет…', opts: ['Unit-тест', 'E2E-тест', 'Snapshot-тест', 'Линтер'], a: 1 },
    { type: 'mcq', q: 'Функция formatPrice(value, currency): какой тест подходит?', opts: ['E2E', 'Unit', 'Нагрузочный', 'Contract'], a: 1 },
    { type: 'mcq', q: 'Почему E2E-тестов должно быть меньше, чем unit?', opts: ['Они ничего не проверяют', 'Они медленные, дорогие в поддержке и чаще бывают нестабильными', 'Их нельзя запускать в CI', 'Они устарели'], a: 1 },
    { type: 'mcq', q: 'Что означает 100% coverage?', opts: ['Багов нет', 'Каждая строка выполнилась в тестах, но не обязательно проверена', 'Все сценарии пользователя покрыты', 'Тесты быстрые'], a: 1 },
    { type: 'mcq', q: 'Какой тест лучше?', opts: ['expect(wrapper.vm.handleClick).toHaveBeenCalled()', "после клика на кнопку на экране видно «Сохранено»", 'expect(wrapper.html()).toMatchSnapshot() для всей страницы', 'Проверка приватного state компонента'], a: 1, ex: 'Проверка видимого поведения переживает рефакторинг.' },
    { type: 'oral', q: 'Как ты выстроишь стратегию тестирования фронтенда интернет-магазина?', answer: '<p>Оцениваю риски: оплата, авторизация, корзина, цены. Unit: расчёты цен, скидок, форматирование, composables. Component: формы с валидацией и ошибками, корзина, фильтры, с моками API (MSW). E2E (Playwright): 3–5 ключевых сценариев на staging. Contract: типы из OpenAPI и проверка схемы. Quality gates в CI: lint, typecheck, unit/component на каждый PR, E2E перед релизом или на main. Мониторинг flaky-тестов.</p>', points: ['Приоритет по рискам', 'Что на каждом уровне', 'Моки на границах (сеть)', 'E2E только для критичных сценариев', 'Contract / типы API', 'Quality gates в CI'] },
  ]);

  FED.add({
    id: 'testing-vitest', block: 'testing', grades: ['M', 'S'], title: 'Vitest и Vue Test Utils на практике', sub: 'mount, моки, flushPromises, flaky tests',
    tags: 'vitest vue test utils mount stubs flushpromises mock vi.fn vi.mock fake timers msw flaky testing library',
    matrix: ['M: границы component test: мокать внешние зависимости, а не внутренности; mount/stubs/flushPromises; диагностика flaky tests', 'S: устойчивые component/integration tests, async/flushPromises; flaky/slow tests, quality gates, баланс coverage и скорости CI'],
    body: `
<h2>Анатомия component-теста</h2>
${V.code(`
import { mount, flushPromises } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import UserCard from './UserCard.vue';
import * as api from '@/api/users';

vi.mock('@/api/users');                         // мокаем ГРАНИЦУ: сеть

describe('UserCard', () => {
  it('показывает имя после загрузки', async () => {
    vi.mocked(api.getUser).mockResolvedValue({ id: 1, name: 'Ann' });   // Arrange

    const wrapper = mount(UserCard, { props: { id: 1 } });            // Act
    expect(wrapper.text()).toContain('Загрузка');
    await flushPromises();                                             // дождаться промисов (запрос + рендер)

    expect(wrapper.text()).toContain('Ann');                           // Assert
    expect(api.getUser).toHaveBeenCalledWith(1);
  });

  it('эмитит select по клику', async () => {
    vi.mocked(api.getUser).mockResolvedValue({ id: 1, name: 'Ann' });
    const wrapper = mount(UserCard, { props: { id: 1 } });
    await flushPromises();
    await wrapper.get('button').trigger('click');                     // await: DOM обновится
    expect(wrapper.emitted('select')?.[0]).toEqual([1]);
  });
});
`, { lang: 'ts' })}

<h2>Что мокать</h2>
${V.layers([
  { t: '✅ Мокать', d: 'сеть (vi.mock api / MSW), время (fake timers), браузерные API (matchMedia, IntersectionObserver), тяжёлые сторонние виджеты', c: 2 },
  { t: '⚠️ Осторожно', d: 'Pinia (createTestingPinia), router (createRouter + memory history), дочерние компоненты (stubs) только если они тяжёлые', c: 5 },
  { t: '❌ Не мокать', d: 'внутренние методы и state тестируемого компонента, его computed, детали реализации', c: 3 },
], { cap: 'Чем больше настоящего кода в тесте, тем больше доверия. Мокаем то, что медленно, недетерминировано или за пределами системы' })}

<h2>mount vs shallowMount / stubs</h2>
${V.table(['', 'mount', 'shallowMount / stubs'], [
  ['Дети', 'рендерятся по-настоящему', 'заменены заглушками'],
  ['Уверенность', 'выше (интеграция)', 'ниже, тест знает о структуре'],
  ['Когда', 'по умолчанию', 'тяжёлый ребёнок (карта, редактор, график) или изоляция'],
])}

<h2>Асинхронность в тестах</h2>
${V.table(['Ситуация', 'Чем ждать'], [
  ['Изменили реактивное состояние / trigger / setValue', '<code>await</code> на trigger / setValue или <code>await nextTick()</code>'],
  ['Промисы (запрос, async setup)', '<code>await flushPromises()</code>'],
  ['debounce / setTimeout', '<code>vi.useFakeTimers()</code> + <code>vi.advanceTimersByTime(300)</code>'],
  ['Неизвестно, когда появится', '<code>await vi.waitFor(() => expect(...))</code> (с осторожностью)'],
])}

<h2>Устойчивые селекторы</h2>
${V.versus(`
wrapper.find('.btn.btn-primary.mt-2')
wrapper.find('div > span:nth-child(3)')
// сломается от смены стилей`, `
wrapper.get('[data-testid="submit"]')
// Testing Library:
screen.getByRole('button', { name: 'Сохранить' })
// как пользователь видит страницу`, { bad: 'Хрупко', good: 'Устойчиво', lang: 'ts' })}

<h2>Flaky-тесты: причины</h2>
${V.tiles([
  { big: '⏱️', sm: '<b>Время</b>: реальные таймеры, даты, таймзона → fake timers, фиксированная дата', c: 3 },
  { big: '🌐', sm: '<b>Сеть</b>: реальные запросы → моки / MSW', c: 3 },
  { big: '🔀', sm: '<b>Порядок</b>: общее состояние между тестами → чистить моки и store в beforeEach', c: 3 },
  { big: '⌛', sm: '<b>Не дождались</b>: нет await flushPromises / nextTick', c: 3 },
  { big: '🎲', sm: '<b>Случайность</b>: Math.random, uuid → мок', c: 3 },
  { big: '🎞️', sm: '<b>E2E</b>: sleep(1000) вместо ожидания условия, анимации → auto-wait Playwright', c: 3 },
])}
<p><b>Медленные тесты:</b> ненужный mount всего приложения, реальные таймеры, тяжёлые моки; лечится параллелизацией Vitest, запуском только затронутых тестов, разделением быстрых и E2E.</p>
`,
    say: `<p>«Component-тест строю по схеме Arrange, Act, Assert: монтирую компонент с props, мокаю внешние границы (API через vi.mock или MSW, таймеры через fake timers), взаимодействую как пользователь через trigger и setValue и проверяю видимый результат и emitted. Асинхронность жду через await trigger или nextTick для DOM и flushPromises для промисов. По умолчанию mount, stubs только для тяжёлых детей. Внутренности компонента не мокаю. Селекторы по роли, тексту или data-testid. Flaky-тесты обычно от времени, сети, общего состояния или недождавшихся промисов, лечу детерминизмом и изоляцией.»</p>`,
  }, [
    { type: 'mcq', q: 'Компонент при монтировании делает запрос (замокан). Что нужно перед проверкой текста?', opts: ['Ничего', 'await flushPromises()', 'setTimeout на 1 секунду', 'wrapper.vm.$forceUpdate()'], a: 1 },
    { type: 'mcq', q: 'Что правильно мокать в component-тесте?', opts: ['Внутренний метод компонента', 'HTTP-запросы и другие внешние границы', 'computed компонента', 'Шаблон'], a: 1 },
    { type: 'mcq', q: 'Как протестировать поиск с debounce 300 мс без реального ожидания?', opts: ['await sleep(300)', 'vi.useFakeTimers() + vi.advanceTimersByTime(300)', 'Убрать debounce в тестах', 'Нельзя'], a: 1 },
    { type: 'mcq', q: 'Какой селектор устойчивее?', opts: ["find('.mt-2.text-red')", "find('div > p:nth-child(2)')", "getByRole('button', { name: 'Сохранить' })", "find('#app > div')"], a: 2 },
    { type: 'mcq', q: 'Тест иногда падает в CI. Что НЕ является типичной причиной?', opts: ['Реальные таймеры и даты', 'Общее состояние между тестами', 'Слишком понятные названия тестов', 'Не дождались промиса'], a: 2 },
    { type: 'mcq', q: 'Зачем <code>await wrapper.get("button").trigger("click")</code> с await?', opts: ['trigger синхронный, await не нужен', 'trigger возвращает промис nextTick: после него DOM уже обновлён', 'Чтобы событие не всплыло', 'Чтобы вызвать emit'], a: 1 },
    { type: 'oral', q: 'Напиши (словами) тест для формы логина: пустой email → ошибка; успешный логин → emit/redirect.', answer: '<p>Мок authApi.login (vi.mock). Тест 1: mount, клик submit без email (await trigger), проверка текста ошибки «Введите email» и что login не вызывался. Тест 2: setValue email и пароль, mockResolvedValue, submit, await flushPromises, проверка вызова login с данными и emitted("success") или router.push (mock router). Тест 3: mockRejectedValue → показано сообщение об ошибке, кнопка снова активна. Селекторы по label или role.</p>', points: ['Мок API на границе', 'Взаимодействие через setValue/trigger с await', 'flushPromises для асинхронного', 'Проверка видимого результата и emitted', 'Сценарий ошибки', 'Устойчивые селекторы'] },
  ]);
})();
