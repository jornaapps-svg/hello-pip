# Hello Pip! — juegos educativos en inglés (4–10 años)

App web instalable (PWA) para aprender inglés, matemáticas, Natural Science y Social Science en inglés, de 4 a 10 años.

- **Original:** la mascota Pip, el nombre y los juegos son propios.
- **Sin dependencias:** HTML, CSS y JavaScript con módulos, sin librerías ni proceso de compilación.
- **Voz:** usa la síntesis de voz del navegador.
- **Privacidad:** sin cuentas, sin anuncios y sin enviar datos. Todo se guarda en el dispositivo.
- **Sin conexión:** funciona offline tras la primera visita.

## Probarla

```powershell
cd hello-pip
python -m http.server 5173
```

Abre <http://localhost:5173>. Tiene que servirse por HTTP: con doble clic sobre `index.html` no funciona.

**En móvil o tablet**
- Para probarla en la misma wifi, ejecuta `python -m http.server 5173 --bind 0.0.0.0` y abre `http://IP-del-PC:5173`.
- Para instalarla como app y usarla sin conexión hace falta HTTPS, por ejemplo GitHub Pages, Netlify o el servidor del centro.

## Niveles

- **Edad:** cada perfil tiene una edad de 4 a 10 años. Se elige al crearlo y se cambia en la zona de padres.
- **Dificultad:** de 0 a 8, igual a *edad − 4* más un ajuste por actividad.
  - Con 3 estrellas, esa actividad sube un nivel ("Level up!").
  - Con 1 estrella, baja uno.
  - El ajuste llega como máximo a ±2 niveles sobre la edad.
- **Qué actividades se ven:** solo las adecuadas para la edad (`min`/`max` en `js/catalog.js`).
- **Lectura:** a partir de 6 años las preguntas también se muestran escritas; antes son solo orales.

## Tipos de juego (17)

| Juego | Mecánica | Ejemplos |
|---|---|---|
| ❓ Quiz | Escucha o lee y toca la respuesta (también "¿cuál es diferente?") | Animales, sumas, capitales |
| ⚖️ True or false | Frase hablada y escrita; ✔ o ✖, con corrección | Ciencia, geografía de España |
| 🃏 Memory | Parejas iguales, o palabra-dibujo / operación-resultado | Animales, número-palabra |
| 🔗 Match it | Unir dos columnas tocando | Opuestos, órganos y función, capitales |
| 🧺 Sort it | Tocar la cesta correcta, sin arrastrar | Vivo/no vivo, sólido/líquido/gas, grupos animales |
| 🔢 In order | Ordenar tarjetas | Ciclos de vida, meses, planetas, edades de la historia |
| 🔤 Spell it | Letras en orden, con letras fantasma para los pequeños | Vocabulario |
| 🎈 Balloon rescue | Tipo ahorcado; los globos de Pip explotan | Vocabulario, ciencia, geografía |
| 🐥 Duck bridge | Tipo Lemmings: los patitos andan solos; cada respuesta construye un puente; tocar un patito lo para y hace de barrera | Sumas, tablas, animales |
| 🧩 Slide puzzle | Puzzle deslizante 2×2 a 4×4, con botón "Peek" | Animales, comida, transporte |
| 🫧 Bubble pop | Explota las burbujas que cumplen la regla | Pares/impares, vocales, "make 10" |
| 🧺 Catch it | Mueve la cesta y atrapa lo correcto | Comida sana, países |
| 🔨 Pop-up holes | Tipo topos | Múltiplos, animales que nadan |
| 🐍 Number snake | Come la siguiente ficha de la serie | Contar de 2 en 2… de 9 en 9, alfabeto |
| 🧭 Maze | Laberinto con up/down/left/right (north/south/east/west desde nivel 6) | Orientación |
| 🖐️ Count | Toca para contar en voz alta y elige el número | Números 1–20 |
| 🎵 Pip says | Tipo Simon: repite la secuencia que dice Pip | Colores, animales |

Hay **103 actividades** repartidas en 5 mundos: English, Maths, Science, My World (Social Science) y Arcade.

