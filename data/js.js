(function () {
  const V = FED.V;

  // ============ Типы данных ============
  FED.add({
    id: 'js-types', block: 'js', grades: ['J', 'M'], title: 'Типы данных, value vs reference', sub: 'примитивы, объекты, typeof',
    tags: 'typeof null primitive reference copy structuredClone',
    matrix: ['J: примитивы и объекты; value vs reference; особенности typeof'],
    body: `
<p class="lead">В JS 8 типов: <b>7 примитивов</b> и <b>объект</b>. Примитивы копируются <b>по значению</b>. Объекты (включая массивы и функции) передаются <b>по ссылке</b>: в переменной лежит не сам объект, а адрес на него.</p>
${V.tiles([
  { big: 'string', sm: "'hello'", c: 2 }, { big: 'number', sm: '42, 3.14, NaN, Infinity', c: 2 }, { big: 'bigint', sm: '10n', c: 2 },
  { big: 'boolean', sm: 'true / false', c: 2 }, { big: 'undefined', sm: 'значение не задано', c: 2 }, { big: 'null', sm: '«пусто» намеренно', c: 2 },
  { big: 'symbol', sm: 'уникальный ключ', c: 2 }, { big: 'object', sm: '{}, [], function, Date, Map…', c: 1 },
], { cap: 'Зелёные — примитивы (иммутабельны, по значению). Синий — объектный тип (по ссылке).' })}

<h2>Как это выглядит в памяти</h2>
${V.code(`
let a = 5;
let b = a;          // копия значения
b = 10;             // a всё ещё 5

const user = { name: 'Ann' };
const admin = user; // копия ССЫЛКИ, объект тот же
admin.name = 'Bob';
console.log(user.name); // 'Bob'
`)}
${V.mem({
  stack: [{ n: 'a', v: '5' }, { n: 'b', v: '10' }, { n: 'user', ref: 0 }, { n: 'admin', ref: 0 }],
  heap: [{ t: "{ name: 'Bob' }", c: 1 }],
}, { cap: 'user и admin указывают на один объект в куче, поэтому изменение через admin видно через user' })}

<h2>Копирование объектов</h2>
${V.table(['Способ', 'Глубина', 'Заметки'], [
  ['<code>{ ...obj }</code> / <code>Object.assign</code>', 'поверхностная', 'вложенные объекты остаются общими'],
  ['<code>structuredClone(obj)</code>', 'глубокая', 'Date, Map, Set, циклы ок; функции и DOM нельзя'],
  ['<code>JSON.parse(JSON.stringify())</code>', 'глубокая', 'теряет undefined, функции, Date → строка, ломается на циклах'],
])}

<h2>Подводные камни typeof</h2>
${V.table(['Выражение', 'Результат', 'Почему'], [
  ['<code>typeof null</code>', "<code>'object'</code>", 'историческая ошибка языка; проверяй <code>x === null</code>'],
  ['<code>typeof []</code>', "<code>'object'</code>", 'массив это объект; используй <code>Array.isArray</code>'],
  ['<code>typeof function(){}</code>', "<code>'function'</code>", 'функция это вызываемый объект'],
  ['<code>typeof NaN</code>', "<code>'number'</code>", 'NaN это специальное число; <code>Number.isNaN</code>'],
  ['<code>typeof undeclaredVar</code>', "<code>'undefined'</code>", 'не бросает ReferenceError (кроме TDZ у let/const)'],
])}
${V.callout('warn', 'Сравнение объектов', '<code>{} === {}</code> → <code>false</code>: сравниваются ссылки, а не содержимое. Поэтому Vue/React замечают изменение только когда меняется ссылка или срабатывает Proxy.')}
`,
    say: `<p>«В JS семь примитивов: string, number, bigint, boolean, undefined, null, symbol. Всё остальное объекты. Примитивы иммутабельны и копируются по значению, объекты передаются по ссылке: две переменные могут указывать на один объект, и мутация через одну видна через другую. Для копий: spread даёт поверхностную копию, structuredClone глубокую. typeof null возвращает 'object' из-за старого бага, массивы проверяю через Array.isArray.»</p>`,
  }, [
    { type: 'output', q: 'Что выведет код?', code: `
const a = { x: 1 };
const b = a;
b.x = 2;
console.log(a.x);`, opts: ['1', '2', 'undefined', 'TypeError'], a: 1, ex: 'b и a ссылаются на один объект, поэтому изменение через b видно через a.' },
    { type: 'output', q: 'Что выведет код?', code: `
function change(o) {
  o.x = 1;
  o = { x: 2 };
}
const obj = { x: 0 };
change(obj);
console.log(obj.x);`, opts: ['0', '1', '2', 'undefined'], a: 1, ex: 'В функцию передаётся копия ссылки. <code>o.x = 1</code> мутирует исходный объект, а <code>o = {...}</code> только переназначает локальную переменную и на obj не влияет.' },
    { type: 'mcq', q: 'Что вернёт <code>typeof null</code>?', opts: ["'null'", "'object'", "'undefined'", 'ReferenceError'], a: 1, ex: 'Это известный исторический баг. Для проверки на null используй строгое сравнение <code>x === null</code>.' },
    { type: 'mcq', q: 'Сколько примитивных типов в JavaScript?', opts: ['5', '6', '7', '8'], a: 2, ex: 'string, number, bigint, boolean, undefined, null, symbol. Восьмой тип, object, не примитив.' },
    { type: 'output', q: 'Что выведет код?', code: `console.log([] === [], typeof [], Array.isArray([]));`, opts: ["false 'object' true", "true 'array' true", "false 'array' true", "true 'object' false"], a: 0, ex: 'Два разных массива это две разные ссылки. Массив по typeof это object.' },
    { type: 'mcq', q: 'Чем <code>structuredClone</code> лучше <code>JSON.parse(JSON.stringify(x))</code>?', opts: ['Копирует функции', 'Сохраняет Date, Map, Set и циклические ссылки', 'Работает быстрее только для строк', 'Делает поверхностную копию'], a: 1, ex: 'JSON-трюк превращает Date в строку, теряет undefined/Map/Set и падает на циклах. Функции не копируют оба способа.' },
    { type: 'oral', q: 'Объясни разницу между передачей по значению и по ссылке. Как сделать копию объекта?', answer: '<p>Примитивы копируются по значению, у каждой переменной своё значение. У объектов в переменной лежит ссылка, поэтому присваивание копирует ссылку, а не объект. Мутация через одну переменную видна через все. Поверхностная копия: spread или Object.assign, вложенные объекты остаются общими. Глубокая: structuredClone.</p>', points: ['Примитивы по значению, объекты по ссылке', 'Присваивание объекта копирует ссылку', 'Поверхностная копия: spread/Object.assign', 'Глубокая копия: structuredClone (и минусы JSON-способа)', 'Пример с мутацией вложенного объекта'] },
  ]);

  // ============ Scope и hoisting ============
  FED.add({
    id: 'js-scope', block: 'js', grades: ['J'], title: 'Переменные, scope, hoisting, TDZ', sub: 'var / let / const',
    tags: 'var let const hoisting tdz temporal dead zone scope block function',
    matrix: ['J: var / let / const, hoisting, block/function scope, temporal dead zone'],
    body: `
<p class="lead"><b>Scope</b> (область видимости) определяет, где переменная доступна. Области вложены друг в друга. Поиск переменной идёт изнутри наружу, а изнутри наружу не наоборот.</p>
${V.nest({ label: 'Global scope', c: 6, vars: ['const app', 'function init'], children: [
  { label: 'Function scope: init()', c: 1, vars: ['var count', 'let user'], children: [
    { label: 'Block scope: if { }', c: 2, vars: ['let temp', 'const id'], children: [] },
  ] },
] }, { cap: 'Из блока if видно temp, id, count, user, app. Из init не видно temp и id.' })}

<h2>var vs let vs const</h2>
${V.table(['', 'var', 'let', 'const'], [
  ['Область', 'функция', 'блок { }', 'блок { }'],
  ['Hoisting', 'да, = undefined', 'да, но TDZ', 'да, но TDZ'],
  ['Переназначение', '✓', '✓', '✗'],
  ['Повторное объявление', '✓', '✗', '✗'],
  ['Свойство window (в глобале)', '✓', '✗', '✗'],
])}
${V.callout('info', 'const ≠ иммутабельность', '<code>const</code> запрещает <b>переназначать переменную</b>, но не менять объект: <code>const arr = []; arr.push(1)</code> работает.')}

<h2>Hoisting и Temporal Dead Zone</h2>
<p>Перед выполнением движок «поднимает» объявления. <code>var</code> сразу инициализируется значением <code>undefined</code>. <code>let</code>/<code>const</code> тоже известны движку, но до строки объявления находятся в <b>TDZ</b>, и обращение к ним бросает ReferenceError.</p>
${V.flow([
  { t: 'Начало блока', d: 'x уже «зарезервирован»', c: 0 },
  { t: 'TDZ', d: 'обращение к x → ReferenceError', c: 3 },
  { t: 'let x = 1', d: 'инициализация', c: 2 },
  { t: 'x доступен', d: 'обычная работа', c: 2 },
], { cap: 'Жизненный цикл let/const внутри блока' })}
${V.code(`
console.log(a); // undefined: var поднят и равен undefined
var a = 1;

console.log(b); // ReferenceError: b в TDZ
let b = 2;

sayHi();        // работает: function declaration поднимается целиком
function sayHi() { console.log('hi'); }
`)}

<h2>Классика: var в цикле</h2>
${V.versus(`
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i));
}
// 3 3 3: одна i на всю функцию`, `
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i));
}
// 0 1 2: новая i на каждую итерацию`, { bad: 'var', good: 'let' })}
`,
    say: `<p>«var имеет функциональную область видимости и при hoisting инициализируется undefined. let и const блочные. Они тоже поднимаются, но до объявления находятся в temporal dead zone, поэтому обращение бросает ReferenceError. const запрещает переназначение, но не мутацию объекта. По умолчанию пишу const, let когда нужно переназначать, var не использую.»</p>`,
  }, [
    { type: 'output', q: 'Что выведет код?', code: `
