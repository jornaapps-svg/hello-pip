// "Number snake": guía a la serpiente para comer la siguiente ficha de la serie (contar de 2 en 2, alfabeto…).
import { esc, rnd, shuffle } from '../core.js';

export default {
  id: 'snake', name: 'Number snake', icon: '🐍',
  start(ctx) {
    const W = 8, H = 8, goal = 8;
    const tick = Math.max(0.26, 0.62 - ctx.d * 0.04);
    const ser = ctx.topic.series(ctx.d);
    const nDis = ctx.d < 3 ? 2 : 3;
    let body, dir, want, idx = 0, lives = 3, food = [], acc = 0, ended = false, paused = true, grow = 0;

    ctx.stage.innerHTML = `
      <div class="rulebar"><button class="speak sm" data-speak aria-label="Escuchar">🔊</button><b class="sn-seq"></b><span class="score"></span></div>
      <div class="snake-board" style="--w:${W};--h:${H}">${Array.from({ length: W * H }, (_, i) => `<div class="sc" data-i="${i}"></div>`).join('')}</div>
      <div class="dpad">
        <button class="btn" data-dir="0,-1" aria-label="Up">⬆️</button>
        <button class="btn" data-dir="-1,0" aria-label="Left">⬅️</button>
        <button class="btn go" data-go>▶</button>
        <button class="btn" data-dir="1,0" aria-label="Right">➡️</button>
        <button class="btn" data-dir="0,1" aria-label="Down">⬇️</button>
      </div>`;
    const cells = [...ctx.stage.querySelectorAll('.sc')];
    const at = (x, y) => y * W + x;

    function reset() { body = [[3, 4], [2, 4], [1, 4]]; dir = [1, 0]; want = [1, 0]; paused = true; ctx.stage.querySelector('[data-go]').classList.remove('hide'); }
    function placeFood() {
      const busy = new Set(body.map(([x, y]) => at(x, y)));
      const free = shuffle([...Array(W * H).keys()].filter(i => !busy.has(i) && Math.abs((i % W) - body[0][0]) + Math.abs(Math.floor(i / W) - body[0][1]) > 2));
      const correct = ser.list[idx];
      const vals = new Set([correct]);
      let g = 0; while (vals.size < nDis + 1 && g++ < 50) { const v = ser.distract(idx); if (v !== correct) vals.add(v); }
      food = [...vals].map((v, k) => ({ i: free[k], v, good: v === correct }));
    }
    function draw() {
      cells.forEach(c => { c.className = 'sc'; c.textContent = ''; });
      food.forEach(f => { cells[f.i].classList.add('food'); cells[f.i].textContent = f.v; });
      body.forEach(([x, y], k) => { const c = cells[at(x, y)]; c.classList.add(k ? 'body' : 'head'); if (!k) c.textContent = '🐍'; });
      const seen = ser.list.slice(Math.max(0, idx - 3), idx).join(', ');
      ctx.stage.querySelector('.sn-seq').textContent = idx === 0 ? ser.prompt : `${seen}, ?`;
      ctx.stage.querySelector('.score').textContent = '❤️'.repeat(lives) + '🤍'.repeat(3 - lives);
      ctx.progress(idx / goal);
    }
    function lose(msg) {
      lives--; ctx.sfx.bad(); ctx.mood?.('oops'); ctx.say(msg);
      if (lives <= 0) { ended = true; ctx.later(() => ctx.finish(0.25 + 0.5 * idx / goal), 900); return; }
      reset(); placeFood(); draw();
    }
    function step() {
      if ((want[0] !== -dir[0] || want[1] !== -dir[1])) dir = want;
      const [hx, hy] = body[0], nx = hx + dir[0], ny = hy + dir[1];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || body.some(([x, y]) => x === nx && y === ny)) return lose('Ouch! Try again.');
      body.unshift([nx, ny]);
      const f = food.find(f => f.i === at(nx, ny));
      if (f) {
        if (f.good) {
          ctx.sfx.good(); ctx.say(f.v); ctx.track('series', true);
          idx++; grow += 1;
          if (idx >= goal) { ended = true; draw(); ctx.later(() => ctx.finish(0.55 + 0.45 * lives / 3), 700); return; }
          placeFood();
        } else {
          ctx.track('series', false);
          food = food.filter(x => x !== f);
          body.shift();
          return lose(`Oops! Not ${f.v}. We need ${ser.list[idx]}.`);
        }
      }
      if (grow > 0) grow--; else body.pop();
      draw();
    }

    const setDir = (x, y) => { want = [x, y]; if (paused) { paused = false; ctx.stage.querySelector('[data-go]').classList.add('hide'); } };
    ctx.on(ctx.stage, 'click', e => {
      const b = e.target.closest('[data-dir]');
      if (b) { const [x, y] = b.dataset.dir.split(',').map(Number); setDir(x, y); }
      if (e.target.closest('[data-go]')) setDir(dir[0], dir[1]);
    });
    ctx.on(window, 'keydown', e => {
      const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (m) { e.preventDefault(); setDir(...m); }
    });
    let sx = 0, sy = 0;
    const board = ctx.stage.querySelector('.snake-board');
    ctx.on(board, 'touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    ctx.on(board, 'touchend', e => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      Math.abs(dx) > Math.abs(dy) ? setDir(Math.sign(dx), 0) : setDir(0, Math.sign(dy));
    });

    reset(); placeFood(); draw();
    ctx.speakText = () => ser.say;
    ctx.say(ser.say + ' Press play!');

    ctx.loop(dt => {
      if (ended) return false;
      if (paused) return true;
      acc += dt;
      if (acc >= tick) { acc = 0; step(); }
      return true;
    });
    void esc; void rnd;
  },
};
