// Визуальные хелперы: возвращают HTML-строки для статей + интерактивные виджеты.
(function () {
  const V = {};
  FED.V = V;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  V.esc = esc;
  const cap = (html, c) => `<figure class="viz">${html}${c ? `<figcaption class="viz-cap">${c}</figcaption>` : ''}</figure>`;
  const col = (c) => `col-${c == null ? 0 : c}`;
  const cv = (c) => (c ? `var(--c${c})` : 'var(--muted)');
  const cs = (c) => (c ? `var(--c${c}s)` : 'var(--surface-2)');

  // ---------- подсветка кода ----------
  const KW = new Set(('const let var function return if else for while do switch case break continue new class extends super this ' +
    'typeof instanceof in of await async yield import export from default try catch finally throw null undefined true false void ' +
    'delete interface type enum implements keyof readonly as satisfies infer never unknown any string number boolean symbol bigint ' +
    'object public private protected static declare module namespace is asserts').split(' '));
  const SQLKW = new Set(('SELECT FROM WHERE JOIN LEFT RIGHT FULL OUTER INNER ON GROUP BY ORDER LIMIT OFFSET AS COUNT SUM AVG INSERT INTO VALUES ' +
    'UPDATE SET DELETE CREATE TABLE INDEX PRIMARY KEY FOREIGN REFERENCES AND OR NOT NULL HAVING DESC ASC IN LIKE DISTINCT INT TEXT').split(' '));

  function hlFragment(src, lang) {
    const parts = [
      '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|<!--[\\s\\S]*?-->' + (lang === 'sql' ? '|--[^\\n]*' : '') + (lang === 'sh' ? '|#[^\\n]*' : '') + ')',
      '(\'(?:\\\\.|[^\'\\\\\\n])*\'|"(?:\\\\.|[^"\\\\\\n])*"|`(?:\\\\.|[^`\\\\])*`)',
      '(\\b\\d+(?:\\.\\d+)?\\b)',
      '([A-Za-z_$][\\w$-]*)(?=\\s*\\()',
      '([A-Za-z_$][\\w$]*)',
    ];
    const re = new RegExp(parts.join('|'), 'g');
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      const [tok, com, str, num, fn, id] = m;
      if (com) out += `<span class="tk-com">${esc(com)}</span>`;
      else if (str) out += `<span class="tk-str">${esc(str)}</span>`;
      else if (num) out += `<span class="tk-num">${num}</span>`;
      else if (fn) out += KW.has(fn) ? `<span class="tk-kw">${fn}</span>` : `<span class="tk-fn">${esc(fn)}</span>`;
      else if (id) out += (KW.has(id) && lang !== 'sql') || SQLKW.has(id) ? `<span class="tk-kw">${id}</span>` : esc(id);
      else out += esc(tok);
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  const trimCode = (src) => {
    const lines = String(src).replace(/^\n+|\s+$/g, '').split('\n');
    const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(ind)).join('\n');
  };
  V.trimCode = trimCode;

  // opts: { lang, label, hl: номер строки (1-based) для подсветки }
  V.code = (src, opts = {}) => {
    const code = trimCode(src);
    let body;
    if (opts.hl) {
      body = code.split('\n').map((l, i) => (i + 1 === opts.hl ? `<span class="hl-line">${hlFragment(l, opts.lang) || ' '}</span>` : hlFragment(l, opts.lang))).join('\n');
    } else body = hlFragment(code, opts.lang);
    return `<div class="code">${opts.label ? `<span class="lbl">${esc(opts.label)}</span>` : ''}<pre><code>${body}</code></pre></div>`;
  };
  V.hl = hlFragment;

  V.versus = (bad, good, o = {}) => `<div class="versus">
    <div class="bad"><div class="vlabel">✗ ${o.bad || 'Плохо'}</div>${V.code(bad, { lang: o.lang })}</div>
    <div class="good"><div class="vlabel">✓ ${o.good || 'Хорошо'}</div>${V.code(good, { lang: o.lang })}</div></div>`;

  V.callout = (kind, title, html) => `<div class="callout ${kind}"><b>${title}</b>${html}</div>`;

  // ---------- блоки-схемы ----------
  // steps: [{t, d, c}]
  V.flow = (steps, o = {}) => {
    const arrow = o.v ? '↓' : '→';
    const html = `<div class="flow ${o.v ? 'v' : ''}">` + steps.map((s, i) =>
      (i ? `<div class="arr">${s.a || arrow}</div>` : '') +
      `<div class="step ${col(s.c)}"><b>${s.t}</b>${s.d ? `<span>${s.d}</span>` : ''}</div>`).join('') + '</div>';
    return cap(html, o.cap);
  };

  // node: {label, c, vars:[], children:[]}
  V.nest = (node, o = {}) => {
    const r = (n) => `<div class="nest" style="border-color:${cv(n.c)};background:${cs(n.c)}">
      <div class="nl" style="color:${cv(n.c)}">${n.label}</div>
      ${n.vars && n.vars.length ? `<div class="vars">${n.vars.map((v) => `<span class="var">${v}</span>`).join('')}</div>` : ''}
      ${(n.children || []).map(r).join('')}</div>`;
    return cap(r(node), o.cap);
  };

  // links: [{t, props, c}]
  V.chain = (links, o = {}) => cap(`<div class="chain">` + links.map((l, i) =>
    (i ? `<div class="down">↓ ${o.arrow || '[[Prototype]]'}</div>` : '') +
    `<div class="link ${col(l.c)}"><b>${l.t}</b>${l.props ? `<div class="props">${l.props}</div>` : ''}</div>`).join('') + '</div>', o.cap);

  V.layers = (items, o = {}) => cap(`<div class="layers">` + items.map((l) =>
    `<div class="layer ${col(l.c)}"><b>${l.t}</b><span>${l.d || ''}</span></div>`).join('') + '</div>', o.cap);

  V.pyramid = (levels, o = {}) => cap(`<div class="pyramid">` + levels.map((l, i) =>
    `<div class="lvl ${col(l.c)}" style="width:${l.w || 30 + i * 22}%"><b>${l.t}</b>${l.d ? `<span>${l.d}</span>` : ''}</div>`).join('') + '</div>', o.cap);

  V.table = (head, rows, o = {}) => {
    const cell = (c) => {
      if (c === '✓' || c === true) return '<td class="y">✓</td>';
      if (c === '✗' || c === false) return '<td class="n">✗</td>';
      return `<td>${c}</td>`;
    };
    return cap(`<div class="scroll-x"><table class="tbl"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>` +
      rows.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('') + '</tbody></table></div>', o.cap);
  };

  V.tiles = (items, o = {}) => cap(`<div class="tiles">` + items.map((t) =>
    `<div class="tile ${col(t.c)}"><div class="big">${t.big}</div><div class="sm">${t.sm || ''}</div></div>`).join('') + '</div>', o.cap);

  // ---------- SVG: диаграмма последовательности ----------
  // actors: [{t, c}], msgs: [{f, to, t, dash}] | [{note, at, span}]
  // Перенос текста по словам под ширину (px) при ~6.4px на символ (12px шрифт)
  const wrap = (text, px, cw = 6.4) => {
    const max = Math.max(8, Math.floor(px / cw));
    const words = String(text).split(' ');
    const lines = [];
    let cur = '';
    words.forEach((w) => {
      if (!cur) cur = w;
      else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  };
  const tspans = (lines, x, y, lh = 14) => lines.map((l, i) => `<tspan x="${x}" y="${y + i * lh}">${esc(l)}</tspan>`).join('');

  V.seq = (actors, msgs, o = {}) => {
    const n = actors.length, W = n === 1 ? 300 : Math.max(330, n * 135), top = 50, boxW = 122;
    const xs = actors.map((_, i) => (n === 1 ? W / 2 : boxW / 2 + 6 + i * ((W - boxW - 12) / (n - 1))));
    const id = 'ah' + Math.random().toString(36).slice(2, 7);
    let y = top, body = '';
    msgs.forEach((m) => {
      if (m.note != null) {
        const a = xs[m.at], b = xs[m.span != null ? m.span : m.at];
        let x1 = Math.max(4, Math.min(a, b) - boxW / 2), x2 = Math.min(W - 4, Math.max(a, b) + boxW / 2);
        const minW = Math.min(W - 8, 220);
        if (x2 - x1 < minW) { if (a < W / 2) x2 = Math.min(W - 4, x1 + minW); else x1 = Math.max(4, x2 - minW); }
        const lines = wrap(m.note, x2 - x1 - 12);
        const h = 12 + lines.length * 14;
        body += `<rect x="${x1}" y="${y + 4}" width="${x2 - x1}" height="${h}" rx="6" style="fill:var(--warn-soft);stroke:var(--warn)"/>`;
        body += `<text text-anchor="middle" font-size="12">${tspans(lines, (x1 + x2) / 2, y + 20)}</text>`;
        y += h + 10;
        return;
      }
      const x1 = xs[m.f], x2 = xs[m.to];
      const span = Math.max(Math.abs(x2 - x1) - 8, 110);
      const lines = wrap(m.t, span);
      const ly = y + 16;
      const lineY = ly + lines.length * 14 - 4;
      const stroke = m.c ? cv(m.c) : 'var(--text)';
      body += `<text text-anchor="middle" font-size="12" ${m.c ? `style="fill:${stroke}"` : ''}>${tspans(lines, Math.min(W - span / 2 - 2, Math.max(span / 2 + 2, (x1 + x2) / 2)), ly)}</text>`;
      body += `<line x1="${x1}" y1="${lineY}" x2="${x2 + (x2 > x1 ? -2 : 2)}" y2="${lineY}" style="stroke:${stroke};stroke-width:1.6" ${m.dash ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#${id})"/>`;
      y = lineY + 10;
    });
    const H = y + 10;
    let s = `<svg class="diagram" viewBox="0 0 ${W} ${H}" style="min-width:${Math.min(W, 300)}px;max-width:${W * 1.5}px" role="img">
      <defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" style="fill:var(--text)"/></marker></defs>`;
    actors.forEach((a, i) => {
      s += `<line x1="${xs[i]}" y1="38" x2="${xs[i]}" y2="${H - 4}" style="stroke:var(--border);stroke-width:2" stroke-dasharray="4 4"/>`;
      s += `<rect x="${xs[i] - boxW / 2}" y="6" width="${boxW}" height="32" rx="9" style="fill:${cs(a.c)};stroke:${cv(a.c)};stroke-width:1.5"/>`;
      s += `<text x="${xs[i]}" y="27" text-anchor="middle" font-size="12.5" font-weight="700">${esc(a.t)}</text>`;
    });
    return cap(`<div class="scroll-x">${s}${body}</svg></div>`, o.cap);
  };

  // ---------- SVG: таймлайн ----------
  // {lanes:[{t, bars:[{s,e,t,c}]}], max, marks:[{x,t,c}], unit}
  V.timeline = (cfg, o = {}) => {
    const labelW = Math.min(cfg.labelW || 96, 98), W = 400, laneH = 36, top = 18 + ((cfg.marks || []).length > 1 ? 12 : 0);
    const H = top + cfg.lanes.length * laneH + 28;
    const sc = (W - labelW - 10) / cfg.max;
    const fit = (t, w, cw) => { const max = Math.floor((w - 6) / cw); return t.length <= max ? t : max >= 3 ? t.slice(0, max - 1) + '…' : ''; };
    let s = `<svg class="diagram" viewBox="0 0 ${W} ${H}" style="min-width:320px;max-width:${W * 1.6}px">`;
    cfg.lanes.forEach((l, i) => {
      const y = top + i * laneH;
      s += `<text x="4" y="${y + 22}" font-size="12" font-weight="600">${esc(fit(l.t, labelW, 6.6))}</text>`;
      (l.bars || []).forEach((b) => {
        const x = labelW + b.s * sc, w = Math.max(4, (b.e - b.s) * sc);
        s += `<rect x="${x}" y="${y + 4}" width="${w}" height="${laneH - 8}" rx="6" style="fill:${cs(b.c)};stroke:${cv(b.c)};stroke-width:1.5"><title>${esc(b.t || '')}</title></rect>`;
        const label = b.t ? fit(b.t, w, 6.3) : '';
        if (label) s += `<text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" font-size="11.5">${esc(label)}</text>`;
      });
    });
    const axisY = top + cfg.lanes.length * laneH + 4;
    s += `<line x1="${labelW}" y1="${axisY}" x2="${W - 8}" y2="${axisY}" style="stroke:var(--border);stroke-width:1.5"/>`;
    for (let t = 0; t <= cfg.max; t += cfg.step || 1) {
      const last = t + (cfg.step || 1) > cfg.max;
      s += `<text x="${labelW + t * sc}" y="${axisY + 16}" text-anchor="${last ? 'end' : 'middle'}" font-size="11" class="muted-t">${t}${cfg.unit || ''}</text>`;
    }
    (cfg.marks || []).forEach((m, k) => {
      const x = labelW + m.x * sc;
      s += `<line x1="${x}" y1="${top - 4}" x2="${x}" y2="${axisY}" style="stroke:${cv(m.c)};stroke-width:2" stroke-dasharray="4 3"/>`;
      if (m.t) {
        const right = x > W * 0.62;
        s += `<text x="${right ? x - 4 : x + 4}" y="${10 + k * 12}" text-anchor="${right ? 'end' : 'start'}" font-size="11.5" style="fill:${cv(m.c)}" font-weight="700">${esc(m.t)}</text>`;
      }
    });
    return cap(`<div class="scroll-x">${s}</svg></div>`, o.cap);
  };

  // ---------- SVG: стек и куча (value vs reference) ----------
  // {stack:[{n, v, ref}], heap:[{t, c}]}
  V.mem = (cfg, o = {}) => {
    const W = 380, rowH = 38, top = 34;
    const hH = 46;
    const H = Math.max(top + cfg.stack.length * rowH, top + cfg.heap.length * (hH + 12)) + 12;
    const id = 'mh' + Math.random().toString(36).slice(2, 7);
    const mono = 'font-family="ui-monospace,Menlo,Consolas,monospace"';
    let s = `<svg class="diagram" viewBox="0 0 ${W} ${H}" style="min-width:320px;max-width:${W * 1.6}px">
      <defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" style="fill:var(--c1)"/></marker></defs>
      <text x="4" y="20" font-size="12" font-weight="700" class="muted-t">STACK</text>
      <text x="236" y="20" font-size="12" font-weight="700" class="muted-t">HEAP</text>`;
    cfg.stack.forEach((v, i) => {
      const y = top + i * rowH;
      s += `<rect x="4" y="${y}" width="64" height="${rowH - 6}" rx="6" style="fill:var(--surface-2);stroke:var(--border)"/>`;
      s += `<text x="36" y="${y + 21}" text-anchor="middle" font-size="12.5" ${mono}>${esc(v.n)}</text>`;
      s += `<rect x="72" y="${y}" width="96" height="${rowH - 6}" rx="6" style="fill:${v.ref != null ? 'var(--c1s)' : 'var(--c2s)'};stroke:${v.ref != null ? 'var(--c1)' : 'var(--c2)'}"/>`;
      s += `<text x="120" y="${y + 21}" text-anchor="middle" font-size="12" ${mono}>${esc(v.ref != null ? '→ #' + (v.ref + 1) : v.v)}</text>`;
    });
    cfg.heap.forEach((h, j) => {
      const y = top + j * (hH + 12);
      s += `<rect x="236" y="${y}" width="140" height="${hH}" rx="8" style="fill:${cs(h.c || 1)};stroke:${cv(h.c || 1)};stroke-width:1.5"/>`;
      s += `<text x="243" y="${y + 13}" font-size="10" class="muted-t">#${j + 1}</text>`;
      s += `<text x="306" y="${y + 30}" text-anchor="middle" font-size="11.5" ${mono}>${esc(h.t)}</text>`;
    });
    cfg.stack.forEach((v, i) => {
      if (v.ref == null) return;
      const y1 = top + i * rowH + (rowH - 6) / 2, y2 = top + v.ref * (hH + 12) + hH / 2;
      s += `<path d="M168,${y1} C205,${y1} 200,${y2} 234,${y2}" style="fill:none;stroke:var(--c1);stroke-width:1.8" marker-end="url(#${id})"/>`;
    });
    return cap(`<div class="scroll-x">${s}</svg></div>`, o.cap);
  };

  // ---------- SVG: граф git ----------
  // {lanes:[{t,c}], commits:[{id, lane, x, parents:[], t}]}
  V.git = (cfg, o = {}) => {
    const labelW = 86, xStep = 62, laneH = 46, top = 22;
    const maxX = Math.max(...cfg.commits.map((c) => c.x));
    const W = labelW + (maxX + 1) * xStep + 20, H = top + cfg.lanes.length * laneH + 6;
    const pos = {};
    cfg.commits.forEach((c) => { pos[c.id] = { x: labelW + c.x * xStep + 16, y: top + c.lane * laneH + 10, c: cfg.lanes[c.lane].c }; });
    let s = `<svg class="diagram" viewBox="0 0 ${W} ${H}" style="min-width:${Math.min(W, 340)}px;max-width:${W * 1.5}px">`;
    cfg.lanes.forEach((l, i) => {
      s += `<text x="4" y="${top + i * laneH + 14}" font-size="12.5" font-weight="700" style="fill:${cv(l.c)}">${esc(l.t)}</text>`;
    });
    cfg.commits.forEach((c) => (c.parents || []).forEach((p) => {
      const a = pos[p], b = pos[c.id];
      const d = a.y === b.y ? `M${a.x},${a.y} L${b.x},${b.y}` : `M${a.x},${a.y} C${a.x + 30},${a.y} ${b.x - 30},${b.y} ${b.x},${b.y}`;
      s += `<path d="${d}" style="fill:none;stroke:${cv(a.y === b.y ? b.c : (c.lane === 0 ? a.c : b.c))};stroke-width:2.5" ${c.dash ? 'stroke-dasharray="5 4"' : ''}/>`;
    }));
    cfg.commits.forEach((c) => {
      const p = pos[c.id];
      s += `<circle cx="${p.x}" cy="${p.y}" r="9" style="fill:${c.ghost ? 'var(--surface)' : cv(p.c)};stroke:${cv(p.c)};stroke-width:2" ${c.ghost ? 'stroke-dasharray="3 2"' : ''}/>`;
      if (c.t) s += `<text x="${p.x}" y="${p.y + 25}" text-anchor="middle" font-size="11" class="muted-t">${esc(c.t)}</text>`;
    });
    return cap(`<div class="scroll-x">${s}</svg></div>`, o.cap);
  };

  // ---------- интерактивные виджеты ----------
  const reg = {};
  let wid = 0;
  V.w = (name, cfg) => { const k = 'w' + (++wid); reg[k] = cfg || {}; return `<div data-w="${name}" data-k="${k}"></div>`; };
  V.mount = (root) => root.querySelectorAll('[data-w]').forEach((el) => {
    const fn = W[el.dataset.w];
    if (fn) fn(el, reg[el.dataset.k] || {});
  });

  const W = {};

  // Пошаговый проигрыватель: {title, code, lang, panels:[{t,c}], frames:[{line, p:[[..],..], note}]}
  W.stepper = (el, cfg) => {
    let i = 0;
    el.className = 'stepper';
    const render = () => {
      const f = cfg.frames[i];
      el.innerHTML = `<div class="st-head">▶ ${cfg.title || 'Пошагово'}</div>
        ${cfg.code ? V.code(cfg.code, { lang: cfg.lang, hl: f.line }) : ''}
        <div class="panels">${cfg.panels.map((p, k) => `<div class="panel" style="border-color:${cv(p.c)};background:${cs(p.c)}">
          <h4 style="color:${cv(p.c)}">${p.t}</h4>${((f.p && f.p[k]) || []).map((x) => `<div class="item">${esc(x)}</div>`).join('')}</div>`).join('')}</div>
        <div class="note">${f.note || ''}</div>
        <div class="ctrl"><button class="btn" data-a="reset" aria-label="Сначала">⟲</button>
          <button class="btn" data-a="prev" ${i === 0 ? 'disabled' : ''}>← Назад</button>
          <button class="btn primary" data-a="next" ${i === cfg.frames.length - 1 ? 'disabled' : ''}>Шаг →</button>
          <span class="count">${i + 1} / ${cfg.frames.length}</span></div>`;
    };
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'next' && i < cfg.frames.length - 1) i++;
      if (a.dataset.a === 'prev' && i > 0) i--;
      if (a.dataset.a === 'reset') i = 0;
      render();
    });
    render();
  };

  // Flexbox-песочница
  W.flex = (el) => {
    el.className = 'pg';
    const opts = {
      'flex-direction': ['row', 'column', 'row-reverse', 'column-reverse'],
      'justify-content': ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
      'align-items': ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'],
      'flex-wrap': ['nowrap', 'wrap'],
      gap: ['0', '8px', '16px'],
    };
    const st = { 'flex-direction': 'row', 'justify-content': 'flex-start', 'align-items': 'stretch', 'flex-wrap': 'nowrap', gap: '8px' };
    el.innerHTML = `<b>🧪 Flexbox-песочница</b> <span class="muted small">меняй свойства контейнера</span>
      <div class="grid2">${Object.keys(opts).map((k) => `<div><label>${k}</label><select data-k="${k}">${opts[k].map((v) => `<option ${st[k] === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`).join('')}
      <div><label>кол-во элементов</label><select data-n><option>3</option><option selected>5</option><option>8</option></select></div></div>
      <div class="flex-stage"></div><div class="out"></div>`;
    const stage = el.querySelector('.flex-stage'), out = el.querySelector('.out');
    let n = 5;
    const render = () => {
      stage.style.display = 'flex';
      Object.keys(st).forEach((k) => stage.style.setProperty(k, st[k]));
      stage.innerHTML = Array.from({ length: n }, (_, i) => `<div class="fi">${i + 1}</div>`).join('');
      out.textContent = '.container {\n  display: flex;\n' + Object.keys(st).map((k) => `  ${k}: ${st[k]};`).join('\n') + '\n}';
    };
    el.addEventListener('change', (e) => {
      if (e.target.dataset.k) st[e.target.dataset.k] = e.target.value;
      if (e.target.hasAttribute('data-n')) n = +e.target.value;
      render();
    });
    render();
  };

  // Box model
  W.box = (el) => {
    el.className = 'pg';
    const st = { width: 200, padding: 20, border: 5, margin: 16, sizing: 'content-box' };
    el.innerHTML = `<b>📦 Box model</b>
      <div class="grid2">
        <div><label>width</label><input type="number" data-k="width" value="200"></div>
        <div><label>padding</label><input type="number" data-k="padding" value="20"></div>
        <div><label>border</label><input type="number" data-k="border" value="5"></div>
        <div><label>margin</label><input type="number" data-k="margin" value="16"></div>
        <div style="grid-column:1/-1"><label>box-sizing</label><select data-k="sizing"><option>content-box</option><option>border-box</option></select></div>
      </div><div class="viz-stage" style="margin-top:12px"></div><div class="out"></div>`;
    const stage = el.querySelector('.viz-stage'), out = el.querySelector('.out');
    const render = () => {
      const { width: w, padding: p, border: b, margin: m, sizing } = st;
      const content = sizing === 'border-box' ? Math.max(0, w - 2 * p - 2 * b) : w;
      const visible = content + 2 * p + 2 * b;
      stage.innerHTML = `<div style="background:var(--c5s);border:1.5px dashed var(--c5);padding:${Math.min(m, 40)}px;border-radius:10px;font-size:12px">
        <div style="color:var(--c5);font-weight:700;margin:-4px 0 4px">margin ${m}</div>
        <div style="background:var(--c3s);border:${Math.min(b, 20)}px solid var(--c3);border-radius:6px">
          <div style="background:var(--c2s);padding:${Math.min(p, 40)}px">
            <div style="color:var(--c2);font-weight:700;margin:-4px 0 4px">padding ${p}</div>
            <div style="background:var(--c1s);border:1.5px solid var(--c1);padding:10px;text-align:center;font-weight:700;color:var(--c1)">content ${content}px</div>
          </div></div></div>`;
      out.textContent = `box-sizing: ${sizing}\nвидимая ширина = ${content} + 2×${p} + 2×${b} = ${visible}px\nзанимает места = ${visible} + 2×${m} = ${visible + 2 * m}px`;
    };
    el.addEventListener('input', (e) => {
      const k = e.target.dataset.k; if (!k) return;
      st[k] = k === 'sizing' ? e.target.value : Math.max(0, +e.target.value || 0);
      render();
    });
    render();
  };

  // Калькулятор специфичности
  W.spec = (el) => {
    el.className = 'pg';
    el.innerHTML = `<b>🎯 Калькулятор специфичности</b>
      <label>CSS-селектор</label><input type="text" value="#nav .menu li:hover > a" autocapitalize="off" spellcheck="false">
      <div class="spec-out"></div><div class="muted small" style="margin-top:8px">Сравнение идёт слева направо: один ID сильнее любого количества классов. <code>!important</code> и inline-стили — вне этой шкалы.</div>`;
    const inp = el.querySelector('input'), out = el.querySelector('.spec-out');
    const calc = (sel) => {
      let s = sel.replace(/:(?:not|is|has)\(([^)]*)\)/g, ' $1 ').replace(/:where\([^)]*\)/g, ' ');
      const a = (s.match(/#[\w-]+/g) || []).length;
      s = s.replace(/#[\w-]+/g, ' ');
      const pseudoEl = (s.match(/::[\w-]+/g) || []).length;
      s = s.replace(/::[\w-]+/g, ' ');
      const b = (s.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+(\([^)]*\))?/g) || []).length;
      s = s.replace(/\.[\w-]+|\[[^\]]*\]|:[\w-]+(\([^)]*\))?/g, ' ');
      const c = (s.match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length + pseudoEl;
      return [a, b, c];
    };
    const render = () => {
      const [a, b, c] = calc(inp.value);
      out.innerHTML = `<div class="col-3"><b>${a}</b>ID</div><div class="col-1"><b>${b}</b>классы, атрибуты, псевдоклассы</div><div class="col-2"><b>${c}</b>теги, псевдоэлементы</div>`;
    };
    inp.addEventListener('input', render);
    render();
  };

  // JOIN-визуализатор
  W.join = (el) => {
    el.className = 'pg';
    const users = [[1, 'Аня'], [2, 'Борис'], [3, 'Вика']];
    const orders = [[10, 1, 'Книга'], [11, 1, 'Лампа'], [12, 2, 'Чай'], [13, 9, 'Сыр']];
    el.innerHTML = `<b>🔗 Как работает JOIN</b>
      <div class="chips" style="margin-top:8px">${['INNER', 'LEFT', 'RIGHT', 'FULL'].map((t, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-j="${t}">${t}</button>`).join('')}</div>
      <div class="venn"></div><div class="sql"></div><div class="res"></div>
      <p class="muted small">users: ${users.map((u) => u.join(':')).join(', ')} · orders(user_id): ${orders.map((o) => `${o[2]}→${o[1]}`).join(', ')} (user 9 не существует)</p>`;
    const render = (type) => {
      el.querySelectorAll('[data-j]').forEach((b) => b.classList.toggle('on', b.dataset.j === type));
      const L = type === 'LEFT' || type === 'FULL', R = type === 'RIGHT' || type === 'FULL';
      el.querySelector('.venn').innerHTML = `<svg class="diagram" viewBox="0 0 300 150" style="max-width:340px;margin:0 auto">
        <defs><clipPath id="cl"><circle cx="115" cy="75" r="62"/></clipPath></defs>
        <circle cx="115" cy="75" r="62" style="fill:${L ? 'var(--c1)' : 'var(--surface-2)'};fill-opacity:${L ? .55 : 1};stroke:var(--c1);stroke-width:2"/>
        <circle cx="185" cy="75" r="62" style="fill:${R ? 'var(--c3)' : 'var(--surface-2)'};fill-opacity:${R ? .55 : 1};stroke:var(--c3);stroke-width:2"/>
        <circle cx="185" cy="75" r="62" clip-path="url(#cl)" style="fill:var(--c2);fill-opacity:.85"/>
        <text x="80" y="80" font-size="14" font-weight="700">users</text><text x="198" y="80" font-size="14" font-weight="700">orders</text></svg>`;
      el.querySelector('.sql').innerHTML = V.code(`SELECT u.name, o.item\nFROM users u\n${type} JOIN orders o ON o.user_id = u.id;`, { lang: 'sql' });
      const rows = [];
      users.forEach((u) => {
        const os = orders.filter((o) => o[1] === u[0]);
        if (os.length) os.forEach((o) => rows.push([u[1], o[2], 'both']));
        else if (L) rows.push([u[1], 'NULL', 'left']);
      });
      if (R) orders.filter((o) => !users.some((u) => u[0] === o[1])).forEach((o) => rows.push(['NULL', o[2], 'right']));
      el.querySelector('.res').innerHTML = `<table class="tbl"><thead><tr><th>u.name</th><th>o.item</th></tr></thead><tbody>${rows.map((r) =>
        `<tr style="background:${r[2] === 'both' ? 'var(--c2s)' : r[2] === 'left' ? 'var(--c1s)' : 'var(--c3s)'}"><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table>`;
    };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (b) render(b.dataset.j); });
    render('INNER');
  };

  // Мини-реактивность на Proxy (как во Vue 3)
  W.reactive = (el) => {
    el.className = 'pg';
    el.innerHTML = `<b>⚡ Реактивность изнутри</b> <span class="muted small">настоящий мини-Proxy, как во Vue 3</span>
      <div class="row" style="margin-top:10px"><button class="btn" data-a="price">price + 10</button><button class="btn" data-a="qty">qty + 1</button><button class="btn" data-a="note">note = "..."</button><button class="btn" data-a="clear">очистить лог</button></div>
      <div class="pg" style="margin:10px 0 0;background:var(--surface-2)"><div class="view mono"></div></div>
      <div class="react-log"></div>`;
    const logEl = el.querySelector('.react-log'), view = el.querySelector('.view');
    const log = (cls, msg) => { logEl.insertAdjacentHTML('beforeend', `<div class="${cls}">${esc(msg)}</div>`); logEl.scrollTop = 1e6; };
    const deps = new Map();
    let active = null;
    const reactive = (obj) => new Proxy(obj, {
      get(t, k) {
        if (active) { if (!deps.has(k)) deps.set(k, new Set()); if (!deps.get(k).has(active)) { deps.get(k).add(active); log('t', `track: effect «${active.name}» подписан на ${String(k)}`); } }
        return t[k];
      },
      set(t, k, v) {
        t[k] = v;
        const subs = deps.get(k);
        log('g', `set ${String(k)} = ${JSON.stringify(v)}`);
        if (!subs || !subs.size) log('e', `trigger: у ${String(k)} нет подписчиков → ничего не перерисовано`);
        else subs.forEach((fn) => { log('e', `trigger: перезапуск «${fn.name}»`); run(fn); });
        return true;
      },
    });
    const run = (fn) => { const prev = active; active = fn; fn(); active = prev; };
    const state = reactive({ price: 100, qty: 2, note: '' });
    function render() { view.innerHTML = `price: <b>${state.price}</b> × qty: <b>${state.qty}</b> = total <b>${state.price * state.qty}</b>`; }
    run(render);
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'price') state.price += 10;
      if (a.dataset.a === 'qty') state.qty += 1;
      if (a.dataset.a === 'note') state.note = 'заметка ' + Math.floor(Math.random() * 100);
      if (a.dataset.a === 'clear') logEl.innerHTML = '';
    });
  };

  // Promise-комбинаторы
  W.promises = (el) => {
    el.className = 'pg';
    const ps = [{ ok: true, t: 2 }, { ok: false, t: 3 }, { ok: true, t: 4 }];
    let comb = 'all';
    el.innerHTML = `<b>🧩 Promise.all / allSettled / race / any</b>
      <div class="chips" style="margin-top:8px">${['all', 'allSettled', 'race', 'any'].map((c) => `<button class="chip ${c === comb ? 'on' : ''}" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="ps"></div><div class="tl"></div><div class="out"></div>`;
    const psEl = el.querySelector('.ps');
    psEl.innerHTML = ps.map((p, i) => `<div class="row" style="margin:4px 0"><b style="width:28px">p${i + 1}</b>
      <select data-i="${i}" data-f="ok" style="width:auto;flex:1"><option value="1" ${p.ok ? 'selected' : ''}>✓ fulfilled</option><option value="0" ${!p.ok ? 'selected' : ''}>✗ rejected</option></select>
      <select data-i="${i}" data-f="t" style="width:auto">${[1, 2, 3, 4, 5].map((t) => `<option ${t === p.t ? 'selected' : ''}>${t}</option>`).join('')}</select><span class="muted small">сек</span></div>`).join('');
    const compute = () => {
      const sorted = ps.map((p, i) => ({ ...p, i })).sort((a, b) => a.t - b.t);
      const max = Math.max(...ps.map((p) => p.t));
      if (comb === 'all') {
        const f = sorted.find((p) => !p.ok);
        return f ? { t: f.t, ok: false, v: `reject(p${f.i + 1}) — первая же ошибка, остальные результаты потеряны` } : { t: max, ok: true, v: `[${ps.map((_, i) => 'v' + (i + 1)).join(', ')}] — ждём всех` };
      }
      if (comb === 'allSettled') return { t: max, ok: true, v: '[' + ps.map((p, i) => `{status:'${p.ok ? 'fulfilled' : 'rejected'}'}`).join(', ') + '] — никогда не reject' };
      if (comb === 'race') { const f = sorted[0]; return { t: f.t, ok: f.ok, v: `${f.ok ? 'resolve' : 'reject'}(p${f.i + 1}) — кто первый завершился, неважно как` }; }
      const s = sorted.find((p) => p.ok);
      return s ? { t: s.t, ok: true, v: `resolve(p${s.i + 1}) — первый успешный, ошибки игнорируются` } : { t: max, ok: false, v: 'AggregateError — все упали' };
    };
    const render = () => {
      el.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === comb));
      const r = compute();
      el.querySelector('.tl').innerHTML = V.timeline({
        max: 5, unit: 'с', labelW: 60,
        lanes: ps.map((p, i) => ({ t: 'p' + (i + 1), bars: [{ s: 0, e: p.t, t: p.ok ? '✓' : '✗', c: p.ok ? 2 : 3 }] })),
        marks: [{ x: r.t, t: `${comb} → ${r.ok ? 'fulfilled' : 'rejected'}`, c: r.ok ? 1 : 3 }],
      });
      el.querySelector('.out').textContent = `Promise.${comb}(...) через ${r.t} с:\n${r.v}`;
    };
    el.addEventListener('change', (e) => {
      const i = e.target.dataset.i; if (i == null) return;
      ps[i][e.target.dataset.f] = e.target.dataset.f === 'ok' ? e.target.value === '1' : +e.target.value;
      render();
    });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { comb = b.dataset.c; render(); } });
    render();
  };

  V.widgets = W;
})();
