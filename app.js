// Hello Pip! — app principal: perfiles, mundos, actividades, nivel adaptativo y zona de padres.
import { state, save, me, esc, say, hush, sfx, pip, clamp, wait, AGES, voicesFor } from './js/core.js';
import { TOPICS } from './js/content.js';
import { WORLDS, ACTIVITIES, NEEDS } from './js/catalog.js';
import { INSTRUCTIONS, instructionKey } from './js/instructions.js';
import quiz from './js/games/quiz.js';
import truefalse from './js/games/truefalse.js';
import memory from './js/games/memory.js';
import match from './js/games/match.js';
import sort from './js/games/sort.js';
import sequence from './js/games/sequence.js';
import spell from './js/games/spell.js';
import hangman from './js/games/hangman.js';
import walkers from './js/games/walkers.js';
import puzzle from './js/games/puzzle.js';
import snake from './js/games/snake.js';
import maze from './js/games/maze.js';
import count from './js/games/count.js';
import simon from './js/games/simon.js';
import { bubbles, catcher, whack } from './js/games/arcade.js';

const app = document.getElementById('app');
const GAMES = { quiz, truefalse, memory, match, sort, sequence, spell, hangman, walkers, puzzle, bubbles, catcher, whack, snake, maze, count, simon };
const AVATARS = ['🦊', '🐼', '🐨', '🐯', '🐰', '🦄', '🐙', '🐢'];

// Solo actividades cuyo tema ofrece lo que el juego necesita.
const VALID = ACTIVITIES.filter(a => {
  if (!GAMES[a.g]) return false;
  const need = a.via || NEEDS[a.g];
  if (!need) return true;
  const ok = typeof TOPICS[a.t]?.[need] === 'function';
  if (!ok) console.warn('Actividad no válida:', a.id, a.g, a.t);
  return ok;
});

let session = null;
let parentsOpen = false;
let lastWorld = null;

// ---------- nivel ----------
const diffFor = (p, a) => clamp(p.age - 4 + (p.sub?.[a.id] || 0), 0, 8);
const visible = (p, wid) => VALID.filter(a => a.w === wid && a.min <= p.age && p.age <= a.max)
  .sort((x, y) => (p.age - x.min) - (p.age - y.min));
const worldStars = (p, wid) => { const l = visible(p, wid); return [l.reduce((s, a) => s + (p.progress[a.id] || 0), 0), l.length * 3]; };
const totalStars = p => Object.values(p.progress).reduce((s, n) => s + n, 0);
const starRow = n => [1, 2, 3].map(i => `<span class="${i <= n ? 'on' : ''}">★</span>`).join('');

// ---------- router ----------
function go(path) { if (location.hash === '#' + path) render(); else location.hash = '#' + path; }
window.addEventListener('hashchange', render);

function endSession() {
  if (!session) return;
  session.done = true; session.cleanup(); session = null; hush();
}

