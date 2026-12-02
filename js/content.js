// Banco de contenidos. Cada tema genera actividades según la dificultad d (0 = 4 años … 8 = 10 años avanzado).
// Formatos que devuelven los generadores:
//   choice(d)   → { say, prompt, big?, answer, options[], show, track }
//   pairs(d,n)  → [{ a, b, key, mb }]          (mb = cómo se muestra b: 'emoji' | 'text' | 'both')
//   sort(d)     → { say, groups[], items[] }   (cada item lleva g = id del grupo)
//   sequence(d) → { say, prompt, items[] }      (en orden correcto)
//   facts(d)    → { s, a, fix?, emoji? }
//   word(d)     → item con palabra para deletrear
//   rule(d)     → { say, prompt, make() → item con .good }
//   series(d)   → { say, prompt, list[], distract(i) }
//   items(d)    → lista de elementos (puzzles, simon)
import { shuffle, pick, sample, rnd, clamp } from './core.js';

const I = (en, emoji, es, t = 0, x = {}) => ({ id: x.id ?? en, en, emoji, es, t, ...x });
const L = rows => rows.map(r => I(...r));
const upTo = (list, d, min = 4) => { const r = list.filter(i => (i.t ?? 0) <= d); return r.length >= min ? r : list.slice().sort((a, b) => a.t - b.t).slice(0, min); };
const art = w => (/^[aeiou]/i.test(w) ? 'an' : 'a');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const nOpts = d => (d < 1 ? 3 : 4);
const fill = (tpl, it) => cap(tpl.replace('{A}', it.art === '' ? it.en : `${it.art ?? art(it.en)} ${it.en}`).replace('{w}', it.en));
// Concordancia sujeto-verbo para frases tipo "pumps blood" / "help you breathe".
const agree = (plural, phrase) => { const [v, ...rest] = phrase.split(' '); const verb = plural ? v.replace(/s$/, '') : (/s$/.test(v) ? v : v + 's'); return [verb, ...rest].join(' '); };

// ============================ VOCABULARIO (inglés) ============================
const V = {
  animals: L([
    ['cat', '🐱', 'gato', 0], ['dog', '🐶', 'perro', 0], ['cow', '🐮', 'vaca', 0], ['duck', '🦆', 'pato', 0],
    ['pig', '🐷', 'cerdo', 0], ['fish', '🐟', 'pez', 0], ['bird', '🐦', 'pájaro', 0], ['horse', '🐴', 'caballo', 1],
    ['sheep', '🐑', 'oveja', 1], ['frog', '🐸', 'rana', 1], ['lion', '🦁', 'león', 1], ['rabbit', '🐰', 'conejo', 1],
    ['bear', '🐻', 'oso', 1], ['mouse', '🐭', 'ratón', 1], ['chicken', '🐔', 'gallina', 1], ['monkey', '🐒', 'mono', 2],
    ['elephant', '🐘', 'elefante', 2], ['tiger', '🐯', 'tigre', 2], ['snake', '🐍', 'serpiente', 2], ['turtle', '🐢', 'tortuga', 2],
    ['bee', '🐝', 'abeja', 2], ['giraffe', '🦒', 'jirafa', 3], ['zebra', '🦓', 'cebra', 3], ['whale', '🐋', 'ballena', 3],
    ['shark', '🦈', 'tiburón', 3], ['penguin', '🐧', 'pingüino', 3], ['owl', '🦉', 'búho', 3], ['dolphin', '🐬', 'delfín', 3],
    ['butterfly', '🦋', 'mariposa', 3], ['spider', '🕷️', 'araña', 3], ['crocodile', '🐊', 'cocodrilo', 4], ['octopus', '🐙', 'pulpo', 4],
    ['kangaroo', '🦘', 'canguro', 4], ['camel', '🐪', 'camello', 4], ['squirrel', '🐿️', 'ardilla', 5], ['hedgehog', '🦔', 'erizo', 6],
  ]),
  colors: [
    I('red', '', 'rojo', 0, { color: '#ef4444' }), I('blue', '', 'azul', 0, { color: '#3b82f6' }),
    I('yellow', '', 'amarillo', 0, { color: '#facc15' }), I('green', '', 'verde', 0, { color: '#22c55e' }),
    I('orange', '', 'naranja', 1, { color: '#fb923c' }), I('purple', '', 'morado', 1, { color: '#a855f7' }),
    I('pink', '', 'rosa', 1, { color: '#f472b6' }), I('brown', '', 'marrón', 1, { color: '#92400e' }),
    I('black', '', 'negro', 2, { color: '#111827' }), I('white', '', 'blanco', 2, { color: '#ffffff' }),
    I('grey', '', 'gris', 3, { color: '#9ca3af' }),
  ],
  food: L([
    ['apple', '🍎', 'manzana', 0], ['banana', '🍌', 'plátano', 0], ['bread', '🍞', 'pan', 0], ['milk', '🥛', 'leche', 0],
    ['egg', '🥚', 'huevo', 0], ['cake', '🎂', 'tarta', 0], ['cheese', '🧀', 'queso', 1], ['carrot', '🥕', 'zanahoria', 1],
    ['grapes', '🍇', 'uvas', 1], ['pizza', '🍕', 'pizza', 1], ['strawberry', '🍓', 'fresa', 2], ['tomato', '🍅', 'tomate', 2],
    ['potato', '🥔', 'patata', 2], ['rice', '🍚', 'arroz', 2], ['lemon', '🍋', 'limón', 2], ['watermelon', '🍉', 'sandía', 3],
    ['pear', '🍐', 'pera', 2], ['sandwich', '🥪', 'bocadillo', 3], ['soup', '🍲', 'sopa', 3], ['broccoli', '🥦', 'brócoli', 3],
    ['cookie', '🍪', 'galleta', 3], ['honey', '🍯', 'miel', 3], ['pineapple', '🍍', 'piña', 4], ['cherries', '🍒', 'cerezas', 4],
    ['mushroom', '🍄', 'seta', 4], ['peach', '🍑', 'melocotón', 4],
  ]),
  body: L([
    ['eye', '👁️', 'ojo', 0], ['ear', '👂', 'oreja', 0], ['nose', '👃', 'nariz', 0], ['mouth', '👄', 'boca', 0],
    ['hand', '✋', 'mano', 0], ['foot', '🦶', 'pie', 1], ['leg', '🦵', 'pierna', 1], ['arm', '💪', 'brazo', 1],
    ['tooth', '🦷', 'diente', 1], ['tongue', '👅', 'lengua', 2], ['finger', '☝️', 'dedo', 2], ['brain', '🧠', 'cerebro', 4],
    ['heart', '🫀', 'corazón', 4], ['lungs', '🫁', 'pulmones', 4], ['bone', '🦴', 'hueso', 3],
  ]),
  clothes: L([
    ['T-shirt', '👕', 'camiseta', 1], ['trousers', '👖', 'pantalones', 1], ['dress', '👗', 'vestido', 1], ['shoes', '👟', 'zapatillas', 1],
    ['cap', '🧢', 'gorra', 1], ['socks', '🧦', 'calcetines', 1], ['coat', '🧥', 'abrigo', 2], ['scarf', '🧣', 'bufanda', 2],
    ['gloves', '🧤', 'guantes', 2], ['boots', '👢', 'botas', 2], ['glasses', '👓', 'gafas', 3], ['hat', '🎩', 'sombrero', 2],
    ['swimsuit', '🩱', 'bañador', 4],
  ]),
  weather: L([
    ['sunny', '☀️', 'soleado', 1], ['rainy', '🌧️', 'lluvioso', 1], ['cloudy', '☁️', 'nublado', 1], ['snowy', '❄️', 'nevado', 1],
    ['rainbow', '🌈', 'arcoíris', 1], ['windy', '🌬️', 'ventoso', 2], ['stormy', '⛈️', 'tormentoso', 2], ['foggy', '🌫️', 'con niebla', 4],
  ]),
  transport: L([
    ['car', '🚗', 'coche', 0], ['bus', '🚌', 'autobús', 0], ['train', '🚆', 'tren', 0], ['plane', '✈️', 'avión', 0],
    ['boat', '⛵', 'barco', 0], ['bike', '🚲', 'bici', 0], ['helicopter', '🚁', 'helicóptero', 1], ['ship', '🚢', 'barco grande', 1],
    ['truck', '🚚', 'camión', 1], ['motorbike', '🏍️', 'moto', 2], ['tractor', '🚜', 'tractor', 2], ['rocket', '🚀', 'cohete', 2],
    ['taxi', '🚕', 'taxi', 2], ['ambulance', '🚑', 'ambulancia', 2], ['fire engine', '🚒', 'camión de bomberos', 3],
    ['scooter', '🛴', 'patinete', 3], ['canoe', '🛶', 'canoa', 4],
  ]),
  school: L([
    ['pencil', '✏️', 'lápiz', 1], ['book', '📕', 'libro', 1], ['bag', '🎒', 'mochila', 1], ['scissors', '✂️', 'tijeras', 2],
    ['ruler', '📏', 'regla', 2], ['crayon', '🖍️', 'cera', 2], ['computer', '💻', 'ordenador', 2], ['chair', '🪑', 'silla', 2],
    ['clock', '🕐', 'reloj', 3], ['paintbrush', '🖌️', 'pincel', 3], ['notebook', '📓', 'cuaderno', 3], ['globe', '🌐', 'globo terráqueo', 4],
  ]),
  family: L([
    ['mum', '👩', 'mamá', 0], ['dad', '👨', 'papá', 0], ['baby', '👶', 'bebé', 0], ['sister', '👧', 'hermana', 0],
    ['brother', '👦', 'hermano', 0], ['grandma', '👵', 'abuela', 1], ['grandpa', '👴', 'abuelo', 1], ['family', '👨‍👩‍👧', 'familia', 2],
  ]),
  actions: L([
    ['run', '🏃', 'correr', 1], ['swim', '🏊', 'nadar', 1], ['sleep', '😴', 'dormir', 1], ['eat', '🍽️', 'comer', 1],
    ['read', '📖', 'leer', 2], ['sing', '🎤', 'cantar', 2], ['dance', '💃', 'bailar', 2], ['climb', '🧗', 'escalar', 2],
    ['write', '✍️', 'escribir', 2], ['drink', '🥤', 'beber', 2], ['paint', '🎨', 'pintar', 3], ['cook', '🧑‍🍳', 'cocinar', 3],
    ['ride a bike', '🚴', 'montar en bici', 3], ['play football', '⚽', 'jugar al fútbol', 3], ['surf', '🏄', 'hacer surf', 4], ['ski', '⛷️', 'esquiar', 4],
  ]),
  feelings: L([
    ['happy', '😀', 'contento', 0], ['sad', '😢', 'triste', 0], ['angry', '😠', 'enfadado', 1], ['scared', '😨', 'asustado', 1],
    ['surprised', '😲', 'sorprendido', 2], ['sleepy', '😪', 'con sueño', 2], ['sick', '🤒', 'enfermo', 2], ['tired', '🥱', 'cansado', 3],
    ['excited', '🤩', 'emocionado', 4], ['worried', '😟', 'preocupado', 5],
  ]),
  house: L([
    ['bed', '🛏️', 'cama', 2], ['door', '🚪', 'puerta', 2], ['window', '🪟', 'ventana', 2], ['sofa', '🛋️', 'sofá', 3],
    ['bath', '🛁', 'bañera', 3], ['toilet', '🚽', 'váter', 3], ['shower', '🚿', 'ducha', 3], ['key', '🔑', 'llave', 3],
    ['mirror', '🪞', 'espejo', 4], ['house', '🏠', 'casa', 2],
  ]),
  shapes: L([
    ['circle', '🔵', 'círculo', 0], ['square', '🟥', 'cuadrado', 0], ['triangle', '🔺', 'triángulo', 0], ['star', '⭐', 'estrella', 0],
    ['heart', '❤️', 'corazón', 1, { id: 'heart-shape' }], ['diamond', '🔷', 'rombo', 2],
  ]),
  jobs: L([
    ['doctor', '🧑‍⚕️', 'médico', 0], ['teacher', '🧑‍🏫', 'maestro', 0], ['firefighter', '🧑‍🚒', 'bombero', 0], ['police officer', '👮', 'policía', 1],
    ['farmer', '🧑‍🌾', 'agricultor', 1], ['chef', '🧑‍🍳', 'cocinero', 1], ['pilot', '🧑‍✈️', 'piloto', 2], ['mechanic', '🧑‍🔧', 'mecánico', 3],
    ['astronaut', '🧑‍🚀', 'astronauta', 3], ['artist', '🧑‍🎨', 'artista', 3], ['builder', '👷', 'albañil', 3], ['scientist', '🧑‍🔬', 'científico', 4],
  ]),
  places: L([
    ['mountain', '⛰️', 'montaña', 2], ['river', '🏞️', 'río', 2], ['beach', '🏖️', 'playa', 2], ['island', '🏝️', 'isla', 3],
    ['forest', '🌲', 'bosque', 3], ['desert', '🏜️', 'desierto', 3], ['volcano', '🌋', 'volcán', 4], ['city', '🏙️', 'ciudad', 3],
  ]),
};
V.everyday = [...V.animals, ...V.food, ...V.transport, ...V.clothes, ...V.body].filter(i => !i.color);
V.scienceWords = L([
  ['plant', '🪴', 'planta', 2], ['root', '🌱', 'raíz', 3], ['leaf', '🍃', 'hoja', 2], ['seed', '🌰', 'semilla', 2], ['flower', '🌸', 'flor', 2],
  ['insect', '🐞', 'insecto', 4], ['mammal', '🐄', 'mamífero', 4], ['reptile', '🦎', 'reptil', 5], ['skeleton', '💀', 'esqueleto', 5],
  ['muscle', '💪', 'músculo', 5], ['heart', '🫀', 'corazón', 3], ['brain', '🧠', 'cerebro', 3], ['lungs', '🫁', 'pulmones', 4],
  ['planet', '🪐', 'planeta', 4], ['moon', '🌙', 'luna', 2], ['star', '⭐', 'estrella', 2], ['energy', '⚡', 'energía', 6],
  ['oxygen', '🫧', 'oxígeno', 6], ['habitat', '🏞️', 'hábitat', 6], ['ecosystem', '🌍', 'ecosistema', 7], ['magnet', '🧲', 'imán', 5],
]);
V.worldWords = L([
  ['river', '🏞️', 'río', 2], ['mountain', '⛰️', 'montaña', 3], ['island', '🏝️', 'isla', 3], ['desert', '🏜️', 'desierto', 3],
  ['volcano', '🌋', 'volcán', 4], ['forest', '🌲', 'bosque', 3], ['ocean', '🌊', 'océano', 4], ['city', '🏙️', 'ciudad', 2],
  ['village', '🏘️', 'pueblo', 5], ['map', '🗺️', 'mapa', 2], ['compass', '🧭', 'brújula', 5], ['country', '🏳️', 'país', 5],
  ['continent', '🌍', 'continente', 6], ['castle', '🏰', 'castillo', 4], ['bridge', '🌉', 'puente', 4], ['coast', '🏖️', 'costa', 5],
  ['valley', '🌄', 'valle', 6], ['capital', '🏛️', 'capital', 6], ['climate', '🌦️', 'clima', 7], ['history', '📜', 'historia', 7],
]);

