import { face, pip, esc } from '../core.js';

// Cabecera de pregunta: Pip + altavoz + texto (si el niño ya lee o es una operación) + elemento grande opcional.
export function promptBar(ctx, q = {}, size = 80) {
  const showText = q.prompt && (ctx.reading || q.expr || q.forceText);
  const text = showText ? `<div class="ptext">${esc(q.prompt)}</div>` : '';
  const big = q.big ? `<div class="bigitem">${face(q.big, q.bigMode || (ctx.reading ? 'both' : 'emoji'))}</div>` : '';
  return `<div class="prompt">${pip('idle', size)}<button class="speak" data-speak aria-label="Escuchar otra vez">🔊</button>${text}</div>${big}`;
}

export function optionButtons(options, mode = 'emoji', cls = '') {
  const wide = mode !== 'emoji' ? ' wide' : '';
  return `<div class="options n${options.length} ${cls}">${options.map((o, i) =>
    `<button class="opt${wide}" data-i="${i}" aria-label="${esc(o.text ?? o.en)}">${face(o, mode)}</button>`).join('')}</div>`;
}

// Puntuación 0..1 a partir de fallos.
export const scoreFrom = (mistakes, size) => Math.max(0, 1 - mistakes / Math.max(1, size));
