// Tope de Huesos de Oro en Pokémon: cada consigna deja como máximo 2 respuestas de nivel 5 (100 pts).
// Las demás que estaban en nivel 5 bajan a nivel 4 (Cometa, 80 pts). Ninguna respuesta se borra y ninguna sube.
// Cuáles se quedan: 1) las elegidas a mano en ELEGIDAS; 2) si no hay, los Pokémon con más "oscuridad"
// (la fórmula de data/reglas.js); 3) si no son Pokémon, las últimas de la lista.
// Debe cargarse DESPUÉS de todos los datos de Pokémon. data/diarias.js lo repite con los meses que cargan tarde,
// así que las consignas nuevas del Diario también quedan con el tope sin hacer nada más.
(function (root) {
  "use strict";
  var CC = root.CC, MAX = 2, MINIMO_DESDE = "2026-12-25";
  if (!CC || !CC.cats.pokemon) { return; }

  // "consigna exacta": "respuesta;respuesta" (tienen que estar ya en nivel 5)
  var ELEGIDAS = {
    "Nombra una región del mundo Pokémon": "Oblivia;Ferrum",
    "Nombra un tipo de Poké Ball": "Parque Ball;Quintal Ball",
    "Nombra un personaje humano del anime de Pokémon": "Duplica;Stephan",
    "Nombra un Pokémon que haya tenido Ash en el anime": "Naganadel;Raticate",
    "Nombra un Pokémon de tipo Psíquico": "Hisuian Braviary;Veluza",
    "Nombra un Pokémon de tipo Fuego": "Gouging Fire;Iron Moth",
    "Nombra un Pokémon de tipo Lucha": "Lilligant de Hisui;Slither Wing",
    "Nombra un Pokémon de tipo Siniestro": "Brute Bonnet;Linoone de Galar",
    "Nombra un Pokémon de tipo Acero": "Necrozma Melena Crepuscular;Stunfisk de Galar",
    "Nombra un Pokémon de tipo Planta": "Brute Bonnet;Poltchageist",
    "Nombra un Pokémon que evolucione con una piedra evolutiva": "Crabrawler;Charjabug",
    "Nombra un campeón de una Liga Pokémon (juegos o anime)": "Mostaz;Peony",
    "Nombra un equipo villano de Pokémon": "Cipher;Team Snagem",
    "Nombra un objeto curativo de los juegos de Pokémon": "Cupón PS;Maxipanal",
    "Nombra una ciudad o un pueblo de Teselia (Unova) o de Kalos": "Pueblo Biscuit;Pueblo Chamota",
    "Nombra una ciudad, pueblo o lugar de la región de Sinnoh": "Prado Aromaflor;Isla Plenilunio",
    "Nombra una mecánica o un concepto de los juegos de Pokémon (como la megaevolución o las naturalezas)": "Combate inverso;Superentrenamiento",
    "Nombra un juego de Pokémon que haya salido para Nintendo DS o Nintendo 3DS": "Pokémon Dream Radar;Pokémon Battle Trozei",
    "Nombra un juego derivado (spin-off) de Pokémon que no sea de la saga principal": "Pokémon Ga-Olé;Pokémon Mezastar",
    "Nombra una baya de los juegos de Pokémon": "Baya Latano Plateada;Baya Pinia Plateada",
    "Nombra una megapiedra (la piedra que permite megaevolucionar)": "Victreebelita;Starmita",
    "Nombra un objeto que haga evolucionar a un Pokémon (al usarlo o al llevarlo equipado)": "Metal Compuesto;Manuscrito Sombras",
    "Nombra un objeto que un Pokémon pueda llevar equipado en combate (que no sea baya ni megapiedra)": "Hierba Copia;Máscara Cimiento",
    "Nombra un objeto clave de los juegos de Pokémon (como la Bicicleta o la Caña)": "Sem. Zanahoria;Tarjeta Chic Verde",
    "Nombra un objeto que mejore las estadísticas o el nivel de un Pokémon (vitaminas, plumas, caramelos, mentas...)": "Mochi Intelecto;Mochi Aguante",
    "Nombra un movimiento que recupere PS de quien lo usa": "Purificación;Plegaria Lunar",
    "Nombra un movimiento que pueda paralizar al objetivo": "Salpikasurf;Garra Nociva",
    "Nombra un movimiento con 100 o más de potencia base": "Láser Prisma;Filo del Abismo",
    "Nombra un movimiento que cambie el clima, el terreno o el campo de batalla": "Voto Agua;Voto Planta",
    "Nombra un movimiento que pueda quitarle PS al propio Pokémon que lo usa": "Autotomía;Clorofiláser",
    "Nombra un movimiento que golpee varias veces en un mismo turno": "Tajo Taquión;Triple Inmersión",
    "Nombra un movimiento cuyo nombre en español lleve la palabra Golpe, Bola u Onda (también dentro de otra palabra, como Energibola)": "Golpe Rastrero;Carga Parábola",
    "Nombra un movimiento exclusivo de un Pokémon legendario o mítico (por ejemplo, Distorsión de Dialga)": "Simún de Arena;Electrojaula",
    "Nombra un movimiento cuyo nombre en español lleve la palabra Ataque, Danza o Viento (como Ataque Rápido o Danza Dragón)": "Danza Triunfal;Viento Carámbano",
    "Nombra un movimiento de Pokémon cuyo nombre en español empiece con la letra C (por ejemplo, Cuchillada)": "Cerrojo Feérico;Choque Anímico",
    "Nombra un movimiento de Pokémon cuyo nombre en español sea una sola palabra (por ejemplo, Placaje o Lanzallamas)": "Sincrorruido;Genufendiente",
    "Nombra un movimiento de Pokémon cuyo nombre en español lleve la palabra Bomba, Pulso, Roca, Tajo o Veneno (también dentro de otra palabra, como Hidrobomba o Lanzarrocas)": "Tajo Metralla;Bomba Caramelo",
    "Nombra un movimiento de tipo Eléctrico": "Cortina Plasma;Aura Magnética",
    "Nombra un movimiento de tipo Fuego": "Envidia Ardiente;Cabeza Sorpresa",
    "Nombra un movimiento de tipo Agua": "Sinfonía de la Diva Marina;Envite Acuático",
    "Nombra un movimiento de tipo Normal": "Decalcomanía;Cede Paso",
    "Nombra un movimiento de tipo Planta": "Ácido Málico;Extracto Picante",
    "Nombra un movimiento de tipo Psíquico": "Sincrorruido;Bálsamo Osado",
    "Nombra un movimiento de tipo Hielo": "Fría Acogida;Pirueta Helada",
    "Nombra un movimiento de tipo Lucha": "Escudo Tatami;Motivación",
    "Nombra un movimiento de tipo Volador": "Ala Bis;Vendaval Gélido",
    "Nombra un movimiento de tipo Siniestro": "Irreverencia;Cerco Dimensión",
    "Nombra un movimiento de tipo Dragón": "Oído Cocina;Láser Veleidoso",
    "Nombra un movimiento de tipo Fantasma": "Homenaje Póstumo;Rencor Reprimido",
    "Nombra un movimiento de tipo Bicho": "A Defender;Rodillo de Púas",
    "Nombra un movimiento de tipo Roca": "Alquitranazo;Tempestad Rocosa",
    "Nombra un movimiento de tipo Veneno": "Gas Corrosivo;Giro Mortífero",
    "Nombra un movimiento de tipo Acero": "Piñón Auxiliar;Quemarrueda",
    "Nombra un movimiento de tipo Hada": "Cerrojo Feérico;Defensa Floral"
  };

  var RARO = Object.create(null);
  (root.CC_DEX || []).forEach(function (p) {
    var o = CC.oscuridad(p);
    RARO[CC.norm(p.es)] = o;
    RARO[CC.norm(p.en)] = o;
  });

  CC.limitarOro = function (prompts) {
    prompts.forEach(function (pr) {
      var d = Object.getOwnPropertyDescriptor(pr, "answers");
      if (!d || d.get) { return; }
      var oro = pr.answers.filter(function (a) { return a.tier === 5; });
      // las consignas nuevas siempre tienen al menos uno: sube el Pokémon más raro del nivel más alto que haya
      if (!oro.length && pr.since >= MINIMO_DESDE) {
        var raro = null, mejor = -1;
        pr.answers.forEach(function (x) {
          var o = RARO[CC.norm(x.name)];
          if (o !== undefined && x.tier * 2 + o > mejor) { mejor = x.tier * 2 + o; raro = x; }
        });
        if (raro) { raro.tier = 5; }
      }
      if (oro.length <= MAX) { return; }
      var mano = (ELEGIDAS[pr.q] || "").split(";").map(CC.norm);
      var orden = oro.map(function (a, i) {
        var r = RARO[CC.norm(a.name)];
        return { a: a, i: i, m: mano.indexOf(CC.norm(a.name)) >= 0 ? 1 : 0, r: r === undefined ? -1 : r };
      }).sort(function (x, y) { return y.m - x.m || y.r - x.r || y.i - x.i; });
      orden.slice(MAX).forEach(function (x) { x.a.tier = 4; });
    });
  };
  CC.limitarOro(CC.cats.pokemon.prompts);
})(window);