const FRAMES = {
  default: ['{w}', 'Where is the {w}?', 'Find the {w}!', 'Tap the {w}!'],
  colors: ['{w}!', 'Find {w}!', 'Tap {w}!'],
  feelings: ['{w}', 'Who is {w}?', 'Find {w}!'],
  actions: ['{w}', 'Who can {w}?', 'Tap: {w}!'],
  family: ['{w}', 'Where is {w}?', 'Find {w}!'],
  jobs: ['{w}', 'Who is the {w}?', 'Find the {w}!'],
  weather: ['{w}', 'It is {w}!', 'Find {w}!'],
};

function vocabTopic(list, frames = FRAMES.default) {
  const pool = d => upTo(list, d);
  let last = null;
  return {
    items: pool,
    choice(d) {
      const p = pool(d);
      let a; do { a = pick(p); } while (a.id === last && p.length > 1);
      last = a.id;
      const options = shuffle([a, ...sample(p.filter(x => x.id !== a.id), nOpts(d) - 1)]);
      if (d >= 5 && !a.color && Math.random() < 0.5) {
        return { say: 'What is this?', prompt: 'What is this?', big: a, answer: a, options, show: 'text', track: a.id };
      }
      const text = pick(frames).replace('{w}', a.en);
      return { say: text, prompt: text, answer: a, options, show: 'emoji', track: a.id };
    },
    pairs(d, n) {
      return sample(pool(d), n).map(x => ({ a: x, b: x, key: x.id, mb: d >= 3 && !x.color ? 'text' : 'emoji' }));
    },
    word(d) {
      const max = [3, 4, 4, 5, 6, 7, 8, 9, 12][clamp(d, 0, 8)];
      const ok = pool(d).filter(x => /^[a-z]+$/i.test(x.en));
      const fit = ok.filter(x => x.en.length <= max);
      return pick(fit.length ? fit : ok.sort((a, b) => a.en.length - b.en.length).slice(0, 3));
    },
    rule(d) {
      const p = pool(d), target = pick(p);
      return {
        say: `Pop the ${target.en}!`, prompt: target.color ? target.en : `${target.emoji} ${target.en}`,
        make: () => (Math.random() < 0.4 ? { ...target, good: true } : { ...pick(p.filter(x => x.id !== target.id)), good: false }),
      };
    },
  };
}

// ============================ ALFABETO ============================
const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
const ABC_WORDS = L([
  ['apple', '🍎', 'manzana'], ['ball', '⚽', 'pelota'], ['cat', '🐱', 'gato'], ['dog', '🐶', 'perro'], ['egg', '🥚', 'huevo'],
  ['fish', '🐟', 'pez'], ['grapes', '🍇', 'uvas'], ['hat', '🎩', 'sombrero'], ['ice cream', '🍦', 'helado'], ['jellyfish', '🪼', 'medusa'],
  ['kite', '🪁', 'cometa'], ['lion', '🦁', 'león'], ['monkey', '🐒', 'mono'], ['nose', '👃', 'nariz'], ['octopus', '🐙', 'pulpo'],
  ['pig', '🐷', 'cerdo'], ['queen', '👸', 'reina'], ['rabbit', '🐰', 'conejo'], ['sun', '☀️', 'sol'], ['tiger', '🐯', 'tigre'],
  ['umbrella', '☂️', 'paraguas'], ['volcano', '🌋', 'volcán'], ['whale', '🐋', 'ballena'], ['x-ray', '🩻', 'radiografía'],
  ['yo-yo', '🪀', 'yoyó'], ['zebra', '🦓', 'cebra'],
]);
const letterItem = (ch, d) => ({ id: 'letter-' + ch, en: d >= 4 ? ch : ch.toUpperCase(), text: d >= 4 && Math.random() < 0.5 ? ch : ch.toUpperCase(), es: ch });

