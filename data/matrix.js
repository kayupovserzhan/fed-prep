// Структура матрицы грейдов FED: блоки, веса, минимальные баллы, пороги.
// Источник: «Матрица грейдов - FED.xlsx». Итог Junior исправлен: в файле 65, фактическая сумма весов = 69.

FED.blocks = {
  js:      { t: 'JavaScript Core', icon: '🟨', c: 5 },
  ts:      { t: 'TypeScript', icon: '🔷', c: 1 },
  vue:     { t: 'Vue / Nuxt', icon: '🟩', c: 2 },
  web:     { t: 'Web Core', icon: '🌐', c: 6 },
  tools:   { t: 'Libraries & Tools', icon: '🛠️', c: 3 },
  backend: { t: 'Backend & DB', icon: '🗄️', c: 4 },
  arch:    { t: 'Architecture', icon: '🏛️', c: 1 },
  ai:      { t: 'AI', icon: '🤖', c: 4 },
  mono:    { t: 'Packages / Monorepo', icon: '📦', c: 3 },
  testing: { t: 'Testing', icon: '🧪', c: 2 },
  extra:   { t: 'Вне матрицы: HTML / CSS / a11y', icon: '🎨', c: 5, extra: true },
};

// w — вес блока, min — минимальный балл, req — обязательный блок, from — обязателен начиная с подуровня
FED.grades = {
  J: {
    t: 'Junior', total: 69,
    blocks: {
      js: { w: 20, min: 12, req: true }, ts: { w: 10, min: 6, req: true }, vue: { w: 20, min: 12, req: true }, web: { w: 5, min: 2, req: true },
      tools: { w: 5, min: 2 }, ai: { w: 2, min: 0 }, testing: { w: 3, min: 0 }, backend: { w: 4, min: 2 },
    },
    levels: [{ t: 'Junior 1', s: 15 }, { t: 'Junior 2', s: 25 }, { t: 'Junior 3', s: 45 }, { t: 'Junior 3 – Middle 1', s: 50 }],
  },
  M: {
    t: 'Middle', total: 90,
    blocks: {
      js: { w: 15, min: 8, req: true }, ts: { w: 10, min: 5, req: true }, vue: { w: 20, min: 10, req: true }, web: { w: 10, min: 5, req: true },
      tools: { w: 5, min: 2, req: true }, backend: { w: 5, min: 2, req: true }, arch: { w: 10, min: 5, from: 'Middle 3' },
      ai: { w: 5, min: 2 }, mono: { w: 5, min: 2 }, testing: { w: 5, min: 2 },
    },
    levels: [{ t: 'Middle 1', s: 35 }, { t: 'Middle 2', s: 50 }, { t: 'Middle 3', s: 65 }, { t: 'Middle 3 – Senior 1', s: 75 }],
  },
  S: {
    t: 'Senior', total: 100,
    blocks: {
      js: { w: 15, min: 9, req: true }, ts: { w: 10, min: 6, req: true }, vue: { w: 20, min: 12, req: true }, web: { w: 10, min: 6, req: true },
      tools: { w: 5, min: 3, req: true }, backend: { w: 5, min: 3, req: true }, arch: { w: 15, min: 9, req: true },
      ai: { w: 5, min: 0 }, mono: { w: 5, min: 0 }, testing: { w: 10, min: 0 },
    },
    levels: [{ t: 'Senior 1', s: 70 }, { t: 'Senior 2', s: 80 }, { t: 'Senior 3', s: 90 }, { t: 'Senior 3 – Expert 1', s: 95 }],
  },
};

// Регистрация контента. Вопросы наследуют block/grades темы, если не заданы явно.
FED.add = function (topic, questions) {
  FED.topics.push(topic);
  (questions || []).forEach((q, i) => {
    FED.questions.push(Object.assign({ id: topic.id + '-' + (i + 1), topic: topic.id, block: topic.block, g: topic.grades }, q));
  });
};
