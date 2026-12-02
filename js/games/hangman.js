// "Balloon rescue" (tipo ahorcado, versión amable): adivina la palabra antes de que exploten los globos de Pip.
import { pip, esc } from '../core.js';

const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');

export default {
  id: 'hangman', name: 'Balloon rescue', icon: '🎈',
  start(ctx) {
    const rounds = ctx.d < 6 ? 3 : 4;
    const maxLives = ctx.d < 4 ? 7 : 6;
    let round = 0, score = 0, w, word, found, lives, locked, used = new Set();

    function draw() {
      ctx.stage.querySelector('.balloons').innerHTML =
        Array.from({ length: maxLives }, (_, k) => `<span class="${k < lives ? '' : 'popped'}">🎈</span>`).join('');
      ctx.stage.querySelector('.word').innerHTML = word.split('').map(c =>
        `<span class="ltr ${found.has(c) ? 'on' : ''}">${found.has(c) ? c : ''}</span>`).join('');
    }

    function next() {
      if (round >= rounds) return ctx.finish(score / rounds);
      let g = 0; do { w = ctx.topic.word(Math.max(ctx.d, 2)); } while (used.has(w.id) && g++ < 20);
      used.add(w.id);
      word = w.en.toLowerCase(); found = new Set(); lives = maxLives; locked = false;
      const hint = ctx.d < 5
        ? `<span class="emoji">${w.emoji || ''}</span>`
        : `<span class="hint">Pista: <b>${esc(w.es || '?')}</b></span>`;
      ctx.stage.innerHTML = `
        <div class="hang">
          <div class="balloons"></div>
          <div class="hang-pip">${pip('idle', 78)}</div>
          <div class="hang-hint">${hint}<button class="speak sm" data-speak aria-label="Escuchar">🔊</button></div>
        </div>
        <div class="word"></div>
        <div class="keyboard">${ABC.map(c => `<button class="key" data-c="${c}">${c}</button>`).join('')}</div>`;
      draw();
      ctx.progress(round / rounds);
      ctx.say(ctx.d < 5 ? `What is this word? It has ${word.length} letters.` : `Guess the word! It has ${word.length} letters.`);
    }
    ctx.speakText = () => `It has ${word.length} letters.`;

    ctx.on(ctx.stage, 'click', async e => {
      const b = e.target.closest('.key');
      if (!b || b.disabled || locked) return;
      const c = b.dataset.c;
      b.disabled = true;
      if (word.includes(c)) {
        found.add(c); b.classList.add('hit'); ctx.sfx.good(); ctx.say(c);
      } else {
        lives--; b.classList.add('miss'); ctx.sfx.pop(); ctx.mood('oops');
        ctx.later(() => ctx.mood('idle'), 600);
      }
      draw();
      const won = word.split('').every(x => found.has(x));
      if (won || lives <= 0) {
        locked = true;
        if (won) { score += 0.55 + 0.45 * (lives / maxLives); ctx.sfx.win(); ctx.mood('happy'); ctx.track(w.id, true); ctx.say(`Yes! ${w.en}!`); }
        else { word.split('').forEach(x => found.add(x)); draw(); ctx.sfx.bad(); ctx.track(w.id, false); ctx.say(`Oh no! The word was ${w.en}.`); }
        round++;
        await ctx.wait(2600);
        if (ctx.alive()) next();
      }
    });
    next();
  },
};