const alphabet = {
  choice(d) {
    const w = pick(ABC_WORDS), ch = w.en[0];
    const others = sample(ABC.filter(c => c !== ch), nOpts(d) - 1);
    const options = shuffle([ch, ...others]).map(c => ({ id: c, en: c, text: c.toUpperCase() + (d >= 3 ? c : '') }));
    return { say: `${w.en}. ${cap(w.en)} starts with…`, prompt: `${w.en} starts with…`, big: w, answer: options.find(o => o.id === ch), options, show: 'text', track: 'letter-' + ch };
  },
  pairs(d, n) {
    return sample(ABC_WORDS, n).map(w => ({ a: { id: 'L' + w.en[0], en: w.en[0], text: w.en[0].toUpperCase() + (d >= 2 ? w.en[0] : '') }, b: w, key: w.id, ma: 'text', mb: d >= 4 ? 'both' : 'emoji' }));
  },
  series(d) {
    const start = rnd(0, d < 2 ? 6 : 14);
    const list = ABC.slice(start, start + 12).map(c => (d >= 3 ? c : c.toUpperCase()));
    return { say: `Eat the letters in order! ${list[0]}, ${list[1]}, ${list[2]}…`, prompt: `${list[0]} → ${list[1]} → ${list[2]} …`, list, distract: () => (d >= 3 ? pick(ABC) : pick(ABC).toUpperCase()) };
  },
  rule(d) {
    if (d >= 3) {
      const vowels = 'aeiou';
      return { say: 'Pop the vowels! A, E, I, O, U.', prompt: 'A E I O U', make: () => { const good = Math.random() < 0.45; const c = good ? pick(vowels.split('')) : pick(ABC.filter(x => !vowels.includes(x))); return { id: c, en: c, text: Math.random() < 0.5 ? c : c.toUpperCase(), good }; } };
    }
    const t = pick(ABC);
    return { say: `Pop the letter ${t}!`, prompt: t.toUpperCase() + ' ' + t, make: () => { const good = Math.random() < 0.4; const c = good ? t : pick(ABC.filter(x => x !== t)); return { id: c, en: c, text: d >= 1 && Math.random() < 0.5 ? c : c.toUpperCase(), good }; } };
  },
  items: () => ABC_WORDS,
};

// ============================ PAREJAS GENÉRICAS ============================
function pairsTopic(list, { q = a => `What goes with ${a.en}?`, fact = (a, b) => `${cap(a.en)} goes with ${b.en}.`, ma = 'both', mb = 'both' } = {}) {
  const pool = d => upTo(list, d, 4);
  return {
    pairs: (d, n) => sample(pool(d), n).map(p => ({ a: p.a, b: p.b, key: p.a.id, ma, mb })),
    choice(d) {
      const p = pool(d), x = pick(p);
      const options = shuffle([x.b, ...sample(p.filter(o => o !== x).map(o => o.b).filter(b => b.id !== x.b.id), nOpts(d) - 1)]);
      const text = q(x.a);
      return { say: text, prompt: text, big: x.a, bigMode: ma, answer: x.b, options, show: mb, track: x.a.id };
    },
    facts(d) {
      const p = pool(d), x = pick(p);
      if (Math.random() < 0.5) return { s: fact(x.a, x.b), a: true };
      const y = pick(p.filter(o => o !== x && o.b.id !== x.b.id));
      return { s: fact(x.a, y.b), a: false, fix: fact(x.a, x.b) };
    },
  };
}
const P = (a, b, t = 0) => ({ a, b, t });

const opposites = pairsTopic([
  P(I('big', '🐘', 'grande'), I('small', '🐭', 'pequeño'), 3), P(I('hot', '🔥', 'caliente'), I('cold', '🧊', 'frío'), 3),
  P(I('day', '☀️', 'día'), I('night', '🌙', 'noche'), 3), P(I('happy', '😀', 'contento'), I('sad', '😢', 'triste'), 3),
  P(I('up', '⬆️', 'arriba'), I('down', '⬇️', 'abajo'), 3), P(I('fast', '🐆', 'rápido'), I('slow', '🐢', 'lento'), 3),
  P(I('open', '📖', 'abierto'), I('closed', '📕', 'cerrado'), 4), P(I('full', '🥛', 'lleno', 0, { id: 'full' }), I('empty', '🫙', 'vacío'), 4),
  P(I('wet', '💧', 'mojado'), I('dry', '🏜️', 'seco'), 4), P(I('tall', '🦒', 'alto'), I('short', '🐁', 'bajo'), 4),
  P(I('old', '👴', 'viejo'), I('young', '👶', 'joven'), 5), P(I('loud', '📢', 'fuerte'), I('quiet', '🤫', 'silencioso'), 5),
], { q: a => `What is the opposite of ${a.en}?`, fact: (a, b) => `The opposite of ${a.en} is ${b.en}.` });

const pastTense = pairsTopic([
  ['go', 'went'], ['eat', 'ate'], ['see', 'saw'], ['run', 'ran'], ['swim', 'swam'], ['have', 'had'], ['make', 'made'],
  ['write', 'wrote'], ['drink', 'drank'], ['sing', 'sang'], ['come', 'came'], ['take', 'took'], ['give', 'gave'],
  ['fly', 'flew'], ['sleep', 'slept'], ['sit', 'sat'], ['buy', 'bought', 7], ['think', 'thought', 7], ['catch', 'caught', 7], ['teach', 'taught', 8],
].map(([a, b, t = 6]) => P(I(a, '', a), I(b, '', b, 0, { id: 'past-' + b }), t)),
{ q: a => `What is the past of "${a.en}"?`, fact: (a, b) => `The past of "${a.en}" is "${b.en}".`, ma: 'text', mb: 'text' });

const articles = {
  choice(d) {
    const w = pick([...V.animals, ...V.food, ...V.school].filter(x => /^[a-z]+$/.test(x.en) && x.t <= d + 2 && !['grapes', 'cherries', 'scissors', 'rice', 'milk', 'bread', 'honey', 'soup', 'cheese'].includes(x.en)));
    const a = { id: 'art-' + art(w.en), en: art(w.en), text: art(w.en) };
    const b = { id: 'art-' + (a.en === 'a' ? 'an' : 'a'), en: a.en === 'a' ? 'an' : 'a', text: a.en === 'a' ? 'an' : 'a' };
    return { say: `Which one? ${w.en}`, prompt: `___ ${w.en}`, big: w, answer: a, options: shuffle([a, b]), show: 'text', track: 'article' };
  },
};

// ============================ MATEMÁTICAS ============================
const num = n => ({ id: 'n' + n, en: String(n), text: String(n) });
function numOptions(ans, d, k = nOpts(d)) {
  const s = new Set([ans]);
  const spread = ans < 10 ? 3 : ans < 30 ? 5 : 12;
  let guard = 0;
  while (s.size < k && guard++ < 100) {
    const v = ans + pick([-1, 1, -2, 2, -10, 10, rnd(-spread, spread)]);
    if (v >= 0) s.add(v);
  }
  return shuffle([...s]).map(num);
}
const NUMWORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
export const numberWord = n => NUMWORDS[n] ?? String(n);

function addPair(d) {
  switch (clamp(d, 0, 8)) {
    case 0: { const a = rnd(1, 3); return [a, rnd(1, 5 - a)]; }
    case 1: { const a = rnd(1, 8); return [a, rnd(1, 10 - a)]; }
    case 2: { const a = rnd(3, 15); return [a, rnd(1, 20 - a)]; }
    case 3: return [rnd(10, 40), rnd(1, 9)];
    case 4: { const a = rnd(2, 7) * 10 + rnd(0, 4), b = rnd(1, 2) * 10 + rnd(0, 5); return [a, b]; }
    case 5: return [rnd(15, 59), rnd(12, 39)];
    case 6: return [rnd(100, 499), rnd(20, 199)];
    default: return [rnd(150, 599), rnd(120, 399)];
  }
}
function mulPair(d) {
  const tables = d <= 3 ? [2, 5, 10] : d === 4 ? [2, 3, 4, 5, 10] : d === 5 ? [2, 3, 4, 5, 6, 7, 8, 9, 10] : [3, 4, 6, 7, 8, 9, 11, 12];
  const a = pick(tables), b = rnd(d >= 6 ? 3 : 1, d <= 3 ? 5 : d >= 6 ? 12 : 10);
  if (d >= 8 && Math.random() < 0.4) return [rnd(12, 25), rnd(2, 9)];
  return Math.random() < 0.5 ? [a, b] : [b, a];
}
const OPS = {
  add: d => { const [a, b] = addPair(d); return { a, b, op: '+', word: 'plus', ans: a + b }; },
  sub: d => { const [x, y] = addPair(d); const a = x + y, b = Math.random() < 0.5 ? x : y; return { a, b, op: '−', word: 'minus', ans: a - b }; },
  mul: d => { const [a, b] = mulPair(d); return { a, b, op: '×', word: 'times', ans: a * b }; },
  div: d => { const [a, b] = mulPair(Math.max(d, 5)); const p = a * b; return { a: p, b: a || 1, op: '÷', word: 'divided by', ans: b }; },
};
OPS.mixed = d => OPS[pick(d >= 8 ? ['add', 'sub', 'mul', 'div'] : d >= 6 ? ['add', 'sub', 'mul'] : ['add', 'sub'])](d);
const exprText = e => `${e.a} ${e.op} ${e.b}`;
const exprSay = e => `${e.a} ${e.word} ${e.b}`;

