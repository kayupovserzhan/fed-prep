// Движок тестов: практика (выбор ответа, «что выведет код», устные карточки) и пробное собеседование.
(function () {
  const V = FED.V, esc = V.esc;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const Q = { session: null, lastMock: null };
  FED.Quiz = Q;
  Q.shuffle = shuffle;

  Q.start = (cfg) => {
    Q.session = {
      title: cfg.title, mode: cfg.mode || 'practice', grade: cfg.grade,
      items: cfg.questions.map((q) => ({ q, order: q.opts ? shuffle(q.opts.map((_, i) => i)) : null, score: null, picked: null, revealed: false })),
      i: 0, back: cfg.back || '#/tests',
    };
    location.hash = cfg.mode === 'mock' ? '#/mock/run' : '#/quiz';
  };

  const typeLabel = { mcq: 'Выбор ответа', output: 'Что выведет код?', oral: 'Устный ответ' };

  Q.render = (root) => {
    const s = Q.session;
    if (!s) { root.innerHTML = `<div class="empty">Нет активного теста.<br><br><a class="btn primary" href="#/tests">К тестам</a></div>`; return; }
    if (s.i >= s.items.length) return s.mode === 'mock' ? Q.renderMockResult(root) : Q.renderSummary(root);
    const it = s.items[s.i], q = it.q, b = FED.blocks[q.block];
    const done = s.items.filter((x) => x.score != null).length;
    let html = `<div class="qprog"><div class="row small muted"><span>${s.title}</span><span class="spacer"></span><span>${s.i + 1} / ${s.items.length}</span></div>
      <div class="progress" style="margin-top:6px"><i style="width:${(done / s.items.length) * 100}%"></i></div></div>
      <div class="card"><div class="q-meta"><span>${b.icon} ${b.t}</span><span>·</span><span>${typeLabel[q.type]}</span>${q.g.map((g) => `<span class="badge g-${g}">${g}</span>`).join('')}</div>
      <div class="q-text">${q.q}</div>${q.code ? V.code(q.code, { lang: q.lang }) : ''}`;

    if (q.type === 'oral') {
      if (!it.revealed) {
        html += `<p class="muted small">Ответь вслух так, как ответил(а) бы интервьюеру. Потом открой эталон и честно отметь, что упомянул(а).</p>
          <button class="btn primary block" data-a="reveal">Показать эталонный ответ</button>`;
      } else {
        html += `<div class="explain">${q.answer}</div>
          <p class="small" style="margin:14px 0 0"><b>Что я упомянул(а):</b></p>
          <ul class="points">${q.points.map((p, k) => `<li><input type="checkbox" id="pt${k}" ${it.checks && it.checks[k] ? 'checked' : ''}><label for="pt${k}">${p}</label></li>`).join('')}</ul>
          <div class="qbar"><button class="btn primary" data-a="rate">Оценить и дальше →</button></div>`;
      }
    } else {
      html += `<div class="opts">${it.order.map((oi) => {
        let cls = q.type === 'output' ? 'opt mono' : 'opt';
        if (it.picked != null) { if (oi === q.a) cls += ' right'; else if (oi === it.picked) cls += ' wrong'; }
        return `<button class="${cls}" data-o="${oi}" ${it.picked != null ? 'disabled' : ''}>${esc(q.opts[oi])}</button>`;
      }).join('')}</div>`;
      if (it.picked != null) {
        html += `<div class="explain">${it.picked === q.a ? '✅ <b>Верно.</b> ' : '❌ <b>Неверно.</b> '}${q.ex || ''}</div>
          <div class="qbar"><button class="btn primary" data-a="next">Дальше →</button></div>`;
      }
    }
    html += `</div><div class="row"><button class="btn" data-a="prev" ${s.i === 0 ? 'disabled' : ''}>← Назад</button><span class="spacer"></span>
      <a class="btn" href="#/topic/${q.topic}">Открыть тему</a><button class="btn" data-a="finish">Завершить</button></div>`;
    root.innerHTML = html;
    V.mount(root);

    root.onclick = (e) => {
      const o = e.target.closest('[data-o]');
      if (o && it.picked == null) {
        it.picked = +o.dataset.o; it.score = it.picked === q.a ? 1 : 0;
        if (s.mode !== 'mock') FED.store.answer(q.id, it.score);
        return Q.render(root);
      }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      const act = a.dataset.a;
      if (act === 'reveal') { it.revealed = true; return Q.render(root); }
      if (act === 'rate') {
        it.checks = [...root.querySelectorAll('.points input')].map((x) => x.checked);
        const n = it.checks.filter(Boolean).length;
        it.score = q.points.length ? n / q.points.length : 0;
        if (s.mode !== 'mock') FED.store.answer(q.id, it.score);
        s.i++; return Q.render(root);
      }
      if (act === 'next') { s.i++; return Q.render(root); }
      if (act === 'prev') { s.i = Math.max(0, s.i - 1); return Q.render(root); }
      if (act === 'finish') { s.i = s.items.length; return Q.render(root); }
    };
    window.scrollTo(0, 0);
  };

  Q.renderSummary = (root) => {
    const s = Q.session;
    const answered = s.items.filter((x) => x.score != null);
    const pct = answered.length ? Math.round((answered.reduce((a, x) => a + x.score, 0) / answered.length) * 100) : 0;
    const weak = [...new Set(answered.filter((x) => x.score < 0.6).map((x) => x.q.topic))];
    root.innerHTML = `<div class="card result-big"><div class="muted">${s.title}</div><div class="num">${pct}%</div>
      <div class="muted small">отвечено ${answered.length} из ${s.items.length}</div></div>
      ${weak.length ? `<div class="card"><b>Стоит повторить:</b><div style="margin-top:8px">${weak.map((id) => {
        const t = FED.topics.find((x) => x.id === id);
        return `<a class="topic-item" href="#/topic/${id}"><div><div class="ttl">${t.title}</div><div class="sub">${FED.blocks[t.block].t}</div></div><span class="check">→</span></a>`;
      }).join('')}</div></div>` : ''}
      <div class="card"><b>Ответы</b>${s.items.map((x, k) => `<div class="row small" style="padding:6px 0;border-bottom:1px solid var(--border)">
        <span>${x.score == null ? '⏭️' : x.score >= 0.99 ? '✅' : x.score > 0 ? '🟡' : '❌'}</span><span style="flex:1">${x.q.q.replace(/<[^>]+>/g, '')}</span><button class="btn" data-r="${k}">↺</button></div>`).join('')}</div>
      <a class="btn primary block" href="${s.back}">Готово</a>`;
    root.onclick = (e) => {
      const r = e.target.closest('[data-r]');
      if (r) { s.i = +r.dataset.r; const it = s.items[s.i]; it.picked = null; it.score = null; it.revealed = false; Q.render(root); }
    };
  };

  // ---------- пробное собеседование ----------
  Q.buildMock = (G) => {
    const grade = FED.grades[G], picked = [];
    Object.keys(grade.blocks).forEach((bid) => {
      const cfg = grade.blocks[bid];
      const pool = FED.questions.filter((q) => q.block === bid && q.g.includes(G));
      const n = cfg.req || cfg.from ? 3 : 2;
      const orals = shuffle(pool.filter((q) => q.type === 'oral'));
      const tests = shuffle(pool.filter((q) => q.type !== 'oral'));
      const sel = [];
      if (orals.length) sel.push(orals.shift());
      const rest = shuffle(tests.concat(orals));
      while (sel.length < n && rest.length) sel.push(rest.shift());
      picked.push(...sel);
    });
    return picked;
  };

  Q.scoreMock = (G, items) => {
    const grade = FED.grades[G];
    const res = { blocks: [], total: 0, failedMins: [] };
    Object.keys(grade.blocks).forEach((bid) => {
      const cfg = grade.blocks[bid];
      const its = items.filter((x) => x.q.block === bid);
      const frac = its.length ? its.reduce((a, x) => a + (x.score || 0), 0) / its.length : 0;
      const pts = Math.round(frac * cfg.w * 10) / 10;
      res.blocks.push({ bid, w: cfg.w, min: cfg.min, req: cfg.req, from: cfg.from, pts, n: its.length });
      res.total += pts;
      if (cfg.req && pts < cfg.min) res.failedMins.push(bid);
    });
    res.total = Math.round(res.total * 10) / 10;
    let lvl = -1;
    grade.levels.forEach((l, i) => { if (res.total >= l.s) lvl = i; });
    // Architecture обязательна с Middle 3
    const arch = res.blocks.find((b) => b.from);
    if (arch && lvl >= 2 && arch.pts < arch.min) { lvl = 1; res.archCap = true; }
    res.level = lvl >= 0 ? grade.levels[lvl].t : 'ниже ' + grade.levels[0].t;
    return res;
  };

  Q.renderMockResult = (root) => {
    const s = Q.session, G = s.grade, grade = FED.grades[G];
    if (!s.saved) {
      s.result = Q.scoreMock(G, s.items);
      s.items.forEach((x) => { if (x.score != null) FED.store.answer(x.q.id, x.score); });
      FED.store.addMock({ grade: G, total: s.result.total, level: s.result.level, at: Date.now() });
      s.saved = true;
    }
    const r = s.result;
    const cols = ['var(--c3)', 'var(--c5)', 'var(--c2)', 'var(--c1)', 'var(--c4)'];
    const bounds = [0, ...grade.levels.map((l) => l.s), grade.total];
    const thr = bounds.slice(0, -1).map((b, i) => {
      const w = ((bounds[i + 1] - b) / grade.total) * 100;
      const label = i === 0 ? '—' : grade.levels[i - 1].t.replace(' – ', '–');
      return `<div style="width:${w}%;background:${cols[i]}" title="${label}">${w > 9 ? label : ''}</div>`;
    }).join('');
    root.innerHTML = `<div class="card result-big"><div class="muted">Пробное собеседование · ${grade.t}</div>
      <div class="num">${r.total} <span class="muted" style="font-size:20px">/ ${grade.total}</span></div><div class="lvl">${r.level}</div>
      <div class="thr">${thr}<div class="marker" style="left:${Math.min(100, (r.total / grade.total) * 100)}%"></div></div>
      <div class="muted small" style="margin-top:6px">пороги: ${grade.levels.map((l) => `${l.t} ${l.s}+`).join(' · ')}</div></div>
      ${r.failedMins.length ? V.callout('warn', 'Не набран минимум по обязательным блокам', r.failedMins.map((b) => FED.blocks[b].t).join(', ') + '. В матрице не прописано, что происходит в этом случае, — скорее всего, это красный флаг для интервьюера.') : ''}
      ${r.archCap ? V.callout('warn', 'Architecture', 'Для Middle 3 блок Architecture обязателен, а минимум не набран — уровень ограничен Middle 2.') : ''}
      <div class="card"><b>По блокам</b> <span class="muted small">(черта — минимальный балл)</span>
      ${r.blocks.map((b) => `<div class="blk-row"><div class="bl"><span>${FED.blocks[b.bid].icon} ${FED.blocks[b.bid].t}${b.req ? '' : b.from ? ` <span class="muted">(обяз. с ${b.from})</span>` : ' <span class="muted">(необяз.)</span>'}</span><b>${b.pts} / ${b.w}</b></div>
        <div class="blk-bar"><i class="${b.pts < b.min ? 'low' : ''}" style="width:${(b.pts / b.w) * 100}%"></i>${b.min ? `<em style="left:${(b.min / b.w) * 100}%"></em>` : ''}</div></div>`).join('')}</div>
      <div class="row"><a class="btn" href="#/mock">Ещё раз</a><span class="spacer"></span><button class="btn" data-a="review">Разбор ответов</button></div>`;
    root.onclick = (e) => {
      if (e.target.closest('[data-a="review"]')) { s.mode = 'review'; s.back = '#/mock'; Q.renderSummary(root); }
    };
  };
})();