console.log(a);
var a = 1;`, opts: ['1', 'undefined', 'ReferenceError', 'null'], a: 1, ex: 'Объявление var поднимается и сразу инициализируется undefined, а присваивание остаётся на месте.' },
    { type: 'output', q: 'Что выведет код?', code: `
console.log(b);
let b = 1;`, opts: ['1', 'undefined', 'ReferenceError', 'null'], a: 2, ex: 'let поднимается, но до строки объявления находится в TDZ.' },
    { type: 'output', q: 'Что выведет код?', code: `
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i));
}`, opts: ['0 1 2', '3 3 3', '0 0 0', '2 2 2'], a: 1, ex: 'var создаёт одну переменную на всю функцию. Колбэки сработают после цикла, когда i уже 3. С let на каждую итерацию создаётся своя i.' },
    { type: 'mcq', q: 'Сработает ли <code>const obj = {}; obj.x = 1;</code>?', opts: ['Да: const запрещает только переназначение переменной', 'Нет, TypeError', 'Только в нестрогом режиме', 'Нет, SyntaxError'], a: 0, ex: 'Мутировать объект можно. Для неизменяемости нужен Object.freeze, и он поверхностный.' },
    { type: 'output', q: 'Что выведет код?', code: `
let x = 1;
{
  console.log(x);
  let x = 2;
}`, opts: ['1', '2', 'undefined', 'ReferenceError'], a: 3, ex: 'Внутри блока объявлен свой x, и он затеняет внешний. До строки объявления этот x в TDZ, поэтому внешний x не используется.' },
    { type: 'oral', q: 'Что такое hoisting и temporal dead zone? Чем отличаются var, let и const?', answer: '<p>Hoisting: объявления регистрируются до выполнения кода. var инициализируется undefined, function declaration поднимается целиком. let и const регистрируются, но не инициализируются, и до строки объявления находятся в TDZ, где обращение даёт ReferenceError. var функциональный, let и const блочные. const нельзя переназначить, но объект внутри можно мутировать.</p>', points: ['var: функциональная область, undefined при hoisting', 'let/const: блочные', 'TDZ и ReferenceError', 'function declaration поднимается целиком', 'const не защищает объект от мутации'] },
  ]);

  // ============ Функции и this ============
  FED.add({
    id: 'js-functions', block: 'js', grades: ['J', 'M'], title: 'Функции и this', sub: 'arrow, call/apply/bind, rest/spread',
    tags: 'this arrow bind call apply rest spread default parameters context',
    matrix: ['J: declaration / expression / arrow, this в стрелочных функциях, default/rest/spread', 'M: this/context'],
    body: `
<h2>Три способа объявить функцию</h2>
${V.code(`
function sum(a, b) { return a + b; }      // declaration: поднимается целиком
const sum2 = function (a, b) { return a + b; }; // expression
const sum3 = (a, b) => a + b;              // arrow
`)}
${V.table(['', 'function', 'arrow'], [
  ['Свой this', '✓ (зависит от вызова)', '✗ берёт из внешнего scope'],
  ['arguments', '✓', '✗ (используй ...rest)'],
  ['Можно вызвать с new', '✓', '✗ TypeError'],
  ['Hoisting (declaration)', '✓', '✗'],
])}

<h2>Как определить this: алгоритм</h2>
<p>this определяется не там, где функция объявлена, а <b>как она вызвана</b>. Исключение: стрелочные функции.</p>
${V.flow([
  { t: '1. Стрелочная?', d: 'this из внешней области, где она создана. Всё, дальше не смотрим', c: 4 },
  { t: '2. Вызов с new?', d: 'this = новый объект', c: 1 },
  { t: '3. call / apply / bind?', d: 'this = переданный аргумент', c: 2 },
  { t: '4. obj.method()?', d: 'this = obj (то, что слева от точки)', c: 6 },
  { t: '5. Просто f()', d: 'strict: undefined, иначе window', c: 3 },
], { v: true, cap: 'Проверяй сверху вниз: первое совпадение и есть ответ' })}

<h2>Потеря контекста</h2>
${V.versus(`
const user = {
  name: 'Ann',
  hi() { console.log(this.name); },
};
setTimeout(user.hi, 0); // undefined
// передали функцию без «obj.»`, `
setTimeout(() => user.hi(), 0); // 'Ann'
// или
setTimeout(user.hi.bind(user), 0);`, { bad: 'Контекст потерян', good: 'Контекст сохранён' })}

<h2>call / apply / bind</h2>
${V.code(`
function greet(greeting, mark) { return greeting + ', ' + this.name + mark; }
const ann = { name: 'Ann' };

greet.call(ann, 'Hi', '!');      // аргументы списком
greet.apply(ann, ['Hi', '!']);   // аргументы массивом
const g = greet.bind(ann, 'Hi'); // новая функция с привязанным this
g('?');                          // 'Hi, Ann?'
`)}
${V.callout('warn', 'bind работает один раз', '<code>f.bind(a).bind(b)</code>: this останется <code>a</code>. Повторный bind контекст не меняет.')}

<h2>default / rest / spread</h2>
${V.code(`
function create(name, role = 'user', ...tags) { // default + rest
  return { name, role, tags };
}
create('Ann');                       // role = 'user', tags = []
create('Bob', undefined, 'a', 'b');  // undefined → default сработает

const nums = [3, 1, 2];
Math.max(...nums);                   // spread массива в аргументы
const copy = { ...ann, age: 30 };    // spread объекта
`)}
`,
    say: `<p>«this определяется способом вызова. Порядок: стрелочная функция берёт this лексически, дальше new, явная привязка call/apply/bind, вызов как метод obj.method() даёт this = obj, обычный вызов в strict mode даёт undefined. Типичная проблема: потеря контекста, когда метод передают как колбэк. Решаю стрелкой или bind. У стрелочных функций нет своего this и arguments, и их нельзя вызывать с new.»</p>`,
  }, [
    { type: 'output', q: 'Что выведет код?', code: `
const user = {
  greet() {
    setTimeout(function () { console.log(this === user); });
    setTimeout(() => console.log(this === user));
  },
};
user.greet();`, opts: ['true true', 'false true', 'true false', 'false false'], a: 1, ex: 'Обычная функция в setTimeout вызывается без объекта, this = window/undefined. Стрелка берёт this из greet, а там this = user.' },
    { type: 'output', q: 'Что выведет код?', code: `