function mathTopic(kind) {
  const make = d => OPS[kind](d);
  return {
    choice(d) {
      const e = make(d);
      const dots = d <= 1 && (kind === 'add' || kind === 'sub') ? '🍎' : null;
      return { say: `What is ${exprSay(e)}?`, prompt: `${exprText(e)} = ?`, dots, expr: e, answer: num(e.ans), options: numOptions(e.ans, d), show: 'text', track: kind };
    },
    pairs(d, n) {
      const seen = new Set(), out = [];
      let g = 0;
      while (out.length < n && g++ < 200) { const e = make(d); if (seen.has(e.ans)) continue; seen.add(e.ans); out.push({ a: { id: 'e' + exprText(e), en: exprSay(e), text: exprText(e) }, b: num(e.ans), key: 'k' + e.ans, ma: 'text', mb: 'text' }); }
      return out;
    },
    facts(d) {
      const e = make(d), ok = Math.random() < 0.5, shown = ok ? e.ans : e.ans + pick([-2, -1, 1, 2, 10].filter(v => e.ans + v >= 0));
      return { s: `${exprText(e)} = ${shown}`, say: `${exprSay(e)} equals ${shown}`, a: ok, fix: `${exprText(e)} = ${e.ans}` };
    },
    rule(d) {
      const target = make(d).ans;
      return {
        say: `Find the answers that make ${target}!`, prompt: `= ${target}`,
        make: () => {
          let e;
          if (Math.random() < 0.45) e = forceExpr(kind, target);
          else { let g = 0; do { e = make(d); } while (e.ans === target && g++ < 30); }
          return { id: exprText(e), en: exprSay(e), text: exprText(e), good: e.ans === target };
        },
      };
    },
  };
}
function forceExpr(kind, t) {
  if (kind === 'mul') { const ds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(x => t % x === 0); const b = pick(ds); return { a: t / b, b, op: '×', word: 'times', ans: t }; }
  if (kind === 'div') { const b = rnd(2, 9); return { a: t * b, b, op: '÷', word: 'divided by', ans: t }; }
  if (kind === 'sub') { const b = rnd(1, 9); return { a: t + b, b, op: '−', word: 'minus', ans: t }; }
  const a = rnd(0, t); return { a, b: t - a, op: '+', word: 'plus', ans: t };
}

const numbers = {
  // contar objetos
  count: d => ({ max: [5, 10, 10, 15, 20, 20, 20, 20, 20][clamp(d, 0, 8)] }),
  choice(d) { // comparar
    const hi = [5, 10, 20, 50, 100, 500, 1000, 5000, 10000][clamp(d, 0, 8)];
    const k = nOpts(d), vals = new Set(); while (vals.size < k) vals.add(rnd(0, hi));
    const arr = [...vals], big = Math.random() < 0.5;
    const ans = big ? Math.max(...arr) : Math.min(...arr);
    const text = big ? 'Which number is the biggest?' : 'Which number is the smallest?';
    return { say: text, prompt: text, answer: num(ans), options: arr.map(num), show: 'text', track: 'compare' };
  },
  pairs(d, n) {
    const hi = d <= 2 ? 10 : 20;
    return sample([...Array(hi).keys()].map(i => i + 1), n).map(v => ({ a: num(v), b: { id: 'w' + v, en: NUMWORDS[v], text: NUMWORDS[v] }, key: 'k' + v, ma: 'text', mb: 'text' }));
  },
  sequence(d) {
    const hi = [10, 20, 30, 100, 100, 1000, 1000, 10000, 10000][clamp(d, 0, 8)], k = clamp(4 + Math.floor(d / 2), 4, 7);
    const s = new Set(); while (s.size < k) s.add(rnd(0, hi));
    const desc = d >= 4 && Math.random() < 0.4;
    const items = [...s].sort((a, b) => (desc ? b - a : a - b)).map(num);
    const text = desc ? 'Put the numbers in order, from biggest to smallest.' : 'Put the numbers in order, from smallest to biggest.';
    return { say: text, prompt: desc ? 'Biggest → smallest' : 'Smallest → biggest', items };
  },
  series(d) {
    const steps = d <= 1 ? [1] : d === 2 ? [2, 1] : d === 3 ? [2, 5, 10] : d === 4 ? [3, 4, 5, 10] : d <= 6 ? [3, 4, 6, 7] : [6, 7, 8, 9, 11, 25];
    const step = pick(steps), down = d >= 5 && Math.random() < 0.35;
    let start = step === 1 ? rnd(1, d === 0 ? 1 : 10) : step * rnd(0, 4);
    if (down) start = step * rnd(14, 20);
    const list = Array.from({ length: 14 }, (_, i) => String(down ? start - i * step : start + i * step)).filter(v => +v >= 0);
    const by = step === 1 ? 'Count' : down ? `Count back in ${step}s` : `Count in ${step}s`;
    return { say: `${by}! ${list[0]}, ${list[1]}, ${list[2]}…`, prompt: `${by}: ${list[0]}, ${list[1]}, ${list[2]}…`, list, distract: i => String(Math.max(0, +list[i] + pick([-1, 1, 2, -2, step + 1, -step + 1].filter(Boolean)))) };
  },
  rule(d) {
    if (d <= 1) {
      const t = rnd(1, d === 0 ? 5 : 10);
      return { say: `Pop the number ${t}!`, prompt: String(t), make: () => { const good = Math.random() < 0.4; const v = good ? t : pick([...Array(10).keys()].map(i => i + 1).filter(x => x !== t)); return { ...num(v), good }; } };
    }
    if (d <= 3) {
      const even = Math.random() < 0.5;
      return { say: even ? 'Pop the even numbers! 2, 4, 6, 8…' : 'Pop the odd numbers! 1, 3, 5, 7…', prompt: even ? 'Even: 2 4 6 8…' : 'Odd: 1 3 5 7…', make: () => { const v = rnd(1, d === 2 ? 20 : 50); return { ...num(v), good: (v % 2 === 0) === even }; } };
    }
    const k = pick(d <= 5 ? [2, 3, 4, 5, 10] : [3, 4, 6, 7, 8, 9]);
    return { say: `Pop the multiples of ${k}!`, prompt: `× ${k}`, make: () => { const good = Math.random() < 0.45; const v = good ? k * rnd(1, 10) : (() => { let x; do { x = rnd(2, k * 10); } while (x % k === 0); return x; })(); return { ...num(v), good }; } };
  },
};

// ============================ CLASIFICACIONES ============================
// Grupo: id, en, emoji, q (pregunta), pl (regla), st (frase con {A})
const G = (id, en, emoji, q, pl, st, t = 0) => ({ id, en, emoji, q, pl, st, t, text: en });

function sortTopic({ groups, items, groupsFor = () => groups.map(g => g.id), say = 'Put each one in the right group!', per = d => (d < 2 ? 3 : 4) }) {
  const gmap = Object.fromEntries(groups.map(g => [g.id, g]));
  const avail = (d, gid) => upTo(items.filter(i => i.g === gid), d, 2);
  const pickGroups = d => groupsFor(d).map(id => gmap[id]);
  return {
    sort(d) {
      const gs = pickGroups(d);
      const list = gs.flatMap(g => sample(avail(d, g.id), per(d)));
      return { say, groups: gs, items: shuffle(list) };
    },
    choice(d) {
      const gs = pickGroups(d), g = pick(gs);
      const answer = pick(avail(d, g.id));
      const wrong = sample(gs.filter(x => x !== g).flatMap(x => avail(d, x.id)), nOpts(d) - 1);
      return { say: g.q, prompt: g.q, answer, options: shuffle([answer, ...wrong]), show: d >= 4 ? 'both' : 'emoji', track: answer.id };
    },
    oddone(d) {
      const gs = sample(pickGroups(d), 2), [A, B] = gs;
      const three = sample(avail(d, A.id), 3), odd = pick(avail(d, B.id));
      return { say: 'Which one is different?', prompt: 'Which one is different?', answer: odd, options: shuffle([...three, odd]), show: d >= 4 ? 'both' : 'emoji', why: fill(B.st, odd), track: odd.id };
    },
    facts(d) {
      const gs = pickGroups(d), it = pick(gs.flatMap(g => avail(d, g.id)));
      const real = gmap[it.g];
      if (Math.random() < 0.5) return { s: fill(real.st, it), a: true, emoji: it.emoji };
      const other = pick(gs.filter(g => g.id !== it.g));
      return { s: fill(other.st, it), a: false, fix: fill(real.st, it), emoji: it.emoji };
    },
    rule(d) {
      const gs = pickGroups(d), g = pick(gs.filter(x => !x.noRule));
      return { say: `Get the ${g.pl}!`, prompt: `${g.emoji} ${g.pl}`, make: () => { const good = Math.random() < 0.45; const src = good ? avail(d, g.id) : gs.filter(x => x !== g).flatMap(x => avail(d, x.id)); return { ...pick(src), good }; } };
    },
    items: d => groupsFor(d).flatMap(id => avail(d, id)),
  };
}
const S = (en, emoji, g, t = 0, x = {}) => ({ id: x.id ?? en, en, emoji, g, t, ...x });

const living = sortTopic({
  groups: [G('living', 'living things', '🌱', 'Which one is a living thing?', 'living things', '{A} is a living thing.'),
    G('nonliving', 'non-living things', '🪨', 'Which one is a non-living thing?', 'non-living things', '{A} is a non-living thing.')],
  items: [S('dog', '🐶', 'living'), S('tree', '🌳', 'living'), S('flower', '🌻', 'living'), S('fish', '🐟', 'living'), S('girl', '👧', 'living'), S('mushroom', '🍄', 'living', 2), S('bird', '🐦', 'living'), S('cactus', '🌵', 'living', 1),
    S('rock', '🪨', 'nonliving'), S('car', '🚗', 'nonliving'), S('teddy bear', '🧸', 'nonliving'), S('ball', '⚽', 'nonliving'), S('chair', '🪑', 'nonliving'), S('cloud', '☁️', 'nonliving', 2), S('cup', '☕', 'nonliving'), S('robot', '🤖', 'nonliving', 1)],
});

