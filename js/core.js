// Núcleo compartido: estado, utilidades, voz, sonidos, mascota.

export const KEY = 'hellopip.v2';
export const AGES = [4, 5, 6, 7, 8, 9, 10];

export const state = (() => {
  const base = { profiles: [], current: null, settings: { accent: 'en-US', rate: 0.85, sfx: true } };
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s ? { ...base, ...s, settings: { ...base.settings, ...s.settings } } : base;
  } catch { return base; }
})();
export const save = () => localStorage.setItem(KEY, JSON.stringify(state));
export const me = () => state.profiles.find(p => p.id === state.current);

// ---------- utilidades ----------
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const sample = (a, n) => shuffle(a).slice(0, n);
export const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const html = (el, s) => { el.innerHTML = s; return el; };

// ---------- voz ----------
let voices = [];
const loadVoices = () => { voices = window.speechSynthesis?.getVoices() ?? []; };
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.addEventListener('voiceschanged', loadVoices); }

export function say(text) {
  if (!text || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text).replace(/[_]+/g, ' blank '));
  u.lang = state.settings.accent;
  u.rate = state.settings.rate;
  u.pitch = 1.1;
  u.voice = voices.find(v => v.lang.replace('_', '-') === u.lang) || voices.find(v => v.lang.startsWith('en')) || null;
  speechSynthesis.speak(u);
}
export const hush = () => window.speechSynthesis?.cancel();

// ---------- efectos ----------
let actx;
function tone(freqs, dur = 0.12, type = 'sine', vol = 0.2) {
  if (!state.settings.sfx) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    for (const f of freqs) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t); o.stop(t + dur + 0.02);
      t += dur * 0.85;
    }
  } catch { /* sin audio */ }
}
export const sfx = {
  good: () => tone([660, 880, 1320]),
  bad: () => tone([240, 190], 0.16, 'triangle'),
  pop: () => tone([520], 0.06, 'square', 0.12),
  tick: () => tone([880], 0.03, 'square', 0.06),
  fall: () => tone([600, 450, 300, 180], 0.09, 'triangle'),
  win: () => tone([523, 659, 784, 1047], 0.14),
  up: () => tone([392, 523, 659, 784, 1047, 1319], 0.09),
};

// ---------- presentación de un elemento de contenido ----------
// mode: 'emoji' (solo imagen si la hay), 'text' (solo palabra), 'both'
export function face(item, mode = 'emoji') {
  if (!item) return '';
  if (item.color) {
    const sw = `<span class="swatch" style="background:${item.color}"></span>`;
    return mode === 'emoji' ? sw : `${sw}<span class="label">${esc(item.en)}</span>`;
  }
  const label = `<span class="label">${esc(item.text ?? item.en)}</span>`;
  if (!item.emoji || mode === 'text') return `<span class="label big">${esc(item.text ?? item.en)}</span>`;
  if (mode === 'both') return `<span class="emoji">${item.emoji}</span>${label}`;
  return `<span class="emoji">${item.emoji}</span>`;
}

// ---------- Pip, la mascota ----------
export function pip(mood = 'idle', size = 120) {
  const eyes = mood === 'happy'
    ? '<path d="M37 54q9-10 18 0M65 54q9-10 18 0" stroke="#1e293b" stroke-width="5" fill="none" stroke-linecap="round"/>'
    : `<circle cx="46" cy="54" r="13" fill="#fff"/><circle cx="74" cy="54" r="13" fill="#fff"/>
       <circle cx="48" cy="56" r="6.5" fill="#1e293b"/><circle cx="76" cy="56" r="6.5" fill="#1e293b"/>
       <circle cx="50" cy="53" r="2" fill="#fff"/><circle cx="78" cy="53" r="2" fill="#fff"/>
       ${mood === 'oops' ? '<path d="M35 36l18 6M85 36l-18 6" stroke="#0f3b37" stroke-width="4" stroke-linecap="round"/>' : ''}`;
  return `<svg class="pip pip-${mood}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
    <path d="M28 34 L34 8 L50 28 Z M92 34 L86 8 L70 28 Z" fill="#0f766e"/>
    <ellipse cx="60" cy="68" rx="44" ry="46" fill="#14b8a6"/>
    <ellipse cx="60" cy="84" rx="27" ry="24" fill="#ccfbf1"/>
    <path d="M48 80q4 4 8 0M64 80q4 4 8 0M56 92q4 4 8 0" stroke="#5eead4" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="18" cy="74" rx="8" ry="19" fill="#0d9488" transform="rotate(12 18 74)"/>
    <ellipse cx="102" cy="74" rx="8" ry="19" fill="#0d9488" transform="rotate(-12 102 74)"/>
    ${eyes}
    <path d="M54 65 L66 65 L60 75 Z" fill="#f59e0b"/>
    <path d="M44 113 l4-6 l4 6 M68 113 l4-6 l4 6" stroke="#f59e0b" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`;
}
