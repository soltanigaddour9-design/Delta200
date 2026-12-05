// Study map: the IELTS Advantage plan, a catch-up plan that reflows every day,
// the Today view, the full map, and the Claude marking desk.
import { TEST_DATE, MODULES, EVENTS, ORIGINAL, VIP_IMPORT, FIXED, QUEUES, PATTERNS, DEFAULT_MINUTES, SKILLS, STEPS } from './data/plan.js?v=20261205a';
import { TASK1_TYPES, T2_PROMPTS, IELTS_SECTIONS } from './data/ielts.js?v=20261205a';
import { CL, getState, update, onChange, hasClaude, askJSON, claudeError, copyForClaude, writingPrompt, checkPrompt, recallPrompt, quizPrompt, coachPrompt } from './claude.js?v=20261205a';
import { ihero, ititle, chartCard, chartText } from './ielts.js?v=20261205a';
import { addXP } from './store.js?v=20261205a';

let X = null;
let lastCaps = false;
export function initStudy(ctx) {
  X = ctx; seed();
  onChange(w => {
    if (w === 'remote' && /^#\/ielts(\/map|\/mark)?($|\?)/.test(location.hash || '#/')) rerender();
    // Claude connects a moment after the first paint: redraw once so the buttons switch from "copy" to live
    if (w === 'caps' && hasClaude() !== lastCaps) { lastCaps = hasClaude(); if ((location.hash || '').startsWith('#/ielts')) dispatchEvent(new HashChangeEvent('hashchange')); }
  });
}
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- dates ---------------- */
export const iso = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const today = () => { try { return localStorage.getItem('kaderlab.today') || iso(); } catch (e) { return iso(); } };
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const dow = s => new Date(s + 'T12:00:00').getDay();
const dayName = s => new Date(s + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDay = s => new Date(s + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const DEFAULT_START = '2026-12-06';
export const planStart = (s = getState()) => s.start || DEFAULT_START;
const diffDays = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
export const dayNo = (d, s = getState()) => diffDays(planStart(s), d) + 1;
export const studyDays = (s = getState()) => dayNo(addDays(TEST_DATE, -1), s);
export const firstDay = (s = getState(), t = today()) => (t < planStart(s) ? planStart(s) : t);
// Short label for the home banner: where you are in the plan
export function dayLabel() {
  const s = getState(), plan = buildPlan(s), c = currentDay(plan, s), total = studyDays(s);
  if (today() === TEST_DATE) return 'Test day.';
  return c.allDone ? `All ${total} days done.` : `Day ${c.n} of ${total}.`;
}
export const daysLeft = () => Math.round((new Date(TEST_DATE + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
const hm = m => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}` : `${m} min`;

function seed() {
  const s = getState();
  if (!s.seeded) update(st => { VIP_IMPORT.done.forEach(id => { if (!st.done[id]) st.done[id] = 'vip'; }); st.seeded = true; });
}

/* ---------------- items ---------------- */
export function info(id) {
  if (MODULES[id]) return { ...MODULES[id], title: MODULES[id].t, skill: MODULES[id].s };
  if (EVENTS[id]) return { id, ...EVENTS[id], title: EVENTS[id].t, skill: EVENTS[id].s, kind: 'event', u: EVENTS[id].u };
  let m = id.match(/^rw:([\w-]+)@/); if (m && MODULES[m[1]]) { const b = MODULES[m[1]]; return { ...b, id, kind: 'rewatch', title: 'Re-watch: ' + b.t, skill: b.s, mins: Math.max(20, b.mins - 10) }; }
  m = id.match(/^P@[\d-]+:?([\w-]*)$/); if (m) { const b = MODULES[m[1]]; return { id, kind: 'practice', skill: 'WEB', mins: 25, title: b && b.use ? 'Practise here: ' + b.useL : 'Practise here: one IELTS game', use: b && b.use ? b.use : '#/ielts/play', useL: b && b.useL ? b.useL : 'IELTS games' }; }
  m = id.match(/^TW@[\d-]+:(T1|T2)$/); if (m) return { id, kind: 'timed', skill: 'WEB', mins: 60, task: m[1], title: m[1] === 'T1' ? 'Timed Task 1 report (20 min), marked by Claude' : 'Timed Task 2 essay (40 min), marked by Claude', use: `#/ielts/mark?task=${m[1]}`, useL: 'Marking desk' };
  return null;
}

/* ---------------- the catch-up plan: fixed days, numbered, no dates shown ----------------
   Built from Day 1 using only what VIP showed as finished when the plan was made, so ticking
   a task never moves anything. The current day is the first day that still has unticked tasks. */
export function buildPlan(s = getState()) {
  const base = Object.fromEntries(Object.entries(s.done).filter(([, at]) => at === 'vip'));
  const mins = s.mins || DEFAULT_MINUTES, taken = new Set(), days = [], from = planStart(s);
  const ptr = { W: 0, L: 0, S: 0, R: 0, X: 0 };
  const peek = q => { const a = QUEUES[q]; while (ptr[q] < a.length && (base[a[ptr[q]]] || taken.has(a[ptr[q]]))) ptr[q]++; return a[ptr[q]]; };
  for (let d = from; d <= TEST_DATE; d = addDays(d, 1)) {
    const w = dow(d), cap0 = d === TEST_DATE ? 0 : (+mins[w] || 0); let cap = cap0; const items = [];
    FIXED.filter(([fd, id]) => !taken.has(id) && (fd === d || (d === from && fd < from))).forEach(([, id]) => { items.push(id); cap -= EVENTS[id].mins; taken.add(id); });
    if (d !== TEST_DATE) {
      let lastW = null;
      for (const slot of PATTERNS[w]) {
        if (slot === 'P') { if (cap >= 25) { items.push('P@' + d + ':' + (lastW || '')); cap -= 25; } continue; }
        if (slot === 'TW') { if (cap >= 60) { items.push('TW@' + d + ':' + (w === 5 ? 'T1' : 'T2')); cap -= 60; } continue; }
        const id = peek(slot); if (!id) continue;
        if (MODULES[id].mins <= cap) { items.push(id); taken.add(id); cap -= MODULES[id].mins; if (slot === 'W') lastW = id; }
      }
      for (let g = 0; g < 12 && cap >= 20; g++) {
        let placed = false;
        for (const q of ['X', 'W', 'L', 'S', 'R']) { const id = peek(q); if (id && MODULES[id].mins <= cap) { items.push(id); taken.add(id); cap -= MODULES[id].mins; placed = true; break; } }
        if (!placed) break;
      }
    }
    days.push({ d, n: days.length + 1, test: d === TEST_DATE, cap: cap0, used: cap0 - cap, items });
  }
  const inQueues = new Set(Object.values(QUEUES).flat());
  const left = [...inQueues].filter(id => !s.done[id] && !taken.has(id));
  const skipped = Object.keys(MODULES).filter(id => !inQueues.has(id) && !s.done[id]);
  return { days, left, skipped };
}
// The day you are on: the first study day with something left to tick
export function currentDay(plan = buildPlan(), s = getState()) {
  const study = plan.days.filter(d => !d.test);
  const i = study.findIndex(d => d.items.some(id => !s.done[id]));
  return i < 0 ? { n: study.length, day: study[study.length - 1], allDone: true } : { n: i + 1, day: study[i], allDone: false };
}
// Honest pace check: which day the calendar says you need to be on to finish before the test
export function pace(s = getState()) {
  const total = studyDays(s), cal = Math.min(total, Math.max(1, dayNo(today(), s)));
  const c = currentDay(buildPlan(s), s), gap = cal - c.n;
  return { cal, n: c.n, gap, allDone: c.allDone };
}

export function progress(s = getState()) {
  const by = {};
  Object.values(MODULES).forEach(m => { by[m.s] = by[m.s] || { done: 0, all: 0 }; by[m.s].all++; if (s.done[m.id]) by[m.s].done++; });
  by.FB = { done: ['FB1', 'FB2', 'FB3', 'FB4', 'FB5'].filter(id => s.done[id]).length, all: 5 };
  by.ONE = { done: ['MOCK', 'LESSON'].filter(id => s.done[id]).length, all: 2 };
  const plan = buildPlan(s); const planned = plan.days.flatMap(d => d.items).filter(id => !id.startsWith('P@') && !id.startsWith('TW@') && id !== 'TEST');
  return { by, planned: planned.length, plannedDone: planned.filter(id => s.done[id]).length };
}

/* ---------------- shared bits ---------------- */
function toggle(id) {
  update(s => { if (s.done[id]) delete s.done[id]; else s.done[id] = today(); });
  if (getState().done[id]) { addXP(8); X.updateMe(); }
}
const skillOf = k => SKILLS[k] || SKILLS.WEB;
function taskCard(id, { compact = false } = {}) {
  const f = info(id); if (!f) return '';
  const s = getState(), done = !!s.done[id], sk = skillOf(f.skill), note = s.notes[f.id] || '';
  const isMod = f.kind === 'module' || f.kind === 'rewatch';
  const steps = isMod ? `<div class="tc-steps">${STEPS.map(([a, b], i) => {
    const href = i < 2 ? f.u : i === 3 ? (f.use || f.u) : null;
    return i === 2 ? `<button class="stp2" data-recall="${esc(f.id)}" title="${esc(b)}"><b>${i + 1}</b> ${a}</button>` : `<a class="stp2" href="${esc(href)}" ${i < 2 || !f.use ? 'target="_blank" rel="noopener"' : 'data-morph'} title="${esc(b)}"><b>${i + 1}</b> ${a}${i === 3 ? (f.use && f.useL ? `: ${esc(f.useL)}` : ': VIP practice') : ''}</a>`;
  }).join('')}</div>` : '';
  const evActs = !isMod ? `<div class="tc-acts">${f.u ? `<a class="ibtn sm" href="${esc(f.u)}" target="_blank" rel="noopener">Open in VIP ↗</a>` : ''}${f.task && f.skill === 'FB' ? `<a class="ibtn sm ghost" href="#/ielts/mark?task=${f.task}&fb=${id}" data-morph>Pre-check with Claude</a>` : ''}${f.use ? `<a class="ibtn sm ${f.u ? 'ghost' : ''}" href="${esc(f.use)}" data-morph>${esc(f.useL || 'Open')}</a>` : ''}</div>${f.note ? `<p class="tc-note">${esc(f.note)}</p>` : ''}` : '';
  return `<div class="tcard2 ${done ? 'done' : ''} ${compact ? 'compact' : ''}" style="--k:${sk.c}" data-id="${esc(id)}">
    <button class="tick" data-tick="${esc(id)}" aria-label="${done ? 'Mark as not done' : 'Mark as done'}">${done ? '✓' : ''}</button>
    <div class="tc-body"><div class="tc-top"><span class="tc-skill">${esc(f.kind === 'rewatch' ? 'Re-watch' : sk.name)}</span><span class="tc-min">${hm(f.mins)}</span>${note ? '<span class="tc-noted">recall saved</span>' : ''}</div>
      <h4>${esc(f.title)}</h4>${compact ? '' : steps + evActs}
      ${isMod && !compact ? `<div class="recall" data-box="${esc(f.id)}" hidden><p class="q-blue sm">What do you remember from "${esc(f.t)}"? Three points, from memory.</p><textarea rows="4" data-note="${esc(f.id)}" placeholder="1. ...&#10;2. ...&#10;3. ...">${esc(note)}</textarea>
        <div class="row">${hasClaude() ? `<button class="ibtn sm" data-check="${esc(f.id)}">Check my recall with Claude</button><button class="ibtn sm ghost" data-quiz="${esc(f.id)}">Quiz me</button>` : `<button class="ibtn sm" data-copy="${esc(f.id)}">Copy for Claude</button><a class="ibtn sm ghost" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude ↗</a>`}</div><div class="ai-out" data-out="${esc(f.id)}"></div></div>` : ''}
    </div></div>`;
}
function bindCards(root, rerenderFn) {
  $$('[data-tick]', root).forEach(b => b.onclick = () => { toggle(b.dataset.tick); rerenderFn(); });
  $$('[data-recall]', root).forEach(b => b.onclick = () => { const box = $(`[data-box="${CSS.escape(b.dataset.recall)}"]`, root); if (box) { box.hidden = !box.hidden; if (!box.hidden) $('textarea', box).focus(); } });
  let t = null;
  $$('[data-note]', root).forEach(ta => ta.oninput = () => { clearTimeout(t); t = setTimeout(() => update(s => { s.notes[ta.dataset.note] = ta.value; }), 700); });
  $$('[data-check]', root).forEach(b => b.onclick = async () => {
    const id = b.dataset.check, notes = $(`[data-note="${CSS.escape(id)}"]`, root).value.trim(), out = $(`[data-out="${CSS.escape(id)}"]`, root);
    if (notes.length < 15) { X.toast('Write your recall first, then check it.'); return; }
    out.innerHTML = '<p class="thinking">Claude is reading your notes...</p>';
    try { const r = await askJSON(recallPrompt({ title: MODULES[id].t, notes }), { tier: 'quick' }); out.innerHTML = `<div class="ai-card">${(r.right || []).map(x => `<p class="ok">✓ ${esc(x)}</p>`).join('')}${(r.fix || []).map(x => `<p class="bad">✗ ${esc(x.claim)} → <b>${esc(x.correction)}</b></p>`).join('')}${(r.missing || []).map(x => `<p class="gap">＋ ${esc(x)}</p>`).join('')}</div>`; addXP(5); X.updateMe(); }
    catch (e) { out.innerHTML = `<p class="bad">${esc(claudeError(e))}</p>`; }
  });
  $$('[data-quiz]', root).forEach(b => b.onclick = async () => {
    const id = b.dataset.quiz, out = $(`[data-out="${CSS.escape(id)}"]`, root);
    out.innerHTML = '<p class="thinking">Claude is writing 3 questions...</p>';
    try { const r = await askJSON(quizPrompt({ title: MODULES[id].t }), { tier: 'quick' }); out.innerHTML = `<div class="ai-card">${(r.questions || []).slice(0, 3).map((x, i) => `<div class="qz"><p class="q-blue sm">${i + 1}. ${esc(x.q)}</p><textarea rows="2" placeholder="Your answer, from memory"></textarea><button class="ibtn sm ghost">Show answer</button><p class="qa" hidden>${esc(x.a)}</p></div>`).join('')}</div>`; $$('.qz button', out).forEach(bb => bb.onclick = () => { bb.nextElementSibling.hidden = false; bb.remove(); }); }
    catch (e) { out.innerHTML = `<p class="bad">${esc(claudeError(e))}</p>`; }
  });
  $$('[data-copy]', root).forEach(b => b.onclick = async () => {
    const id = b.dataset.copy, notes = $(`[data-note="${CSS.escape(id)}"]`, root).value.trim();
    const ok = await copyForClaude(recallPrompt({ title: MODULES[id].t, notes: notes || '(write your notes here)' }));
    X.toast(ok ? 'Copied. Paste it into Claude.' : 'Copy is blocked here. Select the text instead.');
  });
}
function rerender() { const h = location.hash; if (h.startsWith('#/ielts/map')) mapView(); else if (h.startsWith('#/ielts/mark')) markView(h.split('?')[1]); else todayView(); }
function keepScroll(fn) { const y = scrollY; fn(); requestAnimationFrame(() => scrollTo(0, y)); }

function ring(pct, label, c = 'var(--cut)') {
  const r = 46, C = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 110 110"><circle cx="55" cy="55" r="${r}" class="rbg"/><circle cx="55" cy="55" r="${r}" class="rfg" style="stroke:${c};stroke-dasharray:${C};stroke-dashoffset:${C * (1 - pct)}"/><text x="55" y="53" text-anchor="middle" class="rv1">${Math.round(pct * 100)}%</text><text x="55" y="70" text-anchor="middle" class="rv2">${esc(label)}</text></svg>`;
}

/* ================================ DAY PLAN ================================ */
let lastSeenDay = 0;
export function todayView() {
  X.setSection('ielts'); X.crumbs([['Home', '#/'], ['IELTS: Day plan', '#/ielts']]);
  const s = getState(), plan = buildPlan(s), total = studyDays(s), c = currentDay(plan, s), isTest = today() === TEST_DATE;
  const day = c.day, n = c.n, next = plan.days[n] && !plan.days[n].test ? plan.days[n] : null, pc = pace(s);
  const pr = progress(s), pct = pr.planned ? pr.plannedDone / pr.planned : 0;
  const items = day ? day.items : [], doneN = items.filter(id => s.done[id]).length;
  const first = items.find(id => !s.done[id]), ff = first && info(first);
  const bars = ['T1', 'T2', 'L', 'S', 'R', 'FB'].map(k => { const b = pr.by[k]; return `<div class="sbar2" style="--k:${SKILLS[k].c}"><span>${SKILLS[k].name}</span><i><b style="width:${b.all ? b.done / b.all * 100 : 0}%"></b></i><em>${b.done}/${b.all}</em></div>`; }).join('');
  const paceTxt = c.allDone ? 'Every day of the plan is ticked. Use the Marking desk and the games until the test.'
    : pc.gap > 0 ? `<b>Pace check:</b> to finish Day ${total} before the test you should be on Day ${pc.cal}. You are ${pc.gap} day${pc.gap === 1 ? '' : 's'} behind. Do two days in one where a day is short, or add time in Hours per day.`
    : pc.gap < 0 ? `<b>Pace check:</b> you are ${-pc.gap} day${pc.gap === -1 ? '' : 's'} ahead. Keep going, or use the spare time in the Marking desk.`
    : '<b>Pace check:</b> on pace. Finish this day and the next one opens.';
  X.view.innerHTML = `<section class="ihero hero-morph today-hero"><div class="ih-copy"><div class="ieyebrow">IELTS Academic · day plan</div>
      <h1>${isTest ? 'Test day. <em>Trust the system.</em>' : c.allDone ? `All ${total} days <em>done</em>` : `<span class="count">Day ${n}</span> <em>of ${total}</em>`}</h1>
      <p class="ilead">${isTest ? 'No new study today. Breakfast, the red list once, then go.' : c.allDone ? 'The plan is complete. Keep your hand warm with one timed piece a day.' : `Day ${n} has ${items.length} task${items.length === 1 ? '' : 's'} (about ${hm(items.reduce((a, id) => a + (info(id)?.mins || 0), 0))}). Do them in order and tick each one. When they are all ticked, Day ${n + 1 <= total ? n + 1 : n} opens.`}</p>
      ${ff && !isTest ? `<a class="ibtn lg" href="#today-list">Start: ${esc(ff.title.length > 54 ? ff.title.slice(0, 52) + '...' : ff.title)} <span>→</span></a>` : ''}</div>
    <div class="ih-side today-side">${ring(pct, 'of the plan')}<div class="bars2">${bars}</div></div></section>
  <div class="status-strip"><span class="dot"></span><p>${paceTxt}</p><a href="#/ielts/map">See all ${total} days →</a></div>
  ${ititle(`Day ${n} <small>${doneN}/${items.length} done</small>`, 'Watch, quiz, recall, use: the order your profile says works. Tap the circle when a task is done.', '<a class="ibtn ghost sm" href="#/ielts/map" data-morph>Full study map</a>')}
  <div class="tlist" id="today-list">${items.length ? items.map(id => taskCard(id)).join('') : '<div class="ipanel">Nothing planned for this day.</div>'}</div>
  ${ititle('Ask Claude', 'Honest advice from your live progress: what to do, the biggest risk, and what to cut.')}
  <div class="ipanel coach"><div class="row">${hasClaude() ? `<button class="ibtn" id="coachGo">Ask Claude for advice on Day ${n}</button>` : '<button class="ibtn" id="coachCopy">Copy my progress for Claude</button><a class="ibtn ghost" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude ↗</a><span class="muted">Live answers work inside the claude.ai version of this site.</span>'}</div><div id="coachOut"></div></div>
  ${next ? `${ititle(`Day ${next.n} <small>next</small>`)}<div class="tlist">${next.items.map(id => taskCard(id, { compact: true })).join('')}</div>` : ''}
  <details class="orig-note"><summary>Where this plan came from</summary><p>${esc(VIP_IMPORT.note)} The original IELTS Advantage plan assumed Weeks 1 to 7 were already done, so this is a catch-up plan: Writing first, Listening second, Speaking kept warm, Reading finished.</p></details>
  ${ititle('Sections')}<div class="doors2">${IELTS_SECTIONS.filter(x => x.id !== 'today').map(x => `<a href="${x.href}" style="--k:${x.c}" data-morph><b>${esc(x.short)}</b><span>${esc(x.name)}</span></a>`).join('')}</div>`;
  bindCards(X.view, () => keepScroll(todayView));
  const summary = () => {
    const st = getState(), p = progress(st), dd = currentDay(buildPlan(st), st).day;
    const marks = st.marks.filter(m => m.result).slice(-5).map(m => `${m.task} band ${m.result.overall}${m.vip && m.vip.band ? ' (VIP ' + m.vip.band + ')' : ''}`).join('; ') || 'none yet';
    const errs = Object.entries(redList(st)).slice(0, 5).map(([k, v]) => `${k} x${v.n}`).join(', ') || 'none logged';
    return `He is on Day ${n} of a ${total}-day plan (the calendar says he should be on Day ${pc.cal}). Days to the test: ${daysLeft()}. Refer to plan days by number (Day 1, Day 2), never by calendar date.\nModules done: ${Object.entries(p.by).map(([k, v]) => `${(SKILLS[k] || { name: k }).name} ${v.done}/${v.all}`).join(', ')}.\nCurrent plan day's list: ${(dd ? dd.items : []).map(id => (info(id) || { title: id }).title + (st.done[id] ? ' (done)' : '')).join('; ')}.\nRecent marks: ${marks}.\nRecurring errors: ${errs}.\nOfficial results July 2026 (General): W 7.0, S 8.0, L 7.0, R 7.5 or 8.0.`;
  };
  const go = $('#coachGo');
  if (go) go.onclick = async () => {
    const out = $('#coachOut'); out.innerHTML = '<p class="thinking">Claude is looking at your progress...</p>';
    try { const r = await askJSON(coachPrompt(summary())); out.innerHTML = `<div class="ai-card coach-card"><h4>${esc(r.headline)}</h4><ol>${(r.today || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="bad"><b>Risk:</b> ${esc(r.risk)}</p><p class="gap"><b>Cut:</b> ${esc(r.cut)}</p></div>`; }
    catch (e) { out.innerHTML = `<p class="bad">${esc(claudeError(e))}</p>`; }
  };
  const cp = $('#coachCopy');
  if (cp) cp.onclick = async () => { const ok = await copyForClaude(coachPrompt(summary())); X.toast(ok ? 'Copied. Paste it into Claude.' : 'Copy is blocked here.'); };
  if (lastSeenDay && n > lastSeenDay) { X.confetti(); X.toast(`Day ${lastSeenDay} is done. Day ${n} is open.`); }
  lastSeenDay = c.allDone ? total + 1 : n;
}

/* ================================ MAP ================================ */
let mapTab = 'catch';
export function mapView() {
  X.setSection('ielts-map'); X.crumbs([['IELTS', '#/ielts'], ['Study map', '#/ielts/map']]);
  const s = getState(), t = today(), plan = buildPlan(s), pr = progress(s), total = studyDays(s), c = currentDay(plan, s), pc = pace(s);
  const tabs = [['catch', `My ${total}-day plan`], ['orig', 'Original 10-week plan'], ['set', 'Hours per day']];
  const totalMin = plan.days.reduce((a, d) => a + d.cap, 0), needMin = plan.left.reduce((a, id) => a + MODULES[id].mins, 0);
  X.view.innerHTML = `<section class="ihero hero-morph map-hero"><div class="ih-copy"><div class="ieyebrow">IELTS Advantage roadmap · ${total} days, then the test</div><h1>The road to <em>test day</em></h1>
    <p class="ilead">One ribbon, one day at a time. Writing first, Listening second, Speaking kept warm, Reading finished. Tick a task anywhere and it stays where it is; the day you are on is the first one with something left.</p>
    <div class="ichips"><span class="ichip">You are on Day ${c.n}</span><span class="ichip">${hm(totalMin)} of study time</span><span class="ichip">${pr.plannedDone}/${pr.planned} planned tasks done</span>${pc.gap > 0 ? `<span class="ichip warn">${pc.gap} day${pc.gap === 1 ? '' : 's'} behind pace</span>` : ''}</div></div>
    <div class="ih-side">${ring(pr.planned ? pr.plannedDone / pr.planned : 0, 'done')}</div></section>
  <div class="segtabs">${tabs.map(([k, l]) => `<button data-tab="${k}" class="${mapTab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div id="mapBody"></div>`;
  $$('[data-tab]').forEach(b => b.onclick = () => { mapTab = b.dataset.tab; keepScroll(mapView); });
  const body = $('#mapBody');
  if (mapTab === 'catch') {
    body.innerHTML = `<div class="legend2">${Object.entries(SKILLS).map(([k, v]) => `<span style="--k:${v.c}">${esc(v.name)}</span>`).join('')}</div>
      <div class="ribbon">${plan.days.map(d => { const left = d.items.filter(id => !s.done[id]).length, isNow = !d.test && !c.allDone && d.n === c.n;
        return `<section class="rday ${isNow ? 'now' : ''} ${d.test ? 'test' : ''} ${!d.test && d.items.length && !left ? 'complete' : ''}"><div class="rnode">${d.test ? '<span>The</span><b class="tst">Test</b>' : `<span>Day</span><b>${d.n}</b>`}</div>
        <div class="rcard"><div class="rhead"><h4>${d.test ? 'Test day' : 'Day ' + d.n}${isNow ? ' <small>you are here</small>' : !d.test && d.items.length && !left ? ' <small>done ✓</small>' : ''}</h4><span>${d.test ? 'Trust the system' : `${hm(d.items.reduce((a, id) => a + (info(id)?.mins || 0), 0))}`}</span></div>
        <div class="rchips">${d.items.map(id => { const f = info(id); return f ? `<button class="rchip ${s.done[id] ? 'done' : ''}" style="--k:${skillOf(f.skill).c}" data-tick="${esc(id)}" title="Tap to tick">${s.done[id] ? '✓ ' : ''}${esc(f.title.replace(/^(Task [12]( Academic)?|Listening|Reading|Speaking|Grammar|Vocabulary Builder|Pronunciation): /, ''))}<small>${hm(f.mins)}</small></button>` : ''; }).join('')}</div></div></section>`; }).join('')}</div>
      ${plan.left.length ? `${ititle('Will not fit before the test', `About ${hm(needMin)} of modules that the ${total} days cannot hold. Do them only if you get ahead, or raise your hours per day.`)}<div class="ipanel leftover">${plan.left.map(id => `<span style="--k:${skillOf(MODULES[id].s).c}">${esc(MODULES[id].t)}</span>`).join('')}</div>` : ''}
      ${ititle('Left out on purpose', `These are in the original plan, but with ${total} study days they add the least to your score. Speaking is already 8.0, so the pronunciation course and the topic-vocabulary lessons wait until after the test.`)}
      <div class="ipanel leftover dim">${plan.skipped.map(id => `<span style="--k:${skillOf(MODULES[id].s).c}">${esc(MODULES[id].t)}</span>`).join('')}</div>`;
  } else if (mapTab === 'orig') {
    const cur = ORIGINAL.find(w => t >= w.from && t <= w.to) || ORIGINAL[0];
    body.innerHTML = `<p class="muted">The plan exactly as IELTS Advantage wrote it, with your ticks. Ticking a module here also ticks it in your catch-up plan.</p>` + ORIGINAL.map(w => `<details class="wk" ${w === cur ? 'open' : ''}><summary><span class="wn">Week ${w.w}</span><span class="wd">${w.days.length} days</span><span class="wg">${esc(w.goal)}</span><span class="wp">${w.days.flatMap(d => d[2]).filter(id => s.done[id.startsWith('rw:') ? id + '@' + w.days.find(x => x[2].includes(id))[0] : id]).length}/${w.days.flatMap(d => d[2]).length}</span></summary>
      ${w.days.map(([d, h, ids], di) => `<div class="wday ${d === t ? 'now' : d < t ? 'past' : ''}"><div class="wdh"><b>Day ${di + 1}</b><span>${h ? h + 'h' : ''}</span></div><div class="rchips">${ids.map(id => { const key = id.startsWith('rw:') ? id + '@' + d : id; const f = info(key); return f ? `<button class="rchip ${s.done[key] ? 'done' : ''}" style="--k:${skillOf(f.skill).c}" data-tick="${esc(key)}">${s.done[key] ? '✓ ' : ''}${esc(f.title)}</button>` : ''; }).join('')}</div></div>`).join('')}
      <p class="checkpoint">Checkpoint: ${esc(w.end)}</p></details>`).join('');
  } else {
    const mins = s.mins || DEFAULT_MINUTES, names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    body.innerHTML = `<div class="ipanel"><p>Set the time you can really give on each day of your week. Be honest: a plan you can keep beats a plan that looks heroic. Friday and Saturday are your weekend; Thursday is kept light as your recovery day. Saving rebuilds the days; your ticks stay.</p>
      <div class="mins">${names.map((n, i) => `<label><span>${n}</span><input type="range" min="0" max="360" step="15" value="${mins[i]}" data-day="${i}"><b>${hm(+mins[i])}</b></label>`).join('')}</div>
      <div class="row"><button class="ibtn" id="saveMins">Save and rebuild my plan</button><button class="ibtn ghost" id="resetMins">Reset</button></div></div>`;
    $$('[data-day]').forEach(r => r.oninput = () => { r.nextElementSibling.textContent = hm(+r.value); });
    $('#saveMins').onclick = () => { const m = {}; $$('[data-day]').forEach(r => m[r.dataset.day] = +r.value); update(st => { st.mins = m; }); X.toast('Plan rebuilt.'); mapTab = 'catch'; mapView(); };
    $('#resetMins').onclick = () => { update(st => { st.mins = null; }); mapView(); };
  }
  $$('[data-tick]', body).forEach(b => b.onclick = () => { toggle(b.dataset.tick); keepScroll(mapView); });
}

/* ================================ MARKING DESK ================================ */
const markDay = m => Math.min(studyDays(), Math.max(1, dayNo(iso(new Date(m.at)))));
export function redList(s = getState()) {
  const m = {};
  s.marks.forEach(k => (k.result && k.result.errors || []).forEach(e => { const t = (e.type || 'other').toLowerCase(); m[t] = m[t] || { n: 0, ex: [] }; m[t].n++; if (m[t].ex.length < 3) m[t].ex.push(e); }));
  return Object.fromEntries(Object.entries(m).sort((a, b) => b[1].n - a[1].n));
}
let markTab = null;
export function markView(query) {
  X.setSection('ielts-mark'); X.crumbs([['IELTS', '#/ielts'], ['Marking desk', '#/ielts/mark']]);
  const p = new URLSearchParams(query || ''), fb = p.get('fb'); markTab = p.get('task') || markTab || 'T2';
  const s = getState(), marked = s.marks.filter(m => m.result), last = marked[marked.length - 1];
  X.view.innerHTML = `<section class="ihero hero-morph mark-hero"><div class="ih-copy"><div class="ieyebrow">Marking desk · Claude as your second examiner</div><h1>Write it. <em>Mark it.</em> Fix it.</h1>
    <p class="ilead">Timed Task 1 and Task 2 practice with band estimates for all four criteria, quoted errors and rewrites. Every error goes into your red list, so the same mistake cannot hide twice. Trust your VIP teacher over Claude when they disagree, and log both to see the gap.</p></div>
    <div class="ih-side"><div class="lastband"><span>${last ? 'Last band' : 'No marks yet'}</span><b>${last ? esc(last.result.overall) : '?'}</b><small>${last ? esc(last.task === 'SP' ? 'Speaking' : 'Task ' + last.task.slice(1)) + ' · Day ' + markDay(last) : 'Write your first piece below'}</small></div></div></section>
  ${fb ? `<div class="status-strip fb"><span class="dot"></span><p><b>${esc(EVENTS[fb] ? EVENTS[fb].t : 'Feedback submission')}</b>: write it timed, let Claude pre-check it, fix the red items, then submit the improved version to VIP.</p><a href="${esc(EVENTS.FB1.u)}" target="_blank" rel="noopener">VIP submission page ↗</a></div>` : ''}
  <div class="segtabs">${[['T1', 'Task 1 report'], ['T2', 'Task 2 essay'], ['H', `History and red list (${s.marks.length})`]].map(([k, l]) => `<button data-mt="${k}" class="${markTab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div id="markBody"></div>`;
  $$('[data-mt]').forEach(b => b.onclick = () => { markTab = b.dataset.mt; location.hash = '#/ielts/mark' + (markTab !== 'H' ? '?task=' + markTab + (fb ? '&fb=' + fb : '') : ''); });
  if (markTab === 'H') return historyTab($('#markBody'));
  editor($('#markBody'), markTab, fb);
}

function editor(el, task, fb) {
  const t1 = task === 'T1', target = t1 ? [150, 190] : [250, 320], mins = t1 ? 20 : 40;
  let draft = {}; try { draft = JSON.parse(localStorage.getItem('kaderlab.draft.' + task)) || {}; } catch (e) {}
  const pick = draft.pick ?? (t1 ? 'line' : '0');
  el.innerHTML = `<div class="desk"><div class="ipanel">
      <label class="lbl">Question</label>
      <select id="qpick">${t1 ? TASK1_TYPES.map(t => `<option value="${t.id}" ${pick === t.id ? 'selected' : ''}>${esc(t.name)}: ${esc(t.prompt.slice(0, 70))}...</option>`).join('') : T2_PROMPTS.map((q, i) => `<option value="${i}" ${String(pick) === String(i) ? 'selected' : ''}>${esc(q.q.slice(0, 90))}...</option>`).join('')}<option value="own" ${pick === 'own' ? 'selected' : ''}>My own question (VIP or past paper)</option></select>
      <div id="qshow"></div>
    </div>
    <div class="ipanel paper"><div class="paper-top"><span id="tm" class="pt">0:00</span><small>target ${mins} min</small><span id="wc" class="wcount">0 words</span><small>target ${target[0]} to ${target[1]}</small></div>
      <textarea id="essay" rows="${t1 ? 12 : 18}" placeholder="${t1 ? 'The line graph illustrates...' : 'In many countries, ...'}">${esc(draft.text || '')}</textarea>
      <div class="row">${hasClaude() ? '<button class="ibtn lg" id="markGo">Mark it with Claude</button>' : '<button class="ibtn lg" id="markCopy">Copy for Claude</button><a class="ibtn ghost" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude ↗</a>'}<button class="ibtn ghost" id="clear">Clear</button></div>
      ${hasClaude() ? '' : '<details class="pasteback"><summary>Paste Claude\'s feedback here to keep it in your history</summary><textarea id="paste" rows="6" placeholder="Paste the JSON or the text Claude gave you"></textarea><button class="ibtn sm" id="savePaste">Save to history</button></details>'}
    </div></div><div id="result"></div>`;
  const qshow = $('#qshow', el), ta = $('#essay', el);
  let started = draft.started || 0, iv = null;
  const getQ = () => {
    const v = $('#qpick', el).value;
    if (v === 'own') return { question: ($('#ownq', el) || {}).value || '', chartData: ($('#owndata', el) || {}).value || '' };
    if (t1) { const t = TASK1_TYPES.find(x => x.id === v); return { question: t.prompt, chartData: chartText(t) }; }
    return { question: T2_PROMPTS[+v].q, chartData: '' };
  };
  const showQ = () => {
    const v = $('#qpick', el).value;
    if (v === 'own') qshow.innerHTML = `<textarea id="ownq" rows="3" placeholder="Paste the question">${esc(draft.ownq || '')}</textarea>${t1 ? `<textarea id="owndata" rows="3" placeholder="Describe the data in the visual (main figures), so Claude can check your accuracy">${esc(draft.owndata || '')}</textarea>${CL.images ? '<label class="lbl">Or attach a photo of the chart <input type="file" id="img" accept="image/*"></label>' : ''}` : ''}`;
    else qshow.innerHTML = t1 ? chartCard(TASK1_TYPES.find(x => x.id === v)) : `<p class="q-blue big-q">${esc(T2_PROMPTS[+v].q)}</p>`;
    $$('#ownq, #owndata', el).forEach(x => x.oninput = persist);
  };
  const persist = () => { try { localStorage.setItem('kaderlab.draft.' + task, JSON.stringify({ pick: $('#qpick', el).value, text: ta.value, started, ownq: ($('#ownq', el) || {}).value, owndata: ($('#owndata', el) || {}).value })); } catch (e) {} };
  const count = () => { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; const w = $('#wc', el); w.textContent = n + ' words'; w.className = 'wcount ' + (n < target[0] ? 'under' : n > target[1] + 20 ? 'over' : 'ok'); return n; };
  const tick = () => { if (!started) return; const sec = Math.floor((Date.now() - started) / 1000); const tm = $('#tm', el); if (!tm) return clearInterval(iv); tm.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; tm.classList.toggle('over', sec > mins * 60); };
  ta.oninput = () => { if (!started) started = Date.now(); persist(); count(); };
  $('#qpick', el).onchange = () => { showQ(); persist(); };
  $('#clear', el).onclick = () => { ta.value = ''; started = 0; persist(); count(); $('#tm', el).textContent = '0:00'; };
  showQ(); count(); iv = setInterval(tick, 1000); tick();
  const save = (result, raw) => {
    const q = getQ(); const n = count();
    update(s => { s.marks.push({ id: 'm' + Date.now(), at: new Date().toISOString(), task, fb: fb || null, prompt: q.question.slice(0, 600), text: ta.value.slice(0, 4000), words: n, secs: started ? Math.floor((Date.now() - started) / 1000) : 0, result: result || null, raw: raw || null, vip: null }); if (s.marks.length > 25) s.marks.shift(); });
  };
  const go = $('#markGo', el);
  if (go) go.onclick = async () => {
    const q = getQ(), n = count(); if (!q.question.trim()) { X.toast('Add the question first.'); return; } if (n < 60) { X.toast('Write at least a paragraph before marking.'); return; }
    const out = $('#result', el); out.innerHTML = '<div class="ipanel"><p class="thinking">Claude is marking against the four criteria. This takes about 20 seconds...</p></div>';
    const imgs = []; const f = $('#img', el); if (f && f.files && f.files[0]) imgs.push(f.files[0]);
    try { const r = await askJSON(writingPrompt({ task, question: q.question, chartData: q.chartData, text: ta.value }), { images: imgs }); save(r); renderResult(out, r, task, fb); addXP(15); X.updateMe(); }
    catch (e) { out.innerHTML = `<div class="ipanel"><p class="bad">${esc(claudeError(e))}</p></div>`; }
  };
  const cp = $('#markCopy', el);
  if (cp) cp.onclick = async () => { const q = getQ(); const ok = await copyForClaude(writingPrompt({ task, question: q.question, chartData: q.chartData, text: ta.value })); X.toast(ok ? 'Copied: paste it into Claude, then paste the answer back below.' : 'Copy is blocked here.'); };
  const sp = $('#savePaste', el);
  if (sp) sp.onclick = () => { const raw = $('#paste', el).value.trim(); if (!raw) return; let r = null; try { const a = raw.indexOf('{'), b = raw.lastIndexOf('}'); r = JSON.parse(raw.slice(a, b + 1)); } catch (e) {} save(r, r ? null : raw); if (r) renderResult($('#result', el), r, task, fb); X.toast('Saved to your history.'); };
}

const CRIT = { TA: 'Task Achievement', TR: 'Task Response', CC: 'Coherence and Cohesion', LR: 'Lexical Resource', GRA: 'Grammar Range and Accuracy', FC: 'Fluency and Coherence' };
export function resultHTML(r, task) {
  const bands = r.bands || {};
  return `<div class="ipanel result2"><div class="rtop"><div class="obig"><span>Claude's estimate</span><b>${esc(r.overall)}</b></div><div class="bandgrid">${Object.entries(bands).map(([k, v]) => `<div class="bandc"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" class="rbg"/><circle cx="32" cy="32" r="27" class="rfg" style="stroke-dasharray:${2 * Math.PI * 27};stroke-dashoffset:${2 * Math.PI * 27 * (1 - (Number(v) || 0) / 9)}"/><text x="32" y="37" text-anchor="middle">${esc(v)}</text></svg><span>${esc(CRIT[k] || k)}</span></div>`).join('')}</div></div>
    <p class="verdict">${esc(r.verdict || '')}</p>
    ${r.frame ? `<p class="gap"><b>Frame:</b> ${esc(r.frame)}</p>` : ''}${r.timing ? `<p class="gap"><b>Timing:</b> ${esc(r.timing)}</p>` : ''}
    ${(r.strengths || []).length ? `<h4>Keep</h4>${r.strengths.map(x => `<p class="ok">✓ ${esc(x)}</p>`).join('')}` : ''}
    ${(r.fixes || []).length ? `<h4>Fix first</h4><div class="fixes">${r.fixes.map(f => `<div class="fix"><span class="crit">${esc(f.criterion || '')}</span><p><b>${esc(f.issue)}</b></p>${f.quote ? `<p class="quote">“${esc(f.quote)}”</p>` : ''}${f.better ? `<p class="better">→ ${esc(f.better)}</p>` : ''}</div>`).join('')}</div>` : ''}
    ${(r.errors || []).length ? `<h4>Errors for your red list</h4><div class="errs">${r.errors.map(e => `<div><span class="etype">${esc(e.type)}</span><s>${esc(e.quote)}</s><b>${esc(e.fix)}</b></div>`).join('')}</div>` : ''}
    ${(r.upgrade || []).length ? `<h4>Phrases that would have lifted it</h4><div class="lang">${r.upgrade.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
    ${r.next ? `<p class="next"><b>Next:</b> ${esc(r.next)}</p>` : ''}
    <p class="muted small">An AI estimate, not an official band. Use it to find patterns; your VIP examiner's feedback is the reference.</p></div>`;
}
function renderResult(out, r, task, fb) {
  out.innerHTML = resultHTML(r, task) + (fb ? `<div class="ipanel"><p><b>Next:</b> fix the red items, then submit the improved version to VIP.</p><div class="row"><a class="ibtn" href="${esc(EVENTS[fb].u)}" target="_blank" rel="noopener">Submit to VIP ↗</a><button class="ibtn ghost" id="fbDone">I submitted it: tick ${esc(fb)}</button></div></div>` : '');
  const b = $('#fbDone', out); if (b) b.onclick = () => { if (!getState().done[fb]) toggle(fb); X.toast(`${fb} ticked in your plan.`); b.disabled = true; };
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function historyTab(el) {
  const s = getState(), rl = redList(s), marks = s.marks.slice().reverse();
  const trend = s.marks.filter(m => m.result && m.task !== 'SP');
  el.innerHTML = `${ititle('Your red list', 'Every error Claude found, grouped. The top three are your proofreading checklist for the last 4 minutes of the Writing test.')}
    <div class="igrid g3">${Object.entries(rl).slice(0, 6).map(([k, v], i) => `<div class="ipanel redc ${i < 3 ? 'top' : ''}"><span class="rn">${v.n}</span><h4>${esc(k)}</h4>${v.ex.map(e => `<p><s>${esc(e.quote)}</s> → <b>${esc(e.fix)}</b></p>`).join('')}</div>`).join('') || '<div class="ipanel">No errors logged yet. Mark your first piece.</div>'}</div>
    ${trend.length > 1 ? `${ititle('Band trend', 'Claude\'s estimates over time (writing only).')}<div class="ipanel"><svg class="trend" viewBox="0 0 600 140">${(() => { const pts = trend.map((m, i) => [30 + i * (540 / Math.max(1, trend.length - 1)), 120 - ((+m.result.overall || 5) - 5) * 25]); return `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--cut)" stroke-width="4" stroke-linecap="round"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="var(--cut)"/><text x="${p[0]}" y="${p[1] - 12}" text-anchor="middle">${esc(trend[i].result.overall)}</text>`).join('')}`; })()}</svg></div>` : ''}
    ${ititle('History')}
    <div class="hist">${marks.map(m => `<details class="ipanel hitem"><summary><span class="ht">${esc(m.task === 'SP' ? 'Speaking' : 'Task ' + m.task.slice(1))}</span><span>Day ${markDay(m)}</span><span>${m.words || 0} words</span><b>${m.result ? 'Claude ' + esc(m.result.overall) : 'saved'}</b>${m.vip && m.vip.band ? `<b class="vipb">VIP ${esc(m.vip.band)}</b>` : ''}${m.fb ? `<span class="fbtag">${esc(m.fb)}</span>` : ''}</summary>
      <p class="q-blue sm">${esc(m.prompt)}</p><div class="essay-txt">${esc(m.text)}</div>${m.result ? resultHTML(m.result, m.task) : m.raw ? `<div class="ipanel"><pre class="rawfb">${esc(m.raw)}</pre></div>` : ''}
      <div class="viplog"><label>VIP examiner band <input type="number" step="0.5" min="4" max="9" value="${m.vip && m.vip.band ? esc(m.vip.band) : ''}" data-vb="${esc(m.id)}"></label><input type="text" placeholder="VIP feedback notes" value="${m.vip && m.vip.notes ? esc(m.vip.notes) : ''}" data-vn="${esc(m.id)}"><button class="ibtn sm" data-vs="${esc(m.id)}">Save</button><button class="ibtn sm ghost" data-del="${esc(m.id)}">Delete</button></div></details>`).join('') || '<div class="ipanel">Nothing yet.</div>'}</div>`;
  $$('[data-vs]', el).forEach(b => b.onclick = () => { const id = b.dataset.vs; update(s => { const m = s.marks.find(x => x.id === id); if (m) m.vip = { band: $(`[data-vb="${id}"]`, el).value, notes: $(`[data-vn="${id}"]`, el).value }; }); X.toast('Saved.'); });
  $$('[data-del]', el).forEach(b => b.onclick = () => { const id = b.dataset.del; update(s => { s.marks = s.marks.filter(x => x.id !== id); }); historyTab(el); });
}

/* Quick Claude check for an overview or a thesis (used on Task 1 and Task 2 pages) */
export async function quickCheck(btn, out, { kind, question, chartData, text }) {
  if (!text.trim()) { X.toast('Write it first, then check.'); return; }
  if (!hasClaude()) { const ok = await copyForClaude(checkPrompt({ kind, question, chartData, text })); X.toast(ok ? 'Copied. Paste it into Claude.' : 'Copy is blocked here.'); return; }
  out.innerHTML = '<p class="thinking">Claude is checking...</p>';
  try { const r = await askJSON(checkPrompt({ kind, question, chartData, text }), { tier: 'quick' }); out.innerHTML = `<div class="ai-card"><p class="${r.rating === 'strong' ? 'ok' : r.rating === 'weak' ? 'bad' : 'gap'}"><b>${esc(r.rating)}</b>: ${esc(r.why)}</p><p class="better">→ ${esc(r.better)}</p></div>`; addXP(5); X.updateMe(); }
  catch (e) { out.innerHTML = `<p class="bad">${esc(claudeError(e))}</p>`; }
}
export function saveSpeakingMark({ question, transcript, secs, result }) {
  update(s => { s.marks.push({ id: 'm' + Date.now(), at: new Date().toISOString(), task: 'SP', prompt: question, text: transcript.slice(0, 4000), words: transcript.trim().split(/\s+/).length, secs, result, vip: null }); if (s.marks.length > 25) s.marks.shift(); });
}
