(function () {
  const V = FED.V;

  // ============ Основы Vue 3 ============
  FED.add({
    id: 'vue-basics', block: 'vue', grades: ['J', 'M'], title: 'Компоненты Vue 3: props, emits, ref, computed, lifecycle', sub: 'фундамент',
    tags: 'vue component props emits ref reactive computed lifecycle onmounted v-model',
    matrix: ['J: component, props/emits, ref/reactive, computed и базовый lifecycle'],
    body: `
<h2>Props вниз, события вверх</h2>
${V.seq([{ t: 'Parent', c: 1 }, { t: 'Child', c: 2 }], [
  { f: 0, to: 1, t: 'props: :title="title"' },
  { note: 'Child не меняет props напрямую (они readonly)', at: 1 },
  { f: 1, to: 0, t: "emit('update', value)", c: 3 },
  { note: 'Parent меняет свои данные → новые props', at: 0 },
], { cap: 'Однонаправленный поток данных: данные вниз, намерения вверх' })}
${V.code(`
<!-- Child.vue -->
<script setup lang="ts">
const props = defineProps<{ title: string; count?: number }>();
const emit = defineEmits<{ (e: 'select', id: number): void }>();
</script>

<template>
  <h2>{{ props.title }}</h2>
  <button @click="emit('select', 42)">Выбрать</button>
</template>

<!-- Parent.vue -->
<Child :title="pageTitle" @select="onSelect" />
`, { lang: 'html' })}

<h2>v-model на компоненте = prop + событие</h2>
${V.code(`
<!-- Vue 3.4+: defineModel -->
<script setup lang="ts">
const model = defineModel<string>();   // = prop modelValue + emit('update:modelValue')
</script>
<template><input v-model="model" /></template>

<!-- использование -->
<SearchInput v-model="query" />
`, { lang: 'html' })}

<h2>ref vs reactive</h2>
${V.table(['', 'ref', 'reactive'], [
  ['Что хранит', 'любое значение (примитив или объект)', 'только объект / массив / Map'],
  ['Доступ в script', '<code>count.value</code>', '<code>state.count</code>'],
  ['В шаблоне', 'автоматически разворачивается', 'как есть'],
  ['Можно заменить целиком', '✓ <code>list.value = []</code>', '✗ потеря реактивности'],
  ['Деструктуризация', 'ок', '✗ теряет реактивность (нужен toRefs)'],
], { cap: 'Распространённая практика: ref по умолчанию' })}

<h2>computed: кэшируемое производное значение</h2>
${V.code(`
const items = ref<Item[]>([]);
const total = computed(() => items.value.reduce((s, i) => s + i.price, 0));
// пересчитается ТОЛЬКО когда изменится items; метод в шаблоне считался бы на каждом рендере
`, { lang: 'ts' })}
${V.callout('warn', 'Не мутируй в computed', 'computed должен быть чистой функцией без side effects (запросов, изменения других ref). Для побочных эффектов есть watch.')}

<h2>Lifecycle</h2>
${V.flow([
  { t: 'setup()', d: 'script setup: создаём состояние, DOM ещё нет', c: 1 },
  { t: 'onBeforeMount', d: '', c: 0 },
  { t: 'onMounted', d: 'DOM готов: замеры, сторонние библиотеки, подписки', c: 2 },
  { t: 'onBeforeUpdate → onUpdated', d: 'при каждом перерендере', c: 5 },
  { t: 'onBeforeUnmount', d: '', c: 0 },
  { t: 'onUnmounted', d: 'очистка: listeners, таймеры, подписки', c: 3 },
], { v: true, cap: 'На сервере (SSR) вызываются только setup и onServerPrefetch: onMounted там нет' })}
`,
    say: `<p>«Компонент получает данные через props, они readonly, и сообщает о событиях через emit. Это однонаправленный поток. v-model на компоненте это prop modelValue плюс событие update:modelValue, в 3.4+ есть defineModel. ref хранит любое значение через .value, reactive только объекты, и его нельзя деструктурировать без toRefs. computed кэширует производные значения и пересчитывается только при изменении зависимостей. В onMounted работаю с DOM, в onUnmounted очищаю подписки.»</p>`,
  }, [
    { type: 'mcq', q: 'Как дочерний компонент должен изменить данные родителя?', opts: ['Изменить prop напрямую', 'Вызвать emit, а родитель обновит своё состояние', 'Через $parent', 'Через глобальную переменную'], a: 1 },
    { type: 'output', q: 'Что выведет код?', code: `
const count = ref(1);
const double = computed(() => count.value * 2);
count.value = 3;
console.log(double.value);`, lang: 'ts', opts: ['2', '6', 'undefined', 'ComputedRef'], a: 1, ex: 'computed ленивый: при чтении он видит, что зависимость изменилась, и пересчитывается.' },
    { type: 'mcq', q: 'Чем computed отличается от метода, вызванного в шаблоне?', opts: ['Ничем', 'computed кэширует результат до изменения зависимостей', 'Метод нельзя вызвать в шаблоне', 'computed асинхронный'], a: 1 },
    { type: 'mcq', q: 'В каком хуке безопасно обращаться к DOM-элементу компонента?', opts: ['setup', 'onBeforeMount', 'onMounted', 'onUnmounted'], a: 2 },
    { type: 'mcq', q: 'Что произойдёт: <code>const { count } = reactive({ count: 0 })</code>?', opts: ['count будет ref', 'count станет обычным числом 0 без реактивности', 'Ошибка', 'count будет computed'], a: 1, ex: 'Деструктуризация читает значение. Используй toRefs(state) или ref.' },
    { type: 'oral', q: 'Расскажи про props, emits и v-model на компонентах во Vue 3.', answer: '<p>Props передаются сверху вниз и readonly. Типизирую через defineProps с generic. Emit сообщает родителю о событии, типизирую через defineEmits. v-model это сахар над prop modelValue и событием update:modelValue, можно иметь несколько (v-model:title). В Vue 3.4+ есть defineModel. Мутировать props нельзя: для локальной правки копирую в ref или использую computed с get/set.</p>', points: ['Однонаправленный поток данных', 'Props readonly, типизация defineProps', 'emit и defineEmits', 'v-model = modelValue + update:modelValue', 'defineModel / несколько v-model'] },
  ]);

  // ============ Реактивность ============
  FED.add({
    id: 'vue-reactivity', block: 'vue', grades: ['M', 'S'], title: 'Реактивность Vue 3 изнутри', sub: 'track/trigger, watch, flush, ловушки',
    tags: 'reactivity proxy track trigger watch watchEffect flush nextTick shallowRef markRaw toRaw',
    matrix: ['M: ref/reactive/computed/watch/watchEffect, lifecycle и типовые ловушки', 'S: dependency tracking, flush timing, shallowRef/markRaw/toRaw; диагностика лишних обновлений'],
    body: `
<p class="lead">Реактивность Vue 3 строится на <b>Proxy</b>. При чтении свойства внутри эффекта (render, computed, watch) Vue запоминает зависимость (<b>track</b>). При записи перезапускает только тех, кто от неё зависит (<b>trigger</b>).</p>
${V.w('reactive')}
${V.seq([{ t: 'Компонент', c: 2 }, { t: 'Proxy', c: 1 }, { t: 'Scheduler', c: 5 }], [
  { f: 0, to: 1, t: 'render читает state.count' },
  { note: 'track: render подписан на count', at: 1 },
  { f: 1, to: 2, t: 'state.count++ → trigger', c: 3 },
  { note: 'job ставится в очередь (дубли схлопываются)', at: 2 },
  { f: 2, to: 0, t: 'микрозадача: один перерендер', c: 2 },
], { cap: 'Три изменения подряд дадут ОДИН перерендер: обновления батчатся до nextTick' })}

<h2>computed vs watch vs watchEffect</h2>
${V.table(['', 'computed', 'watch', 'watchEffect'], [
  ['Назначение', 'производное значение', 'side effect на изменение', 'side effect с автотрекингом'],
  ['Зависимости', 'автоматически', 'явно (source)', 'автоматически'],
  ['Запуск сразу', 'лениво при чтении', '✗ (есть immediate)', '✓'],
  ['Старое значение', '—', '✓ (new, old)', '✗'],
  ['Пример', 'total, filtered', 'запрос при смене id', 'синхронизация с localStorage'],
])}
${V.code(`
watch(() => route.params.id, async (id, _old, onCleanup) => {
  const ctrl = new AbortController();
  onCleanup(() => ctrl.abort());          // отменяем прошлый запрос при новом id
  user.value = await api.getUser(id, { signal: ctrl.signal });
}, { immediate: true });
`, { lang: 'ts' })}

<h2>flush и nextTick</h2>
${V.table(['flush', 'Когда вызывается колбэк', 'Зачем'], [
  ["<code>'pre'</code> (по умолчанию)", 'до обновления DOM компонента', 'изменить состояние до рендера'],
  ["<code>'post'</code>", 'после обновления DOM', 'читать обновлённый DOM (размеры, scroll)'],
  ["<code>'sync'</code>", 'сразу при каждом изменении', 'редко; без батчинга, может быть дорого'],
])}
${V.code(`
count.value = 5;
console.log(el.value.textContent); // ещё СТАРОЕ значение: DOM обновится в микрозадаче
await nextTick();
console.log(el.value.textContent); // '5'
`, { lang: 'ts' })}

<h2>Типовые ловушки</h2>
${V.table(['Ловушка', 'Почему', 'Как правильно'], [
  ['<code>const { a } = reactive(obj)</code>', 'достали значение, связь с Proxy потеряна', '<code>toRefs(state)</code> / ref'],
  ['<code>state = reactive({...})</code> заново', 'шаблон держит старый Proxy', 'ref + <code>.value = </code> или Object.assign'],
  ['<code>watch(state.count, …)</code>', 'передано число, а не источник', '<code>watch(() => state.count, …)</code>'],
  ['<code>useX(props.id)</code>', 'передали примитив, реактивности нет', '<code>useX(() => props.id)</code> / toRef + toValue'],
  ['deep watch огромного объекта', 'обходит всё дерево при каждом изменении', 'watch точечного getter'],
  ['класс сторонней библиотеки в ref', 'Vue оборачивает его в глубокий Proxy', '<code>markRaw</code> / <code>shallowRef</code>'],
])}

<h2>shallowRef, markRaw, toRaw</h2>
${V.code(`
const rows = shallowRef<Row[]>([]);   // реактивна только замена .value, не вложенные поля
rows.value = await api.list();         // ✓ триггер
rows.value[0].name = 'x';              // ✗ не триггерит: используем иммутабельные обновления

const map = markRaw(new mapboxgl.Map(opts)); // никогда не делать реактивным
const plain = toRaw(state);                  // исходный объект без Proxy (для сравнения, передачи наружу)
`, { lang: 'ts' })}

<h2>Как найти лишние обновления</h2>
<ul>
<li><b>Vue DevTools → Performance / Timeline</b>: какие компоненты рендерятся и как часто.</li>
<li><code>onRenderTracked</code> / <code>onRenderTriggered</code> (dev): какое свойство вызвало перерендер.</li>
<li>Типичные причины: новый объект или массив в props на каждом рендере, инлайн-функции, глобальный стор с широкой подпиской, deep watch.</li>
</ul>
`,
    say: `<p>«Vue 3 оборачивает объекты в Proxy. Во время выполнения эффекта (render, computed, watch) get-ловушка регистрирует зависимость, set-ловушка запускает подписчиков. Обновления компонентов ставятся в очередь и выполняются батчем в микрозадаче, поэтому после изменения нужен nextTick, чтобы увидеть DOM. computed для производных значений, watch для эффектов с явным источником и старым значением, watchEffect для автотрекинга. flush 'post' нужен, чтобы читать обновлённый DOM. Для больших данных и сторонних объектов использую shallowRef и markRaw. Лишние рендеры ищу через DevTools и onRenderTriggered.»</p>`,
  }, [
    { type: 'output', q: 'Сколько раз и что выведет watch?', code: `
const n = ref(0);
watch(n, (v) => console.log('watch', v));
n.value++;
n.value++;
n.value++;`, lang: 'ts', opts: ['watch 1, watch 2, watch 3', 'один раз: watch 3', 'ни разу', 'один раз: watch 1'], a: 1, ex: 'С flush по умолчанию колбэки батчатся: watch вызовется один раз в следующем тике с итоговым значением.' },
    { type: 'output', q: 'Что выведет console.log?', code: `
// в шаблоне: <p ref="el">{{ count }}</p>, count = 0
count.value = 5;
console.log(el.value.textContent);`, lang: 'ts', opts: ["'5'", "'0'", 'undefined', 'ошибка'], a: 1, ex: 'DOM обновляется асинхронно. Нужно await nextTick().' },
    { type: 'mcq', q: 'Почему <code>watch(state.count, cb)</code> не работает (state = reactive)?', opts: ['watch не поддерживает reactive', 'Передаётся число, а не реактивный источник. Нужен getter () => state.count', 'Нужно deep: true', 'Работает, это корректно'], a: 1 },
    { type: 'mcq', q: 'Когда уместен <code>shallowRef</code>?', opts: ['Для любой формы', 'Для большого массива из API, который заменяется целиком', 'Для примитивов', 'Для computed'], a: 1 },
    { type: 'mcq', q: "Зачем <code>flush: 'post'</code> в watch?", opts: ['Чтобы колбэк вызвался до рендера', 'Чтобы читать уже обновлённый DOM', 'Чтобы отключить батчинг', 'Для SSR'], a: 1 },
    { type: 'mcq', q: 'Главное отличие watchEffect от watch?', opts: ['watchEffect не поддерживает async', 'watchEffect сам отслеживает зависимости и запускается сразу', 'watch не умеет cleanup', 'watchEffect работает только с reactive'], a: 1 },
    { type: 'oral', q: 'Как работает реактивность во Vue 3? Почему после изменения ref DOM обновляется не сразу?', answer: '<p>reactive/ref создают Proxy (у ref геттер/сеттер value). Активный эффект при чтении регистрируется в карте зависимостей target → key → effects (track). При записи trigger находит эффекты и отдаёт их планировщику. Планировщик кладёт задачи в очередь, убирает дубли и выполняет в микрозадаче. Поэтому несколько изменений дают один рендер, а для чтения DOM нужен nextTick. computed это ленивый эффект с флагом dirty.</p>', points: ['Proxy и get/set ловушки', 'track: эффект ↔ зависимость', 'trigger запускает подписчиков', 'Батчинг в очереди и nextTick', 'computed как ленивый кэшируемый эффект'] },
  ]);

  // ============ Composition API ============
  FED.add({
    id: 'vue-composition', block: 'vue', grades: ['J', 'M', 'S'], title: 'Composition API, composables, provide/inject', sub: 'переиспользование логики и связь компонентов',
    tags: 'composable composition api provide inject slots expose mixin separation business logic',
    matrix: ['J: вынести логику в composable', 'M: проектирует composables, component communication, provide/inject, разделение UI/business logic', 'S: разделяет UI/business/data-access, контролирует side effects и lifecycle'],
    body: `
<p class="lead"><b>Composable</b> это функция <code>useXxx()</code>, которая использует Composition API (ref, computed, watch, lifecycle) и возвращает реактивное состояние и методы. Замена mixins без их проблем.</p>
${V.code(`
// useFetch.ts: логика загрузки отдельно от UI
export function useFetch<T>(url: MaybeRefOrGetter<string>) {
  const data = ref<T | null>(null);
  const error = ref<unknown>(null);
  const loading = ref(false);

  watchEffect(async (onCleanup) => {
    const ctrl = new AbortController();
    onCleanup(() => ctrl.abort());           // смена url или размонтирование → отмена
    loading.value = true; error.value = null;
    try {
      const r = await fetch(toValue(url), { signal: ctrl.signal });
      if (!r.ok) throw new Error(String(r.status));
      data.value = await r.json();
    } catch (e) {
      if ((e as Error).name !== 'AbortError') error.value = e;
    } finally {
      loading.value = false;
    }
  });

  return { data, error, loading };            // возвращаем refs: деструктуризация безопасна
}

// в компоненте
const { data: user, loading } = useFetch<User>(() => '/api/users/' + props.id);
`, { lang: 'ts' })}
${V.versus(`
// mixin
export default {
  mixins: [fetchMixin, formMixin],
  // откуда взялось this.loading?
  // конфликт имён между миксинами?
}`, `
const { loading: userLoading } = useFetch(url);
const { loading: saveLoading, save } = useSave();
// источник явный, имена переименовываются,
// всё типизируется`, { bad: 'Mixins (Vue 2)', good: 'Composables', lang: 'ts' })}

<h2>Способы связи компонентов</h2>
${V.tiles([
  { big: 'props / emit', sm: 'родитель ↔ ребёнок, основной способ', c: 1 },
  { big: 'v-model', sm: 'двусторонняя привязка значения', c: 1 },
  { big: 'slots', sm: 'родитель передаёт разметку; scoped slots передают данные обратно', c: 2 },
  { big: 'provide / inject', sm: 'глубокое дерево без prop drilling (тема, форма, таблица)', c: 4 },
  { big: 'store (Pinia)', sm: 'разделяемое состояние разных веток', c: 3 },
  { big: 'defineExpose + ref', sm: 'императивный вызов метода ребёнка (focus, open)', c: 0 },
])}

<h2>provide / inject</h2>
${V.nest({ label: '<Form> provide(FormKey, { values, errors, register })', c: 4, vars: [], children: [
  { label: '<Fieldset>', c: 0, vars: [], children: [
    { label: '<FormField> inject(FormKey)', c: 2, vars: ['регистрирует себя', 'читает errors'], children: [] },
  ] },
] }, { cap: 'Промежуточным компонентам не нужно знать о контексте формы' })}
${V.code(`
// типобезопасный ключ
export const FormKey: InjectionKey<FormContext> = Symbol('form');

provide(FormKey, { values: readonly(values), setValue });  // readonly: менять только через метод
const form = inject(FormKey);                               // FormContext | undefined
if (!form) throw new Error('FormField должен быть внутри Form');
`, { lang: 'ts' })}

<h2>Слои ответственности</h2>
${V.layers([
  { t: 'Компонент (UI)', d: 'разметка, обработка событий, отображение состояний', c: 2 },
  { t: 'Composable / store', d: 'бизнес-логика: правила, состояние, оркестрация', c: 1 },
  { t: 'API-сервис', d: 'transport: HTTP, маппинг DTO → модель, ошибки', c: 4 },
], { cap: 'Компонент не знает про fetch и URL. API-сервис не знает про Vue. Так каждый слой тестируется отдельно' })}
${V.callout('tip', 'Правила хорошего composable', '<ul><li>Вызывать синхронно в setup (иначе lifecycle-хуки не привяжутся к компоненту)</li><li>Принимать <code>MaybeRefOrGetter</code> и читать через <code>toValue</code></li><li>Возвращать объект из refs, а не reactive</li><li>Очищать всё, что создал (onScopeDispose / onCleanup)</li><li>Одна ответственность: <code>useDebouncedSearch</code>, а не <code>usePage</code></li></ul>')}
`,
    say: `<p>«Composable это функция useX, которая инкапсулирует реактивное состояние и логику: загрузку, пагинацию, работу с формой. В отличие от mixins источник явный, нет конфликтов имён, всё типизируется. Вызываю composable синхронно в setup, принимаю ref или getter, возвращаю refs, за собой убираю. Для связи компонентов: props/emit для родителя и ребёнка, slots для разметки, provide/inject для глубоких деревьев вроде формы, Pinia для общего состояния. Разделяю UI, бизнес-логику в composable или store и transport в API-слое.»</p>`,
  }, [
    { type: 'mcq', q: 'Почему composable с onMounted нельзя вызывать после await в setup?', opts: ['await запрещён в setup', 'После await теряется текущий экземпляр компонента, и хуки не привяжутся', 'onMounted нельзя использовать в composable', 'Можно, ограничений нет'], a: 1 },
    { type: 'mcq', q: 'Когда уместен provide/inject?', opts: ['Для любой передачи данных', 'Чтобы передать контекст глубоко по дереву без prop drilling (форма, тема)', 'Вместо emit', 'Для глобального стора всего приложения'], a: 1 },
    { type: 'mcq', q: 'Как сохранить реактивность при provide?', opts: ['provide(key, count.value)', 'provide(key, count), где count это ref (желательно readonly + метод изменения)', 'Это невозможно', 'Только через Pinia'], a: 1 },
    { type: 'mcq', q: 'Почему composable лучше возвращать как объект из refs, а не reactive()?', opts: ['reactive медленнее', 'Чтобы потребитель мог деструктурировать без потери реактивности', 'refs нельзя использовать в шаблоне', 'Это требование TypeScript'], a: 1 },
    { type: 'mcq', q: 'Зачем composable принимать <code>MaybeRefOrGetter&lt;T&gt;</code>?', opts: ['Для SSR', 'Чтобы реагировать на изменения аргумента (например, props.id), а не на снимок значения', 'Для производительности', 'Чтобы принимать только константы'], a: 1 },
    { type: 'oral', q: 'Что такое composable и чем он лучше mixins? Как ты разделяешь UI и бизнес-логику?', answer: '<p>Composable: функция с Composition API, возвращающая реактивное состояние и методы. В отличие от mixins: явный источник, нет конфликтов имён, есть параметры и типизация, можно комбинировать. Слои: компонент отвечает за отображение и события, composable или store за правила и состояние, API-сервис за HTTP и маппинг DTO. Side effects очищаю через onCleanup/onScopeDispose.</p>', points: ['Определение и пример useX', 'Проблемы mixins: неявность, конфликты', 'Вызов в setup, cleanup', 'Аргументы ref/getter и возврат refs', 'Слои UI / logic / transport'] },
  ]);

  // ============ Pinia и состояние ============
  FED.add({
    id: 'vue-state', block: 'vue', grades: ['M', 'S'], title: 'Состояние и Pinia', sub: 'local / composable / store, source of truth',
    tags: 'pinia store state management source of truth storeToRefs server state cache',
    matrix: ['M: выбирает local/composable/store state, понимает source of truth и async state', 'S: границы local/composable/Pinia state, async state, caching; избегает глобального store без необходимости'],
    body: `
<h2>Где должно жить состояние?</h2>
${V.flow([
  { t: 'Нужно только одному компоненту?', d: '→ local ref (открыт ли dropdown, текст в инпуте)', c: 2 },
  { t: 'Логика повторяется, состояние у каждого своё?', d: '→ composable (useDebouncedSearch)', c: 1 },
  { t: 'Данные нужны разным веткам дерева?', d: '→ Pinia store (пользователь, корзина)', c: 4 },
  { t: 'Это данные с сервера?', d: '→ server-state кэш (useAsyncData / TanStack Query) или store с явной инвалидацией', c: 5 },
  { t: 'Должно переживать перезагрузку / делиться ссылкой?', d: '→ URL query или storage', c: 6 },
], { v: true, cap: 'Начинай с самого локального варианта и поднимай состояние только при необходимости' })}

<h2>Pinia: setup-store</h2>
${V.code(`
export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([]);                         // state
  const total = computed(() =>                               // getter
    items.value.reduce((s, i) => s + i.price * i.qty, 0));

  async function add(productId: number) {                    // action
    const item = await cartApi.add(productId);               // сервер = источник правды
    items.value.push(item);
  }
  return { items, total, add };
});

// в компоненте
const cart = useCartStore();
const { items, total } = storeToRefs(cart);  // state/getters: через storeToRefs
const { add } = cart;                        // actions: можно напрямую
`, { lang: 'ts' })}

<h2>Source of truth</h2>
${V.versus(`
// товар скопирован в 3 места
const product = ref(store.product);   // копия
form.price = product.value.price;     // копия копии
// изменили в одном → в других старое`, `
// одно место хранения, остальное вычисляется
const product = computed(() =>
  store.byId(props.id));
const priceLabel = computed(() =>
  formatPrice(product.value.price));`, { bad: 'Дублирование', good: 'Один источник правды', lang: 'ts' })}

<h2>Async state и кэш</h2>
${V.table(['Вопрос', 'Решение'], [
  ['Состояния загрузки', 'idle / loading / success / error (discriminated union)'],
  ['Гонки запросов', 'отмена предыдущего (AbortController) или проверка «актуальный ли ответ»'],
  ['Повторные запросы одного и того же', 'дедупликация и кэш с ключом'],
  ['Устаревание', 'TTL / инвалидация после мутации / refetch on focus'],
  ['Оптимистичные обновления', 'обновить UI сразу, откатить при ошибке'],
])}
${V.callout('warn', 'Pinia и SSR', 'В SSR одно приложение на сервере обслуживает многих пользователей. Состояние в переменной на уровне модуля (вне store) утечёт между запросами (cross-request state pollution). Pinia создаёт отдельный экземпляр стора на каждый запрос.')}
`,
    say: `<p>«Начинаю с локального состояния и поднимаю его только при необходимости. Логику без общего состояния выношу в composable. Общие для разных веток данные, например пользователь или корзина, кладу в Pinia. Серверные данные считаю кэшем: нужны статусы загрузки, дедупликация, инвалидация и отмена гонок. Слежу за единым источником правды: не копирую данные в несколько мест, а вычисляю производные через computed. Из стора деструктурирую через storeToRefs. В SSR избегаю модульного состояния.»</p>`,
  }, [
    { type: 'mcq', q: 'Что будет при <code>const { total } = useCartStore()</code>?', opts: ['total реактивный', 'total это снимок значения, реактивность потеряна; нужен storeToRefs', 'Ошибка', 'total станет action'], a: 1 },
    { type: 'mcq', q: 'Где хранить «открыт ли выпадающий список» в одном компоненте?', opts: ['Pinia', 'localStorage', 'Локальный ref в компоненте', 'URL query'], a: 2 },
    { type: 'mcq', q: 'Фильтры каталога должны сохраняться при перезагрузке и копировании ссылки. Где их хранить?', opts: ['Pinia', 'URL query (route-driven state)', 'Локальный ref', 'sessionStorage'], a: 1 },
    { type: 'mcq', q: 'Что такое cross-request state pollution в SSR?', opts: ['Утечка CSS между страницами', 'Состояние одного пользователя видно другому из-за общей модульной переменной на сервере', 'Повторный запрос на клиенте', 'Ошибка гидрации'], a: 1 },
    { type: 'oral', q: 'Как ты решаешь, где хранить состояние: в компоненте, composable или Pinia?', answer: '<p>Правило минимальной области: локальное UI-состояние держу в компоненте, переиспользуемую логику с независимым состоянием в composable, данные, нужные разным частям приложения, в store. Серверные данные считаю кэшем с инвалидацией. Шаринг через URL делаю через query. Глобальный store без нужды усложняет связи и тесты. Один источник правды, производные через computed.</p>', points: ['Принцип минимальной области', 'Критерии для store', 'Server state как кэш', 'URL как состояние', 'Единый источник правды, нет дублирования'] },
  ]);

  // ============ Vue Router ============
  FED.add({
    id: 'vue-router', block: 'vue', grades: ['J', 'M', 'S'], title: 'Vue Router', sub: 'params/query, guards, nested, lazy',
    tags: 'vue router params query guards beforeEach nested routes lazy loading code splitting',
    matrix: ['J: routes, params/query, navigation, базовые guards', 'M: nested routes, guards, lazy loading, route-driven state', 'S: влияние code splitting и navigation flow на UX'],
    body: `
<h2>params vs query</h2>
${V.flow([
  { t: '/users/42', d: 'route.params.id = "42"', c: 1 },
  { t: '?tab=orders&page=2', d: 'route.query.tab = "orders"', c: 2 },
], { cap: 'params это часть пути (обязательная сущность), query это необязательные параметры: фильтры, вкладки, страницы' })}
${V.code(`
const routes = [
  { path: '/', component: Home },
  { path: '/users/:id', name: 'user', component: () => import('./UserPage.vue'), props: true },
  { path: '/:pathMatch(.*)*', component: NotFound },             // 404
];

router.push({ name: 'user', params: { id: 42 }, query: { tab: 'orders' } });
`, { lang: 'ts' })}

<h2>Nested routes: вложенные layouts</h2>
${V.nest({ label: 'App: <RouterView>', c: 0, vars: [], children: [
  { label: '/settings → SettingsLayout: меню + <RouterView>', c: 1, vars: [], children: [
    { label: '/settings/profile → Profile', c: 2, vars: [], children: [] },
    { label: '/settings/security → Security', c: 6, vars: [], children: [] },
  ] },
] })}
${V.code(`
{ path: '/settings', component: SettingsLayout, children: [
  { path: 'profile', component: Profile },
  { path: 'security', component: Security },
] }
`, { lang: 'ts' })}

<h2>Порядок навигации и guards</h2>
${V.flow([
  { t: 'router.push()', c: 0 },
  { t: 'beforeRouteLeave', d: 'в уходящем компоненте (несохранённая форма?)', c: 3 },
  { t: 'beforeEach', d: 'глобально: авторизация', c: 1 },
  { t: 'beforeEnter', d: 'в конфиге маршрута', c: 1 },
  { t: 'загрузка lazy-компонента', d: 'chunk', c: 5 },
  { t: 'beforeRouteEnter / Update', d: 'в компоненте', c: 2 },
  { t: 'beforeResolve', d: 'всё готово', c: 1 },
  { t: 'afterEach', d: 'аналитика, title', c: 6 },
], { v: true })}
${V.code(`
router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }; // редирект
  }
  // return false → отменить навигацию; ничего/true → продолжить
});
`, { lang: 'ts' })}
${V.callout('warn', 'Компонент переиспользуется', 'При переходе <code>/users/1 → /users/2</code> компонент тот же, <code>onMounted</code> второй раз не вызовется. Реагируй на <code>watch(() => route.params.id)</code> или <code>onBeforeRouteUpdate</code>.')}

<h2>Lazy loading и UX</h2>
${V.timeline({ max: 600, step: 100, unit: 'мс', labelW: 120, lanes: [
  { t: 'Клик по ссылке', bars: [{ s: 0, e: 20, t: '', c: 0 }] },
  { t: 'Загрузка chunk', bars: [{ s: 20, e: 320, t: 'UserPage.js 300 мс', c: 5 }] },
  { t: 'Данные', bars: [{ s: 320, e: 560, t: 'GET /users/42', c: 1 }] },
  { t: 'Prefetch + параллель', bars: [{ s: 0, e: 250, t: 'данные ‖ chunk из кэша', c: 2 }] },
], marks: [{ x: 560, t: 'без оптимизации', c: 3 }, { x: 250, t: 'с prefetch', c: 2 }] })}
<ul>
<li><code>() => import()</code> выносит страницу в отдельный chunk: меньше initial bundle.</li>
<li>Цена: задержка при первом переходе. Нужны индикатор прогресса, prefetch на hover или в idle, параллельная загрузка данных.</li>
<li>Состояние фильтров и вкладок в <b>query</b>: работают «назад», обновление страницы и шаринг ссылки.</li>
</ul>
`,
    say: `<p>«params это часть пути, query это необязательные параметры, удобные для фильтров и пагинации, потому что состояние переживает перезагрузку и шарится ссылкой. Вложенные маршруты дают layout с вложенным RouterView. Guards: глобальный beforeEach для авторизации, beforeEnter на маршруте, beforeRouteLeave для несохранённых форм. Guard возвращает false, чтобы отменить, или маршрут для редиректа. Страницы грузятся лениво через import, и чтобы не было пауз при переходах, добавляю индикатор и prefetch. При смене params компонент переиспользуется, поэтому слежу за route.params.»</p>`,
  }, [
    { type: 'mcq', q: 'URL <code>/users/7?tab=orders</code>, маршрут <code>/users/:id</code>. Где tab?', opts: ['route.params.tab', 'route.query.tab', 'route.hash', 'route.meta.tab'], a: 1 },
    { type: 'mcq', q: "Что делает <code>return { name: 'login' }</code> в beforeEach?", opts: ['Отменяет навигацию', 'Перенаправляет на login', 'Ошибка: нужно вызывать next()', 'Открывает login в новой вкладке'], a: 1 },
    { type: 'mcq', q: 'Переход <code>/users/1 → /users/2</code>. Вызовется ли onMounted UserPage снова?', opts: ['Да, всегда', 'Нет, компонент переиспользуется; нужно следить за route.params', 'Только с key на RouterView', 'Только в history mode'], a: 1, ex: 'Принудительно пересоздать компонент можно через :key="route.fullPath" на RouterView, но это дороже.' },
    { type: 'mcq', q: "Что даёт <code>component: () => import('./Page.vue')</code>?", opts: ['SSR-рендеринг', 'Отдельный chunk, загружаемый при первом переходе', 'Кэширование компонента', 'Предзагрузку всех страниц'], a: 1 },
    { type: 'mcq', q: 'Зачем хранить фильтры списка в query, а не в ref?', opts: ['Быстрее', 'Работают «назад», перезагрузка и шаринг ссылки', 'Так требует Pinia', 'Для SEO обязательно'], a: 1 },
    { type: 'oral', q: 'Как реализовать защиту страниц, доступных только авторизованным пользователям?', answer: '<p>meta.requiresAuth у маршрутов (наследуется через matched). Глобальный beforeEach проверяет auth store. Если пользователь не авторизован, редирект на login с query.redirect = to.fullPath. После логина возврат на redirect. Если сессию нужно проверить на сервере, дожидаюсь её загрузки в guard. Обязательно: проверки на фронте это UX, реальная защита на бэкенде (401/403).</p>', points: ['meta-поля маршрута', 'Глобальный beforeEach', 'Редирект с сохранением исходного пути', 'Ожидание загрузки сессии', 'Фронт-гард не заменяет серверную авторизацию'] },
  ]);

  // ============ Nuxt ============
  FED.add({
    id: 'nuxt', block: 'vue', grades: ['J', 'M', 'S'], title: 'Nuxt: SSR, гидрация, загрузка данных', sub: 'useFetch, runtimeConfig, server routes',
    tags: 'nuxt ssr csr ssg hydration mismatch usefetch useasyncdata runtimeconfig server routes middleware',
    matrix: ['J: назначение Nuxt, pages/layouts, разница SPA и SSR', 'M: SSR/CSR/hydration, useFetch/useAsyncData, runtimeConfig, базовые server routes', 'S: middleware, server routes, причины hydration mismatch'],
    body: `
<p class="lead"><b>Nuxt</b> это фреймворк поверх Vue: файловый роутинг (<code>pages/</code>), layouts, SSR/SSG из коробки, серверная часть (<code>server/</code>), автоимпорты, конфиг.</p>

<h2>SPA vs SSR: что видит пользователь</h2>
${V.timeline({ max: 2000, step: 500, unit: '', labelW: 60, lanes: [
  { t: 'SPA', bars: [{ s: 0, e: 200, t: 'HTML', c: 0 }, { s: 200, e: 1000, t: 'JS bundle (белый экран)', c: 3 }, { s: 1000, e: 1500, t: 'fetch API', c: 5 }, { s: 1500, e: 1700, t: 'render', c: 2 }] },
  { t: 'SSR', bars: [{ s: 0, e: 450, t: 'сервер рендерит', c: 1 }, { s: 450, e: 1200, t: 'контент виден, JS грузится', c: 2 }, { s: 1200, e: 1450, t: 'hydration', c: 4 }] },
], marks: [{ x: 450, t: 'SSR: FCP', c: 2 }, { x: 1700, t: 'SPA: FCP', c: 3 }] }, { cap: 'SSR быстрее показывает контент и даёт HTML поисковикам. Интерактивность появляется после гидрации' })}
${V.table(['Режим', 'Плюсы', 'Минусы', 'Когда'], [
  ['SPA (CSR)', 'простой хостинг, дешево', 'медленный первый экран, SEO хуже', 'админки, кабинеты за логином'],
  ['SSR', 'быстрый FCP, SEO, актуальные данные', 'нужен Node-сервер, сложнее код', 'каталоги, медиа, публичные страницы'],
  ['SSG', 'максимально быстро, CDN', 'данные на момент сборки', 'лендинги, документация, блог'],
  ['Hybrid (routeRules)', 'режим на каждый маршрут', 'надо продумать кэш', 'большие сайты'],
])}

<h2>Гидрация</h2>
${V.flow([
  { t: 'Сервер', d: 'выполняет setup, рендерит HTML + payload с данными', c: 1 },
  { t: 'Браузер', d: 'показывает HTML (ещё не интерактивен)', c: 0 },
  { t: 'JS загружен', d: 'Vue заново строит VDOM в памяти', c: 5 },
  { t: 'Hydration', d: 'сверяет VDOM с DOM и навешивает обработчики', c: 4 },
  { t: 'Интерактивно', c: 2 },
])}
${V.callout('warn', 'Hydration mismatch', 'Если HTML с сервера не совпал с тем, что отрендерил клиент, Vue выдаёт предупреждение, и возможны мигание или неверный DOM. Частые причины:<ul><li><code>Date.now()</code>, <code>Math.random()</code>, таймзона и locale в шаблоне</li><li>проверки <code>window</code>/<code>localStorage</code> в рендере</li><li>невалидная вложенность HTML (<code>&lt;div&gt;</code> внутри <code>&lt;p&gt;</code>)</li><li>разные данные на сервере и клиенте</li></ul>Решения: <code>&lt;ClientOnly&gt;</code>, перенос в <code>onMounted</code>, общее состояние через <code>useState</code>, фиксированная таймзона.')}

<h2>useFetch / useAsyncData</h2>
${V.seq([{ t: 'Браузер', c: 0 }, { t: 'Nuxt server', c: 1 }, { t: 'API', c: 4 }], [
  { f: 0, to: 1, t: 'GET /products' },
  { f: 1, to: 2, t: "useFetch('/api/products')" },
  { f: 2, to: 1, t: 'JSON', dash: true },
  { f: 1, to: 0, t: 'HTML + payload { products }', dash: true },
  { note: 'на клиенте useFetch берёт данные из payload: повторного запроса НЕТ', at: 0, span: 1 },
], { cap: 'Если вызвать голый $fetch в setup, запрос уйдёт дважды: на сервере и при гидрации на клиенте' })}
${V.code(`
// pages/products/[id].vue
const route = useRoute();
const { data: product, status, error, refresh } = await useFetch(
  () => '/api/products/' + route.params.id,   // реактивный URL → перезапрос при смене
  { key: 'product', pick: ['id', 'title', 'price'] }, // pick уменьшает payload
);

// В обработчиках событий (клик, submit) используй $fetch: SSR и payload там не нужны
async function buy() { await $fetch('/api/cart', { method: 'POST', body: { id: product.value?.id } }); }
`, { lang: 'ts' })}

<h2>runtimeConfig и server routes</h2>
${V.code(`
// nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    apiSecret: '',                 // ТОЛЬКО сервер (NUXT_API_SECRET)
    public: { apiBase: '/api' },   // попадёт в браузер (NUXT_PUBLIC_API_BASE)
  },
});

// server/api/products/[id].get.ts: свой BFF-эндпоинт
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  const { apiSecret } = useRuntimeConfig(event);
  return $fetch('https://erp.internal/products/' + id, { headers: { Authorization: 'Bearer ' + apiSecret } });
});
`, { lang: 'ts' })}
${V.table(['Middleware', 'Где выполняется', 'Пример'], [
  ['Route middleware (<code>middleware/auth.ts</code>)', 'перед навигацией: сервер при первом заходе и клиент', 'редирект неавторизованных'],
  ['Server middleware (<code>server/middleware/</code>)', 'на каждый запрос к серверу Nitro', 'логирование, заголовки, проверка токена API'],
])}
`,
    say: `<p>«SPA рендерит всё в браузере: долгий первый экран, хуже SEO. SSR отдаёт готовый HTML, затем клиент гидрирует его: строит VDOM, сверяет с DOM и навешивает обработчики. Mismatch возникает, если сервер и клиент отрендерили разное: даты, random, window, невалидный HTML. Лечится ClientOnly, onMounted или общим состоянием. useFetch и useAsyncData выполняются на сервере и передают результат в payload, чтобы клиент не делал повторный запрос. В обработчиках использую $fetch. runtimeConfig разделяет приватные серверные значения и public. server/api позволяет сделать BFF и прятать секреты.»</p>`,
  }, [
    { type: 'mcq', q: 'Почему в setup Nuxt-страницы используют useFetch, а не голый $fetch?', opts: ['$fetch не работает на сервере', 'useFetch передаёт данные с сервера в payload, и клиент не повторяет запрос', 'useFetch быстрее парсит JSON', 'Только useFetch умеет POST'], a: 1 },
    { type: 'mcq', q: 'Что вызовет hydration mismatch?', opts: ['computed в шаблоне', '{{ new Date().toLocaleTimeString() }} в шаблоне', 'v-if по props', 'Использование Pinia'], a: 1 },
    { type: 'mcq', q: 'Где хранить секретный ключ стороннего API в Nuxt?', opts: ['runtimeConfig.public', 'runtimeConfig (приватная часть) и использовать в server/api', 'В .vue файле как константу', 'В localStorage'], a: 1 },
    { type: 'mcq', q: 'Главный выигрыш SSR перед SPA?', opts: ['Меньше нагрузка на сервер', 'Быстрее первый показ контента и HTML для поисковиков', 'Не нужен JavaScript', 'Проще деплой'], a: 1 },
    { type: 'mcq', q: 'Что такое гидрация?', opts: ['Повторный рендер на сервере', 'Клиентский Vue «оживляет» серверный HTML: сверяет VDOM и навешивает обработчики', 'Загрузка CSS', 'Кэширование страницы в CDN'], a: 1 },
    { type: 'oral', q: 'Объясни, как работает SSR и гидрация в Nuxt. Какие причины hydration mismatch ты знаешь и как их исправить?', answer: '<p>На сервере выполняется setup и рендер в HTML, данные из useFetch/useAsyncData кладутся в payload. Браузер сразу показывает HTML, затем загружает JS, Vue создаёт VDOM, сверяет с DOM и навешивает обработчики. Mismatch: недетерминированный рендер (даты, random), доступ к window, разные данные, невалидная вложенность HTML, расширения браузера. Исправления: ClientOnly, onMounted, useState и useId для согласованных значений, валидная разметка.</p>', points: ['Рендер на сервере + payload', 'Шаги гидрации', 'Недетерминированные значения', 'window/localStorage только на клиенте', 'ClientOnly / onMounted / useState'] },
  ]);

  // ============ Производительность Vue ============
  FED.add({
    id: 'vue-perf', block: 'vue', grades: ['S'], title: 'Производительность Vue/Nuxt', sub: 'профилирование, списки, bundle, hydration',
    tags: 'performance virtual scroll v-memo v-once keepalive async component lazy hydration bundle profiling',
    matrix: ['S: профилирует rendering, оптимизирует большие списки/компоненты, hydration и bundle; решения на основе измерений'],
    body: `
${V.flow([
  { t: '1. Измерить', d: 'Performance, Vue DevTools, Web Vitals, bundle analyzer', c: 1 },
  { t: '2. Гипотеза', d: 'что именно медленно: JS, рендер, сеть, layout?', c: 5 },
  { t: '3. Одно изменение', d: '', c: 4 },
  { t: '4. Измерить снова', d: 'сравнить с базой', c: 2 },
], { cap: 'Оптимизация без измерений это угадывание' })}

<h2>Большие списки: виртуализация</h2>
<figure class="viz"><div class="scroll-x"><svg class="diagram" viewBox="0 0 360 226" style="min-width:300px;max-width:560px">
  <text x="88" y="16" text-anchor="middle" font-size="12" font-weight="700">v-for: 10 000 узлов</text>
  ${Array.from({ length: 9 }, (_, i) => `<rect x="4" y="${26 + i * 20}" width="168" height="16" rx="4" style="fill:var(--c3s);stroke:var(--c3)"/>`).join('')}
  <text x="88" y="220" text-anchor="middle" font-size="11" class="muted-t">…и ещё 9 991</text>
  <text x="272" y="16" text-anchor="middle" font-size="12" font-weight="700">Виртуальный: ~20 узлов</text>
  <rect x="188" y="26" width="168" height="176" rx="6" style="fill:none;stroke:var(--border)" stroke-dasharray="4 3"/>
  <rect x="194" y="70" width="156" height="88" rx="6" style="fill:var(--c2s);stroke:var(--c2);stroke-width:2"/>
  <text x="272" y="112" text-anchor="middle" font-size="11.5">видимое окно</text><text x="272" y="127" text-anchor="middle" font-size="11.5">(viewport)</text>
  <text x="272" y="50" text-anchor="middle" font-size="10.5" class="muted-t">отступ сверху</text>
  <text x="272" y="185" text-anchor="middle" font-size="10.5" class="muted-t">отступ снизу</text>
</svg></div><figcaption class="viz-cap">Рендерим только видимые строки + небольшой буфер, при скролле подставляем новые данные</figcaption></figure>

<h2>Инструменты оптимизации</h2>
${V.table(['Приём', 'Что решает'], [
  ['Виртуальный скролл (vue-virtual-scroller, TanStack Virtual)', 'тысячи строк в DOM'],
  ['<code>v-memo="[item.id, item.selected]"</code>', 'пропуск перерендера строки, если ключевые значения не изменились'],
  ['<code>v-once</code>', 'статичный контент рендерится один раз'],
  ['<code>shallowRef</code> / <code>markRaw</code>', 'большие данные без глубокого Proxy'],
  ['Дробление компонентов', 'изменение локализуется в маленьком компоненте, а не в огромной странице'],
  ['Стабильные props (не создавать объект/функцию в шаблоне)', 'лишние перерендеры детей'],
  ['<code>defineAsyncComponent</code> / lazy-компоненты Nuxt', 'тяжёлый редко используемый код (графики, редакторы)'],
  ['<code>&lt;KeepAlive&gt;</code>', 'дорогое пересоздание вкладок'],
  ['Lazy hydration (Nuxt: <code>hydrate-on-visible</code>)', 'долгая гидрация ниже первого экрана'],
  ['computed вместо методов в шаблоне', 'повторные вычисления на каждом рендере'],
])}
${V.code(`
<!-- строка таблицы перерисуется только если поменялся selected этой строки -->
<Row v-for="item in rows" :key="item.id" :item="item"
     v-memo="[item.id === selectedId]" />

<!-- Nuxt: тяжёлый блок гидрируется, только когда виден -->
<LazyReviewsBlock hydrate-on-visible />
`, { lang: 'html' })}

<h2>Bundle</h2>
<ul>
<li>Анализ: <code>npx nuxi analyze</code> или <code>rollup-plugin-visualizer</code>: что занимает место.</li>
<li>Тяжёлые библиотеки (moment, lodash целиком, chart-библиотеки) заменить или грузить динамически.</li>
<li>Проверить tree shaking: именованные импорты, <code>sideEffects</code> в package.json.</li>
</ul>
`,
    say: `<p>«Сначала измеряю: Performance-профиль, Vue DevTools, Web Vitals, анализ бандла. Затем ищу узкое место. Типовые решения: виртуализация длинных списков, v-memo и дробление компонентов против лишних перерендеров, shallowRef и markRaw для больших данных, async-компоненты и lazy hydration в Nuxt для тяжёлых блоков ниже первого экрана, анализ и уменьшение бандла. После каждого изменения снова измеряю и сравниваю с базой.»</p>`,
  }, [
    { type: 'mcq', q: 'Таблица на 10 000 строк тормозит при скролле. Самое эффективное решение?', opts: ['Добавить key', 'Виртуализация списка', 'Перейти на reactive', 'Использовать v-show'], a: 1 },
    { type: 'mcq', q: 'Что делает <code>v-memo</code>?', opts: ['Кэширует запросы', 'Пропускает обновление поддерева, если значения в массиве зависимостей не изменились', 'Сохраняет компонент в KeepAlive', 'Мемоизирует computed'], a: 1 },
    { type: 'mcq', q: 'С чего начать, если «страница тормозит»?', opts: ['Переписать на React', 'С профилирования и измерений', 'Добавить v-once везде', 'Включить SSR'], a: 1 },
    { type: 'mcq', q: 'Почему <code>:options="{ a: 1 }"</code> в шаблоне может вызывать лишние перерендеры дочернего компонента?', opts: ['Объект создаётся заново на каждом рендере, и prop каждый раз «новый»', 'Объекты нельзя передавать в props', 'Vue не поддерживает литералы', 'Это не влияет'], a: 0 },
    { type: 'oral', q: 'Как ты будешь оптимизировать медленную страницу каталога на Nuxt?', answer: '<p>Замеряю Lighthouse/Web Vitals и Performance. Если долго до контента: SSR и кэш (routeRules/CDN), уменьшение payload (pick), параллельные запросы. Если медленный JS: анализ бандла, динамический импорт тяжёлых компонентов, lazy hydration ниже первого экрана. Если тормозит взаимодействие: виртуализация, v-memo, дробление компонентов, shallowRef. Изображения: размеры, lazy, современные форматы. Каждое изменение проверяю замером.</p>', points: ['Измерение до и после', 'Сеть/SSR/payload', 'Бандл и code splitting', 'Lazy hydration', 'Рендер: виртуализация, v-memo, дробление', 'Изображения и Web Vitals'] },
  ]);
})();
