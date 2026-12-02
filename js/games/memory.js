// Memoria: parejas iguales (los pequeños) o relacionadas (palabra-dibujo, operación-resultado…).
import { face, pip, shuffle } from '../core.js';

export default {
  id: 'memory', name: 'Memory', icon: '🃏',
  start(ctx) {
    const n = [3, 4, 4, 5, 5, 6, 6, 6, 6][ctx.d] ?? 6;
    const pairs = ctx.topic.pairs(ctx.d, n);
    const cards = shuffle(pairs.flatMap(p => [
      { key: p.key, item: p.a, mode: p.ma || 'emoji' },
      { key: p.key, item: p.b, mode: p.mb || 'emoji' },
    ]));
    let open = [], found = 0, mistakes = 0, busy = false;

    ctx.stage.innerHTML = `
      <div class="prompt small">${pip('idle', 64)}<div class="bubble">Find the pairs!</div></div>
      <div class="memory c${cards.length}">${cards.map((c, i) => `
        <button class="card" data-i="${i}" aria-label="carta"><span class="back">?</span><span class="front ${c.mode !== 'emoji' ? 'txt' : ''}">${face(c.item, c.mode)}</span></button>`).join('')}</div>`;
    ctx.progress(0);
    ctx.say('Find the pairs!');
    ctx.speakText = () => 'Find the pairs!';

    ctx.on(ctx.stage, 'click', async e => {
      const el = e.target.closest('.card');
      if (!el || busy || el.classList.contains('up')) return;
      const c = cards[+el.dataset.i];
      el.classList.add('up'); ctx.sfx.pop(); ctx.say(c.item.en);
      open.push(el);
      if (open.length < 2) return;
      busy = true;
      const [a, b] = open; open = [];
      if (cards[+a.dataset.i].key === cards[+b.dataset.i].key) {
        await ctx.wait(500);
        a.classList.add('done'); b.classList.add('done');
        ctx.sfx.good(); ctx.mood('happy'); ctx.track(cards[+a.dataset.i].key, true);
        found++; ctx.progress(found / pairs.length);
        busy = false;
        if (found === pairs.length) { await ctx.wait(700); ctx.finish(mistakes <= n ? 1 : mistakes <= n * 2 ? 0.7 : 0.4); }
      } else {
        mistakes++;
        await ctx.wait(1100);
        a.classList.remove('up'); b.classList.remove('up'); ctx.mood('idle');
        busy = false;
      }
    });
  },
};
