/* Become PM — game engine. Case content lives in cases.js, learning content in library.js. */
{
const CASES = window.BPM_CASES, PEOPLE = window.BPM_PEOPLE;
const GLOSSARY = window.BPM_GLOSSARY, PRINCIPLES = window.BPM_PRINCIPLES, STORIES = window.BPM_STORIES;

/* ---------- helpers ---------- */
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const HAIR = {
  long: [c => `<path d="M11 24c0-9 5-14 11-14s11 5 11 14v8h-4v-9H15v9h-4z" fill="${c}"/>`, c => `<path d="M14 19c2-6 14-7 16 0-4-2-11-3-16 0z" fill="${c}"/>`],
  short: [() => '', c => `<path d="M14 19c0-6 4-8 8-8s8 2 8 8c-3-3-13-3-16 0z" fill="${c}"/>`],
  curly: [() => '', c => `<circle cx="16" cy="15" r="3.5" fill="${c}"/><circle cx="20" cy="12.5" r="3.5" fill="${c}"/><circle cx="24.5" cy="12.5" r="3.5" fill="${c}"/><circle cx="28" cy="15.5" r="3.5" fill="${c}"/>`],
  bun: [c => `<circle cx="22" cy="10.5" r="4.2" fill="${c}"/>`, c => `<path d="M14 20c0-6 4-8.5 8-8.5s8 2.5 8 8.5c-3-4-13-4-16 0z" fill="${c}"/>`],
  bob: [c => `<path d="M13 23c0-8 4-12 9-12s9 4 9 12v5h-3v-7H16v7h-3z" fill="${c}"/>`, c => `<path d="M14 19c2-5 14-6 16 0-5-2-11-2-16 0z" fill="${c}"/>`]
};
function av(id, size = 40, mood = 'neutral') {
  const p = PEOPLE[id] || PEOPLE.me, h = HAIR[p.style];
  const eyes = mood === 'happy'
    ? '<path d="M17.8 22q1.2-1.4 2.4 0M23.8 22q1.2-1.4 2.4 0" stroke="#1E1B16" stroke-width="1" fill="none" stroke-linecap="round"/>'
    : '<circle cx="19" cy="22" r="1" fill="#1E1B16"/><circle cx="25" cy="22" r="1" fill="#1E1B16"/>';
  const mouth = { neutral:'M19 25.5q3 2.5 6 0', sad:'M19.5 26.5q2.5-1.5 5 0', happy:'M18.5 25q3.5 3.5 7 0' }[mood];
  const glasses = p.glasses ? '<circle cx="19" cy="22" r="2.4" fill="none" stroke="#2D2A32" stroke-width=".9"/><circle cx="25" cy="22" r="2.4" fill="none" stroke="#2D2A32" stroke-width=".9"/><path d="M21.4 22h1.2" stroke="#2D2A32" stroke-width=".9"/>' : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 44 44" role="img" aria-label="${p.name || 'Ты'}" style="flex:none"><circle cx="22" cy="22" r="22" fill="${p.bg}"/><path d="M8 44c2-9 8-13 14-13s12 4 14 13z" fill="${p.shirt}"/>${h[0](p.hair)}<circle cx="22" cy="21" r="8" fill="${p.skin}"/>${h[1](p.hair)}${eyes}${glasses}<path d="${mouth}" stroke="#1E1B16" stroke-width="1.05" fill="none" stroke-linecap="round"/></svg>`;
}
const SPARK = '<svg width="20" height="20" viewBox="0 0 24 24" style="fill:var(--amber)" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
const MAX_TURNS = 4;
const DIFF = { easy: { days: 24, label: 'Лёгкий', note: '24 дня, подсказки Веры и пояснения к вопросам' }, normal: { days: 20, label: 'Обычный', note: '20 дней, подсказки Веры' }, hard: { days: 14, label: 'Сложный', note: '14 дней, без подсказок Веры и пояснений · +8 очков к оценке' } };
const SOURCES = [
  { id:'overview', label:'Обзор', cost:0, color:'var(--ink)', tag:['#E5E5E5','#333'] },
  { id:'analytics', label:'Аналитика', cost:1, color:'var(--amber)', tag:['#F6E2C2','#6B4614'] },
  { id:'users', label:'Интервью', cost:0, color:'var(--teal)', tag:['#D3ECE8','#1E5A52'], title:'Интервью с пользователями', sub:'Каждый разговор занимает 1 день. От того, как ты спрашиваешь, зависит, что ты узнаешь.' },
  { id:'support', label:'Поддержка', cost:1, color:'var(--rose)', tag:['#F4DAD4','#7A3426'], title:'Обращения в поддержку', sub:'Что писали за последний месяц. Самое громкое — не всегда самое важное.' },
  { id:'team', label:'Команда', cost:1, color:'#9FC7E6', tag:['#DCE9F4','#264B6B'], title:'Рабочий чат команды', sub:'Коллеги знают то, чего нет в отчётах.' },
  { id:'ceo', label:'CEO', cost:0, color:'#C9B6E4', tag:['#E7DFF3','#4A3470'], title:'Сообщение от CEO', sub:'Мнение руководителя важно учесть, но это ещё не факт.' }
];
const SRC = Object.fromEntries(SOURCES.map(s => [s.id, s]));
/* a case may rename a source (e.g. project cases interview the team, not users) */
const srcOf = id => Object.assign({}, SRC[id], ((CASES.find(c => c.id === S.caseId) || {}).srcText || {})[id]);
const SRC_ICON = { overview:'📋', analytics:'📊', users:'🎤', support:'🎧', team:'💬', ceo:'👔' };
const srcList = () => SOURCES.map(s => srcOf(s.id));
const LEVELS = [[0, 'Стажёр'], [150, 'Младший продакт'], [320, 'Продакт'], [520, 'Старший продакт'], [800, 'Head of Product']];
const ORDER = 'SABCD';
const better = (a, b) => !a ? b : !b ? a : ORDER.indexOf(a) <= ORDER.indexOf(b) ? a : b;

/* ---------- state ---------- */
const fresh = caseId => ({ diff: (() => { try { return JSON.parse(localStorage.getItem('becomepm-diff')) || 'normal'; } catch (e) { return 'normal'; } })(), view:'home', caseId: caseId || 'fitstart', day:1, src:'overview', opened:{}, talked:{}, person:null, asked:{}, ins:[], last:null, cause:null, fix:null, ev:[], result:null, warn:'', step:0, hidden:{}, auth:null, d:null, aiQuality:null, aiFeedback:'', tab:'glossary', q:'' });
let S = fresh();
/* Progress belongs to the account. Without an account it lives only in this browser tab (sessionStorage):
   a new visit starts clean from the course catalog. Settings (theme, language) always stay. */
const PKEYS = ['becomepm-xp2', 'becomepm-cases', 'becomepm-words', 'becomepm-practice', 'becomepm-later', 'becomepm-wordtest', 'becomepm-mock', 'becomepm-track', 'becomepm-notify', 'becomepm-daily', 'becomepm-review', 'becomepm-exam', 'becomepm-docs', 'becomepm-plan', 'becomepm-checks', 'becomepm-hw'];
const signedIn = () => { try { return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)); } catch (e) { return false; } };
const pstore = () => { try { return signedIn() ? localStorage : sessionStorage; } catch (e) { return localStorage; } };
if (!signedIn()) { try { PKEYS.forEach(k => localStorage.removeItem(k)); ['becomepm-best', 'becomepm-xp'].forEach(k => localStorage.removeItem(k)); } catch (e) {} }
const store = {
  get(k, def) { let v = null; try { v = (PKEYS.includes(k) ? pstore() : localStorage).getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return v != null ? v : def; } },
  set(k, v) { try { (PKEYS.includes(k) ? pstore() : localStorage).setItem(k, JSON.stringify(v)); } catch (e) {} }
};
/* after logging in: keep what was done in this tab, now saved with the account */
function moveSessionToLocal() { try { PKEYS.forEach(k => { const v = sessionStorage.getItem(k); if (v != null) { if (localStorage.getItem(k) == null) localStorage.setItem(k, v); sessionStorage.removeItem(k); } }); } catch (e) {} }
let XP = +store.get('becomepm-xp2', 0) || 0;
let PRAC = store.get('becomepm-practice', {}) || {};
let LATER = store.get('becomepm-later', []) || [];
let DAILY = store.get('becomepm-daily', {}) || {}; // { last:'YYYY-MM-DD', streak, best, hist:{ 'YYYY-MM-DD|product': { w, pick, ok } } }
let PROG = store.get('becomepm-cases', {}) || {}; // { caseId: { grade, bestScore, plays } }
(() => { // migrate the first version's saved data
  try { const oldBest = localStorage.getItem('becomepm-best'), oldXp = +localStorage.getItem('becomepm-xp') || 0;
    if (oldBest && !PROG.fitstart) PROG.fitstart = { grade: oldBest, bestScore: 0, plays: 1 };
    if (oldXp > XP) XP = oldXp; } catch (e) {}
})();
const persist = () => { store.set('becomepm-xp2', XP); store.set('becomepm-cases', PROG); };
const C = () => CASES.find(c => c.id === S.caseId) || CASES[0];
const INS = () => C().ins;
const app = document.getElementById('app');
const go = v => { if (v !== S.view) { track('page_view', ['brief', 'work', 'decide', 'result'].includes(v) ? S.caseId : null, { view: v, lang: LANG, course: TRACK }); if (v === 'work' && S.view === 'brief') track('case_work', S.caseId); if (v === 'decide') track('case_decide', S.caseId); } S.view = v; S.last = null; render(); window.scrollTo(0, 0); };
const level = () => { let i = 0; LEVELS.forEach((l, k) => { if (XP >= l[0]) i = k; }); const next = LEVELS[i + 1]; return { n: i + 1, name: LEVELS[i][1], from: LEVELS[i][0], to: next ? next[0] : LEVELS[i][0] + 300 }; };
const levelPct = () => { const lv = level(); return Math.min(100, Math.round((XP - lv.from) / (lv.to - lv.from) * 100)); };
/* tracks: product manager (default) and project manager */
const TRACKS = [['product', 'Продакт-менеджер'], ['project', 'Проджект-менеджер'], ['marketing', 'Маркетолог'], ['data', 'Аналитик данных']];
const trackOk = v => ['product', 'project', 'marketing', 'data'].includes(v) ? v : 'product';
let TRACK = trackOk(store.get('becomepm-track', 'product'));
/* per-course text: TT({ product, project, marketing }) */
const TT = m => m[TRACK] != null ? m[TRACK] : m.product;
const caseTrack = c => c.track || 'product';
function setTrack(t) { if (t === TRACK) return; TRACK = t; store.set('becomepm-track', t); S.hubTab = 'sim'; S.pt = null; S.pi = null; S.iv = null; track('track', null, { to: t }); }
const SIMS = (tr = 'product') => CASES.filter(c => !c.real && caseTrack(c) === tr), REALS = () => CASES.filter(c => c.real);
const unlocked = c => { if (c.real) { const k = REALS().indexOf(c), sim = SIMS()[k]; return !sim || k === 0 || !!PROG[SIMS()[k - 1].id]; } const l = SIMS(caseTrack(c)), i = l.indexOf(c); return i <= 0 || !!PROG[l[i - 1].id]; };
const nextCase = (tr = TRACK) => SIMS(tr).find(c => !PROG[c.id] && unlocked(c)) || SIMS(tr)[0];
const COURSES = [
  { id:'product', title:'Продакт-менеджмент', en:'Product management', who:'Для тех, кто хочет решать, что и зачем делать в продукте.', icon:'<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>' },
  { id:'project', title:'Проджект-менеджмент', en:'Project management', who:'Для тех, кто хочет вести проекты к цели: сроки, команда, риски, бюджет.', icon:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5M8 17h3"/>' },
  { id:'marketing', title:'Маркетинг', en:'Marketing', who:'Как находить клиентов, запускать кампании и считать их результат.', icon:'<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M17 9a4 4 0 0 1 0 6"/>' },
  { id:'data', title:'Аналитика данных', en:'Data analytics', who:'SQL, таблицы и статистика: как находить в данных правду, а не красивые цифры.', icon:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' }
];
let COURSE_CHOSEN = store.get('becomepm-track', null) != null;
const PROJECT_SHARED = ['KPI', 'MVP', 'User story', 'Бэклог', 'Спринт', 'Приоритизация', 'Критерии приёмки', 'Релиз', 'Технический долг', 'Баг', 'Хотфикс', 'Agile', 'Scrum', 'Канбан', 'Ретроспектива', 'Стейкхолдер', 'Стендап', 'Кросс-функциональная команда', 'QA', 'Согласование', 'Компромисс', 'Расползание объёма', 'Лёгкая победа', 'Пограничный случай', 'Блокер', 'Синк', 'ETA', 'Итерация'];
const MARKETING_SHARED = ['Конверсия', 'Воронка', 'Когорта', 'Сегмент', 'Удержание', 'Отток', 'LTV', 'CAC', 'Ценностное предложение', 'Персона', 'Пользовательский путь', 'Боль пользователя', 'A/B-тест', 'Статистическая значимость', 'Онбординг', 'Go-to-market', 'KPI', 'NPS', 'Анализ конкурентов', 'Опрос', 'Активация', 'ARPU', 'Юнит-экономика', 'Маржа', 'Аффилиат', 'Реактивация', 'Free chips / фриспины', 'FTD', 'На основе данных', 'Гипотеза', 'Стейкхолдер', 'Бенчмарк'];
const DATA_SHARED = ['Метрика', 'Конверсия', 'Воронка', 'Когорта', 'Сегмент', 'Удержание', 'Отток', 'DAU / MAU', 'LTV', 'CAC', 'ARPU', 'Выручка', 'Маржа', 'Юнит-экономика', 'A/B-тест', 'Статистическая значимость', 'Базовый уровень', 'Защитная метрика', 'Бенчмарк', 'KPI', 'North Star метрика', 'Гипотеза', 'Инсайт', 'Опрос', 'Качественные и количественные данные', 'Стейкхолдер', 'На основе данных', 'Сезонность', 'Атрибуция', 'Глубокое погружение'];
const SHARED = { project: PROJECT_SHARED, marketing: MARKETING_SHARED, data: DATA_SHARED }, OWN_GROUP = { project: 'Проекты', marketing: 'Маркетинг', data: 'Данные' };
const WORDS = (tr = TRACK) => tr === 'product' ? GLOSSARY.filter(g => g.g !== 'Проекты' && g.g !== 'Маркетинг' && g.g !== 'Данные') : GLOSSARY.filter(g => g.g === OWN_GROUP[tr] || SHARED[tr].includes(g.t));
const courseOf = id => COURSES.find(c => c.id === id) || COURSES[0];
function courseStats(id) {
  const cs = SIMS(id).concat(id === 'product' ? REALS() : []), done = cs.filter(c => PROG[c.id]).length;
  const words = WORDS(id), known = words.filter(w => KNOWN.includes(w.t)).length;
  const types = PTYPES_ALL.filter(x => x[3] === id).map(x => x[0]), tasks = types.reduce((a, t) => a + (PRACTICE[t] || []).length, 0), tdone = types.reduce((a, t) => a + (PRACTICE[t] || []).filter((_, i) => PRAC[t + i] != null).length, 0);
  const total = cs.length + tasks, got = done + tdone;
  return { cases: cs.length, done, words: words.length, known, tasks, tdone, pct: total ? Math.round(got / total * 100) : 0 };
}
function pickCourse(id) {
  const c = courseOf(id); if (c.soon) return;
  COURSE_CHOSEN = true; S.coursePick = false;
  if (TRACK !== id) setTrack(id); else store.set('becomepm-track', id);
  S.dgroup = null; track('course_pick', null, { course: id });
}
const courseIcon = (c, size = 22) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${c.icon}</svg>`;
function courseCards(compact) {
  return `<div class="coursegrid ${compact ? 'compact' : ''}">${COURSES.map(c => { const st = c.soon ? null : courseStats(c.id), on = COURSE_CHOSEN && TRACK === c.id;
    return `<div class="card coursecard ${on ? 'on' : ''} ${c.soon ? 'soon' : ''}"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span class="cicon">${courseIcon(c)}</span><div style="display:flex;flex-direction:column;gap:2px"><span class="serif" style="font-size:21px;line-height:1.2">${c.title}</span><small style="color:var(--mute)">${c.en}</small></div>${on ? '<span class="pill" style="background:var(--teal);margin-left:auto">твой курс</span>' : ''}</div>
      <p>${c.who}</p>
      ${c.soon ? `<p style="color:var(--mute);font-size:13px;margin:0">Курс готовится.</p><button class="line-btn" data-notify="${c.id}" ${(store.get('becomepm-notify', []) || []).includes(c.id) ? 'disabled' : ''}>${(store.get('becomepm-notify', []) || []).includes(c.id) ? '✓ Сообщим, когда откроется' : 'Хочу узнать первой'}</button>`
      : `<div class="cstats"><span><b>${st.cases}</b> <span>кейсов</span></span><span><b>${st.tasks}</b> <span>задач</span></span><span><b>${st.words}</b> <span>слов</span></span></div>
        <div style="display:flex;flex-direction:column;gap:6px"><div class="bar" style="height:6px"><i style="width:${st.pct}%"></i></div><small style="color:var(--mute)"><span>Пройдено</span> ${st.pct}%</small></div>
        <button class="${on ? 'line-btn' : 'btn'}" data-course="${c.id}">${on ? 'Продолжить' : st.pct ? 'Продолжить' : 'Начать курс'}</button>`}
    </div>`; }).join('')}</div>`;
}
function courses() {
  return `<div class="cpage">
    <header class="top">${logo()}<div class="shell-top" style="margin:0">${themePick()}${langSwitch()}${authArea()}</div></header>
    <main class="pagein cmain">
      ${COURSE_CHOSEN ? '<button class="navlink" data-nav="home" style="padding:0;min-height:0;color:var(--mute);align-self:flex-start">← Назад к курсу</button>' : ''}
      <section style="display:flex;flex-direction:column;gap:14px;max-width:760px">
        <span style="font-size:13px;color:var(--amber);font-weight:600">Симулятор для будущих менеджеров</span>
        <h1 class="serif" style="margin:0;font-weight:var(--dw);font-size:clamp(36px,5.5vw,58px);line-height:1.05">Выбери, кем хочешь стать.</h1>
        <p class="lead" style="margin:0">В каждом курсе — кейсы из настоящей работы, практика, словарь и тренировка собеседования. Начни с одного, а сменить курс можно в любой момент вверху меню.</p>
      </section>
      ${courseCards(false)}
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><p style="color:var(--mute);font-size:13px;margin:0">Бесплатно · войди в аккаунт, чтобы сохранять прогресс</p><button class="navlink" data-fb="open" style="padding:0;min-height:0;font-size:13px;color:var(--amber)">Сообщить о проблеме или идее</button></div>
    </main>
  </div>`;
}
function coursePicker() {
  if (!S.coursePick) return '';
  return `<div class="modal-bg" data-cp-bg><div class="modal card" role="dialog" aria-modal="true" aria-label="Выбери курс" style="width:min(860px,100%)"><button class="line-btn" data-cpclose aria-label="Закрыть" style="position:absolute;right:14px;top:14px;min-height:36px;padding:4px 12px">✕</button>
    <span class="serif" style="font-size:26px;padding-right:44px">Твои курсы</span>${courseCards(true)}</div></div>`;
}
const trackSwitchOld = () => `<div class="trackswitch" role="radiogroup" aria-label="Направление">${TRACKS.map(([k, n]) => `<button role="radio" aria-checked="${TRACK === k}" class="${TRACK === k ? 'on' : ''}" data-track="${k}">${n}</button>`).join('')}</div>`;
const supportOf = h => { let pro = 0, con = 0; S.ins.forEach(k => { const i = INS()[k]; if (i.hyp === h) { i.s > 0 ? pro++ : con++; } }); return { pro, con }; };
const diff = () => DIFF[S.diff] || DIFF.normal;
const maxDay = () => diff().days;
const daysLeft = () => maxDay() - S.day;
const startCase = id => { track('case_start', id, { lang: LANG }); S = Object.assign(fresh(id), { view:'brief', auth:null }); render(); window.scrollTo(0, 0); };

/* ---------- accounts (Supabase) ---------- */
const SB_URL = 'https://hugsvebdqfmvpleqitym.supabase.co';
const SB_KEY = 'sb_publishable_mvBhXP7ZpL5shSWbWJ-lTg_Crdu3-Ha'; // public key, safe in website code
const AI_URL = SB_URL + '/functions/v1/ceo-chat';
const sb = (typeof supabase !== 'undefined' && supabase.createClient) ? supabase.createClient(SB_URL, SB_KEY) : null;
let user = null;
const RU_ERR = m => /Invalid login/i.test(m) ? 'Неверный email или пароль.'
  : /already registered|already exists/i.test(m) ? 'Такой email уже зарегистрирован. Попробуй войти.'
  : /at least 6|Password should/i.test(m) ? 'Пароль должен быть не короче 6 символов.'
  : /Email not confirmed/i.test(m) ? 'Сначала подтверди email — ссылка в письме.'
  : /valid email|invalid format/i.test(m) ? 'Проверь, правильно ли написан email.'
  : /rate limit|too many/i.test(m) ? 'Слишком много попыток. Подожди пару минут.'
  : 'Что-то пошло не так: ' + m;
const bestOverall = () => Object.values(PROG).reduce((b, p) => better(b, p.grade), null);
/* Not logged in (confirmed by Supabase): progress saved on this device belongs to an account, so hide it.
   Also removes a stale login token that Supabase no longer accepts. */
function resetToGuest() {
  let had = false;
  try {
    Object.keys(localStorage).filter(k => /^sb-.+-auth-token$/.test(k)).forEach(k => localStorage.removeItem(k));
    PKEYS.forEach(k => { if (localStorage.getItem(k) != null) { had = true; localStorage.removeItem(k); } });
  } catch (e) {}
  if (!had) return false;
  XP = +store.get('becomepm-xp2', 0) || 0; PROG = store.get('becomepm-cases', {}) || {}; KNOWN = store.get('becomepm-words', []) || []; PRAC = store.get('becomepm-practice', {}) || {}; LATER = store.get('becomepm-later', []) || []; DAILY = store.get('becomepm-daily', {}) || {};
  TRACK = trackOk(store.get('becomepm-track', 'product')); COURSE_CHOSEN = store.get('becomepm-track', null) != null;
  if (!COURSE_CHOSEN) S = Object.assign(fresh(), { view: 'courses' });
  return true;
}
async function setUser(u) {
  user = u ? { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || u.email.split('@')[0] } : null;
  if (user) { moveSessionToLocal(); await syncProgress(); } else resetToGuest();
  IS_ADMIN = false; S.adminData = null;
  if (user) await loadAdmin();
  render();
}
/* ---------- owner analytics: the database itself only answers for the owner's account ---------- */
let IS_ADMIN = false;
async function loadAdmin() {
  if (!sb || !user) return;
  try {
    const { data, error } = await sb.rpc('becomepm_admin_stats', { p_days: S.adminDays || 30 });
    if (error) throw error;
    IS_ADMIN = true; S.adminData = data; S.adminErr = '';
  } catch (e) { if (IS_ADMIN) S.adminErr = 'Не получилось загрузить данные. Попробуй обновить.'; }
}
function mergeCases(remote) {
  Object.entries(remote || {}).forEach(([id, r]) => {
    const l = PROG[id] || {};
    PROG[id] = { grade: better(l.grade, r.grade), bestScore: Math.max(l.bestScore || 0, r.bestScore || 0), plays: Math.max(l.plays || 0, r.plays || 0), last: r.last || l.last };
  });
}
function mergeDaily(r) {
  if (!r || typeof r !== 'object') return;
  const l = DAILY, newer = (r.last || '') > (l.last || '') ? r : l;
  DAILY = { last: newer.last, streak: newer.streak || 0, best: Math.max(l.best || 0, r.best || 0), hist: Object.assign({}, r.hist, l.hist) };
  store.set('becomepm-daily', DAILY);
}
async function syncProgress() {
  if (!sb || !user) return;
  try {
    const { data } = await sb.from('becomepm_progress').select('xp,best_grade,cases').eq('user_id', user.id).maybeSingle();
    if (data) { XP = Math.max(XP, data.xp || 0); const c = Object.assign({}, data.cases || {}), pr = c._practice, lt = c._later, dl = c._daily; delete c._practice; delete c._later; delete c._daily; if (dl) mergeDaily(dl); if (Array.isArray(lt)) { LATER = [...new Set(LATER.concat(lt))]; store.set('becomepm-later', LATER); } mergeCases(c); if (pr) { for (const k in pr) PRAC[k] = Math.max(PRAC[k] ?? 0, pr[k]); store.set('becomepm-practice', PRAC); } persist(); }
    await saveProgress();
  } catch (e) { console.warn('progress sync failed', e); }
}
async function saveProgress() {
  if (!sb || !user) return;
  try {
    const { error } = await sb.from('becomepm_progress').upsert({ user_id: user.id, xp: XP, best_grade: bestOverall(), cases: Object.assign({}, PROG, { _practice: PRAC, _later: LATER, _daily: DAILY }), updated_at: new Date().toISOString() });
    if (error) console.warn('save failed', error.message);
  } catch (e) { console.warn('save failed', e); }
}
async function authSubmit() {
  if (!sb) { S.auth = 'soon'; return render(); }
  const v = id => (document.getElementById(id) || {}).value || '';
  const email = v('a-mail').trim(), pass = v('a-pass'), name = v('a-name').trim();
  S.authName = name; S.authMail = email;
  if (!email || !pass) { S.authErr = 'Заполни email и пароль.'; return render(); }
  S.authBusy = true; S.authErr = ''; render();
  try {
    if (S.auth === 'signup') {
      const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { name: name || email.split('@')[0] }, emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      S.auth = data.session ? 'welcome' : 'check';
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password: pass });
      if (error) throw error;
      S.auth = 'welcome';
    }
  } catch (e) { S.authErr = RU_ERR(e.message || String(e)); }
  S.authBusy = false; render();
}
async function logout() {
  if (sb) await sb.auth.signOut();
  user = null; IS_ADMIN = false; S.adminData = null;
  /* the progress is saved in the account, so after logging out this device starts clean, from the course catalog */
  PKEYS.forEach(k => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} });
  XP = 0; PROG = {}; KNOWN = []; PRAC = {}; LATER = []; DAILY = {};
  COURSE_CHOSEN = false; TRACK = 'product';
  S = Object.assign(fresh(), { view: 'courses' }); scrollTo(0, 0); render();
}
if (sb) {
  sb.auth.getSession().then(({ data }) => setUser(data.session && data.session.user));
  sb.auth.onAuthStateChange((ev, session) => { if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') setUser(session && session.user); });
}


/* ---------- product analytics (anonymous events → Supabase table becomepm_events) ---------- */
const VISITOR = (() => { let v = store.get('becomepm-visitor', null); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('becomepm-visitor', v); } return v; })();
function track(name, caseId, props) {
  if (!sb || window.BPM_NO_TRACK) return;
  try { sb.from('becomepm_events').insert({ visitor: VISITOR, name, case_id: caseId || null, props: props || {} }).then(() => {}, () => {}); } catch (e) {}
}

/* ---------- shared pieces ---------- */
const logo = () => `<button class="logo" data-go="home"><b>B</b><span>Become PM</span></button>`;
const authArea = () => user
  ? `<div style="display:flex;gap:10px;align-items:center">${av('me', 32)}<span data-notr style="font-size:14px;font-weight:600">${esc(user.name)}</span><button class="line-btn" data-logout style="font-size:13px;min-height:36px;padding:6px 12px">Выйти</button></div>`
  : `<button class="line-btn" data-auth="login" style="font-size:14px;min-height:40px">Войти</button><button class="btn" data-auth="signup" style="padding:9px 18px;min-height:40px;font-size:14px">Регистрация</button>`;
const header = (extra = '') => `<header class="top">${logo()}<nav class="topnav">${extra}<button class="navlink" data-go="hub">Кейсы</button><button class="navlink" data-lib="glossary">Словарь</button><button class="navlink" data-help="open">Как играть</button>${authArea()}</nav></header>`;
const saveBtn = (k, label = '+ Сохранить инсайт') => S.ins.includes(k) ? `<button class="done" data-save="${k}">✓ Сохранено</button>` : `<button class="ghost" data-save="${k}">${label}</button>`;
const footer = () => `<footer class="foot"><div>${logo()}<p>Симулятор для будущих продактов, проджектов, маркетологов и аналитиков. Все компании и люди в кейсах выдуманы.</p></div><div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start"><p class="foot-small" style="margin:0">Сделано Inesa · ${new Date().getFullYear()}</p><button class="navlink" data-help="open" style="padding:0;min-height:0;font-size:13px">Как это работает</button><button class="navlink" data-fb="open" style="padding:0;min-height:0;font-size:13px;color:var(--amber)">Сообщить о проблеме или идее</button></div></footer>`;

/* ---------- actions ---------- */
function openSource(id) {
  const s = srcOf(id);
  if (!S.opened[id]) {
    if (s.cost > daysLeft()) { S.warn = 'Не хватает дней, чтобы открыть этот источник. Пора принимать решение.'; render(); return; }
    S.day += s.cost; S.opened[id] = true;
  }
  S.src = id; S.warn = ''; S.last = null; render();
}
function talk(id) {
  if (!S.talked[id]) {
    if (daysLeft() < 1) { S.warn = 'Не хватает дней на новое интервью. Пора принимать решение.'; render(); return; }
    S.day += 1; S.talked[id] = true;
  }
  S.person = id; S.warn = ''; S.last = null; S.freeErr = ''; S.freeDraft = ''; render();
}
const FREE_MAX = 5;
const KIND_TIP = {
  opinion: 'Вопрос о мнении — вежливый ответ ничего не объясняет.',
  future: 'Вопрос о будущем: люди легко говорят «да», но это не значит, что так и будет.',
  leading: 'Наводящий вопрос: ты подсказала ответ.',
  why: 'Прямое «почему» часто даёт вежливую отговорку вместо причины.',
  offtopic: 'Вопрос не по теме — человек мало что расскажет.'
};
/* ---------- voice: speak a question instead of typing (browser speech recognition, free) ---------- */
const SPEECH = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let REC = null;
const MIC_FIELD = { freeq:'freeDraft', ivq:'ivDraft' };
function micToggle(target = 'freeq', cont = false) {
  if (!SPEECH) return;
  const field = MIC_FIELD[target] || 'freeDraft';
  if (REC) { try { REC.stop(); } catch (e) {} return; }
  const r = new SPEECH(); REC = r;
  r.lang = LANG === 'en' ? 'en-US' : 'ru-RU'; r.interimResults = true; r.continuous = !!cont;
  const base = (S[field] || '').trim(); S.micTarget = target;
  S.listening = true; S.micErr = ''; render();
  r.onresult = ev => {
    let t = ''; for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
    S[field] = (base ? base + ' ' : '') + t.trim();
    const inp = document.getElementById(target); if (inp) inp.value = S[field];
  };
  r.onerror = ev => { S.micErr = ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'Разреши доступ к микрофону в настройках браузера.' : ev.error === 'no-speech' ? 'Ничего не слышно. Попробуй ещё раз.' : 'Не получилось распознать речь. Попробуй ещё раз или напиши текстом.'; };
  r.onend = () => { REC = null; S.listening = false; render(); const inp = document.getElementById(target); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } if (S[field] && !S.micErr) track('voice_question', S.caseId, { where: target }); };
  try { r.start(); } catch (e) { REC = null; S.listening = false; S.micErr = 'Не получилось включить микрофон.'; render(); }
}
const MIC_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
async function askFree() {
  const inp = document.getElementById('freeq'), q = (inp && inp.value || '').trim();
  if (!q || S.freeBusy) return;
  const c = C(), pid = S.person, iv = c.people[pid];
  S.free = S.free || {}; const list = S.free[pid] = S.free[pid] || [];
  S.freeBusy = true; S.freeErr = ''; S.freeDraft = ''; render();
  const keys = [...new Set(iv.qs.map(x => x.ins).filter(Boolean))];
  const person = { who: iv.who, note: iv.note, facts: iv.qs.map(x => ({ q: x.q, a: x.a })), insights: keys.map(k => ({ key: k, text: c.ins[k].text })) };
  const messages = list.flatMap(f => [{ role: 'user', content: f.q }, { role: 'assistant', content: f.a }]).concat([{ role: 'user', content: q }]);
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    if (!AI_URL || window.BPM_NO_AI) throw new Error('no ai');
    const r = await fetch(AI_URL, { method:'POST', signal: ctrl.signal, headers:{ 'Content-Type':'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, body: JSON.stringify({ mode: 'interview', caseId: S.caseId, lang: LANG, person, messages, ctx: aiCtx(c), role: caseTrack(c) }) });
    if (!r.ok) throw new Error('http ' + r.status);
    const raw = (await r.json()).reply || '';
    const j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
    const ins = keys.includes(j.ins) ? j.ins : null;
    track('free_question', S.caseId, { kind: j.kind });
    list.push({ q, a: String(j.reply || '…'), kind: KIND_TIP[j.kind] ? j.kind : 'good', ins });
  } catch (e) {
    console.warn('interview AI failed', e);
    S.freeDraft = q; S.freeErr = 'ИИ сейчас недоступен — выбери готовый вопрос ниже.';
  } finally { clearTimeout(t); S.freeBusy = false; render(); }
}
function save(k) {
  if (S.ins.includes(k)) { S.ins = S.ins.filter(x => x !== k); S.last = null; XP = Math.max(0, XP - 10); }
  else { S.ins.push(k); S.last = k; XP += 10; }
  persist(); render();
}

/* ---------- workspace ---------- */
function chart(ch) {
  const max = Math.max(...ch.bars.map(b => b[1]));
  const label = (v, i) => i === ch.hot && ch.hotLabel ? ch.hotLabel : v + ch.unit;
  return `${ch.title ? `<span style="font-weight:600">${ch.title}</span>` : ''}
    <div class="chart" style="height:${ch.small ? 130 : 180}px" role="img" aria-label="${esc((ch.title || '') + ': ' + ch.bars.map(b => b[0] + ' ' + b[1] + ch.unit).join(', '))}">${ch.bars.map((b, i) => `<div class="${i === ch.hot ? 'hot' : ''}"><em>${label(b[1], i)}</em><u style="height:${b[1] / max * 86}%"></u></div>`).join('')}</div>
    <div class="axis">${ch.bars.map(b => `<span>${b[0]}</span>`).join('')}</div>
    <div class="find"><span class="serif it">${ch.caption}</span>${saveBtn(ch.ins)}</div>`;
}
function topBar() {
  const c = C(), lv = level();
  return `<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">
    <div style="display:flex;flex-direction:column;gap:3px"><span style="font-size:12px;color:var(--mute)">Кейс ${c.n} · ${c.company}</span><span class="serif wtitle" style="font-size:20px">${c.title}</span></div>
    <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
      <div style="display:flex;flex-direction:column;gap:6px;min-width:130px"><span style="font-size:12px;color:var(--mute)">День <b style="color:var(--ink)">${S.day}</b> из ${maxDay()}</span><div class="bar"><i style="width:${S.day / maxDay() * 100}%"></i></div></div>
      <div style="display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:999px;padding:5px 14px 5px 5px">${av('me', 28)}<div style="display:flex;flex-direction:column;gap:4px"><span style="font-size:12px"><b>Ур. ${lv.n}</b> <span style="color:var(--mute)">· ${lv.name}</span></span><div class="bar" style="width:110px"><i style="width:${levelPct()}%"></i></div></div></div>
      <button class="${S.ins.length >= 2 ? 'btn' : 'ghost'}" data-go="decide">Принять решение</button>
    </div>
  </div>`;
}
function sourceView() {
  const c = C(), s = srcOf(S.src);
  if (S.src === 'overview') {
    return `<section class="card" style="padding:clamp(20px,3vw,30px);display:flex;flex-direction:column;gap:22px;flex:1">
      <div style="display:flex;flex-direction:column;gap:8px"><span class="label" style="color:var(--amber)">День ${S.day} · обзор</span><h2 class="serif" style="margin:0;font-weight:500;font-size:clamp(26px,3.5vw,32px)">С чего начнём?</h2><p class="lead" style="font-size:16px">${c.problem}</p></div>
      <div style="display:flex;gap:14px;flex-wrap:wrap">
        <div style="flex:1 1 200px;background:var(--panel2);border-radius:12px;padding:16px 18px"><span style="font-size:12px;color:var(--mute)">${c.metric.label}</span><div class="serif" style="font-size:28px">${c.metric.now} <span style="font-family:Manrope;font-size:13px;color:var(--rose)">${c.metric.was}</span></div></div>
        <div style="flex:1 1 200px;background:var(--panel2);border-radius:12px;padding:16px 18px"><span style="font-size:12px;color:var(--mute)">Времени на решение</span><div class="serif" style="font-size:28px">${daysLeft()} <span style="font-family:Manrope;font-size:13px;color:var(--mute)">рабочих дней</span></div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px"><span class="label">Где искать ответы</span>
        <div class="srcgrid">${srcList().filter(x => x.id !== 'overview').map(x => `<button class="pcard" data-src="${x.id}" style="gap:6px"><span style="display:flex;align-items:center;gap:10px"><span class="dot" style="background:${x.color};width:9px;height:9px"></span><b style="font-weight:600;font-size:16px">${x.label}</b></span><span style="font-size:14px;color:var(--soft)">${c.blurb[x.id]}</span><span style="font-size:12px;color:${S.opened[x.id] ? 'var(--teal)' : 'var(--amber)'}">${S.opened[x.id] ? 'уже открыто' : x.id === 'users' ? '1 день за разговор' : x.cost ? x.cost + ' день' : 'бесплатно'}</span></button>`).join('')}</div>
      </div>
    </section>`;
  }
  let title = s.title, sub = s.sub, body = '';
  if (S.src === 'analytics') {
    title = c.analytics.title; sub = c.analytics.sub;
    body = c.analytics.charts.map((ch, i) => `<div style="display:flex;flex-direction:column;gap:12px;${i ? 'border-top:1px solid var(--line);padding-top:18px' : ''}">${chart(ch)}</div>`).join('');
  }
  if (S.src === 'users') {
    body = `<div class="people">${c.interviews.map(id => { const iv = c.people[id]; return `<button class="pcard ${S.person === id && S.talked[id] ? 'on' : ''}" data-talk="${id}"><div class="person">${av(id, 40, iv.mood)}<div style="display:flex;flex-direction:column"><b style="font-weight:600">${iv.who}</b><span style="font-size:12px;color:var(--mute)">${iv.note}</span></div></div><span style="font-size:12px;color:${S.talked[id] ? 'var(--teal)' : 'var(--amber)'}">${S.talked[id] ? 'разговор открыт' : 'поговорить · 1 день'}</span></button>`; }).join('')}</div>`;
    if (S.person && S.talked[S.person]) {
      const iv = c.people[S.person], key = q => S.person + '|' + q;
      const chat = iv.qs.map((q, i) => S.asked[key(i)] ? `<div class="bubble-q">${q.q}</div><div class="bubble-a ${q.ins && !q.tip ? 'good' : ''}">${q.a}</div>${q.tip && S.diff !== 'hard' ? `<span class="tip">${q.tip}</span>` : ''}${q.extra && S.diff !== 'hard' ? `<span class="tip" style="color:var(--teal)">${q.extra}</span>` : ''}${q.ins ? `<div>${saveBtn(q.ins)}</div>` : ''}` : '').join('');
      const left = iv.qs.map((q, i) => S.asked[key(i)] ? '' : `<button class="line-btn" data-ask="${S.person}|${i}">${q.q}</button>`).join('');
      const free = (S.free || {})[S.person] || [], freeLeft = FREE_MAX - free.length;
      const freeChat = free.map(f => `<div class="bubble-q" data-notr>${esc(f.q)}</div><div class="bubble-a ${f.ins && f.kind === 'good' ? 'good' : ''}" data-notr>${esc(f.a)}</div>${KIND_TIP[f.kind] && S.diff !== 'hard' ? `<span class="tip">${KIND_TIP[f.kind]}</span>` : ''}${f.ins ? `<div>${saveBtn(f.ins)}</div>` : ''}`).join('');
      body += `<div style="border-top:1px solid var(--line);padding-top:16px;display:flex;flex-direction:column;gap:12px">
        <div class="person">${av(S.person, 48, iv.mood)}<div><b style="font-weight:600">${iv.who}</b><div style="font-size:12px;color:var(--mute)">${iv.note}</div></div></div>
        ${chat}${freeChat}
        ${!chat && !freeChat ? '<span style="color:var(--mute)">Напиши свой вопрос или выбери готовый.</span>' : ''}
        <div style="display:flex;flex-direction:column;gap:10px;border-top:1px solid var(--line);padding-top:12px">
          <span class="label">Задай свой вопрос</span>
          ${S.freeBusy ? `<div class="person" style="color:var(--mute)">${av(S.person, 28, iv.mood)}<span>${esc(PEOPLE[S.person].name)} думает…</span></div>`
            : freeLeft > 0 ? `<div class="askrow"><input id="freeq" type="text" maxlength="300" placeholder="${S.listening ? 'Говори — я слушаю…' : 'Например: «Что вы делали, когда…?»'}" value="${esc(S.freeDraft || '')}">${SPEECH ? `<button class="micbtn ${S.listening ? 'on' : ''}" data-mic aria-pressed="${!!S.listening}" aria-label="${S.listening ? 'Остановить запись' : 'Сказать голосом'}" title="${S.listening ? 'Остановить запись' : 'Сказать голосом'}">${MIC_SVG}</button>` : ''}<button class="btn" data-freeask>Спросить</button></div>${S.listening ? '<span class="miclive"><i></i>Говори вопрос. Нажми на микрофон ещё раз, чтобы закончить.</span>' : ''}${S.micErr ? `<span style="font-size:13px;color:var(--rose)">${S.micErr}</span>` : ''}<span style="font-size:12px;color:var(--mute)">Своих вопросов осталось: ${freeLeft}. Совет: спрашивай о том, что человек делал, а не что он думает.</span>`
            : '<span style="font-size:13px;color:var(--mute)">Ты задала все свои вопросы этому человеку.</span>'}
          ${S.freeErr ? `<span style="font-size:13px;color:var(--rose)">${S.freeErr}</span>` : ''}
          ${left ? `<span class="label" style="margin-top:4px">Или выбери готовый</span><div style="display:flex;gap:8px;flex-wrap:wrap">${left}</div>` : ''}
        </div>
      </div>`;
    } else body += `<p class="serif it" style="color:var(--mute);margin:0">Выбери, с кем поговорить. Каждый разговор занимает один рабочий день.</p>`;
  }
  if (S.src === 'support') {
    const sp = c.support;
    body = `<div class="person">${av(sp.who, 44)}<span class="quote" style="font-size:16px">${PEOPLE[sp.who].name}: «${sp.intro}»</span></div><div>${sp.rows.map(r => `<div class="row"><div><div class="serif" style="font-size:18px;${r.noise ? 'color:var(--soft)' : ''}">${r.text}</div><div style="font-size:13px;color:var(--mute)">${r.meta}</div></div>${r.noise ? `<span style="font-size:13px;color:var(--mute)">${r.noise}</span>` : saveBtn(r.ins, '+ Инсайт')}</div>`).join('')}</div>`;
  }
  if (S.src === 'team') {
    body = c.team.map((m, i) => `<div class="msg" style="${i ? 'border-top:1px solid var(--line);padding-top:16px' : ''}">${av(m.who, 46)}<div style="display:flex;flex-direction:column;gap:6px"><span><b>${PEOPLE[m.who].name}</b> <span style="color:var(--mute);font-size:12px">${m.role}</span></span><span class="quote">«${m.text}»</span><div>${saveBtn(m.ins)}</div></div></div>`).join('');
  }
  if (S.src === 'ceo') {
    body = `<div class="msg">${av(c.ceo, 48)}<div style="display:flex;flex-direction:column;gap:6px"><span><b>${c.ceoName}</b> <span style="color:var(--mute);font-size:12px">CEO · 10:42</span></span><span class="quote">«${c.ceoMsg.text}»</span><div>${saveBtn(c.ceoMsg.ins, '+ Сохранить как мнение')}</div></div></div>`;
  }
  return `<section class="card" style="padding:22px;display:flex;flex-direction:column;gap:16px;flex:1"><div><div class="serif" style="font-size:24px">${title}</div><div style="font-size:13px;font-weight:300;color:var(--soft)">${sub}</div></div>${body}</section>`;
}
function insightsPanel() {
  const c = C();
  const cards = S.ins.map(k => { const i = c.ins[k], s = srcOf(i.src); return `<div class="ins ${k === S.last ? 'new' : ''}"><span class="tag" style="background:${s.tag[0]};color:${s.tag[1]}">${s.label}</span><span class="serif">${i.text}</span></div>`; }).join('');
  const hyps = c.hyps.map(h => { const { pro, con } = supportOf(h.id); const strong = pro >= 3 && con === 0; return `<div class="hyp"><div style="display:flex;justify-content:space-between;gap:8px"><span>${h.title}</span><span class="serif" style="color:var(--amber)">${pro}</span></div><div class="bar"><i style="width:${Math.min(100, pro * 20)}%;background:${strong ? 'var(--teal)' : 'var(--amber)'}"></i></div><small>за: ${pro}${con ? ` · против: ${con}` : ''}${strong ? ' · <span style="color:var(--teal)">сильная гипотеза</span>' : ''}</small></div>`; }).join('');
  return `<span class="label">Инсайты · ${S.ins.length}</span>
    ${cards || '<p class="serif it" style="margin:0;color:var(--mute);font-size:15px;line-height:1.55">Сохраняй важное из источников — инсайты появятся здесь.</p>'}
    <span class="label" style="margin-top:14px">Гипотезы</span>${S.ins.length ? hyps : '<p style="margin:0;font-size:13px;color:var(--mute);line-height:1.6">Гипотезы — возможные причины проблемы. Они появятся, когда ты соберёшь первые инсайты.</p>'}`;
}
function mentorTip() {
  if (S.diff === 'hard') return '';
  const c = C(), n = S.ins.length, talkedAny = Object.keys(S.talked).length > 0, askedAny = Object.keys(S.asked).length > 0;
  let id, text;
  if (S.src === 'overview' && n === 0 && !Object.keys(S.opened).length) { id = 't0'; text = 'Это твой рабочий стол. Здесь видно, где можно искать ответы. Каждый источник тратит рабочие дни, так что выбирай с умом. Многие продакты начинают с данных — чтобы понять, <i>что</i> происходит.'; }
  else if (n === 0 && S.src === 'analytics') { id = 't1'; text = 'Начни с данных. Где на графике самое резкое изменение? Нашла важное — нажми «Сохранить инсайт».'; }
  else if (n === 0 && S.src !== 'overview') { id = 't1b'; text = 'Изучай источник и сохраняй всё важное как инсайт — он появится справа.'; }
  else if (n === 1) { id = 't2'; text = 'Отлично, это твой первый инсайт! Он появился справа и добавил балл гипотезе. ' + c.tips.second; }
  else if (S.src === 'users' && !talkedAny) { id = 't3'; text = 'Выбери, с кем поговорить. Совет: спрашивай о том, что человек делал, а не что он думает или хотел бы.'; }
  else if (S.src === 'users' && talkedAny && !askedAny) { id = 't4'; text = 'Выбери вопрос внизу. Обрати внимание, какие вопросы дают полезные ответы, а какие — нет.'; }
  else if (!talkedAny) { id = 't5'; text = 'Данные показывают, <i>что</i> происходит. Чтобы понять <i>почему</i> — поговори с людьми. Открой «Интервью».'; }
  else if (!S.opened.team && n >= 3) { id = 't6'; text = c.tips.team; }
  else if (n >= 4) { id = 't7'; text = 'У тебя уже достаточно инсайтов. Когда будешь уверена — нажми «Принять решение».'; }
  else return '';
  if (S.hidden[id]) return '';
  return `<div class="nudge" style="border-color:color-mix(in srgb,var(--teal) 45%,var(--line))">${av('mentor', 34, 'happy')}<span style="font-size:14px;flex:1;color:var(--soft)"><b style="color:var(--ink)">Вера:</b> ${text}</span><button class="line-btn" data-hide="${id}" style="font-size:13px;padding:6px 12px;min-height:36px">Понятно</button></div>`;
}
function work() {
  const c = C();
  const nav = srcList().map(s => `<button class="src ${S.src === s.id ? 'on' : ''}" data-src="${s.id}"><span class="dot" style="background:${s.color}"></span><span class="sico" aria-hidden="true">${SRC_ICON[s.id] || '•'}</span><span>${s.label}</span><small>${s.id === 'overview' || S.opened[s.id] ? '' : s.id === 'users' ? '1 день / чел.' : s.cost ? s.cost + ' день' : 'бесплатно'}</small></button>`).join('');
  const nudge = S.day >= 10 ? `<div class="nudge">${av(c.ceo, 30)}<span style="font-size:14px"><b>${c.ceoName}:</b> <span style="color:var(--soft)">«${S.day >= 15 ? c.nudges[1] : c.nudges[0]}»</span></span></div>` : '';
  const warn = S.warn ? `<div class="nudge" style="border-color:var(--rose)"><span style="color:var(--rose);font-size:14px">${S.warn}</span></div>` : '';
  const toast = S.last ? `<div class="toast" role="status">${SPARK}<span><b>Инсайт сохранён.</b> <span style="color:var(--soft)">${c.ins[S.last].text}</span></span><b style="color:var(--amber);white-space:nowrap">+10 опыта</b></div>` : '';
  return `<div class="ws">
    <nav class="side" aria-label="Источники">
      <span class="hide-m" style="padding:4px 8px 18px">${logo()}</span>
      <span class="label hide-m" style="padding:6px 10px">Источники</span>${nav}
      <div class="hide-m" style="margin-top:auto;display:flex;flex-direction:column;gap:8px"><button class="line-btn" data-lib="glossary" style="font-size:13px">${TT({ product:'Словарь продакта', project:'Словарь проджекта', marketing:'Словарь маркетолога', data:'Словарь аналитика' })}</button><button class="line-btn" data-help="open" style="font-size:13px">Как играть</button><button class="line-btn" data-fb="open" style="font-size:13px">Идея или проблема?</button><button class="line-btn" data-go="hub" style="font-size:13px">← Все кейсы</button></div>
    </nav>
    <main class="main">${topBar()}${mentorTip()}${nudge}${warn}<div class="sheet">${sourceView()}</div></main>
    <aside class="aside">${insightsPanel()}</aside>
  </div>${toast}`;
}


/* ---------- unexpected events during a case ---------- */
const EVENTS = [
  { title:'Срочная просьба CEO', text:'CEO пишет: «Нужна презентация для инвесторов про наши планы. Сделаешь? Это займёт 2 дня».',
    a:{ label:'Сделать презентацию (−2 дня)', days:2, score:-2, res:'Ты потратила два дня на презентацию. Иногда это нужно, но расследование стоит на месте.' },
    b:{ label:'Предложить сделать после решения проблемы', days:0, score:3, res:'Ты объяснила приоритет: сначала найти причину падения. CEO согласился подождать. Хороший продакт защищает фокус команды.' } },
  { title:'Конкурент что-то запустил', text:'Команда в панике: конкурент запустил новую функцию. Разработчики предлагают срочно сделать такую же.',
    a:{ label:'Срочно копировать (−3 дня)', days:3, score:-3, res:'Три дня ушли на копирование. Но ты так и не знаешь, нужна ли эта функция твоим пользователям.' },
    b:{ label:'Сначала закончить исследование', days:0, score:3, res:'Ты не поддалась панике. Чужой запуск — не причина менять план без данных.' } },
  { title:'«Срочная» просьба маркетинга', text:'Маркетинг просит добавить в продукт новый баннер с акцией — «очень срочно, до конца недели».',
    a:{ label:'Сделать сейчас (−1 день)', days:1, score:-1, res:'Баннер готов, но ты потеряла день. Не всё «срочное» действительно важно.' },
    b:{ label:'Добавить в бэклог и обсудить важность', days:0, score:2, res:'Ты добавила задачу в бэклог (backlog) и договорилась обсудить её важность. Так продакт управляет потоком просьб.' } }
];
const eventOf = () => EVENTS[(C().n - 1) % EVENTS.length];
function eventModal() {
  if (S.view !== 'work' || S.evDone || S.day < 6) return '';
  const e = eventOf();
  return `<div class="modal-bg"><div class="modal card" role="dialog" aria-modal="true" aria-label="${e.title}" style="width:min(520px,100%)">
    <span class="label" style="color:var(--rose)">Неожиданно · день ${S.day}</span><span class="serif" style="font-size:24px">${e.title}</span>
    <p style="margin:0;color:var(--soft);line-height:1.7">${e.text}</p>
    <div style="display:flex;flex-direction:column;gap:10px">${['a', 'b'].map(k => `<button class="opt" data-event="${k}"><i></i><span>${e[k].label}</span></button>`).join('')}</div>
  </div></div>`;
}

/* ---------- decision: defend it in front of the CEO ---------- */
function dInit() {
  if (S.d) return;
  S.d = { mode: AI_URL && !window.BPM_NO_AI ? 'ai' : 'script', stage: 'cause', msgs: [], att: [], draft: '', busy: false, turns: 0 };
  S.d.msgs.push({ who: 'ceo', text: S.d.mode === 'ai' ? 'Ну что, рассказывай. В чём, по-твоему, причина и что будем делать? Можешь прикрепить инсайты как доказательства.' : 'Ну что, рассказывай. В чём, по-твоему, настоящая причина?' });
}
const okCount = (list, hyp) => list.filter(k => INS()[k].hyp === hyp && INS()[k].s > 0).length;
const scrollChat = () => { const el = document.getElementById('chat'); if (el) el.scrollTop = el.scrollHeight; };
function scriptAnswer(kind, id) {
  const c = C(), d = S.d;
  if (kind === 'cause') {
    S.cause = id; d.msgs.push({ who: 'me', text: c.hyps.find(h => h.id === id).title });
    d.msgs.push({ who: 'ceo', text: c.script.cause[id] }); d.stage = 'ev1';
  } else if (kind === 'ev') {
    const picked = d.att.slice(); d.att = [];
    picked.forEach(k => { if (!S.ev.includes(k) && S.ev.length < 3) S.ev.push(k); });
    d.msgs.push({ who: 'me', text: picked.length ? picked.map(k => '• ' + c.ins[k].text).join('\n') : 'Пока у меня нет доказательств.' });
    const ok = okCount(picked, S.cause);
    if (d.stage === 'ev1') {
      d.msgs.push({ who: 'ceo', text: ok >= 2 ? 'Хм. Это звучит убедительно. Ладно, и что ты предлагаешь делать?' : ok === 1 ? 'Один факт — это может быть совпадением. Но допустим. Что предлагаешь делать?' : 'Не убедила. Это не доказательство. Ну хорошо, что ты предлагаешь делать?' });
      d.stage = 'fix';
    } else {
      d.msgs.push({ who: 'ceo', text: ok >= 1 ? 'Хорошо. Аргументы есть — давай попробуем.' : 'Звучит слабо, но решение за тобой. Посмотрим, что получится.' });
      d.stage = 'done';
    }
  } else if (kind === 'fix') {
    S.fix = id; d.msgs.push({ who: 'me', text: c.fixes.find(f => f.id === id).title });
    d.msgs.push({ who: 'ceo', text: c.script.fix[id] }); d.stage = 'ev2';
  }
  render(); scrollChat();
}
/* case context for the AI: lets the server play any case, including ones it has no built-in notes for */
function aiCtx(c) {
  const hyp = id => (c.hyps.find(h => h.id === id) || {}).title || id, fix = c.fixes.find(f => f.id === c.bestFix) || {};
  return { ceo: c.ceoFull || c.ceoName, company: c.company + ' (' + c.about + ')', bias: 'Изначально ты уверен(а): ' + c.ceoMsg.text,
    objections: Object.values(c.script.fix).slice(0, 3).map(t => '«' + t + '»').join(', '),
    truth: c.truth + '\nПравильная причина: ' + hyp(c.cause) + '. Лучшее решение: ' + fix.title + '.\nЛожные следы: ' + c.hyps.filter(h => h.id !== c.cause).map(h => h.title).join('; ') + '.',
    cause: c.hyps.map(h => h.id + ' — ' + h.title).join('; ') + '; other — другое', fix: c.fixes.map(f => f.id + ' — ' + f.title).join('; ') + '; other — другое' };
}
async function callAI(mode) {
  const msgs = S.d.msgs.filter(m => m.who !== 'vera').map(m => ({ role: m.who === 'ceo' ? 'assistant' : 'user', content: m.text }));
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const r = await fetch(AI_URL, { method:'POST', signal: ctrl.signal, headers:{ 'Content-Type':'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, body: JSON.stringify({ mode, caseId: S.caseId, lang: LANG, messages: msgs, ctx: aiCtx(C()), role: caseTrack(C()) }) });
    if (!r.ok) { let info = ''; try { info = (await r.json()).error || ''; } catch (e) {} console.warn('AI error', r.status, info); throw new Error('http ' + r.status); }
    const j = await r.json();
    if (!j.reply) throw new Error('empty');
    return j.reply;
  } finally { clearTimeout(t); }
}
function fallback() {
  const d = S.d;
  d.mode = 'script'; d.busy = false; d.stage = 'cause'; S.cause = null; S.fix = null; S.ev = [];
  d.msgs.push({ who: 'vera', text: 'ИИ сейчас недоступен — продолжим в упрощённом режиме. Выбирай ответы ниже.' });
  d.msgs.push({ who: 'ceo', text: 'Так на чём мы остановились… В чём, по-твоему, настоящая причина?' });
  render(); scrollChat();
}
async function aiSend() {
  const d = S.d, text = (document.getElementById('draft') || {}).value || '';
  if (!text.trim() && !d.att.length) return;
  const att = d.att.slice(); d.att = [];
  att.forEach(k => { if (!S.ev.includes(k) && S.ev.length < 3) S.ev.push(k); });
  d.msgs.push({ who: 'me', text: text.trim() + (att.length ? (text.trim() ? '\n' : '') + att.map(k => '• ' + INS()[k].text).join('\n') : '') });
  d.draft = ''; d.busy = true; d.turns++; render(); scrollChat();
  try {
    d.msgs.push({ who: 'ceo', text: await callAI('chat') }); d.busy = false;
    if (d.turns >= MAX_TURNS) d.stage = 'done';
    render(); scrollChat();
  } catch (e) { fallback(); }
}
async function aiFinish() {
  const c = C(); S.d.busy = true; render();
  try {
    const raw = await callAI('evaluate');
    const j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
    S.cause = c.hyps.some(h => h.id === j.cause) ? j.cause : 'other';
    S.fix = c.fixes.some(f => f.id === j.fix) ? j.fix : 'other';
    S.aiQuality = Math.max(0, Math.min(10, +j.quality || 0));
    S.aiFeedback = String(j.feedback || '');
    evaluate(); go('result');
  } catch (e) { fallback(); }
}
function decide() {
  dInit();
  const c = C(), d = S.d;
  const bubble = m => m.who === 'me'
    ? `<div class="bubble-q" style="white-space:pre-line">${esc(m.text)}</div>`
    : m.who === 'vera'
      ? `<div class="person" style="align-self:center;background:var(--panel2);border-radius:12px;padding:10px 14px">${av('mentor', 28, 'happy')}<span style="font-size:13px;color:var(--soft)">${esc(m.text)}</span></div>`
      : `<div class="msg" style="max-width:85%">${av(c.ceo, 36)}<div class="bubble-a" style="max-width:100%;white-space:pre-line">${esc(m.text)}</div></div>`;
  const chips = S.ins.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${S.ins.map(k => `<button class="line-btn" data-att="${k}" style="font-size:13px;min-height:36px;padding:6px 12px;${d.att.includes(k) ? 'border-color:var(--amber);color:var(--amber)' : ''}">${d.att.includes(k) ? '✓ ' : '+ '}${c.ins[k].text}</button>`).join('')}</div>` : '<span style="font-size:13px;color:var(--mute)">У тебя нет сохранённых инсайтов — доказывать будет сложно.</span>';
  let controls;
  if (d.busy) controls = `<div class="person" style="color:var(--mute)">${av(c.ceo, 28)}<span>${c.ceoName} печатает…</span></div>`;
  else if (d.mode === 'ai' && d.stage !== 'done') controls = `
    <span class="label">Прикрепить инсайты</span>${chips}
    <textarea id="draft" rows="3" placeholder="Напиши своими словами: в чём причина, что предлагаешь и почему…" style="font:inherit;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line2);border-radius:12px;padding:12px 14px;resize:vertical;width:100%">${esc(d.draft)}</textarea>
    <div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;align-items:center"><span style="font-size:12px;color:var(--mute)">Ответов: ${d.turns} из ${MAX_TURNS}</span><div style="display:flex;gap:10px">${d.turns ? '<button class="line-btn" data-finish>Завершить защиту</button>' : ''}<button class="btn" data-send>Отправить</button></div></div>`;
  else if (d.mode === 'ai') controls = `<button class="btn" data-finish>Узнать результат</button>`;
  else if (d.stage === 'cause') controls = `<span class="label">Твой ответ</span>${c.hyps.map(h => `<button class="opt" data-scause="${h.id}"><i></i><span>${h.title}</span></button>`).join('')}`;
  else if (d.stage === 'fix') controls = `<span class="label">Твой ответ</span>${c.fixes.map(f => `<button class="opt" data-sfix="${f.id}"><i></i><span style="display:flex;flex-direction:column"><span>${f.title}</span><span style="font-size:12px;color:var(--mute)">${f.note}</span></span></button>`).join('')}`;
  else if (d.stage === 'ev1' || d.stage === 'ev2') controls = `<span class="label">Ответь инсайтами (до 2)</span>${chips}<button class="btn" data-sev style="align-self:flex-start">Ответить</button>`;
  else controls = `<button class="btn" data-submit>Узнать результат</button>`;
  return `<div class="wrap" style="max-width:860px;display:flex;flex-direction:column;min-height:100vh">
    <header class="top">${logo()}<span style="font-size:13px;color:var(--mute)">День ${S.day} из ${maxDay()}</span></header>
    <button class="back" data-go="work">← Вернуться к работе</button>
    <div style="padding:14px 0 16px"><h1 class="serif" style="margin:0 0 6px;font-weight:500;font-size:clamp(28px,4vw,38px)">Защита решения</h1><p style="margin:0;color:var(--soft);font-weight:300">Убеди CEO — ${c.ceoName} будет задавать неудобные вопросы. Отвечай фактами.${d.mode === 'ai' ? '' : ' <span style="color:var(--mute)">(упрощённый режим)</span>'}</p></div>
    <div id="chat" class="card" style="flex:1;padding:20px;display:flex;flex-direction:column;gap:14px;overflow:auto;max-height:52vh;min-height:260px">${d.msgs.map(bubble).join('')}</div>
    <div style="display:flex;flex-direction:column;gap:10px;padding:16px 0">${controls}</div>
  </div>`;
}

/* ---------- scoring & result ---------- */
function evaluate() {
  const c = C(), ins = c.ins;
  let score = 0;
  if (S.cause === c.cause) score += 35;
  score += S.fix === c.bestFix ? 35 : S.fix === c.partialFix ? 12 : 0;
  if (S.aiQuality != null) score += Math.round(S.aiQuality * 0.8);
  const proofs = S.ev.filter(k => ins[k].hyp === S.cause && ins[k].s > 0);
  const wrong = S.ev.filter(k => !(ins[k].hyp === S.cause && ins[k].s > 0));
  score += Math.min(3, proofs.length) * 6 - wrong.length * 4;
  if (S.ins.includes(c.keyIns)) score += 6;
  if (c.interviewIns.some(k => S.ins.includes(k))) score += 4;
  if (S.day <= Math.round(maxDay() * 0.6)) score += 5;
  if (S.diff === 'hard') score += 8;
  score += S.evScore || 0;
  score = Math.max(0, Math.min(100, score));
  const grade = score >= 92 ? 'S' : score >= 78 ? 'A' : score >= 58 ? 'B' : score >= 38 ? 'C' : 'D';
  const end = c.outcome.ends[S.fix] != null ? c.outcome.ends[S.fix] : c.outcome.ends.other;
  const convinced = proofs.length >= 2 || (S.aiQuality != null && S.aiQuality >= 7);
  const gained = score + S.ins.length * 10;
  const wasNew = !PROG[c.id];
  S.result = { score, grade, end, convinced, proofs: proofs.length, gained, wasNew };
  XP += score;
  const p = PROG[c.id] || {};
  const askedKeys = Object.keys(S.asked), badQ = askedKeys.filter(k => { const [pid, i] = k.split('|'); return c.people[pid].qs[+i].tip; }).length;
  const freeAll = Object.values(S.free || {}).flat(), freeBad = freeAll.filter(f => f.kind !== 'good').length;
  const stats = { qGood: askedKeys.length - badQ + freeAll.length - freeBad, qBad: badQ + freeBad, key: S.ins.includes(c.keyIns) ? 1 : 0, proofs: proofs.length, cause: S.cause === c.cause ? 1 : 0, dayShare: S.day / maxDay() };
  PROG[c.id] = { grade: better(p.grade, grade), bestScore: Math.max(p.bestScore || 0, score), plays: (p.plays || 0) + 1, last: new Date().toISOString(), stats };
  persist(); saveProgress();
  track('case_finish', c.id, { grade, score, days: S.day, insights: S.ins.length, ai: S.aiQuality != null });
}
const EXPERT_T = { product: 'Как думал бы опытный продакт', project: 'Как думал бы опытный проджект-менеджер', marketing: 'Как думал бы опытный маркетолог', data: 'Как думал бы опытный аналитик' };
const LESSON_T = { product: 'УРОК ПРОДАКТА', project: 'УРОК ПРОДЖЕКТА', marketing: 'УРОК МАРКЕТОЛОГА', data: 'УРОК АНАЛИТИКА' };
/* the breakdown of false leads and weak solutions, built from the case data */
function trapsView(c) {
  const ins = Object.values(c.ins), keyT = c.ins[c.keyIns] ? c.ins[c.keyIns].text : '';
  const li = arr => arr.length ? `<ul>${arr.map(t => `<li>${t}</li>`).join('')}</ul>` : '';
  const hyps = c.hyps.filter(h => h.id !== c.cause).map(h => {
    const pro = ins.filter(x => x.hyp === h.id && x.s > 0).map(x => x.text), con = ins.filter(x => x.hyp === h.id && x.s < 0).map(x => x.text);
    const mine = S.cause === h.id;
    return `<div class="trap ${mine ? 'mine' : ''}"><div class="traphd"><b class="serif">«<span>${h.title}</span>»</b>${mine ? '<span class="trapme">Твой выбор</span>' : ''}</div>
      ${pro.length ? `<span class="label">Почему кажется правдой</span>${li(pro)}` : ''}
      <span class="label">Что опровергает</span>${li(con.length ? con : [keyT])}</div>`;
  }).join('');
  const fixes = c.fixes.filter(f => f.id !== c.bestFix).map(f => { const mine = S.fix === f.id; return `<div class="trap ${mine ? 'mine' : ''}"><div class="traphd"><b class="serif">«<span>${f.title}</span>»</b>${mine ? '<span class="trapme">Твой выбор</span>' : ''}</div><p>${c.heads[f.id] || c.heads.other}</p>${f.id === c.partialFix ? '<span class="trapnote">Частичное решение: помогает, но не убирает причину.</span>' : ''}</div>`; }).join('');
  const best = c.fixes.find(f => f.id === c.bestFix);
  return `<section class="card traps"><span class="serif" style="font-size:22px">Разбор ловушек</span><p class="trapsub">Почему ложные следы выглядят убедительно и чем плохи другие решения.</p>
    <div class="trapgrid"><div><span class="label" style="color:var(--rose)">Ложные гипотезы</span>${hyps}</div>
    <div><span class="label" style="color:var(--rose)">Слабые решения</span>${fixes}<div class="trap best"><div class="traphd"><b class="serif">«<span>${best.title}</span>»</b><span class="trapme ok">Лучшее решение</span></div><p>${c.heads.win}</p></div></div></div></section>`;
}
function result() {
  const c = C(), R = S.result, good = S.fix === c.bestFix, o = c.outcome;
  const title = good && S.cause === c.cause ? c.heads.win : good ? c.heads.lucky : c.heads[S.fix] || c.heads.other;
  const kicker = good && S.cause === c.cause ? 'Причина найдена' : good ? 'Повезло' : S.fix === c.partialFix ? 'Частичный успех' : 'Ложный след';
  const weeks = [0, .3, .6, .85, 1].map(k => o.start + (R.end - o.start) * k);
  const maxW = Math.max(...weeks, o.start * 1.15);
  const conf = good ? ['#F2B56B', '#5FB3A8', '#C9B6E4', '#E39A8C', '#9FC7E6'].flatMap((col, i) => [`<i class="conf" style="background:${col};left:${8 + i * 19}%;top:${10 + (i % 2) * 14}px;transform:rotate(${i * 37}deg)"></i>`, `<i class="conf" style="background:${col};right:${6 + i * 15}%;bottom:${14 + (i % 3) * 10}px;transform:rotate(${-i * 29}deg)"></i>`]).join('') : '';
  const ceoLine = good ? (R.convinced ? c.ceoLines.winSure : c.ceoLines.win) : c.ceoLines[S.fix] || c.ceoLines.other;
  const path = c.path.map(([k, t]) => { const ok = [].concat(k).some(x => S.ins.includes(x)); return `<div style="display:flex;gap:12px;align-items:flex-start"><span class="check" style="${ok ? 'background:var(--teal);color:var(--onacc)' : 'border:1px solid var(--rose);color:var(--rose)'}">${ok ? '✓' : '!'}</span><span style="line-height:1.55;${ok ? '' : 'color:var(--soft)'}">${ok ? t : 'Пропущено: ' + t.charAt(0).toLowerCase() + t.slice(1)}</span></div>`; }).join('');
  const badQs = Object.keys(S.asked).filter(k => { const [pid, i] = k.split('|'); return c.people[pid].qs[+i].tip; }).length;
  const fixTitle = S.fix === 'other' ? '<span>Твоё решение не повлияло на настоящую причину.</span>' : `<span>Ты выбрала:</span> «<span>${c.fixes.find(f => f.id === S.fix).title}</span>».`;
  const tl = SIMS(caseTrack(c)), nxt = c.real ? null : tl[tl.indexOf(c) + 1];
  const lv = level();
  return `<div class="wrap" style="max-width:1100px">
    <header class="top">${logo()}<span style="font-size:12px;letter-spacing:.18em;color:var(--amber);font-weight:600">КЕЙС ${c.n} · ИТОГ</span></header>
    <section class="card" style="position:relative;overflow:hidden;margin-top:28px;padding:clamp(24px,4vw,40px);display:flex;flex-wrap:wrap;gap:32px;align-items:center;border-color:var(--line2)">${conf}
      <div class="grade">${R.grade}</div>
      <div style="flex:1 1 340px;display:flex;flex-direction:column;gap:10px"><span class="label" style="color:${good ? 'var(--teal)' : 'var(--rose)'}">${kicker}</span><h1 class="serif" style="margin:0;font-weight:500;font-size:clamp(28px,4vw,36px);line-height:1.2">${title}</h1><p style="margin:0;font-weight:300;color:var(--soft);line-height:1.7">${fixTitle} <span>Через 4 недели</span> — <span>${o.label}</span>: <span>${R.end}${o.unit}</span>.</p></div>
      <div style="flex:0 1 220px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:flex-end;gap:8px;height:90px" role="img" aria-label="${o.label} через 4 недели: ${R.end}${o.unit}">${weeks.map((v, i) => `<i style="flex:1;height:${Math.max(4, v / maxW * 100)}%;background:${i === 4 ? (good ? 'var(--teal)' : 'var(--rose)') : 'var(--bar)'};border-radius:4px 4px 0 0"></i>`).join('')}</div><span class="serif" style="font-size:26px">${o.start}${o.unit} → <span style="color:${good ? 'var(--teal)' : 'var(--rose)'}">${R.end}${o.unit}</span></span></div>
    </section>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px;margin-top:18px">
      <div class="card msg" style="padding:20px">${av(c.userLine.who, 48, good ? 'happy' : 'sad')}<div><div style="font-size:13px;color:var(--mute)">${c.userLine.label}</div><div class="quote" style="font-size:17px">«${good ? c.userLine.win : c.userLine.lose}»</div></div></div>
      <div class="card msg" style="padding:20px">${av(c.ceo, 48, good ? 'happy' : 'sad')}<div><div style="font-size:13px;color:var(--mute)">${c.ceoName} · CEO</div><div class="quote" style="font-size:17px">«${ceoLine}»</div></div></div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start;margin-top:18px">
      <section class="card" style="flex:999 1 460px;padding:24px;display:flex;flex-direction:column;gap:14px"><span class="serif" style="font-size:22px">Твой путь</span>
        ${S.aiFeedback ? `<div class="person" style="align-items:flex-start;background:var(--panel2);border-radius:12px;padding:14px 16px">${av('mentor', 36, 'happy')}<span style="font-size:14px;color:var(--soft);line-height:1.6"><b style="color:var(--ink)">Вера о твоей защите:</b> ${esc(S.aiFeedback)}</span></div>` : ''}${path}
        ${badQs ? `<div style="font-size:14px;color:var(--soft)">Вопросов о мнении или будущем в интервью: <b style="color:var(--amber)">${badQs}</b>. Такие вопросы дают вежливые, но пустые ответы.</div>` : ''}
        <div style="font-size:14px;color:var(--soft)">Доказательств в решении: <b style="color:var(--amber)">${R.proofs}</b>${R.convinced ? '' : ' — руководителю нужно хотя бы два, чтобы поверить.'} · Потрачено дней: <b style="color:var(--amber)">${S.day}</b> из ${maxDay()}</div>
        ${S.evDone ? `<div style="font-size:14px;color:var(--soft);line-height:1.6;border-left:2px solid var(--rose);padding-left:12px"><b style="color:var(--ink)">Неожиданная ситуация:</b> ${eventOf()[S.evDone].res}</div>` : ''}
        <details class="expert" ${S.cause !== c.cause ? 'open' : ''}><summary>${EXPERT_T[caseTrack(c)] || EXPERT_T.product}</summary><ol>${c.path.map(([k, t]) => `<li>${t}</li>`).join('')}<li><span>Отбросить ложные следы:</span> ${c.hyps.filter(h => h.id !== c.cause).map(h => '«<span>' + h.title + '</span>»').join(', ')} <span>— у них нет сильных фактов.</span></li><li><span>Вывод: причина —</span> «<span>${c.hyps.find(h => h.id === c.cause).title}</span>». <span>Решение —</span> «<span>${c.fixes.find(f => f.id === c.bestFix).title}</span>».</li></ol></details>
        <div style="background:var(--panel2);border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:6px"><span class="label" style="color:var(--amber)">Что было на самом деле</span><p style="margin:0;font-weight:300;line-height:1.7;color:var(--body)">${c.truth}</p></div>
      </section>
      <aside style="flex:1 1 280px;display:flex;flex-direction:column;gap:16px">
        <div class="card" style="padding:22px;display:flex;flex-direction:column;gap:12px;border-color:var(--amber);box-shadow:0 0 40px color-mix(in srgb,var(--amber) 12%,transparent)"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="label">Опыт</span><b style="color:var(--amber)">+${R.gained}</b></div><span class="serif" style="font-size:22px">Уровень ${lv.n} · <span class="it">${lv.name}</span></span><div class="bar" style="height:4px"><i style="width:${levelPct()}%"></i></div>${nxt ? `<span style="font-size:13px;color:var(--soft)">${R.wasNew ? 'Открыт' : 'Доступен'} кейс ${nxt.n}: «${nxt.title}»</span>` : '<span style="font-size:13px;color:var(--soft)">Ты прошла все кейсы. Новые скоро появятся!</span>'}</div>
        <div class="ins" style="padding:20px;transform:rotate(-1deg)"><span style="font-size:11px;letter-spacing:.16em;color:color-mix(in srgb,var(--amber) 55%,var(--paperink));font-weight:700">${LESSON_T[caseTrack(c)] || LESSON_T.product}</span><span class="serif" style="font-size:19px">${c.lesson.text}</span><span style="font-size:13px;color:#5C5547">${c.lesson.note}</span></div>
        ${user ? `<div class="card" style="padding:18px 20px;display:flex;gap:12px;align-items:center;background:var(--panel2)"><span class="check" style="background:var(--teal);color:var(--onacc)">✓</span><span style="font-size:14px;color:var(--soft)">Прогресс сохранён в аккаунте <b style="color:var(--ink)">${esc(user.name)}</b></span></div>` : `<div class="card" style="padding:22px;display:flex;flex-direction:column;gap:12px;background:var(--panel2)"><span class="serif" style="font-size:20px">Сохрани свой прогресс</span><span style="font-size:14px;color:var(--soft);line-height:1.6">Создай аккаунт, чтобы не потерять уровень и результаты и играть с любого устройства.</span><button class="btn" data-auth="signup">Создать аккаунт</button><button class="line-btn" data-auth="login" style="text-align:center">У меня уже есть аккаунт</button></div>`}
        ${nxt ? `<button class="btn" data-case="${nxt.id}">Следующий кейс →</button>` : ''}
        <button class="line-btn" data-go="hub" style="text-align:center">Все кейсы</button><button class="line-btn" data-case="${c.id}" style="text-align:center">Пройти кейс заново</button>
      </aside>
    </div>
    ${trapsView(c)}
  </div>`;
}

/* ---------- home, intro, hub, case brief ---------- */

/* ---------- daily task: «word in action» + streak ---------- */
const plural = (n, one, few, many) => { if (LANG === 'en') return n === 1 ? one : many; const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many; };
const GW = t => GLOSSARY.find(g => g.t === t) || { t, en: '', d: '', ex: '' };
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() - off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const localDayN = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
function seededOrder(n, seed) { const a = [...Array(n).keys()]; let x = (seed * 9301 + 49297) % 233280; for (let i = n - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function dailyPool(tr = TRACK) {
  const D = window.BPM_DAILY || { product: [] };
  if (tr === 'product' || !D[tr]) return D.product;
  const own = D[tr].map(x => x.w);
  return D[tr].concat(D.product.filter(x => SHARED[tr].includes(x.w) && !own.includes(x.w)));
}
function dailyTask(tr = TRACK) {
  const pool = dailyPool(tr); if (!pool.length) return null;
  const n = localDayN(), it = pool[seededOrder(pool.length, ({ project: 7, marketing: 11, data: 5 })[tr] || 3)[n % pool.length]];
  const all = [it.w, ...it.o];
  return { w: it.w, s: it.s, opts: seededOrder(3, n).map(i => all[i]) };
}
const dailyDone = (tr = TRACK) => (DAILY.hist || {})[dayKey(0) + '|' + tr];
const dailyStreak = () => DAILY.last === dayKey(0) || DAILY.last === dayKey(1) ? DAILY.streak || 0 : 0;
function dailyAnswer(k) {
  const t = dailyTask(); if (!t || dailyDone()) return;
  const pick = t.opts[k], ok = pick === t.w, today = dayKey(0);
  if (DAILY.last !== today) { DAILY.streak = DAILY.last === dayKey(1) ? (DAILY.streak || 0) + 1 : 1; DAILY.last = today; DAILY.best = Math.max(DAILY.best || 0, DAILY.streak); }
  const hist = Object.assign({}, DAILY.hist, { [today + '|' + TRACK]: { w: t.w, pick, ok } });
  DAILY.hist = Object.fromEntries(Object.entries(hist).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 90));
  if (ok) XP += 10;
  store.set('becomepm-daily', DAILY); persist(); saveProgress();
  track('daily', null, { ok, w: t.w, tr: TRACK, streak: DAILY.streak });
  S.dailyJust = true; render();
}
const flame = (sz = 18) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true" style="flex:none"><path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1.2-4 2.5-5 .2 1.8 1 2.8 2 3.2C11 8.5 11.5 5 12 2z" fill="var(--amber)"/><path d="M12 13c.6 1.6 2.2 2.2 2.2 4.2a2.2 2.2 0 0 1-4.4 0c0-1.2.7-2 1.3-2.4.2.7.5 1 .9 1.1-.1-1.1-.1-2 0-2.9z" fill="var(--bg)" opacity=".55"/></svg>`;
const WDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
function dailyWeek() {
  const hist = DAILY.hist || {};
  return `<div class="dweek" aria-label="Последние 7 дней">${Array.from({ length: 7 }, (_, i) => 6 - i).map(off => {
    const k = dayKey(off), d = new Date(); d.setDate(d.getDate() - off);
    const done = Object.keys(hist).some(h => h.startsWith(k + '|'));
    return `<div class="${done ? 'on' : ''} ${off === 0 ? 'today' : ''}"><i>${done ? '✓' : ''}</i><small>${WDAYS[d.getDay()]}</small></div>`;
  }).join('')}</div>`;
}
function dailyCard() {
  const t = dailyTask(); if (!t) return '';
  const done = dailyDone(), st = dailyStreak();
  return `<section class="card dailycard">
    <div class="dleft">${flame(30)}<div style="display:flex;flex-direction:column;gap:4px">
      <span class="label" style="color:var(--amber)">Задача дня · 1 минута</span>
      <span class="serif" style="font-size:21px">${done ? 'Готово на сегодня' : 'Новая ситуация ждёт тебя'}</span>
      <span style="color:var(--soft);font-size:14px">${st ? `<span>Серия:</span> <b>${st}</b> <span>${plural(st, 'день', 'дня', 'дней')} подряд</span>` : '<span>Решай каждый день и собирай серию.</span>'}</span>
    </div></div>
    <button class="${done ? 'line-btn' : 'btn'}" data-nav="daily">${done ? 'Посмотреть' : 'Решить'}</button>
  </section>`;
}
function daily() {
  const t = dailyTask();
  if (!t) return `<div class="pagein"><h1 class="serif pageh">Задача дня</h1><p class="lead">Скоро здесь появятся задачи.</p></div>`;
  const rec = dailyDone(), w = GW(t.w), st = dailyStreak(), just = S.dailyJust;
  const opt = (x, k) => { const g = GW(x), cls = !rec ? '' : x === t.w ? 'ok' : x === rec.pick ? 'bad' : 'dim'; return `<button class="pitem qopt ${cls}" data-dopt="${k}" ${rec ? 'disabled' : ''}><span><b>${g.t}</b> ${LANG === 'en' ? '' : `<small style="color:var(--mute)">${g.en}</small>`}</span></button>`; };
  return `<div class="pagein">
    <div class="dhead">
      <div><h1 class="serif pageh" style="margin-bottom:6px">Задача дня</h1><p class="lead" style="margin:0">Одна короткая ситуация из работы каждый день. Узнай, о каком слове идёт речь.</p></div>
      <div class="card dstreak">${flame(34)}<div style="display:flex;flex-direction:column"><span class="serif" style="font-size:30px;line-height:1">${st}</span><span style="font-size:13px;color:var(--soft)">${plural(st, 'день', 'дня', 'дней')} подряд</span></div><div class="dbest"><span>Рекорд:</span> <b>${DAILY.best || 0}</b></div></div>
    </div>
    ${dailyWeek()}
    <div class="card flash">
      <span class="label">Ситуация</span>
      <p class="qprompt">${t.s}</p>
      <span class="label" style="margin-top:4px">Как это называется?</span>
      <div class="popts">${t.opts.map(opt).join('')}</div>
      ${rec ? `<div class="presult ${rec.ok ? 'good' : 'bad'}">
        <span class="serif" style="font-size:20px">${rec.ok ? (just ? 'Верно! +10 опыта' : 'Верно!') : 'Не совсем'}</span>
        <p style="margin:0;line-height:1.65"><b>${w.t}</b> ${LANG === 'en' ? '' : `<small style="color:var(--mute)">${w.en}</small>`} — <span>${w.d}</span></p>
        <p class="ex" style="margin:0">${w.ex}</p>
      </div>
      ${just && st ? `<div class="dcheer">${flame(22)}<span>${st === 1 ? '<span>Первый день серии! Возвращайся завтра, чтобы продолжить.</span>' : `<span><b>${st}</b> ${plural(st, 'день', 'дня', 'дней')} подряд! Возвращайся завтра.</span>`}</span></div>` : `<p style="margin:0;color:var(--mute);font-size:14px">Новая ситуация появится завтра.</p>`}
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">${laterBtn(w.t)}<button class="line-btn" data-nav="practice">Ещё практика</button></div>` : ''}
    </div>
  </div>`;
}

/* ---------- home: career map ---------- */
const CASE_EMOJI = { fitstart:'🏋️', live:'🎰', bonus:'🎁', bystro:'🛵', nova:'💳', vip:'👑', arena:'⚽', lumo:'📰', traffic:'📣', taxi:'🚕', pjscope:'📱', pjdeps:'🛒', pjbudget:'📦', pjestimate:'⏳', pjrisk:'🏆', pjcomms:'🛍️', pjwip:'🎨', pjstake:'⚖️', pjadopt:'🏷️', pjcrit:'🚚', pjretro:'🎲', pjroles:'🐷', pjbuffer:'🥦', mkaudience:'🧘', mkchannel:'🛋️', mklanding:'🎯', mkretention:'☕', mkpricing:'🏷️', mkattrib:'🧭', mkposition:'🍱', mkab:'✉️', mkfatigue:'🧩', mkleads:'🤝', burbn:'📍', airbnb:'🏠', snap:'👻', qwikster:'🎬', newsfeed:'📰', spotify:'🎧', duolingo:'🦉', uber:'🚗', dtmix:'🛒', dttrack:'🍽️', dtoutlier:'🐋', dtcohort:'🗣️', dtcorr:'📝', dtdupe:'🧾', dtseason:'🏔️', dtsample:'🥗', dtdef:'🎧', dtfunnel:'💳' };
const PASTELS = ['#C8F0DD', '#FFD9E6', '#CDE8FF', '#FFE7A3', '#E3DBFF', '#FFD6C2'];
function catmullPath(P) {
  let d = `M ${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
    d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function caseMap() {
  const list = SIMS(TRACK), cur = nextCase(), allDone = list.every(c => PROG[c.id]);
  const ci = allDone ? list.length - 1 : list.indexOf(cur);
  let start = Math.max(0, ci - 3), end = Math.min(list.length, start + 6); start = Math.max(0, end - 6);
  const nodes = list.slice(start, end), n = nodes.length;
  const XS = [16, 46, 80, 66, 32, 82], YT = [86, 62, 74, 42, 20, 14];
  const ys = YT.slice(0, n), lo = Math.min(...ys), hi = Math.max(...ys);
  const pos = nodes.map((c, i) => [XS[i], n === 1 ? 50 : +(14 + (ys[i] - lo) / ((hi - lo) || 1) * 70).toFixed(1)]);
  const pts = (start > 0 ? [[2, 98]] : []).concat(pos, end < list.length ? [[97, 3]] : []);
  const donePts = (start > 0 ? [[2, 98]] : []).concat(pos.slice(0, allDone ? n : Math.max(0, ci - start) + 1));
  const tile = (c, i) => {
    const done = !!PROG[c.id], isCur = !allDone && c === cur, open = done || isCur || unlocked(c), [x, y] = pos[i];
    return `<div class="mnode ${done ? 'is-done' : ''} ${isCur ? 'is-cur' : ''} ${open ? '' : 'is-lock'}" style="left:${x}%;top:${y}%">
      ${isCur ? `<span class="youare"><span>Ты здесь</span> · <span>кейс ${c.n}</span></span>` : ''}
      <button class="mtile" ${open ? `data-case="${c.id}"` : 'disabled'} style="background:${isCur ? 'var(--amber)' : PASTELS[(c.n - 1) % PASTELS.length]}" aria-label="${esc(c.company)}"><span aria-hidden="true">${CASE_EMOJI[c.id] || '💼'}</span>${done ? '<i class="mcheck" aria-hidden="true">✓</i>' : ''}${done && PROG[c.id].grade ? `<i class="mgrade">${PROG[c.id].grade}</i>` : ''}</button>
      <b data-notr>${esc(c.company)}</b><small>${done ? 'Пройден' : isCur ? '≈ 15 минут' : open ? 'Открыт' : 'Закрыто'}</small>
    </div>`;
  };
  return `<div class="cmap">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${catmullPath(pts)}" class="mroad"/><path d="${catmullPath(pts)}" class="mroad2"/>${donePts.length > 1 ? `<path d="${catmullPath(donePts)}" class="mdone"/>` : ''}</svg>
    ${nodes.map(tile).join('')}
  </div>`;
}
function veraCard() {
  const list = SIMS(TRACK), cur = nextCase(), allDone = list.every(c => PROG[c.id]), any = list.some(c => PROG[c.id]);
  const name = user && user.name && user.name !== (user.email || '').split('@')[0] ? user.name.split(' ')[0] : '';
  const last = [...list].reverse().find(c => PROG[c.id]);
  const msg = !any ? `${name ? `<span>Привет,</span> <span data-notr>${esc(name)}</span>! ` : '<span>Привет!</span> '}<span>Я Вера, твой наставник. Начнём с первой компании:</span> <b data-notr>${esc(cur.company)}</b>. <span>Кейс займёт около 15 минут.</span>`
    : allDone ? '<span>Все кейсы курса пройдены! Попробуй реальные истории компаний или потренируйся в практике.</span>'
    : `${name ? `<span data-notr>${esc(name)}</span>, <span>хорошая работа в</span>` : '<span>Хорошая работа в</span>'} <b data-notr>${esc(last.company)}</b>! <span>Следующая компания —</span> <b data-notr>${esc(cur.company)}</b>: <span>«${cur.title}»</span>`;
  const btn = !any ? `<button class="btn" data-go="start">Начать первый кейс →</button>` : allDone ? `<button class="btn" data-nav="${TRACK !== 'product' ? 'practice' : 'real'}">${TRACK !== 'product' ? 'К практике' : 'Реальные кейсы'} →</button>` : `<button class="btn" data-case="${cur.id}"><span>Продолжить: кейс ${cur.n}</span> →</button>`;
  return `<section class="card hcard vera"><div class="vhead">${av('mentor', 44, 'happy')}<div><b>Вера</b><small>твой наставник · сейчас</small></div></div><div class="vbub">${msg}</div>${btn}</section>`;
}
function dailyHomeCard() {
  const t = dailyTask(); if (!t) return '';
  const done = dailyDone(), st = dailyStreak(), hist = DAILY.hist || {};
  const dots = Array.from({ length: 7 }, (_, i) => 6 - i).map(off => { const k = dayKey(off), on = Object.keys(hist).some(h => h.startsWith(k + '|')); return `<i class="${on ? 'on' : ''} ${off === 0 && !on ? 'today' : ''}">${on ? '✓' : off === 0 ? '?' : ''}</i>`; }).join('');
  return `<button class="card hcard dailyh" data-nav="daily"><span class="dflame" aria-hidden="true">🔥</span><span class="dbody"><span class="label">Задача дня · 1 минута</span><b>${st ? `<span>${st}</span> <span>${plural(st, 'день', 'дня', 'дней')} подряд</span>` : done ? 'Готово на сегодня' : 'Новая ситуация ждёт'}</b><span class="ddots">${dots}</span></span><span class="dgo" aria-hidden="true">→</span></button>`;
}
function ladderCard() {
  const lv = level(), left = Math.max(0, lv.to - XP);
  return `<button class="card hcard ladder" data-nav="path"><span class="label">Карьерная лестница</span><span class="lsteps">${LEVELS.map((l, i) => [l, i]).reverse().map(([l, i]) => `<span class="lstep ${i + 1 < lv.n ? 'd' : i + 1 === lv.n ? 'now' : ''}"><i></i><span>${l[1]}</span>${i + 1 === lv.n && i < LEVELS.length - 1 ? `<em>ещё ${left} опыта</em>` : ''}</span>`).join('')}</span></button>`;
}
const ARCH = ['linear-gradient(180deg,#5FD3A3,#2FA67A)', 'linear-gradient(180deg,#F59BC2,#D9608F)', 'linear-gradient(180deg,#8FB8FF,#5B7FE0)', 'linear-gradient(180deg,#FFD78A,#E9A93C)', 'linear-gradient(180deg,#C5B2FF,#8F72E8)', 'linear-gradient(180deg,#9FE3F2,#3FA9C4)'];
function greetWord() { const h = new Date().getHours(); return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер'; }
function nextStep() {
  const P = planGet();
  if (P) { const it = P.items.find(x => !planDone(x)); if (it) return { k: it.type, r: it.ref, pt: it.pt, it, label: `<span>Мой план</span> · <span>${PLAN_KIND[it.type]}</span>`, title: it.title, icon: it.type === 'case' ? (CASE_EMOJI[it.ref] || '💼') : PLAN_ICON[it.type], min: it.min }; }
  const mods = CK();
  for (let k = 0; k < mods.length; k++) {
    const m = mods[k], lab = `<span>Модуль</span> ${k + 1} · ${NT(m.t)}`;
    for (const id of m.lessons) { const l = lessonOf(id); if (!l) continue; const z = lessonStat(l); if (!z.n || z.d < z.n) return { k: 'lesson', r: id, label: `${lab} · <span>Урок</span> ${sectionNum(l, lessonList(l))}`, title: l.title, icon: '🎓', min: 10, started: z.d > 0 }; }
    if (!ckPassed(m.id)) return { k: 'check', r: m.id, label: lab, title: 'Контрольная по модулю', icon: '📝', min: 6 };
    if (!hwGet(m.id)) return { k: 'hw', r: m.id, label: lab, title: 'Домашнее задание', icon: '✍️', min: 15 };
  }
  const c = nextCase(); if (c && !PROG[c.id]) return { k: 'case', r: c.id, label: `<span>Кейс ${c.n}</span> · <span data-notr>${esc(c.company)}</span>`, title: c.title, icon: CASE_EMOJI[c.id] || '💼', min: 15 };
  return P && !P.items.some(x => !planDone(x)) ? null : (ptypes().some(x => x[0] === 'exam') && !((store.get('becomepm-exam', {}) || {})[TRACK]) ? { k: 'exam', r: 'final', label: '<span>Финал курса</span>', title: 'Итоговый экзамен', icon: '🏅', min: 15 } : null);
}
function stepOpen(k, r) {
  if (k === 'case') { if (!store.get('becomepm-seen2', false)) { store.set('becomepm-seen2', true); S.step = 0; return go('intro'); } return startCase(r); }
  const P = planGet(), it = P && P.items.find(x => x.type === k && x.ref === r);
  planOpen(it || { type: k, ref: r });
}
function home() {
  const list = SIMS(TRACK), cur = nextCase(), allDone = list.every(c => PROG[c.id]), any = list.some(c => PROG[c.id]);
  const done = list.filter(c => PROG[c.id]).length, name = user && user.name && user.name !== (user.email || '').split('@')[0] ? user.name.split(' ')[0] : '';
  const ci = allDone ? list.length - 1 : list.indexOf(cur);
  let start = Math.max(0, ci - 3), end = Math.min(list.length, start + 6); start = Math.max(0, end - 6);
  const win = list.slice(start, end);
  const lesDone = LES().some(l => lessonStat(l).d > 0), fresh = !any && !lesDone && !planGet() && !Object.keys(store.get('becomepm-checks', {}) || {}).length;
  const mods = CK(), modsDone = mods.filter(m => ckPassed(m.id)).length, step = nextStep();
  const node = (c, i) => {
    const d = !!PROG[c.id], isCur = !allDone && c === cur, open = d || isCur || unlocked(c);
    return `${i ? `<span class="aln ${d || isCur ? '' : 'off'}"></span>` : ''}<button class="anode ${open ? '' : 'lk'}" ${open ? `data-case="${c.id}"` : 'disabled'} aria-label="${esc(c.company)}"><span class="arch" style="${isCur || !open ? '' : `background:${ARCH[(c.n - 1) % ARCH.length]}`}" aria-hidden="true">${CASE_EMOJI[c.id] || '💼'}</span>${isCur ? `<b data-notr>${esc(c.company)}</b>` : `<span data-notr>${esc(c.company)}</span>`}${d && PROG[c.id].grade ? `<span class="gr">${PROG[c.id].grade}</span>` : ''}</button>`;
  };
  const dd = dailyDone(), st = dailyStreak();
  const hello = `<div class="ahello"><span>${greetWord()}</span>${name ? `, <span data-notr>${esc(name)}</span>` : ''}</div>
        <h1 class="abig"><span>Думай как</span><br><span class="holo">${TT({ product:'продакт.', project:'проджект.', marketing:'маркетолог.', data:'аналитик.' })}</span></h1>`;
  const card = step ? `<section class="card acont astep">
        <span class="label">${fresh ? '<span>Шаг 1</span>' : '<span>Следующий шаг</span>'}</span>
        <span class="arch" aria-hidden="true">${step.icon}</span>
        <span class="label" style="color:var(--mute)">${step.label}</span>
        <p class="q">${step.title}</p>
        <button class="btn" data-stepk="${step.k}" data-stepr="${step.r}"><span>${fresh ? 'Начать первый урок' : step.started ? 'Продолжить' : 'Начать'}</span> →</button>
        <small style="color:var(--mute);margin-top:6px">~${step.min} <span>мин</span></small>
      </section>` : `<section class="card acont astep"><span class="arch" aria-hidden="true">🎉</span><p class="q">Курс пройден!</p><button class="btn" data-nav="practice">К практике →</button></section>`;
  if (fresh) return `<div class="pagein">
    <div class="atop">
      <div>${hello}
        <p class="alead"><span>Курс из</span> ${mods.length} <span>модулей: короткие уроки, контрольные, домашние задания с проверкой ИИ и кейсы компаний, похожих на настоящие.</span></p>
        <div class="amob">${card}</div>
        <ol class="ahow">
          <li><b>🎓 <span>Учись</span></b><span>Урок — 10 минут: объяснение и задания с разбором.</span></li>
          <li><b>📝 <span>Проверяй себя</span></b><span>После модуля — контрольная и домашнее задание.</span></li>
          <li><b>💼 <span>Применяй</span></b><span>Кейсы компаний, собеседование и проект для портфолио.</span></li>
        </ol>
        <p class="asave" style="margin-top:18px"><span>Мало времени?</span> <button class="navlink" data-go="plan" style="padding:0;min-height:0;color:var(--amber)">Составь план на каждый день</button></p>
      </div>
      <div class="adesk">${card}</div>
    </div>
  </div>`;
  return `<div class="pagein">
    <div class="atop">
      <div>${hello}
        <p class="alead">${mods.length ? `<span>Модулей пройдено:</span> <b>${modsDone}</b> <span>из</span> <b>${mods.length}</b> · <span>кейсов:</span> <b>${done}</b> <span>из</span> <b>${list.length}</b>.` : `<span>Ты прошла</span> <b>${done}</b> <span>из</span> <b>${list.length}</b> <span>компаний.</span>`}</p>
        <div class="apills">
          <button class="apill" data-nav="practice">🎓 <span>Все уроки и практика</span></button>
          <button class="apill ${dd ? '' : 'hot'}" data-nav="daily">🎯 <span>${dd ? (st ? `Серия: ${st}` : 'Задача дня ✓') : 'Задача дня · 1 мин'}</span></button>
          ${planGet() ? '' : '<button class="apill" data-go="plan">🗺 <span>Составить план</span></button>'}
          ${LATER.length ? `<button class="apill" data-lib="glossary">📖 <span>Повторить слов: ${LATER.length}</span></button>` : ''}
        </div>
        ${!user && (Object.keys(PROG).length || XP > 0) ? '<p class="asave"><button class="navlink" data-auth="signup" style="padding:0;min-height:0;color:var(--amber)">Войди</button>, <span>чтобы не потерять прогресс.</span></p>' : ''}
      </div>
      ${card}
    </div>
    ${planGet() ? planHomeCard() : ''}
    <h2 class="serif ahead2">Кейсы компаний</h2>
    <div class="card astrip" style="margin-top:12px" aria-label="Кейсы компаний">${win.map(node).join('')}</div>
  </div>`;
}

function intro() {
  const st = Math.min(S.step || 0, 1);
  const pages = [
    { label:'Что это за игра', html:`<h1 class="serif" style="margin:0;font-weight:500;font-size:clamp(32px,5vw,46px);line-height:1.1">Ты — <span class="it" style="color:var(--amber)">продакт-менеджер</span></h1>
      <p class="lead">Продакт-менеджер решает, <b>что</b> делать в продукте и <b>почему</b>. Он не пишет код и не рисует дизайн — он разбирается, что на самом деле нужно людям, и помогает команде сделать именно это.</p>
      <p class="lead">В каждом кейсе у компании проблема. Твоя задача — понять, почему она случилась, и предложить решение.</p>
      <div style="display:flex;flex-direction:column;gap:10px"><span class="label">С тобой во всех кейсах</span><div class="teamgrid" style="max-width:680px">
        <div class="card person" style="padding:16px">${av('me', 48)}<div><b style="font-weight:600">Ты</b><div style="font-size:13px;color:var(--soft);line-height:1.5">продакт-менеджер. В каждом кейсе — новая компания и новая команда</div></div></div>
        <div class="card person" style="padding:16px">${av('mentor', 48, 'happy')}<div><b style="font-weight:600">Вера</b><div style="font-size:13px;color:var(--soft);line-height:1.5">твой наставник. Подсказывает по ходу работы и разбирает твою защиту</div></div></div>
      </div></div>` },
    { label:'Как играть', html:`<h1 class="serif" style="margin:0;font-weight:500;font-size:clamp(30px,4.5vw,42px);line-height:1.1">Всё просто</h1>${howList()}` }
  ];
  const p = pages[st];
  return `<div class="wrap" style="max-width:1000px;min-height:100vh;display:flex;flex-direction:column">
    <header class="top">${logo()}<span style="font-size:13px;color:var(--mute)">${st + 1} из 2 · ${p.label}</span></header>
    <button class="back" data-go="home">← На главную</button>
    <div class="step" style="padding:clamp(28px,5vw,56px) 0;display:flex;flex-direction:column;gap:22px;flex:1">${p.html}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;border-top:1px solid var(--line);padding-top:20px;flex-wrap:wrap">${dots(st, 2)}<div style="display:flex;gap:10px">${st ? '<button class="line-btn" data-step="-1">Назад</button><button class="btn" data-go="hub">К кейсам</button>' : '<button class="btn" data-step="1">Дальше</button>'}</div></div>
  </div>`;
}
const dots = (st, n) => `<div style="display:flex;gap:6px;align-items:center" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="width:${i === st ? 26 : 8}px;height:8px;border-radius:4px;background:${i <= st ? 'var(--amber)' : 'var(--line2)'};transition:width .3s"></i>`).join('')}</div>`;
const HOW = [
  ['Ищи подсказки', 'Смотри графики, говори с пользователями, читай жалобы, спрашивай коллег. На всё у тебя 20 рабочих дней — каждый шаг тратит время.'],
  ['Сохраняй важное', 'Нашла что-то интересное — нажми «Сохранить инсайт». Так ты собираешь доказательства.'],
  ['Спрашивай правильно', 'Лучше спросить «Что вы делали?», чем «Вам понравилось?». О своих поступках люди рассказывают честнее, чем о мнениях.'],
  ['Убеди руководителя', 'Скажи, в чём причина и что делать. Руководитель будет спорить — отвечай фактами, которые нашла.']
];
const howList = () => `<div class="howlist">${HOW.map(([t, d], i) => `<div class="howrow"><span class="serif it">${['I', 'II', 'III', 'IV'][i]}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>`;

function hub() {
  const sim = SIMS(TRACK), real = REALS(), isReal = TRACK === 'product' && S.hubTab === 'real';
  const list = isReal ? real : sim, done = l => l.filter(c => PROG[c.id]).length;
  const after = c => c.real ? REALS().indexOf(c) : SIMS(caseTrack(c)).indexOf(c);
  const nextOf = l => l.find(c => !PROG[c.id] && unlocked(c)) || l.find(c => unlocked(c)) || l[0];
  const sel = list.find(c => c.id === S.hubSel) || nextOf(list), idx = list.indexOf(sel);
  const p = PROG[sel.id], open = unlocked(sel), isNext = open && !p;
  const tag = p ? `<span>Пройден</span> · <span>оценка</span> ${p.grade || '✓'}` : open ? (isReal ? 'Можно начать' : 'Следующий кейс') : '🔒 <span>Закрыт</span>';
  const label = isReal ? `<span data-notr>${esc(sel.company)}</span> · ${sel.year}` : `<span>Кейс ${sel.n}</span> · <span data-notr>${esc(sel.company)}</span>`;
  const team = (sel.cast || []).filter(id => PEOPLE[id]).map(id => `<span class="hppl">${av(id, 24)}<span>${esc(PEOPLE[id].name)}</span></span>`).join('');
  const feat = `<section class="card hfeat ${open ? '' : 'lk'}">
    <div class="hban" style="background:${open ? ARCH[idx % ARCH.length].replace('180deg', '135deg') : 'var(--panel2)'}"><span class="htag">${tag}</span><span class="hemo" aria-hidden="true">${CASE_EMOJI[sel.id] || '💼'}</span></div>
    <span class="label">${label}</span>
    <h2 class="serif hft">${sel.title}</h2>
    <p class="hfd">${sel.short}</p>
    <div class="hinfo">
      <div><b>Навык</b><span>${sel.skill || '—'}</span></div>
      <div><b>Время</b><span>~${sel.minutes || 15} <span>минут</span></span></div>
      ${team ? `<div class="wide"><b>Команда</b><span class="hteam">${team}</span></div>` : ''}
    </div>
    ${open ? `<button class="${p ? 'line-btn' : 'btn'}" data-case="${sel.id}">${p ? 'Пройти заново' : 'Начать кейс →'}</button>` : `<p class="hlock">🔒 <span>откроется после кейса ${after(sel)}</span></p>`}
  </section>`;
  const rows = list.map((c, i) => {
    const q = PROG[c.id], o = unlocked(c), cur = o && !q && nextOf(list).id === c.id;
    return `<button class="hrow ${c.id === sel.id ? 'sel' : ''} ${o ? '' : 'lk'}" data-hsel="${c.id}" aria-pressed="${c.id === sel.id}">
      <span class="hn">${String(i + 1).padStart(2, '0')}</span>
      <span class="hic" style="${o ? `background:${ARCH[i % ARCH.length]}` : ''}" aria-hidden="true">${CASE_EMOJI[c.id] || '💼'}</span>
      <span class="hrt"><b>${c.title}</b><small><span data-notr>${esc(c.company)}</span> · <span>${isReal ? c.year : c.skill}</span></small></span>
      <span class="hrg ${q ? 'serif' : ''}">${q ? (q.grade || '✓') : o ? (cur ? '→' : '') : '🔒'}</span>
    </button>`;
  }).join('');
  return `<div class="pagein">
    <section class="hhero">
      <div class="hhl">
        <h1 class="serif hbig"><span>${TT({ product:'Каждая компания —', project:'Каждый проект —', marketing:'Каждая кампания —', data:'Каждая цифра —' })}</span> <i class="holo">новая загадка</i></h1>
        <p class="lead">${isReal ? 'Настоящие ситуации из известных компаний. История и итог — реальные; люди, диалоги и часть цифр придуманы.' : 'Найди причину проблемы и защити решение. Кейсы открываются по очереди.'}</p>
      </div>
      ${TRACK !== 'product' ? '' : `<div class="hseg" role="tablist"><button role="tab" aria-selected="${!isReal}" class="${!isReal ? 'on' : ''}" data-hubtab="sim"><span>Симуляции</span> · <span>${done(sim)} из ${sim.length}</span></button><button role="tab" aria-selected="${isReal}" class="${isReal ? 'on' : ''}" data-hubtab="real"><span>Реальные истории</span> · <span>${done(real)} из ${real.length}</span></button></div>`}
    </section>
    <div class="hlay">${feat}
      <section class="card hlist"><div class="hlh"><span>${isReal ? 'Все истории' : 'Все кейсы курса'}</span><span><span>${done(list)} из ${list.length}</span> <span>пройдено</span></span></div>${rows}</section>
    </div>
    <div class="card" style="margin-top:24px;padding:22px 26px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap"><div style="display:flex;flex-direction:column;gap:4px"><span class="serif" style="font-size:20px">Скоро новые кейсы</span><span style="color:var(--soft);font-size:14px">Хочешь кейс о своей сфере? Напиши, какую проблему разобрать.</span></div><button class="line-btn" data-fb="open">Предложить кейс</button></div>
  </div>`;
}

/* ---------- dictionary: all words + training ---------- */
let KNOWN = store.get('becomepm-words', []) || [];
const todayN = () => Math.floor(Date.now() / 864e5);
const firstSentence = t => { const m = t.match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : t; };
const learn = () => { S.tab = 'glossary'; S.gmode = 'train'; return library(); };
function trainer() {
  const grp = S.tgroup || '';
  const pool = grp === 'later' ? WORDS().filter(g => LATER.includes(g.t)) : WORDS().filter(g => !grp || g.g === grp);
  const queue = pool.map((g, i) => pool[(i + todayN()) % pool.length]).filter(g => grp === 'later' || !KNOWN.includes(g.t));
  const cur = queue[(S.fc || 0) % Math.max(1, queue.length)];
  const groups = [...new Set(WORDS().map(g => g.g))];
  const chips = `<div class="chips"><button class="${grp === 'later' ? 'on' : ''}" data-tgroup="later">★ <span>Учить позже</span> · <span>${LATER.length}</span></button><button class="${!grp ? 'on' : ''}" data-tgroup="">Все слова</button>${groups.map(g => `<button class="${grp === g ? 'on' : ''}" data-tgroup="${g}">${g}</button>`).join('')}</div>`;
  if (grp === 'later' && !queue.length) return `${chips}<div class="card flash"><span class="serif" style="font-size:26px">★ Список «Учить позже» пока пуст</span><p style="margin:0;color:var(--soft);line-height:1.65">Нажимай <b>☆ Учить позже</b> на словах, которые хочешь выучить: в тесте, на карточке тренировки или в списке слов. Они соберутся здесь.</p></div>`;
  if (!queue.length) return `${chips}<div class="card flash"><span class="serif" style="font-size:28px">Все слова${grp ? ' в разделе «' + grp + '»' : ''} выучены!</span><p class="lead">Отличная база для любого кейса.</p><button class="line-btn" data-wreset style="align-self:flex-start">Начать заново</button></div>`;
  return `${chips}<div class="card flash"><span class="label"><span>${grp === 'later' ? 'В списке «Учить позже»' : 'Осталось выучить'}: ${queue.length}</span> · <span>${cur.g}</span></span>
    <span class="serif" style="font-size:clamp(32px,4.5vw,44px);line-height:1.15">${cur.t}</span><span style="color:var(--mute)">${cur.en}</span>
    ${S.flip ? `<p style="margin:0;color:var(--body);line-height:1.7;font-size:16px">${cur.d}</p><p class="ex">${cur.ex}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px"><button class="btn" data-wknow="${esc(cur.t)}">Знаю ✓ <span style="opacity:.7">+5 опыта</span></button><button class="line-btn" data-wnext>Повторю позже</button>${grp === 'later' ? '' : laterBtn(cur.t)}</div>`
    : `<p style="margin:0;color:var(--mute)">Вспомни, что это значит, — и проверь себя.</p><button class="btn" data-wflip style="align-self:flex-start">Показать значение</button>`}
  </div>`;
}
/* ---------- word test: check the words you already know ---------- */
function setLater(t, on) {
  if (on) { if (!LATER.includes(t)) LATER.push(t); KNOWN = KNOWN.filter(x => x !== t); store.set('becomepm-words', KNOWN); }
  else LATER = LATER.filter(x => x !== t);
  store.set('becomepm-later', LATER);
}
const laterBtn = (t, small) => `<button class="laterbtn ${LATER.includes(t) ? 'on' : ''}" data-later="${esc(t)}" ${small ? 'style="font-size:12px;min-height:32px;padding:4px 12px"' : ''}>${LATER.includes(t) ? '★ В списке «Учить позже»' : '☆ Учить позже'}</button>`;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function quizStart() {
  const pool = S.qsrc === 'all' ? WORDS() : S.qsrc === 'later' ? WORDS().filter(g => LATER.includes(g.t)) : WORDS().filter(g => KNOWN.includes(g.t));
  const words = shuffle(pool).slice(0, 10);
  S.qz = { i: 0, picked: null, right: 0, wrong: [], list: words.map((w, n) => {
    const same = shuffle(WORDS().filter(g => g.t !== w.t && g.g === w.g)), other = shuffle(WORDS().filter(g => g.t !== w.t && g.g !== w.g));
    const opts = shuffle([w, ...same.concat(other).slice(0, 3)]);
    return { w: w.t, type: n % 2 ? 'term' : 'def', opts: opts.map(o => o.t) };
  }) };
}
function quiz() {
  const known = WORDS().filter(g => KNOWN.includes(g.t)).length;
  if (!S.qsrc) S.qsrc = known >= 4 ? 'known' : 'all';
  const W = t => GLOSSARY.find(g => g.t === t);
  if (!S.qz) return `<div class="card flash">
    <span class="label" style="color:var(--amber)">Тест</span>
    <span class="serif" style="font-size:clamp(26px,3.5vw,34px);line-height:1.2">Проверь, что ты помнишь</span>
    <p style="margin:0;color:var(--soft);line-height:1.65">До 10 вопросов: по значению найти слово или по слову найти значение. Ошибки можно вернуть в тренировку.</p>
    <div class="chips"><button class="${S.qsrc === 'known' ? 'on' : ''}" data-qsrc="known" ${known < 4 ? 'disabled' : ''}><span>Выученные слова</span> · <span>${known}</span></button><button class="${S.qsrc === 'all' ? 'on' : ''}" data-qsrc="all"><span>Все слова</span> · <span>${WORDS().length}</span></button><button class="${S.qsrc === 'later' ? 'on' : ''}" data-qsrc="later" ${LATER.length ? '' : 'disabled'}>★ <span>Учить позже</span> · <span>${LATER.length}</span></button></div>
    ${known < 4 ? '<p style="margin:0;font-size:13px;color:var(--mute)">Отметь хотя бы 4 слова как выученные, чтобы проверить только их.</p>' : ''}
    <button class="btn" data-qstart style="align-self:flex-start">Начать тест</button>
  </div>`;
  const z = S.qz;
  if (z.i >= z.list.length) {
    const n = z.list.length;
    return `<div class="card flash">
      <span class="label" style="color:var(--amber)">Результат теста</span>
      <span class="serif" style="font-size:clamp(30px,4vw,40px)"><span>${z.right} из ${n}</span></span>
      <p style="margin:0;color:var(--soft)">${z.right === n ? 'Идеально — ты знаешь все эти слова.' : z.right >= n * 0.7 ? 'Хороший результат. Повтори слова с ошибками.' : 'Стоит ещё потренироваться — это нормально.'}</p>
      ${z.wrong.length ? `<div style="display:flex;flex-direction:column;gap:8px"><span class="label">Ошибки</span>${z.wrong.map(t => { const g = W(t); return `<div class="qwrong"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;flex-wrap:wrap"><span><b class="serif">${g.t}</b> <small>${g.en}</small></span>${laterBtn(g.t, 1)}</div><p>${firstSentence(g.d)}</p></div>`; }).join('')}</div>` : ''}
      <div style="display:flex;gap:10px;flex-wrap:wrap">${z.wrong.some(t => !LATER.includes(t)) ? `<button class="btn" data-qlaterall><span>Все ошибки — в «Учить позже»</span></button>` : ''}${LATER.length ? `<button class="${z.wrong.some(t => !LATER.includes(t)) ? 'line-btn' : 'btn'}" data-qback><span>Учить эти слова</span> · <span>${LATER.length}</span></button>` : ''}<button class="line-btn" data-qstart>Пройти ещё раз</button><button class="line-btn" data-qnew>Выбрать слова</button></div>
    </div>`;
  }
  const q = z.list[z.i], w = W(q.w), done = z.picked != null;
  const mask = t => { let r = t; [w.t, ...w.en.split(/[,/]/)].map(x => x.trim()).filter(x => x.length > 2).forEach(x => { r = r.replace(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '…'); }); return r; };
  const prompt = q.type === 'def' ? `<span class="label">Какое слово подходит?</span><p class="qprompt">${mask(firstSentence(w.d))}</p>` : `<span class="label">Что значит это слово?</span><span class="serif" style="font-size:clamp(30px,4vw,40px);line-height:1.15">${w.t}</span><span style="color:var(--mute)">${w.en}</span>`;
  const opt = (t, k) => { const g = W(t), cls = !done ? '' : t === w.t ? 'ok' : k === z.picked ? 'bad' : 'dim'; return `<button class="pitem qopt ${cls}" data-qopt="${k}" ${done ? 'disabled' : ''}>${q.type === 'def' ? `<span><b>${g.t}</b> <small style="color:var(--mute)">${g.en}</small></span>` : `<span>${firstSentence(g.d)}</span>`}</button>`; };
  return `<div class="card flash">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span class="label" style="color:var(--amber)"><span>Вопрос ${z.i + 1} из ${z.list.length}</span></span><span style="font-size:13px;color:var(--mute)"><span>Верно:</span> <span>${z.right}</span></span></div>
    <div class="bar" style="height:4px"><i style="width:${Math.round(z.i / z.list.length * 100)}%"></i></div>
    ${prompt}
    <div class="popts">${q.opts.map(opt).join('')}</div>
    ${done ? `<div class="presult ${q.opts[z.picked] === w.t ? 'good' : 'bad'}"><span class="serif" style="font-size:20px">${q.opts[z.picked] === w.t ? 'Верно!' : 'Не совсем'}</span><p style="margin:0;line-height:1.65"><b>${w.t}</b> — <span>${w.d}</span></p><p class="ex" style="margin:0">${w.ex}</p></div><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="btn" data-qnext>${z.i + 1 < z.list.length ? 'Дальше →' : 'Посмотреть результат'}</button>${laterBtn(w.t)}</div>` : ''}
  </div>`;
}
const GCOL = ['#5FD3A3', '#F59BC2', '#8FB8FF', '#FFD78A', '#C5B2FF', '#9FE3F2'];
function deckView() {
  const grp = S.tgroup || '';
  const pool = grp === 'later' ? WORDS().filter(g => LATER.includes(g.t)) : WORDS().filter(g => !grp || g.g === grp);
  const queue = pool.map((g, i) => pool[(i + todayN()) % pool.length]).filter(g => grp === 'later' || !KNOWN.includes(g.t));
  const cur = queue[(S.fc || 0) % Math.max(1, queue.length)];
  const groups = [...new Set(WORDS().map(g => g.g))].sort((a, b) => (b === OWN_GROUP[TRACK]) - (a === OWN_GROUP[TRACK]));
  const known = WORDS().filter(g => KNOWN.includes(g.t)).length;
  let card;
  if (!queue.length) card = `<div class="dcard d1 dempty"><span class="serif dterm" style="font-size:clamp(28px,3.6vw,40px)">${grp === 'later' ? '★ Список «Учить позже» пока пуст' : `Все слова${grp ? ' в теме «' + grp + '»' : ''} выучены!`}</span><p>${grp === 'later' ? 'Нажимай «☆ Учить позже» на словах, которые хочешь повторить. Они соберутся здесь.' : 'Отличная база для любого кейса.'}</p>${grp === 'later' ? '' : '<button class="line-btn" data-wreset>Начать заново</button>'}</div>`;
  else if (!S.flip) card = `<button class="dcard d1" data-wflip aria-label="Показать значение"><span class="label">${cur.g}</span><span class="serif dterm">${cur.t}</span><span class="serif den">${cur.en}</span><span class="dhint">Нажми на карточку, чтобы увидеть объяснение и пример</span></button>`;
  else card = `<div class="dcard d1 dback" data-wflip role="button" tabindex="0" aria-label="Перевернуть карточку"><span class="label">${cur.g}</span><span class="serif dterm sm">${cur.t} <span class="den">${cur.en}</span></span><p class="dd">${cur.d}</p><p class="ex">${cur.ex}</p>${grp === 'later' ? '' : laterBtn(cur.t, 1)}<span class="dhint">Нажми на карточку, чтобы перевернуть обратно</span></div>`;
  const ring = (lab, have, all, col, key) => { const pc = all ? Math.round(have / all * 100) : 0; return `<button class="card dtopic ${grp === key ? 'on' : ''}" data-tgroup="${esc(key)}"><span class="dring" style="background:conic-gradient(${col} 0 ${pc}%,var(--panel2) 0)"><i>${pc}%</i></span><span class="dtt"><b class="serif">${lab}</b><small><span>${have} из ${all}</span> <span>слов</span></small></span></button>`; };
  const rings = ring('Все слова', known, WORDS().length, 'var(--ink)', '') + groups.map((g, i) => { const ws = WORDS().filter(w => w.g === g); return ring(g, ws.filter(w => KNOWN.includes(w.t)).length, ws.length, GCOL[i % GCOL.length], g); }).join('') + (LATER.length ? `<button class="card dtopic ${grp === 'later' ? 'on' : ''}" data-tgroup="later"><span class="dring star"><i>★</i></span><span class="dtt"><b class="serif">Учить позже</b><small><span>${LATER.length}</span> <span>слов</span></small></span></button>` : '');
  return `<div class="dhd"><span class="label"><span>Словарь</span> · <span>${WORDS().length} слов</span></span><h1 class="serif hbig"><span>Говори на языке</span> <i class="holo">${TT({ product:'продакта', project:'проджекта', marketing:'маркетолога', data:'аналитика' })}</i></h1></div>
    <div class="deck">${queue.length > 2 ? '<div class="dcard d3" aria-hidden="true"></div>' : ''}${queue.length > 1 ? '<div class="dcard d2" aria-hidden="true"></div>' : ''}${card}</div>
    ${queue.length ? `<div class="dctl"><button class="line-btn" data-wnext>← <span>Не знаю</span></button><button class="btn" data-wknow="${esc(cur.t)}">✓ <span>Знаю</span> →</button></div>
    <p class="dcnt"><span>${grp === 'later' ? 'В списке «Учить позже»' : 'Осталось выучить'}: ${queue.length}</span> · <span>выучено ${known} из ${WORDS().length}</span></p>` : ''}
    <div class="dtopics">${rings}</div>
    <div class="dlinks"><button class="card dlink" data-gmode="list"><span><b class="serif"><span>Все ${WORDS().length} слов списком</span></b><small>Поиск, темы и объяснения с примерами</small></span><span class="dgo">→</span></button><button class="card dlink" data-gmode="quiz"><span><b class="serif">Проверь себя</b><small>Тест до 10 вопросов по словам</small></span><span class="dgo">→</span></button></div>`;
}
function dictionary() {
  if (S.dgroup == null && TRACK !== 'product') S.dgroup = OWN_GROUP[TRACK];
  const q = (S.q || '').toLowerCase(), grp = S.dgroup || '';
  let mode = S.gmode || 'deck'; if (mode === 'train') mode = 'deck';
  if (mode === 'deck') return deckView();
  const groups = [...new Set(WORDS().map(g => g.g))];
  const top = `<div class="dsub"><button class="navlink dbackl" data-gmode="deck">← <span>К карточкам</span></button>
    <h1 class="serif hbig">${mode === 'quiz' ? '<span>Проверь</span> <i class="holo">себя</i>' : '<span>Все слова</span> <i class="holo">продакта</i>'}</h1>
    <div class="hseg" role="tablist"><button role="tab" aria-selected="${mode === 'list'}" class="${mode === 'list' ? 'on' : ''}" data-gmode="list">Все слова</button><button role="tab" aria-selected="${mode === 'quiz'}" class="${mode === 'quiz' ? 'on' : ''}" data-gmode="quiz">Тест</button></div></div>`;
  if (mode === 'quiz') return top + quiz();
  const items = WORDS().filter(g => (!grp || g.g === grp || (grp === 'later' && LATER.includes(g.t))) && (!q || (g.t + ' ' + g.en + ' ' + g.d).toLowerCase().includes(q)));
  const row = g => { const open = S.openWord === g.t, known = KNOWN.includes(g.t);
    return `<div class="wrow ${open ? 'open' : ''}"><button class="whead" data-word="${esc(g.t)}" aria-expanded="${open}"><span class="wterm"><b class="serif">${g.t}</b><small>${g.en}</small></span><span class="wshort">${firstSentence(g.d)}</span>${known ? '<span class="wknown" title="Выучено">✓</span>' : ''}${LATER.includes(g.t) ? '<span class="wknown" style="color:var(--amber)" title="Учить позже">★</span>' : ''}<span class="wchev" aria-hidden="true">${open ? '−' : '+'}</span></button>
      ${open ? `<div class="wbody">${g.d.slice(firstSentence(g.d).length).trim() ? `<p>${g.d.slice(firstSentence(g.d).length).trim()}</p>` : ''}<p class="ex">${g.ex}</p><button class="line-btn" data-wtoggle="${esc(g.t)}" style="align-self:flex-start;font-size:13px;min-height:36px;padding:6px 14px">${known ? 'Убрать из выученных' : '✓ Я знаю это слово'}</button>${laterBtn(g.t, 1)}</div>` : ''}</div>`; };
  return top + `<div class="dicttools"><label class="search"><span class="sr">Поиск по словарю</span><input id="libq" type="search" placeholder="Найти слово: retention, воронка, MVP…" value="${esc(S.q || '')}"></label>
    <div class="chips"><button class="${!grp ? 'on' : ''}" data-dgroup="">Все · ${WORDS().length}</button><button class="${grp === 'later' ? 'on' : ''}" data-dgroup="later">★ <span>Учить позже</span> · <span>${LATER.length}</span></button>${groups.map(g => `<button class="${grp === g ? 'on' : ''}" data-dgroup="${g}">${g}</button>`).join('')}</div></div>
    <div class="wlist card">${items.map(row).join('') || (grp === 'later' ? '<p style="color:var(--mute);padding:20px;margin:0;line-height:1.6">Список «Учить позже» пока пуст. Открой слово и нажми «☆ Учить позже» — или отметь слова в тесте.</p>' : '<p style="color:var(--mute);padding:20px;margin:0">Ничего не нашлось. Попробуй другое слово.</p>')}</div>`;
}
const STORY_EMOJI = {"Instagram": "📸", "Slack": "💬", "Dropbox": "📦", "YouTube": "▶️", "Twitter": "🐦", "Airbnb": "🏠", "Netflix": "🎬", "Amazon Prime": "🛒", "WhatsApp": "📱", "Hotmail": "✉️", "Gmail": "📧", "Spotify": "🎧", "Zoom": "🎥", "Duolingo": "🦉", "Canva": "🖌️", "Figma": "✏️", "iPhone": "📱", "Shopify": "🛍️", "Tinder": "💘", "PayPal": "💳", "Post-it": "🗒️", "Nintendo Wii": "🎮", "iTunes Store": "🎵", "Instagram Stories": "⏱️", "Fortnite": "🏗️", "Booking.com": "🏨", "Uber": "🚗", "Slack Onboarding": "👋", "Quibi": "📺", "Netflix и Qwikster": "📀", "Google Glass": "👓", "New Coke": "🥤", "Juicero": "🧃", "Google+": "➕", "Segway": "🛴", "Amazon Fire Phone": "🔥", "Microsoft Zune": "🎶", "Blockbuster": "📼", "Kodak": "📷", "Nokia": "☎️", "BlackBerry": "⌨️", "Vine": "🌱", "Windows Vista": "🪟", "Snapchat": "👻", "Facebook Beacon": "📡", "Pets.com": "🐶", "Webvan": "🚚", "Clubhouse": "🎙️", "Galaxy Note 7": "🔋", "Clippy": "📎", "Apple Newton": "📝", "Google Wave": "🌊", "Friendster": "👥", "Crystal Pepsi": "💧", "Virtual Boy": "🥽", "Ford Edsel": "🚙", "Netflix Prize": "🏆"};
const LOGO = ['linear-gradient(180deg,#5FD3A3,#2FA67A)', 'linear-gradient(180deg,#F59BC2,#D9608F)', 'linear-gradient(180deg,#8FB8FF,#5B7FE0)', 'linear-gradient(180deg,#FFD78A,#E9A93C)', 'linear-gradient(180deg,#C5B2FF,#8F72E8)', 'linear-gradient(180deg,#9FE3F2,#3FA9C4)'];
function storiesPage() {
  const f = S.sfilter || 'all', q = (S.q || '').toLowerCase();
  const wins = STORIES.filter(x => x.kind === 'win').length;
  const list = STORIES.map((x, i) => [x, i]).filter(([x]) => (f === 'all' || x.kind === f) && (!q || (x.name + ' ' + x.title + ' ' + x.area).toLowerCase().includes(q)));
  const si = list.some(([, i]) => i === S.lsel) ? S.lsel : (list[0] ? list[0][1] : null);
  const rows = list.map(([x, i]) => `<button class="lrow ${i === si ? 'sel' : ''}" data-lsel="${i}" aria-pressed="${i === si}"><span class="llogo" style="background:${LOGO[i % LOGO.length]}" aria-hidden="true">${STORY_EMOJI[x.name] || esc(x.name[0])}</span><span class="lrt"><b data-notr>${esc(x.name)}</b><small><span class="${x.kind}">${x.kind === 'win' ? 'Успех' : 'Провал'}</span> · ${x.year} · <span>${x.title}</span></small></span></button>`).join('') || '<p style="color:var(--mute);padding:14px;margin:0">Ничего не нашлось.</p>';
  return `<div class="llay">
    <aside class="card lside"><label class="search"><span class="sr">Поиск по историям</span><input id="libq" type="search" placeholder="Найти компанию: Netflix, Airbnb…" value="${esc(S.q || '')}"></label>
      <div class="chips lchips"><button class="${f === 'all' ? 'on' : ''}" data-sfilter="all">Все · ${STORIES.length}</button><button class="${f === 'win' ? 'on' : ''}" data-sfilter="win">Успехи · ${wins}</button><button class="${f === 'fail' ? 'on' : ''}" data-sfilter="fail">Провалы · ${STORIES.length - wins}</button></div>
      <div class="llist">${rows}</div></aside>
    ${si == null ? '' : storyReader(si)}
  </div>`;
}
function storyReader(i) {
  const x = STORIES[i], pages = storyPages(x), pg = Math.min(S.spage || 0, pages.length - 1), p = pages[pg], n = STORIES.length, next = STORIES[(i + 1) % n];
  const words = pages.reduce((a, q) => a + q.paras.join(' ').split(/\s+/).length, 0), mins = Math.max(1, Math.round(words / 170));
  return `<article class="card lread" id="lread">
    <span class="stbadge ${x.kind}"><span>${x.kind === 'win' ? 'Успех' : 'Провал'}</span> · ${x.year} · <span>${x.area}</span></span>
    <h2 class="serif lname" data-notr>${esc(x.name)}</h2>
    <p class="serif lsub">${x.title}</p>
    <div class="lrsteps" role="tablist">${pages.map((q, k) => `<button role="tab" aria-selected="${k === pg}" class="${k === pg ? 'on' : ''}" data-spage="${k}">${k + 1} · <span>${k === pages.length - 1 ? 'Итог и урок' : q.label}</span></button>`).join('')}</div>
    <div class="lbody">${p.paras.map(t => `<p>${t}</p>`).join('')}</div>
    ${p.last ? `<div class="ins llesson"><span class="label">Урок для продакта</span><span class="serif">${x.lesson}</span></div>
      ${p.question ? `<div class="stq"><span class="label" style="color:var(--teal)">А что бы сделала ты?</span><p>${p.question}</p></div>` : ''}` : ''}
    <div class="lnav">
      ${pg > 0 ? `<button class="line-btn" data-spage="${pg - 1}">← Назад</button>` : `<span class="lmin">≈ ${mins} <span>мин чтения</span></span>`}
      ${p.last ? `<button class="btn" data-lsel="${(i + 1) % n}"><span>Следующая:</span> <span data-notr>${esc(next.name)}</span> →</button>` : `<button class="btn" data-spage="${pg + 1}"><span>Дальше:</span> <span>${pg + 1 === pages.length - 1 ? 'итог' : pages[pg + 1].label.toLowerCase()}</span> →</button>`}
    </div>
  </article>`;
}
const LONG = () => window.BPM_STORY_LONG || {};
function storyPages(x) {
  const L = LONG()[x.name];
  return [
    { label: 'Ситуация', paras: L ? L.situation : [x.before] },
    { label: 'Решение', paras: L ? L.decision : [x.did] },
    { label: 'Итог', paras: L ? L.result : [x.after], last: true, question: L && L.question }
  ];
}
function storyModal() {
  if (S.story == null) return '';
  const i = S.story, x = STORIES[i], n = STORIES.length, pages = storyPages(x), pg = Math.min(S.spage || 0, pages.length - 1), p = pages[pg];
  const next = STORIES[(i + 1) % n];
  const dots = pages.map((q, k) => `<button class="stdot ${k === pg ? 'on' : ''}" data-spage="${k}" aria-label="${q.label}"><span>${q.label}</span></button>`).join('');
  return `<div class="modal-bg" data-story-bg><div class="modal card storymodal" role="dialog" aria-modal="true" aria-label="${esc(x.name)}">
    <button class="line-btn" data-story="close" aria-label="Закрыть" style="position:absolute;right:14px;top:14px;min-height:36px;padding:4px 12px">✕</button>
    <span class="stbadge ${x.kind}"><span>${x.kind === 'win' ? 'Успех' : 'Провал'}</span> · ${x.year} · <span>${x.area}</span></span>
    <span class="serif" style="font-size:clamp(30px,4vw,40px);line-height:1.1">${x.name}</span>
    <span class="serif it" style="font-size:20px;color:var(--soft)">${x.title}</span>
    <div class="stdots" role="tablist">${dots}</div>
    <div class="stsec stpage">${p.paras.map(t => `<p>${t}</p>`).join('')}</div>
    ${p.last ? `<div class="ins" style="padding:18px 20px;transform:rotate(-.6deg)"><span style="font-size:11px;letter-spacing:.16em;color:color-mix(in srgb,var(--amber) 55%,var(--paperink));font-weight:700">УРОК ДЛЯ ПРОДАКТА</span><span class="serif" style="font-size:19px">${x.lesson}</span></div>
      ${p.question ? `<div class="stq"><span class="label" style="color:var(--teal)">А что бы сделала ты?</span><p>${p.question}</p></div>` : ''}` : ''}
    <div class="stnav">
      ${pg > 0 ? `<button class="line-btn" data-spage="${pg - 1}">← Назад</button>` : '<span></span>'}
      <span class="stcount">${pg + 1} / ${pages.length}</span>
      ${p.last ? `<button class="btn" data-story="${(i + 1) % n}"><span>Следующая:</span> ${next.name} →</button>` : `<button class="btn" data-spage="${pg + 1}">Дальше →</button>`}
    </div>
  </div></div>`;
}


/* ---------- skill profile: built from how the player solved cases ---------- */
function skillProfile() {
  const st = Object.values(PROG).map(p => p.stats).filter(Boolean);
  if (!st.length && !Object.keys(PRAC).length && !store.get('becomepm-wordtest', null)) return `<div class="card" style="padding:22px;margin-bottom:20px;display:flex;flex-direction:column;gap:8px"><span class="label">Профиль навыков</span><p style="margin:0;color:var(--soft)">Пройди первый кейс — здесь появится, что у тебя получается сильнее, а что стоит подтянуть.</p></div>`;
  const avg = f => st.length ? st.reduce((a, x) => a + f(x), 0) / st.length : null;
  const qs = st.reduce((a, x) => [a[0] + x.qGood, a[1] + x.qGood + x.qBad], [0, 0]);
  const skills = [
    ['Интервью', qs[1] ? qs[0] / qs[1] : null, 'доля хороших вопросов — о том, что человек делал'],
    ['Работа с данными', avg(x => x.key), 'как часто ты находишь ключевой факт'],
    ['Поиск причины', avg(x => x.cause), 'как часто ты находишь настоящую причину'],
    ['Аргументация', st.length ? Math.min(1, avg(x => x.proofs) / 3) : null, 'сколько сильных доказательств ты приносишь CEO'],
    ['Скорость', st.length ? Math.max(0, Math.min(1, 1.3 - avg(x => x.dayShare))) : null, 'как быстро ты принимаешь решение']
  ];
  const pavg = k => { const v = (PRACTICE[k] || []).map((_, i) => PRAC[k + i]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  skills.push(['Приоритизация', pavg('prio'), 'задачи «Что делать первым?» в Практике'], ['Решения на данных', (() => { const a = pavg('ab'), f = pavg('feat'); return a == null ? f : f == null ? a : (a + f) / 2; })(), 'A/B-тесты и «Нужна ли фича?» в Практике'], ['Словарь продакта', (store.get('becomepm-wordtest', null) || {}).last ?? null, 'последний тест по словам']);
  { const a = pavg('pjprio'), b = pavg('pjdec'); if (a != null || b != null) skills.push(['Управление проектом', a == null ? b : b == null ? a : (a + b) / 2, 'задачи проджекта в Практике']); }
  const known = skills.filter(x => x[1] != null), best = known.slice().sort((a, b) => b[1] - a[1])[0], weak = known.slice().sort((a, b) => a[1] - b[1])[0];
  return `<div class="card" style="padding:24px;margin-bottom:20px;display:flex;flex-direction:column;gap:14px">
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><span class="label">Профиль навыков</span>${st.length ? `<span style="font-size:12px;color:var(--mute)">по ${st.length} кейсам</span>` : ""}</div>
    <div class="skills">${skills.map(([n, v, h]) => v == null ? `<div class="skill"><div style="display:flex;justify-content:space-between;gap:8px"><b>${n}</b><span style="color:var(--mute)">нет данных</span></div><div class="bar" style="height:5px"><i style="width:0"></i></div><small>${h}</small></div>` : `<div class="skill"><div style="display:flex;justify-content:space-between;gap:8px"><b>${n}</b><span style="color:var(--amber)">${Math.round(v * 100)}%</span></div><div class="bar" style="height:5px"><i style="width:${Math.round(v * 100)}%;background:${v >= .7 ? 'var(--teal)' : v >= .4 ? 'var(--amber)' : 'var(--rose)'}"></i></div><small>${h}</small></div>`).join('')}</div>
    <p style="margin:0;color:var(--soft);font-size:14px;line-height:1.6"><span style="color:var(--teal)">Сильная сторона:</span> <span>${best[0]}</span>.${best !== weak && best[1] !== weak[1] ? ` <span style="color:var(--rose)">Стоит подтянуть:</span> <span>${weak[0]}</span>.` : ' <span>Пройди больше кейсов и задач — появится, что стоит подтянуть.</span>'}</p>
  </div>`;
}


/* ---------- practice: short PM tasks ---------- */
const PRACTICE = window.BPM_PRACTICE || { prio: [], ab: [], feat: [] };
const PCHOICE = t => t !== 'prio' && t !== 'pjprio';
const PTYPES_ALL = [['prlessons', 'Уроки по шагам', 'от роли продакта до удержания', 'product'], ['prio', 'Что делать первым?', 'расставь задачи по порядку', 'product'], ['ab', 'Решение по A/B-тесту', 'прочитай результат и реши', 'product'], ['feat', 'Нужна ли фича?', 'делать, проверить или отказать', 'product'], ['prproject', 'Проект для портфолио', 'PRD фичи: от проблемы до рисков', 'product'], ['pjlessons', 'Уроки по шагам', 'от устава проекта до Agile', 'project'], ['pjprio', 'Что делать первым?', 'порядок задач проджекта', 'project'], ['pjdec', 'Решения проджекта', 'сроки, риски, команда', 'project'], ['pjproject', 'Проект для портфолио', 'план проекта для заказчика', 'project'], ['mklessons', 'Уроки по шагам', 'от аудитории до атрибуции', 'marketing'], ['mkchan', 'Какой канал выбрать?', 'бюджет, аудитория и цена клиента', 'marketing'], ['mkab', 'Что показал тест?', 'прочитай результат и реши', 'marketing'], ['mkproject', 'Проект для портфолио', 'план кампании с бюджетом', 'marketing'], ['dtlessons', 'Уроки по шагам', 'SQL, Excel и статистика', 'data'], ['dtsql', 'SQL-песочница', 'пиши запросы к настоящей базе', 'data'], ['dtsheet', 'Таблицы как в Excel', 'формулы SUM, SUMIF, MEDIAN…', 'data'], ['dtmath', 'Математика и статистика', 'проценты, медиана, выборки', 'data'], ['dtchart', 'Графики и дашборды', 'какой график выбрать и как не обмануться', 'data'], ['dtiv', 'SQL как на собеседовании', '6 задач по 5 минут', 'data'], ['dtproject', 'Проект для портфолио', 'анализ магазина от вопроса до отчёта', 'data'], ...Object.entries(window.BPM_LESSONS || {}).flatMap(([tr, ls]) => ls.map(l => [l.id, lessonLabel(l, ls) + ' · ' + l.title, l.short, tr, 'sub'])), ['exam', 'Итоговый экзамен', '15 вопросов и сертификат', 'both'], ['words', 'Тест по словам', 'проверь, как знаешь слова', 'both']];
const PTYPES = PTYPES_ALL;
const ptypes = () => PTYPES_ALL.filter(x => x[3] === 'both' || x[3] === TRACK);
const PEMO = { prio: '🧭', ab: '🧪', feat: '🤔', pjprio: '🧭', pjdec: '🗂️', mkchan: '📣', mkab: '🧪', dtsql: '🗄️', dtsheet: '📗', dtmath: '🧮', dtlessons: '🎓', prlessons: '🎓', pjlessons: '🎓', mklessons: '🎓', dtchart: '📈', dtiv: '⏱️', dtproject: '💼', words: '📖', exam: '🏅', prproject: '💼', pjproject: '💼', mkproject: '💼' };
const PDESC = { prproject: 'Напиши настоящий документ требований (PRD) по шагам: проблема, цель и метрики, гипотеза, решение, план A/B-теста и риски. В конце скачаешь документ для GitHub и резюме.', pjproject: 'Составь план проекта по шагам: цель, границы, вехи и сроки, риски, роли (RACI) и коммуникация. В конце скачаешь документ для портфолио.', mkproject: 'Составь план кампании по шагам: аудитория, позиционирование, бюджет по каналам с расчётом ROMI, оффер и план измерения. В конце скачаешь документ для портфолио.', exam: '15 вопросов по всему курсу без подсказок. Наберёшь 80% и больше — получишь именной сертификат, который можно скачать и добавить в LinkedIn.', prio: 'У команды всегда больше задач, чем времени. Расставь их по порядку и посмотри, как решил бы опытный продакт.', ab: 'Прочитай результаты теста и реши: запускать, не запускать или проверить ещё.', feat: 'Команда или CEO хотят новую фичу. Реши: делать, сначала проверить или отказаться.', pjprio: 'Задач больше, чем людей и времени. Расставь их так, чтобы проект успел к сроку.', pjdec: 'Сроки горят, риски растут, команда устала. Выбери лучшее решение проджекта.', mkchan: 'Есть бюджет и несколько каналов. Реши, куда вложить деньги, чтобы клиенты окупались.', mkab: 'Прочитай результаты теста рекламы, письма или цены и реши, что запускать.', dtsql: 'Пиши настоящие SQL-запросы к базе магазина: фильтры, группировки, JOIN. Запрос выполняется прямо здесь.', dtsheet: 'Пиши формулы как в Excel или Google Sheets: суммы, условия, медиана. Проверка сразу показывает ответ.', dtmath: 'Проценты, конверсия, медиана и случайность — математика, без которой аналитик ошибается.', dtlessons: 'Короткие уроки: объяснение, пример и задачи. SQL от SELECT до оконных функций, формулы Excel и основы статистики.', prlessons: '8 коротких уроков о работе продакта: проблема пользователя, метрики, гипотезы, A/B-тесты, приоритизация, юнит-экономика и удержание. В каждом — объяснение, пример из жизни и задачи.', pjlessons: '8 коротких уроков об управлении проектами: цель и границы, декомпозиция, оценка сроков, критический путь, риски, коммуникация и Agile. В каждом — объяснение, пример из жизни и задачи.', mklessons: '8 коротких уроков о маркетинге: аудитория, позиционирование, воронка, каналы, CAC и ROMI, лендинг, удержание и атрибуция. В каждом — объяснение, пример из жизни и задачи.', dtchart: 'Какой график выбрать для данных, как читать графики и как не обмануться обрезанной осью или неполным месяцем.', dtiv: 'Задачи, которые дают на собеседованиях аналитиков: второй по величине заказ, топ в каждой группе, рост месяц к месяцу. На каждую — 5 минут.', dtproject: 'Настоящий мини-проект: база магазина, 6 шагов анализа с графиками и выводы. В конце скачиваешь отчёт для GitHub и резюме.', words: 'До 10 вопросов по словарю. Ошибки можно отправить в «Учить позже».' };
const PTINT = ['95,211,163', '245,155,194', '143,184,255', '255,215,138', '197,178,255', '159,227,242'];
function practiceBoard() {
  const types = ptypes().filter(x => !x[4]), wt = store.get('becomepm-wordtest', null), revB = revBanner();
  const stat = k => { if (k === 'exam') { const e = (store.get('becomepm-exam', {}) || {})[TRACK]; return { all: 1, done: e && e.passed ? 1 : 0 }; } if (LTYPES.includes(k)) return { all: LES().length, done: LES().filter(l => { const z = lessonStat(l); return z.n && z.d === z.n; }).length }; const all = PRACTICE[k] || []; return { all: all.length, done: all.filter((_, i) => PRAC[k + i] != null).length }; };
  const tasks = types.filter(x => x[0] !== 'words');
  const main = tasks.find(x => { const z = stat(x[0]); return z.done > 0 && z.done < z.all; }) || tasks.find(x => stat(x[0]).done < stat(x[0]).all) || tasks[0];
  const rest = types.filter(x => x !== main);
  const dots = (k) => { const z = stat(k); return `<span class="bdots">${Array.from({ length: z.all }, (_, i) => `<i class="${(LTYPES.includes(k) ? i < z.done : PRAC[k + i] != null) ? 'f' : ''}"></i>`).join('')}</span><span><span>${z.done} из ${z.all}</span></span>`; };
  const tint = i => `background:linear-gradient(160deg,rgba(${PTINT[i % 6]},.5),rgba(${PTINT[i % 6]},.16))`;
  const mz = stat(main[0]), mi = (PRACTICE[main[0]] || []).findIndex((_, i) => PRAC[main[0] + i] == null);
  const all = types.reduce((a, x) => x[0] === 'words' ? a : a + stat(x[0]).done, 0);
  const tile = (x, i, cls) => `<button class="card btile ${cls}" style="${tint(i + 1)}" data-pgo="${x[0]}"><span class="bemo" aria-hidden="true">${PEMO[x[0]] || '🧩'}</span><b class="serif">${x[1]}</b><span class="bsub">${x[2]}</span><span class="bprog">${x[0] === 'words' ? `<span><span>${WORDS().length} слов</span>${wt ? ` · <span>лучший результат ${wt.best} из ${wt.total}</span>` : ''}</span>` : dots(x[0])}</span></button>`;
  return `<div class="pagein">
    <div class="bhd"><span class="label">${TT({ product:'Тренажёр продакта', project:'Тренажёр проджекта', marketing:'Тренажёр маркетолога', data:'Тренажёр аналитика' })}</span><h1 class="serif hbig"><span>Короткие задачи,</span> <i class="holo">большие решения</i></h1><p class="lead">Каждая задача — пара минут и одно решение из настоящей работы. Выбери, что тренировать сегодня.</p>${all ? `<span class="bstat">✓ <span>Решено задач:</span> ${all}</span>` : ''}</div>
    ${revB}<div class="bento n${rest.length}">
      <div class="card btile big" style="${tint(0)}"><span class="bemo" aria-hidden="true">${PEMO[main[0]] || '🧩'}</span><span class="label">${mz.done ? 'Продолжить' : 'Начни отсюда'}</span><b class="serif">${main[1]}</b><span class="bsub">${PDESC[main[0]] || main[2]}</span><span class="bprog">${dots(main[0])}</span>
        <div class="bacts">${mi >= 0 ? `<button class="btn" data-pgo="${main[0]}" data-pgi="${mi}">${mz.done ? 'Следующая задача →' : 'Первая задача →'}</button>` : ''}<button class="line-btn" data-pgo="${main[0]}">${LTYPES.includes(main[0]) ? 'Все уроки' : 'Все задачи'}</button></div></div>
      ${rest.map((x, i) => tile(x, i, rest.length === 3 && i === 2 ? 'wide' : rest.length < 3 ? 'wide' : '')).join('')}
    </div>
  </div>`;
}
function practiceTask() { return S.pi == null ? null : (PRACTICE[S.pt] || [])[S.pi]; }
function practice() {
  if (!S.pt || (!ptypes().some(x => x[0] === S.pt) && !(/^(ck|hw):/.test(S.pt) && CK().some(m => m.id === S.pt.slice(3))))) S.pt = ptypes()[0][0];
  const t = practiceTask();
  if (S.pt === 'exam' && S.popen) return examView();
  if (S.popen && /^ck:/.test(S.pt)) return ckView(S.pt.slice(3));
  if (S.popen && /^hw:/.test(S.pt)) return hwView(S.pt.slice(3));
  if (S.rev && (S.rev.k >= S.rev.list.length || (REV[S.rev.list[S.rev.k]] || {}).w)) return revView();
  if (!t && !S.popen) return practiceBoard();
  if (!t && LTYPES.includes(S.pt)) return lessonsPage();
  if (!t && lessonOf(S.pt)) return lessonPage(lessonOf(S.pt));
  if (!t) {
    const list = PRACTICE[S.pt] || [], tp = ptypes().find(x => x[0] === S.pt);
    return `<div class="pagein">
      <div style="margin-bottom:14px"><button class="navlink" data-pboard style="padding:0;min-height:0;color:var(--mute)">← <span>Все тренажёры</span></button></div>
      <div class="ptop"><span class="pemo" aria-hidden="true">${PEMO[S.pt] || '🧩'}</span><div><span class="label"><span>Тренажёр</span> · <span>${S.pt === 'words' ? WORDS().length + ' слов' : list.length + ' задачи'}</span></span><h1 class="serif hbig">${tp[1]}</h1><p class="lead" style="margin:6px 0 0">${PDESC[S.pt] || tp[2]}</p></div></div>
      ${S.pt === 'dtproject' ? projectIntro() : DOCMETA[S.pt] ? docIntro() : ''}
      ${S.pt === 'words' ? quiz() : `<div class="plist2">${list.map((x, i) => { const r = PRAC[S.pt + i], nx = r == null && list.findIndex((_, j) => PRAC[S.pt + j] == null) === i; return `<button class="card ptask2 ${nx ? 'nx' : ''}" data-ptask="${i}"><span class="ptx"><span class="label"><span>Задача</span> ${i + 1}</span><b class="serif">${x.title}</b><small>${x.ctx}</small></span>${r == null ? `<span class="${nx ? 'btn' : 'line-btn'}">Решить${nx ? ' →' : ''}</span>` : `<span class="pok ${r >= 1 ? '' : 'mid'}">${r >= 1 ? '✓ Решено верно' : '✓ Решено'}</span>`}</button>`; }).join('')}</div>`}
    </div>`;
  }
  if (!t) {
    const list = PRACTICE[S.pt] || [];
    return `<div class="pagein">
      <h1 class="serif pageh">Практика</h1>
      <p class="lead" style="margin:0 0 22px;max-width:760px">Короткие задачи из работы продакта. Каждая занимает пару минут и учит одному решению.</p>
      
      <div class="hubtabs ptabs" role="tablist">${ptypes().map(([k, n, h]) => { const all = PRACTICE[k] || [], dn = all.filter((_, i) => PRAC[k + i] != null).length, wt = store.get('becomepm-wordtest', null); return `<button role="tab" aria-selected="${S.pt === k}" class="${S.pt === k ? 'on' : ''}" data-ptype="${k}"><b>${n}</b><small><span>${h}</span> · ${k === 'words' ? (wt ? `<span>лучший: ${wt.best} из ${wt.total}</span>` : `<span>${WORDS().length} слов</span>`) : `<span>${dn} из ${all.length}</span>`}</small></button>`; }).join('')}</div>
      ${S.pt === 'words' ? quiz() : `<div class="plist">${list.map((x, i) => { const r = PRAC[S.pt + i]; return `<button class="card ptask" data-ptask="${i}"><span class="serif" style="font-size:19px">${x.title}</span><span style="color:var(--soft);font-size:14px;line-height:1.55">${x.ctx}</span><span style="font-size:13px;color:${r == null ? 'var(--amber)' : r >= 1 ? 'var(--teal)' : 'var(--mute)'}">${r == null ? 'Решить →' : r >= 1 ? '✓ Решено верно' : '✓ Решено · можно попробовать снова'}</span></button>`; }).join('')}</div>`}
    </div>`;
  }
  const list = PRACTICE[S.pt], typeName = PTYPES.find(x => x[0] === S.pt)[1], les = lessonOf(S.pt), lesAll = les ? lessonList(les) : [], nextLes = les ? lesAll[lesAll.indexOf(les) + 1] : null;
  const table = t.table ? `<div class="ptable"><table><thead><tr>${t.table.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const facts = (t.facts && t.facts.length ? `<ul class="pfacts">${t.facts.map(f => `<li>${f}</li>`).join('')}</ul>` : '') + (t.chart && !t.kind ? miniChart(t.chart) : '');
  let body = '';
  if (['doc', 'budget', 'docreport'].includes(t.kind)) body = docBody(t);
  else if (t.kind === 'report') body = reportBody(t);
  else if (t.kind) body = labBody(t);
  else if (!PCHOICE(S.pt)) {
    const ord = S.pord || [];
    if (!S.pdone) body = `<p class="label" style="margin:0">Нажимай задачи по порядку: первая — самая важная</p>
      <div class="pitems">${t.items.map(it => { const n = ord.indexOf(it.id); return `<button class="pitem ${n >= 0 ? 'on' : ''}" data-pitem="${it.id}"><i>${n >= 0 ? n + 1 : ''}</i><span>${it.t}</span></button>`; }).join('')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-pcheck ${ord.length < t.items.length ? 'disabled' : ''}>Проверить</button>${ord.length ? '<button class="line-btn" data-preset>Сбросить</button>' : ''}</div>`;
    else {
      const hit = t.order.filter((id, i) => ord[i] === id).length;
      body = `<div class="presult ${hit === t.order.length ? 'good' : ''}"><span class="serif" style="font-size:22px">${hit === t.order.length ? 'Отлично — порядок верный!' : `<span>На своём месте:</span> <span>${hit} из ${t.order.length}</span>`}</span></div>
        <p class="label" style="margin:0">Как расставил бы опытный продакт</p>
        <ol class="porder">${t.order.map((id, i) => { const it = t.items.find(x => x.id === id), mine = ord.indexOf(id); return `<li><b>${it.t}</b><small class="${mine === i ? 'ok' : 'off'}"><span>${mine === i ? '✓ У тебя так же' : 'У тебя:'}</span>${mine === i ? '' : ` <span>место ${mine + 1}</span>`}</small><p>${t.why[id]}</p></li>`; }).join('')}</ol>`;
    }
  } else {
    if (!S.pdone) body = `<p class="label" style="margin:0">Твоё решение</p><div class="popts">${t.opts.map(o => `<button class="pitem" data-popt="${o.id}"><span>${o.t}</span></button>`).join('')}</div>`;
    else {
      const ok = S.pchoice === t.right;
      body = `<div class="presult ${ok ? 'good' : 'bad'}"><span class="serif" style="font-size:22px">${ok ? 'Верно!' : 'Не совсем'}</span><p style="margin:0;line-height:1.65">${ok ? t.why[S.pchoice].replace(/^Верно\.\s*/, '') : t.why[S.pchoice]}</p></div>
        ${ok ? '' : `<div class="presult good"><span class="label">Лучшее решение: <span>${t.opts.find(o => o.id === t.right).t}</span></span><p style="margin:0;line-height:1.65">${t.why[t.right]}</p></div>`}`;
    }
  }
  const next = S.pi + 1 < list.length;
  return `<div class="pagein ptaskview">
    <div style="margin-bottom:14px"><button class="navlink" data-pback style="padding:0;min-height:0;color:var(--mute)">← Все задачи</button></div>
    <span class="label" style="color:var(--amber)">${S.rev ? `🔁 <span>Повторение</span> · ${S.rev.k + 1} <span>из</span> ${S.rev.list.length} · <span>${typeName}</span>` : `<span>${typeName}</span> · <span>задача ${S.pi + 1} из ${list.length}</span>`}</span>
    <h1 class="serif pageh" style="margin-top:8px">${t.title}</h1>
    <div class="card" style="padding:24px;display:flex;flex-direction:column;gap:16px;max-width:820px">
      <p style="margin:0;line-height:1.7">${t.ctx}</p>${table}${facts}
      ${body}
      ${S.pdone ? `<div class="plesson"><span class="label">Главный вывод</span><p style="margin:0;line-height:1.65">${t.lesson}</p></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">${S.rev ? `<button class="btn" data-rnext>${S.rev.k + 1 < S.rev.list.length ? 'Дальше →' : 'Завершить повторение'}</button>` : next ? '<button class="btn" data-pnext>Следующая задача →</button>' : nextLes || modOf(les) ? nextBtn(les) : les ? `<button class="btn" data-pgo="${LTYPE[TRACK]}">Все уроки</button>` : '<button class="btn" data-pback>Все задачи</button>'}${S.rev ? '' : '<button class="line-btn" data-pretry>Решить заново</button>'}</div>` : ''}
    </div>
    ${t.kind === 'report' ? '' : tutorBox()}
  </div>`;
}
/* ---------- data lab: SQL, spreadsheet and number tasks ---------- */
/* ---------- data lab: SQL lessons, charts, timer, portfolio project ---------- */
const LTYPE = { product: 'prlessons', project: 'pjlessons', marketing: 'mklessons', data: 'dtlessons' }, LTYPES = Object.values(LTYPE);
const LES = () => (window.BPM_LESSONS || {})[TRACK] || [];
const lessonList = l => Object.values(window.BPM_LESSONS || {}).find(ls => ls.includes(l)) || [];
const tdb = t => t.tables || (window.BPM_DB || {})[t.db] || {};
const lessonOf = k => { for (const ls of Object.values(window.BPM_LESSONS || {})) { const l = ls.find(x => x.id === k); if (l) return l; } return null; };
const lessonStat = l => { const a = PRACTICE[l.id] || []; return { n: a.length, d: a.filter((_, i) => PRAC[l.id + i] != null).length }; };
const fmtTime = sec => { sec = Math.round(sec); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
function miniChart(ch) {
  const vals = ch.values.map(v => Math.max(0, +v || 0)), max = Math.max(...vals) || 1, unit = ch.unit || '', n = vals.length, line = ch.type === 'line';
  const h = v => v / max * 86;
  const poly = line ? `<svg class="lline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${vals.map((v, i) => `${(i + 0.5) / n * 100},${100 - h(v)}`).join(' ')}" fill="none" stroke="var(--amber)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>` : '';
  return `<div class="lchart">${ch.title ? `<span class="lchtitle">${ch.title}</span>` : ''}<div class="chart ${line ? 'line' : ''}" role="img" aria-label="${esc((ch.title ? ch.title + ': ' : '') + ch.labels.map((l, i) => l + ' ' + ch.values[i] + unit).join(', '))}">${poly}${vals.map((v, i) => `<div><em data-notr>${fmtCell(ch.values[i])}${unit}</em><u style="height:${h(v)}%"></u></div>`).join('')}</div><div class="axis">${ch.labels.map(l => `<span>${esc(String(l))}</span>`).join('')}</div></div>`;
}
const isNum = v => typeof v === 'number' || (v !== null && v !== '' && !isNaN(+v));
function resChartOk(res) { return res && res.rows.length >= 2 && res.rows.length <= 30 && res.cols.length >= 2 && res.cols.some((_, k) => k > 0 && res.rows.every(r => r[k] === null || isNum(r[k]))); }
function resChart(res, type, spec) {
  let y = spec && spec.y != null ? spec.y : -1, x = spec && spec.x != null ? spec.x : 0;
  if (y < 0 || y >= res.cols.length) { y = res.cols.length - 1; while (y > 0 && !res.rows.every(r => r[y] === null || isNum(r[y]))) y--; }
  if (x >= res.cols.length) x = 0;
  return miniChart({ type, title: `<span data-notr>${esc(String(res.cols[y]))}</span>`, labels: res.rows.map(r => r[x] == null ? '—' : r[x]), values: res.rows.map(r => r[y] == null ? 0 : Math.round(+r[y] * 100) / 100) });
}
setInterval(() => document.querySelectorAll('[data-ltimer]').forEach(el => { const left = +el.dataset.lmax - (Date.now() - +el.dataset.ltimer) / 1000, b = el.querySelector('b'); if (b) b.textContent = fmtTime(Math.max(0, left)); el.classList.toggle('over', left <= 0); }), 1000);
function lessonsPage() {
  const ls = LES(), cur = ls.findIndex(l => { const z = lessonStat(l); return z.d < z.n; }), tp = PTYPES.find(x => x[0] === LTYPE[TRACK]) || [];
  let sec = null;
  const row = (l, i) => { const z = lessonStat(l), ok = z.n && z.d === z.n, num = sectionNum(l, ls), lock = lessonLocked(l); return `<button class="card ptask2 ${i === cur && !lock ? 'nx' : ''} ${lock ? 'lkd' : ''}" data-pgo="${l.id}"><span class="lsnum ${ok ? 'ok' : ''}" aria-hidden="true">${ok ? '✓' : lock ? '🔒' : num}</span><span class="ptx"><span class="label">${l.section && l.section !== 'SQL' ? `<span>${l.section}</span> · ` : ''}<span>Урок</span> ${num}</span><b class="serif">${l.title}</b><small>${lock ? 'Откроется после контрольной прошлого модуля' : l.short}</small></span>${ok ? '<span class="pok">✓ Пройден</span>' : lock ? '' : `<span class="${i === cur ? 'btn' : 'line-btn'}"><span>${z.d ? 'Продолжить' : 'Начать'}</span> · ${z.d}/${z.n}</span>`}</button>`; };
  const mods = CK(), rows = mods.length ? mods.map((m, k) => `<h2 class="serif lssec"><span>Модуль</span> ${k + 1} · ${NT(m.t)}</h2>${m.lessons.map(id => { const l = ls.find(x => x.id === id); return l ? row(l, ls.indexOf(l)) : ''; }).join('')}${ckCard(m, k)}${hwCard(m)}`).join('') : ls.map(row).join('');
  return `<div class="pagein">
    <div style="margin-bottom:14px"><button class="navlink" data-pboard style="padding:0;min-height:0;color:var(--mute)">← <span>Все тренажёры</span></button></div>
    <div class="ptop"><span class="pemo" aria-hidden="true">🎓</span><div><span class="label"><span>Тренажёр</span> · <span>${ls.length} уроков</span></span><h1 class="serif hbig">${tp[1] || 'Уроки по шагам'}</h1><p class="lead" style="margin:6px 0 0">${PDESC[LTYPE[TRACK]] || ''}</p></div></div>
    <div class="plist2">${rows}</div>
  </div>`;
}
function sectionNum(l, ls) { const same = ls.filter(x => (x.section || '') === (l.section || '')); return same.indexOf(l) + 1; }
function lessonLabel(l, ls) { return (l.section && l.section !== 'SQL' ? l.section + ' · ' : '') + 'Урок ' + sectionNum(l, ls); }
function lessonPage(l) {
  const ls = lessonList(l), i = ls.indexOf(l), list = PRACTICE[l.id] || [], nextL = ls[i + 1], z = lessonStat(l), ex = S.lex && S.lex.pt === l.id ? S.lex : null;
  const same = ls.filter(x => (x.section || '') === (l.section || ''));
  const example = l.example ? `<span class="label">Пример</span>
      <pre class="lexample" data-notr>${esc(l.example)}</pre>
      <div class="lbtns"><button class="line-btn" data-lex>▶ <span>Запустить пример</span></button></div>
      ${ex ? (ex.err ? `<div class="lerr">⚠️ <span data-notr>${esc(ex.err)}</span></div>` : `<div class="lres"><span class="label"><span>Результат</span> · <span>${ex.res.rows.length} строк</span></span>${labTable(ex.res.cols, ex.res.rows, 12)}</div>`) : ''}` : l.story ? `<div class="lstory"><span class="label">📖 <span>Пример из жизни</span></span><p>${l.story}</p></div>` : '';
  return `<div class="pagein">
    <div style="margin-bottom:14px"><button class="navlink" data-pgo="${LTYPE[TRACK]}" style="padding:0;min-height:0;color:var(--mute)">← <span>Все уроки</span></button></div>
    <span class="label" style="color:var(--amber)">${l.section && l.section !== 'SQL' ? `<span>${l.section}</span> · ` : ''}<span>Урок</span> ${same.indexOf(l) + 1} <span>из</span> ${same.length}</span>
    <h1 class="serif pageh" style="margin-top:8px">${l.title}</h1>
    <div class="card lstheory">
      ${l.theory.map(p => `<p>${p}</p>`).join('')}
      ${example}
    </div>
    ${tutorBox()}
    <h2 class="serif" style="font-weight:500;margin:28px 0 12px">Задачи урока</h2>
    <div class="plist2">${list.map((x, k) => { const r = PRAC[l.id + k], nx = r == null && list.findIndex((_, j) => PRAC[l.id + j] == null) === k; return `<button class="card ptask2 ${nx ? 'nx' : ''}" data-ptask="${k}"><span class="ptx"><span class="label"><span>Задача</span> ${k + 1}</span><b class="serif">${x.title}</b><small>${x.ask || x.ctx}</small></span>${r == null ? `<span class="${nx ? 'btn' : 'line-btn'}">Решить${nx ? ' →' : ''}</span>` : `<span class="pok ${r >= 1 ? '' : 'mid'}">${r >= 1 ? '✓ Решено верно' : '✓ Решено'}</span>`}</button>`; }).join('')}</div>
    ${z.d === z.n ? `<div style="margin-top:20px">${nextBtn(l)}</div>` : ''}
  </div>`;
}
const repState = () => { if (!S.rep) S.rep = store.get('becomepm-dtreport', { main: '', rec: '', next: '' }); return S.rep; };
function projectIntro() {
  const db = window.BPM_DB.kz;
  return `<div class="card pjintro"><div class="person">${av('mentor', 40, 'happy')}<p><b>Руководитель магазина «Лавка»:</b> «Как у нас дела за осень и куда вкладываться дальше? Мне нужны цифры и понятные выводы.»</p></div>
    <p class="pjdata"><span>Данные:</span> <b data-notr>users</b> <span>(пользователей: ${db.users.rows.length})</span> <span>и</span> <b data-notr>orders</b> <span>(заказов: ${db.orders.rows.length})</span>. <span>Выгружены 15 декабря 2026 года.</span></p>
    <p class="pjdata"><span>Пройди 6 шагов анализа, а в конце напиши выводы и скачай отчёт. Его можно положить в GitHub как README.md и показать на собеседовании.</span></p></div>`;
}
function reportBody(t) {
  const R = repState(), done = S.pdone || PRAC['dtproject' + S.pi] != null, steps = (PRACTICE.dtproject || []).filter((x, i) => x.kind === 'sql' && PRAC['dtproject' + i] != null).length, all = (PRACTICE.dtproject || []).filter(x => x.kind === 'sql').length;
  const f = (k, label, ph) => `<label class="lrep"><span class="label">${label}</span><textarea id="rp_${k}" rows="3" placeholder="${esc(ph)}">${esc(R[k] || '')}</textarea></label>`;
  return `<div class="lask"><span class="label">Задание</span><p>${t.ask}</p></div>
    <p class="pjdata"><span>Решено шагов анализа:</span> ${steps} <span>из</span> ${all}</p>
    <div class="lhint">💡 <span>${t.hint}</span></div>
    ${f('main', 'Главный результат', 'Например: выручка росла 3 месяца подряд…')}${f('rec', 'Что я рекомендую', 'Например: перенести часть бюджета…')}${f('next', 'Что проверить дальше', 'Например: почему в Ванадзоре столько возвратов…')}
    ${S.repErr ? '<div class="lerr">⚠️ <span>Заполни все три вывода.</span></div>' : ''}
    <div class="lbtns">${done ? '' : '<button class="btn" data-lrep>Готово</button>'}<button class="${done ? 'btn' : 'line-btn'}" data-lmd>⬇ <span>Скачать отчёт (Markdown)</span></button></div>
    ${done ? `<p class="pjdata"><span>Готово! Положи файл в новый репозиторий на GitHub и назови его README.md — получится проект для портфолио.</span></p>` : ''}`;
}
function downloadReport() {
  const en = LANG === 'en', tr = x => en ? trText(String(x), true) || String(x) : String(x), R = repState(), Q = store.get('becomepm-dtproj', {}), db = window.BPM_DB.kz;
  const L = en ? { h: 'Online store “Lavka”: autumn 2026 analysis', q: 'Question', qv: 'How are we doing this autumn, and where should we invest next?', d: 'Data', dv: `users (${db.users.rows.length} users) and orders (${db.orders.rows.length} orders), September 1 – December 15, 2026`, tools: 'Tools', tv: 'SQL: JOIN, GROUP BY, CASE, WITH, window functions', c: 'Conclusions', m: 'Main result', r: 'Recommendation', n: 'What to check next', s: 'Analysis steps', task: 'Task', foot: 'Made in Become PM' } : { h: 'Интернет-магазин «Лавка»: анализ осени 2026', q: 'Вопрос', qv: 'Как у нас дела за осень и куда вкладываться дальше?', d: 'Данные', dv: `users (пользователей: ${db.users.rows.length}) и orders (заказов: ${db.orders.rows.length}), 1 сентября — 15 декабря 2026`, tools: 'Инструменты', tv: 'SQL: JOIN, GROUP BY, CASE, WITH, оконные функции', c: 'Выводы', m: 'Главный результат', r: 'Рекомендация', n: 'Что проверить дальше', s: 'Шаги анализа', task: 'Задача', foot: 'Сделано в Become PM' };
  const cell = v => v === null || v === undefined ? '' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v).replace(/\|/g, '\\|');
  let md = `# ${L.h}\n\n**${L.q}:** ${L.qv}\n\n**${L.d}:** ${L.dv}\n\n**${L.tools}:** ${L.tv}\n\n## ${L.c}\n\n- **${L.m}:** ${R.main || '—'}\n- **${L.r}:** ${R.rec || '—'}\n- **${L.n}:** ${R.next || '—'}\n\n## ${L.s}\n`;
  (PRACTICE.dtproject || []).forEach((t, i) => {
    if (t.kind !== 'sql') return;
    const q = Q[i] || t.solution; let res = null; try { res = window.BPM_SQL.run(q, db); } catch (e) {}
    md += `\n### ${tr(t.title)}\n\n**${L.task}:** ${tr(t.ask)}\n\n\`\`\`sql\n${q.trim()}\n\`\`\`\n`;
    if (res) md += `\n| ${res.cols.map(cell).join(' | ')} |\n| ${res.cols.map(() => '---').join(' | ')} |\n${res.rows.slice(0, 12).map(r => `| ${r.map(cell).join(' | ')} |`).join('\n')}\n`;
    md += `\n${tr(t.explain)}\n`;
  });
  md += `\n---\n_${L.foot}: https://inesa07.github.io/BecomePM/_\n`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' })); a.download = en ? 'lavka-analysis.md' : 'lavka-analiz.md'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  track('project_report', null, {});
}
function labState() { const k = S.pt + ':' + S.pi; if (!S.lab || S.lab.key !== k) S.lab = { key: k, q: null, res: null, err: '', tries: 0, verdict: null, hint: false }; return S.lab; }
const fmtCell = v => v === null || v === undefined ? '<i class="lnull">NULL</i>' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : esc(String(v));
function labTable(cols, rows, max = 12, rowNums) {
  return `<div class="ptable labtab"><table><thead><tr>${rowNums ? '<th></th>' : ''}${cols.map(c => `<th data-notr>${esc(String(c))}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, max).map((r, i) => `<tr>${rowNums ? `<th>${i + 1}</th>` : ''}${r.map(c => `<td data-notr>${fmtCell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${rows.length > max ? `<p class="lmore">… <span>ещё ${rows.length - max} строк</span></p>` : ''}</div>`;
}
function sheetGrid(g) {
  const letters = g[0].map((_, k) => String.fromCharCode(65 + k));
  return `<div class="ptable labtab sheet"><table><thead><tr><th></th>${letters.map(l => `<th>${l}</th>`).join('')}</tr></thead><tbody>${g.map((r, i) => `<tr><th>${i + 1}</th>${r.map(c => `<td class="${i === 0 ? 'shh' : ''}">${c === '' || c === null ? '' : esc(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function labBody(t) {
  const L = labState(), done = S.pdone;
  const ask = `<div class="lask"><span class="label">Задание</span><p>${t.ask}</p></div>`;
  const hint = L.hint && t.hint ? `<div class="lhint">💡 <span>${t.hint}</span></div>` : '';
  const verdict = L.verdict ? `<div class="presult ${L.verdict.ok ? 'good' : 'bad'}"><span class="serif" style="font-size:22px">${L.verdict.ok ? 'Верно!' : 'Пока не совсем'}</span>${L.verdict.msg ? `<p style="margin:0;line-height:1.6">${L.verdict.msg}</p>` : ''}</div>` : '';
  const solved = done ? `<div class="lsol"><span class="label">${L.verdict && L.verdict.ok ? 'Решение эксперта' : 'Правильный ответ'}</span><pre data-notr>${esc(t.kind === 'num' ? String(t.answer) + (t.unit || '') : t.solution)}</pre>${t.explain ? `<p>${t.explain}</p>` : ''}</div>` : '';
  const btns = done ? '' : `<div class="lbtns">${t.kind !== 'num' ? `<button class="line-btn" data-lrun>▶ <span>${t.kind === 'sql' ? 'Запустить' : 'Посчитать'}</span></button>` : ''}<button class="btn" data-lcheck>Проверить</button>${t.hint && !L.hint ? '<button class="line-btn" data-lhint>💡 Подсказка</button>' : ''}${L.tries ? '<button class="navlink" data-lgive>Показать решение</button>' : ''}</div>`;
  if (t.kind === 'sql') {
    if (t.time && !L.t0) L.t0 = Date.now();
    const tabs = Object.entries(tdb(t)).map(([n, tb]) => `<div class="ltabwrap"><span class="ltname" data-notr>${n}</span>${labTable(tb.cols, tb.rows, 8)}</div>`).join('');
    const out = L.err ? `<div class="lerr">⚠️ <span data-notr>${esc(L.err)}</span></div>` : L.res ? `<div class="lres"><div class="lreshd"><span class="label"><span>Результат</span> · <span>${L.res.rows.length} строк</span></span>${resChartOk(L.res) ? `<span class="lchbtns"><button class="pill2 ${L.chart === 'bar' ? 'on' : ''}" data-lchart="bar">📊 <span>Столбцы</span></button><button class="pill2 ${L.chart === 'line' ? 'on' : ''}" data-lchart="line">📈 <span>Линия</span></button></span>` : ''}</div>${L.chart && resChartOk(L.res) ? resChart(L.res, L.chart, t.chart) : ''}${labTable(L.res.cols, L.res.rows, 20)}</div>` : '';
    const timer = t.time ? (done ? (L.tEnd ? `<div class="ltimerbox"><span class="ltimer">⏱ <span data-notr>${fmtTime((L.tEnd - L.t0) / 1000)}</span></span></div>` : '') : `<div class="ltimerbox" data-ltimer="${L.t0}" data-lmax="${t.time}"><span class="ltimer">⏱ <b data-notr>${fmtTime(Math.max(0, t.time - (Date.now() - L.t0) / 1000))}</b></span><span class="ltover">Время вышло. Дорешай задачу — на собеседовании такое решение засчитают частично.</span></div>`) : '';
    return `${timer}<div class="ltabs">${tabs}</div>${ask}${hint}
      <div class="lcode"><label class="sr" for="psql">SQL-запрос</label><textarea id="psql" spellcheck="false" autocapitalize="off" autocomplete="off" rows="5" ${done ? 'readonly' : ''} data-notr>${esc(L.q ?? t.starter ?? 'SELECT ')}</textarea><small class="lkeys">Ctrl + Enter — <span>запустить</span></small></div>
      ${btns}${out}${verdict}${solved}`;
  }
  if (t.kind === 'sheet') {
    const out = L.err ? `<div class="lerr">⚠️ <span data-notr>${esc(L.err)}</span></div>` : L.res != null ? `<div class="lres sval"><span class="label">${t.cell} =</span><b data-notr>${fmtCell(L.res)}</b></div>` : '';
    return `${sheetGrid(t.grid)}${ask}${hint}
      <div class="lform"><span class="lcell" data-notr>${t.cell}</span><label class="sr" for="pform">Формула</label><input id="pform" spellcheck="false" autocomplete="off" ${done ? 'readonly' : ''} value="${esc(L.q ?? '=')}" data-notr></div>
      <small class="lkeys"><span>Можно писать функции по-английски (SUM) или по-русски (СУММ), разделитель — запятая или точка с запятой.</span></small>
      ${btns}${out}${verdict}${solved}`;
  }
  return `${ask}${hint}<div class="lform"><label class="sr" for="pnum">Ответ</label><input id="pnum" inputmode="decimal" autocomplete="off" ${done ? 'readonly' : ''} value="${esc(L.q ?? '')}" placeholder="Ответ" data-notr>${t.unit ? `<span class="lunit">${t.unit}</span>` : ''}</div>${btns}${verdict}${solved}`;
}
function labRun() {
  const t = practiceTask(), L = labState(), el = document.getElementById(t.kind === 'sql' ? 'psql' : t.kind === 'sheet' ? 'pform' : 'pnum');
  if (el) L.q = el.value;
  L.err = ''; L.res = null;
  try {
    if (t.kind === 'sql') { L.res = window.BPM_SQL.run(L.q || '', tdb(t)); if (L.chart === undefined && t.chart) L.chart = t.chart.type; }
    else if (t.kind === 'sheet') L.res = window.BPM_SHEET.evalFormula(L.q || '', t.grid);
  } catch (e) { L.err = e.message || 'Ошибка'; }
}
function labCheck() {
  const t = practiceTask(), L = labState();
  labRun(); let ok = false, msg = '';
  if (t.kind === 'num') {
    const v = parseFloat(String(L.q || '').replace(',', '.').replace(/[^\d.\-]/g, ''));
    if (isNaN(v)) { L.verdict = { ok: false, msg: 'Введи число.' }; return; }
    ok = Math.abs(v - t.answer) <= (t.tol ?? 0.01); if (!ok) msg = t.wrong || 'Проверь расчёт ещё раз. Можно открыть подсказку.';
  } else if (L.err) { L.verdict = { ok: false, msg: t.kind === 'sql' ? 'Сначала исправь ошибку в запросе.' : 'Сначала исправь ошибку в формуле.' }; L.tries++; return; }
  else if (t.kind === 'sql') {
    const ref = window.BPM_SQL.run(t.solution, tdb(t)), cmp = window.BPM_SQL.same(L.res, ref, !!t.ordered);
    ok = cmp.ok;
    if (!ok) msg = cmp.why === 'rows' ? `<span>В твоём результате строк:</span> ${cmp.got}, <span>а должно быть:</span> ${cmp.need}.` : cmp.why === 'cols' ? `<span>В твоём результате столбцов:</span> ${cmp.got}, <span>а нужно:</span> ${cmp.need}.` : (t.ordered ? 'Строк столько, сколько нужно, но значения или порядок другие.' : 'Строк столько, сколько нужно, но значения другие.');
  } else {
    const need = window.BPM_SHEET.evalFormula(t.solution, t.grid), a = L.res;
    ok = typeof need === 'number' ? Math.abs(+a - need) < 0.01 : String(a).toLowerCase() === String(need).toLowerCase();
    if (!ok) msg = 'Формула считается, но результат другой. Проверь диапазон и условие.';
  }
  if (ok && t.time) { L.tEnd = Date.now(); const sec = (L.tEnd - L.t0) / 1000; msg = (sec <= t.time ? 'Решено за ' : 'Решено, но дольше 5 минут: ') + fmtTime(sec); }
  L.verdict = { ok, msg };
  if (ok && S.pt === 'dtproject') { const pq = store.get('becomepm-dtproj', {}); pq[S.pi] = L.q; store.set('becomepm-dtproj', pq); }
  if (ok) practiceFinish(L.tries || (t.time && (L.tEnd - L.t0) / 1000 > t.time) ? 0.6 : 1); else L.tries++;
}
/* ---------- module checkpoints and homework ---------- */
const CK = () => (window.BPM_CHECKS || {})[TRACK] || [];
const LL = x => Array.isArray(x) ? x[LANG === 'en' ? 1 : 0] : x;
const NT = x => `<span data-notr>${esc(LL(x))}</span>`;
const CK_PASS = 4;
const modIndex = l => CK().findIndex(m => m.lessons.includes(l.id));
const modOf = l => CK()[modIndex(l)] || null;
const ckGet = id => (store.get('becomepm-checks', {}) || {})[id] || null;
const ckPassed = id => !!(ckGet(id) || {}).passed;
const hwGet = id => (store.get('becomepm-hw', {}) || {})[id] || null;
function lessonLocked(l) { const i = modIndex(l); if (i <= 0) return false; if (lessonStat(l).d > 0) return false; return !ckPassed(CK()[i - 1].id); }
function nextBtn(l) {
  const ls = lessonList(l), nx = ls[ls.indexOf(l) + 1], m = modOf(l);
  if (m && m.lessons[m.lessons.length - 1] === l.id && !ckPassed(m.id)) return `<button class="btn" data-pgo="ck:${m.id}">📝 <span>Контрольная по модулю</span> →</button>`;
  return nx ? `<button class="btn" data-pgo="${nx.id}">Следующий урок →</button>` : '';
}
function ckCard(m, k) {
  const r = ckGet(m.id);
  return `<button class="card ptask2 ckcard ${r && r.passed ? 'done' : ''}" data-pgo="ck:${m.id}"><span class="lsnum ${r && r.passed ? 'ok' : ''}" aria-hidden="true">${r && r.passed ? '✓' : '📝'}</span><span class="ptx"><span class="label"><span>Контрольная</span> · <span>модуль</span> ${k + 1}</span><b class="serif"><span>6 вопросов по урокам модуля</span></b><small>${k + 1 < CK().length ? `<span>Нужно</span> ${CK_PASS} <span>из</span> 6, <span>чтобы открыть модуль</span> ${k + 2}` : `<span>Нужно</span> ${CK_PASS} <span>из</span> 6`}</small></span>${r ? `<span class="pok ${r.passed ? '' : 'mid'}">${r.passed ? '✓' : ''} ${r.best} / 6</span>` : '<span class="line-btn">Пройти</span>'}</button>`;
}
function hwCard(m) {
  const r = hwGet(m.id), sc = r && r.res && r.res.score;
  return `<button class="card ptask2 ckcard ${r ? 'done' : ''}" data-pgo="hw:${m.id}"><span class="lsnum ${r ? 'ok' : ''}" aria-hidden="true">${r ? '✓' : '✍️'}</span><span class="ptx"><span class="label"><span>Домашнее задание</span> · <span>проверяет Вера</span></span><b class="serif">${NT(m.t)}</b><small>${NT(m.hw.ctx)}</small></span>${r ? `<span class="pok">${sc ? `${sc} / 5` : '✓ Сдано'}</span>` : '<span class="line-btn">Написать</span>'}</button>`;
}
function ckStart(id) {
  const m = CK().find(x => x.id === id);
  S.ck = { id, list: shuffle(m.qs.map((q, i) => ({ qi: i, order: shuffle([0, 1, 2]) }))), k: 0, ans: {} };
  track('check_start', null, { mod: id, course: TRACK });
}
function ckFinish() {
  const X = S.ck, m = CK().find(x => x.id === X.id), right = X.list.filter((q, i) => X.ans[i] === 0).length, passed = right >= CK_PASS;
  const all = store.get('becomepm-checks', {}) || {}, was = all[X.id] || { best: 0, passed: false, tries: 0 };
  all[X.id] = { best: Math.max(was.best, right), passed: was.passed || passed, tries: (was.tries || 0) + 1, at: Date.now() };
  store.set('becomepm-checks', all); saveProgress();
  X.right = right; X.passed = passed; X.done = true;
  if (passed) { XP += 10; persist(); }
  track('check_done', null, { mod: X.id, course: TRACK, score: right, passed });
}
function ckView(id) {
  const mods = CK(), k = mods.findIndex(x => x.id === id), m = mods[k];
  if (!m) { S.popen = false; return practiceBoard(); }
  const back = `<div style="margin-bottom:14px"><button class="navlink" data-pgo="${LTYPE[TRACK]}" style="padding:0;min-height:0;color:var(--mute)">← <span>Все уроки</span></button></div>`;
  const head = `<span class="label" style="color:var(--amber)"><span>Модуль</span> ${k + 1} · ${NT(m.t)}</span>`;
  const X = S.ck && S.ck.id === id ? S.ck : null, r = ckGet(id), lt = lid => { const l = lessonOf(lid); return l ? l.title : ''; };
  if (!X) {
    const lockL = S.cklock && lessonOf(S.cklock);
    return `<div class="pagein">${back}${head}<h1 class="serif pageh" style="margin-top:8px">Контрольная по модулю</h1>
      ${lockL ? `<div class="card cknote">🔒 <span>Урок</span> «${lockL.title}» <span>откроется, когда ты пройдёшь эту контрольную.</span> <span>Её можно пройти и без уроков, если ты уже знаешь тему.</span></div>` : ''}
      <div class="card examintro"><p style="margin:0">6 <span>вопросов по урокам:</span> ${m.lessons.map(lt).map(t => `<b>${t}</b>`).join(', ')}.</p>
      <p style="margin:0"><span>Нужно ответить верно хотя бы на</span> ${CK_PASS} <span>из</span> 6${k + 1 < mods.length ? `<span>, чтобы открыть модуль</span> ${k + 2}` : ''}. <span>После каждого ответа сразу увидишь объяснение.</span></p>
      ${r ? `<p style="margin:0;color:var(--mute)"><span>Лучший результат:</span> ${r.best} / 6 ${r.passed ? '✓' : ''}</p>` : ''}
      <div class="lbtns"><button class="btn" data-ckstart><span>${r ? 'Пройти ещё раз' : 'Начать контрольную'}</span> →</button></div></div></div>`;
  }
  if (X.done) {
    const wrong = X.list.map((q, i) => X.ans[i] === 0 ? null : m.qs[q.qi].l).filter(Boolean), wl = [...new Set(wrong)];
    const nm = mods[k + 1], nextL = nm && lessonOf(nm.lessons[0]);
    return `<div class="pagein">${back}${head}<div class="card examres ${X.passed ? 'ok' : ''}" style="margin-top:12px"><span class="serif" style="font-size:54px">${X.right} / 6</span>
      <h2 class="serif" style="margin:0;font-weight:500">${X.passed ? (nm ? `<span>Модуль</span> ${k + 2} <span>открыт!</span>` : 'Все модули пройдены!') : 'Пока не хватило'}</h2>
      <p style="margin:0">${X.passed ? 'Закрепи знания домашним заданием: Вера проверит его и подскажет, что улучшить.' : `<span>Нужно</span> ${CK_PASS} <span>из</span> 6. <span>Повтори уроки ниже и попробуй ещё раз.</span>`}</p>
      ${wl.length ? `<div class="ckrev"><span class="label">Стоит повторить</span>${wl.map(id => `<button class="line-btn" data-pgo="${id}">🎓 <span>${lt(id)}</span></button>`).join('')}</div>` : ''}
      <div class="lbtns">${X.passed ? `<button class="btn" data-pgo="hw:${m.id}">✍️ <span>Домашнее задание</span> →</button>${nextL ? `<button class="line-btn" data-pgo="${nextL.id}"><span>Модуль</span> ${k + 2} →</button>` : ''}` : '<button class="btn" data-ckstart>Пройти ещё раз</button>'}</div></div></div>`;
  }
  const q = X.list[X.k], Q = m.qs[q.qi], a = X.ans[X.k], done = a != null;
  return `<div class="pagein">${back}${head}
    <div class="card examq" style="margin-top:12px"><div class="xbar"><span class="label"><span>Вопрос</span> ${X.k + 1} <span>из</span> 6</span><div class="bar" style="height:4px;flex:1"><i style="width:${(X.k + (done ? 1 : 0)) / 6 * 100}%"></i></div></div>
    <p class="serif" style="font-size:22px;margin:16px 0">${NT(Q.q)}</p>
    <div class="xopts">${q.order.map(i => `<button class="card xopt ${done ? (i === 0 ? 'ok' : i === a ? 'bad' : 'dim') : ''}" data-ckans="${i}" ${done ? 'disabled' : ''}>${NT(Q.o[i])}</button>`).join('')}</div>
    ${done ? `<div class="ckwhy ${a === 0 ? 'ok' : 'bad'}"><b>${a === 0 ? 'Верно!' : 'Не совсем.'}</b> ${NT(Q.w)}<small><span>Урок:</span> ${lt(Q.l)}</small></div><div class="lbtns"><button class="btn" data-cknext>${X.k + 1 < X.list.length ? 'Дальше →' : 'Посмотреть результат'}</button></div>` : ''}</div></div>`;
}
function hwSave(id, res, text) {
  const all = store.get('becomepm-hw', {}) || {};
  all[id] = { text: text != null ? text : (all[id] || {}).text || S.hwDraft || '', res, at: Date.now() };
  store.set('becomepm-hw', all); saveProgress(); S.hwEdit = false;
}
async function hwSend(id) {
  const m = CK().find(x => x.id === id), el = document.getElementById('hwtext'), text = String(el ? el.value : S.hwDraft || '').trim();
  S.hwDraft = text;
  if (text.length < 150) { S.hwErr = 'short'; return render(); }
  if (S.hwBusy) return;
  S.hwBusy = true; S.hwErr = ''; render();
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 45000);
  try {
    if (!AI_URL || window.BPM_NO_AI) throw new Error('no ai');
    const r = await fetch(AI_URL, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, body: JSON.stringify({ mode: 'homework', lang: LANG, role: TRACK, question: LL(m.hw.ctx) + '\n' + LL(m.hw.task), rubric: m.hw.crit.map(LL), messages: [{ role: 'user', content: text }] }) });
    if (!r.ok) throw new Error('http ' + r.status);
    const j = JSON.parse(String((await r.json()).reply || '').replace(/^```(json)?|```$/g, ''));
    const crit = m.hw.crit.map((_, k) => { const c = (j.criteria || [])[k] || {}; return { ok: !!c.ok, note: String(c.note || '') }; });
    const score = Math.max(1, Math.min(5, Math.round(+j.score || 0) || 1));
    hwSave(id, { score, crit, good: String(j.good || ''), improve: String(j.improve || '') }, text);
    if (score >= 4) { XP += 10; persist(); }
    track('hw_submit', null, { mod: id, course: TRACK, score, len: text.length });
  } catch (e) { S.hwErr = 'ai'; S.hwSelf = []; }
  finally { clearTimeout(to); S.hwBusy = false; render(); }
}
function hwView(id) {
  const mods = CK(), k = mods.findIndex(x => x.id === id), m = mods[k];
  if (!m) { S.popen = false; return practiceBoard(); }
  const r = hwGet(id), res = r && r.res, edit = !r || S.hwEdit || S.hwErr === 'ai';
  if (S.hwDraft == null || S.hwFor !== id) { S.hwDraft = r ? r.text : ''; S.hwFor = id; }
  const back = `<div style="margin-bottom:14px"><button class="navlink" data-pgo="${LTYPE[TRACK]}" style="padding:0;min-height:0;color:var(--mute)">← <span>Все уроки</span></button></div>`;
  const crit = `<div class="hwcrit"><span class="label">Что проверит Вера</span><ul>${m.hw.crit.map(c => `<li>${NT(c)}</li>`).join('')}</ul></div>`;
  let body;
  if (S.hwErr === 'ai') body = `<div class="card hwres"><p style="margin:0">⚠️ <span>Вера сейчас не может проверить ответ. Проверь себя сама: отметь, что получилось, и сохрани работу.</span></p>
      <div class="hwself">${m.hw.crit.map((c, i) => `<button class="${(S.hwSelf || [])[i] ? 'on' : ''}" data-hwself="${i}">${(S.hwSelf || [])[i] ? '✓' : '○'} ${NT(c)}</button>`).join('')}</div>
      <div class="lbtns"><button class="btn" data-hwsave>Сохранить без проверки</button><button class="line-btn" data-hwsend>Попробовать ещё раз</button></div></div>`;
  else if (!edit && res) body = `<div class="card hwres"><div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap">${res.self ? '<span class="serif" style="font-size:24px">Сохранено с самопроверкой</span>' : `<span class="serif" style="font-size:44px">${res.score} / 5</span><span class="label">Оценка Веры</span>`}</div>
      <ul class="hwlist">${m.hw.crit.map((c, i) => { const x = res.crit[i]; const ok = res.self ? x : x && x.ok; return `<li class="${ok ? 'ok' : 'bad'}"><b>${ok ? '✓' : '✗'}</b><span>${NT(c)}${!res.self && x && x.note ? `<small data-notr>${esc(x.note)}</small>` : ''}</span></li>`; }).join('')}</ul>
      ${res.good ? `<p style="margin:0"><b>Что хорошо:</b> <span data-notr>${esc(res.good)}</span></p>` : ''}${res.improve ? `<p style="margin:0"><b>Что улучшить:</b> <span data-notr>${esc(res.improve)}</span></p>` : ''}
      <details class="hwmine"><summary>Мой ответ</summary><p data-notr>${esc(r.text).replace(/\n/g, '<br>')}</p></details>
      <div class="lbtns"><button class="line-btn" data-hwedit>Переписать и отправить снова</button>${mods[k + 1] ? `<button class="btn" data-pgo="${mods[k + 1].lessons[0]}"><span>Модуль</span> ${k + 2} →</button>` : `<button class="btn" data-pgo="exam">🏅 <span>Итоговый экзамен</span> →</button>`}</div></div>`;
  else body = `<div class="card hwform"><label class="label" for="hwtext">Твой ответ</label><textarea id="hwtext" rows="12" placeholder="Пиши своими словами, по пунктам. Минимум 150 символов." ${S.hwBusy ? 'readonly' : ''}>${esc(S.hwDraft || '')}</textarea>
      <div class="hwmeta"><small id="hwcount">${(S.hwDraft || '').length} <span>символов</span></small>${S.hwErr === 'short' ? '<span class="lerr" style="margin:0">⚠️ <span>Напиши хотя бы 150 символов, чтобы Вере было что проверить.</span></span>' : ''}</div>
      <div class="lbtns"><button class="btn" data-hwsend ${S.hwBusy ? 'disabled' : ''}>${S.hwBusy ? 'Вера проверяет…' : 'Отправить на проверку'}</button></div></div>`;
  return `<div class="pagein">${back}<span class="label" style="color:var(--amber)"><span>Модуль</span> ${k + 1} · ${NT(m.t)}</span><h1 class="serif pageh" style="margin-top:8px">Домашнее задание</h1>
    <div class="card hwtask"><div class="person">${av('mentor', 40, 'happy')}<div><p style="margin:0">${NT(m.hw.ctx)}</p><p style="margin:10px 0 0"><b>${NT(m.hw.task)}</b></p></div></div>${crit}</div>
    ${body}</div>`;
}
/* ---------- personal learning plan ---------- */
const planGet = () => { const all = store.get('becomepm-plan', {}) || {}; return all[TRACK] || null; };
const PLAN_MIN = { check: 6, hw: 15, lesson: 10, case: 15, practice: 8, mock: 12, project: 10, exam: 15, words: 5 };
function planCandidates(goal, level) {
  const out = [], push = (type, id, title, extra = {}) => out.push({ id: type + ':' + id, type, ref: id, title, min: PLAN_MIN[type], ...extra });
  const lessons = LES().map(l => ['lesson', l.id, l.title]), cases = SIMS(TRACK).map(c => ['case', c.id, c.title]);
  const prac = ptypes().filter(x => !x[4] && !LTYPES.includes(x[0]) && !['exam', 'words'].includes(x[0]) && !DOCMETA[x[0]] && x[0] !== 'dtproject' && (PRACTICE[x[0]] || []).length).map(x => x[0]);
  const proj = TRACK === 'data' ? 'dtproject' : Object.keys(DOCMETA).find(k => ptypes().some(x => x[0] === k));
  const projSteps = proj ? (PRACTICE[proj] || []).map((t, i) => ['project', proj + ':' + i, t.title]) : [];
  const seq = [];
  const L = [...lessons], Cs = [...cases];
  if (level !== 'pro') { while (L.length || Cs.length) { seq.push(...L.splice(0, level === 'new' ? 2 : 1)); if (Cs.length) seq.push(Cs.shift()); } }
  else { while (Cs.length || L.length) { seq.push(...Cs.splice(0, 2)); if (L.length) seq.push(L.shift()); } }
  let pi = 0, mi = 0;
  seq.forEach(([type, id, title], i) => {
    push(type, id, title);
    const md = type === 'lesson' && CK().find(x => x.lessons[x.lessons.length - 1] === id);
    if (md) { push('check', md.id, 'Контрольная: ' + LL(md.t)); if (goal !== 'interview') push('hw', md.id, 'Домашнее задание: ' + LL(md.t)); }
    if (i % 3 === 2 && prac.length) { const pt = prac[pi % prac.length], tp = PTYPES.find(x => x[0] === pt); pi++; push('practice', pt + ':' + pi, tp[1], { pt, n: Math.min(3, (PRACTICE[pt] || []).length) }); }
    if (goal === 'interview' && i % 4 === 3) { mi++; push('mock', 'm' + mi, 'Собеседование: 3 вопроса', { n: mi }); }
    if (i % 6 === 5) push('words', 'w' + i, 'Тест по словам');
  });
  const main = out.splice(0);
  if (goal !== 'work') projSteps.forEach(([type, id, title]) => push(type, id, title));
  if (goal === 'interview') { mi++; push('mock', 'm' + mi, 'Собеседование: 3 вопроса', { n: mi }); }
  push('exam', 'final', 'Итоговый экзамен');
  return { main, tail: out };
}
function planMake(q) {
  const min = +q.min, weeks = +q.weeks, days = weeks * 5, cap = min * days;
  const { main, tail } = planCandidates(q.goal, q.level), keep = [];
  let tl = [...tail]; const tsum = a => a.reduce((x, it) => x + it.min, 0);
  while (tl.length > 1 && tsum(tl) > cap * 0.4) tl.splice(tl.findIndex(x => x.type === 'project') >= 0 ? tl.map(x => x.type).lastIndexOf('project') : 0, 1);
  let total = tsum(tl);
  for (const it of main) { if (total + it.min > cap) break; keep.push(it); total += it.min; }
  keep.push(...tl);
  const tot = keep.reduce((x, it) => x + it.min, 0), per = Math.max(min, tot / days); let cum = 0; keep.forEach(it => { it.day = Math.min(days, Math.floor((cum + it.min / 2) / per) + 1); cum += it.min; });
  const all = store.get('becomepm-plan', {}) || {};
  all[TRACK] = { goal: q.goal, level: q.level, min, weeks, days, start: new Date().toISOString().slice(0, 10), items: keep };
  store.set('becomepm-plan', all); saveProgress();
  track('plan_create', null, { course: TRACK, goal: q.goal, level: q.level, min, weeks, items: keep.length });
}
function planDone(it) {
  if (it.type === 'lesson') { const l = lessonOf(it.ref); if (!l) return false; const z = lessonStat(l); return z.n > 0 && z.d === z.n; }
  if (it.type === 'case') return !!PROG[it.ref];
  if (it.type === 'practice') { const all = PRACTICE[it.pt] || [], done = all.filter((_, i) => PRAC[it.pt + i] != null).length, P = planGet(), before = P ? P.items.filter(x => x.type === 'practice' && x.pt === it.pt && x.day < it.day).length : 0; return done >= Math.min(all.length, (before + 1) * it.n); }
  if (it.type === 'mock') return ((store.get('becomepm-mock', null) || {}).runs || 0) >= it.n;
  if (it.type === 'project') { const [pt, i] = it.ref.split(':'); return PRAC[pt + i] != null; }
  if (it.type === 'exam') return !!((store.get('becomepm-exam', {}) || {})[TRACK]);
  if (it.type === 'words') return !!store.get('becomepm-wordtest', null);
  if (it.type === 'check') return ckPassed(it.ref);
  if (it.type === 'hw') return !!hwGet(it.ref);
  return false;
}
function planOpen(it) {
  if (it.type === 'case') { startCase(it.ref); return; }
  S.rev = null; S.exam = null; S.qz = null;
  if (it.type === 'lesson') { S.pt = it.ref; S.popen = true; S.pi = null; }
  else if (it.type === 'practice') { S.pt = it.pt; S.popen = true; S.pi = null; }
  else if (it.type === 'project') { const [pt, i] = it.ref.split(':'); S.pt = pt; S.popen = true; S.pi = +i; S.pdone = false; S.pchoice = null; S.lab = null; S.pord = []; }
  else if (it.type === 'exam') { S.pt = 'exam'; S.popen = true; S.pi = null; }
  else if (it.type === 'words') { S.pt = 'words'; S.popen = true; S.pi = null; }
  else if (it.type === 'mock') { scrollTo(0, 0); return go('mock'); }
  else if (it.type === 'check' || it.type === 'hw') { S.pt = it.type === 'check' ? 'ck:' + it.ref : 'hw:' + it.ref; S.popen = true; S.ck = null; S.cklock = null; S.hwErr = ''; S.hwEdit = false; }
  scrollTo(0, 0); go('practice');
}
const PLAN_ICON = { check: '📝', hw: '✍️', lesson: '🎓', case: '💼', practice: '✅', mock: '🎙', project: '📄', exam: '🏅', words: '📖' };
const PLAN_KIND = { check: 'Контрольная', hw: 'Домашнее задание', lesson: 'Урок', case: 'Кейс', practice: 'Тренажёр', mock: 'Собеседование', project: 'Проект для портфолио', exam: 'Экзамен', words: 'Слова' };
function planItem(it) { const ok = planDone(it); return `<button class="card plitem ${ok ? 'ok' : ''}" data-planit="${it.id}"><span class="plic" aria-hidden="true">${ok ? '✓' : PLAN_ICON[it.type]}</span><span class="ptx"><span class="label">${PLAN_KIND[it.type]} · ~${it.min} <span>мин</span></span><b>${it.title}</b>${it.type === 'practice' ? `<small>${it.n} <span>задачи</span></small>` : ''}</span><span class="${ok ? 'pok' : 'line-btn'}">${ok ? '✓' : 'Открыть'}</span></button>`; }
function planToday(P) { const d = P.items.find(x => !planDone(x)); return d ? d.day : null; }
function planHomeCard() {
  const P = planGet();
  if (!P) return `<section class="card planhome"><div><span class="label">Личный план</span><p class="serif" style="margin:4px 0 0;font-size:20px">Составь план обучения за минуту</p><small>Скажи, сколько у тебя времени, — и каждый день будет понятно, что делать.</small></div><button class="btn" data-go="plan">Составить план</button></section>`;
  const day = planToday(P), items = day ? P.items.filter(x => x.day === day) : [], done = P.items.filter(planDone).length;
  return `<section class="card planhome col"><div class="planhd"><div><span class="label">Мой план · <span>день</span> ${day || P.days} <span>из</span> ${P.days}</span><div class="bar" style="height:4px;margin-top:8px;width:min(320px,60vw)"><i style="width:${Math.round(done / P.items.length * 100)}%"></i></div></div><button class="line-btn" data-go="plan">Весь план</button></div>
    ${day ? `<div class="plitems">${items.map(planItem).join('')}</div>` : '<p style="margin:0">План выполнен! 🎉</p>'}</section>`;
}
function planView() {
  const P = planGet();
  if (!P || S.pedit) {
    const q = S.pq || {};
    const qs = [['goal', 'Какая у тебя цель?', [['job', 'Найти первую работу'], ['interview', 'Подготовиться к собеседованию'], ['work', 'Прокачаться для текущей работы']]], ['level', 'Сколько ты уже знаешь?', [['new', 'Я новичок'], ['some', 'Немного знаю'], ['pro', 'Уже работаю рядом с этим']]], ['min', 'Сколько минут в день готова учиться?', [['10', '10 минут'], ['20', '20 минут'], ['40', '40 минут']]], ['weeks', 'За сколько недель?', [['2', '2 недели'], ['4', '4 недели'], ['8', '8 недель']]]];
    return `<div class="pagein"><h1 class="serif pageh">Мой план обучения</h1><p class="lead" style="margin:0 0 22px">4 вопроса — и получишь план на каждый день: уроки, кейсы, тренажёры, собеседования и итоговый экзамен. План для курса: <b data-notr>${CERT_COURSE[TRACK][LANG === 'en' ? 1 : 0]}</b>.</p>
      <div class="card planq">${qs.map(([k, t, opts]) => `<div><span class="serif" style="font-size:19px">${t}</span><div class="chips">${opts.map(([v, l]) => `<button class="${q[k] === v ? 'on' : ''}" data-pans="${k}:${v}">${l}</button>`).join('')}</div></div>`).join('')}
      ${S.pqErr ? '<div class="lerr">⚠️ <span>Ответь на все 4 вопроса.</span></div>' : ''}
      <div class="lbtns"><button class="btn" data-pmake>${P ? 'Пересобрать план' : 'Составить план'}</button>${P ? '<button class="line-btn" data-go="plan" onclick="">Отмена</button>' : ''}</div></div></div>`;
  }
  const day = planToday(P), done = P.items.filter(planDone).length, el = Math.floor((Date.now() - new Date(P.start).getTime()) / 864e5), sched = Math.min(P.days, Math.floor(el * 5 / 7) + 1), behind = day ? day - sched : 0;
  const GL = { job: 'Найти первую работу', interview: 'Подготовиться к собеседованию', work: 'Прокачаться для текущей работы' };
  const weeks = []; for (let w = 0; w < P.weeks; w++) weeks.push(P.items.filter(x => Math.ceil(x.day / 5) === w + 1));
  return `<div class="pagein">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap"><div><h1 class="serif pageh" style="margin-bottom:6px">Мой план обучения</h1><p class="lead" style="margin:0"><span>${GL[P.goal]}</span> · ${P.min} <span>мин в день</span> · ${P.weeks} <span>недели</span></p></div><div class="lbtns"><button class="line-btn" data-pics>📅 <span>Напоминание в календарь</span></button><button class="line-btn" data-pedit>Изменить план</button></div></div>
    <div class="card planstat"><div><span class="label">Выполнено</span><span class="serif" style="font-size:30px">${done} <small>/ ${P.items.length}</small></span></div><div><span class="label">Сейчас</span><span class="serif" style="font-size:30px">${day ? `<span>день</span> ${day}` : '✓'}</span></div><div><span class="label">По графику</span><span style="font-size:16px">${!day ? 'План выполнен 🎉' : behind <= 0 ? (behind < 0 ? `<span>Опережаешь на</span> ${-behind} ${plural(-behind, 'день', 'дня', 'дней')}` : 'Всё по плану') : `<span>Отстаёшь на</span> ${behind} ${plural(behind, 'день', 'дня', 'дней')}`}</span></div></div>
    ${day ? `<h2 class="serif" style="font-weight:500;margin:26px 0 12px"><span>Сегодня</span> · <span>день</span> ${day}</h2><div class="plitems">${P.items.filter(x => x.day === day).map(planItem).join('')}</div>` : ''}
    <h2 class="serif" style="font-weight:500;margin:30px 0 12px">Весь план</h2>
    ${weeks.map((list, w) => { const ok = list.filter(planDone).length; return `<details class="card plweek" ${list.some(x => x.day === day) ? 'open' : ''}><summary><b class="serif"><span>Неделя</span> ${w + 1}</b><span>${ok} / ${list.length}</span></summary><div class="plitems">${list.map(planItem).join('')}</div></details>`; }).join('')}
  </div>`;
}
function planIcs() {
  const P = planGet(); if (!P) return;
  const d = new Date(), pad = n => String(n).padStart(2, '0'), st = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate() + 1)}T190000`;
  const t = LANG === 'en' ? `Become PM: ${P.min} minutes of learning` : `Become PM: ${P.min} минут учёбы`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Become PM//Plan//EN', 'BEGIN:VEVENT', 'UID:becomepm-plan-' + Date.now() + '@becomepm', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + st, 'DURATION:PT' + P.min + 'M', 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;COUNT=' + P.days, 'SUMMARY:' + t, 'DESCRIPTION:https://inesa07.github.io/BecomePM/', 'URL:https://inesa07.github.io/BecomePM/', 'BEGIN:VALARM', 'TRIGGER:-PT5M', 'ACTION:DISPLAY', 'DESCRIPTION:' + t, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'become-pm-plan.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
/* ---------- portfolio projects: PRD, project plan, campaign plan ---------- */
const DOCMETA = window.BPM_DOCMETA || {};
const DOC_FILE = { prproject: 'prd-korzinka', pjproject: 'project-plan-health-plus', mkproject: 'campaign-plan-pulse' };
const docMine = () => (store.get('becomepm-docs', {}) || {})[S.pt] || {};
function docIntro() { const m = DOCMETA[S.pt]; return `<div class="card pjintro"><div class="person">${av('mentor', 40, 'happy')}<p><b>${m.doc}</b><br>${m.intro}</p></div><p class="pjdata">Заполняй шаги по порядку. После каждого шага увидишь, как написал бы опытный специалист. В конце скачаешь готовый документ.</p></div>`; }
const fmtEur = n => Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' €';
function budgetSum(t, mine) {
  const spent = t.channels.reduce((a, c) => a + (+mine['b_' + c.id] || 0), 0), cust = t.channels.reduce((a, c) => a + Math.floor((+mine['b_' + c.id] || 0) / c.cac), 0), profit = cust * t.ltv, romi = spent ? Math.round((profit - spent) / spent * 100) : 0;
  return `<span class="${spent === t.total ? 'ok' : 'off'}"><span>Распределено:</span> <b data-notr>${fmtEur(spent)}</b> <span>из</span> <b data-notr>${fmtEur(t.total)}</b></span><span><span>Клиентов:</span> <b data-notr>${cust}</b></span><span><span>Средний CAC:</span> <b data-notr>${cust ? fmtEur(spent / cust) : '—'}</b></span><span>ROMI: <b data-notr>${spent ? romi + '%' : '—'}</b></span>`;
}
function budgetBox(t, mine) {
  return `<div class="ptable bud"><table><thead><tr><th>Канал</th><th>CAC</th><th>Предел</th><th>Бюджет, €</th></tr></thead><tbody>${t.channels.map(c => `<tr><td>${c.name}</td><td data-notr>${fmtEur(c.cac)}</td><td data-notr>${fmtEur(c.max)}</td><td><input id="bd_${c.id}" class="bdin" type="number" min="0" step="100" inputmode="numeric" value="${mine['b_' + c.id] || ''}" placeholder="0"></td></tr>`).join('')}</tbody></table></div><div class="bsum" id="bsum">${budgetSum(t, mine)}</div>`;
}
function docSave() {
  const t = PRACTICE[S.pt][S.pi], D = store.get('becomepm-docs', {}), mine = D[S.pt] = D[S.pt] || {};
  t.fields.forEach(f => { const el = document.getElementById('df_' + f.k); if (el) mine[f.k] = el.value; });
  if (t.kind === 'budget') {
    t.channels.forEach(c => { const el = document.getElementById('bd_' + c.id); if (el) mine['b_' + c.id] = Math.max(0, Math.round(+el.value || 0)); });
    const spent = t.channels.reduce((a, c) => a + (mine['b_' + c.id] || 0), 0), over = t.channels.find(c => (mine['b_' + c.id] || 0) > c.max);
    if (over) { store.set('becomepm-docs', D); S.derr = 'Канал «' + over.name + '»: не больше ' + fmtEur(over.max) + '.'; return; }
    if (spent !== t.total) { store.set('becomepm-docs', D); S.derr = 'Сумма должна быть ровно ' + fmtEur(t.total) + '. Сейчас: ' + fmtEur(spent) + '.'; return; }
  }
  store.set('becomepm-docs', D);
  if (t.fields.some(f => (mine[f.k] || '').trim().length < 15)) { S.derr = 'Заполни все поля — хотя бы одно-два предложения.'; return; }
  S.derr = null; practiceFinish(1);
}
function docBody(t) {
  if (t.kind === 'docreport') return docReport(t);
  const mine = docMine(), done = S.pdone || PRAC[S.pt + S.pi] != null, hint = S.dhint === S.pt + S.pi;
  const flds = t.fields.map(f => `<label class="lrep"><span class="label">${f.label}</span><textarea id="df_${f.k}" rows="4" placeholder="${esc(f.ph)}" data-notr>${esc(mine[f.k] || '')}</textarea></label>`).join('');
  return `<div class="lask"><span class="label">Задание</span><p>${t.ask}</p></div>${t.kind === 'budget' ? budgetBox(t, mine) : ''}${hint ? `<div class="lhint">💡 <span>${t.hint}</span></div>` : ''}${flds}
    ${S.derr ? `<div class="lerr">⚠️ <span>${S.derr}</span></div>` : ''}
    <div class="lbtns"><button class="btn" data-dsave>${done ? 'Сохранить изменения' : 'Сохранить шаг'}</button>${hint ? '' : '<button class="line-btn" data-dhint>💡 <span>Подсказка</span></button>'}</div>
    ${done ? `<div class="lsol"><span class="label">Как написал бы опытный специалист</span><p style="margin:0;line-height:1.7">${t.example}</p></div>` : ''}`;
}
function docSections() {
  const mine = docMine();
  return (PRACTICE[S.pt] || []).filter(t => t.kind === 'doc' || t.kind === 'budget').map(t => ({ t, rows: t.fields.map(f => [f.label, (mine[f.k] || '').trim()]), bud: t.kind === 'budget' ? t.channels.map(c => [c.name, mine['b_' + c.id] || 0, c.cac]) : null }));
}
function docReport(t) {
  const sec = docSections(), filled = sec.filter(x => x.rows.every(r => r[1])).length, done = S.pdone || PRAC[S.pt + S.pi] != null;
  return `<div class="lask"><span class="label">Задание</span><p>${t.ask}</p></div>
    <p class="pjdata"><span>Заполнено шагов:</span> ${filled} <span>из</span> ${sec.length}</p>
    <div class="docprev"><h2 class="serif">${DOCMETA[S.pt].doc}</h2>${sec.map(x => `<h3>${x.t.title}</h3>${x.bud ? `<p data-notr>${x.bud.filter(b => b[1]).map(b => `${esc(b[0])}: ${fmtEur(b[1])}`).join(' · ') || '—'}</p>` : ''}${x.rows.map(r => `<p><b>${r[0]}:</b> <span data-notr>${r[1] ? esc(r[1]) : '—'}</span></p>`).join('')}`).join('')}</div>
    <div class="lbtns">${done ? '' : '<button class="btn" data-drep>Готово</button>'}<button class="${done ? 'btn' : 'line-btn'}" data-dmd>⬇ <span>Скачать документ (Markdown)</span></button></div>
    ${done ? '<p class="pjdata">Положи файл в репозиторий на GitHub как README.md — получится проект для портфолио.</p>' : ''}`;
}
function docDownload() {
  const en = LANG === 'en', tr = x => en ? (trText(String(x), true) || String(x)) : String(x), m = DOCMETA[S.pt], sec = docSections();
  let md = `# ${tr(m.doc)}\n\n${tr(m.ctx || m.intro)}\n`;
  sec.forEach(x => {
    md += `\n## ${tr(x.t.title)}\n`;
    if (x.bud) { const spent = x.bud.reduce((a, b) => a + b[1], 0), cust = x.bud.reduce((a, b) => a + Math.floor(b[1] / b[2]), 0), profit = cust * x.t.ltv; md += `\n| ${en ? 'Channel' : 'Канал'} | ${en ? 'Budget, €' : 'Бюджет, €'} | CAC, € | ${en ? 'Customers' : 'Клиентов'} |\n| --- | --- | --- | --- |\n` + x.bud.map(b => `| ${tr(b[0])} | ${b[1]} | ${b[2]} | ${Math.floor(b[1] / b[2])} |`).join('\n') + `\n\n${en ? 'Total' : 'Итого'}: ${spent} € · ${en ? 'customers' : 'клиентов'}: ${cust} · ROMI: ${spent ? Math.round((profit - spent) / spent * 100) : 0}%\n`; }
    x.rows.forEach(r => { md += `\n**${tr(r[0])}:** ${r[1] || '—'}\n`; });
  });
  md += `\n---\n_${en ? 'Made in Become PM' : 'Сделано в Become PM'}: https://inesa07.github.io/BecomePM/_\n`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' })); a.download = DOC_FILE[S.pt] + '.md'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  track('doc_download', null, { pt: S.pt });
}
/* ---------- final exam and certificate ---------- */
const EXAM_N = 15, EXAM_PASS = 0.8;
const CERT_COURSE = { product: ['Продакт-менеджмент', 'Product Management'], project: ['Управление проектами', 'Project Management'], marketing: ['Маркетинг', 'Marketing'], data: ['Аналитика данных', 'Data Analytics'] };
function examPool() {
  const out = [];
  ptypes().forEach(([k]) => { if (k === 'words' || k === 'exam' || LTYPES.includes(k)) return; (PRACTICE[k] || []).forEach((t, i) => { if ((!t.kind && t.opts && t.right) || t.kind === 'num') out.push({ pt: k, pi: i }); }); });
  return out;
}
function examStart() { const list = shuffle(examPool()).slice(0, EXAM_N).map(x => { const t = PRACTICE[x.pt][x.pi]; return { ...x, order: t.opts ? shuffle(t.opts.map(o => o.id)) : null }; }); S.exam = { list, k: 0, ans: {} }; track('exam_start', null, { track: TRACK }); }
const examTask = q => PRACTICE[q.pt][q.pi];
const examRight = (q, a) => { const t = examTask(q); if (t.kind === 'num') { const v = parseFloat(String(a).replace(',', '.').replace(/[^\d.\-]/g, '')); return !isNaN(v) && Math.abs(v - t.answer) <= (t.tol ?? 0.1) + 1e-9; } return a === t.right; };
function examAnswer(a) {
  const X = S.exam; X.ans[X.k] = a; X.k++;
  if (X.k >= X.list.length) {
    const right = X.list.filter((q, i) => examRight(q, X.ans[i])).length, score = right / X.list.length, passed = score >= EXAM_PASS;
    X.right = right; X.score = score; X.passed = passed;
    X.list.forEach((q, i) => { if (!examRight(q, X.ans[i])) revAdd('t:' + q.pt + ':' + q.pi, { pt: q.pt, pi: q.pi }); });
    const E = store.get('becomepm-exam', {}), prev = E[TRACK] || {}, nx = { ...prev, best: Math.max(score, prev.best || 0), name: prev.name || (user && user.name) || '' };
    if (passed && !prev.passed) Object.assign(nx, { passed: true, score, date: new Date().toISOString().slice(0, 10), id: 'BPM-' + TRACK.slice(0, 2).toUpperCase() + '-' + Date.now().toString(36).toUpperCase().slice(-6) });
    else if (passed && score > (prev.score || 0)) nx.score = score;
    E[TRACK] = nx; store.set('becomepm-exam', E);
    if (passed) XP += 50; persist(); saveProgress(); track('exam_finish', null, { track: TRACK, score: Math.round(score * 100) });
  }
}
function certMine() { const e = (store.get('becomepm-exam', {}) || {})[TRACK] || {}; return { n: e.name || '', c: TRACK, s: Math.round((e.score || e.best || 0) * 100), d: e.date || new Date().toISOString().slice(0, 10), i: e.id || '' }; }
const b64u = str => btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function certDecode(x) { try { const j = JSON.parse(decodeURIComponent(escape(atob(x.replace(/-/g, '+').replace(/_/g, '/'))))); if (!j || !CERT_COURSE[j.c] || typeof j.n !== 'string') return null; return { n: j.n.slice(0, 60), c: j.c, s: Math.max(0, Math.min(100, +j.s || 0)), d: String(j.d || '').slice(0, 10), i: String(j.i || '').slice(0, 20) }; } catch (e) { return null; } }
const certUrl = p => location.origin + location.pathname + '#cert=' + b64u(JSON.stringify(p));
const fmtDate = d => { const [y, m, dd] = String(d).split('-').map(Number); if (!y) return d; const MR = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ME = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return LANG === 'en' ? `${ME[m - 1]} ${dd}, ${y}` : `${dd} ${MR[m - 1]} ${y}`; };
function certCard(p) {
  const course = CERT_COURSE[p.c][LANG === 'en' ? 1 : 0];
  return `<div class="certcard"><div class="certin">
    <span class="certbrand">Become PM</span>
    <span class="certkind">Сертификат</span>
    <span class="certsub">Настоящим подтверждается, что</span>
    <span class="certname" data-notr>${esc(p.n || '—')}</span>
    <span class="certsub">успешно сдал(а) итоговый экзамен курса</span>
    <span class="certcourse" data-notr>${course}</span>
    <div class="certmeta"><span><span>Результат</span><b data-notr>${p.s}%</b></span><span><span>Дата</span><b data-notr>${fmtDate(p.d)}</b></span><span><span>Номер</span><b data-notr>${esc(p.i || '—')}</b></span></div>
  </div></div>`;
}
function certPublic() {
  const p = S.certPub;
  if (!p) return `<div class="pagein"><h1 class="serif pageh">Сертификат не найден</h1><button class="btn" data-go="home">На главную</button></div>`;
  return `<div class="pagein certpage">${certCard(p)}<p class="certnote">Учебный сертификат программы Become PM: человек прошёл курс и сдал итоговый экзамен с результатом не ниже 80%.</p><div class="lbtns"><button class="btn" data-go="home">Попробовать Become PM</button></div></div>`;
}
async function certDownload(p) {
  try { await document.fonts.ready; } catch (e) {}
  const W = 2000, H = 1414, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const en = LANG === 'en', course = CERT_COURSE[p.c][en ? 1 : 0];
  g.fillStyle = '#FBF6EC'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#C98A4B'; g.lineWidth = 6; g.strokeRect(60, 60, W - 120, H - 120); g.lineWidth = 2; g.strokeRect(84, 84, W - 168, H - 168);
  g.textAlign = 'center'; g.fillStyle = '#2B2238';
  g.font = 'italic 500 56px "Playfair Display", Georgia, serif'; g.fillText('Become PM', W / 2, 230);
  g.font = '600 30px Manrope, Inter, sans-serif'; g.fillStyle = '#C98A4B'; g.fillText((en ? 'CERTIFICATE OF COMPLETION' : 'СЕРТИФИКАТ').split('').join(String.fromCharCode(8202)), W / 2, 310);
  g.fillStyle = '#5C5547'; g.font = '400 34px Lora, Georgia, serif'; g.fillText(en ? 'This certifies that' : 'Настоящим подтверждается, что', W / 2, 450);
  g.fillStyle = '#2B2238'; let fs = 104; g.font = `500 ${fs}px "Playfair Display", Georgia, serif`; while (g.measureText(p.n || '—').width > W - 400 && fs > 50) { fs -= 4; g.font = `500 ${fs}px "Playfair Display", Georgia, serif`; } g.fillText(p.n || '—', W / 2, 590);
  g.strokeStyle = '#C98A4B'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 420, 630); g.lineTo(W / 2 + 420, 630); g.stroke();
  g.fillStyle = '#5C5547'; g.font = '400 34px Lora, Georgia, serif'; g.fillText(en ? 'has successfully passed the final exam of the course' : 'успешно сдал(а) итоговый экзамен курса', W / 2, 720);
  g.fillStyle = '#2B2238'; g.font = '600 72px Lora, Georgia, serif'; g.fillText(course, W / 2, 830);
  const cols = [[en ? 'Score' : 'Результат', p.s + '%'], [en ? 'Date' : 'Дата', fmtDate(p.d)], [en ? 'Certificate ID' : 'Номер', p.i || '—']];
  cols.forEach(([a, v], i) => { const x = W / 2 + (i - 1) * 520; g.fillStyle = '#8A8070'; g.font = '600 24px Manrope, Inter, sans-serif'; g.fillText(a.toUpperCase(), x, 1010); g.fillStyle = '#2B2238'; g.font = '500 40px Lora, Georgia, serif'; g.fillText(v, x, 1070); });
  g.fillStyle = '#8A8070'; g.font = '400 24px Manrope, Inter, sans-serif'; g.fillText('inesa07.github.io/BecomePM', W / 2, 1250);
  cv.toBlob(bl => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'become-pm-certificate.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }, 'image/png');
  track('cert_download', null, { track: p.c });
}
function examView() {
  const X = S.exam, E = (store.get('becomepm-exam', {}) || {})[TRACK] || null, course = CERT_COURSE[TRACK][LANG === 'en' ? 1 : 0], back = `<div style="margin-bottom:14px"><button class="navlink" data-pboard style="padding:0;min-height:0;color:var(--mute)">← <span>Все тренажёры</span></button></div>`;
  if (X && X.cert || (!X && false)) {
    const p = certMine(), li = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent('Become PM — ' + CERT_COURSE[TRACK][1])}&organizationName=${encodeURIComponent('Become PM')}&issueYear=${p.d.slice(0, 4)}&issueMonth=${+p.d.slice(5, 7)}&certUrl=${encodeURIComponent(certUrl(p))}&certId=${encodeURIComponent(p.i)}`;
    return `<div class="pagein">${back}<h1 class="serif pageh">Твой сертификат</h1>
      <label class="lrep" style="max-width:520px;margin-bottom:16px"><span class="label">Имя на сертификате</span><input id="certname" class="certinput" value="${esc(p.n)}" placeholder="Имя и фамилия" maxlength="60"></label>
      ${certCard(p)}
      <div class="lbtns" style="margin-top:18px"><button class="btn" data-cdown ${p.n ? '' : 'disabled'}>⬇ <span>Скачать PNG</span></button><a class="line-btn" href="${li}" target="_blank" rel="noopener">in <span>Добавить в LinkedIn</span></a><button class="line-btn" data-ccopy>🔗 <span>${S.ccopied ? 'Ссылка скопирована' : 'Скопировать ссылку'}</span></button></div>
      ${p.n ? '' : '<p class="certnote certhint">Впиши имя — так оно появится на сертификате.</p>'}
    </div>`;
  }
  if (!X) {
    return `<div class="pagein">${back}
      <div class="ptop"><span class="pemo" aria-hidden="true">🏅</span><div><span class="label"><span>Итоговый экзамен</span> · <span data-notr>${course}</span></span><h1 class="serif hbig">Проверь себя по всему курсу</h1><p class="lead" style="margin:6px 0 0">${PDESC.exam}</p></div></div>
      <div class="card examintro"><ul><li><span>Вопросов:</span> ${Math.min(EXAM_N, examPool().length)}</li><li>Подсказок и разборов во время экзамена нет — ответы покажем в конце.</li><li><span>Проходной балл:</span> 80%</li><li>Ошибки попадут в повторение, чтобы ты могла к ним вернуться.</li></ul>
      ${E ? `<p class="pjdata"><span>Лучший результат:</span> ${Math.round((E.best || 0) * 100)}%${E.passed ? ' · <span>Сертификат получен</span> ✓' : ''}</p>` : ''}
      <div class="lbtns"><button class="btn" data-xstart>${E ? 'Сдать ещё раз' : 'Начать экзамен'}</button>${E && E.passed ? '<button class="line-btn" data-xcert>🏅 <span>Мой сертификат</span></button>' : ''}</div></div>
    </div>`;
  }
  if (X.k < X.list.length) {
    const q = X.list[X.k], t = examTask(q), n = X.list.length;
    const table = t.table ? labTable(t.table.head, t.table.rows, 20) : '', facts = (t.facts && t.facts.length ? `<ul class="pfacts">${t.facts.map(f => `<li>${f}</li>`).join('')}</ul>` : '') + (t.chart ? miniChart(t.chart) : '');
    const ans = t.kind === 'num' ? `<p style="margin:0;font-weight:500">${t.ask}</p><div class="lform"><input id="xnum" inputmode="decimal" autocomplete="off" placeholder="Ответ">${t.unit ? `<span class="lunit">${t.unit}</span>` : ''}<button class="btn" data-xnum>Ответить</button></div>` : `<div class="xopts">${q.order.map(id => `<button class="card xopt" data-xopt="${id}">${t.opts.find(o => o.id === id).t}</button>`).join('')}</div>`;
    return `<div class="pagein"><div style="margin-bottom:14px"><button class="navlink" data-xquit style="padding:0;min-height:0;color:var(--mute)">← <span>Прервать экзамен</span></button></div>
      <span class="label" style="color:var(--amber)">🏅 <span>Экзамен</span> · <span>вопрос</span> ${X.k + 1} <span>из</span> ${n}</span>
      <div class="bar" style="height:4px;margin:10px 0 14px;max-width:820px"><i style="width:${X.k / n * 100}%"></i></div>
      <h1 class="serif pageh" style="margin-top:4px">${t.title}</h1>
      <div class="card" style="padding:24px;display:flex;flex-direction:column;gap:16px;max-width:820px"><p style="margin:0;line-height:1.7">${t.ctx}</p>${table}${facts}${ans}</div></div>`;
  }
  const pct = Math.round(X.score * 100), wrong = X.list.map((q, i) => ({ q, i })).filter(({ q, i }) => !examRight(q, X.ans[i]));
  return `<div class="pagein">${back}
    <div class="card examres ${X.passed ? 'ok' : ''}"><span class="revemo" aria-hidden="true">${X.passed ? '🏅' : '📚'}</span><h1 class="serif pageh" style="margin:0">${X.passed ? 'Экзамен сдан!' : 'Пока не хватило'}</h1>
      <p style="margin:0;font-size:18px"><span>Верных ответов:</span> <b>${X.right}</b> <span>из</span> ${X.list.length} · <b>${pct}%</b></p>
      <p style="margin:0;color:var(--soft);line-height:1.6">${X.passed ? 'Поздравляем! Сертификат готов — впиши имя, скачай его и добавь в LinkedIn.' : 'Нужно 80%. Ошибки уже добавлены в повторение — разбери их и попробуй снова.'}</p>
      <div class="lbtns">${X.passed ? '<button class="btn" data-xcert>🏅 <span>Получить сертификат</span></button>' : '<button class="btn" data-xstart>Попробовать снова</button>'}${wrong.length ? '<button class="line-btn" data-xreview>🔁 <span>Разобрать ошибки</span></button>' : ''}</div></div>
    ${wrong.length ? `<h2 class="serif" style="font-weight:500;margin:26px 0 12px">Где были ошибки</h2><div class="plist2">${wrong.map(({ q }) => { const t = examTask(q); return `<div class="card ptask2"><span class="ptx"><b class="serif">${t.title}</b><small>${t.kind === 'num' ? `<span>Правильный ответ:</span> ${String(t.answer).replace('.', ',')} ${t.unit || ''}` : `<span>Правильный ответ:</span> ${t.opts.find(o => o.id === t.right).t}`}</small><small style="color:var(--mute)">${t.lesson}</small></span></div>`; }).join('')}</div>` : ''}
  </div>`;
}
/* ---------- spaced repetition: mistakes come back after 1, 3, 7 and 14 days ---------- */
const RINT = [1, 3, 7, 14], DAYMS = 864e5;
let REV = store.get('becomepm-review', {});
const revSave = () => { store.set('becomepm-review', REV); saveProgress(); };
function revAdd(key, item) { REV[key] = { ...item, step: 0, due: Date.now() + DAYMS }; revSave(); }
function revGrade(key, ok) { const r = REV[key]; if (!r) return; if (ok) { r.step++; if (r.step >= RINT.length) delete REV[key]; else r.due = Date.now() + RINT[r.step] * DAYMS; } else { r.step = 0; r.due = Date.now() + DAYMS; } revSave(); }
const revOk = r => r.w ? WORDS().some(g => g.t === r.w) : !!(PRACTICE[r.pt] && PRACTICE[r.pt][r.pi]) && ptypes().some(x => x[0] === r.pt);
const revAll = () => Object.entries(REV).filter(([, r]) => revOk(r));
const revDue = () => revAll().filter(([, r]) => r.due <= Date.now()).sort((a, b) => a[1].due - b[1].due);
function revOpen() { const k = S.rev.list[S.rev.k], r = REV[k]; if (!r || r.w) return; S.pt = r.pt; S.pi = r.pi; S.popen = true; S.pord = []; S.pdone = false; S.pchoice = null; S.lab = null; }
function revBanner() {
  const all = revAll(); if (!all.length) return '';
  const due = revDue().length, next = all.map(([, r]) => r.due).sort((a, b) => a - b)[0], days = Math.max(1, Math.ceil((next - Date.now()) / DAYMS));
  return `<div class="card revbar"><span class="revemo" aria-hidden="true">🔁</span><div class="revtx"><b class="serif">Повторение ошибок</b><span>${due ? `<span>Сегодня на повторение:</span> ${due}` : `<span>Всё повторено. Следующее повторение через</span> ${days} <span>${plural(days, 'день', 'дня', 'дней')}</span>`} · <span>всего в очереди:</span> ${all.length}</span></div>${due ? '<button class="btn" data-rstart>Повторить</button>' : ''}</div>`;
}
function revView() {
  const R = S.rev, n = R.list.length;
  if (R.k >= n && !R.tracked) { R.tracked = true; track('review_done', null, { n, ok: R.ok, course: TRACK }); }
  if (R.k >= n) return `<div class="pagein"><div class="card revend"><span class="revemo" aria-hidden="true">🎉</span><h1 class="serif pageh" style="margin:0">Повторение завершено</h1><p style="margin:0;color:var(--soft)"><span>Вспомнила верно:</span> ${R.ok} <span>из</span> ${n}. <span>Ошибки вернутся завтра, а верные ответы — позже: через 3, 7 и 14 дней.</span></p><button class="btn" data-rexit>К тренажёрам</button></div></div>`;
  const r = REV[R.list[R.k]], g = WORDS().find(x => x.t === r.w) || { t: r.w, d: '', ex: '' };
  return `<div class="pagein">
    <div style="margin-bottom:14px"><button class="navlink" data-rexit style="padding:0;min-height:0;color:var(--mute)">← <span>Выйти из повторения</span></button></div>
    <span class="label" style="color:var(--amber)">🔁 <span>Повторение</span> · ${R.k + 1} <span>из</span> ${n} · <span>Слово</span></span>
    <div class="card revword"><span class="label">Помнишь, что это значит?</span><span class="serif revterm">${g.t}</span>
      ${S.rshow ? `<p style="margin:0;line-height:1.7">${g.d}</p>${g.ex ? `<p style="margin:0;color:var(--soft);font-style:italic;line-height:1.6">${g.ex}</p>` : ''}<div class="lbtns"><button class="btn" data-rword="1">Помню</button><button class="line-btn" data-rword="0">Не помню</button></div>` : '<div class="lbtns"><button class="btn" data-rshow>Показать значение</button></div>'}
    </div>
  </div>`;
}
/* ---------- AI tutor: explains the lesson or task in simple words ---------- */
const tutorKey = () => S.pt + ':' + (S.pi == null ? 'L' : S.pi);
function tutorBox() {
  const key = tutorKey(), T = S.tutor && S.tutor.key === key ? S.tutor : null;
  if (!T || !T.open) return `<div class="tutorbar"><button class="line-btn" data-topen="${key}">💬 <span>Спросить наставника</span></button><span class="tutorhint">ИИ-наставник объяснит тему простыми словами и ответит на твой вопрос.</span></div>`;
  const md = x => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  const sug = ['Объясни проще', 'Приведи пример из жизни', 'Зачем это на работе?'];
  return `<div class="card tutor"><div class="tutorhd">${av('mentor', 36, 'happy')}<div><b class="serif">Наставник Вера</b><span><span>ИИ</span> · <span>объясняет, но не решает за тебя</span></span></div><button class="navlink" data-tclose aria-label="Закрыть">✕</button></div>
    <div class="tutormsgs">${T.msgs.length ? T.msgs.map(m => `<div class="tmsg ${m.role === 'user' ? 'me' : ''}" data-notr>${md(m.content)}</div>`).join('') : '<p class="tutorhint" style="margin:0">Спроси, что непонятно, или выбери вопрос ниже.</p>'}${T.busy ? '<div class="tmsg typing"><i></i><i></i><i></i></div>' : ''}</div>
    ${T.err ? `<div class="lerr">⚠️ <span>${T.err}</span></div>` : ''}
    <div class="chips tsugs">${sug.map(x => `<button data-tsug="${x}" ${T.busy ? 'disabled' : ''}>${x}</button>`).join('')}</div>
    <div class="tutorin"><textarea id="tutorq" rows="2" placeholder="Твой вопрос…" ${T.busy ? 'disabled' : ''}>${esc(T.draft || '')}</textarea><button class="btn" data-tsend ${T.busy ? 'disabled' : ''}>Спросить</button></div>
  </div>`;
}
function tutorCtx() {
  const strip = x => String(x || '').replace(/<[^>]+>/g, ''), tr = x => { const v = strip(x); return LANG === 'en' ? (trText(v, true) || v) : v; };
  const l = lessonOf(S.pt), t = S.pi != null && PRACTICE[S.pt] ? PRACTICE[S.pt][S.pi] : null, tp = PTYPES.find(x => x[0] === S.pt);
  let s = '';
  if (l) s += 'Урок: ' + tr(l.title) + '\n' + l.theory.map(tr).join('\n') + (l.story ? '\nПример из жизни: ' + tr(l.story) : '') + (l.example ? '\nПример запроса:\n' + l.example : '');
  else if (tp) s += 'Тренажёр: ' + tr(tp[1]) + '. ' + tr(PDESC[S.pt] || tp[2]);
  if (t) {
    s += '\n\nЗадача: ' + tr(t.title) + '. ' + tr(t.ctx) + ' ' + tr(t.ask);
    if (t.opts) s += '\nВарианты ответа: ' + t.opts.map(o => tr(o.t)).join(' | ');
    if (S.pdone) s += '\nУченик уже решил задачу и видел разбор. Правильный ответ: ' + tr(t.opts ? (t.opts.find(o => o.id === t.right) || {}).t : t.solution || t.answer) + '. Объяснение: ' + tr(t.explain || (t.why && t.why[t.right]) || '') + ' Вывод: ' + tr(t.lesson);
    else s += '\nУченик ещё не решил задачу: не называй готовый ответ, помоги рассуждать.';
  }
  return s.slice(0, 3500);
}
async function tutorSend(q) {
  q = String(q || '').trim(); const T = S.tutor;
  if (!q || !T || T.busy) return;
  if (LANG === 'en') { const m = { 'Объясни проще': 'Explain it more simply', 'Приведи пример из жизни': 'Give a real-life example', 'Зачем это на работе?': 'Why does this matter at work?' }; q = m[q] || q; }
  T.msgs.push({ role: 'user', content: q }); T.busy = true; T.err = ''; T.draft = ''; render();
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 30000);
  try {
    if (!AI_URL || window.BPM_NO_AI) throw new Error('no ai');
    const r = await fetch(AI_URL, { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, body: JSON.stringify({ mode: 'tutor', lang: LANG, role: TRACK, lesson: tutorCtx(), messages: T.msgs.slice(-10) }) });
    if (!r.ok) throw new Error('http ' + r.status);
    const reply = String((await r.json()).reply || '').trim();
    if (!reply) throw new Error('empty');
    T.msgs.push({ role: 'assistant', content: reply });
    track('tutor', null, { pt: S.pt });
  } catch (e) {
    console.warn('tutor AI failed', e); T.msgs.pop(); T.draft = q;
    T.err = 'Наставник сейчас недоступен. Попробуй ещё раз чуть позже.';
  } finally { clearTimeout(to); T.busy = false; render(); const box = app.querySelector('.tutormsgs'); if (box) box.scrollTop = box.scrollHeight; }
}
function practiceFinish(score) {
  const key = S.pt + S.pi, first = PRAC[key] == null;
  if (first) XP += Math.round(score * 15) + 5;
  PRAC[key] = Math.max(PRAC[key] ?? 0, score); store.set('becomepm-practice', PRAC);
  S.pdone = true;
  if (S.rev) { const k = S.rev.list[S.rev.k]; if (!S.rev.graded[k]) { S.rev.graded[k] = 1; revGrade(k, score >= 1); if (score >= 1) S.rev.ok++; } }
  else if (score < 1 && !(PRACTICE[S.pt] && PRACTICE[S.pt][S.pi] && PRACTICE[S.pt][S.pi].kind === 'report')) revAdd('t:' + S.pt + ':' + S.pi, { pt: S.pt, pi: S.pi });
  persist(); saveProgress();
  track('practice', null, { type: S.pt, task: S.pi, score: Math.round(score * 100) / 100 });
}

/* ---------- PM job interview practice ---------- */
const IVB = window.BPM_INTERVIEW || {};
const ivTopics = () => TT({ product:['product', 'metrics', 'prio', 'behavior'], project:['pjplan', 'pjpeople', 'behavior'], marketing:['mkgrowth', 'mkmetrics', 'behavior'], data:['dtsqlq', 'dtstats', 'dtcase', 'behavior'] });
/* ---------- voice interview: the interviewer reads questions aloud, you answer by voice ---------- */
const TTS = window.speechSynthesis || null, VOICE_OK = !!(SPEECH && TTS);
function ttsStop() { try { if (TTS) TTS.cancel(); } catch (e) {} }
function ttsSay(text, after) {
  if (!TTS) { if (after) after(); return; }
  ttsStop();
  const u = new SpeechSynthesisUtterance(String(text).replace(/[«»“”]/g, '')), lang = LANG === 'en' ? 'en' : 'ru';
  u.lang = lang === 'en' ? 'en-US' : 'ru-RU'; u.rate = 1;
  const vs = TTS.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(lang)); if (vs.length) u.voice = vs.find(v => /female|google|milena|samantha|anna/i.test(v.name)) || vs[0];
  u.onend = u.onerror = () => { S.ivSpeaking = false; render(); if (after) after(); };
  S.ivSpeaking = true; TTS.speak(u);
}
const ivText = x => LANG === 'en' ? (trText(x, true) || x) : x;
function ivSpeakQ() { if (!S.iv) return; const q = ivQ(); ttsSay(ivText(q.q), () => { if (S.iv && S.iv.phase === 'answer' && !REC && S.iv.voice && !S.ivDraft) { S.ivT0 = Date.now(); micToggle('ivq', true); } }); render(); }
function ivSpeakFb() { const r = S.iv && S.iv.res[S.iv.k]; if (!r) return; const first = x => String(x || '').split(/(?<=[.!?])\s/)[0]; ttsSay((LANG === 'en' ? `Score ${r.score} out of 5. ` : `Оценка ${r.score} из 5. `) + first(r.good) + ' ' + first(r.improve)); render(); }
function ivVoiceBody(q) {
  const iv = S.iv;
  if (!iv.spoken[iv.k]) { iv.spoken[iv.k] = true; setTimeout(ivSpeakQ, 350); }
  const t0 = S.ivT0;
  return `<div class="ivvoice">
      <div class="ivvstate">${S.ivSpeaking ? '<span class="miclive"><i></i><span>Николь задаёт вопрос…</span></span>' : S.listening ? '<span class="miclive"><i></i><span>Слушаю твой ответ — говори спокойно, по шагам.</span></span>' : '<span class="ivvwait">Нажми на микрофон и отвечай вслух.</span>'}${t0 ? `<span class="ltimerbox" data-ltimer="${t0}" data-lmax="120"><span class="ltimer">⏱ <b data-notr>${fmtTime(Math.max(0, 120 - (Date.now() - t0) / 1000))}</b></span><span class="ltover">Обычно на ответ хватает 2 минут — пора подводить итог.</span></span>` : ''}</div>
      <div class="ivvbtns"><button class="micbig ${S.listening ? 'on' : ''}" data-ivvmic aria-pressed="${!!S.listening}" aria-label="${S.listening ? 'Пауза' : 'Говорить'}">${MIC_SVG}</button>
        <button class="line-btn" data-ivsay="q">🔊 <span>Повторить вопрос</span></button>${S.ivSpeaking ? '<button class="line-btn" data-ivvstop>⏹ <span>Остановить</span></button>' : ''}</div>
      <label for="ivq" class="label">Твой ответ (можно поправить текст)</label>
      <textarea id="ivq" rows="6" maxlength="3000" placeholder="Здесь появится то, что ты скажешь…">${esc(S.ivDraft || '')}</textarea>
      ${S.micErr ? `<span style="font-size:13px;color:var(--rose)">${S.micErr}</span>` : ''}${S.ivErr ? `<span style="font-size:14px;color:var(--rose)">${S.ivErr}</span>` : ''}
      <button class="btn" data-ivvsend ${S.ivBusy ? 'disabled' : ''} style="align-self:flex-start">${S.ivBusy ? 'Интервьюер читает…' : 'Закончить ответ и отправить'}</button>
    </div>`;
}
function ivStart(topic) {
  const pick = t => { const qs = IVB[t].qs; return { t, i: Math.floor(Math.random() * qs.length) }; };
  let list;
  if (topic === 'mix') list = TT({ product:['product', 'metrics', 'prio'], project:['pjplan', 'pjpeople', 'behavior'], marketing:['mkgrowth', 'mkmetrics', 'behavior'], data:['dtsqlq', 'dtstats', 'behavior'] }).map(pick);
  else list = shuffle(IVB[topic].qs.map((_, i) => ({ t: topic, i }))).slice(0, 3);
  S.iv = { topic, list, k: 0, res: [], phase: 'answer', role: TRACK, voice: !!(S.ivVoice && VOICE_OK), spoken: {} }; S.ivDraft = ''; S.ivErr = ''; S.ivHint = false;
  track('mock_start', null, { topic, voice: S.iv.voice });
  if (S.iv.voice) track('voice_mode', null, { topic });
}
const ivQ = () => { const x = S.iv.list[S.iv.k]; return IVB[x.t].qs[x.i]; };
async function ivSend() {
  const text = (S.ivDraft || '').trim(), q = ivQ();
  if (text.length < 20) { S.ivErr = 'Ответ слишком короткий. Расскажи подробнее — как на настоящем собеседовании.'; return render(); }
  S.ivBusy = true; S.ivErr = ''; render();
  const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 30000);
  try {
    if (!AI_URL || window.BPM_NO_AI) throw new Error('no ai');
    const r = await fetch(AI_URL, { method:'POST', signal: ctrl.signal, headers:{ 'Content-Type':'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, body: JSON.stringify({ mode: 'pminterview', lang: LANG, role: S.iv.role || 'product', question: LANG === 'en' ? trText(q.q) : q.q, rubric: q.rubric.map(x => LANG === 'en' ? trText(x) : x), messages: [{ role: 'user', content: text }] }) });
    if (!r.ok) throw new Error('http ' + r.status);
    const raw = (await r.json()).reply || '';
    const j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
    const score = Math.max(1, Math.min(5, Math.round(+j.score || 1)));
    const covered = (Array.isArray(j.covered) ? j.covered : []).map(n => +n - 1).filter(n => n >= 0 && n < q.rubric.length);
    S.iv.res[S.iv.k] = { answer: text, score, covered, good: String(j.good || ''), improve: String(j.improve || ''), followup: String(j.followup || ''), ai: true };
    S.iv.phase = 'feedback'; XP += 10; persist(); saveProgress();
    track('mock_answer', null, { topic: S.iv.list[S.iv.k].t, score, ai: true });
  } catch (e) {
    console.warn('interview AI failed', e);
    S.iv.res[S.iv.k] = { answer: text, covered: [], ai: false };
    S.iv.phase = 'self';
  } finally { clearTimeout(to); S.ivBusy = false; render(); }
}
function mock() {
  const head = `<h1 class="serif pageh">Собеседование</h1>`;
  if (!S.iv) {
    const hist = store.get('becomepm-mock', null), sel = S.ivSel && (S.ivSel === 'mix' || ivTopics().includes(S.ivSel)) ? S.ivSel : 'mix';
    const IVE = { product:'💡', metrics:'📊', prio:'⚖️', behavior:'🙋', pjplan:'🗓️', pjpeople:'🤝', mkgrowth:'🎯', mkmetrics:'📈', dtsqlq:'🗄️', dtstats:'📐', dtcase:'💼' };
    const name = sel === 'mix' ? 'Смешанное' : IVB[sel].title;
    const hello = sel === 'mix' ? TT({ product:'Привет! Сегодня три вопроса: про продукт, метрики и приоритизацию. Отвечай так, как на настоящем собеседовании.', project:'Привет! Сегодня три вопроса: про планирование, команду и твой опыт. Отвечай так, как на настоящем собеседовании.', marketing:'Привет! Сегодня три вопроса: про стратегию, метрики и твой опыт. Отвечай так, как на настоящем собеседовании.', data:'Привет! Сегодня три вопроса: про SQL, статистику и твой опыт. Отвечай так, как на настоящем собеседовании.' }) : `<span>Привет! Сегодня три вопроса на тему</span> «<span>${IVB[sel].title}</span>». <span>Не торопись и отвечай по шагам, с примерами.</span>`;
    return `<div class="pagein">
      <section class="hhero"><div class="hhl"><h1 class="serif hbig"><span>Собеседование</span> <i class="holo">без стресса</i></h1><p class="lead">Как настоящий созвон: интервьюер задаёт 3 вопроса, ты отвечаешь текстом или голосом, а ИИ оценивает ответ и подсказывает, что улучшить.</p></div></section>
      <div class="ivstage">
        <div class="ivcall">
          <span class="ivlive"><i></i><span>Интервью</span> · <span>${name}</span></span><span class="ivtime"><span>3 вопроса</span> · <span>~10 мин</span></span>
          <span class="ivface">${av('nicole', 120)}</span>
          <div class="ivwho"><b class="serif">${esc(PEOPLE.nicole.name)}</b><span>${TT({ product:'Head of Product · интервьюер', project:'Head of Delivery · интервьюер', marketing:'Head of Marketing · интервьюер', data:'Head of Data · интервьюер' })}</span></div>
          <p class="serif ivsay">«<span>${hello}</span>»</p>
          <div class="ivctl">${VOICE_OK ? `<span class="chips ivmodes"><button class="${S.ivVoice ? '' : 'on'}" data-ivvoice="0">✍️ <span>Текстом</span></button><button class="${S.ivVoice ? 'on' : ''}" data-ivvoice="1">🎙 <span>Голосом, как созвон</span></button></span>` : `<span class="ivmode">✍️ <span>Текстом</span>${SPEECH ? ' · 🎙 <span>или голосом</span>' : ''}</span>`}<button class="btn" data-ivtopic="${sel}">Начать собеседование →</button></div>
          <span class="ivself" aria-hidden="true">${av('me', 40)}<span>ты</span></span>
        </div>
        <aside class="card ivpan">
          <span class="label">Тема собеседования</span>
          ${ivTopics().map((t, i) => `<button class="ivty ${sel === t ? 'on' : ''}" data-ivsel="${t}" aria-pressed="${sel === t}"><span>${IVE[t] || '💬'} <span>${IVB[t].title}</span></span><small>${sel === t ? '✓' : IVB[t].qs.length}</small></button>`).join('')}
          <button class="ivty ${sel === 'mix' ? 'on' : ''}" data-ivsel="mix" aria-pressed="${sel === 'mix'}"><span>🎲 <span>Смешанное</span></span><small>${sel === 'mix' ? '✓' : ''}</small></button>
          <span class="label" style="margin-top:14px">Твои тренировки</span>
          ${hist ? `<div class="ivsc"><span>Пройдено</span><b class="serif">${hist.runs}</b></div><div class="ivsc"><span>Лучший средний балл</span><b class="serif">${hist.best} <small>из 5</small></b></div>` : '<p class="ivnone">Пока нет — первое собеседование займёт около 10 минут.</p>'}
        </aside>
      </div>
    </div>`;
  }
  const iv = S.iv, n = iv.list.length;
  if (iv.phase === 'done') {
    const scores = iv.res.map(r => r && r.score).filter(Boolean), avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10 : 0;
    return `<div class="pagein">${head}
      <div class="card" style="padding:26px;display:flex;flex-direction:column;gap:18px;max-width:820px">
        <span class="label" style="color:var(--amber)">Итог собеседования</span>
        <div style="display:flex;align-items:baseline;gap:10px"><span class="serif" style="font-size:44px">${avg}</span><span style="color:var(--mute)">из 5 в среднем</span></div>
        <p style="margin:0;color:var(--soft);line-height:1.65">${avg >= 4 ? 'Сильное собеседование. Так отвечают кандидаты, которых зовут на следующий этап.' : avg >= 3 ? 'Хорошая основа. Добавь больше структуры, конкретных примеров и метрик.' : 'Начало положено. Перечитай, что хотел услышать интервьюер, и попробуй ещё раз.'}</p>
        <div style="display:flex;flex-direction:column;gap:10px">${iv.list.map((x, k) => { const q = IVB[x.t].qs[x.i], r = iv.res[k] || {}; return `<div class="qwrong"><div style="display:flex;justify-content:space-between;gap:12px"><b style="font-weight:600">${q.q}</b><span style="color:var(--amber);white-space:nowrap">${r.score || '—'} / 5</span></div>${r.improve ? `<p data-notr>${esc(r.improve)}</p>` : ''}</div>`; }).join('')}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-ivtopic="${iv.topic}">Ещё раз</button><button class="line-btn" data-ivexit>Выбрать другую тему</button></div>
      </div></div>`;
  }
  const q = ivQ(), r = iv.res[iv.k], top = IVB[iv.list[iv.k].t];
  const bar = `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="label" style="color:var(--amber)"><span>${top.title}</span> · <span>вопрос ${iv.k + 1} из ${n}</span></span><button class="navlink" data-ivexit style="padding:0;min-height:0;color:var(--mute);font-size:13px">Закончить</button></div>
    <div class="bar" style="height:4px"><i style="width:${Math.round(iv.k / n * 100)}%"></i></div>`;
  const asker = `<div style="display:flex;gap:14px;align-items:flex-start">${av('nicole', 46)}<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;color:var(--mute)">Николь, интервьюер</span><span class="serif" style="font-size:clamp(20px,2.4vw,24px);line-height:1.35">${q.q}</span></div></div>`;
  let body = '';
  if (iv.phase === 'answer' && iv.voice) body = ivVoiceBody(q);
  else if (iv.phase === 'answer') body = `${S.ivHint ? `<p class="plesson" style="margin:0"><span>${q.hint}</span></p>` : `<button class="navlink" data-ivhint style="padding:0;min-height:0;color:var(--amber);align-self:flex-start;font-size:14px">Подсказка</button>`}
    <label for="ivq" class="label">Твой ответ</label>
    <div class="ivbox"><textarea id="ivq" rows="7" maxlength="3000" placeholder="${S.listening ? 'Говори — я слушаю…' : 'Отвечай как на настоящем собеседовании: по шагам и с примерами.'}">${esc(S.ivDraft || '')}</textarea>${SPEECH ? `<button class="micbtn ${S.listening ? 'on' : ''}" data-mic="ivq" aria-pressed="${!!S.listening}" aria-label="${S.listening ? 'Остановить запись' : 'Сказать голосом'}" title="${S.listening ? 'Остановить запись' : 'Сказать голосом'}">${MIC_SVG}</button>` : ''}</div>
    ${S.listening ? '<span class="miclive"><i></i>Говори ответ. Нажми на микрофон ещё раз, чтобы закончить.</span>' : ''}${S.micErr ? `<span style="font-size:13px;color:var(--rose)">${S.micErr}</span>` : ''}${S.ivErr ? `<span style="font-size:14px;color:var(--rose)">${S.ivErr}</span>` : ''}
    <button class="btn" data-ivsend ${S.ivBusy ? 'disabled' : ''} style="align-self:flex-start">${S.ivBusy ? 'Интервьюер читает…' : 'Отправить ответ'}</button>`;
  else if (iv.phase === 'self') body = `<div class="presult"><span class="serif" style="font-size:20px">ИИ сейчас недоступен — проверь себя сама</span><p style="margin:0;color:var(--soft);line-height:1.6">Отметь, что из этого есть в твоём ответе. Это то, что хочет услышать интервьюер.</p></div>
    <div class="pitems">${q.rubric.map((x, k) => `<button class="pitem ${r.covered.includes(k) ? 'on' : ''}" data-ivcheck="${k}"><i>${r.covered.includes(k) ? '✓' : ''}</i><span>${x}</span></button>`).join('')}</div>
    <button class="btn" data-ivselfdone style="align-self:flex-start">Готово</button>`;
  else {
    const last = iv.k + 1 >= n;
    body = `<div class="ivscore"><span class="serif" style="font-size:40px">${r.score}</span><span style="color:var(--mute)">из 5</span><span class="ivdots">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= r.score ? 'on' : ''}"></i>`).join('')}</span></div>
      ${iv.voice ? `<button class="line-btn" data-ivsay="fb" style="align-self:flex-start">🔊 <span>Прослушать разбор</span></button>` : ''}
      ${r.good ? `<div class="presult good"><span class="label" style="color:var(--teal)">Что было сильным</span><p data-notr style="margin:0;line-height:1.65">${esc(r.good)}</p></div>` : ''}
      ${r.improve ? `<div class="presult bad"><span class="label" style="color:var(--rose)">Что улучшить</span><p data-notr style="margin:0;line-height:1.65">${esc(r.improve)}</p></div>` : ''}
      ${r.followup ? `<div class="plesson"><span class="label">Интервьюер мог бы спросить дальше</span><p data-notr style="margin:0;line-height:1.65">${esc(r.followup)}</p></div>` : ''}
      <span class="label">Что хотел услышать интервьюер</span>
      <ul class="ivrubric">${q.rubric.map((x, k) => `<li class="${r.covered.includes(k) ? 'ok' : ''}"><i>${r.covered.includes(k) ? '✓' : '·'}</i><span>${x}</span></li>`).join('')}</ul>
      <details class="expert"><summary>Твой ответ</summary><p style="margin:10px 0 0;color:var(--soft);line-height:1.6;white-space:pre-wrap" data-notr>${esc(r.answer)}</p></details>
      <button class="btn" data-ivnext style="align-self:flex-start">${last ? 'Итоги собеседования' : 'Следующий вопрос →'}</button>`;
  }
  return `<div class="pagein">${head}<div class="card" style="padding:clamp(20px,3vw,28px);display:flex;flex-direction:column;gap:16px;max-width:820px">${bar}${asker}${body}</div></div>`;
}

function adminGrowth(a) {
  const pct = (x, y) => y ? Math.round(x / y * 100) + '%' : '—', f = a.site_funnel || {}, r = a.retention || {}, ex = a.exams || {}, max = Math.max(1, f.visited || 0);
  const steps = [['Пришли на сайт', f.visited], ['Попробовали учиться', f.tried], ['Закончили задание или кейс', f.finished], ['Вернулись в другой день', f.returned]];
  const FN = { check_done:'Прошли контрольную', hw_submit:'Сдали домашку', case_start:'Начали кейс', case_finish:'Закончили кейс', lesson_open:'Открыли урок', practice:'Решили задачу', exam_start:'Начали экзамен', exam_finish:'Закончили экзамен', cert_download:'Скачали сертификат', tutor:'Спросили наставника', doc_download:'Скачали проект', project_report:'Скачали SQL-отчёт', review_done:'Прошли повторение', mock_start:'Начали собеседование', mock_answer:'Ответы на собеседовании', daily:'Задача дня', word_quiz:'Тест по словам', plan_create:'Составили план', voice_mode:'Голосовое собеседование' };
  const CN = { product:'Продукт', project:'Проекты', marketing:'Маркетинг', data:'Аналитика' };
  const feats = (a.features || []).map(x => `<tr><td>${FN[x.name] || x.name}</td><td>${x.people}</td><td>${x.events}</td><td>${pct(x.people, f.visited)}</td></tr>`).join('');
  const coh = (a.cohorts || []).map(c => `<tr><td data-notr>${fmtDate(c.week)}</td><td>${c.users}</td><td>${pct(c.w1, c.users)}</td><td>${pct(c.w2, c.users)}</td><td>${pct(c.w3, c.users)}</td></tr>`).join('');
  return `<div class="agrid">
    <section class="card apanel"><span class="label">Воронка сайта (люди)</span><div class="afunnel">${steps.map(([l, v]) => `<div><span>${l}</span><i style="width:${Math.max(2, Math.round((v || 0) / max * 100))}%"></i><b>${v || 0}</b><small>${pct(v || 0, f.visited)}</small></div>`).join('')}</div></section>
    <section class="card apanel"><span class="label">Удержание новых посетителей</span><div class="atiles" style="grid-template-columns:repeat(2,1fr)"><div class="card atile"><span class="label">Вернулись на 2-й день и позже</span><span class="serif" style="font-size:30px">${pct(r.d1, r.d1_base)}</span><small>${r.d1 || 0} <span>из</span> ${r.d1_base || 0}</small></div><div class="card atile"><span class="label">Вернулись через неделю и позже</span><span class="serif" style="font-size:30px">${pct(r.d7, r.d7_base)}</span><small>${r.d7 || 0} <span>из</span> ${r.d7_base || 0}</small></div></div>
      <span class="label" style="margin-top:6px">Курсы</span><div style="display:flex;gap:8px;flex-wrap:wrap">${Object.entries(a.courses || {}).map(([k, v]) => `<span class="pill" style="background:var(--panel2);color:var(--ink)">${CN[k] || k}: ${v}</span>`).join('') || '<span style="color:var(--mute)">Пока нет данных.</span>'}</div>
      <span class="label" style="margin-top:6px">Экзамены</span><p style="margin:0;color:var(--soft)"><span>Начали:</span> ${ex.started || 0} · <span>закончили:</span> ${ex.finished || 0} · <span>сдали:</span> ${ex.passed || 0}</p></section>
  </div>
  <section class="card apanel"><span class="label">Когорты по неделям: какая доля вернулась</span>${coh ? `<div class="ptable"><table><thead><tr><th>Неделя первого визита</th><th>Людей</th><th>Через 1 неделю</th><th>Через 2 недели</th><th>Через 3 недели</th></tr></thead><tbody>${coh}</tbody></table></div>` : '<p style="color:var(--mute);margin:0">Пока нет данных.</p>'}</section>
  <section class="card apanel"><span class="label">Чем пользуются</span>${feats ? `<div class="ptable"><table><thead><tr><th>Действие</th><th>Людей</th><th>Раз</th><th>Доля посетителей</th></tr></thead><tbody>${feats}</tbody></table></div>` : '<p style="color:var(--mute);margin:0">Пока нет данных.</p>'}</section>`;
}
function admin() {
  if (!IS_ADMIN) return `<div class="pagein"><h1 class="serif pageh">Аналитика</h1><p class="lead">Эта страница доступна только владельцу сайта.</p></div>`;
  const a = S.adminData || {}, t = a.totals || {}, days = S.adminDays || 30;
  const pct = (x, y) => y ? Math.round(x / y * 100) + '%' : '—';
  const tile = (label, v, sub) => `<div class="card atile"><span class="label">${label}</span><span class="serif" style="font-size:30px">${v ?? 0}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const daily = a.daily || [], maxV = Math.max(1, ...daily.map(x => x.visitors));
  const caseName = id => { const c = CASES.find(x => x.id === id); return c ? `${c.n}. ${c.company}` : id; };
  const funnel = (a.funnel || []).map(f => `<tr><td>${caseName(f.case)}</td><td>${f.start}</td><td>${f.work}</td><td>${f.decide}</td><td>${f.finish}</td><td><b style="color:var(--amber)">${pct(f.finish, f.start)}</b></td></tr>`).join('');
  const grades = ['S', 'A', 'B', 'C', 'D'].map(g => `<span class="pill" style="background:var(--panel2);color:var(--ink)">${g}: ${(a.grades || {})[g] || 0}</span>`).join(' ');
  const PN = { home:'Главная', hub:'Кейсы', practice:'Практика', mock:'Собеседование', library:'Библиотека', path:'Мой путь', brief:'Брифинг', work:'Работа над кейсом', decide:'Защита решения', result:'Итог кейса', intro:'Как играть', learn:'Учить слова' };
  const pages = (a.pages || []).slice(0, 10).map(p => `<li><span>${PN[p.page] || p.page}</span><b>${p.n}</b></li>`).join('');
  const KN = { problem:'Проблема', idea:'Идея', other:'Другое' };
  const fb = (a.feedback || []).map(f => `<div class="qwrong"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><span class="pill" style="background:${f.kind === 'problem' ? 'var(--rose)' : f.kind === 'idea' ? 'var(--teal)' : 'var(--line2)'};color:var(--onacc)">${KN[f.kind] || f.kind}</span><small><span data-notr>${new Date(f.at).toLocaleString(LANG === 'en' ? 'en-GB' : 'ru-RU', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}</span>${f.page ? ' · <span>' + (PN[f.page] || esc(f.page)) + '</span>' : ''}${f.case ? ' · <span>' + caseName(f.case) + '</span>' : ''}</small></div><p data-notr style="white-space:pre-wrap">${esc(f.message)}</p>${f.email ? `<small data-notr><a href="mailto:${esc(f.email)}">${esc(f.email)}</a></small>` : ''}</div>`).join('');
  return `<div class="pagein">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:20px"><div><h1 class="serif pageh" style="margin-bottom:6px">Аналитика</h1><p class="lead" style="margin:0">Видно только тебе. Данные анонимные: случайный номер посетителя, без имён.</p></div>
      <div class="chips">${[7, 30, 90].map(n => `<button class="${days === n ? 'on' : ''}" data-adays="${n}">${n} <span>дней</span></button>`).join('')}<button data-areload>Обновить</button></div></div>
    ${S.adminErr ? `<p style="color:var(--rose)">${S.adminErr}</p>` : ''}
    <div class="atiles">${tile('Посетители', t.visitors, `<span>за 7 дней:</span> ${t.visitors7 || 0}`)}${tile('Начали кейс', t.starts)}${tile('Закончили кейс', t.finishes, `<span>доходимость:</span> ${pct(t.finishes, t.starts)}`)}${tile('Ответы на собеседовании', t.mock)}${tile('Задачи практики', t.practice)}${tile('Тесты по словам', t.quiz)}${tile('Свои вопросы в интервью', t.free, `<span>голосом:</span> ${t.voice || 0}`)}${tile('Сообщения', (a.feedback || []).length)}</div>
    ${adminGrowth(a)}
    <section class="card apanel"><span class="label">Посетители по дням</span>${daily.length ? `<div class="adaily">${daily.map(x => `<div title="${x.day}: ${x.visitors}"><i style="height:${Math.max(4, Math.round(x.visitors / maxV * 100))}%"></i><small>${new Date(x.day).getDate()}</small></div>`).join('')}</div>` : '<p style="color:var(--mute);margin:0">Пока нет данных.</p>'}</section>
    <section class="card apanel"><span class="label">Воронка по кейсам (уникальные посетители)</span>${funnel ? `<div class="ptable"><table><thead><tr><th>Кейс</th><th>Начали</th><th>Работа</th><th>Защита</th><th>Итог</th><th>Дошли</th></tr></thead><tbody>${funnel}</tbody></table></div>` : '<p style="color:var(--mute);margin:0">Пока нет данных.</p>'}</section>
    <div class="agrid">
      <section class="card apanel"><span class="label">Оценки</span><div style="display:flex;gap:8px;flex-wrap:wrap">${grades}</div><span class="label" style="margin-top:8px">Язык</span><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="pill" style="background:var(--panel2);color:var(--ink)">RU: ${(a.langs || {}).ru || 0}</span><span class="pill" style="background:var(--panel2);color:var(--ink)">EN: ${(a.langs || {}).en || 0}</span></div></section>
      <section class="card apanel"><span class="label">Популярные страницы</span><ul class="apages">${pages || '<li><span>Пока нет данных.</span></li>'}</ul></section>
    </div>
    <section class="card apanel"><span class="label">Сообщения «Идея или проблема?»</span>${fb || '<p style="color:var(--mute);margin:0">Пока нет сообщений.</p>'}</section>
  </div>`;
}

/* ---------- my path ---------- */
function path() {
  const lv = level();
  const road = LEVELS.map(([xp, name], i) => {
    const done = i + 1 < lv.n, now = i + 1 === lv.n;
    return `<li class="${done ? 'rd' : now ? 'rn' : ''}"><i>${done ? '✓' : ''}</i><div><b>${name}</b><small>${now ? `ты здесь · ещё ${Math.max(0, lv.to - XP)} опыта до следующего уровня` : done ? 'пройдено' : 'от ' + xp + ' опыта'}</small></div></li>`;
  }).join('');
  const rows = CASES.map(c => { const p = PROG[c.id]; return `<div class="row"><div><div class="serif" style="font-size:18px">${c.n}. ${c.title}</div><div style="font-size:13px;color:var(--mute)">навык: ${c.skill}</div></div>${p ? `<span class="pill" style="background:var(--teal)">${p.grade}${p.plays > 1 ? ' · ' + p.plays + ' раза' : ''}</span>` : unlocked(c) ? `<button class="line-btn" data-case="${c.id}" style="font-size:13px;min-height:36px;padding:6px 14px">Начать</button>` : '<span style="font-size:13px;color:var(--mute)">закрыт</span>'}</div>`; }).join('');
  return `<div class="pagein">
    <h1 class="serif pageh">Мой путь</h1>
    <p class="lead" style="margin:0 0 24px">Опыт растёт за решённые кейсы, сохранённые инсайты и выученные слова.</p>
    ${skillProfile()}
    <div class="learngrid">
      <div class="card" style="padding:24px;display:flex;flex-direction:column;gap:16px"><div class="person">${av('me', 56)}<div style="flex:1;display:flex;flex-direction:column;gap:6px"><span class="label" style="color:var(--amber)">Уровень ${lv.n}</span><span class="serif" style="font-size:24px">${lv.name}</span><div class="bar" style="height:4px"><i style="width:${levelPct()}%"></i></div><span style="font-size:12px;color:var(--mute)">${XP} / ${lv.to} опыта</span></div></div><ol class="road big">${road}</ol></div>
      <div style="display:flex;flex-direction:column;gap:16px">
        <div class="card" style="padding:22px"><span class="label">Кейсы</span>${rows}</div>
        <div class="card sidecard"><span class="label">Выучено слов</span><span class="serif" style="font-size:26px">${KNOWN.length} <span style="font-size:15px;color:var(--mute)">из ${WORDS().length}</span></span><button class="navlink" data-nav="learn" style="padding:0;min-height:0;color:var(--amber)">Тренировать слова →</button></div>
      </div>
    </div>
  </div>`;
}

function brief() {
  const c = C(), st = Math.min(S.step || 0, 1);
  const pages = [
    { label:'Компания и команда', html:`${c.real ? `<span class="label" style="color:var(--teal)"><span>Реальная история</span> · ${c.company} · ${c.year}</span><p style="margin:0;font-size:13px;color:var(--mute)">История и итог — настоящие. Люди, диалоги и часть цифр придуманы для игры.</p>` : `<span class="label" style="color:var(--amber)">Кейс ${c.n} · твой первый день</span>`}
      <h1 class="serif" style="margin:0;font-weight:500;font-size:clamp(32px,5vw,46px);line-height:1.1">Это <span class="it" style="color:var(--amber)">${c.company}</span></h1>
      <p class="lead">${c.about}</p>
      <div class="kpis" style="max-width:640px">${c.kpis.map(([l, v]) => `<div class="card kpi"><span>${l}</span><b>${v}</b></div>`).join('')}</div>
      <div style="display:flex;flex-direction:column;gap:10px"><span class="label">С кем ты будешь работать</span>
        <div style="display:flex;flex-wrap:wrap;gap:10px">${c.crew.map(([id, n, r]) => `<div class="person" title="${esc(r)}" style="border:1px solid var(--line);border-radius:999px;padding:5px 14px 5px 5px">${av(id, 34)}<span style="font-size:14px"><b style="font-weight:600">${n}</b> <span style="color:var(--mute)">· ${r.split('.')[0]}</span></span></div>`).join('')}</div>
        <span style="font-size:13px;color:var(--mute)">Запоминать не нужно — в кейсе у каждого будет подпись. Вера тоже рядом.</span></div>` },
    { label:'Задача', html:`<div class="person">${av(c.ceo, 56)}<div><b style="font-size:16px;font-weight:600">${c.ceoFull}</b><div style="font-size:13px;color:var(--mute)">CEO · пишет тебе в рабочий чат, 09:12</div></div></div>
      <div class="serif" style="font-size:clamp(17px,2.2vw,20px);line-height:1.7;border-left:1px solid var(--amber);padding-left:20px;max-width:680px">${c.brief}</div>
      <div class="person" style="background:var(--panel2);border-radius:12px;padding:14px 16px;max-width:680px">${av('mentor', 36, 'happy')}<span style="font-size:14px;color:var(--soft)"><b style="color:var(--ink)">Вера:</b> «${c.briefTip}»</span></div>` }
  ];
  const p = pages[st];
  return `<div class="wrap" style="max-width:1000px;min-height:100vh;display:flex;flex-direction:column">
    <header class="top">${logo()}<span style="font-size:13px;color:var(--mute)">Кейс ${c.n} · ${st + 1} из 2 · ${p.label}</span></header>
    <button class="back" data-go="hub">← Все кейсы</button>
    <div class="step" style="padding:clamp(28px,5vw,56px) 0;display:flex;flex-direction:column;gap:22px;flex:1">${p.html}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;border-top:1px solid var(--line);padding-top:20px;flex-wrap:wrap">${dots(st, 2)}<div style="display:flex;gap:10px">${st ? '<button class="line-btn" data-step="-1">Назад</button>' : ''}${st < 1 ? '<button class="btn" data-step="1">Дальше</button>' : '<button class="btn" data-go="work">Начать работу</button>'}</div></div>
    ${st === 1 ? `<div class="diffrow"><span class="label">Сложность</span><div class="chips">${Object.entries(DIFF).map(([k, v]) => `<button class="${S.diff === k ? 'on' : ''}" data-diff="${k}">${v.label}</button>`).join('')}</div><span style="font-size:13px;color:var(--mute)">${diff().note}</span></div>` : ''}
  </div>`;
}

/* ---------- learning library ---------- */
function library() {
  const tab = S.tab;
  const titles = { glossary: TT({ product:'Словарь продакта', project:'Словарь проджекта', marketing:'Словарь маркетолога', data:'Словарь аналитика' }), principles:'Мышление продакта', stories:'Истории продуктов' };
  const leads = { glossary:'Главные слова продакт-менеджера простым языком. Нажми на слово, чтобы прочитать объяснение и пример, или тренируйся на карточках.', principles:'Это не правила из учебника, а привычки мышления. Они помогают в любом кейсе — и в настоящей работе.', stories:'Реальные истории компаний. Нажми на карточку, чтобы прочитать, что случилось и чему это учит продакта.' };
  let body = '';
  if (tab === 'glossary') return `<div class="pagein">${dictionary()}</div>`;
  if (tab === 'principles') body = `<div class="glossary lprin">${PRINCIPLES.map((p, i) => `<article class="card term"><span class="lpn serif" style="background:${LOGO[i % LOGO.length]}">${i + 1}</span><span class="serif" style="font-size:21px">${p.t}</span><p style="margin:0;color:var(--soft);line-height:1.65">${p.d}</p></article>`).join('')}</div>`;
  if (tab === 'stories') body = storiesPage();
  const seg = tab !== 'glossary' ? `<div class="hseg" role="tablist"><button role="tab" aria-selected="${tab === 'stories'}" class="${tab === 'stories' ? 'on' : ''}" data-lib="stories"><span>Истории продуктов</span> · ${STORIES.length}</button><button role="tab" aria-selected="${tab === 'principles'}" class="${tab === 'principles' ? 'on' : ''}" data-lib="principles">Мышление продакта</button></div>` : '';
  if (tab !== 'glossary') return `<div class="pagein">
    <section class="hhero"><div class="hhl"><h1 class="serif hbig">${tab === 'stories' ? '<span>Истории, которые</span> <i class="holo">учат думать</i>' : '<span>Привычки, которые</span> <i class="holo">делают продакта</i>'}</h1>
      <p class="lead">${tab === 'stories' ? 'Реальные успехи и провалы компаний — и чему они учат продакта.' : leads.principles}</p></div>${seg}</section>
    ${body}
  </div>`;
  return `<div class="pagein">
    <h1 class="serif pageh">${titles[tab]}</h1>
    <p class="lead" style="margin:0 0 22px;max-width:760px">${leads[tab]}</p>
    <div>${body}</div>
  </div>`;
}

/* ---------- modals ---------- */
function authModal() {
  if (!S.auth) return '';
  const signup = S.auth === 'signup';
  const field = (id, label, type, ac) => `<label for="${id}" style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--soft)">${label}<input id="${id}" type="${type}" autocomplete="${ac}" value="${esc(id === 'a-name' ? S.authName || '' : id === 'a-mail' ? S.authMail || '' : '')}" class="inp"></label>`;
  const note = (title, text, btn) => `<div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start">${SPARK}<span class="serif" style="font-size:24px">${title}</span><p style="margin:0;color:var(--soft);line-height:1.7">${text}</p><button class="btn" data-auth="close">${btn}</button></div>`;
  const wrap = (label, inner) => `<div class="modal-bg" data-auth-bg><div class="modal card" role="dialog" aria-modal="true" aria-label="${label}"><button class="line-btn" data-auth="close" aria-label="Закрыть" style="position:absolute;right:14px;top:14px;min-height:36px;padding:4px 12px">✕</button>${inner}</div></div>`;
  if (S.auth === 'check') return wrap('Подтверди email', note('Проверь почту', `Мы отправили письмо на <b style="color:var(--ink)">${esc(S.authMail || '')}</b>. Нажми ссылку в письме — и аккаунт готов. Если письма нет, загляни в «Спам».`, 'Хорошо'));
  if (S.auth === 'welcome') return wrap('Готово', note('Ты в аккаунте', 'Теперь твой уровень и результаты сохраняются, и их можно открыть с любого устройства.', 'Продолжить'));
  if (S.auth === 'soon') return wrap('Скоро', note('Не получилось подключиться', 'Сервис аккаунтов сейчас недоступен. Твой прогресс пока сохраняется в этом браузере — попробуй войти позже.', 'Понятно'));
  return wrap(signup ? 'Регистрация' : 'Вход', `<div style="display:flex;gap:6px;background:var(--bg);border-radius:999px;padding:4px">${['signup', 'login'].map(m => `<button data-auth="${m}" style="flex:1;border:0;border-radius:999px;padding:10px;min-height:42px;font-weight:600;background:${S.auth === m ? 'var(--panel2)' : 'transparent'};color:${S.auth === m ? 'var(--ink)' : 'var(--mute)'}">${m === 'signup' ? 'Регистрация' : 'Вход'}</button>`).join('')}</div>
    <span class="serif" style="font-size:24px">${signup ? 'Создай аккаунт' : 'С возвращением'}</span>
    ${signup ? field('a-name', 'Имя', 'text', 'name') : ''}${field('a-mail', 'Email', 'email', 'email')}${field('a-pass', 'Пароль', 'password', signup ? 'new-password' : 'current-password')}
    ${S.authErr ? `<span style="font-size:14px;color:var(--rose)">${esc(S.authErr)}</span>` : ''}
    <button class="btn" data-authsubmit ${S.authBusy ? 'disabled' : ''}>${S.authBusy ? 'Подожди…' : signup ? 'Создать аккаунт' : 'Войти'}</button>
    <span style="font-size:12px;color:var(--mute);text-align:center">${signup ? 'Пароль — минимум 6 символов. Играть можно и без аккаунта.' : 'Нет аккаунта? Переключись на «Регистрация»'}</span>`);
}
function feedbackModal() {
  if (!S.fb) return '';
  const kinds = [['problem', 'Проблема'], ['idea', 'Идея'], ['other', 'Другое']];
  const wrap = inner => `<div class="modal-bg" data-fb-bg><div class="modal card" role="dialog" aria-modal="true" aria-label="Сообщить о проблеме или идее" style="width:min(520px,100%)"><button class="line-btn" data-fb="close" aria-label="Закрыть" style="position:absolute;right:14px;top:14px;min-height:36px;padding:4px 12px">✕</button>${inner}</div></div>`;
  if (S.fb === 'sent') return wrap(`<div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start">${SPARK}<span class="serif" style="font-size:24px">Спасибо!</span><p style="margin:0;color:var(--soft);line-height:1.7">Сообщение отправлено. Я читаю каждое и стараюсь сделать Become PM лучше.</p><button class="btn" data-fb="close">Закрыть</button></div>`);
  const k = S.fbKind || 'idea';
  return wrap(`<span class="serif" style="font-size:24px;padding-right:44px">Нашла проблему или есть идея?</span>
    <p style="margin:0;color:var(--soft);line-height:1.6;font-size:14px">Напиши, что сломалось, что неудобно или что добавить. Это читает автор сайта.</p>
    <div class="chips" role="radiogroup" aria-label="Тип сообщения">${kinds.map(([v, n]) => `<button role="radio" aria-checked="${k === v}" class="${k === v ? 'on' : ''}" data-fbkind="${v}">${n}</button>`).join('')}</div>
    <label for="fb-text" style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--soft)">${k === 'problem' ? 'Что случилось? Где это было?' : k === 'idea' ? 'Какая идея?' : 'Сообщение'}<textarea id="fb-text" class="inp" rows="5" maxlength="2000" style="resize:vertical;min-height:110px;font:inherit;line-height:1.5">${esc(S.fbText || '')}</textarea></label>
    <label for="fb-mail" style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--soft)">Email для ответа — по желанию<input id="fb-mail" type="email" autocomplete="email" class="inp" value="${esc(S.fbMail ?? (user && user.email) ?? '')}"></label>
    ${S.fbErr ? `<p class="fberr" style="margin:0;color:var(--rose);font-size:14px">${S.fbErr}</p>` : ''}
    <button class="btn" data-fbsend ${S.fbBusy ? 'disabled' : ''} style="align-self:flex-start">${S.fbBusy ? 'Отправляю…' : 'Отправить'}</button>`);
}
async function sendFeedback() {
  const text = (S.fbText || '').trim();
  if (text.length < 5) { S.fbErr = 'Напиши хотя бы пару слов.'; return render(); }
  if (!sb) { S.fbErr = 'Не получилось отправить. Попробуй позже.'; return render(); }
  S.fbBusy = true; S.fbErr = ''; render();
  const mail = (S.fbMail ?? (user && user.email) ?? '').trim().slice(0, 200);
  try {
    const { error } = await sb.from('becomepm_feedback').insert({ visitor: VISITOR, user_id: user ? user.id : null, kind: S.fbKind || 'idea', message: text.slice(0, 2000), email: mail || null, page: S.view, case_id: ['brief', 'work', 'decide', 'result'].includes(S.view) ? S.caseId : null, lang: LANG, theme: THEME, agent: navigator.userAgent.slice(0, 200) });
    if (error) throw error;
    S.fb = 'sent'; S.fbText = ''; S.fbMail = undefined;
  } catch (e) { console.warn('feedback failed', e); S.fbErr = 'Не получилось отправить. Попробуй позже.'; }
  S.fbBusy = false; render();
}
function helpModal() {
  if (!S.help) return '';
  return `<div class="modal-bg" data-help-bg><div class="modal card" role="dialog" aria-modal="true" aria-label="Как играть" style="width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto">
    <button class="line-btn" data-help="close" aria-label="Закрыть" style="position:absolute;right:14px;top:14px;min-height:36px;padding:4px 12px">✕</button>
    <span class="serif" style="font-size:26px">Как играть</span>
    <p style="margin:0;color:var(--soft);line-height:1.7">Представь: ты пришла работать продакт-менеджером. В компании проблема — и тебе нужно понять, почему она случилась.</p>
    ${howList()}
    <div style="display:flex;gap:12px;align-items:center;background:var(--panel2);border-radius:12px;padding:12px 14px">${av('mentor', 34, 'happy')}<span style="font-size:14px;color:var(--soft)">Запутаешься — наставник Вера подскажет. Не знаешь слово — загляни в «Словарь».</span></div>
    <button class="btn" data-help="close">Понятно</button>
  </div></div>`;
}



/* ---------- language (RU / EN) ----------
   The page is written in Russian. In English mode every rendered text node is looked up in
   window.BPM_EN (en.js): numbers are replaced by '#' in the key and put back in order. */
let LANG = (() => { try { return localStorage.getItem('becomepm-lang') || 'ru'; } catch (e) { return 'ru'; } })();
const NUM = /\d+(?:[.,]\d+)?/g;
const PFX = [['Пропущено: ', 'Missed: ']], KEEP = ['+ ', '✓ ', '• ', '· '], SEPS = [': ', ' · ', '! ', '. ', ', '];
function trText(raw, quiet) {
  const EN = window.BPM_EN || {};
  const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2];
  if (!core || !/[А-Яа-яЁё]/.test(core)) return raw;
  if (core.includes('\n')) return m[1] + core.split('\n').map(trText).join('\n') + m[3];
  const look = t => { const nums = t.match(NUM) || []; const v = EN[t.replace(NUM, '#')]; if (v == null) return null; let i = 0; return v.replace(/#/g, () => (nums[i++] ?? '#').replace(/^(\d+),(\d+)$/, '$1.$2')); };
  let out = look(core);
  if (out == null) { const p = core.match(/^([«"“(]*)([\s\S]*?)([»"”).,:!?]*)$/); if (p && p[2] !== core) { const q = p[3].replace(/[^»"”)]/g, ''), punct = p[3].replace(/[»"”)]/g, ''); let inner = look(p[2]); if (inner != null) out = p[1].replace(/«/g, '“') + inner + p[3].replace(/»/g, '”'); else if ((inner = look(p[2] + punct)) != null) out = p[1].replace(/«/g, '“') + inner + q.replace(/»/g, '”'); } }
  if (out == null) for (const [ru, en] of PFX) if (core.startsWith(ru)) { const rest = core.slice(ru.length); const r = look(rest.charAt(0).toUpperCase() + rest.slice(1)); if (r != null) { out = en + r.charAt(0).toLowerCase() + r.slice(1); break; } }
  if (out == null) for (const k of KEEP) if (core.startsWith(k)) { const r = trText(core.slice(k.length)); if (r !== core.slice(k.length)) { out = k + r; break; } }
  /* composite text (e.g. «Name: “quote”», «title: label 5, label 7», several sentences): translate the parts */
  if (out == null) for (const sep of SEPS) if (core.includes(sep)) {
    const parts = core.split(sep).map(x => !/[А-Яа-яЁё]/.test(x) ? x : (trText(x, true) ?? (() => { const n = x.match(/^(.+?)\s+(-?[\d.,]+\s?[%€]?)$/); if (!n) return null; const l = trText(n[1], true); return l == null ? null : l + ' ' + n[2]; })()));
    if (parts.every(x => x != null)) { out = parts.join(sep); break; }
  }
  if (out == null) { if (quiet) return null; (window.__bpmMiss = window.__bpmMiss || new Set()).add(core); return raw; }
  return m[1] + out + m[3];
}
function translateDom(root) {
  if (LANG !== 'en') return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => { if (n.parentNode && n.parentNode.closest('textarea,[data-notr]')) return; const v = trText(n.nodeValue).replace(/«/g, '“').replace(/»/g, '”'); if (v !== n.nodeValue) n.nodeValue = v; });
  root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => ['placeholder', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a); if (v) el.setAttribute(a, trText(v)); }));
}
const THEMES = [['aurora', 'Сияние', '#0E0B1F', '#F5A57E'], ['pastel', 'Пастель', '#FFFBF5', '#FF7A59'], ['night', 'Ночь', '#0D1416', '#F2B56B'], ['midnight', 'Полночь', '#0A0D13', '#9DBBF5'], ['graphite', 'Графит', '#000000', '#EDEDED'], ['dusk', 'Сумерки', '#110F1C', '#C4B5FD'], ['forest', 'Лес', '#0C1410', '#A8D5A2'], ['morning', 'Утро', '#F6F2EA', '#B5562F']];
let THEME = (() => { try { return localStorage.getItem('becomepm-theme') || 'aurora'; } catch (e) { return 'aurora'; } })();
function setTheme(t) { THEME = t; try { localStorage.setItem('becomepm-theme', t); } catch (e) {} if (t === 'night') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); }
const themePick = () => `<div class="themewrap"><button class="themebtn" data-themeopen aria-expanded="${!!S.themeOpen}"><i aria-hidden="true"></i><span>Тема</span></button>${S.themeOpen ? `<div class="themepop" role="dialog" aria-label="Тема оформления"><span class="label">Тема оформления</span><div class="themegrid">${THEMES.map(([k, n, bg, ac]) => `<button class="${THEME === k ? 'on' : ''}" data-theme="${k}"><b style="background:linear-gradient(135deg,${bg} 0 55%,${ac} 55%)"></b><span>${n}</span></button>`).join('')}</div><span class="label" style="margin-top:6px">Язык</span>${langSwitch()}</div>` : ''}</div>`;
const langSwitch = () => `<div class="lang" role="group" aria-label="Язык"><button class="${LANG === 'ru' ? 'on' : ''}" data-lang="ru" data-notr>RU</button><button class="${LANG === 'en' ? 'on' : ''}" data-lang="en" data-notr>EN</button></div>`;

/* ---------- app shell with left menu ---------- */
const IC = {
  daily:'<path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2.3 1-3.8 2.3-4.8.2 1.6.9 2.6 1.9 3C11 8.5 11.5 5.5 12 3z"/>',
  home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  hub:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16"/>',
  real:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  learn:'<rect x="5" y="4" width="11" height="15" rx="2"/><path d="M9 20h9a1 1 0 0 0 1-1V8"/>',
  glossary:'<path d="M5 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H5zM19 5h-3"/><path d="M14 8a3 3 0 0 1 3-3h2v13h-5"/>',
  admin:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  mock:'<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  practice:'<path d="M4 6h10M4 12h7M4 18h10"/><path d="m15 11 2.5 2.5L22 9"/>',
  principles:'<circle cx="12" cy="10" r="5"/><path d="M10 18h4M10.5 21h3"/>',
  stories:'<path d="M5 4h14v16l-7-4-7 4z"/>',
  path:'<path d="M5 19c4 0 3-6 7-6s3-6 7-6"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="7" r="1.6"/>'
};
const MENU_BASE = [['home', 'Главная'], ['hub', 'Кейсы'], ['practice', 'Практика'], ['mock', 'Собеседование'], ['glossary', 'Словарь'], ['library', 'Библиотека']];
const SHELL_VIEWS = ['plan', 'cert', 'home', 'daily', 'hub', 'practice', 'mock', 'admin', 'library', 'learn', 'path'];
function shell(inner) {
  const MENU = (TRACK !== 'product' ? MENU_BASE.filter(([k]) => k !== 'library') : MENU_BASE).concat(IS_ADMIN ? [['admin', 'Аналитика']] : []);
  const cc = courseOf(TRACK), st = dailyStreak();
  const active = S.view === 'library' ? (S.tab === 'glossary' ? 'glossary' : 'library') : S.view;
  return `<div class="shell">
    <header class="topbar">
      ${logo()}
      <nav class="tnav" aria-label="Меню">${MENU.map(([k, t]) => `<button class="${active === k ? 'on' : ''}" data-nav="${k}" ${active === k ? 'aria-current="page"' : ''}>${t}</button>`).join('')}</nav>
      <div class="tright">
        <button class="tpill ${dailyDone() ? '' : 'hot'}" data-nav="daily" title="Задача дня"><span aria-hidden="true">🔥</span> <b>${st}</b></button>
        <button class="tpill" data-nav="path" title="Мой путь"><span aria-hidden="true">⭐</span> <b>${XP}</b></button>
        <button class="tpill tcourse" data-cpopen aria-haspopup="dialog"><span aria-hidden="true">${TT({ product:'🧭', project:'📋', marketing:'📣', data:'📊' })}</span> <span>${TT({ product:'Продакт', project:'Проджект', marketing:'Маркетинг', data:'Данные' })}</span> <span aria-hidden="true" class="caret">▾</span></button>
        <div class="lang tlang" role="group" aria-label="Язык / Language"><button class="${LANG === 'ru' ? 'on' : ''}" data-lang="ru" aria-pressed="${LANG === 'ru'}" data-notr>RU</button><button class="${LANG === 'en' ? 'on' : ''}" data-lang="en" aria-pressed="${LANG === 'en'}" data-notr>EN</button></div>
        ${themePick()}${user ? authArea() : '<button class="line-btn" data-auth="login" style="font-size:14px;min-height:40px">Войти</button>'}
      </div>
    </header>
    <main class="shell-main">${inner}${footer()}</main>
  </div>`;
}


/* ---------- dictionary hints inside cases: underline PM words, show meaning on hover/tap ---------- */
const GL_PATTERNS = [
  ['Удержание', 'удержани[а-яё]*|retention'], ['Отток', 'отток[а-яё]*|churn'], ['Конверсия', 'конверси[а-яё]*|conversion'],
  ['Воронка', 'воронк[а-яё]*|funnel'], ['Когорта', 'когорт[а-яё]*|cohorts?'], ['Сегмент', 'сегмент[а-яё]*|segments?'],
  ['DAU / MAU', 'DAU|MAU'], ['LTV', 'LTV'], ['CAC', 'CAC'], ['Инсайт', 'инсайт[а-яё]*|insights?'], ['Гипотеза', 'гипотез[а-яё]*|hypothes[ie]s'],
  ['MVP', 'MVP'], ['A/B-тест', 'A/B-тест[а-яё]*|A/B tests?'], ['Фича', 'фич[а-яё]*|features?'], ['Онбординг', 'онбординг[а-яё]*|onboarding'],
  ['Стейкхолдер', 'стейкхолдер[а-яё]*|stakeholders?'], ['Вейджер', 'вейджер[а-яё]*|wager'], ['Free chips / фриспины', 'free chips|фриспин[а-яё]*'], ['Спринт', 'спринт[а-яё]*|sprints?']
];
const GL_RE = GL_PATTERNS.map(([t, p]) => [t, new RegExp('(^|[^A-Za-zА-Яа-яЁё/])(' + p + ')(?![A-Za-zА-Яа-яЁё])', 'i')]);
function glossaryHints(root) {
  if (!root) return;
  const used = new Set();
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => {
    const el = n.parentNode;
    if (!el || el.closest('button,textarea,input,.label,.gl,.tip,[data-notr]')) return;
    for (const [t, re] of GL_RE) {
      if (used.has(t)) continue;
      const m = n.nodeValue.match(re); if (!m) continue;
      const g = GLOSSARY.find(x => x.t === t); if (!g) continue;
      used.add(t);
      const start = m.index + m[1].length, word = m[2];
      const def = LANG === 'en' ? firstSentence(trText(g.d)) : firstSentence(g.d);
      const after = n.splitText(start); after.nodeValue = after.nodeValue.slice(word.length);
      const span = document.createElement('span');
      span.className = 'gl'; span.tabIndex = 0; span.textContent = word;
      span.setAttribute('data-tip', (LANG === 'en' ? g.en.split(',')[0] : g.t) + ' — ' + def);
      el.insertBefore(span, after);
      break;
    }
  });
}

/* ---------- render & events ---------- */
const VIEWS = { plan: planView, cert: certPublic, courses, home, daily, intro, hub, practice, mock, admin, brief, work, decide, result, library, learn, path };
const TITLES = { plan:'Мой план — Become PM', cert:'Сертификат — Become PM', home:'Become PM — симулятор продакт-менеджера', daily:'Задача дня — Become PM', intro:'Как играть — Become PM', hub:'Кейсы — Become PM', practice:'Практика — Become PM', courses:'Курсы — Become PM', mock:'Собеседование — Become PM', admin:'Аналитика — Become PM', brief:'Брифинг — Become PM', work:'Работа над кейсом — Become PM', decide:'Защита решения — Become PM', result:'Итог кейса — Become PM', library:'Библиотека продакта — Become PM', learn:'Учить слова — Become PM', path:'Мой путь — Become PM' };
function render() {
  const focusQ = document.activeElement && document.activeElement.id === 'libq';
  const fresh_ = S.view !== render.last; render.last = S.view;
  const storyStay = S.story != null && render.lastStory != null; render.lastStory = S.story;
  const fbStay = !!S.fb && !!render.lastFb; render.lastFb = S.fb;
  app.innerHTML = (SHELL_VIEWS.includes(S.view) ? shell(VIEWS[S.view]()) : VIEWS[S.view]()) + authModal() + helpModal() + feedbackModal() + coursePicker() + storyModal() + eventModal();
  const f = app.querySelector('.modal input, .modal textarea'); if (f && !S.fbFocused) { f.focus(); if (S.fb) S.fbFocused = true; }
  if (focusQ) { const i = document.getElementById('libq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  { const on = app.querySelector('.menu-items .on'); if (on && fresh_ && innerWidth <= 900) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  if (storyStay) app.querySelectorAll('.storymodal, .storymodal').forEach(e => { e.style.animation = 'none'; if (e.parentNode) e.parentNode.style.animation = 'none'; });
  if (!fresh_) app.querySelectorAll('.pagein').forEach(e => e.style.animation = 'none');
  if (fbStay) app.querySelectorAll('[data-fb-bg], [data-fb-bg] .modal').forEach(e => e.style.animation = 'none');
  const t = app.querySelector('.toast');
  if (t) setTimeout(() => { t.style.transition = 'opacity .4s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 400); }, 2600);
  translateDom(app);
  if (['work', 'brief'].includes(S.view)) app.querySelectorAll('.main section, .main .nudge, .step').forEach(glossaryHints);
  document.documentElement.lang = LANG;
  document.title = LANG === 'en' ? trText(TITLES[S.view]) : TITLES[S.view];
}
app.addEventListener('input', e => { if (['psql', 'pform', 'pnum'].includes(e.target.id)) { labState().q = e.target.value; return; } if (/^rp_/.test(e.target.id)) { const R = repState(); R[e.target.id.slice(3)] = e.target.value; store.set('becomepm-dtreport', R); return; } if (e.target.id === 'ivq') { S.ivDraft = e.target.value; if (S.ivErr) { S.ivErr = ''; } return; } if (e.target.id === 'fb-text') { S.fbText = e.target.value; if (S.fbErr) { S.fbErr = ''; const x = app.querySelector('.fberr'); if (x) x.remove(); } return; } if (e.target.id === 'fb-mail') { S.fbMail = e.target.value; return; } if (e.target.id === 'freeq') { S.freeDraft = e.target.value; return; } if (/^df_/.test(e.target.id)) { const D = store.get('becomepm-docs', {}); (D[S.pt] = D[S.pt] || {})[e.target.id.slice(3)] = e.target.value; store.set('becomepm-docs', D); return; } if (/^bd_/.test(e.target.id)) { const D = store.get('becomepm-docs', {}); (D[S.pt] = D[S.pt] || {})['b_' + e.target.id.slice(3)] = Math.max(0, Math.round(+e.target.value || 0)); store.set('becomepm-docs', D); const t = PRACTICE[S.pt][S.pi], el = document.getElementById('bsum'); if (el && t) { el.innerHTML = budgetSum(t, D[S.pt]); translateDom(el); } return; } if (e.target.id === 'certname') { const E = store.get('becomepm-exam', {}); if (E[TRACK]) { E[TRACK].name = e.target.value.slice(0, 60); store.set('becomepm-exam', E); saveProgress(); const n = app.querySelector('.certname'); if (n) n.textContent = E[TRACK].name || '—'; const bt = app.querySelector('[data-cdown]'); if (bt) bt.disabled = !E[TRACK].name; const ch = app.querySelector('.certhint'); if (ch && E[TRACK].name) ch.remove(); } return; } if (e.target.id === 'hwtext') { S.hwDraft = e.target.value; const c = document.getElementById('hwcount'); if (c) { c.innerHTML = e.target.value.length + ' <span>символов</span>'; translateDom(c); } return; } if (e.target.id === 'tutorq') { if (S.tutor) S.tutor.draft = e.target.value; return; } if (e.target.id === 'libq') { S.q = e.target.value; render(); } });
app.addEventListener('click', e => {
  if (S.themeOpen && !e.target.closest('.themewrap')) { S.themeOpen = false; render(); }
  if (e.target.matches('[data-auth-bg]')) { S.auth = null; return render(); }
  if (e.target.matches('[data-help-bg]')) { S.help = false; return render(); }
  if (e.target.matches('[data-cp-bg]')) { S.coursePick = false; return render(); }
  if (e.target.matches('[data-fb-bg]')) { S.fb = null; S.fbFocused = false; return render(); }
  if (e.target.matches('[data-story-bg]')) { S.story = null; return render(); }
  if (!e.target.closest('button, a, input, textarea') && e.target.closest('.dcard[data-wflip]')) { S.flip = !S.flip; return render(); }
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (b.hasAttribute('data-themeopen')) { S.themeOpen = !S.themeOpen; return render(); }
  if (d.theme) { setTheme(d.theme); track('theme', null, { to: d.theme }); return render(); }
  if (d.fb) { if (d.fb === 'open') { S.fb = 'form'; S.fbErr = ''; S.fbFocused = false; track('feedback_open', S.caseId); } else { S.fb = null; S.fbFocused = false; } return render(); }
  if (d.fbkind) { S.fbKind = d.fbkind; return render(); }
  if (b.hasAttribute('data-fbsend')) { sendFeedback(); return; }
  if (d.lang) { track('lang', null, { to: d.lang }); LANG = d.lang; try { localStorage.setItem('becomepm-lang', LANG); } catch (e) {} return render(); }
  if (d.help) { S.help = d.help === 'open'; return render(); }
  if (d.auth) { S.auth = d.auth === 'close' ? null : d.auth; S.authErr = ''; return render(); }
  if ('authsubmit' in d) return authSubmit();
  if ('logout' in d) return logout();
  if (d.lib) { S.tab = d.lib; S.q = ''; return go('library'); }
  if (d.event) { const e = eventOf()[d.event]; S.evDone = d.event; S.day = Math.min(maxDay(), S.day + e.days); S.evScore = e.score; track('case_event', S.caseId, { choice: d.event }); return render(); }
  if (d.diff) { S.diff = d.diff; store.set('becomepm-diff', d.diff); return render(); }
  if (d.hubtab) { S.hubTab = d.hubtab; S.hubSel = null; return render(); }
  if (d.hsel) { S.hubSel = d.hsel; render(); if (innerWidth <= 1060) { const f = document.querySelector('.hfeat'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
  if (d.adays) { S.adminDays = +d.adays; loadAdmin().then(render); return; }
  if (b.hasAttribute('data-areload')) { loadAdmin().then(render); return; }
  if (d.track) { setTrack(d.track); return render(); }
  if (d.course) { pickCourse(d.course); S.view = 'home'; scrollTo(0, 0); return go('home'); }
  if (b.hasAttribute('data-cpopen')) { S.coursePick = true; return render(); }
  if (b.hasAttribute('data-cpclose')) { S.coursePick = false; return render(); }
  if (d.notify) { const l = store.get('becomepm-notify', []) || []; if (!l.includes(d.notify)) { l.push(d.notify); store.set('becomepm-notify', l); track('course_notify', null, { course: d.notify }); } return render(); }
  if (d.ivsel) { S.ivSel = d.ivsel; return render(); }
  if (d.ivvoice != null) { S.ivVoice = d.ivvoice === '1'; return render(); }
  if (d.ivsay) { if (d.ivsay === 'q') ivSpeakQ(); else ivSpeakFb(); return; }
  if (b.hasAttribute('data-ivvstop')) { ttsStop(); S.ivSpeaking = false; return render(); }
  if (b.hasAttribute('data-ivvmic')) { ttsStop(); S.ivSpeaking = false; if (!REC) S.ivT0 = S.ivT0 || Date.now(); return micToggle('ivq', true); }
  if (b.hasAttribute('data-ivvsend')) { if (REC) { try { REC.stop(); } catch (e) {} setTimeout(ivSend, 400); } else ivSend(); S.ivT0 = null; return; }
  if (d.ivtopic) { ttsStop(); ivStart(d.ivtopic); scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-ivexit')) { if (REC) try { REC.stop(); } catch (e) {} S.iv = null; return render(); }
  if (b.hasAttribute('data-ivhint')) { S.ivHint = true; return render(); }
  if (b.hasAttribute('data-ivsend')) { if (REC) try { REC.stop(); } catch (e) {} ivSend(); return; }
  if (d.ivcheck != null && S.iv) { const r = S.iv.res[S.iv.k], k = +d.ivcheck; r.covered = r.covered.includes(k) ? r.covered.filter(x => x !== k) : r.covered.concat(k); return render(); }
  if (b.hasAttribute('data-ivselfdone') && S.iv) { const r = S.iv.res[S.iv.k], q = ivQ(); r.score = Math.max(1, Math.round(1 + 4 * r.covered.length / q.rubric.length)); S.iv.phase = 'feedback'; XP += 10; persist(); saveProgress(); track('mock_answer', null, { topic: S.iv.list[S.iv.k].t, score: r.score, ai: false }); return render(); }
  if (b.hasAttribute('data-ivnext') && S.iv) { ttsStop(); S.ivT0 = null; S.iv.k++; S.ivDraft = ''; S.ivHint = false; S.ivErr = ''; if (S.iv.k >= S.iv.list.length) { S.iv.phase = 'done'; const sc = S.iv.res.map(r => r && r.score).filter(Boolean), avg = Math.round(sc.reduce((a, b) => a + b, 0) / Math.max(1, sc.length) * 10) / 10; const h = store.get('becomepm-mock', null) || { runs: 0, best: 0 }; h.runs++; h.best = Math.max(h.best, avg); store.set('becomepm-mock', h); track('mock_finish', null, { topic: S.iv.topic, avg }); } else S.iv.phase = 'answer'; scrollTo(0, 0); return render(); }
  if (d.ptype) { S.pt = d.ptype; S.pi = null; S.qz = null; return render(); }
  if (d.pgo && lessonOf(d.pgo) && lessonLocked(lessonOf(d.pgo))) { const mi = modIndex(lessonOf(d.pgo)); S.pt = 'ck:' + CK()[mi - 1].id; S.popen = true; S.ck = null; S.cklock = d.pgo; scrollTo(0, 0); return render(); }
  if (d.pgo && /^(ck|hw):/.test(d.pgo)) { S.pt = d.pgo; S.popen = true; S.ck = null; S.cklock = null; S.hwErr = ''; S.hwEdit = false; scrollTo(0, 0); return render(); }
  if (d.pgo) { if (lessonOf(d.pgo) && S.pt !== d.pgo) track('lesson_open', null, { lesson: d.pgo, course: TRACK }); S.pt = d.pgo; S.popen = true; S.qz = null; S.pi = null; if (d.pgi != null) { S.pi = +d.pgi; S.pord = []; S.pdone = false; S.pchoice = null; } scrollTo(0, 0); return render(); }
  if ('pboard' in d) { S.popen = false; S.pi = null; S.qz = null; scrollTo(0, 0); return render(); }
  if (d.ptask != null) { S.pi = +d.ptask; S.pord = []; S.pdone = false; S.pchoice = null; scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-pback')) { S.pi = null; S.pdone = false; scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-dhint')) { S.dhint = S.pt + S.pi; return render(); }
  if (b.hasAttribute('data-dsave')) { docSave(); return render(); }
  if (b.hasAttribute('data-drep')) { practiceFinish(1); return render(); }
  if (b.hasAttribute('data-dmd')) { docDownload(); return; }
  if (d.pans) { const [k, v] = d.pans.split(':'); S.pq = { ...(S.pq || {}), [k]: v }; return render(); }
  if (b.hasAttribute('data-pmake')) { const q = S.pq || {}; if (!q.goal || !q.level || !q.min || !q.weeks) { S.pqErr = true; return render(); } S.pqErr = false; planMake(q); S.pedit = false; scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-pedit')) { const P = planGet(); S.pq = P ? { goal: P.goal, level: P.level, min: String(P.min), weeks: String(P.weeks) } : {}; S.pedit = true; return render(); }
  if (d.stepk) { stepOpen(d.stepk, d.stepr); return; }
  if (d.planit) { const it = (planGet() || { items: [] }).items.find(x => x.id === d.planit); if (it) return planOpen(it); return; }
  if (b.hasAttribute('data-pics')) { planIcs(); return; }
  if (b.hasAttribute('data-ckstart')) { ckStart(S.pt.slice(3)); scrollTo(0, 0); return render(); }
  if (d.ckans != null && S.ck && S.ck.ans[S.ck.k] == null) { S.ck.ans[S.ck.k] = +d.ckans; return render(); }
  if (b.hasAttribute('data-cknext') && S.ck) { S.ck.k++; if (S.ck.k >= S.ck.list.length) ckFinish(); scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-hwsend')) { hwSend(S.pt.slice(3)); return; }
  if (b.hasAttribute('data-hwedit')) { S.hwEdit = true; S.hwErr = ''; return render(); }
  if (d.hwself != null) { S.hwSelf = S.hwSelf || []; S.hwSelf[+d.hwself] = !S.hwSelf[+d.hwself]; return render(); }
  if (b.hasAttribute('data-hwsave')) { hwSave(S.pt.slice(3), { self: true, crit: (CK().find(x => x.id === S.pt.slice(3)).hw.crit).map((_, k) => !!(S.hwSelf || [])[k]) }); S.hwErr = ''; return render(); }
  if (b.hasAttribute('data-xstart')) { examStart(); scrollTo(0, 0); return render(); }
  if (d.xopt != null && S.exam && S.exam.k < S.exam.list.length) { examAnswer(d.xopt); return render(); }
  if (b.hasAttribute('data-xnum') && S.exam) { const el = document.getElementById('xnum'), v = el ? el.value.trim() : ''; if (!v) return; examAnswer(v); return render(); }
  if (b.hasAttribute('data-xreview') && S.exam && S.exam.list) { const X = S.exam, keys = X.list.filter((q, i) => !examRight(q, X.ans[i])).map(q => 't:' + q.pt + ':' + q.pi); S.exam = null; S.rev = { list: keys, k: 0, ok: 0, graded: {} }; S.rshow = false; revOpen(); scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-xquit')) { S.exam = null; return render(); }
  if (b.hasAttribute('data-xcert')) { S.exam = { cert: true }; scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-cdown')) { certDownload(certMine()); return; }
  if (b.hasAttribute('data-ccopy')) { const u = certUrl(certMine()); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { S.ccopied = true; render(); }, () => { prompt('Ссылка на сертификат', u); }); return; }
  if (b.hasAttribute('data-rstart')) { S.rev = { list: revDue().slice(0, 15).map(([k]) => k), k: 0, ok: 0, graded: {} }; S.rshow = false; revOpen(); scrollTo(0, 0); return S.view === 'practice' ? render() : go('practice'); }
  if (b.hasAttribute('data-rnext') && S.rev) { S.rev.k++; S.rshow = false; revOpen(); scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-rshow')) { S.rshow = true; return render(); }
  if (d.rword != null && S.rev) { const k = S.rev.list[S.rev.k]; if (!S.rev.graded[k]) { S.rev.graded[k] = 1; revGrade(k, d.rword === '1'); if (d.rword === '1') S.rev.ok++; } S.rev.k++; S.rshow = false; revOpen(); return render(); }
  if (b.hasAttribute('data-rexit')) { S.rev = null; S.pi = null; S.popen = false; scrollTo(0, 0); return render(); }
  if (d.topen) { S.tutor = { key: d.topen, open: true, msgs: [], busy: false, err: '' }; return render(); }
  if (b.hasAttribute('data-tclose')) { if (S.tutor) S.tutor.open = false; return render(); }
  if (d.tsug) { tutorSend(d.tsug); return; }
  if (b.hasAttribute('data-tsend')) { const el = document.getElementById('tutorq'); tutorSend(el ? el.value : ''); return; }
  if (b.hasAttribute('data-pnext')) { S.derr = null; S.pi += 1; S.pord = []; S.pdone = false; S.pchoice = null; scrollTo(0, 0); return render(); }
  if (b.hasAttribute('data-pback') && S.rev) { S.rev = null; }
  if (b.hasAttribute('data-pretry')) { S.pord = []; S.pdone = false; S.pchoice = null; S.lab = null; return render(); }
  if (b.hasAttribute('data-preset')) { S.pord = []; return render(); }
  if (d.pitem) { const o = S.pord || (S.pord = []); const i = o.indexOf(d.pitem); if (i >= 0) o.splice(i, 1); else o.push(d.pitem); return render(); }
  if (b.hasAttribute('data-pcheck')) { const t = practiceTask(); practiceFinish(t.order.filter((id, i) => S.pord[i] === id).length / t.order.length); return render(); }
  if ('lrun' in d) { labRun(); return render(); }
  if (d.lchart) { const L = labState(); L.chart = L.chart === d.lchart ? null : d.lchart; return render(); }
  if ('lex' in d) { const l = lessonOf(S.pt); try { S.lex = { pt: S.pt, res: window.BPM_SQL.run(l.example, window.BPM_DB.shop) }; } catch (e) { S.lex = { pt: S.pt, err: e.message }; } return render(); }
  if ('lrep' in d) { const R = repState(); if (!R.main || !R.rec || !R.next) { S.repErr = true; return render(); } S.repErr = false; practiceFinish(1); return render(); }
  if ('lmd' in d) { downloadReport(); return; }
  if ('lcheck' in d) { labCheck(); return render(); }
  if ('lhint' in d) { labState().hint = true; return render(); }
  if ('lgive' in d) { const L = labState(); L.verdict = { ok: false, msg: '' }; practiceFinish(0); return render(); }
  if (d.popt) { const t = practiceTask(); S.pchoice = d.popt; practiceFinish(d.popt === t.right ? 1 : 0); return render(); }
  if (d.nav === 'library') { S.tab = S.tab === 'principles' ? 'principles' : 'stories'; S.q = ''; return go('library'); }
  if (d.nav) { if (d.nav === 'real' || d.nav === 'hub') { S.hubTab = d.nav === 'real' ? 'real' : 'sim'; return go('hub'); } if (d.nav === 'learn') { S.tab = 'glossary'; S.gmode = 'train'; S.q = ''; return go('library'); } if (['glossary', 'principles', 'stories'].includes(d.nav)) { S.tab = d.nav; S.q = ''; if (d.nav === 'glossary') S.gmode = 'deck'; return go('library'); } S.flip = false; if (d.nav === 'practice') { S.pi = null; S.pdone = false; } return go(d.nav); }
  if (d.spage != null) { S.spage = +d.spage; render(); const m = app.querySelector('.storymodal'); if (m) m.scrollTop = 0; const r = document.getElementById('lread'); if (!m && r && r.getBoundingClientRect().top < 0) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (d.story != null && d.story !== '') { S.story = d.story === 'close' ? null : +d.story; S.spage = 0; render(); const m = app.querySelector('.storymodal'); if (m) m.scrollTop = 0; return; }
  if (d.sfilter) { S.sfilter = d.sfilter; S.spage = 0; return render(); }
  if (d.lsel != null && d.lsel !== '') { const k = +d.lsel; S.spage = 0; if (innerWidth <= 1060) { S.story = k; render(); const m = app.querySelector('.storymodal'); if (m) m.scrollTop = 0; return; } S.lsel = k; render(); const r = document.getElementById('lread'); if (r && r.getBoundingClientRect().top < 0) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (d.gmode) { S.gmode = d.gmode; S.flip = false; if (d.gmode === 'quiz') S.qz = null; return render(); }
  if (d.qsrc) { S.qsrc = d.qsrc; return render(); }
  if (b.hasAttribute('data-qstart')) { quizStart(); return render(); }
  if (b.hasAttribute('data-qnew')) { S.qz = null; return render(); }
  if (d.dopt != null) return dailyAnswer(+d.dopt);
  if (d.qopt != null && S.qz && S.qz.picked == null) { const z = S.qz, q = z.list[z.i]; z.picked = +d.qopt; if (q.opts[z.picked] === q.w) { z.right++; XP += 2; persist(); } else { z.wrong.push(q.w); revAdd('w:' + q.w, { w: q.w }); } return render(); }
  if (b.hasAttribute('data-qnext') && S.qz) { const z = S.qz; z.i++; z.picked = null; if (z.i >= z.list.length) { track('word_quiz', null, { src: S.qsrc, right: z.right, total: z.list.length }); const wt = store.get('becomepm-wordtest', null) || { best: 0, total: z.list.length, runs: 0 }; if (z.right / z.list.length >= wt.best / wt.total) { wt.best = z.right; wt.total = z.list.length; } wt.last = z.right / z.list.length; wt.runs++; store.set('becomepm-wordtest', wt); saveProgress(); } return render(); }
  if (b.hasAttribute('data-qback') && S.qz) { KNOWN = KNOWN.filter(t => !S.qz.wrong.includes(t)); store.set('becomepm-words', KNOWN); persist(); saveProgress(); S.qz = null; S.tab = 'glossary'; S.gmode = 'train'; S.tgroup = 'later'; S.flip = false; S.fc = 0; S.q = ''; return go('library'); }
  if (b.hasAttribute('data-golater')) { S.tab = 'glossary'; S.gmode = 'train'; S.tgroup = 'later'; S.fc = 0; S.flip = false; return S.view === 'library' ? render() : go('library'); }
  if (d.later) { setLater(d.later, !LATER.includes(d.later)); persist(); saveProgress(); return render(); }
  if (b.hasAttribute('data-qlaterall') && S.qz) { S.qz.wrong.forEach(t => setLater(t, true)); persist(); saveProgress(); return render(); }
  if (d.dgroup != null) { S.dgroup = d.dgroup; return render(); }
  if (d.tgroup != null) { S.tgroup = d.tgroup; S.fc = 0; S.flip = false; return render(); }
  if (d.word) { S.openWord = S.openWord === d.word ? null : d.word; return render(); }
  if (d.wtoggle) { const k = d.wtoggle; if (KNOWN.includes(k)) { KNOWN = KNOWN.filter(x => x !== k); XP = Math.max(0, XP - 5); } else { KNOWN.push(k); XP += 5; } store.set('becomepm-words', KNOWN); persist(); saveProgress(); return render(); }
  if ('wflip' in d) { S.flip = !S.flip; return render(); }
  if ('wnext' in d) { S.flip = false; S.fc = (S.fc || 0) + 1; return render(); }
  if (d.wknow) { if (LATER.includes(d.wknow)) setLater(d.wknow, false); if (!KNOWN.includes(d.wknow)) { KNOWN.push(d.wknow); XP += 5; store.set('becomepm-words', KNOWN); persist(); saveProgress(); } S.flip = false; return render(); }
  if ('wreset' in d) { KNOWN = []; store.set('becomepm-words', KNOWN); S.flip = false; return render(); }
  if (d.case && !store.get('becomepm-seen2', false)) { store.set('becomepm-seen2', true); S.step = 0; return go('intro'); }
  if (d.case) return startCase(d.case);
  if (d.go) {
    if (d.go === 'intro') S.step = 0;
    if (d.go === 'start') { const seen = store.get('becomepm-seen2', false); store.set('becomepm-seen2', true); if (seen) return startCase(nextCase().id); S.step = 0; return go('intro'); }
    return go(d.go);
  }
  if (d.step) { S.step = Math.max(0, (S.step || 0) + +d.step); render(); window.scrollTo(0, 0); return; }
  if (d.hide) { S.hidden[d.hide] = true; return render(); }
  if (d.src) return openSource(d.src);
  if (d.talk) return talk(d.talk);
  if (d.ask) { S.asked[d.ask] = true; S.last = null; return render(); }
  if (d.save) return save(d.save);
  if (d.att) { const a = S.d.att, k = d.att; const dr = document.getElementById('draft'); if (dr) S.d.draft = dr.value; const lim = S.d.mode === 'ai' ? 3 : 2; S.d.att = a.includes(k) ? a.filter(x => x !== k) : a.length < lim ? a.concat(k) : a; return render(); }
  if (d.scause) return scriptAnswer('cause', d.scause);
  if (d.sfix) return scriptAnswer('fix', d.sfix);
  if ('sev' in d) return scriptAnswer('ev');
  if ('mic' in d) return micToggle(d.mic || 'freeq');
  if ('freeask' in d) { if (REC) try { REC.stop(); } catch (e) {} return askFree(); }
  if ('send' in d) return aiSend();
  if ('finish' in d) return aiFinish();
  if ('submit' in d) { if (S.cause && S.fix) { evaluate(); go('result'); } }
});
document.addEventListener('keydown', e => {
  if (e.target && e.target.id === 'psql' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); labState().q = e.target.value; labRun(); render(); const ta = document.getElementById('psql'); if (ta) { ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; } return; }
  if (e.target && (e.target.id === 'pform' || e.target.id === 'pnum') && e.key === 'Enter') { e.preventDefault(); labState().q = e.target.value; labCheck(); render(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.dcard[data-wflip]')) { e.preventDefault(); S.flip = !S.flip; render(); const c = document.querySelector('.dcard.d1'); if (c) c.focus(); return; }
  if (S.story != null && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { const max = storyPages(STORIES[S.story]).length - 1; S.spage = Math.max(0, Math.min(max, (S.spage || 0) + (e.key === 'ArrowRight' ? 1 : -1))); return render(); }
  if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'freeq') { e.preventDefault(); askFree(); return; }
  if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'xnum') { e.preventDefault(); const v = document.activeElement.value.trim(); if (v && S.exam) { examAnswer(v); render(); } return; }
  if (e.key === 'Enter' && !e.shiftKey && document.activeElement && document.activeElement.id === 'tutorq') { e.preventDefault(); tutorSend(document.activeElement.value); return; }
  if (e.key === 'Enter' && S.auth && document.activeElement && document.activeElement.closest('.modal') && document.activeElement.tagName === 'INPUT') { e.preventDefault(); authSubmit(); return; }
  if (e.key === 'Escape' && (S.auth || S.help || S.fb || S.themeOpen || S.coursePick || S.story != null)) { S.coursePick = false; S.auth = null; S.help = false; S.fb = null; S.fbFocused = false; S.themeOpen = false; S.story = null; render(); }
});
track('page_view', null, { view: S.view, lang: LANG, course: TRACK, first: true });
/* first visit: start from the course catalog; people who already played keep the product course */
if (!COURSE_CHOSEN) { if (Object.keys(PROG).length || XP > 0) { COURSE_CHOSEN = true; store.set('becomepm-track', TRACK); } else S.view = 'courses'; }
{ const m = location.hash.match(/^#cert=([\w-]+)$/); const c = m ? certDecode(m[1]) : null; if (c) { S.certPub = c; S.view = 'cert'; } }
render();
window.__bpm = { get S() { return S; }, certLink: () => certUrl(certMine()), previewAdmin: d => { IS_ADMIN = true; S.adminData = d; S.view = 'admin'; render(); } };
}
