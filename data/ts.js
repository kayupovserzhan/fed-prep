(function () {
  const V = FED.V;

  FED.add({
    id: 'ts-basics', block: 'ts', grades: ['J'], title: 'Основы TypeScript', sub: 'any vs unknown, interface vs type, union, narrowing',
    tags: 'typescript any unknown interface type union literal narrowing typeof',
    matrix: ['J: типизирует переменные, параметры и return; any vs unknown', 'J: interface/type, union/literal types, базовый narrowing для props, API и состояний UI'],
    body: `
<p class="lead">Тип это <b>множество значений</b>. <code>string</code> это все строки, <code>'admin'</code> множество из одной строки. Union <code>A | B</code> объединяет множества.</p>
${V.nest({ label: 'unknown: всё что угодно (безопасно)', c: 1, vars: [], children: [
  { label: 'string | number | boolean | object …', c: 2, vars: ['string', 'number', 'User'], children: [
    { label: 'литеральные типы', c: 6, vars: ["'admin'", '42', 'true'], children: [
      { label: 'never: пустое множество', c: 3, vars: [], children: [] },
    ] },
  ] },
] }, { cap: 'unknown сверху (в него можно положить всё), never снизу (значений нет). any вне иерархии: он отключает проверки' })}

<h2>any vs unknown</h2>
${V.versus(`
function parse(x: any) {
  return x.foo.bar(); // ок для TS, упадёт в рантайме
}`, `
function parse(x: unknown) {
  // x.foo; ← ошибка: сначала докажи тип
  if (typeof x === 'object' && x && 'foo' in x) {
    return x.foo;
  }
}`, { bad: 'any: проверки выключены', good: 'unknown: заставляет сузить тип', lang: 'ts' })}
${V.callout('tip', 'Правило', 'Данные извне (JSON, localStorage, catch(e)) получают тип <code>unknown</code>. Дальше их проверяешь вручную или схемой (Zod) и получаешь точный тип.')}

<h2>Базовая типизация</h2>
${V.code(`
let title: string = 'Shop';
const ids: number[] = [1, 2];
function sum(a: number, b: number): number { return a + b; }

type Status = 'idle' | 'loading' | 'success' | 'error'; // union литералов
let status: Status = 'idle';
status = 'done'; // ❌ Type '"done"' is not assignable to type 'Status'

interface User {
  id: number;
  name: string;
  email?: string;          // необязательное
  readonly createdAt: string;
}
`, { lang: 'ts' })}

<h2>interface vs type</h2>
${V.table(['', 'interface', 'type'], [
  ['Описать объект', '✓', '✓'],
  ['Union / примитивы / кортежи', '✗', '✓'],
  ['Расширение', '<code>extends</code>', '<code>&amp;</code> (intersection)'],
  ['Declaration merging (дописать позже)', '✓', '✗'],
  ['Mapped / conditional типы', '✗', '✓'],
], { cap: 'Частая договорённость: interface для объектов и публичных контрактов, type для union и вычисляемых типов' })}

<h2>Narrowing: сужение типа</h2>
${V.flow([
  { t: 'string | number | null', d: 'исходный тип', c: 0 },
  { t: 'if (x === null) return', d: 'остаётся string | number', c: 6 },
  { t: "typeof x === 'string'", d: 'внутри if: string', c: 2 },
  { t: 'else', d: 'number', c: 1 },
], { cap: 'TS отслеживает проверки и сужает тип в каждой ветке' })}
${V.table(['Проверка', 'Пример'], [
  ['<code>typeof</code>', "<code>typeof x === 'string'</code>"],
  ['равенство', '<code>x === null</code>, <code>status === "error"</code>'],
  ['<code>in</code>', "<code>'email' in user</code>"],
  ['<code>instanceof</code>', '<code>e instanceof Error</code>'],
  ['<code>Array.isArray</code>', '<code>Array.isArray(x)</code>'],
])}
`,
    say: `<p>«Тип это множество допустимых значений. any отключает проверки, и его лучше избегать. unknown безопасная альтернатива: прежде чем пользоваться значением, нужно сузить тип. interface подходит для объектов, умеет extends и declaration merging. type умеет union, кортежи, mapped и conditional типы. Состояния UI описываю union литералов, тип сужаю через typeof, in, instanceof и сравнение.»</p>`,
  }, [
    { type: 'mcq', q: 'Чем <code>unknown</code> отличается от <code>any</code>?', opts: ['Ничем, это синонимы', 'С unknown нельзя ничего сделать без сужения типа', 'unknown нельзя присвоить переменной', 'unknown работает только с объектами'], a: 1 },
    { type: 'mcq', q: "Есть <code>type Status = 'idle' | 'loading'</code>. Что будет при <code>let s: Status = 'done'</code>?", opts: ['Ок, string совместим', 'Ошибка компиляции', 'Ошибка только в рантайме', 's станет never'], a: 1 },
    { type: 'mcq', q: 'Что умеет interface, но не умеет type?', opts: ['Описывать объекты', 'Declaration merging: объявить дважды и получить слияние', 'Union-типы', 'Наследование'], a: 1, ex: 'Именно так библиотеки позволяют расширять свои интерфейсы (module augmentation).' },
    { type: 'mcq', q: 'Какой тип у x внутри if?', code: `
function f(x: string | number | null) {
  if (x !== null && typeof x !== 'string') {
    x; // ?
  }
}`, lang: 'ts', opts: ['string | number', 'number', 'never', 'unknown'], a: 1 },
    { type: 'mcq', q: 'Какой тип лучше дать параметру в <code>catch (e)</code> и данным из <code>JSON.parse</code>?', opts: ['any', 'unknown', 'object', 'Error'], a: 1, ex: 'Бросить можно что угодно, не только Error. Сужай через instanceof Error.' },
    { type: 'oral', q: 'Чем any отличается от unknown? Когда использовать interface, а когда type?', answer: '<p>any выключает проверку типов, и ошибка всплывёт в рантайме. unknown можно присвоить что угодно, но использовать значение можно только после сужения. interface: объекты, extends, declaration merging. type: union, литералы, кортежи, mapped и conditional типы. В команде обычно фиксируют договорённость.</p>', points: ['any отключает проверки', 'unknown требует narrowing', 'Внешние данные как unknown', 'interface: extends и merging', 'type: union, mapped, conditional'] },
  ]);

  FED.add({
    id: 'ts-generics', block: 'ts', grades: ['M', 'S'], title: 'Generics, discriminated unions, type guards', sub: 'типизация реальных контрактов',
    tags: 'generics constraints extends discriminated union type guard never exhaustive is asserts',
    matrix: ['M: generics/constraints, discriminated unions, narrowing/type guards в реальных контрактах', 'S: discriminated unions, type guards в публичных типах'],
    body: `
<h2>Generics: тип-параметр</h2>
<p>Generic это «функция над типами»: тип подставляется при вызове, и связь между входом и выходом сохраняется.</p>
${V.versus(`
function first(arr: any[]): any {
  return arr[0];
}
const x = first([1, 2]); // any 😢`, `
function first<T>(arr: T[]): T | undefined {
  return arr[0];
}
const x = first([1, 2]); // number | undefined`, { bad: 'Без generic', good: 'С generic', lang: 'ts' })}

<h2>Ограничения (constraints)</h2>
${V.code(`
// T обязан иметь id: number
function byId<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((i) => i.id === id);
}

// K обязан быть ключом T: безопасный доступ к полю
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((i) => i[key]);
}
pluck(users, 'name');  // string[]
pluck(users, 'nme');   // ❌ ошибка: нет такого ключа

// Типизированный ответ API
async function api<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  return r.json() as Promise<T>;   // ⚠️ это обещание, а не проверка! валидируй (Zod)
}
`, { lang: 'ts' })}

<h2>Discriminated union: состояния без противоречий</h2>
<p>Общее поле-дискриминант (<code>status</code>) с литеральными значениями. В каждом варианте только свои поля, поэтому невозможные состояния не выразить.</p>
${V.flow([
  { t: "status: 'idle'", d: 'нет данных', c: 0 },
  { t: "status: 'loading'", d: '', c: 5 },
  { t: "status: 'success'", d: 'data: User[]', c: 2 },
  { t: "status: 'error'", d: 'error: string', c: 3, a: 'или' },
])}
${V.versus(`
interface State {
  loading: boolean;
  data?: User[];
  error?: string;
}
// можно loading: true + error + data 🤯`, `
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: User[] }
  | { status: 'error'; error: string };`, { bad: 'Флаги', good: 'Discriminated union', lang: 'ts' })}
${V.code(`
function render(s: State) {
  switch (s.status) {
    case 'success': return s.data.length;   // TS знает: тут есть data
    case 'error':   return s.error;
    case 'idle':
    case 'loading': return null;
    default: {
      const never: never = s;  // exhaustive check: добавят вариант → ошибка компиляции здесь
      return never;
    }
  }
}
`, { lang: 'ts' })}

<h2>Пользовательские type guards</h2>
${V.code(`
function isUser(x: unknown): x is User {          // предикат типа
  return typeof x === 'object' && x !== null && 'id' in x && 'name' in x;
}

function assertDefined<T>(v: T, msg: string): asserts v is NonNullable<T> {
  if (v == null) throw new Error(msg);            // после вызова v уже не null
}
`, { lang: 'ts' })}
${V.callout('warn', 'Guard врёт, если реализация неверна', 'TS верит предикату <code>x is User</code> на слово. Неполная проверка ведёт к неверному типу. Для данных API лучше схема (Zod: <code>UserSchema.parse(json)</code>).')}
`,
    say: `<p>«Generic сохраняет связь между типами входа и выхода. Constraint через extends ограничивает допустимые типы, а keyof даёт безопасный доступ к полям. Состояния вроде загрузки описываю discriminated union по полю status: невозможные комбинации не выразить, а в switch TS сужает тип. Exhaustive check через never ловит необработанные варианты. Для своих проверок пишу type guard с x is T или assertion function, но для внешних данных предпочитаю runtime-валидацию схемой.»</p>`,
  }, [
    { type: 'mcq', q: 'Какой тип будет у <code>x</code>?', code: `
function first<T>(arr: T[]): T | undefined { return arr[0]; }
const x = first(['a', 'b']);`, lang: 'ts', opts: ['any', 'string', 'string | undefined', 'string[]'], a: 2 },
    { type: 'mcq', q: 'Что означает <code>&lt;K extends keyof T&gt;</code>?', opts: ['K наследует класс T', 'K может быть только одним из ключей типа T', 'K это массив ключей', 'K это значение T'], a: 1 },
    { type: 'mcq', q: 'Зачем в default-ветке switch писать <code>const n: never = s</code>?', opts: ['Чтобы ускорить код', 'Чтобы TS выдал ошибку, если какой-то вариант union не обработан', 'Это обязательно в strict mode', 'Чтобы привести тип к never в рантайме'], a: 1 },
    { type: 'mcq', q: 'Что возвращает этот type guard и как TS его использует?', code: `
function isErr(x: unknown): x is Error {
  return x instanceof Error;
}`, lang: 'ts', opts: ['Возвращает Error', 'Возвращает boolean, и в ветке true TS считает x типом Error', 'Бросает исключение', 'Работает только для классов'], a: 1 },
    { type: 'mcq', q: 'Почему discriminated union лучше набора флагов loading/error/data?', opts: ['Он быстрее в рантайме', 'Невозможные комбинации состояний нельзя выразить, TS сужает поля по status', 'Флаги нельзя типизировать', 'Это требование Vue'], a: 1 },
    { type: 'oral', q: 'Как типизировать состояние загрузки данных в компоненте? Покажи discriminated union и exhaustive check.', answer: '<p>Union объектов с общим литеральным полем status: idle | loading | success (data) | error (error). В шаблоне и switch по status TS сужает тип. В default присваиваю значение переменной типа never, и новый вариант даст ошибку компиляции.</p>', points: ['Общее поле-дискриминант с литералами', 'Поля, специфичные для варианта', 'Сужение в switch/if', 'Exhaustive check через never', 'Сравнение с флагами (невозможные состояния)'] },
  ]);

  FED.add({
    id: 'ts-utility', block: 'ts', grades: ['M', 'S'], title: 'keyof, typeof, utility types, as const, satisfies', sub: 'Record vs index signature',
    tags: 'keyof typeof partial pick omit record readonly returntype as const satisfies index signature',
    matrix: ['M: keyof/typeof, utility types, as const и satisfies; влияние на inference', 'M: index signature vs Record<K, V>, риски index signature'],
    body: `
<h2>keyof и typeof (в позиции типа)</h2>
${V.code(`
const config = { api: '/api', retries: 3 };
type Config = typeof config;        // { api: string; retries: number }
type ConfigKey = keyof Config;      // 'api' | 'retries'
`, { lang: 'ts' })}

<h2>Utility types: карта</h2>
${V.table(['Тип', 'Что делает', 'Типичное применение'], [
  ['<code>Partial&lt;T&gt;</code>', 'все поля необязательны', 'PATCH-запрос, форма редактирования'],
  ['<code>Required&lt;T&gt;</code>', 'все поля обязательны', 'конфиг после применения defaults'],
  ['<code>Readonly&lt;T&gt;</code>', 'все поля readonly', 'неизменяемый state'],
  ['<code>Pick&lt;T, K&gt;</code>', 'только выбранные поля', 'карточка из большой модели'],
  ['<code>Omit&lt;T, K&gt;</code>', 'без указанных полей', 'CreateUserDto = Omit&lt;User, "id"&gt;'],
  ['<code>Record&lt;K, V&gt;</code>', 'объект с ключами K и значениями V', 'словари, маппинги статусов'],
  ['<code>ReturnType&lt;F&gt;</code>', 'тип результата функции', 'тип стора из useStore'],
  ['<code>Parameters&lt;F&gt;</code>', 'кортеж аргументов', 'обёртки над функциями'],
  ['<code>Awaited&lt;T&gt;</code>', 'разворачивает Promise', 'тип ответа async-функции'],
  ['<code>NonNullable&lt;T&gt;</code>', 'убирает null | undefined', 'после проверки'],
])}
${V.layers([
  { t: 'User', d: 'id · name · email · password · createdAt', c: 1 },
  { t: 'Pick&lt;User, "id" | "name"&gt;', d: 'id · name', c: 2 },
  { t: 'Omit&lt;User, "password"&gt;', d: 'id · name · email · createdAt', c: 6 },
  { t: 'Partial&lt;User&gt;', d: 'id? · name? · email? · password? · createdAt?', c: 5 },
], { cap: 'Одна модель → много производных типов без копипасты' })}

<h2>as const</h2>
${V.code(`
const roles = ['admin', 'user'];             // string[]
const roles2 = ['admin', 'user'] as const;   // readonly ['admin', 'user']
type Role = (typeof roles2)[number];         // 'admin' | 'user': union из массива!
`, { lang: 'ts' })}

<h2>satisfies: проверить, не расширяя тип</h2>
${V.versus(`
const colors: Record<string, string> = {
  primary: '#4f46e5',
};
colors.primray; // ок 😢 ключ любой string`, `
const colors = {
  primary: '#4f46e5',
} satisfies Record<string, string>;
colors.primray; // ❌ ошибка: такого ключа нет
// и тип значения проверен`, { bad: 'Аннотация: тип расширился', good: 'satisfies: проверка + точный тип', lang: 'ts' })}

<h2>Index signature vs Record</h2>
${V.code(`
interface Dict { [key: string]: number }   // любой string-ключ
const d: Dict = {};
const v = d.missing;     // тип number, а в рантайме undefined! ⚠️

type Lang = 'ru' | 'en';
const t: Record<Lang, string> = { ru: 'Привет', en: 'Hi' }; // оба ключа ОБЯЗАТЕЛЬНЫ
`, { lang: 'ts' })}
${V.callout('warn', 'Почему index signature опасен', 'TS считает, что любой ключ существует, и возвращает <code>number</code> вместо <code>number | undefined</code>. Опечатки не ловятся. Лечение: <code>Record</code> с union ключей, <code>Map</code> или флаг <code>noUncheckedIndexedAccess</code> в tsconfig.')}
`,
    say: `<p>«typeof в позиции типа берёт тип значения, keyof даёт union ключей. Utility types строят производные типы из одной модели: Partial для PATCH, Omit для DTO без id, Pick для превью. as const делает литералы readonly и узкими, удобно получать union из массива. satisfies проверяет значение на соответствие типу, но не расширяет выведенный тип. Index signature опасен тем, что любой ключ считается существующим. Record с union ключей строже, плюс включаю noUncheckedIndexedAccess.»</p>`,
  }, [
    { type: 'mcq', q: 'Чему равен <code>keyof { a: 1; b: 2 }</code>?', opts: ["'a' | 'b'", '1 | 2', 'string', "['a', 'b']"], a: 0 },
    { type: 'mcq', q: 'Какой тип Role?', code: `
const roles = ['admin', 'user'] as const;
type Role = (typeof roles)[number];`, lang: 'ts', opts: ['string', "'admin' | 'user'", 'readonly string[]', 'number'], a: 1 },
    { type: 'mcq', q: 'Главное отличие <code>satisfies</code> от аннотации <code>const x: T = ...</code>?', opts: ['satisfies отключает проверки', 'satisfies проверяет соответствие, но сохраняет более точный выведенный тип', 'Аннотация работает только в рантайме', 'Нет разницы'], a: 1 },
    { type: 'mcq', q: 'Какой тип подходит для DTO создания пользователя без id и createdAt?', opts: ['Partial<User>', "Pick<User, 'id'>", "Omit<User, 'id' | 'createdAt'>", 'Required<User>'], a: 2 },
    { type: 'mcq', q: 'В чём риск <code>{ [key: string]: number }</code>?', opts: ['Нельзя добавлять ключи', 'Обращение к несуществующему ключу типизируется как number, хотя вернётся undefined', 'Ключи могут быть только числами', 'Медленнее Record'], a: 1 },
    { type: 'oral', q: 'Расскажи про utility types, которые используешь чаще всего, и про satisfies.', answer: '<p>Partial/Required/Readonly меняют модификаторы. Pick/Omit выбирают поля. Record для словарей. ReturnType/Parameters/Awaited выводят типы из функций. satisfies проверяет объект на соответствие типу и оставляет узкий выведенный тип. Пример: конфиг маршрутов или цветов, где важны точные ключи.</p>', points: ['Partial / Pick / Omit с примерами', 'Record для словарей', 'ReturnType / Awaited', 'satisfies сохраняет выведенный тип', 'as const для литералов'] },
  ]);

  FED.add({
    id: 'ts-advanced', block: 'ts', grades: ['S'], title: 'Продвинутые типы и конфигурация', sub: 'conditional, mapped, infer, .d.ts, strict',
    tags: 'conditional types mapped types template literal infer distributive d.ts module augmentation tsconfig strict',
    matrix: ['S: conditional/mapped/template literal types, infer; безопасные API без избыточной сложности', 'S: проектирует публичные типы, контроль breaking changes', 'S: strict tsconfig, .d.ts, module augmentation, типизация внешних библиотек; стоимость сложных типов'],
    body: `
<h2>Conditional types и infer</h2>
${V.code(`
type IsString<T> = T extends string ? 'yes' : 'no';
type A = IsString<'x'>;              // 'yes'
type B = IsString<string | number>;  // 'yes' | 'no': дистрибутивность по union!
type C = [string | number] extends [string] ? 'yes' : 'no'; // 'no': [] отключает дистрибутивность

type ElementOf<T> = T extends (infer U)[] ? U : never;    // «вытащи» тип
type El = ElementOf<User[]>;                               // User
type Unwrap<T> = T extends Promise<infer R> ? R : T;       // как Awaited
`, { lang: 'ts' })}

<h2>Mapped types: преобразование каждого поля</h2>
${V.code(`
type MyPartial<T> = { [K in keyof T]?: T[K] };
type Nullable<T> = { [K in keyof T]: T[K] | null };

// переименование ключей через as + template literal
type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};
type G = Getters<{ name: string; age: number }>;
// { getName: () => string; getAge: () => number }
`, { lang: 'ts' })}
${V.flow([
  { t: '{ name; age }', d: 'исходный тип', c: 0 },
  { t: 'K in keyof T', d: "перебор: 'name', 'age'", c: 1 },
  { t: 'as `get${…}`', d: 'новые имена ключей', c: 4 },
  { t: '{ getName; getAge }', d: 'результат', c: 2 },
], { cap: 'Mapped type это цикл по ключам на уровне типов' })}

<h2>Template literal types</h2>
${V.code(`
type EventName = 'click' | 'focus';
type Handler = \`on\${Capitalize<EventName>}\`;  // 'onClick' | 'onFocus'
type Route = \`/users/\${number}\`;               // '/users/42' ок, '/users/x' нет
`, { lang: 'ts' })}

<h2>Декларации и расширение чужих типов</h2>
${V.code(`
// shims.d.ts: типы для JS-библиотеки без типов
declare module 'legacy-lib' {
  export function format(v: number): string;
}

// module augmentation: добавить $api в глобальные свойства Vue
import type { Api } from './api';
declare module 'vue' {
  interface ComponentCustomProperties {
    $api: Api;
  }
}
export {}; // файл должен быть модулем
`, { lang: 'ts' })}

<h2>Строгий tsconfig</h2>
${V.table(['Опция', 'Что ловит'], [
  ['<code>strict: true</code>', 'включает пакет: strictNullChecks, noImplicitAny, strictFunctionTypes…'],
  ['<code>noUncheckedIndexedAccess</code>', 'arr[i] и dict[key] получают тип <code>T | undefined</code>'],
  ['<code>exactOptionalPropertyTypes</code>', '<code>x?: string</code> ≠ <code>x: string | undefined</code>'],
  ['<code>noImplicitOverride</code>', 'обязательный override в классах'],
  ['<code>verbatimModuleSyntax</code>', 'явный <code>import type</code>, предсказуемый вывод'],
  ['<code>skipLibCheck</code>', 'ускоряет сборку, не проверяет .d.ts в node_modules'],
])}

<h2>Цена сложных типов</h2>
${V.callout('warn', 'Когда остановиться', '<ul><li>Типы, которые никто кроме автора не понимает, это техдолг</li><li>Глубокая рекурсия замедляет IDE и tsc (видно в <code>tsc --extendedDiagnostics</code>)</li><li>Сообщения об ошибках становятся нечитаемыми</li><li>Правило: сложность в типах библиотеки окупается, только если делает проще код потребителя</li></ul>')}
${V.callout('info', 'Breaking changes в публичных типах', 'Сужение входного типа, расширение выходного, удаление поля из union-результата, превращение опционального поля в обязательное ломают потребителей. Публичные типы версионируются как API.')}
`,
    say: `<p>«Conditional types это тернарник на уровне типов, по union они дистрибутивны. infer извлекает часть типа. Mapped types перебирают ключи, с as и template literal переименовывают их. Для чужих библиотек пишу .d.ts или module augmentation, например ComponentCustomProperties во Vue. Включаю strict и noUncheckedIndexedAccess. Сложные типы применяю только там, где они упрощают жизнь потребителю: они замедляют tsc и затрудняют чтение. Публичные типы считаю API и слежу за breaking changes.»</p>`,
  }, [
    { type: 'mcq', q: 'Чему равен X?', code: `
type IsStr<T> = T extends string ? 'S' : 'N';
type X = IsStr<string | number>;`, lang: 'ts', opts: ["'S'", "'N'", "'S' | 'N'", 'never'], a: 2, ex: 'Conditional type распределяется по каждому члену union, если T «голый».' },
    { type: 'mcq', q: 'Чему равен El?', code: `
type ElementOf<T> = T extends (infer U)[] ? U : never;
type El = ElementOf<string[]>;`, lang: 'ts', opts: ['string[]', 'string', 'never', 'unknown'], a: 1 },
    { type: 'mcq', q: 'Чему равен H?', code: `
type H = \`on\${Capitalize<'click' | 'focus'>}\`;`, lang: 'ts', opts: ["'onclick' | 'onfocus'", "'onClick' | 'onFocus'", 'string', "'onClick'"], a: 1 },
    { type: 'mcq', q: 'Как добавить типизированное <code>$api</code> во все компоненты Vue?', opts: ['declare global { var $api }', "module augmentation: declare module 'vue' { interface ComponentCustomProperties { $api: Api } }", 'Добавить в tsconfig paths', 'Указать в shims-vue.d.ts как any'], a: 1 },
    { type: 'mcq', q: 'Что делает <code>noUncheckedIndexedAccess</code>?', opts: ['Запрещает индексы', 'Добавляет | undefined к результату доступа по индексу или ключу', 'Проверяет выход за границы в рантайме', 'Отключает index signatures'], a: 1 },
    { type: 'oral', q: 'Когда сложные type-level конструкции вредны? Как ты подходишь к типизации публичного API библиотеки?', answer: '<p>Вредны, когда их понимает только автор, когда они тормозят tsc и IDE и дают нечитаемые ошибки. Сложность оправдана, если она упрощает код потребителя. Для публичного API: минимальная поверхность, понятные имена, generics с constraints и дефолтами, discriminated unions, тесты типов (expectTypeOf, tsd). Изменение типов считаю изменением API и учитываю в semver.</p>', points: ['Читаемость и поддержка', 'Производительность tsc/IDE', 'Сложность ради простоты потребителя', 'Тестирование типов', 'Breaking changes и semver'] },
  ]);
})();
