// Роутер и экраны приложения.
(function () {
  const V = FED.V, S = FED.store, Q = FED.Quiz;
  const view = document.getElementById('view');
  const titleEl = document.getElementById('pageTitle');
  const backBtn = document.getElementById('backBtn');
  const GR = [['all', 'Все'], ['J', 'Junior'], ['M', 'Middle'], ['S', 'Senior']];

  // ---------- тема ----------
  const applyTheme = () => { const t = S.get().theme; if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
  applyTheme();
  document.getElementById('themeBtn').onclick = () => {
    const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
    S.setTheme(dark ? 'light' : 'dark'); applyTheme();
  };
  backBtn.onclick = () => history.back();

  const gradeChips = () => `<div class="chips">${GR.map(([g, t]) => `<button class="chip ${S.get().grade === g ? 'on' : ''}" data-g="${g}">${t}</button>`).join('')}</div>`;
  const byGrade = (list) => { const g = S.get().grade; return g === 'all' ? list : list.filter((x) => (x.grades || x.g).includes(g)); };
  const badges = (gs) => gs.map((g) => `<span class="badge g-${g}">${g}</span>`).join(' ');
  const blockOrder = Object.keys(FED.blocks);

  // ---------- Учить ----------
  function learn(qs) {
    setTitle('Учить');
    const term = (qs || '').toLowerCase();
    const topics = byGrade(FED.topics).filter((t) => !term || (t.title + ' ' + (t.sub || '') + ' ' + (t.tags || '')).toLowerCase().includes(term));
    const total = byGrade(FED.topics).length, read = byGrade(FED.topics).filter((t) => S.isRead(t.id)).length;
    let html = `<div class="card"><div class="row"><b>Изучено ${read} из ${total}</b><span class="spacer"></span><span class="muted small">${Math.round((read / (total || 1)) * 100)}%</span></div>
      <div class="progress" style="margin-top:8px"><i style="width:${(read / (total || 1)) * 100}%"></i></div></div>
      ${gradeChips()}<input class="search" type="search" placeholder="Поиск темы: closure, CORS, hydration…" value="${V.esc(qs || '')}">`;
    blockOrder.forEach((bid) => {
      const list = topics.filter((t) => t.block === bid);
      if (!list.length) return;
      const b = FED.blocks[bid];
      html += `<div class="block-head"><span class="block-dot" style="background:var(--c${b.c})"></span><h2>${b.icon} ${b.t}</h2></div>`;
      html += list.map((t) => `<a class="topic-item" href="#/topic/${t.id}"><div><div class="ttl">${t.title}</div><div class="sub">${badges(t.grades)} ${t.sub || ''}</div></div>
        <span class="check">${S.isRead(t.id) ? '✅' : '›'}</span></a>`).join('');
    });
    if (!topics.length) html += `<div class="empty">Ничего не найдено</div>`;
    view.innerHTML = html;
    const inp = view.querySelector('.search');
    inp.oninput = () => { const pos = inp.selectionStart; history.replaceState(null, '', '#/learn?' + encodeURIComponent(inp.value)); learn(inp.value); const n = view.querySelector('.search'); n.focus(); n.setSelectionRange(pos, pos); };
    bindChips(() => learn(term));
  }

  function bindChips(rerender) {
    view.querySelectorAll('[data-g]').forEach((c) => { c.onclick = () => { S.setGrade(c.dataset.g); rerender(); }; });
  }

  // ---------- Тема ----------
  function topic(id) {
    const t = FED.topics.find((x) => x.id === id);
    if (!t) { view.innerHTML = '<div class="empty">Тема не найдена</div>'; return; }
    setTitle(t.title, true);
    const b = FED.blocks[t.block];
    const qs = FED.questions.filter((q) => q.topic === id);
    const list = FED.topics.filter((x) => x.block === t.block);
    const idx = list.indexOf(t), next = list[idx + 1];
    view.innerHTML = `<article class="article">
      <div class="muted small">${b.icon} ${b.t} · ${badges(t.grades)}</div>
      <h1 style="font-size:24px;margin:6px 0 4px">${t.title}</h1>
      ${t.matrix ? `<details class="matrix-ref"><summary><b>Что спрашивают по матрице</b></summary><ul>${t.matrix.map((m) => `<li>${m}</li>`).join('')}</ul></details>` : ''}
      ${t.body}
      ${t.say ? `<details class="say" open><summary>🎤 Как ответить на собеседовании</summary>${t.say}</details>` : ''}
    </article>
    <div class="card"><div class="row"><label class="row" style="cursor:pointer"><input type="checkbox" id="readCb" ${S.isRead(id) ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--accent)"> <b>Тема изучена</b></label></div></div>
    ${qs.length ? `<button class="btn primary block" id="testTopic">Проверить себя · ${qs.length} вопр.</button>` : ''}
    ${next ? `<a class="btn block" style="margin-top:8px" href="#/topic/${next.id}">Следующая тема: ${next.title} →</a>` : ''}`;
    V.mount(view);
    view.querySelector('#readCb').onchange = (e) => S.setRead(id, e.target.checked);
    const tb = view.querySelector('#testTopic');
    if (tb) tb.onclick = () => Q.start({ title: t.title, questions: Q.shuffle(qs), back: '#/topic/' + id });
  }

  // ---------- Тесты ----------
  function tests() {
    setTitle('Тесты');
    const all = byGrade(FED.questions);
    const st = S.get().q;
    const wrong = all.filter((q) => st[q.id] && st[q.id].last < 0.6);
    const fresh = all.filter((q) => !st[q.id]);
    const count = (type) => all.filter((q) => q.type === type).length;
    let html = `${gradeChips()}
      <div class="card"><b>Быстрый старт</b><div class="opts" style="margin-top:10px">
        <button class="opt" data-m="rand">🎲 10 случайных вопросов <span class="muted small">из ${all.length}</span></button>
        <button class="opt" data-m="fresh" ${fresh.length ? '' : 'disabled'}>🆕 Ещё не решённые <span class="muted small">${fresh.length}</span></button>
        <button class="opt" data-m="wrong" ${wrong.length ? '' : 'disabled'}>🔁 Работа над ошибками <span class="muted small">${wrong.length}</span></button>
      </div></div>
      <div class="card"><b>По типу</b><div class="opts" style="margin-top:10px">
        <button class="opt" data-m="t:mcq">☑️ Выбор ответа <span class="muted small">${count('mcq')}</span></button>
        <button class="opt" data-m="t:output">💻 Что выведет код? <span class="muted small">${count('output')}</span></button>
        <button class="opt" data-m="t:oral">🗣️ Устные карточки <span class="muted small">${count('oral')}</span></button>
      </div></div>
      <div class="card"><b>По блокам</b><div class="opts" style="margin-top:10px">`;
    blockOrder.forEach((bid) => {
      const qs = all.filter((q) => q.block === bid);
      if (!qs.length) return;
      const done = qs.filter((q) => st[q.id]);
      const acc = done.length ? Math.round((done.reduce((a, q) => a + st[q.id].last, 0) / done.length) * 100) : null;
      html += `<button class="opt" data-m="b:${bid}">${FED.blocks[bid].icon} ${FED.blocks[bid].t} <span class="muted small">${qs.length} вопр.${acc != null ? ` · ${acc}% верно` : ''}</span></button>`;
    });
    html += `</div></div>`;
    view.innerHTML = html;
    bindChips(tests);
    view.querySelectorAll('[data-m]').forEach((btn) => {
      btn.onclick = () => {
        const m = btn.dataset.m;
        let qs, title;
        if (m === 'rand') { qs = Q.shuffle(all).slice(0, 10); title = '10 случайных'; }
        if (m === 'fresh') { qs = Q.shuffle(fresh).slice(0, 15); title = 'Новые вопросы'; }
        if (m === 'wrong') { qs = Q.shuffle(wrong); title = 'Работа над ошибками'; }
        if (m.startsWith('t:')) { const t = m.slice(2); qs = Q.shuffle(all.filter((q) => q.type === t)).slice(0, 15); title = btn.firstChild.textContent.trim(); }
        if (m.startsWith('b:')) { const b = m.slice(2); qs = Q.shuffle(all.filter((q) => q.block === b)); title = FED.blocks[b].t; }
        if (qs && qs.length) Q.start({ title, questions: qs });
      };
    });
  }

  // ---------- Пробное собеседование ----------
  function mock() {
    setTitle('Пробное собеседование');
    const hist = S.get().mocks;
    view.innerHTML = `<div class="card"><p style="margin-top:0">Вопросы берутся из каждого блока матрицы выбранного грейда. Баллы считаются по весам из матрицы, итог сравнивается с порогами подуровней.</p>
      <ul class="small muted"><li>Тестовые вопросы оцениваются автоматически.</li><li>В устных ты сам(а) отмечаешь пункты, которые назвал(а). Будь честен(на): реальный интервьюер строже.</li><li>Обязательные блоки дают по 3 вопроса, необязательные по 2.</li></ul></div>
      ${Object.keys(FED.grades).map((g) => { const gr = FED.grades[g]; return `<button class="btn block ${g === 'M' ? 'primary' : ''}" style="margin-bottom:8px" data-start="${g}">Начать: ${gr.t} <span style="opacity:.75;font-weight:400">· ${Q.buildMock(g).length} вопр. · макс ${gr.total}</span></button>`; }).join('')}
      ${Q.session && Q.session.mode === 'mock' && Q.session.i < Q.session.items.length ? `<a class="btn block" href="#/mock/run">Продолжить начатое (${Q.session.i + 1}/${Q.session.items.length})</a>` : ''}
      <div class="card" style="margin-top:12px"><b>История</b>${hist.length ? hist.map((m) => `<div class="row small" style="padding:6px 0;border-bottom:1px solid var(--border)"><span class="badge g-${m.grade}">${m.grade}</span><span>${new Date(m.at).toLocaleDateString('ru-RU')}</span><span class="spacer"></span><b>${m.total}</b><span class="muted">${m.level}</span></div>`).join('') : '<div class="muted small" style="margin-top:6px">Пока пусто</div>'}</div>`;
    view.querySelectorAll('[data-start]').forEach((b) => {
      b.onclick = () => { const g = b.dataset.start; Q.start({ title: 'Собес · ' + FED.grades[g].t, mode: 'mock', grade: g, questions: Q.buildMock(g), back: '#/mock' }); };
    });
  }

  // ---------- Прогресс ----------
  function progress() {
    setTitle('Прогресс');
    const st = S.get();
    const answered = Object.keys(st.q).length;
    const acc = answered ? Math.round((Object.values(st.q).reduce((a, r) => a + r.last, 0) / answered) * 100) : 0;
    const read = Object.keys(st.read).length;
    let html = `<div class="stat-grid"><div class="stat"><b>${read}/${FED.topics.length}</b><span>тем изучено</span></div>
      <div class="stat"><b>${answered}/${FED.questions.length}</b><span>вопросов решено</span></div><div class="stat"><b>${acc}%</b><span>точность</span></div></div>
      <div class="card" style="margin-top:12px"><b>По блокам</b>`;
    blockOrder.forEach((bid) => {
      const ts = FED.topics.filter((t) => t.block === bid), qs = FED.questions.filter((q) => q.block === bid);
      if (!ts.length) return;
      const r = ts.filter((t) => S.isRead(t.id)).length;
      const done = qs.filter((q) => st.q[q.id]);
      const a = done.length ? Math.round((done.reduce((s, q) => s + st.q[q.id].last, 0) / done.length) * 100) : null;
      html += `<div class="blk-row"><div class="bl"><span>${FED.blocks[bid].icon} ${FED.blocks[bid].t}</span><span class="muted">${r}/${ts.length} тем${a != null ? ` · ${a}%` : ''}</span></div>
        <div class="progress"><i style="width:${(r / ts.length) * 100}%"></i></div></div>`;
    });
    html += `</div>
      <div class="card install-hint"><b>📲 Установка на телефон</b>
        <p><b>iPhone (Safari):</b> «Поделиться» → «На экран «Домой»».<br><b>Android (Chrome):</b> меню ⋮ → «Установить приложение» / «Добавить на главный экран».</p>
        <p class="muted">После первой загрузки всё работает офлайн. Прогресс хранится только на этом устройстве.</p></div>
      <button class="btn block" id="resetBtn">Сбросить прогресс</button><div id="resetConfirm"></div>`;
    view.innerHTML = html;
    view.querySelector('#resetBtn').onclick = () => {
      view.querySelector('#resetConfirm').innerHTML = `<div class="card" style="margin-top:8px"><p style="margin-top:0">Удалить весь прогресс, ответы и историю собеседований? Отменить нельзя.</p>
        <div class="row"><button class="btn" id="rcNo">Отмена</button><button class="btn primary" id="rcYes" style="background:var(--bad);border-color:var(--bad)">Удалить</button></div></div>`;
      view.querySelector('#rcNo').onclick = () => { view.querySelector('#resetConfirm').innerHTML = ''; };
      view.querySelector('#rcYes').onclick = () => { S.reset(); applyTheme(); progress(); };
    };
  }

  // ---------- роутер ----------
  function setTitle(t, back) { titleEl.textContent = t; document.title = t === 'Учить' ? 'FED Prep' : t + ' · FED Prep'; backBtn.hidden = !back; }

  function route() {
    const h = location.hash.slice(1) || '/learn';
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    const tab = parts[0] === 'topic' ? 'learn' : parts[0] === 'quiz' ? 'tests' : parts[0];
    document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
    view.onclick = null;
    if (parts[0] === 'learn') learn(qs ? decodeURIComponent(qs) : '');
    else if (parts[0] === 'topic') topic(parts[1]);
    else if (parts[0] === 'tests') tests();
    else if (parts[0] === 'quiz') { setTitle('Тест', true); Q.render(view); }
    else if (parts[0] === 'mock' && parts[1] === 'run') { setTitle('Собеседование', false); Q.render(view); }
    else if (parts[0] === 'mock') mock();
    else if (parts[0] === 'progress') progress();
    else learn('');
    if (parts[0] !== 'learn') window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
