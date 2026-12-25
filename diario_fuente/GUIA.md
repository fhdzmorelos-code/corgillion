# Consignas nuevas del Diario

Cada día se estrenan 7 consignas en cada una de las 6 categorías (42). Si un día no tiene las suyas, el Diario recicla anteriores.

## Pasos

1. `python3 diario_fuente/diario.py falta DESDE HASTA` dice qué días faltan.
2. Escribe `tanda.json` **fuera del repositorio** (formato abajo).
3. Revisa con `parecidas` que las ideas no existan ya. Que cambie solo un número o una letra está bien en Pokémon; en las demás categorías busca temas nuevos.
4. `python3 diario_fuente/diario.py poner tanda.json`. Si algo está mal no escribe nada y dice qué corregir. Al final prueba el juego y debe decir `TODO BIEN`.
5. `git pull --rebase`, commit y push a `main`. GitHub Pages lo publica en un par de minutos.

## Formato de la tanda

```json
{"fecha": "2026-12-27",
 "clasica":   [{"q": "Nombra algo que ... (por ejemplo, ...)", "en": "Name ...", "n": ["nivel 0", "nivel 1", "nivel 2", "nivel 3", "nivel 4", "nivel 5"]}],
 "deportes":  [ igual ],
 "geografia": [ igual ],
 "cine":      [ igual, o con "cruce" en lugar de "n" ],
 "pokemon":   [{"q": "Nombra un Pokémon ...", "en": "Name ...", "regla": {"tipo": ["Agua"], "peso_max": 10}}],
 "historia":  [{"q": "¿En qué año ...?", "anio": 1914, "en": "In what year ...?"}]}
```

- Cada nivel es una lista separada por `;` y los otros nombres de una respuesta van con `/`: `"Perro/Dog;Gato/Cat"`. No repitas un nombre en dos respuestas.
- Nivel 0 = lo primero que diría cualquiera (10 pts) ... 4 = raro (80 pts), 5 = Hueso de Oro (100 pts).
- **Siempre 1 o 2 Huesos de Oro por consigna.** Tienen que ser difíciles, pero posibles: algo que alguien que sabe del tema podría decir.
- Reglas de Pokémon: las condiciones están en `data/reglas.js` ("Reglas declarativas"). Deben dar de 12 a 160 Pokémon. El Hueso de Oro sale solo.
- `cruce` arma la lista con respuestas que ya existen: une las consignas de cada grupo y se queda con lo que esté en todos los grupos. `bancos` da los textos exactos.

```json
{"q": "Nombra un western que haya ganado al menos un Óscar (1,000+ votos en IMDb)", "en": "...",
 "cruce": {"grupos": [[{"cat": "cine", "q": "Nombra un western (Western en IMDb, 1,000+ votos)"}],
                      [{"cat": "cine", "q": "Nombra una película que haya ganado al menos un Óscar"}]],
           "empieza": [], "termina": [], "una_palabra": false, "excluir": [], "oro": ["Cimarrón (1931)"]}}
```

## Calidad

- De 25 a 60 respuestas en las escritas a mano; las listas cerradas (campeones, países) van completas.
- Todo lo que cuenta como correcto debe serlo. Comprueba en internet las listas cerradas y los años que no sean obvios.
- En Historia el año no debe aparecer ni deducirse de la consigna, y no debe haber dos fechas discutidas.
- Español de México, tuteo, comillas rectas "". Nada de temas de violencia sexual, tragedias recientes ni burlas.
- Mezcla: cosas cotidianas, comida, animales, música, videojuegos; fútbol, NBA, NFL, béisbol y otros deportes; un par de temas de la fecha si los hay.
- En cine evita consignas de un solo actor o director poco conocido. En Clásica no pongas anime muy específico.
- No borres ni cambies consignas de días anteriores.
