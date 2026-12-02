// Clasificar: aparece un elemento y se toca la cesta correcta (tocar y colocar, sin arrastrar).
import { face, pip, esc } from '../core.js';
import { scoreFrom } from './common.js';

export default {
  id: 'sort', name: 'Sort it', icon: '🧺',
  start(ctx) {
    const data = ctx.topic.sort(ctx.d);
    const items = data.items;
    let i = 0, mistakes = 0, locked = false;
    const mode = ctx.reading ? 'both' : 'emoji';

    ctx.stage.innerHTML = `
      <div class="prompt small">${pip('idle', 64)}<button class="speak" data-speak aria-label="Escuchar">🔊</button>${ctx.reading ? `<div class="ptext">${esc(data.say)}</div>` : ''}</div>
      <div class="sort-item"></div>
      <div class="baskets n${data.groups.length}">${data.groups.map((g, k) =>
        `<button class="basket" data-k="${k}"><span class="emoji">${g.emoji}</span><span class="label">${esc(g.en)}</span><span class="pile"></span></button>`).join('')}</div>`;
    const slot = ctx.stage.querySelector('.sort-item');

    function show() {
      if (i >= items.length) return ctx.finish(scoreFrom(mistakes, items.length * 1.2));
      ctx.progress(i / items.length);
      slot.innerHTML = `<div class="sort-card">${face(items[i], mode)}</div>`;
      locked = false;
      ctx.say(items[i].en);
    }
    ctx.speakText = () => (i < items.length ? items[i].en : data.say);

    ctx.on(ctx.stage, 'click', async e => {
      const b = e.target.closest('.basket');
      if (!b || locked || i >= items.length) return;
      const g = data.groups[+b.dataset.k], it = items[i];
      if (g.id === it.g) {
        locked = true;
        ctx.sfx.good(); ctx.mood('happy'); ctx.track(it.id, true);
        b.querySelector('.pile').insertAdjacentHTML('beforeend', `<span>${it.emoji || '•'}</span>`);
        b.classList.add('right'); slot.firstElementChild?.classList.add('fly');
        await ctx.wait(650);
        b.classList.remove('right');
        i++; if (ctx.alive()) show();
      } else {
        mistakes++;
        b.classList.add('wrong'); ctx.sfx.bad(); ctx.mood('oops'); ctx.track(it.id, false);
        await ctx.wait(450);
        b.classList.remove('wrong'); ctx.mood('idle');
      }
    });
    ctx.say(data.say);
    ctx.later(show, 1800);
  },
};
