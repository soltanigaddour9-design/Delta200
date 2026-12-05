// Claude integration and IELTS progress storage.
// Inside claude.ai the page can ask Claude, dictate, speak and sync across devices.
// On GitHub Pages those are absent, so every feature has a fallback.

const LS = 'kaderlab.ielts.v2';
export const CL = { sample: null, dict: null, tts: null, db: null, uid: null, images: false, ready: false, synced: false };
let state = null, ref = null, writing = false, dirty = false, timer = null;
const subs = new Set();
export const onChange = fn => { subs.add(fn); return () => subs.delete(fn); };
const emit = what => subs.forEach(fn => { try { fn(what); } catch (e) {} });

export function getState() {
  if (!state) { try { state = JSON.parse(localStorage.getItem(LS)); } catch (e) { state = null; } }
  if (!state) state = { done: {}, notes: {}, marks: [], mins: null, seeded: false, updatedAt: 0 };
  state.done = state.done || {}; state.notes = state.notes || {}; state.marks = state.marks || [];
  return state;
}
function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} }
export function update(fn) {
  const s = getState(); fn(s); s.updatedAt = Date.now(); saveLocal(); scheduleRemote(); emit('local');
}
function scheduleRemote() { if (!ref) return; dirty = true; clearTimeout(timer); timer = setTimeout(flush, 1400); }
async function flush() {
  if (!ref || writing || !dirty) return;
  writing = true; dirty = false;
  try { await ref.set(JSON.parse(JSON.stringify(getState()))); } catch (e) { /* keep local copy */ }
  writing = false; if (dirty) flush();
}

export async function initClaude() {
  const c = window.claude;
  if (!c || typeof c.use !== 'function') { CL.ready = true; emit('caps'); return; }
  const use = n => Promise.resolve(c.use(n)).catch(() => null);
  const [sample, dict, tts, db, user] = await Promise.all(['sample', 'dictation', 'tts', 'db', 'user'].map(use));
  CL.sample = sample; CL.dict = dict; CL.tts = tts; CL.db = db;
  try { if (sample && sample.limits) { const l = await sample.limits(); CL.images = !!(l && l.images); } } catch (e) {}
  if (dict) wireDictation();
  if (db && user) {
    try {
      const uid = await user.id();
      if (uid) {
        CL.uid = uid; ref = db.doc('data/users/' + uid + '/ielts');
        ref.onSnapshot(snap => {
          if (snap.exists) {
            const r = snap.data();
            if ((r.updatedAt || 0) > (getState().updatedAt || 0)) { state = JSON.parse(JSON.stringify(r)); saveLocal(); emit('remote'); }
            else if ((r.updatedAt || 0) < (getState().updatedAt || 0)) scheduleRemote();
          } else if (!snap.metadata.fromCache && getState().updatedAt) scheduleRemote();
          if (!snap.metadata.fromCache && !CL.synced) { CL.synced = true; emit('caps'); }
        }, () => {});
      }
    } catch (e) {}
  }
  CL.ready = true; emit('caps');
}

/* ---------- asking Claude ---------- */
export const hasClaude = () => !!CL.sample;
function parseJSON(t) {
  const s = String(t || ''); const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) throw { code: 'bad_json', message: 'Claude did not return JSON.' };
  return JSON.parse(s.slice(a, b + 1));
}
export async function askJSON(prompt, { tier = 'default', images, onText } = {}) {
  if (!CL.sample) throw { code: 'no_claude' };
  const opts = { modelTier: tier }; if (images && images.length && CL.images) opts.images = images;
  if (onText) opts.onText = onText;
  const r = await CL.sample(prompt, opts);
  return parseJSON(r && r.text);
}
export function claudeError(e) {
  const c = e && e.code;
  if (c === 'not_granted') return 'Claude access was declined for this page. You can still copy the prompt.';
  if (c === 'rate_limited') return 'Claude is busy. Wait a minute and try again.';
  if (c === 'bad_json') return 'Claude answered in an unexpected format. Try once more.';
  return 'Claude could not answer right now. Try again, or copy the prompt instead.';
}
export async function copyForClaude(prompt) {
  try { await navigator.clipboard.writeText(prompt); return true; } catch (e) { return false; }
}

/* ---------- voice ---------- */
export function speak(text) {
  if (CL.tts) return CL.tts.speak(text, { voice: 'rounded', language: 'en' }).catch(() => {});
  try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = .95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  return Promise.resolve();
}
export function stopSpeaking() { try { CL.tts ? CL.tts.stop() : speechSynthesis.cancel(); } catch (e) {} }

/* ---------- dictation: Claude's when available, the browser's otherwise ---------- */
let dictHandlers = null;
function wireDictation() {
  try {
    CL.dict.onPartial(({ text }) => dictHandlers && dictHandlers.partial(text));
    CL.dict.onFinal(({ text }) => dictHandlers && dictHandlers.final(text));
    CL.dict.onState(({ state }) => dictHandlers && dictHandlers.state(state));
  } catch (e) {}
}
export function canDictate() { return !!(CL.dict || window.SpeechRecognition || window.webkitSpeechRecognition); }
// Call start() directly inside a click handler.
export function makeDictation(h) {
  dictHandlers = { partial: h.partial || (() => {}), final: h.final || (() => {}), state: h.state || (() => {}) };
  if (CL.dict) return { start: () => CL.dict.start().catch(() => h.state && h.state('denied')), stop: () => CL.dict.stop().catch(() => {}) };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR(); r.lang = 'en-GB'; r.continuous = true; r.interimResults = true; let on = false;
  r.onresult = e => { let interim = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) dictHandlers.final(t); else interim += t; } dictHandlers.partial(interim); };
  r.onend = () => { if (on) { try { r.start(); } catch (e) {} } else dictHandlers.state('idle'); };
  r.onerror = ev => { if (ev.error === 'not-allowed') { on = false; dictHandlers.state('denied'); } };
  return { start: () => { on = true; try { r.start(); dictHandlers.state('listening'); } catch (e) {} }, stop: () => { on = false; try { r.stop(); } catch (e) {} } };
}

