// Contar: toca cada objeto para contarlo en voz alta y elige el número.
import { pip, pick, rnd, shuffle } from '../core.js';
import { numberWord } from '../content.js';
import { scoreFrom } from './common.js';

const ITEMS = ['🐥', '⭐', '🎈', '🐞', '🍓', '🐟', '🌼', '🍪', '🚗', '🐝', '🍎', '🦋'];

export default {
  id: 'count', name: 'Count', icon: '🖐️',
  start(ctx) {
    const max = ctx.topic.count(ctx.d).max;
    const rounds = 6;
    let r = 0, n = 0, last = 0, counted = 0, mistakes = 0, locked = false;

    function next() {
      if (r >= rounds) return ctx.finish(scoreFrom(mistakes, rounds * 1.5));
      ctx.progress(r / rounds);
      do { n = rnd(1, max); } while (n === last);
      last = n; counted = 0;
      const item = pick(ITEMS);
      const opts = new Set([n]);
      while (opts.size < 3) opts.add(Math.max(1, n + pick([-2, -1, 1, 2, 3])));
      ctx.stage.innerHTML = `
        <div class="prompt">${pip('idle', 80)}<button class="speak" data-speak aria-label="Escuchar">🔊</button></div>
        <div class="things">${Array.from({ length: n }, (_, i) => `<button class="thing" style="animation-delay:${i * 60}ms" aria-label="item">${item}</button>`).join('')}</div>
        <div class="options n3">${shuffle([...opts]).map(k => `<button class="opt num" data-n="${k}">${k}</button>`).join('')}</div>`;
      locked = false;
      ctx.say('How many?');
    }
    ctx.speakText = () => 'How many?';

    ctx.on(ctx.stage, 'click', async e => {
      const th = e.target.closest('.thing');
      if (th && !th.classList.contains('counted')) { th.classList.add('counted'); counted++; th.dataset.n = counted; ctx.say(numberWord(counted)); return; }
      const b = e.target.closest('.opt');
      if (!b || b.disabled || locked) return;
      const k = +b.dataset.n;
      if (k === n) {
        locked = true; b.classList.add('right'); ctx.sfx.good(); ctx.mood('happy'); ctx.say(numberWord(n) + '!'); ctx.track('count-' + n, true);
        r++; await ctx.wait(1200); if (ctx.alive()) next();
      } else {
        mistakes++; b.classList.add('wrong'); b.disabled = true; ctx.sfx.bad(); ctx.mood('oops'); ctx.track('count-' + n, false);
        ctx.say(`${numberWord(k)}? Let's count!`);
        await ctx.wait(1200); if (ctx.alive()) ctx.mood('idle');
      }
    });
    next();
  },
};
