// Tres juegos de acción que comparten "regla": burbujas, atrapar con la cesta y topos.
import { face, esc, rnd, pick } from '../core.js';

const show = it => (it.emoji || it.color ? face(it, 'emoji') : `<span class="label big">${esc(it.text ?? it.en)}</span>`);
const ruleBar = (ctx, rule) => `<div class="rulebar"><button class="speak sm" data-speak aria-label="Escuchar">🔊</button><b>${esc(rule.prompt)}</b><span class="score"></span></div>`;

export const bubbles = {
  id: 'bubbles', name: 'Bubble pop', icon: '🫧',
  start(ctx) {
    const rule = ctx.topic.rule(ctx.d);
    const goal = 8, rise = 0.11 + ctx.d * 0.012, every = Math.max(0.65, 1.35 - ctx.d * 0.07);
    let popped = 0, mistakes = 0, t = 0, next = 0.4, ended = false;
    const list = [];
    ctx.stage.innerHTML = ruleBar(ctx, rule) + '<div class="arena bubbles-arena"></div>';
    const arena = ctx.stage.querySelector('.arena');
    const score = () => { ctx.stage.querySelector('.score').textContent = `${popped}/${goal}`; ctx.progress(popped / goal); };
    score();
    ctx.speakText = () => rule.say;
    ctx.say(rule.say);

    ctx.on(arena, 'pointerdown', e => {
      const el = e.target.closest('.bubble-b');
      if (!el || el.classList.contains('gone')) return;
      const b = list.find(x => x.el === el);
      if (b.it.good) { popped++; el.classList.add('gone'); ctx.sfx.pop(); ctx.sfx.good(); ctx.say(b.it.en); ctx.track(b.it.id, true); score(); }
      else { mistakes++; el.classList.add('nope'); ctx.sfx.bad(); ctx.mood?.('oops'); ctx.track(b.it.id, false); ctx.later(() => el.classList.remove('nope'), 400); }
    });

    ctx.loop(dt => {
      if (ended) return false;
      t += dt;
      if (t >= next) {
        next = t + every;
        const it = rule.make();
        const el = document.createElement('button');
        el.className = 'bubble-b';
        el.innerHTML = show(it);
        el.style.left = `${rnd(4, 78)}%`;
        arena.appendChild(el);
        list.push({ el, it, y: 1.05 });
      }
      for (const b of list) {
        if (b.rm || !b.el.isConnected) continue;
        if (b.el.classList.contains('gone')) { b.rm = true; const el = b.el; ctx.later(() => el.remove(), 300); continue; }
        b.y -= rise * dt;
        b.el.style.top = `${b.y * 100}%`;
        if (b.y < -0.25) { b.rm = true; b.el.remove(); }
      }
      if (popped >= goal || t > 95) {
        ended = true;
        ctx.later(() => ctx.finish(Math.min(1, popped / goal) - Math.min(0.4, mistakes * 0.06)), 600);
        return false;
      }
      return true;
    });
  },
};