## Contenidos por área

- **Inglés:** animales, colores, comida, cuerpo, ropa, tiempo, transporte, colegio, familia, acciones, sentimientos, casa y formas. Además alfabeto, opuestos, *a/an* y pasado irregular.
- **Matemáticas:**
  - Contar, comparar, ordenar, número-palabra.
  - Sumas y restas progresivas, de ≤5 con dibujos hasta 3 cifras.
  - Tablas, divisiones, cálculo mental, series, pares/impares y múltiplos.
- **Natural Science:**
  - Cuerpo y sentidos, comida sana, vivo/no vivo.
  - Cómo se mueven y qué comen los animales, grupos de vertebrados, vertebrados/invertebrados.
  - Partes de la planta, ciclos de vida, cadenas alimentarias, estados de la materia, órganos y sistema solar.
- **Social Science:**
  - Oficios y herramientas, lugares del pueblo, transporte, seguridad vial.
  - Estaciones, días y meses.
  - Paisajes de costa/interior, natural/artificial, continentes, capitales, ríos y montañas de España, capas de la Tierra y edades de la historia.

La secuencia se inspira en las programaciones de primaria bilingüe (Natural/Social Science):
- **Pequeños:** cuerpo, plantas, animales, oficios y transporte.
- **Medianos:** clasificación animal, paisajes y sistema solar.
- **Mayores:** ecosistemas, relieve e historia.

## Añadir contenido

Todo el contenido está en `js/content.js`, organizado por temas. Cada tema ofrece uno o varios generadores: `choice`, `pairs`, `sort`, `sequence`, `facts`, `word`, `rule`, `series` o `items`.
- **Ampliar un tema:** añade elementos a sus listas. El último número de cada fila es el nivel mínimo (0–8).
- **Crear una actividad:** añade una línea en `js/catalog.js`:

  ```js
  A('s23', 'science', 'sort', 'matter', 'My new activity', 8)
  //  id     mundo     juego   tema      título            edad mínima
  ```

- **Comprobar:** la app descarta, con un aviso en la consola, las actividades cuyo tema no tiene lo que pide el juego.
- **Nuevo tipo de juego:** crea `js/games/mijuego.js` con `{ id, name, icon, start(ctx) }` y regístralo en `app.js` y en `NEEDS`. El objeto `ctx` incluye:
  - `ctx.topic`, `ctx.d`, `ctx.reading`
  - `say`, `sfx`, `mood`, `progress`, `track`
  - `on`, `later`, `loop`, `finish(puntuación 0–1)`

Si cambias archivos con la app ya instalada, sube `CACHE` en `sw.js`.

## Voz e instrucciones

- **Antes de cada actividad** aparece una tarjeta "¿cómo se juega?" leída en voz alta, en español o en inglés (se elige en la zona de padres). El botón ❓ la repite durante el juego. También se puede configurar para que solo salga la primera vez de cada juego.
- **La app elige la mejor voz del dispositivo:** primero las Premium/Mejoradas/Natural/Neural, luego las de Google, y evita las voces de broma de Apple. En la zona de padres se puede fijar otra voz para inglés y otra para español y probarlas.
- **Habla frase a frase**, con pausas. La velocidad por defecto es 0,8 y se puede bajar hasta 0,5.
- **Voces mejores, gratis:**
  - **iPad/iPhone:** Ajustes → Accesibilidad → Contenido leído → Voces → descarga una voz Mejorada o Premium (Ava, Zoe, Evan…).
  - **Android:** Ajustes → Idiomas → Salida de texto a voz → Google → Instalar datos de voz.

## Limitaciones conocidas

- **Voz:** la calidad depende del dispositivo. En Android/Chrome suele haber voz en inglés; en algunos Windows hay que instalarla.
- **Banderas:** Windows no muestra los emojis de banderas y aparecen como letras (ES, FR…). En Android e iOS se ven bien.
- **Pruebas:** se ha probado en un navegador de escritorio emulando móvil y tablet, no en dispositivos reales.
