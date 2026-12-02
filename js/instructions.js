// Instrucciones de cada tipo de juego, en español y en inglés sencillo.
// Se leen en voz alta antes de empezar y con el botón ❓ durante el juego.
export const INSTRUCTIONS = {
  quiz: {
    es: 'Escucha a Pip y toca la respuesta correcta. Si quieres oírlo otra vez, toca el altavoz.',
    en: 'Listen to Pip. Then tap the right answer. Tap the speaker to listen again.',
  },
  oddone: {
    es: 'Mira los dibujos. Uno no es como los demás. ¡Tócalo!',
    en: 'Look at the pictures. One is different. Tap it!',
  },
  truefalse: {
    es: 'Escucha la frase. Si es verdad, toca el tic verde. Si no es verdad, toca la cruz roja.',
    en: 'Listen. If it is true, tap the green tick. If it is false, tap the red cross.',
  },
  memory: {
    es: 'Toca dos cartas para darles la vuelta. Busca las parejas que van juntas.',
    en: 'Tap two cards to turn them over. Find the pairs.',
  },
  match: {
    es: 'Toca una tarjeta de la izquierda y después su pareja de la derecha.',
    en: 'Tap a card on the left. Then tap its partner on the right.',
  },
  sort: {
    es: 'Mira el dibujo de arriba y toca la cesta donde va.',
    en: 'Look at the picture. Tap the right basket.',
  },
  sequence: {
    es: 'Pon las tarjetas en orden. Toca primero la que va primero, luego la segunda, y así.',
    en: 'Put the cards in order. Tap the first one, then the next one.',
  },
  spell: {
    es: 'Escucha la palabra y toca las letras en orden para escribirla.',
    en: 'Listen to the word. Tap the letters in order.',
  },
  hangman: {
    es: 'Adivina la palabra tocando letras. Si la letra no está, explota un globo. ¡Salva a Pip antes de que se acaben!',
    en: 'Guess the word. Tap the letters. If the letter is not there, a balloon pops. Save Pip!',
  },
  walkers: {
    es: 'Los patitos caminan hacia su casa, pero hay agujeros. Responde bien para construir puentes. Si un patito va a caer, tócalo y se parará. Tócalo otra vez para que siga.',
    en: 'The ducklings are walking home. Answer to build the bridges. Tap a duckling to stop it. Tap it again to go.',
  },
  puzzle: {
    es: 'Toca una pieza que esté al lado del hueco para moverla. Ordena las piezas hasta ver el dibujo. Si necesitas ayuda, toca Peek.',
    en: 'Tap a piece next to the gap to move it. Make the picture. Tap Peek for help.',
  },
  bubbles: {
    es: 'Escucha a Pip. Explota solo las burbujas que te pide. ¡Cuidado con las demás!',
    en: 'Listen to Pip. Pop only the right bubbles!',
  },
  catcher: {
    es: 'Mueve la cesta con las flechas o tocando la pantalla. Atrapa solo lo que te pide Pip.',
    en: 'Move the basket. Catch only the right things!',
  },
  whack: {
    es: 'Van a salir cosas de los agujeros. Tócalas rápido, pero solo si son las que pide Pip.',
    en: 'Things pop up from the holes. Tap only the right ones, fast!',
  },
  snake: {
    es: 'Mueve la serpiente con las flechas o deslizando el dedo. Come los números en orden, sin chocar con las paredes. Pulsa el botón verde para empezar.',
    en: 'Move the snake with the arrows. Eat the numbers in order. Press the green button to start.',
  },
  maze: {
    es: 'Lleva a Pip hasta el premio usando las flechas. Pip te dirá cada dirección en inglés.',
    en: 'Help Pip get to the prize. Use the arrows.',
  },
  count: {
    es: 'Toca cada dibujo para contarlo en inglés. Después toca el número correcto.',
    en: 'Tap each picture to count it. Then tap the right number.',
  },
  simon: {
    es: 'Mira y escucha a Pip. Cuando termine, toca los dibujos en el mismo orden.',
    en: 'Watch and listen to Pip. Then tap the pictures in the same order.',
  },
};

export const instructionKey = act => (act.via === 'oddone' ? 'oddone' : act.g);
