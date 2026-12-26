// Hueso de Oro de las consignas que no tenían ninguno (elegidos el 25 de diciembre de 2026, casi la mitad por el dueño del juego).
// { categoría: { "consigna exacta": "respuesta que sube a nivel 5" } }. La respuesta ya tiene que existir en la consigna.
// Va DESPUÉS de data/pokemon_oro.js y antes de data/fin.js. Las de los meses que cargan tarde se aplican al llegar (CC.cuandoConsigna).
(function () {
  "use strict";
  var ORO = {
    clasica: {
      "Nombra un país de Centroamérica": "Belice",
      "Nombra una pieza de ajedrez": "Alfil",
      "Nombra un planeta del sistema solar": "Urano",
      "Nombra algo que tenga rayas y no sea un animal (por ejemplo, un código de barras)": "Malamadre",
      "Nombra algo que tenga reloj (por ejemplo, el microondas)": "Flavor Flav",
      "Nombra algo que tenga hoyos o agujeros": "Ocarina",
      "Nombra un juego mecánico o un juego de feria": "Rotor",
      "Nombra algo que tenga cuello y no sea un animal ni una persona (por ejemplo, una botella)": "Cuello uterino",
      "Nombra algo que tenga alas y no sea un animal (por ejemplo, un avión)": "Mothman",
      "Nombra algo que sea de color amarillo": "Submarino amarillo",
      "Nombra algo que tenga forma de estrella": "Bandera de Cuba",
      "Nombra algo que tenga ojos y no sea un animal ni una persona (por ejemplo, una papa)": "Ojo de la Providencia",
      "Nombra algo que se pueda pelar (por ejemplo, un plátano)": "Pulpo",
      "Nombra algo que tenga tapa (por ejemplo, un frasco)": "Cráneo",
      "Nombra algo que haya en una boda (por ejemplo, un pastel)": "Jupá",
      "Nombra algo que sea transparente (por ejemplo, el vidrio)": "Mirador de vidrio",
      "Nombra una selección campeona del Mundial de fútbol masculino": "Uruguay",
      "Nombra un equipo de la NBA": "Pelicans",
      "Nombra un equipo de la NFL": "Titans",
      "Nombra una prenda o un accesorio que se use para dormir": "Picardías",
      "Nombra una película dirigida por Christopher Nolan o Steven Spielberg": "Loca evasión (1974)",
      "Nombra a alguien que haya actuado en una película del Universo Cinematográfico de Marvel": "Xosha Roquemore",
      "Nombra un país cuyo nombre en español empiece con la letra S": "Suazilandia"
    },
    cine: {
      "Nombra una película dirigida por Christopher Nolan o Steven Spielberg": "Loca evasión (1974)",
      "Nombra a alguien que haya actuado en una película del Universo Cinematográfico de Marvel": "Xosha Roquemore",
      "Nombra una película producida por Marvel Studios": "Punisher: Zona de guerra (2008)",
      "Nombra a alguien que haya actuado en una película o serie de Star Wars": "Matt Willig",
      "Nombra una película de James Bond (007)": "Nunca digas nunca jamás (1983)",
      "Nombra a alguien que haya actuado en una película dirigida por Christopher Nolan": "Maurice Compte",
      "Nombra a alguien que haya actuado en una película dirigida por Quentin Tarantino": "Sammi Davis"
    },
    pokemon: {
      "Nombra una evolución de Eevee": "Leafeon",
      "Nombra un tipo elemental de Pokémon": "Acero",
      "Nombra un Pokémon de la primera generación (los 151 originales)": "Venomoth",
      "Nombra un Pokémon que tenga forma de Alola": "Graveler",
      "Nombra un Pokémon inicial de cualquier región (su primera etapa)": "Sprigatito",
      "Nombra un Pokémon que haya sido la mascota de portada de un juego principal": "Necrozma",
      "Nombra un Pokémon de tipo Agua de la primera generación": "Omastar",
      "Nombra un Pokémon de tipo Veneno de la primera generación": "Venomoth",
      "Nombra un juego de Pokémon que haya salido para Nintendo Switch": "Pokémon Café ReMix",
      "Nombra un personaje que haya sido compañero de viaje o de clase de Ash en el anime de Pokémon": "Sophocles",
      "Nombra un movimiento que pueda hacer retroceder al objetivo": "Ferropuño Doble",
      "Nombra un movimiento cuyo nombre en español lleve la palabra Garra, Colmillo o Cola (también dentro de otra palabra, como Agitacola)": "Luminicola",
      "Nombra un juego de Pokémon que haya salido para Game Boy, Game Boy Color o Game Boy Advance": "Pokémon Card GB2",
      "Nombra un líder o un miembro de un equipo villano de los juegos o del anime de Pokémon": "Matori",
      "Nombra una medalla de gimnasio de Johto o de Hoenn": "Medalla Lluvia",
      "Nombra un Pokémon de la primera o la segunda generación que no tenga evolución": "Smeargle",
      "Nombra un Pokémon de Hoenn que no sea legendario ni mítico": "Nuzleaf",
      "Nombra un Pokémon que tenga forma de Galar": "Stunfisk",
      "Nombra un Pokémon de la primera generación que tenga forma regional": "Mr. Mime",
      "Nombra un Pokémon de la primera generación que pueda megaevolucionar": "Slowbro",
      "Nombra un Pokémon inicial (en cualquier etapa) que pueda megaevolucionar": "Chesnaught",
      "Nombra un Pokémon legendario o mítico que pueda megaevolucionar o tener regresión primigenia": "Magearna",
      "Nombra la evolución final de un Pokémon inicial": "Quaquaval",
      "Nombra un Pokémon que haya tenido Ash y que sea de la primera generación": "Mr. Mime",
      "Nombra un Pokémon que hayan tenido Giovanni, Butch o Cassidy en el anime": "Mightyena",
      "Nombra un Pokémon de la tercera generación de un solo tipo": "Cascoon",
      "Nombra un Pokémon de la primera generación con dos tipos": "Kakuna",
      "Nombra un Pokémon de la tercera generación con dos tipos": "Nuzleaf",
      "Nombra un Pokémon de tipo Normal que pese 100 kilos o más": "Oinkologne",
      "Nombra un Pokémon de tipo Fuego que pese 100 kilos o más": "Flamariete",
      "Nombra un Pokémon de tipo Volador que mida dos metros o más": "Celesteela",
      "Nombra un Pokémon de tipo Agua que sea la última etapa de una línea evolutiva de tres etapas": "Seismitoad",
      "Nombra un Pokémon de la primera generación con 100 o más de velocidad base": "Electrode",
      "Nombra un Pokémon de tipo Bicho de la primera o la segunda generación": "Pineco",
      "Nombra un Pokémon de tipo Roca de Kanto o Johto": "Omanyte",
      "Nombra un Pokémon de tipo Tierra de la primera o la segunda generación": "Gligar",
      "Nombra un Pokémon de tipo Hielo de la primera a la cuarta generación": "Smoochum",
      "Nombra un Pokémon de tipo Acero de la tercera generación o anteriores": "Forretress",
      "Nombra un Pokémon de tipo Fuego de la primera o la segunda generación": "Magby",
      "Nombra un Pokémon de tipo Psíquico de la primera generación": "Mr. Mime",
      "Nombra un Pokémon de tipo Volador de la primera generación": "Farfetch’d",
      "Nombra un Pokémon de tipo Planta de la primera o la segunda generación": "Skiploom",
      "Nombra un Pokémon de la primera generación que pese 100 kilos o más": "Dewgong",
      "Nombra un Pokémon de la primera a la tercera generación cuyo nombre en español tenga exactamente siete letras": "Cascoon",
      "Nombra un Pokémon de color azul de la primera o la segunda generación": "Chinchou",
      "Nombra un Pokémon de tipo Siniestro de la cuarta generación o anteriores": "Nuzleaf",
      "Nombra un Pokémon de la segunda generación con 100 o más de ataque base": "Piloswine",
      "Nombra un Pokémon de tipo Lucha de las tres primeras generaciones": "Tyrogue",
      "Nombra un Pokémon cuyo nombre tenga más de una palabra, un guion o un apóstrofe": "Ting-Lu",
      "Nombra un Pokémon de la cuarta generación": "Mothim",
      "Nombra un Pokémon de la sexta generación": "Binacle",
      "Nombra un Pokémon de la octava generación": "Overqwil",
      "Nombra un líder de gimnasio de Johto o de Hoenn": "Galano",
      "Nombra un líder de gimnasio de Sinnoh o de Teselia": "Ciprián",
      "Nombra un movimiento cuyo nombre en español lleve la palabra Puño o la palabra Patada": "Patada Hacha",
      "Nombra un Pokémon que haya aparecido en la portada de un juego principal de Pokémon": "Necrozma",
      "Nombra un profesor Pokémon de los juegos": "Profesor Laventon",
      "Nombra una película de Pokémon": "Los secretos de la selva",
      "Nombra un Pokémon que tenga forma Gigamax": "Sandaconda",
      "Nombra un movimiento que suba las estadísticas de quien lo usa": "Luminicola"
    },
    deportes: {
      "Nombra una selección que haya ganado la Copa América o la Eurocopa": "Unión Soviética",
      "Nombra un jugador que haya sido MVP (Jugador Más Valioso) del Super Bowl": "Chuck Howley",
      "Nombra un equipo de las Grandes Ligas de béisbol que juegue en la Liga Americana": "Rays de Tampa Bay",
      "Nombra un equipo de las Grandes Ligas de béisbol que juegue en la Liga Nacional": "Nacionales de Washington",
      "Nombra un futbolista que haya jugado en el Atlas (actual o histórico)": "Clifford Aboagye",
      "Nombra una selección que se haya enfrentado a México en un Mundial masculino (de 1930 a 2022)": "Gales",
      "Nombra un estadio o una ciudad sede del Mundial de fútbol 2026 (por ejemplo, el Estadio Azteca)": "BMO Field",
      "Nombra un club que haya ganado la Copa Libertadores masculina": "Argentinos Juniors",
      "Nombra una selección que haya ganado una medalla en el torneo olímpico masculino de fútbol": "Alemania Oriental",
      "Nombra una selección que haya jugado en el torneo principal del Clásico Mundial de Béisbol": "Sudáfrica",
      "Nombra un equipo de la NFL que nunca haya ganado el Super Bowl": "Texans de Houston",
      "Nombra una mascota oficial de un Mundial de fútbol masculino (por ejemplo, Naranjito)": "Nik",
      "Nombra el apodo de un futbolista (como el Chicharito o la Pulga)": "El Pentapichichi",
      "Nombra un término del golf (por ejemplo, birdie)": "Stimpmeter",
      "Nombra un término de la Fórmula 1 (por ejemplo, pole position)": "Grand Chelem",
      "Nombra un equipo de la NBA de la Conferencia Oeste": "New Orleans Pelicans",
      "Nombra un equipo de la NBA de la Conferencia Este": "Charlotte Hornets",
      "Nombra un equipo de la NFL, la NBA o las Grandes Ligas cuyo nombre sea un animal (por ejemplo, los Bulls)": "Tampa Bay Rays",
      "Nombra un equipo de la NFL, la NBA o las Grandes Ligas que juegue en California o en Texas": "Houston Colt .45s",
      "Nombra un jugador que haya ganado el Balón de Oro": "Florian Albert",
      "Nombra un piloto que haya sido campeón del mundo de Fórmula 1": "Nino Farina",
      "Nombra un jugador que haya sido MVP (Jugador Más Valioso) de las Finales de la NBA": "Cedric Maxwell",
      "Nombra un aparato o una prueba de la gimnasia (por ejemplo, la viga de equilibrio)": "Rueda Cyr",
      "Nombra un club que haya ganado la Bundesliga de Alemania": "Eintracht Braunschweig",
      "Nombra un club que haya ganado la liga de Italia (Serie A o el antiguo campeonato)": "Novese",
      "Nombra un jugador de las Grandes Ligas de béisbol (MLB), actual o histórico": "Harmon Killebrew",
      "Nombra un pelotero de Grandes Ligas nacido en República Dominicana, Venezuela o Cuba": "Minnie Miñoso",
      "Nombra un jugador que haya sido MVP (Jugador Más Valioso) de la temporada regular de la NBA": "Dave Cowens",
      "Nombra un tenista o una tenista que haya ganado Roland Garros en individuales": "Jan Kodeš",
      "Nombra un director técnico de fútbol famoso (actual o histórico)": "Béla Guttmann",
      "Nombra un truco de la patineta o skateboarding (por ejemplo, el ollie)": "Ghetto bird",
      "Nombra una posición del béisbol (por ejemplo, el pitcher)": "Opener",
      "Nombra un estadio de fútbol de Europa (por ejemplo, el Santiago Bernabéu)": "Rajko Mitić",
      "Nombra un equipo de la NFL de la Conferencia Americana (AFC)": "Jaguars de Jacksonville",
      "Nombra una ciudad, región o estado que aparezca en el nombre de un equipo actual de la NFL": "Carolina"
    },
    geografia: {
      "Nombra un estado de Estados Unidos cuyo nombre en español empiece con la letra M, con la N o con la W": "Nuevo Hampshire",
      "Nombra un estado de México cuyo nombre tenga una sola palabra": "México",
      "Nombra una provincia de Cuba": "Mayabeque",
      "Nombra un departamento de Honduras, de El Salvador o de Nicaragua": "Madriz",
      "Nombra un estado de Estados Unidos que no tenga costa en el océano ni en el golfo de México (los Grandes Lagos no cuentan)": "Vermont",
      "Nombra un estado de México que tenga frontera con Jalisco, con Puebla o con Chihuahua": "San Luis Potosí",
      "Nombra un estado de Estados Unidos cuyo nombre en español termine en la letra A": "Nebraska",
      "Nombra un país de Sudamérica": "Surinam",
      "Nombra un país de Oceanía": "Palau",
      "Nombra un país de Europa del Este": "Moldavia",
      "Nombra un país de los Balcanes": "Kosovo",
      "Nombra un país del Sudeste Asiático": "Timor Oriental",
      "Nombra un país del Caribe": "San Cristóbal y Nieves",
      "Nombra un país del norte de Europa (nórdicos, bálticos o islas británicas)": "Letonia",
      "Nombra la capital de un país de Sudamérica": "Paramaribo",
      "Nombra la capital de un país de Oceanía": "Ngerulmud",
      "Nombra un país que tenga frontera terrestre con Alemania": "Luxemburgo",
      "Nombra un país que tenga frontera terrestre con China": "Tayikistán",
      "Nombra un país que tenga frontera terrestre con Rusia": "Azerbaiyán",
      "Nombra un país que tenga frontera terrestre con Francia": "Andorra",
      "Nombra un país que tenga frontera con Irak o con Irán": "Turkmenistán",
      "Nombra un país que tenga frontera con Austria o con Grecia": "Liechtenstein",
      "Nombra un país donde el español sea idioma oficial": "Guinea Ecuatorial",
      "Nombra un país donde el portugués sea idioma oficial": "Santo Tomé y Príncipe",
      "Nombra un país con más de 100 millones de habitantes": "República Democrática del Congo",
      "Nombra un país más grande que México en superficie": "Kazajistán",
      "Nombra un país de Europa con más de 10 millones de habitantes": "Azerbaiyán",
      "Nombra un país que tenga armas nucleares": "Israel",
      "Nombra un país que atraviese la línea del ecuador": "Santo Tomé y Príncipe",
      "Nombra un país cuyo nombre empiece con A": "Antigua y Barbuda",
      "Nombra un país cuyo nombre empiece con T": "Tuvalu",
      "Nombra un país cuyo nombre lleve la letra Z": "Bosnia y Herzegovina",
      "Nombra un país cuyo nombre tenga exactamente cuatro letras": "Fiyi",
      "Nombra un estado de la República Mexicana": "Tlaxcala",
      "Nombra una provincia o un territorio de Canadá": "Nunavut",
      "Nombra una comunidad autónoma de España": "Melilla",
      "Nombra una de las maravillas del mundo (antiguas o modernas)": "Mausoleo de Halicarnaso",
      "Nombra un país que haya sido colonia del Reino Unido (por ejemplo, la India)": "Nauru",
      "Nombra un país que haya sido colonia de Francia (por ejemplo, Haití)": "Seychelles",
      "Nombra un país que tenga pirámides": "España",
      "Nombra un país que tenga selva tropical": "Santo Tomé y Príncipe",
      "Nombra un país con costa en el océano Pacífico (también cuentan sus mares, como el mar de China Meridional)": "Palaos",
      "Nombra un país que sea una monarquía (también cuentan los que tienen como rey al de Reino Unido, como Canadá)": "Lesoto",
      "Nombra un país (o territorio, como Puerto Rico) que haya ganado Miss Universo": "Botsuana",
      "Nombra un país que haya ganado el Festival de Eurovisión": "Yugoslavia",
      "Nombra una ciudad de México con más de 500 mil habitantes": "Naucalpan de Juárez",
      "Nombra una ciudad de Estados Unidos con más de 500 mil habitantes": "Mesa",
      "Nombra una isla de más de 50 mil kilómetros cuadrados": "Isla de Banks",
      "Nombra una ciudad de México cuyo nombre empiece con la letra C": "Chicoloapan de Juárez",
      "Nombra una ciudad de Rusia con más de 300 mil habitantes": "Náberezhnye Chelny",
      "Nombra una ciudad de la India con más de un millón de habitantes": "Vasai-Virar",
      "Nombra una ciudad de Estados Unidos cuyo nombre empiece con la letra C": "Caguas",
      "Nombra una ciudad de Cuba o de República Dominicana": "Mayarí",
      "Nombra una ciudad de México cuyo nombre empiece con la letra M o con la letra G": "García",
      "Nombra una ciudad de Estados Unidos cuyo nombre empiece con la letra L o con la letra M": "Menifee",
      "Nombra una ciudad de Estados Unidos cuyo nombre empiece con la letra A o con la letra B": "Babylon",
      "Nombra una ciudad de la Unión Europea cuyo nombre empiece con la letra B": "Buzău",
      "Nombra una isla de un país de habla hispana de Norteamérica, Centroamérica o el Caribe": "Isla Beata",
      "Nombra una ciudad de Estados Unidos cuyo nombre empiece con la letra N, con la O o con la T": "Oyster Bay",
      "Nombra un lago de más de 10,000 kilómetros cuadrados": "Laguna de los Patos",
      "Nombra una ciudad de Grecia, Rumania, Bulgaria, Hungría o la República Checa": "Suceava",
      "Nombra una ciudad de Estados Unidos cuyo nombre empiece con la letra F, con la G o con la H": "Fishers",
      "Nombra un país cuyo nombre en español lleve la letra G": "Guinea-Bisáu",
      "Nombra una provincia de Argentina": "Formosa",
      "Nombra un país que tenga frontera terrestre con Arabia Saudita, Egipto o Turquía": "Armenia",
      "Nombra un estado de México que tenga costa en el mar": "Colima",
      "Nombra un estado de Estados Unidos con costa en el mar (océano o golfo, sin contar los Grandes Lagos)": "Delaware",
      "Nombra una alcaldía de la Ciudad de México": "La Magdalena Contreras",
      "Nombra una provincia de Ecuador": "Zamora Chinchipe",
      "Nombra un estado o territorio de la India": "Dadra y Nagar Haveli y Damán y Diu",
      "Nombra una provincia, región o municipalidad de China": "Ningxia",
      "Nombra una región de Italia": "Molise",
      "Nombra un estado o un territorio de Australia": "Islas Cocos",
      "Nombra un estado de Estados Unidos que tenga frontera con México o con Canadá": "Nuevo Hampshire",
      "Nombra una entidad federativa de México que no tenga costa en el mar": "Tlaxcala"
    }
  };
  // Consignas con los Huesos de Oro contados: solo estas respuestas quedan en nivel 5; las demás que lo tenían bajan a Cometa.
  var SOLO = {
    clasica: {
      "Nombra un animal de granja": ["Leo", "Ude", "Gusano de seda"]
    }
  };
  Object.keys(SOLO).forEach(function (cat) {
    Object.keys(SOLO[cat]).forEach(function (q) {
      CC.cuandoConsigna(cat, q, function (p) {
        CC.despues(p, function (lista) {
          var oro = SOLO[cat][q].map(CC.norm);
          lista.forEach(function (x) {
            if (oro.indexOf(CC.norm(x.name)) >= 0) x.tier = 5;
            else if (x.tier === 5) x.tier = 4;
          });
        });
      });
    });
  });
  Object.keys(ORO).forEach(function (cat) {
    Object.keys(ORO[cat]).forEach(function (q) {
      CC.cuandoConsigna(cat, q, function (p) {
        CC.despues(p, function (lista) {
          var n = CC.norm(ORO[cat][q]), a = lista.filter(function (x) { return CC.norm(x.name) === n; })[0];
          if (a) { a.tier = 5; }
          else if (window.console) { console.warn("Hueso de Oro sin respuesta: " + q); }
        });
      });
    });
  });
})();
