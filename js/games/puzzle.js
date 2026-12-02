// Puzzle deslizante: ordena las piezas para descubrir el dibujo y aprende su nombre.
import { pick, esc } from '../core.js';

export default {
  id: 'puzzle', name: 'Slide puzzle', icon: '🧩',
  start(ctx) {
    const n = ctx.d < 2 ? 2 : ctx.d < 6 ? 3 : 4;
    const count = n === 2 ? 3 : n === 3 ? 2 : 1;
    const good = { 2: 12, 3: 70, 4: 180 }[n];
    let done = 0, scoreSum = 0, cells, empty, moves, item, size, locked, usedIds = new Set();

    function shuffleBoard() {
      // Paseo aleatorio desde la solución (siempre resoluble). En 2×2 el paseo es un ciclo de 12,
      // así que se usa un número de pasos aleatorio y se repite hasta que quede desordenado.
      do {
        cells = [...Array(n * n).keys()];
        empty = n * n - 1;
        let prev = -1;
        const steps = n * n * 10 + 1 + Math.floor(Math.random() * 11);
        for (let s = 0; s < steps; s++) {
          const p = pick(neighbors(empty).filter(q => q !== prev));
          [cells[empty], cells[p]] = [cells[p], cells[empty]];
          prev = empty; empty = p;
        }
      } while (cells.every((v, i) => v === i));
    }
    const neighbors = i => { const r = Math.floor(i / n), c = i % n, o = []; if (r) o.push(i - n); if (r < n - 1) o.push(i + n); if (c) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };

    function render() {
      const t = size / n;
      ctx.stage.querySelector('.board').innerHTML = cells.map((v, i) => {
        if (v === n * n - 1 && !locked) return '';
        const r = Math.floor(i / n), c = i % n, vr = Math.floor(v / n), vc = v % n;
        return `<button class="ptile" data-i="${i}" style="width:${t}px;height:${t}px;left:${c * t}px;top:${r * t}px">
          <span class="pimg" style="width:${size}px;height:${size}px;font-size:${size * 0.78}px;line-height:${size}px;left:${-vc * t}px;top:${-vr * t}px">${item.emoji}</span>
          ${ctx.d >= 3 && !locked ? `<i>${v + 1}</i>` : ''}</button>`;
      }).join('');
    }

    function next() {
      if (done >= count) return ctx.finish(scoreSum / count);
      const pool = ctx.topic.items(ctx.d).filter(i => i.emoji && !usedIds.has(i.id));
      item = pick(pool.length ? pool : ctx.topic.items(ctx.d).filter(i => i.emoji));
      usedIds.add(item.id);
      moves = 0; locked = false;
      size = Math.min(ctx.stage.clientWidth - 24, 420, window.innerHeight * 0.55);
      ctx.stage.innerHTML = `
        <div class="pz-top"><button class="speak sm" data-speak aria-label="Escuchar">🔊</button><span class="pz-moves">Moves: 0</span><button class="chip" data-peek>👀 Peek</button></div>
        <div class="board" style="width:${size}px;height:${size}px"></div>
        <div class="pz-name"></div>`;
      shuffleBoard(); render();
      ctx.progress(done / count);
      ctx.say('Slide the pieces! What is the picture?');
    }
    ctx.speakText = () => 'Slide the pieces to make the picture.';

    ctx.on(ctx.stage, 'click', async e => {
      if (e.target.closest('[data-peek]') && !locked) {
        const b = ctx.stage.querySelector('.board');
        b.classList.add('peek'); b.dataset.emoji = item.emoji; b.style.setProperty('--fs', `${size * 0.78}px`);
        ctx.later(() => b.classList.remove('peek'), 1500);
        return;
      }
      const tEl = e.target.closest('.ptile');
      if (!tEl || locked) return;
      const i = +tEl.dataset.i;
      if (!neighbors(i).includes(empty)) { ctx.sfx.tick(); return; }
      [cells[empty], cells[i]] = [cells[i], cells[empty]];
      empty = i; moves++;
      ctx.sfx.pop();
      ctx.stage.querySelector('.pz-moves').textContent = `Moves: ${moves}`;
      if (cells.every((v, k) => v === k)) {
        locked = true; render();
        ctx.stage.querySelector('.board').classList.add('solved');
        ctx.stage.querySelector('.pz-name').innerHTML = `<b>${esc(item.en)}</b>`;
        ctx.sfx.win(); ctx.mood('happy'); ctx.track(item.id, true);
        ctx.say(`Well done! It’s ${/^[aeiou]/.test(item.en) ? 'an' : 'a'} ${item.en}!`);
        scoreSum += moves <= good ? 1 : moves <= good * 2 ? 0.75 : 0.5;
        done++;
        await ctx.wait(2600);
        if (ctx.alive()) next();
      } else render();
    });
    next();
  },
};
