// ¿Verdadero o falso? Se oye (y se lee) una frase y se responde con ✔ o ✖.
import { pip, esc } from '../core.js';

export default {
  id: 'truefalse', name: 'True or false', icon: '⚖️',
  start(ctx) {
    const rounds = ctx.d < 3 ? 6 : 8;
    let r = 0, ok = 0, f = null, locked = false;

    function next() {
      if (r >= rounds) return ctx.finish(ok / rounds);
      ctx.progress(r / rounds);
      f = ctx.topic.facts(ctx.d);
      ctx.stage.innerHTML = `
        <div class="prompt">${pip('idle', 80)}<button class="speak" data-speak aria-label="Escuchar otra vez">🔊</button></div>
        <div class="fact">${f.emoji ? `<span class="emoji">${f.emoji}</span>` : ''}<p>${esc(f.s)}</p></div>
        <div class="tf">
          <button class="opt tf-yes" data-v="1" aria-label="True">✔<small>True</small></button>
          <button class="opt tf-no" data-v="0" aria-label="False">✖<small>False</small></button>
        </div>
        <div class="feedback"></div>`;
      locked = false;
      ctx.say(f.say || f.s);
    }
    ctx.speakText = () => f?.say || f?.s;

    ctx.on(ctx.stage, 'click', async e => {
      const b = e.target.closest('[data-v]');
      if (!b || locked) return;
      locked = true;
      const right = (b.dataset.v === '1') === f.a;
      const truth = f.a ? f.s : (f.fix || 'That is false.');
      ctx.stage.querySelector('.feedback').innerHTML = f.a ? '' : `<p>✔ ${esc(truth)}</p>`;
      if (right) { ok++; b.classList.add('right'); ctx.sfx.good(); ctx.mood('happy'); ctx.say(`Yes! ${f.a ? 'True.' : 'False. ' + truth}`); }
      else { b.classList.add('wrong'); ctx.sfx.bad(); ctx.mood('oops'); ctx.say(`No. ${f.a ? 'It is true. ' + truth : 'It is false. ' + truth}`); }
      ctx.track('fact', right);
      r++;
      await ctx.wait(f.a && right ? 1500 : 3200);
      if (ctx.alive()) next();
    });
    next();
  },
};
