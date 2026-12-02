// Laberinto: lleva a Pip hasta el premio usando direcciones en inglés
// (up/down/left/right para los pequeños; north/south/east/west a partir de 9 años).
import { pick, shuffle } from '../core.js';

export default {
  id: 'maze', name: 'Maze', icon: '🧭',
  start(ctx) {
    const n = [4, 4, 5, 5, 6, 6, 7, 7, 8][ctx.d] ?? 8;
    const compass = ctx.d >= 5;
    const words = compass ? { up: 'north', down: 'south', left: 'west', right: 'east' } : { up: 'up', down: 'down', left: 'left', right: 'right' };
    const prizes = ['🍓', '🍪', '⭐', '🎁', '🍎', '🧁', '🏆'];
    const rounds = 2;
    let round = 0, scoreSum = 0, walls, pos, goal, moves, best, locked, prize;

    function build() {
      walls = Array.from({ length: n * n }, () => ({ u: 1, d: 1, l: 1, r: 1 }));
      const seen = new Set([0]), stack = [0];
      while (stack.length) {
        const c = stack[stack.length - 1], x = c % n, y = Math.floor(c / n);
        const nb = shuffle([[0, -1, 'u', 'd'], [0, 1, 'd', 'u'], [-1, 0, 'l', 'r'], [1, 0, 'r', 'l']])
          .map(([dx, dy, a, b]) => [x + dx, y + dy, a, b]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < n && ny < n && !seen.has(ny * n + nx));
        if (!nb.length) { stack.pop(); continue; }
        const [nx, ny, a, b] = nb[0], ni = ny * n + nx;
        walls[c][a] = 0; walls[ni][b] = 0; seen.add(ni); stack.push(ni);
      }
      // camino más corto (BFS)
      const dist = new Map([[0, 0]]), q = [0];
      while (q.length) { const c = q.shift(), x = c % n, y = Math.floor(c / n); for (const [k, dx, dy] of [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]]) { if (walls[c][k]) continue; const ni = (y + dy) * n + (x + dx); if (!dist.has(ni)) { dist.set(ni, dist.get(c) + 1); q.push(ni); } } }
      goal = n * n - 1; best = dist.get(goal);
    }

    function draw() {
      ctx.stage.querySelector('.maze').innerHTML = walls.map((w, i) => `<div class="mz ${w.u ? 'u' : ''} ${w.d ? 'd' : ''} ${w.l ? 'l' : ''} ${w.r ? 'r' : ''}">${i === pos ? '🦉' : i === goal ? prize : ''}</div>`).join('');
      ctx.stage.querySelector('.mz-moves').textContent = `Moves: ${moves}`;
    }

    function next() {
      if (round >= rounds) return ctx.finish(scoreSum / rounds);
      build(); pos = 0; moves = 0; locked = false; prize = pick(prizes);
      ctx.stage.innerHTML = `
        <div class="rulebar"><button class="speak sm" data-speak aria-label="Escuchar">🔊</button><b>Go to the ${prize}</b><span class="mz-moves"></span></div>
        <div class="maze" style="--n:${n}"></div>
        <div class="dpad words">
          <button class="btn" data-m="up">⬆️<small>${words.up}</small></button>
          <button class="btn" data-m="left">⬅️<small>${words.left}</small></button>
          <span class="compass">${compass ? '🧭' : '🦉'}</span>
          <button class="btn" data-m="right">➡️<small>${words.right}</small></button>
          <button class="btn" data-m="down">⬇️<small>${words.down}</small></button>
        </div>`;
      draw();
      ctx.progress(round / rounds);
      ctx.say(compass ? 'Find the way! Use north, south, east and west.' : 'Find the way! Use up, down, left and right.');
    }
    ctx.speakText = () => (compass ? 'North, south, east, west.' : 'Up, down, left, right.');

    async function move(m) {
      if (locked) return;
      const k = { up: 'u', down: 'd', left: 'l', right: 'r' }[m];
      ctx.say(words[m]);
      if (walls[pos][k]) { ctx.sfx.tick(); ctx.stage.querySelector('.maze').classList.add('bump'); ctx.later(() => ctx.stage.querySelector('.maze')?.classList.remove('bump'), 250); return; }
      pos += { u: -n, d: n, l: -1, r: 1 }[k]; moves++;
      ctx.sfx.pop(); draw();
      if (pos === goal) {
        locked = true; ctx.sfx.win(); ctx.mood('happy'); ctx.track('directions', true);
        scoreSum += moves <= best * 1.3 ? 1 : moves <= best * 2 ? 0.75 : 0.5;
        round++;
        await ctx.wait(1600);
        if (ctx.alive()) next();
      }
    }
    ctx.on(ctx.stage, 'click', e => { const b = e.target.closest('[data-m]'); if (b) move(b.dataset.m); });
    ctx.on(window, 'keydown', e => { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (m) { e.preventDefault(); move(m); } });
    next();
  },
};