function sum(a, b = 2, ...rest) {
  return a + b + rest.length;
}
console.log(sum(1), sum(1, undefined, 5, 6));`, opts: ['3 5', '3 NaN', 'NaN 5', '3 14'], a: 0, ex: 'sum(1) = 1 + 2 + 0. Во втором вызове undefined включает default, b = 2, rest = [5, 6], значит 1 + 2 + 2 = 5.' },
    { type: 'mcq', q: 'Каким будет this в <code>f.bind(a).bind(b)()</code>?', opts: ['a', 'b', 'undefined', 'window'], a: 0, ex: 'Функция, полученная из bind, жёстко привязана. Повторный bind её не перепривязывает.' },
    { type: 'mcq', q: 'Что произойдёт при <code>new (() => {})</code>?', opts: ['Создастся пустой объект', 'TypeError: стрелочная функция не конструктор', 'Вернётся undefined', 'SyntaxError'], a: 1, ex: 'У стрелочных функций нет [[Construct]] и prototype, поэтому вызвать их с new нельзя.' },
    { type: 'mcq', q: 'Чем отличаются call и apply?', opts: ['call создаёт новую функцию', 'call принимает аргументы списком, apply массивом', 'apply работает только со стрелочными', 'Ничем'], a: 1, ex: 'Новую функцию создаёт bind. call и apply вызывают функцию сразу.' },
    { type: 'oral', q: 'Как определяется значение this? Приведи пример потери контекста.', answer: '<p>Порядок: arrow берёт лексический this, дальше new, явный call/apply/bind, неявный obj.method(), иначе default (undefined в strict). Потеря контекста: <code>setTimeout(obj.method)</code> или передача метода как колбэка в обработчик. Исправление: стрелка-обёртка или bind.</p>', points: ['this зависит от способа вызова', 'Стрелочные: лексический this', 'new / call-apply-bind / метод / обычный вызов', 'Пример потери контекста в колбэке', 'Решение через arrow или bind'] },
  ]);

  // ============ Замыкания ============
  FED.add({
    id: 'js-closures', block: 'js', grades: ['M', 'S'], title: 'Замыкания (closures)', sub: 'функция + её лексическое окружение',
    tags: 'closure lexical environment private counter memoize debounce',
    matrix: ['M: closures'],
    body: `
<p class="lead"><b>Замыкание</b> это функция вместе со ссылкой на окружение, в котором она создана. Функция «носит с собой рюкзак» с переменными внешней области и видит их даже после того, как внешняя функция завершилась.</p>
${V.code(`
function makeCounter() {
  let count = 0;            // живёт в «рюкзаке»
  return () => ++count;     // функция замыкает count
}
const a = makeCounter();
const b = makeCounter();
a(); a();
console.log(a(), b());      // 3 1: у каждого счётчика своё окружение
`)}
${V.nest({ label: 'Global', c: 0, vars: ['a', 'b'], children: [
  { label: 'Окружение вызова makeCounter() #1 → у a', c: 1, vars: ['count = 3'], children: [] },
  { label: 'Окружение вызова makeCounter() #2 → у b', c: 2, vars: ['count = 1'], children: [] },
] }, { cap: 'Каждый вызов makeCounter создаёт новое окружение. Его держит возвращённая функция, поэтому GC его не удаляет' })}

<h2>Где замыкания встречаются на практике</h2>
${V.tiles([
  { big: '🔒', sm: '<b>Приватное состояние</b>: переменная недоступна снаружи', c: 1 },
  { big: '🏭', sm: '<b>Фабрики функций</b>: makeCounter, makeLogger(prefix)', c: 2 },
  { big: '⏱️', sm: '<b>debounce / throttle</b>: хранят timerId между вызовами', c: 3 },
  { big: '🧠', sm: '<b>memoize</b>: кэш внутри замыкания', c: 4 },
  { big: '🟩', sm: '<b>Vue composables</b>: ref внутри useX() живёт в замыкании', c: 6 },
])}
${V.code(`
function debounce(fn, ms) {
  let timer;                      // замкнутая переменная
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
const onInput = debounce((q) => search(q), 300);
`, { label: 'debounce: классическая задача на собесе' })}
${V.callout('warn', 'Обратная сторона: память', 'Замыкание держит ссылки на всё окружение, которое использует. Если долгоживущий колбэк (listener, таймер) замкнул большой объект, объект не соберётся GC, пока жив колбэк.')}
`,
    say: `<p>«Замыкание это функция плюс ссылка на лексическое окружение, где она создана. Поэтому внутренняя функция видит переменные внешней даже после её завершения. Применения: приватное состояние, фабрики, debounce, мемоизация. Vue composables по сути тоже замыкания. Риск: замыкание удерживает переменные в памяти, поэтому подписки и таймеры надо очищать.»</p>`,
  }, [
    { type: 'output', q: 'Что выведет код?', code: `
function makeCounter() {
  let c = 0;
  return () => ++c;
}
const a = makeCounter(), b = makeCounter();
a(); a();
console.log(a(), b());`, opts: ['3 1', '3 4', '1 1', '2 1'], a: 0, ex: 'Каждый вызов makeCounter создаёт своё окружение со своей c.' },
    { type: 'output', q: 'Что выведет код?', code: `
function once(fn) {
  let done = false, result;
  return (...args) => {
    if (!done) { done = true; result = fn(...args); }
    return result;
  };
}
const init = once((x) => x * 2);
console.log(init(5), init(10));`, opts: ['10 20', '10 10', '10 undefined', 'undefined 20'], a: 1, ex: 'done и result замкнуты. Второй вызов возвращает сохранённый результат.' },
    { type: 'mcq', q: 'Что точнее всего описывает замыкание?', opts: ['Функция, вызванная внутри другой функции', 'Функция вместе со ссылкой на лексическое окружение, где она создана', 'Анонимная функция', 'Функция с приватными методами класса'], a: 1 },
    { type: 'mcq', q: 'Почему замыкание может вызвать утечку памяти?', opts: ['Замыкания копируют весь стек', 'Пока функция жива, переменные из её окружения не освобождаются GC', 'Замыкания нельзя удалить', 'Они создают глобальные переменные'], a: 1, ex: 'Например, listener на window замкнул большой массив и не был удалён: массив остаётся в памяти.' },
    { type: 'oral', q: 'Что такое замыкание? Напиши debounce и объясни, где здесь замыкание.', answer: '<p>Функция запоминает окружение создания. В debounce переменная timer живёт в замыкании возвращаемой функции и сохраняется между её вызовами: каждый вызов сбрасывает старый таймер и ставит новый.</p>' + V.code(`
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}`), points: ['Определение: функция + лексическое окружение', 'Переменные живут после завершения внешней функции', 'Корректный debounce с clearTimeout', 'timer хранится в замыкании', 'Практические примеры (composables, фабрики, приватность)'] },
  ]);

  // ============ Прототипы ============
  FED.add({
    id: 'js-prototypes', block: 'js', grades: ['M', 'S'], title: 'Прототипы, классы, Proxy/Reflect, Symbol', sub: 'prototype chain, descriptors',
    tags: 'prototype __proto__ class extends descriptor proxy reflect symbol freeze',
    matrix: ['M: прототипы', 'S: prototype chain, property descriptors, Proxy/Reflect, Symbol'],
    body: `
<p class="lead">У каждого объекта есть скрытая ссылка <code>[[Prototype]]</code> на другой объект. Если свойства нет у объекта, JS ищет его <b>вверх по цепочке</b> до <code>null</code>.</p>
${V.code(`
class Animal { eat() { return 'ням'; } }
class Dog extends Animal { bark() { return 'гав'; } }
const rex = new Dog();
rex.name = 'Rex';
rex.eat(); // найдено в Animal.prototype
`)}
${V.chain([
  { t: 'rex', props: "name: 'Rex'", c: 2 },
  { t: 'Dog.prototype', props: 'bark(), constructor: Dog', c: 1 },
  { t: 'Animal.prototype', props: 'eat(), constructor: Animal', c: 4 },
  { t: 'Object.prototype', props: 'toString(), hasOwnProperty()…', c: 0 },
  { t: 'null', props: 'конец цепочки → undefined', c: 3 },
], { cap: 'rex.eat(): у rex нет → у Dog.prototype нет → нашли в Animal.prototype' })}
${V.callout('info', 'class это синтаксический сахар', '<code>class</code> создаёт ту же прототипную цепочку, что и функции-конструкторы. Методы класса лежат в <code>Class.prototype</code> и общие для всех экземпляров.')}

