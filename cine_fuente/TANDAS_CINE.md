# Cómo agregar una tanda de consignas a Cine y series

> Antes de crear consignas, lee también `GUIA_CONSIGNAS.md`: ahí está lo que al dueño le gusta y lo que no, por categoría.

Cada tanda agrega entre 20 y 40 consignas nuevas y se publica sola. Úsalo así cuando se pida "otra tanda de cine".

## 1. Elegir consignas que todavía no existan
- Mira qué hay: los textos en `reglas_cine.json` (bloques) y en `data/cine_mano.js`.
- Ideas que salen por REGLA (se generan con IMDb + Wikidata, sin escribir respuestas):
  - Actores y directores: el dueño casi no los ubica. Nunca hagas uno solo; júntalos de 2 o 3 en una consigna ("Tom Hanks o Robin Williams") y solo con súper conocidos (los que reconoce: Hanks, DiCaprio, Pitt, Will Smith, Cruise, Depp, Robin Williams, Keanu Reeves, Jim Carrey, Morgan Freeman, Samuel L. Jackson, Nicolas Cage, Adam Sandler, Schwarzenegger, Gosling, Hugh Jackman, Damon, Bale, Al Pacino, La Roca, Jackie Chan, Derbez, McConaughey, Robert Downey Jr., Chris Evans; directores: Nolan, Spielberg, Del Toro, Tarantino, Scorsese). Prefiere otras tandas.
  - `"reparto": "Q…"` actores y actrices (busca el QID con `python buscar.py "reparto:nombre"`), también actores mexicanos y latinos.
  - `"director": "Nombre"` directores (mínimo 15 películas en la base o queda fuera de rango).
  - `"productora"`, `"cadena"` (Netflix, HBO, Disney+, Prime Video, Apple TV+, Nickelodeon, Cartoon Network, BBC…), `"franquicia"`, `"saga"`, `"universo"`.
  - `"tipo": "serie"` con género, década, país, idioma o `temporadas_min`.
  - Décadas, países (`pais` ISO-3), idiomas, géneros de IMDb, duración, calificación, `premio`/`nominada`, `basada`.
  - Con `"persona": "director"` o `"persona": "reparto"` la respuesta es una persona (ej. "Nombra un actor que haya salido en una película de Pixar").
- Ideas escritas a mano (van en `data/cine_mano.js`, mismo formato que el resto: `["Nombra…", n0, n1, n2, n3, n4, n5]`):
  - personajes de series y películas famosas (Friends, The Office, Breaking Bad, Stranger Things, Harry Potter, Star Wars…),
  - caricaturas, telenovelas, frases, objetos o lugares de una saga. Mínimo 25 respuestas, sin inventar.
  - Si `data/cine_mano.js` no existe, créalo con `CC.add("cine", null, [ ...filas... ]);` y cárgalo en `index.html`
    justo después de `data/cine_modo.js`. Agrégalo también a `IGNORAR`… no: este SÍ debe validarse (no lo agregues a IGNORAR).

## 2. Probar las reglas
- Escribe un archivo `lote.json` con `[[texto, regla], ...]` y corre `python -X utf8 probar_lote.py lote.json`.
- Quita las que salgan con `XX` (menos de 15 respuestas) y revisa que los ejemplos de nivel 0 tengan sentido.
- Ojo con `pais` solo: Wikidata cuenta coproducciones (sale "Blade Runner" como china). Combínalo con `idioma` y revisa el nivel 0; si sigue raro, no la uses.
- Texto: "Nombra una película …" / "Nombra una serie …"; si la regla depende de IMDb, aclara "(1,000+ votos en IMDb)".

## 3. Guardar y generar
- Agrega un bloque nuevo al final de `reglas_cine.json`: `{"since": null, "cat": "cine", "filas": [...]}` (sin repetir textos).
- `python -X utf8 generar_cine.py` (debe decir "0 fuera de rango").
- Traduce cada consigna nueva en `data/en_cine.js` (y las de `cine_mano.js` también).
- Sube la versión `?v=` de `cine_reglas.js`, `cine_nombres.js`, `en_cine.js` y `cine_mano.js` en `index.html`.

## 4. Revisar y publicar
- `python -X utf8 validar_datos.py` → 0 errores.
- En el navegador (preview corgi-cava): que no haya errores en consola y que `CC.cats.cine.prompts` creció y `CC.qEN` traduce todas.
- `git pull --rebase` (la tarea diaria también publica) y luego commit + push a main.
- No tocar `data/diarias.js` ni `data/diarias/`, `reglas_diarias.js` ni `en_consignas.js` (son de la tarea diaria).