function render() {
  endSession();
  const [route = '', a] = location.hash.replace(/^#\/?/, '').split('/');
  if (route !== 'parents') parentsOpen = false;
  if (['map', 'world', 'play'].includes(route) && !me()) return go('/');
  window.scrollTo(0, 0);
  switch (route) {
    case 'new': return screenNew();
    case 'map': return screenMap();
    case 'world': return screenWorld(a);
    case 'play': return screenPlay(a);
    case 'gate': return screenGate();
    case 'parents': return parentsOpen ? screenParents() : go('/gate');
    default: return screenProfiles();
  }
}

// ---------- pantallas ----------
function screenProfiles() {
  const list = state.profiles.map(p => `
    <button class="profile" data-act="use-profile" data-id="${p.id}"><span class="avatar">${p.avatar}</span><span>${esc(p.name)}</span><small>${p.age} años</small></button>`).join('');
  app.innerHTML = `
  <main class="screen center">
    <button class="corner" data-act="parents" aria-label="Zona de padres">🔒</button>
    <div class="hero">${pip('happy', 150)}<h1>Hello Pip!</h1><p class="sub">Learn English · Maths · Science · My World</p></div>
    <div class="profiles">${list}
      <button class="profile add" data-act="new-profile"><span class="avatar">＋</span><span>Nuevo</span></button>
    </div>
  </main>`;
}

function agePicker(sel) {
  return `<div class="ages">${AGES.map(a => `<button class="agebtn ${a === sel ? 'sel' : ''}" data-act="age" data-age="${a}">${a}</button>`).join('')}</div>`;
}

function screenNew() {
  app.innerHTML = `
  <main class="screen center">
    <button class="corner left" data-act="home" aria-label="Volver">←</button>
    <div class="panel">
      <h2>¿Quién va a jugar?</h2>
      <label class="field">Nombre <input id="name" maxlength="20" autocomplete="off" placeholder="Escribe un nombre"></label>
      <div class="avatars">${AVATARS.map((a, i) => `<button class="av ${i ? '' : 'sel'}" data-act="avatar" data-a="${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div>
      <p class="field-label">Edad (ajusta el nivel de los juegos)</p>
      ${agePicker(6)}
      <button class="btn primary wide" data-act="create">¡Listo!</button>
    </div>
  </main>`;
  app.querySelector('#name').focus();
}

function screenMap() {
  const p = me();
  const cards = WORLDS.map(w => {
    const [got, max] = worldStars(p, w.id);
    return `<button class="world" style="--c:${w.color}" data-act="open-world" data-id="${w.id}">
      <span class="world-emoji">${w.emoji}</span><span class="world-title">${w.title}</span>
      <span class="stars-mini">★ ${got}/${max} · ${visible(p, w.id).length} 🎮</span></button>`;
  }).join('');
  app.innerHTML = `
  <main class="screen">
    <header class="bar">
      <button class="chip" data-act="home">${p.avatar} ${esc(p.name)}</button>
      <span class="chip gold">★ ${totalStars(p)}</span>
      <button class="chip" data-act="parents" aria-label="Edad y zona de padres">🎂 ${p.age} 🔒</button>
    </header>
    <div class="map-hero">${pip('idle', 96)}<div class="bubble">Pick a world!</div></div>
    <div class="worlds">${cards}</div>
  </main>`;
}

function screenWorld(id) {
  const w = WORLDS.find(x => x.id === id); if (!w) return go('/map');
  lastWorld = id;
  const p = me();
  const cards = visible(p, id).map(a => `
    <button class="activity" data-act="play" data-id="${a.id}">
      <span class="act-icon">${GAMES[a.g].icon}</span>
      <span class="act-title">${esc(a.title)}</span>
      <span class="act-tag">${esc(GAMES[a.g].name)} · Lv ${diffFor(p, a) + 1}</span>
      <span class="stars">${starRow(p.progress[a.id] || 0)}</span>
    </button>`).join('');
  app.innerHTML = `
  <main class="screen" style="--c:${w.color}">
    <header class="bar">
      <button class="chip" data-act="back-map" aria-label="Volver al mapa">←</button>
      <button class="chip title" data-act="say" data-text="${w.title}">${w.emoji} ${w.title} 🔊</button>
      <span></span>
    </header>
    <div class="activities">${cards || '<p class="muted">No hay actividades para esta edad.</p>'}</div>
  </main>`;
}

function screenPlay(aid) {
  const a = VALID.find(x => x.id === aid);
  if (!a) return go('/map');
  const p = me(), w = WORLDS.find(x => x.id === a.w), d = diffFor(p, a);
  lastWorld = a.w;
  app.innerHTML = `
  <main class="screen play" style="--c:${w.color}">
    <header class="bar">
      <button class="chip" data-act="quit" aria-label="Salir">✕</button>
      <div class="progress"><i></i></div>
      <span class="bar-right"><button class="chip help" data-act="help" aria-label="¿Cómo se juega?">❓</button><span class="chip lv">Lv ${d + 1}</span></span>
    </header>
    <section class="stage g-${a.g}"></section>
  </main>`;
  const stage = app.querySelector('.stage');
  const cleanups = [];
  const ctx = {
    act: a, d, age: p.age, reading: p.age >= 6, topic: TOPICS[a.t] || null, stage, done: false, speakText: null,
    alive: () => session === ctx && !ctx.done,
    say, sfx, wait,
    mood(m) {
      const old = stage.querySelector('.pip'); if (!old) return;
      const t = document.createElement('template'); t.innerHTML = pip(m, old.getAttribute('width'));
      old.replaceWith(t.content.firstElementChild);
    },
    progress(f) { const i = app.querySelector('.progress i'); if (i) i.style.width = `${Math.round(clamp(f, 0, 1) * 100)}%`; },
    track(id, ok) { const w = (p.words[id] ||= { ok: 0, miss: 0 }); ok ? w.ok++ : w.miss++; },
    on(el, type, fn, opts) { el.addEventListener(type, fn, opts); cleanups.push(() => el.removeEventListener(type, fn, opts)); },
    later(fn, ms) { const h = setTimeout(() => { if (ctx.alive()) fn(); }, ms); cleanups.push(() => clearTimeout(h)); },
    loop(fn) {
      let last = performance.now(), raf;
      const tick = now => {
        if (!ctx.alive()) return;
        const dt = Math.min(0.25, (now - last) / 1000); last = now;
        if (fn(dt) !== false) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      cleanups.push(() => cancelAnimationFrame(raf));
    },
    finish(score) { finish(ctx, p, score); },
    cleanup() { cleanups.splice(0).forEach(f => { try { f(); } catch { /* nada */ } }); },
  };
  session = ctx;
  const ins = INSTRUCTIONS[instructionKey(a)];
  const lang = state.settings.instrLang === 'en' ? 'en' : 'es';
  ctx.instr = ins ? { text: ins[lang], lang } : null;
  let started = false;
  const begin = () => {
    if (started) return;
    started = true; hush();
    (p.seenGames ||= {})[instructionKey(a)] = true; save();
    stage.innerHTML = '';
    try { GAMES[a.g].start(ctx); }
    catch (err) { console.error(err); stage.innerHTML = '<div class="panel"><h2>Ups…</h2><p>Este juego ha tenido un problema.</p></div>'; }
  };
  ctx.on(stage, 'click', e => {
    if (!started) {
      if (e.target.closest('[data-start]')) begin();
      else if (e.target.closest('[data-speak]')) say(ctx.instr.text, { lang: ctx.instr.lang });
      return;
    }
    if (e.target.closest('[data-speak]')) say(ctx.speakText?.() || '');
  });
  const showIntro = ctx.instr && (state.settings.instrMode === 'always' || !p.seenGames?.[instructionKey(a)]);
  if (!showIntro) return begin();
  stage.innerHTML = `
    <div class="intro">
      <div class="intro-top">${pip('happy', 110)}<span class="intro-icon">${GAMES[a.g].icon}</span></div>
      <h2>${esc(a.title)}</h2>
      <p class="intro-text">${esc(ctx.instr.text)}</p>
      <div class="row">
        <button class="btn" data-speak aria-label="Escuchar otra vez">🔊</button>
        <button class="btn primary go-btn" data-start>▶ ${lang === 'es' ? '¡Vamos!' : 'Let’s go!'}</button>
      </div>
    </div>`;
  say(ctx.instr.text, { lang: ctx.instr.lang });
}

function finish(ctx, p, score) {
  if (ctx.done) return;
  ctx.done = true; ctx.cleanup();
  const a = ctx.act;
  score = clamp(Number.isFinite(score) ? score : 0, 0, 1);
  const stars = score >= 0.85 ? 3 : score >= 0.55 ? 2 : 1;
  p.progress[a.id] = Math.max(p.progress[a.id] || 0, stars);
  p.plays = (p.plays || 0) + 1;
  p.sub ||= {};
  const old = p.sub[a.id] || 0;
  let levelUp = false;
  if (stars === 3 && ctx.d < 8 && old < 2) { p.sub[a.id] = old + 1; levelUp = true; }
  if (stars === 1 && old > -2 && ctx.d > 0) p.sub[a.id] = old - 1;
  (p.history ||= []).unshift({ a: a.id, s: stars, d: ctx.d, at: Date.now() });
  p.history.length = Math.min(p.history.length, 40);
  save();
  ctx.progress(1);
  sfx.win();
  say(stars === 3 ? 'Amazing!' : stars === 2 ? 'Great job!' : 'Well done! Keep practising!');
  ctx.stage.className = 'stage';
  ctx.stage.innerHTML = `
    <div class="reward">
      ${pip('happy', 160)}
      <div class="big-stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 250}ms">★</span>`).join('')}</div>
      ${levelUp ? `<div class="levelup">⬆️ Level up! · Lv ${ctx.d + 2}</div>` : ''}
      <div class="row">
        <button class="btn" data-act="again" aria-label="Jugar otra vez">↻</button>
        <button class="btn primary" data-act="back-world" aria-label="Continuar">➜</button>
      </div>
    </div>`;
  if (levelUp) setTimeout(() => { sfx.up(); say('Level up!'); }, 1400);
}

// ---------- zona de padres ----------
function voiceSelect(key, lang, chosen) {
  const list = voicesFor(lang);
  const opts = list.map((v, i) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === chosen ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})${i === 0 ? ' ★' : ''}</option>`).join('');
  return `<select data-set="${key}"><option value="" ${chosen ? '' : 'selected'}>Automática (la mejor: ${esc(list[0]?.name ?? 'ninguna')})</option>${opts}</select>`;
}
if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', () => { if (parentsOpen && location.hash === '#/parents') screenParents(); });

function screenGate() {
  const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7), ans = a * b;
  const opts = new Set([ans]);
  while (opts.size < 4) { const v = ans + [-b, -a, a, b, -1, 1, 10, -10][Math.floor(Math.random() * 8)]; if (v > 0) opts.add(v); }
  app.innerHTML = `
  <main class="screen center">
    <button class="corner left" data-act="home" aria-label="Volver">←</button>
    <div class="panel">
      <h2>🔒 Zona de padres y docentes</h2>
      <p>Para entrar, responde: <strong>¿Cuánto es ${a} × ${b}?</strong></p>
      <div class="gate">${[...opts].sort(() => Math.random() - 0.5).map(v => `<button class="btn" data-act="gate" data-ok="${v === ans ? 1 : 0}">${v}</button>`).join('')}</div>
    </div>
  </main>`;
}

const SKIP_TRACK = new Set(['fact', 'series', 'directions', 'compare', 'article', 'add', 'sub', 'mul', 'div', 'mixed']);
function screenParents() {
  const s = state.settings;
  const title = id => VALID.find(a => a.id === id)?.title ?? id;
  const kids = state.profiles.map(p => {
    const worlds = WORLDS.map(w => {
      const [got, max] = worldStars(p, w.id);
      return `<div class="meter"><span>${w.emoji} ${w.es}</span><progress max="${max}" value="${got}"></progress><span>${got}/${max}</span></div>`;
    }).join('');
    const hard = Object.entries(p.words).filter(([id, v]) => v.miss > 0 && !SKIP_TRACK.has(id)).sort((x, y) => y[1].miss - x[1].miss).slice(0, 8)
      .map(([id, v]) => `<li><b>${esc(id.replace(/^(letter-|count-|n)/, ''))}</b> — ${v.miss} fallo${v.miss > 1 ? 's' : ''}, ${v.ok} acierto${v.ok === 1 ? '' : 's'}</li>`).join('');
    const recent = (p.history || []).slice(0, 8).map(h => `<li>${esc(title(h.a))} — ${'★'.repeat(h.s)}${'☆'.repeat(3 - h.s)} · nivel ${h.d + 1}</li>`).join('');
    return `
    <section class="card-p">
      <h3>${p.avatar} ${esc(p.name)}</h3>
      <p class="muted">★ ${totalStars(p)} estrellas · ${p.plays || 0} partidas</p>
      <p class="field-label">Edad / nivel base</p>
      <div class="ages small" data-pid="${p.id}">${AGES.map(a => `<button class="agebtn ${a === p.age ? 'sel' : ''}" data-act="set-age" data-pid="${p.id}" data-age="${a}">${a}</button>`).join('')}</div>
      <p class="muted small">Cada actividad sube de nivel al conseguir 3 estrellas y baja si cuesta (hasta ±2 niveles sobre la edad).</p>
      ${worlds}
      <h4>Últimas partidas</h4>${recent ? `<ul>${recent}</ul>` : '<p class="muted">Todavía no hay partidas.</p>'}
      <h4>Lo que más cuesta</h4>${hard ? `<ul>${hard}</ul>` : '<p class="muted">Nada por ahora.</p>'}
      <div class="row left">
        <button class="btn small" data-act="reset" data-id="${p.id}">Borrar progreso</button>
        <button class="btn small danger" data-act="delete" data-id="${p.id}">Eliminar perfil</button>
      </div>
    </section>`;
  }).join('') || '<p class="muted">Aún no hay perfiles.</p>';

  const counts = WORLDS.map(w => `${w.emoji} ${w.es}: ${VALID.filter(a => a.w === w.id).length}`).join(' · ');
  app.innerHTML = `
  <main class="screen parents">
    <header class="bar"><button class="chip" data-act="home">← Salir</button><h2>Zona de padres y docentes</h2><span></span></header>
    ${kids}
    <section class="card-p">
      <h3>Ajustes</h3>
      <label class="field">Acento
        <select data-set="accent">
          <option value="en-US" ${s.accent === 'en-US' ? 'selected' : ''}>Inglés americano</option>
          <option value="en-GB" ${s.accent === 'en-GB' ? 'selected' : ''}>Inglés británico</option>
        </select></label>
      <label class="field">Voz en inglés ${voiceSelect('voiceEn', s.accent, s.voiceEn)}</label>
      <button class="btn small" data-act="say" data-text="Hello! I am Pip. Let's learn English together!">🔊 Probar voz en inglés</button>
      <label class="field">Velocidad de voz <input type="range" min="0.5" max="1.1" step="0.05" value="${s.rate}" data-set="rate"></label>
      <p class="muted small">Más a la izquierda = más despacio. Recomendado para 4–6 años: 0,7.</p>
      <h4>Instrucciones de los juegos</h4>
      <label class="field">Idioma de las instrucciones
        <select data-set="instrLang">
          <option value="es" ${s.instrLang !== 'en' ? 'selected' : ''}>Español</option>
          <option value="en" ${s.instrLang === 'en' ? 'selected' : ''}>Inglés</option>
        </select></label>
      <label class="field">¿Cuándo explicar cómo se juega?
        <select data-set="instrMode">
          <option value="always" ${s.instrMode !== 'first' ? 'selected' : ''}>Antes de cada actividad</option>
          <option value="first" ${s.instrMode === 'first' ? 'selected' : ''}>Solo la primera vez de cada juego</option>
        </select></label>
      <label class="field">Voz en español ${voiceSelect('voiceEs', 'es-ES', s.voiceEs)}</label>
      <button class="btn small" data-act="say" data-lang="es" data-text="Hola, soy Pip. Escucha y toca la respuesta correcta.">🔊 Probar voz en español</button>
      <p class="muted small">Durante el juego, el botón ❓ repite las instrucciones.</p>
      <label class="check"><input type="checkbox" data-set="sfx" ${s.sfx ? 'checked' : ''}> Efectos de sonido</label>
      <details class="voices-help"><summary>¿Cómo conseguir una voz mejor? (gratis)</summary>
        <p><b>iPad / iPhone:</b> Ajustes → Accesibilidad → Contenido leído → Voces → Inglés → elige una voz <i>Mejorada</i> o <i>Premium</i> (por ejemplo Ava, Zoe o Evan) y descárgala. Haz lo mismo en Español. Luego vuelve aquí y elígela en la lista.</p>
        <p><b>Android:</b> Ajustes → Ajustes adicionales → Idiomas → Salida de texto a voz → Servicios de Google → Instalar datos de voz → Inglés (Estados Unidos) o Inglés (Reino Unido) → descarga la voz que más te guste.</p>
        <p><b>Ordenador:</b> en Microsoft Edge aparecen voces "Natural" (Aria, Jenny, Guy…) que suenan muy bien.</p>
        <p>La app elige sola la mejor voz que encuentra, pero puedes fijar otra arriba.</p>
      </details>
      <p class="muted">${VALID.length} actividades y ${Object.keys(GAMES).length} tipos de juego · ${counts}</p>
      <p class="muted">Todo se guarda solo en este dispositivo. Sin cuentas, sin anuncios y sin enviar datos.
      ${'speechSynthesis' in window ? '' : '<br><b>Este navegador no tiene síntesis de voz.</b>'}</p>
    </section>
  </main>`;
}

// ---------- acciones ----------
let newAge = 6;
const actions = {
  'use-profile': el => { state.current = el.dataset.id; save(); go('/map'); },
  'new-profile': () => { newAge = 6; go('/new'); },
  avatar: el => app.querySelectorAll('.av').forEach(b => b.classList.toggle('sel', b === el)),
  age: el => { newAge = +el.dataset.age; app.querySelectorAll('.agebtn').forEach(b => b.classList.toggle('sel', b === el)); },
  create() {
    const name = app.querySelector('#name').value.trim().slice(0, 20) || 'Explorer';
    const avatar = app.querySelector('.av.sel')?.dataset.a || AVATARS[0];
    const id = crypto.randomUUID?.() ?? String(Date.now());
    state.profiles.push({ id, name, avatar, age: newAge, progress: {}, sub: {}, words: {}, plays: 0, history: [] });
    state.current = id; save(); go('/map');
  },
  home: () => go('/'),
  parents: () => go('/gate'),
  'open-world': el => { go(`/world/${el.dataset.id}`); say(WORLDS.find(w => w.id === el.dataset.id).title); },
  play: el => go(`/play/${el.dataset.id}`),
  'back-map': () => go('/map'),
  'back-world': () => go(`/world/${lastWorld}`),
  quit: () => go(`/world/${lastWorld}`),
  again: () => render(),
  say: el => say(el.dataset.text, { lang: el.dataset.lang || 'en' }),
  help: () => { if (session?.instr) say(session.instr.text, { lang: session.instr.lang }); },
  gate: el => { if (el.dataset.ok === '1') { parentsOpen = true; go('/parents'); } else { sfx.bad(); go('/'); } },
  'set-age': el => {
    const p = state.profiles.find(x => x.id === el.dataset.pid);
    if (!p) return;
    p.age = +el.dataset.age; p.sub = {}; save(); screenParents();
  },
  reset: el => {
    const p = state.profiles.find(x => x.id === el.dataset.id);
    if (p && confirm(`¿Borrar el progreso de ${p.name}?`)) { Object.assign(p, { progress: {}, sub: {}, words: {}, plays: 0, history: [] }); save(); screenParents(); }
  },
  delete: el => {
    const p = state.profiles.find(x => x.id === el.dataset.id);
    if (p && confirm(`¿Eliminar el perfil de ${p.name}? No se puede deshacer.`)) {
      state.profiles = state.profiles.filter(x => x !== p);
      if (state.current === p.id) state.current = null;
      save(); screenParents();
    }
  },
};

app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  actions[el.dataset.act]?.(el, e);
});
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'name') actions.create(); });
app.addEventListener('change', e => {
  const k = e.target.dataset.set; if (!k) return;
  const t = e.target;
  state.settings[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value;
  if (k === 'accent') { state.settings.voiceEn = ''; save(); return screenParents(); }
  save();
  if (k === 'voiceEn' || k === 'rate') say('Hello! I am Pip.');
  if (k === 'voiceEs') say('Hola, soy Pip.', { lang: 'es' });
});

// ---------- arranque ----------
if (!location.hash) history.replaceState(null, '', '#/');
render();
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});

// Exposición mínima para pruebas automáticas.
window.__hp = { VALID, GAMES, TOPICS };