<h2>Свои и унаследованные свойства</h2>
${V.code(`
const proto = { x: 1 };
const o = Object.create(proto);
o.y = 2;
Object.keys(o);        // ['y']: только собственные enumerable
'x' in o;              // true: in смотрит по цепочке
Object.hasOwn(o, 'x'); // false
`)}

<h2>Property descriptors</h2>
${V.code(`
const cfg = {};
Object.defineProperty(cfg, 'version', {
  value: '1.0',
  writable: false,     // нельзя перезаписать
  enumerable: false,   // не видно в Object.keys / for..in
  configurable: false, // нельзя удалить или переопределить
});
Object.freeze(obj);    // writable/configurable = false для всех полей, но ПОВЕРХНОСТНО
`)}

<h2>Proxy и Reflect: основа реактивности Vue 3</h2>
<p><code>Proxy</code> перехватывает операции с объектом (get, set, has, deleteProperty…). <code>Reflect</code> выполняет операцию «по умолчанию» с теми же аргументами.</p>
${V.flow([
  { t: 'state.count', d: 'код читает свойство', c: 0 },
  { t: 'Proxy get-trap', d: 'track(): запомнить, кто читает', c: 1 },
  { t: 'state.count++', d: 'код пишет', c: 0 },
  { t: 'Proxy set-trap', d: 'trigger(): перезапустить подписчиков', c: 3 },
], { cap: 'Так работает reactive() во Vue 3' })}
${V.code(`
const logged = new Proxy(target, {
  get(t, key, receiver) {
    console.log('read', key);
    return Reflect.get(t, key, receiver); // корректно с геттерами и наследованием
  },
});
`)}

<h2>Symbol</h2>
${V.code(`
const ID = Symbol('id');          // всегда уникален
user[ID] = 42;                    // не конфликтует с чужими ключами, не виден в JSON/keys

// well-known символы меняют поведение языка:
class Range {
  constructor(a, b) { this.a = a; this.b = b; }
  *[Symbol.iterator]() { for (let i = this.a; i <= this.b; i++) yield i; }
}
[...new Range(1, 3)]; // [1, 2, 3]
`)}
`,
    say: `<p>«У каждого объекта есть [[Prototype]]. При чтении свойства движок идёт по цепочке до null. class это сахар над прототипами, методы лежат в prototype и общие для экземпляров. Дескрипторы задают writable, enumerable и configurable, а freeze поверхностный. Proxy перехватывает операции над объектом, на нём построена реактивность Vue 3. Reflect даёт поведение по умолчанию внутри ловушек. Symbol нужен для уникальных ключей и протоколов вроде Symbol.iterator.»</p>`,
  }, [
    { type: 'output', q: 'Что выведет код?', code: `
class A { hi() { return 'A'; } }
class B extends A { hi() { return super.hi() + 'B'; } }
console.log(new B().hi(), Object.getPrototypeOf(B.prototype) === A.prototype);`, opts: ["'AB' true", "'B' true", "'AB' false", "'BA' true"], a: 0, ex: 'super.hi() вызывает метод родителя. B.prototype наследует от A.prototype.' },
    { type: 'output', q: 'Что выведет код?', code: `
const o = Object.create({ x: 1 });
o.y = 2;
console.log(Object.keys(o), 'x' in o);`, opts: ["['y'] true", "['x','y'] true", "['y'] false", "[] true"], a: 0, ex: 'Object.keys возвращает только собственные ключи, а in проверяет всю цепочку прототипов.' },
    { type: 'output', q: 'Что выведет код?', code: `
const o = Object.freeze({ a: 1, nested: { b: 1 } });
o.a = 2;
o.nested.b = 2;
console.log(o.a, o.nested.b);`, opts: ['1 1', '1 2', '2 2', 'TypeError'], a: 1, ex: 'freeze поверхностный: вложенный объект можно менять. Присваивание o.a в нестрогом режиме молча игнорируется, в strict бросает TypeError.' },
    { type: 'mcq', q: 'На каком механизме построен <code>reactive()</code> во Vue 3?', opts: ['Object.defineProperty', 'Proxy', 'MutationObserver', 'Symbol.observable'], a: 1, ex: 'Vue 2 использовал Object.defineProperty, поэтому не видел добавление новых свойств. Vue 3 использует Proxy.' },
    { type: 'mcq', q: 'Зачем внутри Proxy-ловушки вызывать <code>Reflect.get(t, key, receiver)</code>, а не <code>t[key]</code>?', opts: ['Это быстрее', 'Чтобы корректно передать receiver для геттеров и наследования', 'Reflect обязателен синтаксически', 'Чтобы избежать бесконечной рекурсии всегда'], a: 1, ex: 'receiver нужен, чтобы геттер видел правильный this, например прокси, а не сырой объект.' },
    { type: 'oral', q: 'Как работает прототипное наследование? Что делает new?', answer: '<p>Объект ссылается на прототип, поиск свойств идёт вверх по цепочке до null. <code>new F()</code>: создаёт объект с [[Prototype]] = F.prototype, вызывает F с этим this, возвращает объект (если F не вернула другой объект). class это сахар над этой схемой.</p>', points: ['[[Prototype]] и поиск по цепочке до null', 'Методы в prototype общие для экземпляров', '4 шага new', 'class как сахар над прототипами', 'Собственные и унаследованные свойства (hasOwn / in)'] },
  ]);

  // ============ Map / Set / WeakMap ============
  FED.add({
    id: 'js-collections', block: 'js', grades: ['M', 'S'], title: 'Map, Set, WeakMap, WeakSet', sub: 'когда что выбирать',
    tags: 'map set weakmap weakset collection',
    matrix: ['M: выбор Map/Set/WeakMap по задаче', 'S: умеет объяснить trade-offs'],
    body: `
${V.table(['', 'Object', 'Map', 'Set', 'WeakMap / WeakSet'], [
  ['Ключи', 'string / symbol', 'любые', '— (значения)', 'только объекты'],
  ['Порядок', 'почти (числа первыми)', 'вставки', 'вставки', '—'],
  ['Размер', 'Object.keys().length', '.size', '.size', '✗'],
  ['Итерация', 'Object.entries', '✓', '✓', '✗'],
  ['Держит ключ от GC', '✓', '✓', '✓', '✗ слабая ссылка'],
  ['Частые add/delete', 'медленнее', 'оптимизирован', 'оптимизирован', '—'],
])}
${V.tiles([
  { big: 'Object', sm: 'структура с известными полями, JSON', c: 0 },
  { big: 'Map', sm: 'словарь: динамические ключи, объекты как ключи, частые изменения', c: 1 },
  { big: 'Set', sm: 'уникальные значения, проверка has() за O(1), дедупликация', c: 2 },
  { big: 'WeakMap', sm: 'метаданные/кэш для объектов без утечек памяти', c: 4 },
])}
${V.code(`
// Дедупликация
const unique = [...new Set([1, 2, 2, 3])]; // [1, 2, 3]

// Кэш вычислений для объектов: уйдёт вместе с объектом
const cache = new WeakMap();
function heavy(obj) {
  if (!cache.has(obj)) cache.set(obj, compute(obj));
  return cache.get(obj);
}
`)}
${V.callout('info', 'Почему WeakMap нельзя перебрать', 'Сборщик мусора удаляет записи в непредсказуемый момент. Если бы WeakMap можно было перебрать, результат зависел бы от GC, поэтому нет ни size, ни итерации.')}
`,
    say: `<p>«Map нужен, когда ключи динамические или не строки и когда часто добавляем и удаляем. Он сохраняет порядок и имеет size. Set для уникальных значений и быстрого has. WeakMap держит ключи слабо: когда объект больше нигде не используется, запись исчезает. Это удобно для кэшей и метаданных к DOM-узлам или объектам без утечек. Цена: WeakMap нельзя перебрать и узнать размер.»</p>`,
  }, [
    { type: 'output', q: 'Что выведет код?', code: `