const healthy = sortTopic({
  groups: [G('everyday', 'every day food', '🥗', 'Which food is good to eat every day?', 'healthy foods', 'It is good to have {A} every day.'),
    { ...G('sometimes', 'sometimes food', '🍭', 'Which food should we eat only sometimes?', 'treats', 'We should have {A} only sometimes.'), noRule: true }],
  items: [S('apple', '🍎', 'everyday'), S('carrot', '🥕', 'everyday'), S('broccoli', '🥦', 'everyday'), S('milk', '🥛', 'everyday'), S('banana', '🍌', 'everyday'), S('water', '💧', 'everyday', 0, { art: '' }), S('egg', '🥚', 'everyday'), S('fish', '🐟', 'everyday'), S('pear', '🍐', 'everyday'),
    S('sweets', '🍬', 'sometimes', 0, { art: '' }), S('doughnut', '🍩', 'sometimes'), S('chips', '🍟', 'sometimes', 0, { art: '' }), S('lollipop', '🍭', 'sometimes'), S('fizzy drink', '🥤', 'sometimes'), S('cake', '🍰', 'sometimes'), S('chocolate', '🍫', 'sometimes', 0, { art: '' })],
});

const ANIMALS = [ // id, emoji, moves, diet, class, vertebrate, t
  ['dog', '🐶', 'walk', 'omnivore', 'mammal', 1, 0], ['cat', '🐱', 'walk', 'carnivore', 'mammal', 1, 0], ['cow', '🐮', 'walk', 'herbivore', 'mammal', 1, 0],
  ['horse', '🐴', 'walk', 'herbivore', 'mammal', 1, 0], ['lion', '🦁', 'walk', 'carnivore', 'mammal', 1, 0], ['elephant', '🐘', 'walk', 'herbivore', 'mammal', 1, 0],
  ['rabbit', '🐰', 'walk', 'herbivore', 'mammal', 1, 0], ['bear', '🐻', 'walk', 'omnivore', 'mammal', 1, 1], ['monkey', '🐒', 'walk', 'omnivore', 'mammal', 1, 1],
  ['giraffe', '🦒', 'walk', 'herbivore', 'mammal', 1, 1], ['tiger', '🐯', 'walk', 'carnivore', 'mammal', 1, 1], ['sheep', '🐑', 'walk', 'herbivore', 'mammal', 1, 0],
  ['zebra', '🦓', 'walk', 'herbivore', 'mammal', 1, 2], ['kangaroo', '🦘', 'walk', 'herbivore', 'mammal', 1, 3], ['pig', '🐷', 'walk', 'omnivore', 'mammal', 1, 0],
  ['whale', '🐋', 'swim', 'carnivore', 'mammal', 1, 1], ['dolphin', '🐬', 'swim', 'carnivore', 'mammal', 1, 1], ['bat', '🦇', 'fly', 'omnivore', 'mammal', 1, 3],
  ['fish', '🐟', 'swim', 'omnivore', 'fish', 1, 0], ['shark', '🦈', 'swim', 'carnivore', 'fish', 1, 0], ['tropical fish', '🐠', 'swim', 'omnivore', 'fish', 1, 2],
  ['octopus', '🐙', 'swim', 'carnivore', 'mollusc', 0, 1], ['crab', '🦀', 'swim', 'omnivore', 'crustacean', 0, 2], ['jellyfish', '🪼', 'swim', 'carnivore', 'cnidarian', 0, 4],
  ['bird', '🐦', 'fly', 'omnivore', 'bird', 1, 0], ['eagle', '🦅', 'fly', 'carnivore', 'bird', 1, 1], ['owl', '🦉', 'fly', 'carnivore', 'bird', 1, 1],
  ['parrot', '🦜', 'fly', 'herbivore', 'bird', 1, 1], ['chicken', '🐔', 'walk', 'omnivore', 'bird', 1, 2], ['penguin', '🐧', 'swim', 'carnivore', 'bird', 1, 3],
  ['duck', '🦆', 'swim', 'omnivore', 'bird', 1, 1], ['flamingo', '🦩', 'walk', 'omnivore', 'bird', 1, 3],
  ['snake', '🐍', 'walk', 'carnivore', 'reptile', 1, 1], ['crocodile', '🐊', 'swim', 'carnivore', 'reptile', 1, 1], ['turtle', '🐢', 'walk', 'omnivore', 'reptile', 1, 1],
  ['lizard', '🦎', 'walk', 'carnivore', 'reptile', 1, 2], ['frog', '🐸', 'swim', 'carnivore', 'amphibian', 1, 1], ['toad', '🐸', 'walk', 'carnivore', 'amphibian', 1, 4, 'toad'],
  ['bee', '🐝', 'fly', 'herbivore', 'insect', 0, 0], ['butterfly', '🦋', 'fly', 'herbivore', 'insect', 0, 0], ['ant', '🐜', 'walk', 'omnivore', 'insect', 0, 1],
  ['ladybird', '🐞', 'fly', 'carnivore', 'insect', 0, 1], ['beetle', '🪲', 'walk', 'herbivore', 'insect', 0, 2], ['fly', '🪰', 'fly', 'omnivore', 'insect', 0, 2],
  ['mosquito', '🦟', 'fly', 'carnivore', 'insect', 0, 3], ['spider', '🕷️', 'walk', 'carnivore', 'arachnid', 0, 2], ['snail', '🐌', 'walk', 'herbivore', 'mollusc', 0, 1],
  ['worm', '🪱', 'walk', 'herbivore', 'annelid', 0, 2], ['mouse', '🐭', 'walk', 'omnivore', 'mammal', 1, 0],
].map(([en, emoji, moves, diet, cls, vert, t]) => ({ id: en, en, emoji, moves, diet, cls, vert, t }));

const animalSort = (field, groups, groupsFor) => sortTopic({ groups, groupsFor, items: ANIMALS.filter(a => groups.some(g => g.id === a[field])).map(a => ({ ...a, g: a[field] })) });

const moves = animalSort('moves', [
  G('walk', 'walk', '🐾', 'Which animal walks on land?', 'animals that walk', '{A} walks on land.'),
  G('swim', 'swim', '🌊', 'Which animal can swim in the water?', 'animals that swim', '{A} swims in the water.'),
  G('fly', 'fly', '🪽', 'Which animal can fly?', 'animals that fly', '{A} can fly.'),
], d => (d < 2 ? ['walk', 'fly'] : ['walk', 'swim', 'fly']));

const diet = animalSort('diet', [
  G('herbivore', 'herbivores', '🌿', 'Which animal is a herbivore? It eats plants.', 'herbivores', '{A} is a herbivore. It eats plants.'),
  G('carnivore', 'carnivores', '🍖', 'Which animal is a carnivore? It eats meat.', 'carnivores', '{A} is a carnivore. It eats other animals.'),
  G('omnivore', 'omnivores', '🍽️', 'Which animal is an omnivore? It eats plants and meat.', 'omnivores', '{A} is an omnivore. It eats plants and animals.'),
], d => (d < 5 ? ['herbivore', 'carnivore'] : ['herbivore', 'carnivore', 'omnivore']));

const classes = animalSort('cls', [
  G('mammal', 'mammals', '🐄', 'Which animal is a mammal?', 'mammals', '{A} is a mammal.'),
  G('bird', 'birds', '🪶', 'Which animal is a bird?', 'birds', '{A} is a bird.'),
  G('fish', 'fish', '🐟', 'Which animal is a fish?', 'fish', '{A} is a fish.'),
  G('reptile', 'reptiles', '🦎', 'Which animal is a reptile?', 'reptiles', '{A} is a reptile.'),
  G('amphibian', 'amphibians', '🐸', 'Which animal is an amphibian?', 'amphibians', '{A} is an amphibian.'),
  G('insect', 'insects', '🐞', 'Which animal is an insect? It has six legs.', 'insects', '{A} is an insect.'),
], d => (d < 4 ? ['mammal', 'bird', 'fish'] : d < 6 ? ['mammal', 'bird', 'fish', 'reptile'] : sample(['mammal', 'bird', 'fish', 'reptile', 'amphibian', 'insect'], 4)));

const vertebrates = sortTopic({
  groups: [G('v', 'vertebrates', '🦴', 'Which animal is a vertebrate? It has a backbone.', 'vertebrates', '{A} is a vertebrate.'),
    G('i', 'invertebrates', '🐌', 'Which animal is an invertebrate? It has no backbone.', 'invertebrates', '{A} is an invertebrate.')],
  items: ANIMALS.map(a => ({ ...a, g: a.vert ? 'v' : 'i', t: Math.max(0, a.t - 1) })),
});

const matter = sortTopic({
  groups: [G('solid', 'solids', '🧊', 'Which one is a solid?', 'solids', '{A} is a solid.'),
    G('liquid', 'liquids', '💧', 'Which one is a liquid?', 'liquids', '{A} is a liquid.'),
    G('gas', 'gases', '💨', 'Which one is a gas?', 'gases', '{A} is a gas.')],
  items: [S('ice cube', '🧊', 'solid'), S('rock', '🪨', 'solid'), S('brick', '🧱', 'solid'), S('spoon', '🥄', 'solid'), S('coin', '🪙', 'solid'), S('book', '📕', 'solid'),
    S('water', '💧', 'liquid', 0, { art: '' }), S('milk', '🥛', 'liquid', 0, { art: '' }), S('juice', '🧃', 'liquid', 0, { art: '' }), S('honey', '🍯', 'liquid', 0, { art: '' }), S('oil', '🫗', 'liquid', 0, { art: '' }),
    S('air', '💨', 'gas', 0, { art: '' }), S('steam', '♨️', 'gas', 0, { art: '' }), S('oxygen', '🫧', 'gas', 0, { art: '' }), S('smoke', '🌫️', 'gas', 0, { art: '' })],
  groupsFor: d => (d < 5 ? ['solid', 'liquid'] : ['solid', 'liquid', 'gas']),
});

