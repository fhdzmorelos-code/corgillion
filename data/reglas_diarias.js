// Consignas de Pokémon creadas cada día por REGLA (sin lista de respuestas): la base de datos decide quién es respuesta válida.
// Cada regla va en UNA línea, con JSON válido. Condiciones disponibles: ver el comentario de data/reglas.js.
// Esta carpeta se carga DESPUÉS de data/reglas.js. La tarea diaria añade bloques al final:
//
// CC.regla("pokemon", { since: "AAAA-MM-DD" }, [
//   ["Nombra un Pokémon de tipo Fuego que no sea de la primera generación", {"tipo": ["Fuego"], "gen_min": 2}],
// ]);

CC.regla("pokemon", { since: "2026-11-19" }, [
  ["Nombra un Pokémon de tipo Fantasma que pese menos de 10 kilos", {"tipo": ["Fantasma"], "peso_max": 9.9}],
  ["Nombra un Pokémon de tipo Eléctrico que mida un metro o más", {"tipo": ["Eléctrico"], "alt_min": 1}],
  ["Nombra un Pokémon con dos tipos que pese 200 kilos o más", {"num_tipos": 2, "peso_min": 200}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra R", {"termina": "r"}],
  ["Nombra un Pokémon de color verde que no sea de tipo Planta", {"color": "Verde", "sin_tipo": ["Planta"]}],
  ["Nombra un Pokémon de tipo Hada de la quinta generación o anteriores", {"tipo": ["Hada"], "gen_max": 5}],
  ["Nombra un Pokémon que habite en el bosque", {"habitat": "bosque"}]
]);

CC.regla("pokemon", { since: "2026-11-20" }, [
  ["Nombra un Pokémon de tipo Agua que pese 100 kilos o más", {"tipo": ["Agua"], "peso_min": 100}],
  ["Nombra un Pokémon que sea de tipo Planta y Veneno a la vez", {"tipos": ["Planta", "Veneno"]}],
  ["Nombra un Pokémon que habite en la ciudad", {"habitat": "ciudad"}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra A", {"termina": "a"}],
  ["Nombra un Pokémon con 110 o más de ataque especial base que no sea legendario ni mítico", {"ataque_esp_min": 110, "leg": "no"}],
  ["Nombra un Pokémon de color rojo", {"color": "Rojo"}],
  ["Nombra un Pokémon de tipo Volador con 100 o más de velocidad base", {"tipo": ["Volador"], "velocidad_min": 100}]
]);

CC.regla("pokemon", { since: "2026-11-21" }, [
  ["Nombra un Pokémon de tipo Tierra que también tenga otro tipo", {"tipo": ["Tierra"], "num_tipos": 2}],
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra C", {"empieza": "c"}],
  ["Nombra un Pokémon de color gris", {"color": "Gris"}],
  ["Nombra un Pokémon que habite en praderas", {"habitat": "pradera"}],
  ["Nombra un Pokémon de tipo Roca con 100 o más de defensa base", {"tipo": ["Roca"], "defensa_min": 100}],
  ["Nombra un Pokémon con 100 o más de PS base que no sea legendario ni mítico", {"ps_min": 100, "leg": "no"}]
]);

CC.regla("pokemon", { since: "2026-11-22" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra P", {"empieza": "p"}],
  ["Nombra un Pokémon con 110 o más de defensa especial base que no sea legendario ni mítico", {"defensa_esp_min": 110, "leg": "no"}],
  ["Nombra un Pokémon cuyas estadísticas base sumen 600 o más", {"total_min": 600}],
  ["Nombra un Pokémon de tipo Hielo que también tenga otro tipo", {"tipo": ["Hielo"], "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Acero que pese 100 kilos o más", {"tipo": ["Acero"], "peso_min": 100}],
  ["Nombra un Pokémon de tipo Veneno que no sea de la primera generación", {"tipo": ["Veneno"], "gen_min": 2}]
]);

CC.regla("pokemon", { since: "2026-11-23" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra B", {"empieza": "b"}],
  ["Nombra un Pokémon de tipo Lucha que también tenga otro tipo", {"tipo": ["Lucha"], "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Planta que mida un metro o más", {"tipo": ["Planta"], "alt_min": 1}],
  ["Nombra un Pokémon de la tercera generación de un solo tipo", {"gen": 3, "num_tipos": 1}],
  ["Nombra un Pokémon de tipo Eléctrico con 100 o más de velocidad base", {"tipo": ["Eléctrico"], "velocidad_min": 100}],
  ["Nombra un Pokémon que habite en el campo", {"habitat": "campo"}]
]);

CC.regla("pokemon", { since: "2026-11-24" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra D", {"empieza": "d"}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra N", {"termina": "n"}],
  ["Nombra un Pokémon de tipo Bicho que también tenga otro tipo", {"tipo": ["Bicho"], "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Dragón que pese 100 kilos o más", {"tipo": ["Dragón"], "peso_min": 100}],
  ["Nombra un Pokémon de la cuarta generación con dos tipos", {"gen": 4, "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Fuego con 90 o más de velocidad base", {"tipo": ["Fuego"], "velocidad_min": 90}],
  ["Nombra un Pokémon de tipo Psíquico con 100 o más de ataque especial base", {"tipo": ["Psíquico"], "ataque_esp_min": 100}]
]);

CC.regla("pokemon", { since: "2026-11-25" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra L", {"empieza": "l"}],
  ["Nombra un Pokémon de tipo Tierra que pese 100 kilos o más", {"tipo": ["Tierra"], "peso_min": 100}],
  ["Nombra un Pokémon que sea de tipo Normal y Volador a la vez", {"tipos": ["Normal", "Volador"]}],
  ["Nombra un Pokémon de tipo Agua con 90 o más de velocidad base", {"tipo": ["Agua"], "velocidad_min": 90}],
  ["Nombra un Pokémon de la quinta generación de un solo tipo", {"gen": 5, "num_tipos": 1}],
  ["Nombra un Pokémon de tipo Hada que también tenga otro tipo", {"tipo": ["Hada"], "num_tipos": 2}]
]);

CC.regla("pokemon", { since: "2026-11-26" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra A", {"empieza": "a"}],
  ["Nombra un Pokémon de la sexta generación con dos tipos", {"gen": 6, "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Normal con 100 o más de ataque base", {"tipo": ["Normal"], "ataque_min": 100}],
  ["Nombra un Pokémon de tipo Roca que pese 20 kilos o menos", {"tipo": ["Roca"], "peso_max": 20}],
  ["Nombra un Pokémon de tipo Volador que no sea de tipo Normal", {"tipo": ["Volador"], "sin_tipo": ["Normal"]}],
  ["Nombra un Pokémon de tipo Siniestro que también tenga otro tipo", {"tipo": ["Siniestro"], "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Fuego que también tenga otro tipo", {"tipo": ["Fuego"], "num_tipos": 2}]
]);

CC.regla("pokemon", { since: "2026-11-27" }, [
  ["Nombra un Pokémon de tipo Lucha que pese 50 kilos o menos", {"tipo": ["Lucha"], "peso_max": 50}],
  ["Nombra un Pokémon que habite en el mar", {"habitat": "mar"}],
  ["Nombra un Pokémon de color amarillo", {"color": "Amarillo"}],
  ["Nombra un Pokémon cuyo nombre en español tenga cinco letras o menos", {"letras_max": 5}],
  ["Nombra un Pokémon de tipo Eléctrico que no sea de la primera ni de la segunda generación", {"tipo": ["Eléctrico"], "gen_min": 3}],
  ["Nombra un Pokémon con 110 o más de velocidad base que no sea legendario ni mítico", {"velocidad_min": 110, "leg": "no"}],
  ["Nombra un Pokémon de tipo Agua que también tenga otro tipo", {"tipo": ["Agua"], "num_tipos": 2}]
]);

CC.regla("pokemon", { since: "2026-11-28" }, [
  ["Nombra un Pokémon de tipo Dragón que también tenga otro tipo", {"tipo": ["Dragón"], "num_tipos": 2}],
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra R", {"empieza": "r"}],
  ["Nombra un Pokémon de tipo Planta con 100 o más de ataque especial base", {"tipo": ["Planta"], "ataque_esp_min": 100}],
  ["Nombra un Pokémon de la séptima generación con dos tipos", {"gen": 7, "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Fantasma que mida un metro o más", {"tipo": ["Fantasma"], "alt_min": 1}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra E", {"termina": "e"}]
]);

CC.regla("pokemon", { since: "2026-11-29" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra E", {"empieza": "e"}],
  ["Nombra un Pokémon de tipo Psíquico que pese 10 kilos o menos", {"tipo": ["Psíquico"], "peso_max": 10}],
  ["Nombra un Pokémon de la octava generación de un solo tipo", {"gen": 8, "num_tipos": 1}],
  ["Nombra un Pokémon de tipo Tierra con 100 o más de ataque base", {"tipo": ["Tierra"], "ataque_min": 100}],
  ["Nombra un Pokémon que sea solamente de tipo Hielo", {"tipo": ["Hielo"], "num_tipos": 1}],
  ["Nombra un Pokémon de tipo Agua que mida dos metros o más", {"tipo": ["Agua"], "alt_min": 2}],
  ["Nombra un Pokémon de tipo Normal que no tenga evolución ni preevolución y no sea legendario ni mítico", {"tipo": ["Normal"], "evo": "ninguna", "leg": "no"}]
]);

CC.regla("pokemon", { since: "2026-11-30" }, [
  ["Nombra un Pokémon de tipo Veneno que también tenga otro tipo", {"tipo": ["Veneno"], "num_tipos": 2}],
  ["Nombra un Pokémon de la novena generación con dos tipos", {"gen": 9, "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Acero con 100 o más de ataque base", {"tipo": ["Acero"], "ataque_min": 100}],
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra F", {"empieza": "f"}],
  ["Nombra un Pokémon que sea solamente de tipo Planta y no sea de la primera ni de la segunda generación", {"tipo": ["Planta"], "num_tipos": 1, "gen_min": 3}]
]);

CC.regla("pokemon", { since: "2026-12-01" }, [
  ["Nombra un Pokémon de tipo Fantasma que también tenga otro tipo", {"tipo": ["Fantasma"], "num_tipos": 2}],
  ["Nombra un Pokémon que sea solamente de tipo Fuego", {"tipo": ["Fuego"], "num_tipos": 1}],
  ["Nombra un Pokémon de tipo Bicho con 90 o más de ataque base", {"tipo": ["Bicho"], "ataque_min": 90}],
  ["Nombra un Pokémon de la primera generación con dos tipos", {"gen": 1, "num_tipos": 2}],
  ["Nombra un Pokémon legendario o mítico de un solo tipo", {"leg": "cualquiera", "num_tipos": 1}],
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra H", {"empieza": "h"}]
]);

CC.regla("pokemon", { since: "2026-12-02" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra N", {"empieza": "n"}],
  ["Nombra un Pokémon de tipo Siniestro con 100 o más de ataque base", {"tipo": ["Siniestro"], "ataque_min": 100}],
  ["Nombra un Pokémon que sea solamente de tipo Psíquico", {"tipo": ["Psíquico"], "num_tipos": 1}],
  ["Nombra un Pokémon de la novena generación de un solo tipo", {"gen": 9, "num_tipos": 1}],
  ["Nombra un Pokémon de tipo Roca que también tenga otro tipo", {"tipo": ["Roca"], "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Hielo que pese 100 kilos o más", {"tipo": ["Hielo"], "peso_min": 100}]
]);

CC.regla("pokemon", { since: "2026-12-04" }, [
  ["Nombra un Pokémon de tipo Planta que también tenga otro tipo", {"tipo": ["Planta"], "num_tipos": 2}],
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra K", {"empieza": "k"}],
  ["Nombra un Pokémon de la tercera generación con dos tipos", {"gen": 3, "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Agua con 100 o más de defensa base", {"tipo": ["Agua"], "defensa_min": 100}],
  ["Nombra un Pokémon de color blanco de la cuarta generación o posterior", {"color": "Blanco", "gen_min": 4}],
  ["Nombra un Pokémon de tipo Normal que pese 100 kilos o más", {"tipo": ["Normal"], "peso_min": 100}]
]);

CC.regla("pokemon", { since: "2026-12-06" }, [
  ["Nombra un Pokémon de tipo Fuego que pese 100 kilos o más", {"tipo": ["Fuego"], "peso_min": 100}],
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra V", {"empieza": "v"}],
  ["Nombra un Pokémon de la séptima generación de un solo tipo", {"gen": 7, "num_tipos": 1}],
  ["Nombra un Pokémon de color rosa que no sea de tipo Hada", {"color": "Rosa", "sin_tipo": ["Hada"]}],
  ["Nombra un Pokémon de tipo Hada con 100 o más de defensa especial base", {"tipo": ["Hada"], "defensa_esp_min": 100}],
  ["Nombra un Pokémon de tipo Volador que mida dos metros o más", {"tipo": ["Volador"], "alt_min": 2}]
]);

CC.regla("pokemon", { since: "2026-12-07" }, [
  ["Nombra un Pokémon de tipo Eléctrico que también tenga otro tipo", {"tipo": ["Eléctrico"], "num_tipos": 2}],
  ["Nombra un Pokémon de la segunda generación de un solo tipo", {"gen": 2, "num_tipos": 1}],
  ["Nombra un Pokémon de color negro que no sea de tipo Siniestro", {"color": "Negro", "sin_tipo": ["Siniestro"]}],
  ["Nombra un Pokémon de tipo Bicho que pese 50 kilos o más", {"tipo": ["Bicho"], "peso_min": 50}],
  ["Nombra un Pokémon de tipo Tierra que mida dos metros o más", {"tipo": ["Tierra"], "alt_min": 2}],
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra O", {"empieza": "o"}]
]);

CC.regla("pokemon", { since: "2026-12-08" }, [
  ["Nombra un Pokémon de tipo Veneno que pese 50 kilos o más", {"tipo": ["Veneno"], "peso_min": 50}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra X", {"termina": "x"}],
  ["Nombra un Pokémon de tipo Psíquico que también tenga otro tipo", {"tipo": ["Psíquico"], "num_tipos": 2}],
  ["Nombra un Pokémon de la octava generación con dos tipos", {"gen": 8, "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Lucha con 90 o más de velocidad base", {"tipo": ["Lucha"], "velocidad_min": 90}],
  ["Nombra un Pokémon de tipo Agua que sea la última etapa de una línea evolutiva de tres etapas", {"tipo": ["Agua"], "evo": "final3"}],
  ["Nombra un Pokémon de la sexta generación de un solo tipo", {"gen": 6, "num_tipos": 1}]
]);

CC.regla("pokemon", { since: "2026-12-09" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra Z", {"empieza": "z"}],
  ["Nombra un Pokémon de tipo Dragón con 100 o más de velocidad base", {"tipo": ["Dragón"], "velocidad_min": 100}],
  ["Nombra un Pokémon de tipo Acero que también tenga otro tipo", {"tipo": ["Acero"], "num_tipos": 2}],
  ["Nombra un Pokémon de tipo Siniestro que pese 50 kilos o más", {"tipo": ["Siniestro"], "peso_min": 50}],
  ["Nombra un Pokémon de la primera a la cuarta generación cuyo nombre en español tenga exactamente seis letras", {"gen_max": 4, "letras": 6}],
  ["Nombra un Pokémon de color amarillo que no sea de tipo Eléctrico", {"color": "Amarillo", "sin_tipo": ["Eléctrico"]}]
]);

CC.regla("pokemon", { since: "2026-12-10" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra W", {"empieza": "w"}],
  ["Nombra un Pokémon cuyas estadísticas base sumen 250 o menos", {"total_max": 250}],
  ["Nombra un Pokémon de tipo Hada de la sexta generación o posterior", {"tipo": ["Hada"], "gen_min": 6}],
  ["Nombra un Pokémon que mida tres metros o más", {"alt_min": 3}],
  ["Nombra un Pokémon de tipo Hielo de la quinta generación o posterior", {"tipo": ["Hielo"], "gen_min": 5}],
  ["Nombra un Pokémon de tipo Volador que pese 5 kilos o menos", {"tipo": ["Volador"], "peso_max": 5}]
]);

CC.regla("pokemon", { since: "2026-12-11" }, [
  ["Nombra un Pokémon de tipo Fuego que mida un metro y medio o más", {"tipo": ["Fuego"], "alt_min": 1.5}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra S", {"termina": "s"}],
  ["Nombra un Pokémon de tipo Planta con 90 o más de velocidad base", {"tipo": ["Planta"], "velocidad_min": 90}],
  ["Nombra un Pokémon de tipo Volador de la cuarta generación o posterior que no sea legendario ni mítico", {"tipo": ["Volador"], "gen_min": 4, "leg": "no"}],
  ["Nombra un Pokémon de tipo Hada que pese 10 kilos o menos", {"tipo": ["Hada"], "peso_max": 10}],
  ["Nombra un Pokémon de tipo Agua de la tercera generación o posterior que pueda evolucionar", {"tipo": ["Agua"], "gen_min": 3, "evo": "evoluciona"}]
]);

CC.regla("pokemon", { since: "2026-12-11" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece y termine con la misma letra", {"misma_letra": 1}],
  ["Nombra un Pokémon que pueda evolucionar en dos especies distintas, contando las formas regionales de origen", {"evo": "ramifica"}]
]);

CC.regla("pokemon", { since: "2026-12-12" }, [
  ["Nombra un Pokémon de tipo Fuego que pese 10 kilos o menos", {"tipo": ["Fuego"], "peso_max": 10}],
  ["Nombra un Pokémon de tipo Veneno con 90 o más de velocidad base", {"tipo": ["Veneno"], "velocidad_min": 90}],
  ["Nombra un Pokémon de la quinta generación o posterior con 120 o más de ataque base que no sea legendario ni mítico", {"gen_min": 5, "ataque_min": 120, "leg": "no"}],
  ["Nombra un Pokémon de tipo Eléctrico que mida 50 centímetros o menos", {"tipo": ["Eléctrico"], "alt_max": 0.5}],
  ["Nombra un Pokémon que sea solamente de tipo Hada", {"tipo": ["Hada"], "num_tipos": 1}]
]);

CC.regla("pokemon", { since: "2026-12-13" }, [
  ["Nombra un Pokémon de la primera generación con 100 o más de velocidad base", {"gen": [1], "velocidad_min": 100}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra U", {"termina": "u"}],
  ["Nombra un Pokémon de color morado que sea de tipo Veneno", {"color": "Morado", "tipo": ["Veneno"]}],
  ["Nombra un Pokémon de tipo Bicho que habite en el bosque", {"tipo": ["Bicho"], "habitat": "bosque"}],
  ["Nombra un Pokémon de tipo Planta que pese 50 kilos o más", {"tipo": ["Planta"], "peso_min": 50}],
  ["Nombra un Pokémon de tipo Normal con 100 o más de PS base", {"tipo": ["Normal"], "ps_min": 100}],
  ["Nombra un Pokémon de tipo Fantasma con 100 o más de ataque base", {"tipo": ["Fantasma"], "ataque_min": 100}]
]);

// Repuesto de las consignas que faltaron el 3 y el 5 de diciembre de 2026 (fecha ya pasada: van directo a los modos libres).
CC.regla("pokemon", { since: "2026-12-03" }, [
  ["Nombra un Pokémon de tipo Eléctrico que pueda evolucionar", {"tipo": ["Eléctrico"], "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Lucha con 100 o más de ataque base", {"tipo": ["Lucha"], "ataque_min": 100}],
  ["Nombra un Pokémon de tipo Bicho de la primera o la segunda generación", {"tipo": ["Bicho"], "gen": [1, 2]}],
  ["Nombra un Pokémon de tipo Roca de Kanto o Johto", {"tipo": ["Roca"], "gen": [1, 2]}],
  ["Nombra un Pokémon legendario o mítico de tipo Psíquico", {"tipo": ["Psíquico"], "leg": "cualquiera"}],
  ["Nombra un Pokémon de tipo Volador que pese 50 kg o más", {"tipo": ["Volador"], "peso_min": 50}],
  ["Nombra un Pokémon de tipo Dragón de la quinta generación o anteriores", {"tipo": ["Dragón"], "gen_max": 5}],
  ["Nombra un Pokémon de color rojo que no sea de tipo Fuego", {"color": "Rojo", "sin_tipo": ["Fuego"]}],
  ["Nombra un Pokémon de tipo Tierra de la primera o la segunda generación", {"tipo": ["Tierra"], "gen": [1, 2]}],
  ["Nombra un Pokémon de tipo Hada que pueda evolucionar", {"tipo": ["Hada"], "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Hielo de la primera a la cuarta generación", {"tipo": ["Hielo"], "gen_max": 4}],
  ["Nombra un Pokémon de tipo Fantasma o Siniestro que no sea legendario ni mítico", {"tipo": ["Fantasma", "Siniestro"], "leg": "no"}],
  ["Nombra un Pokémon que viva en las montañas y sea de tipo Roca o Tierra", {"habitat": "montaña", "tipo": ["Roca", "Tierra"]}],
  ["Nombra un Pokémon de tipo Agua que viva en el mar", {"habitat": "mar", "tipo": ["Agua"]}],
  ["Nombra un Pokémon que viva en el bosque y no sea de tipo Bicho ni Planta", {"habitat": "bosque", "sin_tipo": ["Bicho", "Planta"]}],
  ["Nombra un Pokémon de tipo Acero de la tercera generación o anteriores", {"tipo": ["Acero"], "gen_max": 3}],
  ["Nombra un Pokémon de tipo Fuego de la primera o la segunda generación", {"tipo": ["Fuego"], "gen": [1, 2]}],
  ["Nombra un Pokémon de tipo Psíquico de la primera generación", {"tipo": ["Psíquico"], "gen": [1]}],
  ["Nombra un Pokémon de tipo Volador de la primera generación", {"tipo": ["Volador"], "gen": [1]}],
  ["Nombra un Pokémon de tipo Normal de la segunda o la tercera generación", {"tipo": ["Normal"], "gen": [2, 3]}]
]);

CC.regla("pokemon", { since: "2026-12-14" }, [
  ["Nombra un Pokémon de tipo Planta de la primera o la segunda generación", {"tipo": ["Planta"], "gen": [1, 2]}],
  ["Nombra un Pokémon de tipo Tierra con 100 o más de defensa base", {"tipo": ["Tierra"], "defensa_min": 100}],
  ["Nombra un Pokémon de color verde", {"color": "Verde"}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra L", {"termina": "l"}],
  ["Nombra un Pokémon que mida un metro o menos y pese 50 kilos o más", {"alt_max": 1, "peso_min": 50}],
  ["Nombra un Pokémon de tipo Dragón de la sexta generación o posterior", {"tipo": ["Dragón"], "gen_min": 6}]
]);

CC.regla("pokemon", { since: "2026-12-15" }, [
  ["Nombra un Pokémon de tipo Fuego con 100 o más de ataque especial base", {"tipo": ["Fuego"], "ataque_esp_min": 100}],
  ["Nombra un Pokémon de la primera generación que pese 100 kilos o más", {"gen": [1], "peso_min": 100}],
  ["Nombra un Pokémon de la primera a la tercera generación cuyo nombre en español tenga exactamente siete letras", {"letras": 7, "gen_max": 3}],
  ["Nombra un Pokémon de color azul de la primera o la segunda generación", {"color": "Azul", "gen_max": 2}],
  ["Nombra un Pokémon de tipo Normal de la cuarta generación o posterior que no sea legendario ni mítico", {"tipo": ["Normal"], "gen_min": 4, "leg": "no"}],
  ["Nombra un Pokémon de tipo Acero con 100 o más de defensa base", {"tipo": ["Acero"], "defensa_min": 100}]
]);

CC.regla("pokemon", { since: "2026-12-16" }, [
  ["Nombra un Pokémon cuyo nombre en español termine en la letra T", {"termina": "t"}],
  ["Nombra un Pokémon de tipo Psíquico de la quinta generación o posterior que no sea legendario ni mítico", {"tipo": ["Psíquico"], "gen_min": 5, "leg": "no"}],
  ["Nombra un Pokémon que pueda tener la habilidad Cuerpo Llama", {"habilidad": "Cuerpo Llama"}],
  ["Nombra un Pokémon que mida dos metros o más y pese menos de 100 kilos", {"alt_min": 2, "peso_max": 99.9}],
  ["Nombra un Pokémon de tipo Siniestro de la cuarta generación o anteriores", {"tipo": ["Siniestro"], "gen_max": 4}],
  ["Nombra un Pokémon de color marrón (café) que sea de tipo Normal", {"color": "Marrón", "tipo": ["Normal"]}],
  ["Nombra un Pokémon de tipo Lucha de la quinta generación o posterior", {"tipo": ["Lucha"], "gen_min": 5}],
  ["Nombra un Pokémon de un solo tipo con 100 o más de velocidad base que no sea legendario ni mítico", {"num_tipos": 1, "velocidad_min": 100, "leg": "no"}]
]);

CC.regla("pokemon", { since: "2026-12-17" }, [
  ["Nombra un Pokémon cuyo nombre en español empiece con la letra I o con la letra J", {"empieza": ["i", "j"]}],
  ["Nombra un Pokémon de tipo Agua con 100 o más de ataque especial base", {"tipo": ["Agua"], "ataque_esp_min": 100}],
  ["Nombra un Pokémon de tipo Normal que mida 50 centímetros o menos", {"tipo": ["Normal"], "alt_max": 0.5}],
  ["Nombra un Pokémon de tipo Roca de la quinta generación o posterior", {"tipo": ["Roca"], "gen_min": 5}],
  ["Nombra un Pokémon de la segunda generación con 100 o más de ataque base", {"gen": [2], "ataque_min": 100}],
  ["Nombra un Pokémon de color blanco que sea de tipo Hielo", {"color": "Blanco", "tipo": ["Hielo"]}],
  ["Nombra un Pokémon de tipo Planta que habite en el bosque", {"tipo": ["Planta"], "habitat": "bosque"}]
]);

CC.regla("pokemon", { since: "2026-12-18" }, [
    ["Nombra un Pokémon de tipo Planta cuyo nombre en español tenga seis letras o menos", {"tipo": ["Planta"], "letras_max": 6}],
    ["Nombra un Pokémon de tipo Normal con 100 o más de velocidad base", {"tipo": ["Normal"], "velocidad_min": 100}],
    ["Nombra un Pokémon de tipo Psíquico que pese 100 kilos o más", {"tipo": ["Psíquico"], "peso_min": 100}],
    ["Nombra un Pokémon de tipo Agua sin evolución ni preevolución", {"tipo": ["Agua"], "evo": "ninguna"}],
    ["Nombra un Pokémon de tipo Lucha de las tres primeras generaciones", {"tipo": ["Lucha"], "gen_max": 3}],
    ["Nombra un Pokémon de tipo Siniestro que mida un metro o menos", {"tipo": ["Siniestro"], "alt_max": 1}],
    ["Nombra un Pokémon de tipo Fuego con 100 o más de ataque físico base", {"tipo": ["Fuego"], "ataque_min": 100}]
]);

CC.regla("pokemon", { since: "2026-12-25" }, [
  ["Nombra un Pokémon de color blanco que no sea de tipo Hielo", {"color": "Blanco", "sin_tipo": ["Hielo"]}],
  ["Nombra un Pokémon de tipo Hielo con 80 o más de velocidad base", {"tipo": ["Hielo"], "velocidad_min": 80}],
  ["Nombra un Pokémon de tipo Planta con 100 o más de defensa base", {"tipo": ["Planta"], "defensa_min": 100}],
  ["Nombra un Pokémon de tipo Eléctrico que pese 50 kilos o más", {"tipo": ["Eléctrico"], "peso_min": 50}],
  ["Nombra un Pokémon de tipo Dragón con 100 o más de ataque base", {"tipo": ["Dragón"], "ataque_min": 100}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra I", {"termina": "i"}],
  ["Nombra un Pokémon de color rojo de las tres primeras generaciones", {"color": "Rojo", "gen_max": 3}]
]);

CC.regla("pokemon", { since: "2026-12-26" }, [
  ["Nombra un Pokémon de tipo Volador con 100 o más de ataque base", {"tipo": ["Volador"], "ataque_min": 100}],
  ["Nombra un Pokémon de tipo Agua que mida 50 centímetros o menos", {"tipo": ["Agua"], "alt_max": 0.5}],
  ["Nombra un Pokémon de tipo Psíquico con 100 o más de velocidad base", {"tipo": ["Psíquico"], "velocidad_min": 100}],
  ["Nombra un Pokémon de tipo Fantasma de la quinta generación o posterior", {"tipo": ["Fantasma"], "gen_min": 5}],
  ["Nombra un Pokémon de tipo Roca que pese 100 kilos o más", {"tipo": ["Roca"], "peso_min": 100}],
  ["Nombra un Pokémon de color azul que pueda evolucionar", {"color": "Azul", "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Bicho con 80 o más de velocidad base", {"tipo": ["Bicho"], "velocidad_min": 80}]
]);

CC.regla("pokemon", { since: "2026-12-27" }, [
  ["Nombra un Pokémon de tipo Veneno de la cuarta generación o posterior", {"tipo": ["Veneno"], "gen_min": 4}],
  ["Nombra un Pokémon de tipo Acero que mida un metro o menos", {"tipo": ["Acero"], "alt_max": 1}],
  ["Nombra un Pokémon de tipo Dragón que pueda evolucionar", {"tipo": ["Dragón"], "evo": "evoluciona"}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra Y o en la letra K", {"termina": ["y", "k"]}],
  ["Nombra un Pokémon de tipo Siniestro con 90 o más de velocidad base", {"tipo": ["Siniestro"], "velocidad_min": 90}],
  ["Nombra un Pokémon de color marrón (café) que pueda evolucionar", {"color": "Marrón", "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Roca que pueda evolucionar", {"tipo": ["Roca"], "evo": "evoluciona"}]
]);

CC.regla("pokemon", { since: "2026-12-28" }, [
  ["Nombra un Pokémon de tipo Volador que pueda evolucionar", {"tipo": ["Volador"], "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Planta con 100 o más de ataque base", {"tipo": ["Planta"], "ataque_min": 100}],
  ["Nombra un Pokémon de tipo Tierra que mida un metro o menos", {"tipo": ["Tierra"], "alt_max": 1}],
  ["Nombra un Pokémon de color gris que pueda evolucionar", {"color": "Gris", "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Fantasma con 100 o más de ataque especial base", {"tipo": ["Fantasma"], "ataque_esp_min": 100}],
  ["Nombra un Pokémon de color verde que también sea de tipo Bicho o de tipo Dragón", {"color": "Verde", "tipo": ["Bicho", "Dragón"]}],
  ["Nombra un Pokémon de tipo Hielo que mida un metro y medio o más", {"tipo": ["Hielo"], "alt_min": 1.5}]
]);

CC.regla("pokemon", { since: "2026-12-29" }, [
  ["Nombra un Pokémon que pueda tener la habilidad Levitación", {"habilidad": "Levitación"}],
  ["Nombra un Pokémon de tipo Veneno que pueda evolucionar", {"tipo": ["Veneno"], "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Siniestro que pueda evolucionar", {"tipo": ["Siniestro"], "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Eléctrico con 100 o más de ataque especial base", {"tipo": ["Eléctrico"], "ataque_esp_min": 100}],
  ["Nombra un Pokémon de tipo Hada que mida un metro o más", {"tipo": ["Hada"], "alt_min": 1}],
  ["Nombra un Pokémon de tipo Volador de la segunda o la tercera generación", {"tipo": ["Volador"], "gen": [2, 3]}],
  ["Nombra un Pokémon de color morado que no sea de tipo Veneno", {"color": "Morado", "sin_tipo": ["Veneno"]}]
]);

CC.regla("pokemon", { since: "2026-12-31" }, [
  ["Nombra un Pokémon que pueda tener la habilidad Intimidación", {"habilidad": "Intimidación"}],
  ["Nombra un Pokémon de tipo Fantasma que pueda evolucionar", {"tipo": ["Fantasma"], "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Roca con 100 o más de ataque base", {"tipo": ["Roca"], "ataque_min": 100}],
  ["Nombra un Pokémon de color rosa que pueda evolucionar", {"color": "Rosa", "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Volador de la cuarta o la quinta generación", {"tipo": ["Volador"], "gen": [4, 5]}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra M", {"termina": "m"}],
  ["Nombra un Pokémon de tipo Acero que pueda evolucionar", {"tipo": ["Acero"], "evo": "evoluciona"}]
]);

CC.regla("pokemon", { since: "2027-01-01" }, [
  ["Nombra un Pokémon que pueda tener la habilidad Nado Rápido", {"habilidad": "Nado Rápido"}],
  ["Nombra un Pokémon de tipo Fuego que pueda evolucionar", {"tipo": ["Fuego"], "evo": "evoluciona"}],
  ["Nombra un Pokémon de tipo Planta que mida 50 centímetros o menos", {"tipo": ["Planta"], "alt_max": 0.5}],
  ["Nombra un Pokémon de tipo Agua con 100 o más de ataque base", {"tipo": ["Agua"], "ataque_min": 100}],
  ["Nombra un Pokémon de color amarillo que pueda evolucionar", {"color": "Amarillo", "evo": "evoluciona"}],
  ["Nombra un Pokémon cuyo nombre en español termine en la letra D", {"termina": "d"}],
  ["Nombra un Pokémon de tipo Normal que también tenga otro tipo", {"tipo": ["Normal"], "num_tipos": 2}]
]);