const s = new Set([1, 1, 2, '2']);
console.log(s.size);`, opts: ['2', '3', '4', '1'], a: 1, ex: 'Set сравнивает по SameValueZero: 2 и "2" разные значения.' },
    { type: 'output', q: 'Что выведет код?', code: `
const m = new Map();
const k = { id: 1 };
m.set(k, 'a');
m.set({ id: 1 }, 'b');
console.log(m.size, m.get({ id: 1 }));`, opts: ['1 b', '2 undefined', '2 b', '1 a'], a: 1, ex: 'Ключи-объекты сравниваются по ссылке. Три разных литерала { id: 1 } это три разных ключа.' },
    { type: 'mcq', q: 'Задача: хранить служебные данные для DOM-элементов так, чтобы они удалялись вместе с элементом. Что выбрать?', opts: ['Object', 'Map', 'WeakMap', 'Array'], a: 2 },
    { type: 'mcq', q: 'Почему у WeakMap нет <code>.size</code> и итерации?', opts: ['Забыли добавить в стандарт', 'Содержимое зависит от непредсказуемой работы GC', 'Ключи хранятся в виде строк', 'Это ограничение TypeScript'], a: 1 },
    { type: 'oral', q: 'Когда выбрать Map вместо обычного объекта? Зачем нужен WeakMap?', answer: '<p>Map: любые ключи, включая объекты, гарантированный порядок, size, оптимизирован под частые изменения, нет конфликтов с прототипом (ключ "__proto__"). WeakMap: ключи только объекты, ссылка слабая, запись удаляется вместе с объектом. Подходит для кэшей и приватных данных. Нет итерации и size.</p>', points: ['Ключи любого типа в Map', 'size и порядок вставки', 'Производительность при частых add/delete', 'WeakMap: слабые ссылки, нет утечек', 'Пример применения WeakMap'] },
  ]);

  // ============ Асинхронность ============
  FED.add({
    id: 'js-async', block: 'js', grades: ['J', 'M'], title: 'Promise и async/await', sub: 'цепочки, ошибки, all/race/any',
    tags: 'promise async await then catch all allSettled race any parallel sequential',
    matrix: ['J: Promise, async/await, try/catch, порядок асинхронного кода', 'M: chaining, all/race/allSettled/any, ошибки, parallel vs sequential'],
    body: `
<p class="lead"><b>Promise</b> это объект-обещание будущего результата. У него 3 состояния, и перейти из pending он может только один раз.</p>
${V.flow([
  { t: 'pending', d: 'ожидание', c: 5 },
  { t: 'fulfilled', d: 'resolve(value) → .then', c: 2, a: '↗' },
  { t: 'rejected', d: 'reject(error) → .catch', c: 3, a: 'или' },
], { cap: 'settled = fulfilled или rejected. Обратно в pending не вернуться' })}

<h2>Цепочки: каждый then возвращает НОВЫЙ промис</h2>
${V.code(`
fetchUser()
  .then((user) => fetchOrders(user.id)) // вернули промис: следующий then его дождётся
  .then((orders) => orders.length)      // вернули значение: оно уйдёт дальше
  .catch((err) => { log(err); return 0; }) // ловит ошибку из ЛЮБОГО шага выше
  .finally(() => hideSpinner());
`)}

<h2>async/await это сахар над промисами</h2>
${V.versus(`
function load() {
  return fetch('/api/user')
    .then((r) => r.json())
    .then((u) => u.name)
    .catch(() => 'гость');
}`, `
async function load() {
  try {
    const r = await fetch('/api/user');
    const u = await r.json();
    return u.name;
  } catch {
    return 'гость';
  }
}`, { bad: 'then-цепочка', good: 'async/await (то же самое)' })}
${V.callout('warn', 'fetch не бросает на 4xx/5xx', 'Промис fetch отклоняется только при сетевой ошибке. Статус нужно проверять самому: <code>if (!r.ok) throw new Error(r.status)</code>.')}

<h2>Последовательно vs параллельно</h2>
${V.code(`
// ❌ последовательно: ~3 секунды
const a = await getA(); // 1с
const b = await getB(); // 1с
const c = await getC(); // 1с

// ✅ параллельно: ~1 секунда (запросы независимы)
const [a2, b2, c2] = await Promise.all([getA(), getB(), getC()]);
`)}
${V.timeline({ max: 3, unit: 'с', labelW: 130, lanes: [
  { t: 'await по очереди', bars: [{ s: 0, e: 1, t: 'A', c: 3 }, { s: 1, e: 2, t: 'B', c: 3 }, { s: 2, e: 3, t: 'C', c: 3 }] },
  { t: 'Promise.all', bars: [{ s: 0, e: 1, t: 'A', c: 2 }] },
  { t: '', bars: [{ s: 0, e: 1, t: 'B', c: 2 }] },
  { t: '', bars: [{ s: 0, e: 1, t: 'C', c: 2 }] },
] }, { cap: 'Если запросы не зависят друг от друга, запускай их одновременно' })}

<h2>Комбинаторы: попробуй сам</h2>
${V.w('promises')}
${V.table(['Метод', 'Когда resolve', 'Когда reject', 'Применение'], [
  ['<code>all</code>', 'все успешны → массив', 'при первой ошибке', 'нужны все данные'],
  ['<code>allSettled</code>', 'когда все завершились', 'никогда', 'показать, что загрузилось, а что нет'],
  ['<code>race</code>', 'первый завершившийся', 'первый завершившийся', 'таймаут запроса'],
  ['<code>any</code>', 'первый успешный', 'все упали → AggregateError', 'самое быстрое зеркало/CDN'],
])}
${V.callout('warn', 'Ловушка: async в forEach', '<code>items.forEach(async (x) => await save(x))</code> не ждёт сохранения: forEach игнорирует возвращённые промисы. Используй <code>for...of</code> с await (последовательно) или <code>Promise.all(items.map(save))</code> (параллельно).')}
`,
    say: `<p>«Promise имеет три состояния: pending, fulfilled, rejected, и переходит один раз. then возвращает новый промис, поэтому строятся цепочки, а catch ловит ошибки всех шагов выше. async/await это сахар: async-функция всегда возвращает промис, ошибки ловлю try/catch. Независимые запросы запускаю параллельно через Promise.all. Если нужны частичные результаты, использую allSettled. race подходит для таймаутов, any для первого успешного ответа.»</p>`,
  }, [
    { type: 'output', q: 'Что выведет код?', code: `
Promise.resolve(1)
  .then((x) => x + 1)
  .then((x) => { throw x; })
  .catch((x) => x * 10)
  .then((x) => console.log(x));`, opts: ['2', '20', '10', 'Uncaught 2'], a: 1, ex: '1 → 2 → throw 2 → catch возвращает 20 → then получает 20. После catch цепочка снова «успешная».' },
    { type: 'output', q: 'Что выведет код?', code: `