export const catcher = {
  id: 'catcher', name: 'Catch it', icon: '🧺',
  start(ctx) {
    const rule = ctx.topic.rule(ctx.d);
    const lanes = ctx.d < 3 ? 3 : 4, goal = 8, fall = 0.16 + ctx.d * 0.018, every = Math.max(0.9, 1.7 - ctx.d * 0.08);
    let lane = Math.floor(lanes / 2), caught = 0, lives = 3, t = 0, next = 1.2, ended = false;
    const drops = [];
    ctx.stage.innerHTML = ruleBar(ctx, rule) + `
      <div class="arena catch-arena" style="--lanes:${lanes}">
        <div class="basket-p">🧺</div>
      </div>
      <div class="lanes-ctl"><button class="btn" data-mv="-1" aria-label="Izquierda">⬅️</button><span class="lives"></span><button class="btn" data-mv="1" aria-label="Derecha">➡️</button></div>`;
    const arena = ctx.stage.querySelector('.arena'), basket = ctx.stage.querySelector('.basket-p');
    const place = () => { basket.style.left = `${((lane + 0.5) / lanes) * 100}%`; };
    const hud = () => { ctx.stage.querySelector('.score').textContent = `${caught}/${goal}`; ctx.stage.querySelector('.lives').textContent = '❤️'.repeat(lives) + '🤍'.repeat(3 - lives); ctx.progress(caught / goal); };
    place(); hud();
    ctx.speakText = () => rule.say;
    ctx.say(rule.say);

    const move = dir => { lane = Math.max(0, Math.min(lanes - 1, lane + dir)); place(); };
    ctx.on(ctx.stage, 'click', e => { const b = e.target.closest('[data-mv]'); if (b) move(+b.dataset.mv); });
    ctx.on(arena, 'pointerdown', e => { const r = arena.getBoundingClientRect(); lane = Math.max(0, Math.min(lanes - 1, Math.floor(((e.clientX - r.left) / r.width) * lanes))); place(); });
    ctx.on(window, 'keydown', e => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); });

    ctx.loop(dt => {
      if (ended) return false;
      t += dt;
      if (t >= next) {
        next = t + every;
        const it = rule.make(), l = rnd(0, lanes - 1);
        const el = document.createElement('div');
        el.className = 'drop'; el.innerHTML = show(it);
        el.style.left = `${((l + 0.5) / lanes) * 100}%`;
        arena.appendChild(el);
        drops.push({ el, it, l, y: -0.1, done: false });
      }
      for (const dr of drops) {
        if (dr.done) continue;
        dr.y += fall * dt;
        dr.el.style.top = `${dr.y * 100}%`;
        if (dr.y >= 0.78 && dr.y < 0.92 && dr.l === lane) {
          dr.done = true; dr.el.classList.add('caught');
          if (dr.it.good) { caught++; ctx.sfx.good(); ctx.say(dr.it.en); ctx.track(dr.it.id, true); }
          else { lives--; ctx.sfx.bad(); ctx.track(dr.it.id, false); basket.classList.add('shake'); ctx.later(() => basket.classList.remove('shake'), 400); }
          const el = dr.el; ctx.later(() => el.remove(), 300); hud();
        } else if (dr.y > 1.05) { dr.done = true; dr.el.remove(); }
      }
      if (caught >= goal || lives <= 0 || t > 100) {
        ended = true;
        ctx.later(() => ctx.finish(Math.min(1, caught / goal) * (0.6 + 0.4 * lives / 3)), 600);
        return false;
      }
      return true;
    });
  },
};

export const whack = {
  id: 'whack', name: 'Pop-up holes', icon: '🔨',
  start(ctx) {
    const rule = ctx.topic.rule(ctx.d);
    const holes = ctx.d < 3 ? 6 : 9, total = 18 + ctx.d * 2;
    const stay = Math.max(1.0, 2.1 - ctx.d * 0.12), every = Math.max(0.55, 1.0 - ctx.d * 0.05);
    let shown = 0, goodShown = 0, hits = 0, mistakes = 0, t = 0, next = 1.4, ended = false;
    const live = new Map();
    ctx.stage.innerHTML = ruleBar(ctx, rule) + `<div class="holes h${holes}">${Array.from({ length: holes }, (_, i) => `<button class="hole" data-h="${i}"><span class="mole"></span></button>`).join('')}</div>`;
    const holeEls = [...ctx.stage.querySelectorAll('.hole')];
    const hud = () => { ctx.stage.querySelector('.score').textContent = `⭐ ${hits}`; ctx.progress(shown / total); };
    hud();
    ctx.speakText = () => rule.say;
    ctx.say(rule.say);

    ctx.on(ctx.stage, 'pointerdown', e => {
      const h = e.target.closest('.hole');
      if (!h || !live.has(+h.dataset.h)) return;
      const m = live.get(+h.dataset.h);
      if (m.hit) return;
      m.hit = true;
      h.classList.add(m.it.good ? 'hit' : 'nope');
      if (m.it.good) { hits++; ctx.sfx.good(); ctx.say(m.it.en); ctx.track(m.it.id, true); }
      else { mistakes++; ctx.sfx.bad(); ctx.track(m.it.id, false); }
      m.until = Math.min(m.until, t + 0.35);
      hud();
    });

    ctx.loop(dt => {
      if (ended) return false;
      t += dt;
      for (const [i, m] of live) if (t >= m.until) { holeEls[i].classList.remove('up', 'hit', 'nope'); live.delete(i); }
      if (shown < total && t >= next) {
        const free = holeEls.map((_, i) => i).filter(i => !live.has(i));
        if (free.length) {
          const i = pick(free), it = rule.make();
          holeEls[i].querySelector('.mole').innerHTML = show(it);
          holeEls[i].classList.add('up');
          live.set(i, { it, until: t + stay, hit: false });
          shown++; if (it.good) goodShown++;
          hud();
        }
        next = t + every;
      }
      if (shown >= total && live.size === 0) {
        ended = true;
        ctx.later(() => ctx.finish(Math.min(1, hits / Math.max(1, goodShown * 0.8)) - Math.min(0.4, mistakes * 0.07)), 500);
        return false;
      }
      return true;
    });
  },
};
