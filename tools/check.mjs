// Проверка контента: node tools/check.mjs
// Загружает данные в изолированном контексте и проверяет структуру вопросов и покрытие матрицы.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
ctx.window = ctx;
vm.createContext(ctx);
const files = ['js/store.js', 'js/viz.js', 'data/matrix.js', 'data/js.js', 'data/ts.js', 'data/vue.js', 'data/web.js', 'data/tools.js',
  'data/backend.js', 'data/arch.js', 'data/ai.js', 'data/mono.js', 'data/testing.js', 'data/extra.js'];
for (const f of files) vm.runInContext(readFileSync(new URL(f, root), 'utf8'), ctx, { filename: f });

const { topics, questions, blocks, grades } = ctx.FED;
const errors = [];
const ids = new Set();
for (const t of topics) {
  if (ids.has(t.id)) errors.push('дубль темы ' + t.id);
  ids.add(t.id);
  if (!blocks[t.block]) errors.push(`${t.id}: неизвестный блок ${t.block}`);
  const prose = (t.body || '').replace(/<div class="code">[\s\S]*?<\/div>/g, '');
  if (!t.body || /\[object Object\]/.test(prose)) errors.push(`${t.id}: пустой body или артефакт рендера`);
  if (/\$\{/.test(prose.replace(/<code>[^<]*<\/code>/g, '').replace(/<b>[^<]*<\/b>/g, ''))) errors.push(`${t.id}: неподставленный \${ в тексте`);
}
for (const q of questions) {
  if (q.type === 'oral') {
    if (!q.answer || !q.points?.length) errors.push(`${q.id}: устный вопрос без answer/points`);
  } else if (['mcq', 'output'].includes(q.type)) {
    if (!Array.isArray(q.opts) || q.opts.length < 2) errors.push(`${q.id}: мало вариантов`);
    if (!(q.a >= 0 && q.a < q.opts.length)) errors.push(`${q.id}: индекс ответа ${q.a} вне диапазона`);
    if (new Set(q.opts).size !== q.opts.length) errors.push(`${q.id}: повторяющиеся варианты`);
  } else errors.push(`${q.id}: неизвестный тип ${q.type}`);
}

console.log(`Темы: ${topics.length}, вопросы: ${questions.length}`);
const byType = questions.reduce((a, q) => ((a[q.type] = (a[q.type] || 0) + 1), a), {});
console.log('По типам:', JSON.stringify(byType));
for (const [g, gr] of Object.entries(grades)) {
  const row = Object.keys(gr.blocks).map((b) => {
    const n = questions.filter((q) => q.block === b && q.g.includes(g)).length;
    if (n < 3) errors.push(`${gr.t}: в блоке ${b} всего ${n} вопросов`);
    return `${b}:${n}`;
  });
  const sum = Object.values(gr.blocks).reduce((s, b) => s + b.w, 0);
  if (sum !== gr.total) errors.push(`${gr.t}: сумма весов ${sum} ≠ total ${gr.total}`);
  console.log(`${gr.t.padEnd(7)} (вес ${sum}) ${row.join(' ')}`);
}
if (errors.length) { console.error('\nОШИБКИ:\n' + errors.join('\n')); process.exit(1); }
console.log('\nOK');