async function f() { return 1; }
console.log(f() instanceof Promise);`, opts: ['true', 'false', '1', 'undefined'], a: 0, ex: 'async-функция всегда возвращает промис: значение оборачивается в Promise.resolve.' },
    { type: 'mcq', q: 'Три независимых запроса по 1 секунде, каждый через <code>await</code> по очереди. Сколько займёт выполнение?', opts: ['~1 с', '~3 с', '~0 с', 'Зависит от браузера'], a: 1, ex: 'Каждый await ждёт завершения. Promise.all уменьшит время до ~1 с.' },
    { type: 'mcq', q: 'Какой комбинатор никогда не переходит в rejected?', opts: ['Promise.all', 'Promise.race', 'Promise.any', 'Promise.allSettled'], a: 3 },
    { type: 'mcq', q: 'Что не так с <code>ids.forEach(async (id) => await del(id)); showDone();</code>?', opts: ['Ничего', 'showDone вызовется до завершения удалений: forEach не ждёт промисы', 'SyntaxError: await в forEach', 'Удаления пойдут строго по очереди'], a: 1 },
    { type: 'mcq', q: 'Когда отклоняется промис, который вернул <code>fetch</code>?', opts: ['При любом статусе ≥ 400', 'Только при сетевой ошибке (нет сети, CORS, abort)', 'При 5xx', 'Никогда'], a: 1, ex: 'Для 404/500 промис выполнится успешно, нужно проверять response.ok.' },
    { type: 'oral', q: 'Расскажи про Promise.all, allSettled, race, any. Как правильно обрабатывать ошибки в async/await?', answer: '<p>all ждёт все и падает на первой ошибке. allSettled ждёт все и возвращает статусы, не падает. race отдаёт первый завершившийся, any первый успешный (если упали все, AggregateError). Ошибки в async/await ловлю через try/catch вокруг await, либо .catch на вызове. Для fetch отдельно проверяю response.ok. Не оставляю промисы без обработки (unhandled rejection).</p>', points: ['Поведение all при ошибке', 'allSettled для частичных результатов', 'race (таймаут) и any (первый успешный)', 'try/catch вокруг await', 'Проверка response.ok у fetch', 'Параллельный запуск независимых запросов'] },
  ]);

  // ============ Event Loop ============
  FED.add({
    id: 'js-eventloop', block: 'js', grades: ['M', 'S'], title: 'Event Loop', sub: 'call stack, микро- и макрозадачи, рендер',
    tags: 'event loop microtask macrotask queue call stack settimeout requestanimationframe requestidlecallback',
    matrix: ['M: call stack, task/microtask queue; зависание UI при тяжёлом main-thread коде', 'S: порядок microtask queue, requestAnimationFrame / requestIdleCallback, scheduler'],
    body: `
<p class="lead">JS однопоточный: в каждый момент выполняется один кусок кода. <b>Event loop</b> решает, что выполнять дальше: синхронный код, микрозадачи, макрозадачи или отрисовку.</p>
${V.flow([
  { t: '1. Макрозадача', d: 'скрипт, setTimeout, событие, сообщение', c: 3 },
  { t: '2. ВСЕ микрозадачи', d: 'Promise.then, await, queueMicrotask, MutationObserver', c: 2 },
  { t: '3. Рендер (если пора)', d: 'rAF → style → layout → paint', c: 1 },
  { t: '4. Следующая макрозадача', d: '(idle: requestIdleCallback)', c: 0, a: '↻' },
], { cap: 'Один оборот цикла. Микрозадачи выполняются до опустошения очереди, даже новые, добавленные по ходу' })}

<h2>Пройди по шагам</h2>
${V.w('stepper', {
  title: 'Порядок вывода: 1 4 3 2',
  code: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');`,
  panels: [{ t: 'Call Stack', c: 5 }, { t: 'Microtasks', c: 2 }, { t: 'Macrotasks', c: 3 }, { t: 'Console', c: 1 }],
  frames: [
    { line: 1, p: [['script', "console.log('1')"], [], [], ['1']], note: 'Синхронный код выполняется сразу, в call stack.' },
    { line: 2, p: [['script', 'setTimeout(cb, 0)'], [], ['cb → log(2)'], ['1']], note: 'setTimeout отдаёт колбэк таймеру браузера. Через 0 мс колбэк попадает в очередь <b>макрозадач</b>. Не в стек!' },
    { line: 3, p: [['script', '.then(cb)'], ['cb → log(3)'], ['cb → log(2)'], ['1']], note: 'Промис уже выполнен, поэтому колбэк then сразу встаёт в очередь <b>микрозадач</b>.' },
    { line: 4, p: [['script', "console.log('4')"], ['cb → log(3)'], ['cb → log(2)'], ['1', '4']], note: 'Снова синхронный код.' },
    { line: 0, p: [[], ['cb → log(3)'], ['cb → log(2)'], ['1', '4']], note: 'Скрипт (первая макрозадача) закончился, стек пуст. Event loop <b>сначала опустошает все микрозадачи</b>.' },
    { line: 3, p: [['cb → log(3)'], [], ['cb → log(2)'], ['1', '4', '3']], note: 'Выполнили микрозадачу: вывели 3. Очередь микрозадач пуста.' },
    { line: 0, p: [[], [], ['cb → log(2)'], ['1', '4', '3']], note: 'Здесь браузер может отрисовать кадр. Потом берёт <b>одну</b> следующую макрозадачу.' },
    { line: 2, p: [['cb → log(2)'], [], [], ['1', '4', '3', '2']], note: 'Колбэк таймера выполнен. Итог: <b>1 4 3 2</b>.' },
  ],
})}

<h2>await = «остаток функции в микрозадачу»</h2>
${V.code(`
async function run() {
  console.log('A');
  await null;          // всё ниже уходит в микрозадачу
  console.log('B');
}
console.log('start');
run();
console.log('end');
// start A end B
`)}

<h2>Почему зависает интерфейс</h2>
<p>Рендер происходит <b>между</b> задачами. Пока длинный синхронный код (или бесконечная цепочка микрозадач) занимает стек, браузер не может ни отрисовать кадр, ни обработать клик.</p>
${V.timeline({ max: 200, step: 50, unit: 'мс', labelW: 110, lanes: [
  { t: 'Main thread', bars: [{ s: 0, e: 160, t: 'тяжёлый цикл 160 мс: UI заморожен', c: 3 }, { s: 160, e: 175, t: 'paint', c: 1 }] },
  { t: 'Порциями', bars: [{ s: 0, e: 40, t: 'chunk', c: 2 }, { s: 40, e: 48, t: 'p', c: 1 }, { s: 48, e: 88, t: 'chunk', c: 2 }, { s: 88, e: 96, t: 'p', c: 1 }, { s: 96, e: 136, t: 'chunk', c: 2 }, { s: 136, e: 144, t: 'p', c: 1 }, { s: 144, e: 184, t: 'chunk', c: 2 }] },
], marks: [{ x: 50, t: 'Long task > 50 мс', c: 3 }] }, { cap: 'Задачи длиннее 50 мс браузер считает long tasks: они ухудшают INP' })}
${V.table(['Решение', 'Когда'], [
  ['Разбить на порции: <code>setTimeout</code> / <code>scheduler.yield()</code>', 'обработка больших массивов на main thread'],
  ['<code>Web Worker</code>', 'тяжёлые вычисления без доступа к DOM'],
  ['<code>requestAnimationFrame</code>', 'анимации и изменения DOM перед следующим кадром'],
  ['<code>requestIdleCallback</code>', 'неважная фоновая работа (аналитика, prefetch)'],
  ['Виртуализация списка', 'тысячи DOM-узлов'],
])}
`,
    say: `<p>«JS выполняется в одном потоке с call stack. Асинхронные колбэки ждут в очередях. Макрозадачи: скрипт, таймеры, события. Микрозадачи: then, продолжение после await, queueMicrotask. Цикл берёт одну макрозадачу, затем выполняет все микрозадачи, затем при необходимости рендерит кадр (перед этим requestAnimationFrame) и идёт дальше. Поэтому промисы срабатывают раньше setTimeout(0). Долгий синхронный код блокирует рендер и ввод. Лечу разбиением на части, Web Worker и виртуализацией.»</p>`,
  }, [
    { type: 'output', q: 'В каком порядке выведутся буквы?', code: `
setTimeout(() => console.log('T'));
queueMicrotask(() => console.log('M'));
Promise.resolve().then(() => console.log('P'));
console.log('S');`, opts: ['S M P T', 'S T M P', 'S P M T', 'T M P S'], a: 0, ex: 'Сначала синхронный S, потом микрозадачи в порядке постановки (M, P), потом макрозадача T.' },
    { type: 'output', q: 'Что выведет код?', code: `
async function a() {
  console.log('a1');
  await null;
  console.log('a2');
}
console.log('s');
a();
console.log('e');`, opts: ['s a1 a2 e', 's a1 e a2', 's e a1 a2', 'a1 s e a2'], a: 1, ex: 'До первого await async-функция выполняется синхронно. Остаток уходит в микрозадачу.' },
    { type: 'output', q: 'Что выведет код?', code: `
setTimeout(() => {
  console.log(1);
  Promise.resolve().then(() => console.log(2));
});
setTimeout(() => console.log(3));`, opts: ['1 3 2', '1 2 3', '3 1 2', '2 1 3'], a: 1, ex: 'После каждой макрозадачи очередь микрозадач опустошается. 2 выведется до второго таймера.' },
    { type: 'output', q: 'Что выведет код?', code: `
