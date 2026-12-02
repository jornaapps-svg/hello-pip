// Ordenar: toca las tarjetas en el orden correcto (ciclos de vida, días, planetas, números…).
import { face, shuffle, esc } from '../core.js';
import { promptBar, scoreFrom } from './common.js';

export default {
  id: 'sequence', name: 'In order', icon: '🔢',
  start(ctx) {
    const rounds = ctx.d < 3 ? 2 : 3;
    let round = 0, mistakes = 0, total = 0, data, pos, locked;
    const mode = ctx.reading ? 'both' : 'emoji';

    function next() {
      if (round >= rounds) return ctx.finish(scoreFrom(mistakes, total));
      data = ctx.topic.sequence(ctx.d);
      total += data.items.length;
      pos = 0; locked = false;
      const pool = shuffle(data.items.map((it, k) => ({ it, k })));
      ctx.stage.innerHTML = promptBar(ctx, { prompt: data.prompt, forceText: true }, 64) + `
        <div class="slots">${data.items.map((_, k) => `<div class="slot" data-k="${k}"><span class="n">${k + 1}</span></div>`).join('<span class="arrow">→</span>')}</div>
        <div class="pool">${pool.map(({ it, k }) => `<button class="scard" data-k="${k}" aria-label="${esc(it.en)}">${face(it, it.emoji ? mode : 'text')}</button>`).join('')}</div>`;
      ctx.say(data.say);
    }
    ctx.speakText = () => data?.say;

    ctx.on(ctx.stage, 'click', async e => {
      const b = e.target.closest('.scard');
      if (!b || b.disabled || locked) return;
      const k = +b.dataset.k, it = data.items[k];
      if (k === pos) {
        const slot = ctx.stage.querySelector(`.slot[data-k="${pos}"]`);
        slot.innerHTML = face(it, it.emoji ? mode : 'text'); slot.classList.add('filled');
        b.disabled = true; b.classList.add('used');
        ctx.sfx.pop(); ctx.say(it.en); ctx.track(it.id, true);
        pos++;
        ctx.progress((round + pos / data.items.length) / rounds);
        if (pos === data.items.length) {
          locked = true; ctx.sfx.good(); ctx.mood('happy');
          await ctx.wait(900); ctx.say(data.items.map(x => x.en).join(', '));
          round++;
          await ctx.wait(Math.min(5000, 900 + data.items.length * 650));
          if (ctx.alive()) next();
        }
      } else {
        mistakes++;
        b.classList.add('wrong'); ctx.sfx.bad(); ctx.mood('oops');
        await ctx.wait(450);
        b.classList.remove('wrong'); ctx.mood('idle');
      }
    });
    next();
  },
};
