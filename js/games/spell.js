// Deletrear: mira el dibujo, escucha la palabra y toca las letras en orden.
import { pip, shuffle, pick, esc } from '../core.js';
import { scoreFrom } from './common.js';

const ABC = 'abcdefghijklmnopqrstuvwxyz';

export default {
  id: 'spell', name: 'Spell it', icon: '🔤',
  start(ctx) {
    const rounds = ctx.d < 3 ? 3 : 4;
    const extra = ctx.d < 4 ? 0 : ctx.d < 6 ? 2 : 3;
    const ghost = ctx.d <= 1;
    let round = 0, mistakes = 0, letters = 0, w, pos, locked, used = new Set();

    function next() {
      if (round >= rounds) return ctx.finish(scoreFrom(mistakes, letters * 0.6));
      let g = 0; do { w = ctx.topic.word(ctx.d); } while (used.has(w.id) && g++ < 20);
      used.add(w.id);
      const word = w.en.toLowerCase();
      letters += word.length; pos = 0; locked = false;
      const tiles = shuffle([...word.split(''), ...Array.from({ length: extra }, () => pick(ABC.split('').filter(c => !word.includes(c))))]);
      ctx.stage.innerHTML = `
        <div class="prompt small">${pip('idle', 64)}<button class="speak" data-speak aria-label="Escuchar">🔊</button></div>
        <div class="bigitem">${w.color ? `<span class="swatch" style="background:${w.color}"></span>` : `<span class="emoji">${w.emoji}</span>`}</div>
        <div class="word">${word.split('').map((c, k) => `<span class="ltr ${ghost ? 'ghost' : ''}" data-k="${k}">${ghost ? c : ''}</span>`).join('')}</div>
        <div class="tiles">${tiles.map((c, k) => `<button class="tile" data-c="${c}" data-k="${k}">${c}</button>`).join('')}</div>`;
      ctx.progress(round / rounds);
      ctx.say(`${w.en}. Spell ${w.en}.`);
    }
    ctx.speakText = () => w?.en;

    ctx.on(ctx.stage, 'click', async e => {
      const b = e.target.closest('.tile');
      if (!b || b.disabled || locked) return;
      const word = w.en.toLowerCase();
      if (b.dataset.c === word[pos]) {
        const s = ctx.stage.querySelector(`.ltr[data-k="${pos}"]`);
        s.textContent = word[pos]; s.classList.remove('ghost'); s.classList.add('on');
        b.disabled = true; ctx.sfx.pop(); ctx.say(word[pos]);
        pos++;
        if (pos === word.length) {
          locked = true; ctx.sfx.good(); ctx.mood('happy'); ctx.track(w.id, true);
          await ctx.wait(500); ctx.say(`${w.en}! ${esc(word.split('').join(', '))}`);
          round++;
          await ctx.wait(1400 + word.length * 350);
          if (ctx.alive()) next();
        }
      } else {
        mistakes++; ctx.track(w.id, false);
        b.classList.add('wrong'); ctx.sfx.bad(); ctx.mood('oops');
        await ctx.wait(450);
        b.classList.remove('wrong'); ctx.mood('idle');
      }
    });
    next();
  },
};
