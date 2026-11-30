// Локальное хранилище прогресса. Всё живёт только на устройстве.
window.FED = { topics: [], questions: [], blocks: {}, grades: {} };

FED.store = (function () {
  const KEY = 'fedprep.v1';
  const empty = () => ({ read: {}, q: {}, mocks: [], theme: null, grade: 'all' });
  let state = empty();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(empty(), JSON.parse(raw));
  } catch (e) { /* приватный режим / нет доступа — работаем в памяти */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  return {
    get: () => state,
    setRead(id, val) { if (val) state.read[id] = Date.now(); else delete state.read[id]; save(); },
    isRead: (id) => !!state.read[id],
    // score: 0..1 (для устных — доля отмеченных пунктов)
    answer(id, score) {
      const r = state.q[id] || { n: 0, sum: 0, last: 0 };
      r.n += 1; r.sum += score; r.last = score; r.at = Date.now();
      state.q[id] = r; save();
    },
    qStat: (id) => state.q[id],
    addMock(m) { state.mocks.unshift(m); state.mocks = state.mocks.slice(0, 30); save(); },
    setTheme(t) { state.theme = t; save(); },
    setGrade(g) { state.grade = g; save(); },
    reset() { state = empty(); save(); },
  };
})();