/* ---------- prompts (memoryless: every call carries its own instructions) ---------- */
const STRICT = 'Be strict and honest, like a trained IELTS examiner. Do not inflate bands and do not flatter. Quote the student\'s exact words when you point to a problem.';
export function writingPrompt({ task, question, chartData, text }) {
  const t1 = task === 'T1', min = t1 ? 150 : 250, k = t1 ? 'TA' : 'TR';
  return `You are a senior IELTS Academic Writing examiner. Mark this ${t1 ? 'Task 1 report' : 'Task 2 essay'} against the public IELTS Writing band descriptors (${t1 ? 'Task Achievement' : 'Task Response'}, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy). ${STRICT}
Rules: bands in 0.5 steps from 4 to 9; the overall is the average of the four, rounded to the nearest half band. Fewer than ${min} words must lower ${k}. ${t1 ? 'No clear overview caps TA at 5 or 6. Opinions or invented reasons lower TA.' : 'An unclear or changing position, or parts of the question left unanswered, lower TR. Memorised phrases or off-topic knowledge lower TR and LR.'}

QUESTION:
${question}
${chartData ? `\nDATA IN THE VISUAL:\n${chartData}\n` : ''}
STUDENT RESPONSE (${text.trim().split(/\s+/).length} words):
${text}

Reply with JSON only, no other text:
{"overall": number, "bands": {"${k}": number, "CC": number, "LR": number, "GRA": number}, "verdict": "one honest sentence", "strengths": ["max 3 short points"], "fixes": [{"criterion": "${k}|CC|LR|GRA", "issue": "short", "quote": "exact words from the response", "better": "improved version"}], "errors": [{"type": "articles|subject-verb agreement|punctuation|prepositions|word choice|collocation|tense|plurals|word form|sentence structure|spelling|other", "quote": "exact words", "fix": "corrected"}], "next": "one concrete action for the next practice"}
Give at most 5 fixes and at most 8 errors, the most important first.`;
}
export function speakingPrompt({ part, question, frame, seconds, transcript }) {
  return `You are a senior IELTS Speaking examiner. Below is an automatic transcript of a candidate's answer to a Part ${part} question. Mark Fluency and Coherence, Lexical Resource and Grammatical Range and Accuracy against the public IELTS Speaking band descriptors. Pronunciation cannot be judged from a transcript: do not mark it. ${STRICT} Ignore small transcription glitches. The candidate tried to use the "${frame}" frame and spoke for ${seconds} seconds (targets: Part 1 about 20 s, Part 2 up to 120 s, Part 3 about 45 s).

QUESTION: ${question}
TRANSCRIPT: ${transcript}

Reply with JSON only:
{"overall": number, "bands": {"FC": number, "LR": number, "GRA": number}, "verdict": "one honest sentence", "frame": "did the answer follow the frame? one sentence", "timing": "one sentence", "strengths": ["max 3"], "fixes": [{"issue": "short", "quote": "exact words", "better": "improved version"}], "upgrade": ["max 3 natural C2 phrases this answer could have used"], "next": "one concrete action"}`;
}
export function checkPrompt({ kind, question, chartData, text }) {
  return `You are an IELTS writing coach. A student wrote this ${kind === 'overview' ? 'Task 1 overview' : 'Task 2 thesis statement'}. ${STRICT}
${kind === 'overview' ? 'A strong overview starts with "Overall", states the main trends or the biggest features, compares, and uses no specific numbers, no reasons and no opinions.' : 'A strong thesis answers every part of the question, gives one clear position, and names the two main reasons.'}
QUESTION: ${question}
${chartData ? 'DATA: ' + chartData + '\n' : ''}STUDENT'S ${kind.toUpperCase()}: ${text}
Reply with JSON only: {"rating": "strong|partly there|weak", "why": "max 2 sentences", "better": "an improved version in the student's own direction"}`;
}
export function recallPrompt({ title, notes }) {
  return `A teacher preparing for IELTS (target band 9) watched a course video titled "${title}" and then wrote down from memory what he recalled. Check his notes against what is generally true and useful about this IELTS topic. ${STRICT} Do not invent details about the specific video.
NOTES: ${notes}
Reply with JSON only: {"right": ["max 3 points he got right"], "fix": [{"claim": "what he wrote", "correction": "what is accurate"}], "missing": ["the 2 most important points to add"]}`;
}
export function quizPrompt({ title }) {
  return `Write 3 short retrieval questions that test the most important exam-useful points of this IELTS topic: "${title}". Questions should need a one or two sentence answer. Reply with JSON only: {"questions": [{"q": "question", "a": "model answer in max 2 sentences"}]}`;
}
export function coachPrompt(summary) {
  return `You are a no-nonsense IELTS study coach for Kader, an English teacher aiming for band 9 (his official plan targets 8.0 overall) in IELTS Academic on 25 December 2026. His profile: he learns best with retrieval and practice, not rereading; he tends to avoid study and then cram, so he needs small, concrete first actions; he writes by intuition and his weakest skill is planning essays. ${STRICT}
Here is his live progress:
${summary}
Reply with JSON only: {"headline": "one honest sentence about where he stands", "today": ["exactly 3 concrete actions for today, each under 20 words, in priority order"], "risk": "the single biggest risk to his score right now", "cut": "one thing he should stop or skip to save time"}`;
}