const transportSort = sortTopic({
  groups: [G('land', 'land', '🛣️', 'Which one travels on land?', 'land transport', '{A} travels on land.'),
    G('water', 'water', '🌊', 'Which one travels on water?', 'water transport', '{A} travels on water.'),
    G('air', 'air', '☁️', 'Which one travels in the air?', 'air transport', '{A} travels in the air.')],
  items: [S('car', '🚗', 'land'), S('bus', '🚌', 'land'), S('train', '🚆', 'land'), S('bike', '🚲', 'land'), S('truck', '🚚', 'land'), S('tractor', '🚜', 'land', 1), S('taxi', '🚕', 'land', 1),
    S('boat', '⛵', 'water'), S('ship', '🚢', 'water'), S('canoe', '🛶', 'water', 2), S('ferry', '⛴️', 'water', 2), S('speedboat', '🚤', 'water', 1),
    S('plane', '✈️', 'air'), S('helicopter', '🚁', 'air'), S('rocket', '🚀', 'air', 1), S('parachute', '🪂', 'air', 2), S('hot-air balloon', '🎈', 'air', 2)],
});

const landscapes = sortTopic({
  groups: [G('coast', 'coastal landscapes', '🌊', 'Which one is on the coast?', 'coastal places', '{A} is part of a coastal landscape.'),
    G('inland', 'inland landscapes', '⛰️', 'Which one is inland, far from the sea?', 'inland places', '{A} is part of an inland landscape.')],
  items: [S('beach', '🏖️', 'coast'), S('island', '🏝️', 'coast'), S('port', '⚓', 'coast'), S('cliff', '🌊', 'coast', 0, { text: 'cliff' }), S('lighthouse', '🗼', 'coast', 0, { text: 'lighthouse' }), S('bay', '🛥️', 'coast', 0, { text: 'bay' }),
    S('mountain', '⛰️', 'inland'), S('river', '🏞️', 'inland'), S('forest', '🌲', 'inland'), S('snowy peak', '🏔️', 'inland'), S('valley', '🌄', 'inland'), S('lake', '🛶', 'inland', 0, { text: 'lake' })],
});

const naturalMade = sortTopic({
  groups: [G('natural', 'natural', '🌳', 'Which one is natural?', 'natural things', '{A} is natural.'),
    G('made', 'made by people', '🏗️', 'Which one is made by people?', 'things made by people', '{A} is made by people.')],
  items: [S('mountain', '⛰️', 'natural'), S('river', '🏞️', 'natural'), S('forest', '🌲', 'natural'), S('beach', '🏖️', 'natural'), S('volcano', '🌋', 'natural'), S('desert', '🏜️', 'natural'),
    S('bridge', '🌉', 'made'), S('city', '🏙️', 'made'), S('road', '🛣️', 'made'), S('house', '🏠', 'made'), S('castle', '🏰', 'made'), S('factory', '🏭', 'made'), S('stadium', '🏟️', 'made')],
});

const CONT = [
  G('europe', 'Europe', '🏰', 'Which country is in Europe?', 'European countries', '{A} is in Europe.'),
  G('asia', 'Asia', '🏯', 'Which country is in Asia?', 'Asian countries', '{A} is in Asia.'),
  G('africa', 'Africa', '🦁', 'Which country is in Africa?', 'African countries', '{A} is in Africa.'),
  G('america', 'America', '🌎', 'Which country is in America?', 'American countries', '{A} is in America.'),
  G('oceania', 'Oceania', '🦘', 'Which country is in Oceania?', 'countries in Oceania', '{A} is in Oceania.'),
];
const C = (en, emoji, g, t = 0) => S(en, emoji, g, t, { art: '' });
const COUNTRIES = [C('Spain', '🇪🇸', 'europe'), C('France', '🇫🇷', 'europe'), C('Italy', '🇮🇹', 'europe'), C('Portugal', '🇵🇹', 'europe'), C('Germany', '🇩🇪', 'europe', 1), C('the United Kingdom', '🇬🇧', 'europe', 1),
  C('China', '🇨🇳', 'asia'), C('Japan', '🇯🇵', 'asia'), C('India', '🇮🇳', 'asia'), C('Thailand', '🇹🇭', 'asia', 2),
  C('Egypt', '🇪🇬', 'africa'), C('Morocco', '🇲🇦', 'africa'), C('Kenya', '🇰🇪', 'africa', 1), C('South Africa', '🇿🇦', 'africa', 1),
  C('Mexico', '🇲🇽', 'america'), C('Brazil', '🇧🇷', 'america'), C('Argentina', '🇦🇷', 'america'), C('Canada', '🇨🇦', 'america'), C('the USA', '🇺🇸', 'america'),
  C('Australia', '🇦🇺', 'oceania'), C('New Zealand', '🇳🇿', 'oceania')];
const continents = sortTopic({ groups: CONT, items: COUNTRIES.map(c => ({ ...c, text: c.en.replace(/^the /, '') })), groupsFor: d => (d < 6 ? sample(['europe', 'asia', 'africa', 'america'], 2) : sample(CONT.map(g => g.id), 3)) });

const vocabCats = sortTopic({
  groups: [G('animals', 'animals', '🐾', 'Which one is an animal?', 'animals', '{A} is an animal.'),
    G('food', 'food', '🍽️', 'Which one is food?', 'food', '{w} is a kind of food.'),
    G('clothes', 'clothes', '👕', 'Which one do we wear?', 'clothes', '{w}: we wear it.'),
    G('transport', 'transport', '🚦', 'Which one is transport?', 'transport', '{A} is a kind of transport.')],
  items: [...V.animals.map(i => ({ ...i, g: 'animals' })), ...V.food.map(i => ({ ...i, g: 'food' })), ...V.clothes.map(i => ({ ...i, g: 'clothes', t: i.t - 1 })), ...V.transport.map(i => ({ ...i, g: 'transport' }))],
  groupsFor: d => (d < 2 ? sample(['animals', 'food', 'transport'], 2) : sample(['animals', 'food', 'clothes', 'transport'], 3)),
});

// ============================ SECUENCIAS ============================
function seqTopic(lists) {
  return {
    sequence(d) {
      const ok = lists.filter(l => (l.t ?? 0) <= d);
      const l = pick(ok.length ? ok : lists);
      const k = clamp(l.k ? l.k(d) : l.items.length, 3, l.items.length);
      let items = l.items;
      if (k < items.length) { const s = l.cyc ? rnd(0, items.length - 1) : rnd(0, items.length - k); items = Array.from({ length: k }, (_, i) => items[(s + i) % items.length]); }
      return { say: l.say, prompt: l.prompt ?? l.say, items };
    },
  };
}
const seq = (say, rows, x = {}) => ({ say, items: rows.map(([en, emoji, extra = {}]) => ({ id: en, en, emoji, ...extra })), ...x });

