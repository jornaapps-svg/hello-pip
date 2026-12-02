// "Pip says": Pip dice una serie de palabras iluminando los botones; repítela en el mismo orden.
import { face, pip, sample, pick } from '../core.js';

export default {
  id: 'simon', name: 'Pip says', icon: '🎵',
  start(ctx) {
    const items = sample(ctx.topic.items(ctx.d).filter(i => i.emoji || i.color), 4);
    const target = Math.min(7, 3 + Math.floor(ctx.d / 2));
    let seq = [], pos = 0, lives = 3, playing = true;
    const gap = Math.max(650, 1100 - ctx.d * 60);

    ctx.stage.innerHTML = `
      <div class="prompt small">${pip('idle', 64)}<button class="speak" data-speak aria-label="Escuchar">🔊</button><div class="bubble">Listen and repeat!</div></div>
      <div class="simon">${items.map((it, i) => `<button class="pad p${i}" data-i="${i}">${face(it, ctx.reading ? 'both' : 'emoji')}</button>`).join('')}</div>
      <div class="simon-hud"><span class="lives"></span><span class="len"></span></div>`;
    const pads = [...ctx.stage.querySelectorAll('.pad')];
    const hud = () => {
      ctx.stage.querySelector('.lives').textContent = '❤️'.repeat(lives) + '🤍'.repeat(3 - lives);
      ctx.stage.querySelector('.len').textContent = `${seq.length}/${target}`;
      ctx.progress((seq.length - 1) / target);
    };
    const flash = (i, ms = 500) => { pads[i].classList.add('lit'); ctx.later(() => pads[i]?.classList.remove('lit'), ms); };

    async function play() {
      playing = true; pos = 0; hud();
      ctx.stage.querySelector('.simon').classList.add('busy');
      await ctx.wait(700);
      for (const i of seq) {
        if (!ctx.alive()) return;
        flash(i, gap * 0.7); ctx.say(items[i].en); ctx.sfx.tick();
        await ctx.wait(gap);
      }
      if (!ctx.alive()) return;
      ctx.stage.querySelector('.simon').classList.remove('busy');
      playing = false;
    }
    ctx.speakText = () => seq.map(i => items[i].en).join(', ');

    ctx.on(ctx.stage, 'click', async e => {
      const b = e.target.closest('.pad');
      if (!b || playing) return;
      const i = +b.dataset.i;
      flash(i, 300); ctx.say(items[i].en);
      if (i === seq[pos]) {
        pos++;
        if (pos === seq.length) {
          playing = true; ctx.sfx.good(); ctx.mood('happy'); ctx.track(items[i].id, true);
          if (seq.length >= target) { await ctx.wait(700); return ctx.finish(lives === 3 ? 1 : lives === 2 ? 0.75 : 0.55); }
          seq.push(pick([0, 1, 2, 3]));
          await ctx.wait(800); if (ctx.alive()) { ctx.mood('idle'); play(); }
        }
      } else {
        lives--; ctx.sfx.bad(); ctx.mood('oops'); ctx.track(items[seq[pos]].id, false);
        playing = true;
        if (lives <= 0) { await ctx.wait(800); return ctx.finish(0.3 + 0.4 * (seq.length - 1) / target); }
        await ctx.wait(900); if (ctx.alive()) { ctx.mood('idle'); ctx.say('Listen again!'); await ctx.wait(900); play(); }
      }
    });

    seq = ctx.d < 3 ? [pick([0, 1, 2, 3])] : [pick([0, 1, 2, 3]), pick([0, 1, 2, 3])];
    ctx.say('Listen and repeat!');
    ctx.later(play, 1200);
  },
};
