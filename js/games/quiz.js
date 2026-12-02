// Escucha / lee la pregunta y toca la respuesta. También sirve para "¿cuál es diferente?" (via: 'oddone').
import { promptBar, optionButtons, scoreFrom } from './common.js';

export default {
  id: 'quiz', name: 'Quiz', icon: '❓',
  start(ctx) {
    const rounds = ctx.d < 2 ? 5 : ctx.d < 5 ? 6 : 8;
    const via = ctx.act.via || 'choice';
    let r = 0, mistakes = 0, q = null, locked = false;

    const dots = q => {
      if (!q.dots || !q.expr) return '';
      const g = n => `<span class="dotgroup">${q.dots.repeat(n)}</span>`;
      return `<div class="dots">${g(q.expr.a)}<b>${q.expr.op}</b>${g(q.expr.b)}</div>`;
    };

    function next() {
      if (r >= rounds) return ctx.finish(scoreFrom(mistakes, rounds * 1.5));
      ctx.progress(r / rounds);
      q = ctx.topic[via](ctx.d);
      ctx.stage.innerHTML = promptBar(ctx, q) + dots(q) + optionButtons(q.options, q.show || 'emoji');
      locked = false;
      ctx.say(q.say);
    }
    ctx.speakText = () => q?.say;

    ctx.on(ctx.stage, 'click', async e => {
      const b = e.target.closest('.opt');
      if (!b || b.disabled || locked) return;
      const o = q.options[+b.dataset.i];
      if (o.id === q.answer.id) {
        locked = true;
        b.classList.add('right'); ctx.sfx.good(); ctx.mood('happy'); ctx.track(q.track || o.id, true);
        ctx.say(q.why || o.en);
        r++;
        await ctx.wait(q.why ? 2300 : 1200);
        if (ctx.alive()) next();
      } else {
        mistakes++;
        b.classList.add('wrong'); b.disabled = true; ctx.sfx.bad(); ctx.mood('oops'); ctx.track(q.track || q.answer.id, false);
        await ctx.wait(700);
        if (ctx.alive()) { ctx.mood('idle'); ctx.say(q.say); }
      }
    });
    next();
  },
};
