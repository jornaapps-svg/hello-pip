// Unir con flechas: toca un elemento de la izquierda y su pareja de la derecha.
import { face, pip, shuffle } from '../core.js';
import { scoreFrom } from './common.js';

export default {
  id: 'match', name: 'Match it', icon: '🔗',
  start(ctx) {
    const n = ctx.d < 3 ? 3 : ctx.d < 6 ? 4 : 5;
    const rounds = 2;
    let round = 0, mistakes = 0, pairs, right, sel = null, done = 0;

    function next() {
      if (round >= rounds) return ctx.finish(scoreFrom(mistakes, n * rounds));
      pairs = ctx.topic.pairs(ctx.d, n);
      right = shuffle(pairs.map((p, i) => ({ p, i })));
      sel = null; done = 0;
      ctx.stage.innerHTML = `
        <div class="prompt small">${pip('idle', 64)}<button class="speak" data-speak aria-label="Escuchar">🔊</button><div class="bubble">Match them!</div></div>
        <div class="match">
          <div class="col">${pairs.map((p, i) => `<button class="mitem" data-side="a" data-i="${i}">${face(p.a, p.ma || 'both')}</button>`).join('')}</div>
          <div class="col">${right.map(({ p, i }) => `<button class="mitem" data-side="b" data-i="${i}">${face(p.b, p.mb || 'both')}</button>`).join('')}</div>
        </div>`;
      ctx.say('Match them!');
    }
    ctx.speakText = () => 'Match them!';

    ctx.on(ctx.stage, 'click', async e => {
      const b = e.target.closest('.mitem');
      if (!b || b.disabled) return;
      const p = pairs[+b.dataset.i];
      ctx.say((b.dataset.side === 'a' ? p.a : p.b).en);
      if (!sel || sel.dataset.side === b.dataset.side) {
        sel?.classList.remove('sel');
        sel = b; b.classList.add('sel'); ctx.sfx.pop();
        return;
      }
      if (sel.dataset.i === b.dataset.i) {
        const c = 'm' + (done % 6);
        [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('done', c); x.disabled = true; });
        ctx.sfx.good(); ctx.mood('happy'); ctx.track(p.key, true);
        sel = null; done++;
        ctx.progress((round + done / n) / rounds);
        if (done === n) { round++; await ctx.wait(1000); if (ctx.alive()) next(); }
      } else {
        mistakes++;
        b.classList.add('wrong'); ctx.sfx.bad(); ctx.mood('oops');
        const s = sel; sel = null;
        await ctx.wait(450);
        b.classList.remove('wrong'); s.classList.remove('sel');
      }
    });
    next();
  },
};