new Promise((resolve) => {
  console.log('A');
  resolve();
}).then(() => console.log('B'));
console.log('C');`, opts: ['A B C', 'A C B', 'C A B', 'C B A'], a: 1, ex: 'Executor промиса выполняется синхронно. Асинхронен только колбэк then.' },
    { type: 'mcq', q: 'Когда вызывается колбэк <code>requestAnimationFrame</code>?', opts: ['Сразу после текущей микрозадачи', 'Перед следующей отрисовкой кадра', 'Когда браузер простаивает', 'Ровно через 16 мс'], a: 1, ex: 'rAF вызывается перед style/layout/paint. В фоновой вкладке он приостанавливается.' },
    { type: 'mcq', q: 'Почему цикл на 2 секунды в обработчике клика замораживает страницу?', opts: ['Браузер ставит его в очередь микрозадач', 'Пока занят call stack, event loop не может отрисовать кадр и обработать события', 'setTimeout перестаёт работать навсегда', 'Это происходит только в Safari'], a: 1 },
    { type: 'oral', q: 'Объясни, как работает Event Loop. Чем микрозадачи отличаются от макрозадач?', answer: '<p>Один поток, call stack, очереди. Цикл: берём одну макрозадачу (скрипт, таймер, событие), выполняем до пустого стека, затем выполняем все микрозадачи (then, await, queueMicrotask), включая добавленные по ходу, затем при необходимости рендер (rAF → style → layout → paint), затем следующая макрозадача. Поэтому Promise.then выполняется раньше setTimeout(0). Бесконечные микрозадачи блокируют рендер так же, как длинный цикл.</p>', points: ['Однопоточность и call stack', 'Примеры макро- и микрозадач', 'Все микрозадачи после каждой макрозадачи', 'Где в цикле происходит рендер и rAF', 'Почему блокируется UI и как это лечить'] },
  ]);

  // ============ Реализация Promise ============
  FED.add({
    id: 'js-promise-impl', block: 'js', grades: ['S'], title: 'Promise с нуля и async generators', sub: 'задача с live-coding',
    tags: 'promise implementation then chaining executor async generator for await',
    matrix: ['S: реализовать Promise с нуля (executor, resolve, reject, then-chaining), async generators'],
    body: `
<p class="lead">На Senior-собесе часто просят написать упрощённый Promise. Цель: показать понимание состояний, очереди колбэков, цепочек и асинхронности then.</p>
${V.flow([
  { t: 'executor(resolve, reject)', d: 'вызывается синхронно в конструкторе', c: 1 },
  { t: 'state: pending', d: 'колбэки then копятся в очереди', c: 5 },
  { t: 'resolve / reject', d: 'state меняется один раз, очередь выполняется в микрозадаче', c: 2 },
  { t: 'then → новый промис', d: 'результат колбэка резолвит его', c: 4 },
])}
${V.code(`
class MyPromise {
  #state = 'pending';
  #value;
  #handlers = [];

  constructor(executor) {
    const settle = (state, value) => {
      if (this.#state !== 'pending') return;      // переход только один раз
      if (state === 'fulfilled' && value && typeof value.then === 'function') {
        return value.then((v) => settle('fulfilled', v), (e) => settle('rejected', e)); // thenable
      }
      this.#state = state;
      this.#value = value;
      this.#handlers.forEach((h) => this.#run(h));
      this.#handlers = [];
    };
    try {
      executor((v) => settle('fulfilled', v), (e) => settle('rejected', e));
    } catch (e) {
      settle('rejected', e);                       // throw в executor = reject
    }
  }

  #run({ onOk, onFail, resolve, reject }) {
    queueMicrotask(() => {                         // then всегда асинхронный
      const cb = this.#state === 'fulfilled' ? onOk : onFail;
      if (typeof cb !== 'function') {              // «проброс» значения/ошибки дальше
        return this.#state === 'fulfilled' ? resolve(this.#value) : reject(this.#value);
      }
      try { resolve(cb(this.#value)); } catch (e) { reject(e); }
    });
  }

  then(onOk, onFail) {
    return new MyPromise((resolve, reject) => {
      const h = { onOk, onFail, resolve, reject };
      this.#state === 'pending' ? this.#handlers.push(h) : this.#run(h);
    });
  }

  catch(onFail) { return this.then(undefined, onFail); }

  finally(fn) {
    return this.then(
      (v) => MyPromise.resolve(fn()).then(() => v),
      (e) => MyPromise.resolve(fn()).then(() => { throw e; }),
    );
  }

  static resolve(v) { return v instanceof MyPromise ? v : new MyPromise((r) => r(v)); }
}
`, { label: 'Упрощённая реализация (без полного Promises/A+)' })}
${V.callout('tip', 'Что важно проговорить', '<ul><li>executor синхронный, throw внутри него превращается в reject</li><li>состояние меняется один раз</li><li>then возвращает новый промис и всегда асинхронен (microtask)</li><li>если колбэк не функция, значение или ошибка пробрасываются дальше</li><li>возвращённый thenable «разворачивается»</li></ul>')}

<h2>Promise.all своими руками</h2>
${V.code(`
function all(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let left = promises.length;
    if (!left) return resolve(results);
    promises.forEach((p, i) => {
      Promise.resolve(p).then((v) => {
        results[i] = v;                // сохраняем ПОРЯДОК, а не порядок завершения
        if (--left === 0) resolve(results);
      }, reject);                      // первая ошибка отклоняет всё
    });
  });
}
`)}

<h2>Async generators</h2>
<p>Генератор, который <code>yield</code>-ит промисы. Читается через <code>for await...of</code>. Удобен для пагинации, стриминга и чтения потоков.</p>
${V.code(`
async function* pages(url) {
  let next = url;
  while (next) {
    const res = await fetch(next).then((r) => r.json());
    yield res.items;        // отдаём порцию, ждём, пока потребитель попросит следующую
    next = res.nextPage;
  }
}

for await (const items of pages('/api/orders')) {
  render(items);
  if (enough) break;        // break вызывает return() генератора, запросы прекращаются
}
`)}
`,
    say: `<p>«Promise это конечный автомат с тремя состояниями. Executor вызывается синхронно, исключение в нём превращается в reject. Колбэки then копятся в очереди, пока промис pending, а после перехода выполняются через microtask. then возвращает новый промис, который резолвится результатом колбэка, поэтому работают цепочки и проброс ошибок. Отдельно обрабатываю thenable. Async generators объединяют yield и await и читаются через for await. Это удобно для пагинации и стримов с ленивой загрузкой.»</p>`,
  }, [
    { type: 'mcq', q: 'Что произойдёт, если в executor промиса бросить исключение?', opts: ['Ошибка всплывёт синхронно', 'Промис перейдёт в rejected', 'Промис останется pending', 'Зависит от браузера'], a: 1 },
    { type: 'output', q: 'Что выведет код?', code: `
const p = Promise.resolve(1);
p.then((v) => console.log('then', v));
console.log('sync');`, opts: ['then 1, sync', 'sync, then 1', 'только sync', 'then 1'], a: 1, ex: 'Даже для уже выполненного промиса колбэк then вызывается асинхронно, в микрозадаче.' },
    { type: 'output', q: 'Что выведет код?', code: `
Promise.resolve(5)
  .then()
  .then(null, () => 'fail')
  .then((v) => console.log(v));`, opts: ['undefined', '5', 'fail', 'null'], a: 1, ex: 'Если колбэк не передан, значение пробрасывается дальше по цепочке.' },
    { type: 'output', q: 'Что выведет код?', code: `
