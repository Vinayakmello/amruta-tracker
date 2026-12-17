(() => {
  'use strict';

  /* ───────── Helpers ───────── */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 15); };
  const fmtDate = s => { const [y, m, d] = s.split('-').map(Number); return d ? `${d} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`; };
  const fmtShort = s => { const [y, m, d] = s.split('-').map(Number); return d ? `${d} ${MONTHS[m - 1]}` : `${MONTHS[m - 1]} ${String(y).slice(2)}`; };
  const fmtNum = v => (typeof v === 'string' ? v : Number.isInteger(v) ? v.toLocaleString('en-US') : String(v));
  const rangeNum = v => (Number.isInteger(+v) ? (+v).toLocaleString('en-US') : String(v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const COLOR = { ok: 'var(--ok)', mild: 'var(--mild)', alert: 'var(--alert)', info: 'var(--info)' };

  /* ───────── Classify every metric ───────── */
  function classify(v, lo, hi) {
    if (lo != null && v < lo) return { state: Math.abs((lo - v) / (lo || 1)) <= 0.25 ? 'mild' : 'alert', dir: 'low' };
    if (hi != null && v > hi) return { state: Math.abs((v - hi) / (hi || 1)) <= 0.25 ? 'mild' : 'alert', dir: 'high' };
    return { state: 'ok', dir: '' };
  }
  function pillLabel(state, dir, label) {
    if (label) return label;
    if (state === 'ok') return 'In range';
    if (state === 'info') return 'Recorded';
    if (state === 'mild') return `Slightly ${dir || 'off'}`;
    return dir === 'low' ? 'Low' : dir === 'high' ? 'High' : 'Flagged';
  }
  function refText(m) {
    if (m.ref) return m.ref;
    const u = m.unit ? ` ${m.unit}` : '';
    if (m.lo != null && m.hi != null) return `${rangeNum(m.lo)} – ${rangeNum(m.hi)}${u}`;
    if (m.hi != null) return `< ${rangeNum(m.hi)}${u}`;
    if (m.lo != null) return `> ${rangeNum(m.lo)}${u}`;
    return 'No reference range listed in report';
  }

  const metrics = METRICS.map(m => {
    const x = { ...m };
    if (x.kind === 'num') {
      const latest = x.hist[x.hist.length - 1];
      x.val = Number(latest[1]);
      x.valText = x.display || fmtNum(latest[1]);
      x.date = latest[0];
      const c = classify(x.val, x.lo, x.hi);
      x.state = x.st || c.state; x.dir = c.dir;
      x.pill = pillLabel(x.state, x.dir, x.label);
      x.note = x.note || (x.state === 'ok' ? 'Within range.' : '');
    } else {
      x.state = x.st; x.dir = '';
      x.pill = pillLabel(x.state, '', x.label);
    }
    x.refText = refText(x);
    return x;
  });

  /* The overview is always slide 0 */
  const overview = { kind: 'overview', cat: 'Overview', name: 'Overview', state: 'info' };
  const all = [overview, ...metrics];
  const cats = ['Overview', ...CATS];

  /* ───────── Rendering ───────── */
  const pager = document.getElementById('pager');
  const catsEl = document.getElementById('cats');
  const tabsEl = document.getElementById('tabs');
  const counter = document.getElementById('counter');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');

  function gaugeHTML(m) {
    const { lo, hi, val } = m;
    if (lo == null && hi == null) return '';
    const span = lo != null && hi != null ? hi - lo : Math.abs(lo ?? hi) || 1;
    let min = lo != null ? lo - span * 0.7 : 0;
    let max = hi != null ? hi + span * 0.7 : lo + span * 1.1;
    if (lo == null) min = Math.min(0, val - span * 0.2);
    if (val < min) min = val - span * 0.15;
    if (val > max) max = val + span * 0.15;
    if (min < 0 && Math.min(lo ?? 0, val) >= 0) min = 0;
    const pos = v => Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));
    const zl = lo != null ? pos(lo) : 0, zr = hi != null ? pos(hi) : 100;
    const labels = [];
    if (lo != null) labels.push(`<span style="left:${clamp(zl, 6, 94)}%">${rangeNum(lo)}</span>`);
    if (hi != null) labels.push(`<span style="left:${clamp(zr, 6, 94)}%">${rangeNum(hi)}</span>`);
    return `<div class="gauge rise" style="--i:2" aria-hidden="true">
      <div class="track"><div class="zone" style="left:${zl}%;width:${zr - zl}%"></div>
      <div class="marker" style="left:${pos(val)}%;--c:${COLOR[m.state]}"></div></div>
      <div class="gauge-labels">${labels.join('')}</div></div>`;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function chartHTML(m) {
    const pts = m.hist.map(h => ({ d: h[0], v: Number(h[1]), raw: h[1], lo: h[2] ?? m.lo, hi: h[3] ?? m.hi }));
    const W = 320, H = 200, pl = 18, pr = 18, pt = 28, pb = 30;
    const vals = pts.map(p => p.v);
    if (m.lo != null) vals.push(m.lo);
    if (m.hi != null) vals.push(m.hi);
    let vmin = Math.min(...vals), vmax = Math.max(...vals);
    const pad = (vmax - vmin) * 0.25 || Math.abs(vmax) * 0.2 || 1;
    vmin -= pad; vmax += pad;
    if (vmin < 0 && Math.min(...vals) >= 0) vmin = 0;
    const y = v => pt + (1 - (v - vmin) / (vmax - vmin)) * (H - pt - pb);
    const times = pts.map(p => parseDate(p.d).getTime());
    const t0 = Math.min(...times), t1 = Math.max(...times);
    const x = i => (pts.length === 1 ? W / 2 : pl + ((times[i] - t0) / (t1 - t0 || 1)) * (W - pl - pr));

    const bTop = m.hi != null ? y(m.hi) : pt - 6, bBot = m.lo != null ? y(m.lo) : H - pb;
    let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="History of ${esc(m.name)}">`;
    svg += `<line class="grid" x1="0" x2="${W}" y1="${H - pb}" y2="${H - pb}"/>`;
    svg += `<rect class="band" x="0" y="${bTop}" width="${W}" height="${Math.max(2, bBot - bTop)}" rx="6"/>`;
    if (m.hi != null) svg += `<line class="band-line" x1="0" x2="${W}" y1="${bTop}" y2="${bTop}"/>`;
    if (m.lo != null) svg += `<line class="band-line" x1="0" x2="${W}" y1="${bBot}" y2="${bBot}"/>`;
    if (pts.length > 1) {
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(x(i) - x(i - 1), y(pts[i].v) - y(pts[i - 1].v));
      svg += `<path class="line" d="${d}" style="--len:${Math.ceil(len) + 2}"/>`;
    }
    pts.forEach((p, i) => {
      const st = m.st && i === pts.length - 1 ? m.st : classify(p.v, p.lo, p.hi).state;
      const anchor = x(i) < 34 ? 'start' : x(i) > W - 34 ? 'end' : 'middle';
      const label = m.display && i === pts.length - 1 ? m.display : fmtNum(p.raw);
      svg += `<circle class="dot" cx="${x(i)}" cy="${y(p.v)}" r="7" fill="${COLOR[st]}"/>`;
      svg += `<text class="val" x="${x(i)}" y="${y(p.v) - 14}" text-anchor="${anchor}">${esc(label)}</text>`;
      svg += `<text x="${x(i)}" y="${H - 10}" text-anchor="${anchor}">${fmtShort(p.d)}</text>`;
    });
    return svg + '</svg>';
  }

  function slideHTML(m, idx) {
    if (m.kind === 'overview') return overviewHTML();
    const unit = m.kind === 'num' && m.unit ? `<span class="unit">${esc(m.unit)}</span>` : '';
    let big;
    if (m.kind === 'num') big = `<div class="value-row"><span class="value">${esc(m.valText)}</span>${unit}</div>`;
    else if (m.kind === 'pair') big = `<div class="pair-grid">${m.pairs.map(([k, v]) => `<div class="pair"><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>`;
    else big = `<div class="value-row"><span class="value small">${esc(m.result)}</span></div>`;

    const hasRange = m.kind === 'num' ? (m.lo != null || m.hi != null || m.ref) : !/no reference|listed in report/i.test(m.ref || '');
    const rangeCard = `<div class="range-card rise ${hasRange ? '' : 'none'}" style="--i:3"><small>${hasRange ? 'Ideal range' : 'Reference'}</small><b>${esc(m.refText || m.ref)}</b></div>`;

    let history = '';
    if (m.kind === 'num') {
      const n = m.hist.length;
      history = `<section class="card rise" style="--i:4"><h3>History${n > 1 ? ` · ${n} readings` : ''}</h3>${chartHTML(m)}
        <div class="legend"><span><i></i>Ideal range</span><span>Latest: ${fmtDate(m.date)}</span></div>
        ${n === 1 ? '<p class="sub">Only one reading in the supplied reports. The trend line appears once a second result is added.</p>' : ''}</section>`;
    }
    const note = m.note ? `<section class="card rise" style="--i:5"><h3>What the report says</h3><p>${esc(m.note)}</p></section>` : '';
    const gauge = m.kind === 'num' && !m.display ? gaugeHTML(m) : '';
    const date = m.date ? `<span class="date-chip">${fmtDate(m.date)}</span>` : '';

    return `<div class="cat-label rise" style="--i:0">${esc(m.cat)}</div>
      <h1 class="m-name rise" style="--i:0">${esc(m.name)}</h1>
      <section class="hero rise" style="--i:1">${big}
        <div class="pills"><span class="pill ${m.state}">${esc(m.pill)}</span>${date}</div>${gauge}</section>
      ${rangeCard}${history}${note}`;
  }

  function overviewHTML() {
    const nums = metrics.filter(m => m.kind === 'num' || m.kind === 'txt' || m.kind === 'pair');
    const count = s => nums.filter(m => m.state === s).length;
    const flagged = s => metrics.map((m, i) => ({ m, i: i + 1 })).filter(o => o.m.state === s);
    const row = ({ m, i }) => {
      const v = m.kind === 'num' ? `${m.valText}${m.unit ? ' ' + m.unit : ''}` : m.kind === 'pair' ? m.pairs.map(p => p[1]).join(' · ') : m.result;
      return `<li><button class="flag" data-go="${i}" style="--c:${COLOR[m.state]}"><i></i><span><b>${esc(m.name)}</b><small>${esc(m.cat)} · ${esc(m.pill)}</small></span><em>${esc(v)}</em></button></li>`;
    };
    const alerts = flagged('alert'), milds = flagged('mild');
    return `<div class="cat-label rise" style="--i:0">Latest results</div>
      <h1 class="m-name rise" style="--i:0">Overview</h1>
      <div class="ov-grid rise" style="--i:1">
        <div class="ov-stat ok"><b>${count('ok')}</b><span>In range</span></div>
        <div class="ov-stat mild"><b>${count('mild')}</b><span>Slightly off</span></div>
        <div class="ov-stat alert"><b>${count('alert')}</b><span>Flagged</span></div>
      </div>
      <section class="card rise" style="--i:2"><h3>Flagged · discuss with clinician</h3><ul class="flag-list">${alerts.map(row).join('')}</ul></section>
      <section class="card rise" style="--i:3"><h3>Slightly outside / worth watching</h3><ul class="flag-list">${milds.map(row).join('')}</ul></section>
      <p class="disclaimer rise" style="--i:4">Swipe left to move through every metric. This is a structured transcription of the supplied reports (Aug 2025 – Nov 2026), not a diagnosis. Confirm important results against the original reports and discuss them with the treating clinician.</p>`;
  }

  /* ───────── Build slides (content is rendered lazily near the active one) ───────── */
  const slides = all.map((m, i) => {
    const el = document.createElement('article');
    el.className = 'slide';
    el.dataset.i = i;
    el.setAttribute('aria-label', m.name);
    pager.appendChild(el);
    return el;
  });
  const rendered = new Set();
  function ensure(i) {
    if (i < 0 || i >= slides.length || rendered.has(i)) return;
    slides[i].innerHTML = slideHTML(all[i], i);
    rendered.add(i);
  }

  /* ───────── Dock ───────── */
  const catChips = cats.map(c => {
    const b = document.createElement('button');
    b.className = 'chip'; b.setAttribute('role', 'tab'); b.textContent = c; b.dataset.cat = c;
    b.addEventListener('click', () => go(all.findIndex(m => m.cat === c)));
    catsEl.appendChild(b);
    return b;
  });
  let tabEls = [], tabCat = null;
  function buildTabs(cat) {
    if (tabCat === cat) return;
    tabCat = cat; tabsEl.replaceChildren(); tabEls = [];
    all.forEach((m, i) => {
      if (m.cat !== cat) return;
      const b = document.createElement('button');
      b.className = 'tab'; b.setAttribute('role', 'tab');
      b.style.setProperty('--c', COLOR[m.state]); b.dataset.i = i;
      b.innerHTML = `<i aria-hidden="true"></i>${esc(m.name)}`;
      b.addEventListener('click', () => go(i));
      tabsEl.appendChild(b); tabEls.push(b);
    });
  }
  const centerIn = (scroller, el) => {
    const target = el.offsetLeft - (scroller.clientWidth - el.offsetWidth) / 2;
    scroller.scrollTo({ left: target, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };

  /* ───────── Navigation ───────── */
  let active = -1;
  function setActive(i) {
    if (i === active) return;
    active = i;
    const m = all[i];
    [i - 2, i - 1, i, i + 1, i + 2].forEach(ensure);
    slides[i].classList.add('live');
    buildTabs(m.cat);
    catChips.forEach(c => c.setAttribute('aria-selected', c.dataset.cat === m.cat));
    tabEls.forEach(t => t.setAttribute('aria-selected', +t.dataset.i === i));
    const chip = catChips.find(c => c.dataset.cat === m.cat);
    centerIn(catsEl, chip);
    const tab = tabEls.find(t => +t.dataset.i === i);
    if (tab) centerIn(tabsEl, tab);
    counter.textContent = `${i} / ${all.length - 1}`;
    if (i === 0) counter.textContent = 'Overview';
    prevBtn.disabled = i === 0; nextBtn.disabled = i === all.length - 1;
    try { history.replaceState(null, '', '#' + i); } catch (e) { /* file:// or sandbox */ }
  }
  function go(i, instant) {
    i = clamp(i, 0, all.length - 1);
    ensure(i);
    pager.scrollTo({ left: i * pager.clientWidth, behavior: instant || reduceMotion.matches ? 'auto' : 'smooth' });
  }
  let raf = 0;
  pager.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = Math.round(pager.scrollLeft / pager.clientWidth);
      if (i !== active) setActive(i);
    });
  }, { passive: true });

  prevBtn.addEventListener('click', () => go(active - 1));
  nextBtn.addEventListener('click', () => go(active + 1));
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(all.length - 1);
  });
  pager.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (b) go(+b.dataset.go);
  });
  addEventListener('resize', () => pager.scrollTo({ left: active * pager.clientWidth, behavior: 'auto' }));

  /* Start (supports #12 deep links) */
  const start = clamp(parseInt(location.hash.slice(1), 10) || 0, 0, all.length - 1);
  ensure(start); setActive(start);
  requestAnimationFrame(() => pager.scrollTo({ left: start * pager.clientWidth, behavior: 'auto' }));
  window.__tracker = { metrics, all, go };

  /* PWA: offline support (needs https or localhost) */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* non-fatal */ }));
  }
})();
