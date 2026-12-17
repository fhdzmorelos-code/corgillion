// Estas consignas se pueden jugar antes en los modos libres y tienen lugar
// reservado en el Diario de su fecha, aunque se publiquen más ese día.
(function () {
  function anticipar(cat, desde, estreno, preguntas) {
    preguntas.forEach(function (q) {
      CC.cuandoConsigna(cat, q, function (p) {
        if (p.since === estreno) p.libreDesde = desde;
      });
    });
  }
  anticipar("clasica", "2026-12-17", "2026-12-18", [
    "Nombra un modelo de carro que lleve un número escrito con cifras en el nombre",
    "Nombra un animal cuyo nombre en español contenga la letra R",
    "Nombra una canción grabada por los Beatles, Queen o ABBA",
    "Nombra una fruta o verdura cuyo nombre en español contenga la letra A",
    "Nombra una prenda o un accesorio que se use en la cabeza, el cuello o los hombros",
    "Nombra un videojuego estrenado entre 2000 y 2009",
    "Nombra un videojuego con modo multijugador"
  ]);
  anticipar("deportes", "2026-12-17", "2026-12-18", [
    "Nombra una selección que jugó los octavos de final del Mundial de Brasil 2014",
    "Nombra un futbolista que jugó por Argentina en la final de Catar 2022, incluidos los que entraron de cambio",
    "Nombra un piloto con al menos tres títulos mundiales de Fórmula 1 hasta 2024",
    "Nombra un jugador con al menos 30,000 puntos de temporada regular en la NBA hasta el cierre de 2024-25",
    "Nombra un jugador que ganó al menos dos veces el MVP de temporada regular de la NFL de la AP hasta 2024",
    "Nombra un equipo que ganó la Serie Mundial de béisbol entre 2010 y 2024, ambos incluidos",
    "Nombra una de las 16 disciplinas de los Juegos Olímpicos de Invierno de Milán-Cortina 2026"
  ]);
  anticipar("pokemon", "2026-12-17", "2026-12-18", [
    "Nombra un Pokémon de tipo Planta cuyo nombre en español tenga seis letras o menos",
    "Nombra un Pokémon de tipo Normal con 100 o más de velocidad base",
    "Nombra un Pokémon de tipo Psíquico que pese 100 kilos o más",
    "Nombra un Pokémon de tipo Agua sin evolución ni preevolución",
    "Nombra un Pokémon de tipo Lucha de las tres primeras generaciones",
    "Nombra un Pokémon de tipo Siniestro que mida un metro o menos",
    "Nombra un Pokémon de tipo Fuego con 100 o más de ataque físico base"
  ]);
  anticipar("geografia", "2026-12-17", "2026-12-18", [
    "Nombra un estado de México cuyo nombre común termine en vocal",
    "Nombra una ciudad de Argentina cuyo nombre tenga dos palabras o más",
    "Nombra un río de Brasil que también pase por otro país o sirva de frontera",
    "Nombra un país de Asia cuyo nombre en español termine en la letra A",
    "Nombra una capital nacional con la letra R en español (Europa, Turquía o Armenia)",
    "Nombra un país de África con costa marítima, incluidas las islas",
    "Nombra un país que tenga frontera terrestre con Perú, Turquía o Tailandia"
  ]);
  anticipar("cine", "2026-12-17", "2026-12-18", [
    "Nombra una película que combine acción y comedia (1,000+ votos en IMDb)",
    "Nombra una película animada estrenada antes de 2010 (1,000+ votos en IMDb)",
    "Nombra una película que dure dos horas o más (1,000+ votos en IMDb)",
    "Nombra una serie de comedia estrenada entre 2000 y 2009 (1,000+ votos en IMDb)",
    "Nombra una película que combine aventura y fantasía (1,000+ votos en IMDb)",
    "Nombra una serie de crimen estrenada entre 2010 y 2019 (1,000+ votos en IMDb)",
    "Nombra una película que combine terror y comedia (1,000+ votos en IMDb)"
  ]);
  anticipar("historia", "2026-12-17", "2026-12-18", [
    "¿En qué año firmaron los Reyes Católicos el decreto de la Alhambra que ordenó la expulsión de los judíos de sus reinos?",
    "¿En qué año encontraron soldados franceses la piedra de Rosetta en Egipto?",
    "¿En qué año llegó la expedición de Roald Amundsen al Polo Sur?",
    "¿En qué año despegó de Toulouse el prototipo del avión supersónico Concorde en su primer vuelo?",
    "¿En qué año viajó al espacio Rodolfo Neri Vela, el primer astronauta mexicano?",
    "¿En qué año se inauguró la primera línea del Metrobús de la Ciudad de México, sobre Insurgentes?",
    "¿En qué año presentó Steve Jobs el primer iPad de Apple?"
  ]);
})();
