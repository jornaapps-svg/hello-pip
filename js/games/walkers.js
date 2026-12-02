// "Duck bridge" (inspirado en el género de Lemmings): los patitos caminan solos hacia casa.
// Cada respuesta correcta construye un puente sobre un hueco. Toca un patito para que se pare
// y haga de barrera (los demás se dan la vuelta); tócalo otra vez para que siga andando.
import { face, esc } from '../core.js';

export default {
  id: 'walkers', name: 'Duck bridge', icon: '🐥',
  start(ctx) {
    const d = ctx.d;
    const total = 6 + Math.min(4, Math.floor(d / 2));
    const nGaps = d < 2 ? 2 : d < 5 ? 3 : 4;
    const speed = 0.045 + d * 0.006;            // fracción de pista por segundo
    const spawnEvery = Math.max(1.4, 2.6 - d * 0.12);
    const GAP_W = 0.075;
    const gaps = Array.from({ length: nGaps }, (_, i) => ({ x: 0.24 + i * (0.6 / Math.max(1, nGaps - 1)) - (nGaps === 1 ? 0 : 0), solved: false }));
    const ducks = [];
    let spawned = 0, saved = 0, lost = 0, t = 0, nextSpawn = 3.2, q = null, ended = false, mistakes = 0;

    ctx.stage.innerHTML = `
      <div class="wk-hud"><span>🏠 <b class="wk-saved">0</b>/${total}</span><span>💧 <b class="wk-lost">0</b></span></div>
      <div class="wk-world">
        <div class="wk-sky"></div>
        <div class="wk-ground"></div>
        ${gaps.map((g, i) => `<div class="wk-gap" data-g="${i}" style="left:${g.x * 100}%;width:${GAP_W * 100}%"></div>`).join('')}
        <div class="wk-start">🪺</div><div class="wk-home">🏠</div>
        <div class="wk-ducks"></div>
      </div>
      <div class="wk-panel"></div>`;
    const world = ctx.stage.querySelector('.wk-world');
    const layer = ctx.stage.querySelector('.wk-ducks');
    const panel = ctx.stage.querySelector('.wk-panel');

    const activeGap = () => gaps.findIndex(g => !g.solved);

    function ask() {
      const gi = activeGap();
      ctx.stage.querySelectorAll('.wk-gap').forEach((el, i) => el.classList.toggle('active', i === gi));
      if (gi < 0) { panel.innerHTML = '<div class="wk-done">All bridges built! 🎉</div>'; q = null; ducks.forEach(k => { if (k.state === 'block') { k.state = 'walk'; k.el.classList.remove('block'); } }); return; }
      q = ctx.topic.choice(d);
      const mode = q.show || 'emoji';
      const showText = q.prompt && (ctx.reading || q.expr);
      panel.innerHTML = `
        <div class="wk-q"><button class="speak sm" data-speak aria-label="Escuchar">🔊</button>
          ${q.big ? `<span class="wk-big">${face(q.big, 'emoji')}</span>` : ''}${showText ? `<b>${esc(q.prompt)}</b>` : ''}</div>
        <div class="wk-opts">${q.options.map((o, i) => `<button class="opt sm${mode !== 'emoji' ? ' wide' : ''}" data-i="${i}">${face(o, mode)}</button>`).join('')}</div>`;
      ctx.say(q.say);
    }
    ctx.speakText = () => q?.say || 'Help the ducklings get home!';

    ctx.on(panel, 'click', e => {
      const b = e.target.closest('.opt');
      if (!b || b.disabled || !q) return;
      const o = q.options[+b.dataset.i];
      if (o.id === q.answer.id) {
        const gi = activeGap();
        gaps[gi].solved = true;
        ctx.stage.querySelector(`.wk-gap[data-g="${gi}"]`).classList.add('bridge');
        ctx.sfx.good(); ctx.track(q.track || o.id, true); ctx.say(o.en);
        q = null;
        ctx.later(ask, 900);
      } else {
        mistakes++;
        b.disabled = true; b.classList.add('wrong'); ctx.sfx.bad(); ctx.track(q.track || q.answer.id, false);
      }
    });

    ctx.on(layer, 'pointerdown', e => {
      const el = e.target.closest('.duck');
      if (!el) return;
      const k = ducks.find(x => x.el === el);
      if (!k || k.state === 'fall' || k.state === 'home') return;
      const canBlock = k.x > 0.14 && gaps.some(g => !g.solved) && !gaps.some(g => !g.solved && k.x > g.x - 0.02 && k.x < g.x + GAP_W + 0.02);
      if (k.state === 'walk' && canBlock) { k.state = 'block'; el.classList.add('block'); ctx.sfx.tick(); ctx.say('Stop!'); }
      else if (k.state === 'block') { k.state = 'walk'; el.classList.remove('block'); ctx.sfx.tick(); ctx.say('Go!'); }
    });

    function spawn() {
      const el = document.createElement('div');
      el.className = 'duck'; el.textContent = '🐥';
      layer.appendChild(el);
      ducks.push({ x: 0.04, dir: 1, state: 'walk', el });
      spawned++;
    }

    function hud() {
      ctx.stage.querySelector('.wk-saved').textContent = saved;
      ctx.stage.querySelector('.wk-lost').textContent = lost;
      ctx.progress((saved + lost) / total);
    }

    ctx.loop(dt => {
      if (ended) return false;
      t += dt;
      if (spawned < total && t >= nextSpawn) { spawn(); nextSpawn = t + spawnEvery; }
      if (gaps.every(g => g.solved)) ducks.forEach(k => { if (k.state === 'block') { k.state = 'walk'; k.el.classList.remove('block'); } });
      const blockers = ducks.filter(k => k.state === 'block');
      for (const k of ducks) {
        if (k.state !== 'walk') continue;
        let nx = k.x + k.dir * speed * dt;
        for (const b of blockers) {
          if (k.dir > 0 && k.x < b.x && nx >= b.x - 0.035) { k.dir = -1; nx = b.x - 0.036; }
          else if (k.dir < 0 && k.x > b.x && nx <= b.x + 0.035) { k.dir = 1; nx = b.x + 0.036; }
        }
        if (nx < 0.03) { nx = 0.03; k.dir = 1; }
        k.x = nx;
        const g = gaps.find(g => !g.solved && k.x > g.x + 0.01 && k.x < g.x + GAP_W - 0.01);
        if (g) {
          k.state = 'fall'; k.el.classList.add('fall'); lost++; ctx.sfx.fall(); hud();
          const el = k.el; ctx.later(() => el.remove(), 900);
        } else if (k.x >= 0.93) {
          k.state = 'home'; k.el.classList.add('home'); saved++; ctx.sfx.good(); hud();
          const el = k.el; ctx.later(() => el.remove(), 500);
        }
        k.el.style.left = `${k.x * 100}%`;
        k.el.classList.toggle('left', k.dir < 0);
      }
      if (spawned === total && ducks.every(k => k.state === 'fall' || k.state === 'home')) {
        ended = true;
        const score = saved / total - Math.min(0.2, mistakes * 0.03);
        ctx.later(() => ctx.finish(score), 900);
        return false;
      }
      return true;
    });

    ctx.say('Help the ducklings get home! Answer to build the bridges. Tap a duckling to stop it.');
    ctx.later(ask, 3200);
    void world;
  },
};