const lifeCycles = seqTopic([
  seq('Put the chicken life cycle in order.', [['egg', '🥚'], ['chick', '🐣'], ['chicken', '🐔']], { t: 0 }),
  seq('How does a plant grow? Put it in order.', [['seed', '🌰'], ['sprout', '🌱'], ['plant', '🪴'], ['flower', '🌼']], { t: 0 }),
  seq('Put the human life cycle in order.', [['baby', '👶'], ['child', '🧒'], ['adult', '🧑'], ['old person', '🧓']], { t: 1 }),
  seq('Put the butterfly life cycle in order.', [['egg', '🥚'], ['caterpillar', '🐛'], ['pupa', '🫛'], ['butterfly', '🦋']], { t: 2 }),
  seq('Put the frog life cycle in order.', [['frogspawn', '🫧'], ['tadpole', '〰️'], ['froglet', '🦎', { text: 'froglet' }], ['frog', '🐸']], { t: 4 }),
  seq('From small to big!', [['ant', '🐜'], ['mouse', '🐭'], ['cat', '🐱'], ['horse', '🐴'], ['elephant', '🐘']], { t: 0, k: d => 3 + Math.min(2, d) }),
]);
const foodChains = seqTopic([
  seq('Build the food chain: who eats who?', [['grass', '🌿'], ['rabbit', '🐰'], ['fox', '🦊']]),
  seq('Build the food chain: who eats who?', [['plant', '🌱'], ['mouse', '🐭'], ['snake', '🐍'], ['eagle', '🦅']]),
  seq('Build the food chain: who eats who?', [['algae', '🌿', { text: 'algae' }], ['small fish', '🐟'], ['big fish', '🐠'], ['shark', '🦈']]),
  seq('Build the food chain: who eats who?', [['leaf', '🍃'], ['caterpillar', '🐛'], ['bird', '🐦'], ['cat', '🐱']]),
]);
const timeSeq = seqTopic([
  seq('Put the seasons in order, starting with spring.', [['spring', '🌸'], ['summer', '☀️'], ['autumn', '🍂'], ['winter', '⛄']], { t: 0, cyc: false }),
  seq('Put my day in order.', [['wake up', '⏰'], ['brush my teeth', '🪥'], ['have breakfast', '🥣'], ['go to school', '🏫'], ['go to bed', '🛏️']], { t: 1, k: d => 3 + Math.min(2, d) }),
  seq('Put the days of the week in order.', [['Monday'], ['Tuesday'], ['Wednesday'], ['Thursday'], ['Friday'], ['Saturday'], ['Sunday']].map(([d]) => [d, '📅', { text: d }]), { t: 2, k: d => clamp(d + 1, 3, 7) }),
  seq('Put the months in order.', ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => [m, '🗓️', { text: m }]), { t: 4, k: d => clamp(d, 4, 8) }),
]);
const space = seqTopic([
  seq('Order the planets, from the closest to the Sun.', ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'].map((p, i) => [p, ['🪨', '🌕', '🌍', '🔴', '🟠', '🪐', '🔵', '🌀'][i], { text: p }]), { k: d => clamp(d - 1, 4, 8) }),
  seq('Order the layers of the Earth, from the outside to the centre.', [['crust', '🟫', { text: 'crust' }], ['mantle', '🟧', { text: 'mantle' }], ['outer core', '🟥', { text: 'outer core' }], ['inner core', '🟨', { text: 'inner core' }]], { t: 5 }),
]);
const history = seqTopic([
  seq('Order the ages of history, from the oldest.', [['Prehistory', '🦣'], ['Ancient History', '🏛️'], ['Middle Ages', '🏰'], ['Modern Age', '⛵'], ['Contemporary Age', '🚀']].map(([a, e]) => [a, e, { text: a }])),
]);

// ============================ PAREJAS TEMÁTICAS ============================
const jobsTools = pairsTopic([
  P(V.jobs[0], I('stethoscope', '🩺', 'fonendo')), P(V.jobs[2], I('fire engine', '🚒', 'camión de bomberos', 0, { id: 'fe' })), P(V.jobs[5], I('frying pan', '🍳', 'sartén')),
  P(V.jobs[4], I('tractor', '🚜', 'tractor', 0, { id: 'tr' })), P(V.jobs[1], I('books', '📚', 'libros')), P(V.jobs[6], I('plane', '✈️', 'avión', 0, { id: 'pl' }), 1),
  P(V.jobs[3], I('police car', '🚓', 'coche de policía'), 1), P(V.jobs[7], I('spanner', '🔧', 'llave inglesa'), 2), P(V.jobs[8], I('rocket', '🚀', 'cohete', 0, { id: 'ro' }), 2),
  P(V.jobs[9], I('palette', '🎨', 'paleta'), 2), P(V.jobs[10], I('bricks', '🧱', 'ladrillos'), 2), P(V.jobs[11], I('microscope', '🔬', 'microscopio'), 4),
], { q: a => `What does the ${a.en} use?`, fact: (a, b) => `The ${a.en} uses ${/s$/.test(b.en) ? b.en : art(b.en) + ' ' + b.en}.`, ma: 'emoji', mb: 'emoji' });

const homes = pairsTopic([
  P(I('bird', '🐦', 'pájaro'), I('nest', '🪺', 'nido')), P(I('bee', '🐝', 'abeja'), I('hive', '🍯', 'colmena')), P(I('spider', '🕷️', 'araña'), I('web', '🕸️', 'telaraña')),
  P(I('fish', '🐟', 'pez'), I('sea', '🌊', 'mar')), P(I('rabbit', '🐰', 'conejo'), I('burrow', '🕳️', 'madriguera')), P(I('camel', '🐪', 'camello'), I('desert', '🏜️', 'desierto'), 1),
  P(I('polar bear', '🐻‍❄️', 'oso polar'), I('ice', '🧊', 'hielo'), 1), P(I('monkey', '🐒', 'mono'), I('jungle', '🌴', 'selva'), 1), P(I('cow', '🐮', 'vaca'), I('farm', '🛖', 'granja'), 0),
  P(I('penguin', '🐧', 'pingüino'), I('Antarctica', '🏔️', 'Antártida', 0, { art: '' }), 3),
], { q: a => `Where does the ${a.en} live?`, fact: (a, b) => `The ${a.en} lives in ${b.art === '' ? '' : 'the '}${b.en}.`, ma: 'emoji', mb: 'emoji' });

const senses = pairsTopic([
  P(I('eyes', '👀', 'ojos'), I('sight', '🌈', 'vista')), P(I('ears', '👂', 'orejas'), I('hearing', '🎵', 'oído')), P(I('nose', '👃', 'nariz'), I('smell', '🌸', 'olfato')),
  P(I('tongue', '👅', 'lengua'), I('taste', '🍋', 'gusto')), P(I('skin', '✋', 'piel'), I('touch', '🧸', 'tacto')),
], { q: a => `Which sense do we use with our ${a.en}?`, fact: (a, b) => `We use our ${a.en} for ${b.en}.` });

const organs = pairsTopic([
  P(I('heart', '🫀', 'corazón'), I('pumps blood', '🩸', 'bombea sangre')), P(I('lungs', '🫁', 'pulmones'), I('help you breathe', '💨', 'respirar')),
  P(I('brain', '🧠', 'cerebro'), I('controls the body', '🎮', 'controla el cuerpo')), P(I('stomach', '🍽️', 'estómago', 0, { text: 'stomach' }), I('digests food', '🥪', 'digiere')),
  P(I('bones', '🦴', 'huesos'), I('support the body', '🏗️', 'sostienen')), P(I('muscles', '💪', 'músculos'), I('help you move', '🏃', 'mueven'), 1),
  P(I('skin', '✋', 'piel', 0, { id: 'skin2' }), I('protects the body', '🛡️', 'protege'), 2),
], { q: a => `What ${/s$/.test(a.en) ? 'do' : 'does'} the ${a.en} do?`, fact: (a, b) => `The ${a.en} ${agree(/s$/.test(a.en), b.en)}.`, ma: 'both', mb: 'text' });

const plants = pairsTopic([
  P(I('root', '🌱', 'raíz'), I('takes in water from the soil', '💧', 'absorbe agua')), P(I('stem', '🎋', 'tallo'), I('holds the plant up', '⬆️', 'sujeta la planta')),
  P(I('leaf', '🍃', 'hoja'), I('makes food with sunlight', '☀️', 'fabrica alimento')), P(I('flower', '🌸', 'flor'), I('makes seeds', '🌰', 'produce semillas')),
  P(I('fruit', '🍎', 'fruto'), I('protects the seeds', '🛡️', 'protege las semillas')), P(I('seed', '🌰', 'semilla', 0, { id: 'seed2' }), I('grows into a new plant', '🪴', 'nueva planta')),
], { q: a => `What does the ${a.en} do?`, fact: (a, b) => `The ${a.en} ${b.en}.`, ma: 'both', mb: 'text' });

const capitals = pairsTopic([
  ['Spain', '🇪🇸', 'Madrid', 0], ['France', '🇫🇷', 'Paris', 0], ['Italy', '🇮🇹', 'Rome', 0], ['Portugal', '🇵🇹', 'Lisbon', 0], ['the United Kingdom', '🇬🇧', 'London', 0],
  ['Germany', '🇩🇪', 'Berlin', 1], ['Japan', '🇯🇵', 'Tokyo', 1], ['China', '🇨🇳', 'Beijing', 1], ['Egypt', '🇪🇬', 'Cairo', 1], ['Mexico', '🇲🇽', 'Mexico City', 1],
  ['Morocco', '🇲🇦', 'Rabat', 2], ['the USA', '🇺🇸', 'Washington D.C.', 2], ['Argentina', '🇦🇷', 'Buenos Aires', 2], ['Australia', '🇦🇺', 'Canberra', 3], ['Canada', '🇨🇦', 'Ottawa', 3], ['Brazil', '🇧🇷', 'Brasília', 3],
].map(([c, f, cap, t]) => P(I(c, f, c, 0, { text: c.replace(/^the /, '') }), I(cap, '🏙️', cap, 0, { text: cap }), t + 6)),
{ q: a => `What is the capital of ${a.en}?`, fact: (a, b) => `${b.en} is the capital of ${a.en}.`, ma: 'both', mb: 'text' });

const road = pairsTopic([
  P(I('red light', '🔴', 'luz roja'), I('stop', '🛑', 'parar')), P(I('green light', '🟢', 'luz verde'), I('go', '🚶', 'cruzar')),
  P(I('amber light', '🟡', 'luz ámbar'), I('wait', '✋', 'esperar')), P(I('zebra crossing', '🦓', 'paso de cebra'), I('cross here', '🚸', 'cruza aquí')),
  P(I('seat belt', '🚗', 'cinturón'), I('click it on', '🔒', 'abróchalo'), 1), P(I('bike', '🚲', 'bici'), I('helmet', '⛑️', 'casco'), 1),
], { q: a => `${cap(a.en)}: what do you do?`, fact: (a, b) => `${cap(a.en)}: ${b.en}.`, ma: 'both', mb: 'both' });

const seasonsPairs = pairsTopic([
  P(I('winter', '⛄', 'invierno'), I('coat', '🧥', 'abrigo')), P(I('summer', '☀️', 'verano'), I('swimsuit', '🩱', 'bañador')),
  P(I('autumn', '🍂', 'otoño'), I('umbrella', '☂️', 'paraguas')), P(I('spring', '🌸', 'primavera'), I('flowers', '🌷', 'flores')),
], { q: a => `What do you need in ${a.en}?`, fact: (a, b) => `In ${a.en} we need ${b.en === 'flowers' ? 'flowers' : art(b.en) + ' ' + b.en}.` });

const placesTown = {
  ...pairsTopic([
    P(I('sick', '🤒', 'enfermo'), I('hospital', '🏥', 'hospital')), P(I('learn', '✏️', 'aprender'), I('school', '🏫', 'colegio')),
    P(I('borrow books', '📚', 'libros'), I('library', '🏛️', 'biblioteca')), P(I('buy food', '🛒', 'comprar'), I('supermarket', '🏪', 'supermercado')),
    P(I('play', '🛝', 'jugar'), I('park', '🌳', 'parque')), P(I('send a letter', '✉️', 'carta'), I('post office', '📮', 'correos'), 1),
    P(I('save money', '💶', 'dinero'), I('bank', '🏦', 'banco'), 2), P(I('take a plane', '🧳', 'avión'), I('airport', '🛫', 'aeropuerto'), 2),
    P(I('see a film', '🍿', 'película'), I('cinema', '🎬', 'cine'), 1),
  ], { q: a => (a.en === 'sick' ? 'Where do you go when you are sick?' : `Where do you go to ${a.en}?`), fact: (a, b) => (a.en === 'sick' ? `When you are sick you go to the ${b.en}.` : `You go to the ${b.en} to ${a.en}.`), ma: 'emoji', mb: 'both' }),
};

// ============================ VERDADERO / FALSO ============================
const F = (s, a, t, fix, emoji) => ({ s, a, t, fix, emoji });
function factsTopic(list, ...extra) {
  return {
    facts(d) {
      if (extra.length && Math.random() < 0.4) return pick(extra).facts(d);
      const ok = list.filter(f => f.t <= d);
      const minT = Math.min(...list.map(f => f.t));
      return pick(ok.length ? ok : list.filter(f => f.t === minT));
    },
  };
}
const scienceFacts = factsTopic([
  F('Fish live in water.', true, 0, '', '🐟'), F('Cows can fly.', false, 0, 'Cows can’t fly.', '🐮'), F('We see with our eyes.', true, 0, '', '👀'),
  F('We hear with our nose.', false, 0, 'We hear with our ears.', '👃'), F('Plants need water.', true, 0, '', '🌱'), F('The Sun is cold.', false, 0, 'The Sun is very hot.', '☀️'),
  F('Birds have feathers.', true, 0, '', '🐦'), F('Ice is hot.', false, 0, 'Ice is cold.', '🧊'),
  F('Bees make honey.', true, 2, '', '🐝'), F('A caterpillar turns into a butterfly.', true, 2, '', '🐛'), F('Plants need sunlight to grow.', true, 2, '', '🌻'),
  F('A rock is a living thing.', false, 2, 'A rock is a non-living thing.', '🪨'), F('Chicks come from eggs.', true, 2, '', '🐣'), F('Snakes have legs.', false, 2, 'Snakes have no legs.', '🐍'),
  F('Roots take water from the soil.', true, 4, '', '🌱'), F('Leaves make food for the plant.', true, 4, '', '🍃'), F('A whale is a fish.', false, 4, 'A whale is a mammal.', '🐋'),
  F('Spiders are insects.', false, 4, 'Spiders are arachnids. They have eight legs.', '🕷️'), F('Insects have six legs.', true, 4, '', '🐞'), F('Frogs are amphibians.', true, 4, '', '🐸'),
  F('A lion is a herbivore.', false, 4, 'A lion is a carnivore.', '🦁'), F('Water boils at 100 degrees Celsius.', true, 4, '', '♨️'), F('Ice is water in a solid state.', true, 4, '', '🧊'),
  F('The heart pumps blood around the body.', true, 6, '', '🫀'), F('We use our lungs to breathe.', true, 6, '', '🫁'), F('Mammals feed their babies with milk.', true, 6, '', '🍼'),
  F('Bats are birds.', false, 6, 'Bats are mammals.', '🦇'), F('An octopus is a vertebrate.', false, 6, 'An octopus is an invertebrate.', '🐙'),
  F('Steam is water in a gas state.', true, 6, '', '♨️'), F('The skeleton protects our organs.', true, 6, '', '🦴'),
  F('Plants take in carbon dioxide and give out oxygen.', true, 7, '', '🌳'), F('Producers make their own food.', true, 7, '', '🌿'),
  F('The Moon is a star.', false, 7, 'The Moon is a satellite of the Earth.', '🌙'), F('The Sun is a planet.', false, 7, 'The Sun is a star.', '☀️'),
  F('Mars is called the Red Planet.', true, 7, '', '🔴'), F('Jupiter is the biggest planet in the Solar System.', true, 7, '', '🪐'),
], classes, living);

const socialFacts = factsTopic([
  F('A doctor helps sick people.', true, 0, '', '🧑‍⚕️'), F('A firefighter cooks food in a restaurant.', false, 0, 'A chef cooks food in a restaurant.', '🧑‍🚒'),
  F('A plane can fly.', true, 0, '', '✈️'), F('A boat travels on roads.', false, 0, 'A boat travels on water.', '⛵'), F('It is cold in winter.', true, 0, '', '⛄'),
  F('There are seven days in a week.', true, 2, '', '📅'), F('There are four seasons in a year.', true, 2, '', '🍂'), F('Sunday comes after Monday.', false, 2, 'Tuesday comes after Monday.', '📅'),
  F('We go to the library to borrow books.', true, 2, '', '📚'), F('We cross the road when the light is red.', false, 1, 'We stop when the light is red.', '🔴'),
  F('There are twelve months in a year.', true, 4, '', '🗓️'), F('December is the first month of the year.', false, 4, 'January is the first month of the year.', '🗓️'),
  F('An island has water all around it.', true, 4, '', '🏝️'), F('Rivers flow into the sea.', true, 4, '', '🏞️'), F('Spain is in Europe.', true, 4, '', '🇪🇸'),
  F('Japan is in Africa.', false, 4, 'Japan is in Asia.', '🇯🇵'),
  F('Madrid is the capital of Spain.', true, 5, '', '🇪🇸'), F('There are seven continents.', true, 6, '', '🌍'), F('The Pacific is the largest ocean.', true, 6, '', '🌊'),
  F('The Pyrenees are mountains between Spain and France.', true, 6, '', '⛰️'), F('Paris is the capital of Italy.', false, 6, 'Paris is the capital of France. Rome is the capital of Italy.', '🗼'),
  F('The Earth spins around once every day.', true, 6, '', '🌍'), F('The Earth takes one year to go around the Sun.', true, 6, '', '☀️'),
  F('The Teide is the highest mountain in Spain.', true, 7, '', '🌋'), F('The Ebro river flows into the Mediterranean Sea.', true, 7, '', '🏞️'),
  F('The Guadalquivir flows into the Atlantic Ocean.', true, 7, '', '🏞️'), F('The Tagus is the longest river in the Iberian Peninsula.', true, 7, '', '🏞️'),
  F('The Middle Ages came before Prehistory.', false, 7, 'Prehistory came before the Middle Ages.', '🏰'), F('Spain has seventeen autonomous communities.', true, 7, '', '🇪🇸'),
  F('The Canary Islands are in the Mediterranean Sea.', false, 7, 'The Canary Islands are in the Atlantic Ocean.', '🏝️'), F('The Balearic Islands are in the Mediterranean Sea.', true, 7, '', '🏝️'),
], transportSort, continents);

const englishFacts = factsTopic([
  F('A banana is yellow.', true, 2, '', '🍌'), F('Grass is blue.', false, 2, 'Grass is green.', '🌿'), F('A cat says “moo”.', false, 2, 'A cow says “moo”. A cat says “meow”.', '🐱'),
  F('We wear a hat on our head.', true, 2, '', '🎩'), F('We wear socks on our hands.', false, 2, 'We wear socks on our feet.', '🧦'), F('Snow is white.', true, 2, '', '❄️'),
  F('The sky is green.', false, 2, 'The sky is blue.', '🌤️'), F('Fish can swim.', true, 2, '', '🐟'), F('A dog has four legs.', true, 2, '', '🐶'), F('An elephant is small.', false, 2, 'An elephant is big.', '🐘'),
  F('“Big” is the opposite of “small”.', true, 5, '', '🐘'), F('The past of “go” is “goed”.', false, 6, 'The past of “go” is “went”.', '🚶'),
  F('We say “an apple”.', true, 6, '', '🍎'), F('We say “a elephant”.', false, 6, 'We say “an elephant”.', '🐘'), F('“Children” is the plural of “child”.', true, 7, '', '🧒'),
  F('“Mouses” is the plural of “mouse”.', false, 7, '“Mice” is the plural of “mouse”.', '🐭'),
], opposites);

// ============================ REGISTRO DE TEMAS ============================
export const TOPICS = {
  animals: vocabTopic(V.animals), colors: vocabTopic(V.colors, FRAMES.colors), food: vocabTopic(V.food), body: vocabTopic(V.body),
  clothes: vocabTopic(V.clothes), weather: vocabTopic(V.weather, FRAMES.weather), transport: vocabTopic(V.transport), school: vocabTopic(V.school),
  family: vocabTopic(V.family, FRAMES.family), actions: vocabTopic(V.actions, FRAMES.actions), feelings: vocabTopic(V.feelings, FRAMES.feelings),
  house: vocabTopic(V.house), shapes: vocabTopic(V.shapes), jobs: vocabTopic(V.jobs, FRAMES.jobs), places: vocabTopic(V.places), everyday: vocabTopic(V.everyday),
  scienceWords: vocabTopic(V.scienceWords), worldWords: vocabTopic(V.worldWords), plants,
  alphabet, opposites, pastTense, articles,
  add: mathTopic('add'), sub: mathTopic('sub'), mul: mathTopic('mul'), div: mathTopic('div'), mixed: mathTopic('mixed'), numbers,
  living, healthy, moves, diet, classes, vertebrates, matter, transportSort, landscapes, naturalMade, continents, vocabCats,
  lifeCycles, foodChains, timeSeq, space, history,
  jobsTools, homes, senses, organs, capitals, road, seasonsPairs, placesTown,
  scienceFacts, socialFacts, englishFacts,
};