async function* gen() {
  yield 1;
  yield 2;
}
(async () => {
  for await (const x of gen()) console.log(x);
  console.log('done');
})();`, opts: ['1 2 done', 'done 1 2', 'Promise Promise done', '1 done'], a: 0 },
    { type: 'oral', q: 'Реализуй упрощённый Promise: конструктор, then с цепочками, catch.', answer: '<p>Ключевые элементы: state и value, массив handlers; settle меняет состояние один раз и вызывает обработчики; try/catch вокруг executor; then возвращает new Promise, регистрирует handler или сразу планирует его через queueMicrotask; результат колбэка резолвит дочерний промис, исключение его реджектит; при отсутствии колбэка значение пробрасывается дальше; thenable разворачивается.</p>', points: ['Три состояния, переход один раз', 'Executor синхронный, try/catch → reject', 'Очередь обработчиков для pending', 'then возвращает новый промис', 'Колбэки через microtask', 'Проброс значения без колбэка и обработка thenable'] },
  ]);

  // ============ Память ============
  FED.add({
    id: 'js-memory', block: 'js', grades: ['S'], title: 'Память, GC и утечки', sub: 'heap snapshot, причины утечек',
    tags: 'memory leak garbage collector gc heap snapshot weakmap detached dom',
    matrix: ['S: GC roots, типовые причины memory leaks, WeakMap/WeakSet, heap snapshot и Performance/Memory в DevTools'],
    body: `
<p class="lead">Сборщик мусора (mark-and-sweep) удаляет объекты, <b>недостижимые из корней</b>. Корни: глобальный объект, текущий стек вызовов, активные замыкания, обработчики событий, таймеры.</p>
<figure class="viz"><div class="scroll-x"><svg class="diagram" viewBox="0 0 360 250" style="min-width:300px;max-width:560px">
  <defs><marker id="gcA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--text)"/></marker></defs>
  <rect x="4" y="70" width="76" height="40" rx="10" style="fill:var(--c5s);stroke:var(--c5);stroke-width:2"/><text x="42" y="95" text-anchor="middle" font-size="13" font-weight="700">ROOTS</text>
  <rect x="112" y="14" width="96" height="36" rx="10" style="fill:var(--c2s);stroke:var(--c2);stroke-width:2"/><text x="160" y="37" text-anchor="middle" font-size="12.5">store</text>
  <rect x="112" y="130" width="96" height="36" rx="10" style="fill:var(--c2s);stroke:var(--c2);stroke-width:2"/><text x="160" y="153" text-anchor="middle" font-size="12.5">listener</text>
  <rect x="240" y="14" width="114" height="36" rx="10" style="fill:var(--c2s);stroke:var(--c2);stroke-width:2"/><text x="297" y="37" text-anchor="middle" font-size="12.5">user</text>
  <rect x="240" y="130" width="114" height="36" rx="10" style="fill:var(--c3s);stroke:var(--c3);stroke-width:2"/><text x="297" y="153" text-anchor="middle" font-size="12">bigData (утечка!)</text>
  <rect x="112" y="200" width="96" height="34" rx="10" style="fill:var(--surface-2);stroke:var(--border);stroke-width:2" stroke-dasharray="4 3"/><text x="160" y="222" text-anchor="middle" font-size="12" class="muted-t">A ⇄ B</text>
  <text x="218" y="214" font-size="11" class="muted-t">недостижимы:</text><text x="218" y="228" font-size="11" class="muted-t">GC их соберёт</text>
  <path d="M80,82 L110,36" style="stroke:var(--text);stroke-width:1.6;fill:none" marker-end="url(#gcA)"/>
  <path d="M80,98 L110,146" style="stroke:var(--text);stroke-width:1.6;fill:none" marker-end="url(#gcA)"/>
  <path d="M208,32 L238,32" style="stroke:var(--text);stroke-width:1.6;fill:none" marker-end="url(#gcA)"/>
  <path d="M208,148 L238,148" style="stroke:var(--c3);stroke-width:1.6;fill:none" marker-end="url(#gcA)"/>
</svg></div><figcaption class="viz-cap">Циклические ссылки не мешают GC (A ⇄ B соберутся). Мешает забытая ссылка из корня, например listener замкнул bigData</figcaption></figure>

<h2>Типовые причины утечек во фронтенде</h2>
${V.tiles([
  { big: '🎧', sm: '<b>addEventListener</b> на window/document без removeEventListener', c: 3 },
  { big: '⏲️', sm: '<b>setInterval</b> / подписки не очищены в onUnmounted', c: 3 },
  { big: '🌳', sm: '<b>Detached DOM</b>: узел удалён из DOM, но на него есть ссылка в JS', c: 3 },
  { big: '🗃️', sm: '<b>Растущий кэш</b> в Map/модуле без лимита (LRU) или WeakMap', c: 3 },
  { big: '🎒', sm: '<b>Замыкания</b>, удерживающие большие объекты', c: 3 },
  { big: '🌍', sm: '<b>Глобальные переменные</b> и синглтоны со ссылками на компоненты', c: 3 },
])}
${V.versus(`
onMounted(() => {
  window.addEventListener('resize', onResize);
  timer = setInterval(poll, 1000);
});
// компонент размонтирован,
// а обработчики живут`, `
onMounted(() => {
  window.addEventListener('resize', onResize);
  timer = setInterval(poll, 1000);
});
onUnmounted(() => {
  window.removeEventListener('resize', onResize);
  clearInterval(timer);
});`, { bad: 'Утечка', good: 'Очистка' })}

<h2>Как найти утечку: workflow в DevTools</h2>
${V.flow([
  { t: 'Воспроизвести', d: 'сценарий: открыть/закрыть модалку N раз', c: 0 },
  { t: 'Snapshot #1', d: 'Memory → Heap snapshot (после GC 🗑)', c: 1 },
  { t: 'Повторить действие', d: '5–10 раз', c: 0 },
  { t: 'Snapshot #2', d: 'режим Comparison', c: 1 },
  { t: 'Найти растущее', d: '# Delta > 0, «Detached», свои классы', c: 3 },
  { t: 'Retainers', d: 'кто держит объект → строка кода', c: 2 },
])}
<p>Дополнительно: <b>Performance</b> с галочкой Memory показывает график JS heap и DOM-узлов. «Пила», которая растёт с каждым циклом, и есть утечка. <b>Allocation instrumentation on timeline</b> показывает, где аллоцируются объекты.</p>
`,
    say: `<p>«GC собирает объекты, недостижимые из корней: глобальный объект, стек, замыкания, обработчики. Циклы ему не мешают. Во фронте утечки обычно от неснятых listener и интервалов, detached DOM, бесконечных кэшей и замыканий на большие данные. Ищу так: воспроизвожу сценарий, снимаю heap snapshot до и после нескольких повторов, сравниваю, смотрю Detached-узлы и retainers. Для метаданных к объектам использую WeakMap.»</p>`,
  }, [
    { type: 'mcq', q: 'Какой код приводит к утечке памяти в компоненте Vue?', opts: ['ref внутри setup', 'setInterval в onMounted без clearInterval в onUnmounted', 'computed без зависимостей', 'v-for без key'], a: 1 },
    { type: 'mcq', q: 'Помешают ли сборке мусора два объекта, которые ссылаются друг на друга, но недостижимы из корней?', opts: ['Да, это всегда утечка', 'Нет, mark-and-sweep их соберёт', 'Только в Safari', 'Да, если это DOM-узлы'], a: 1 },
    { type: 'mcq', q: 'Что такое detached DOM node?', opts: ['Узел в Shadow DOM', 'Узел, удалённый из документа, на который всё ещё есть ссылка из JS', 'Узел с display: none', 'Узел внутри iframe'], a: 1 },
    { type: 'mcq', q: 'Какой инструмент DevTools лучше всего показывает, КТО удерживает объект в памяти?', opts: ['Network', 'Heap snapshot → Retainers', 'Lighthouse', 'Coverage'], a: 1 },
    { type: 'oral', q: 'Как ты будешь искать утечку памяти, если страница со временем начинает тормозить?', answer: '<p>Воспроизвожу сценарий, открываю Performance с Memory и смотрю рост heap и DOM nodes. Снимаю Heap snapshot, повторяю действие N раз, снимаю второй и сравниваю (Comparison, Delta). Ищу Detached-элементы и свои классы, смотрю Retainers до строки кода. Типичные причины: listener, интервалы, подписки, кэши, замыкания. Фикс: cleanup в onUnmounted или AbortController для listener, WeakMap, LRU-кэш.</p>', points: ['Воспроизводимый сценарий', 'Performance + Memory: рост heap/DOM', 'Сравнение heap snapshot', 'Retainers и Detached DOM', 'Типичные причины и cleanup'] },
  ]);
})();
