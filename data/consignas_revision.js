// Consignas seleccionadas para Corgillion y sus bancos de respuestas.
(function () {
  "use strict";

  var diarioDesde = "2026-12-12";
  var meta = { diarioDesde: diarioDesde };

  function agregar(categoria, filas) {
    var en = {};
    CC.add(categoria, meta, filas.map(function (fila) {
      en[fila[0]] = fila[1];
      return [fila[0]].concat(fila.slice(2));
    }));
    CC.traducciones(en);
  }

  agregar("clasica", [
    ["Nombra una criatura legendaria que combine partes de dos seres vivos distintos. También cuentan las partes humanas.",
      "Name a legendary creature that combines body parts of two different beings. Human body parts count.",
      "Sirena/Mermaid;Centauro/Centaur;Minotauro/Minotaur",
      "Esfinge/Sphinx;Grifo/Griffin/Gryphon;Pegaso/Pegasus;Quimera/Chimera",
      "Hipogrifo/Hippogriff;Mantícora/Manticore;Sátiro/Fauno/Satyr/Faun;Arpía/Harpy;Hombre lobo/Licántropo/Werewolf;Tritón/Merman",
      "Basilisco/Basilisk;Cocatriz/Cockatrice;Naga;Selkie",
      "Lamassu/Lamasu;Ammit/Ammut;Garuda/Garudá;Merlión/Merlion;Jackalope",
      "Kinnara;Makara;Anzû/Anzu;Alkonost;Sirin;Simurgh/Simurg;Nue/Yōkai nue;Girtablilu/Hombre escorpión"],
    ["Nombra una palabra que designe a un grupo de personas de la misma profesión, como «orquesta» para un conjunto de músicos.",
      "Name a collective noun for members of the same profession, such as “orchestra” for a group of musicians.",
      "Orquesta/Orchestra;Banda/Banda musical/Band;Coro/Choir",
      "Elenco/Reparto/Cast;Profesorado/Teaching staff/Faculty;Claustro/Claustro de profesores;Gremio/Guild",
      "Clero/Clergy;Magisterio;Sindicato/Union/Trade union;Colegio profesional/Professional body",
      "Judicatura/Judiciary;Compañía teatral/Compañía de teatro/Theater company;Cuerpo de bomberos/Brigada de bomberos/Fire brigade;Cuerpo policial/Policía/Police force",
      "Capilla musical;Cofradía de artesanos;Redacción/Equipo de redacción/Editorial staff;Marinería",
      "Infantería/Infantry;Caballería/Cavalry;Artillería/Artillery;Pelotón militar/Platoon;Colegio de abogados/Bar association"],
    ["Nombra un ingrediente que se añada a un alimento para conservarlo por más tiempo.",
      "Name an ingredient added to food to make it keep longer.",
      "Sal/Salt/Cloruro de sodio;Azúcar/Sugar;Vinagre/Vinegar",
      "Jugo de limón/Zumo de limón/Lemon juice;Alcohol/Alcohol etílico/Etanol/Ethanol;Ácido cítrico/Citric acid",
      "Ácido ascórbico/Vitamina C/Ascorbic acid;Nitrito de sodio/Sodium nitrite;Benzoato de sodio/Sodium benzoate;Sorbato de potasio/Potassium sorbate;Miel/Honey",
      "Ácido acético/Acetic acid;Ácido sórbico/Sorbic acid;Ácido benzoico/Benzoic acid;Propionato de calcio/Calcium propionate;Dióxido de azufre/Sulfur dioxide",
      "Nitrato de potasio/Potassium nitrate;Nitrato de sodio/Sodium nitrate;Nitrito de potasio/Potassium nitrite;Ácido láctico/Lactic acid;Metabisulfito de sodio/Sodium metabisulfite;Metabisulfito de potasio/Potassium metabisulfite",
      "Lactato de sodio/Sodium lactate;Lactato de potasio/Potassium lactate;Eritorbato de sodio/Sodium erythorbate;Nisina/Nisin;Natamicina/Natamycin;Dimetildicarbonato/Dimethyl dicarbonate;Acetato de sodio/Sodium acetate"],
    ["Nombra un procedimiento de cirugía plástica.",
      "Name a plastic surgery procedure.",
      "Rinoplastia/Cirugía estética de nariz;Liposucción/Lipo/Lipoaspiración;Abdominoplastia;Bichectomía/Extracción de bolsas de Bichat;Blefaroplastia/Cirugía de párpados;Otoplastia/Cirugía de orejas;Ritidectomía/Lifting facial/Estiramiento facial;Reducción mamaria/Mamoplastia de reducción",
      "Queiloplastia por labio hendido/Reparación de labio hendido;Palatoplastia/Reparación de paladar hendido;Mentoplastia/Genioplastia;Aumento de pómulos con implantes/Malarplastia de aumento;Cirugía de feminización facial;Elevación de cejas/Lifting de cejas/Lifting frontal;Elevación quirúrgica del labio superior/Lip lift",
      "Lifting de cuello/Estiramiento cervical;Queiloplastia reductora/Reducción quirúrgica de labios;Septorrinoplastia/Rinoseptoplastia;Trasplante capilar/Injerto de cabello;Aumento de glúteos con implantes;Aumento mamario/Mamoplastia de aumento/Aumento de busto;Braquioplastia/Lifting de brazos;Corrección quirúrgica de ginecomastia",
      "Cruroplastia/Lifting de muslos;Explante mamario/Retiro de implantes mamarios;Implantes de pantorrilla/Aumento de pantorrillas;Labioplastia/Ninfoplastia;Lifting corporal circular/Lipectomía en cinturón;Lipotransferencia glútea/BBL/Lifting brasileño de glúteos;Mastopexia/Levantamiento de busto/Lifting de mamas",
      "Paniculectomía/Resección del faldón abdominal;Umbilicoplastia/Cirugía estética del ombligo;Injerto de piel tras quemaduras;Liberación de contracturas por quemadura;Reconstrucción auricular por microtia;Reconstrucción de pezón y areola;Reconstrucción mamaria con colgajo DIEP;Reconstrucción mamaria con colgajo TRAM",
      "Reconstrucción mamaria con implante;Reconstrucción mandibular con colgajo de peroné;Reconstrucción nasal tras traumatismo;Reimplante de dedo amputado;Reparación de sindactilia/Separación quirúrgica de dedos fusionados;Revisión quirúrgica de cicatrices;Zetaplastia/Z-plastia"],
    ["Nombra un elemento de la tabla periódica.",
      "Name an element on the periodic table.",
      "Oxígeno/O;Hidrógeno/H;Carbono/C;Oro/Au;Plata/Ag;Hierro/Fe;Helio/He;Sodio/Na;Calcio/Ca;Cloro/Cl;Nitrógeno/N;Silicio/Si;Cobre/Cu;Mercurio/Hg;Uranio/U;Litio/Li;Magnesio/Mg;Fósforo/P;Azufre/S;Potasio/K",
      "Aluminio/Al;Zinc/Zn/Cinc;Plomo/Pb;Flúor/F;Níquel/Ni;Bromo/Br;Kriptón/Kr/Criptón;Xenón/Xe;Wolframio/W/Volframio/Tungsteno;Plutonio/Pu;Platino/Pt;Titanio/Ti;Arsénico/As;Boro/B;Berilio/Be;Neón/Ne;Argón/Ar;Escandio/Sc;Vanadio/V;Cromo/Cr",
      "Manganeso/Mn;Cobalto/Co;Galio/Ga;Germanio/Ge;Selenio/Se;Rubidio/Rb;Estroncio/Sr;Itrio/Y;Circonio/Zr/Zirconio;Niobio/Nb;Molibdeno/Mo;Tecnecio/Tc;Rutenio/Ru;Rodio/Rh;Paladio/Pd;Cadmio/Cd;Indio/In;Estaño/Sn;Antimonio/Sb",
      "Telurio/Te/Teluro;Yodo/I/Iodo;Cesio/Cs;Bario/Ba;Lantano/La;Cerio/Ce;Praseodimio/Pr;Neodimio/Nd;Prometio/Pm;Samario/Sm;Europio/Eu;Gadolinio/Gd;Terbio/Tb;Disprosio/Dy;Holmio/Ho;Erbio/Er;Tulio/Tm;Iterbio/Yb;Lutecio/Lu;Hafnio/Hf",
      "Tántalo/Ta/Tantalio;Renio/Re;Osmio/Os;Iridio/Ir;Talio/Tl;Bismuto/Bi;Polonio/Po;Astato/At;Radón/Rn;Francio/Fr;Radio/Ra;Actinio/Ac;Torio/Th;Protactinio/Pa;Neptunio/Np;Americio/Am;Curio/Cm;Berkelio/Bk;Californio/Cf;Einstenio/Es/Einsteinio",
      "Fermio/Fm;Mendelevio/Md;Nobelio/No;Lawrencio/Lr/Laurencio;Rutherfordio/Rf;Dubnio/Db;Seaborgio/Sg;Bohrio/Bh;Hasio/Hs/Hassio;Meitnerio/Mt;Darmstatio/Ds/Darmstadtio;Roentgenio/Rg;Copernicio/Cn;Nihonio/Nh;Flerovio/Fl;Moscovio/Mc;Livermorio/Lv;Teneso/Ts;Oganesón/Og"]
  ]);

  agregar("deportes", [
    ["Nombra una jugada de tenis, pádel o bádminton que se distinga por la trayectoria de la pelota o del volante.",
      "Name a tennis, padel or badminton shot distinguished by the path of the ball or shuttlecock.",
      "Globo/Lob;Dejada/Drop shot/Dropshot;Remate/Smash",
      "Golpe cruzado/Cruzado/Cross-court shot;Golpe paralelo/Paralelo/Down the line;Golpe liftado/Liftado/Topspin;Golpe cortado/Cortado/Slice",
      "Golpe plano/Plano/Flat shot;Bandeja;Víbora;Despeje/Clear;Passing shot",
      "Contrapared;Bajada de pared;Salida de pared;Drive tenso/Drive de bádminton",
      "Rulo/Rulo a la reja;Chiquita;Gancho;Golpe de red/Net shot",
      "Globo defensivo/Lift de bádminton;Remate por tres/Por tres;Remate por cuatro/Por cuatro"],
    ["Nombra una variante del ajedrez que cambie la posición inicial, las piezas, el tablero o la manera de ganar.",
      "Name a chess variant that changes the starting position, pieces, board or winning conditions.",
      "Ajedrez 960/Chess960/Ajedrez aleatorio de Fischer/Fischer Random;Ajedrez atómico/Jaque atómico/Atomic chess",
      "Antiajedrez/Antichess/Ajedrez suicida/Loser’s chess/Giveaway chess;Ajedrez de tres jaques/Tres jaques/Three-check;Ajedrez de cuatro jugadores/Ajedrez para cuatro/Four-player chess",
      "Rey de la colina/King of the Hill;Horda/Horde chess;Carrera de reyes/Racing Kings;Crazyhouse;Bughouse/Ajedrez pasapiezas",
      "Ajedrez de Capablanca/Capablanca chess;Ajedrez hexagonal de Gliński/Ajedrez hexagonal/Glinski’s hexagonal chess;Ajedrez de Alicia/Alice chess;Ajedrez cilíndrico/Cylinder chess",
      "Ajedrez gótico/Gothic chess;Ajedrez Seirawan/Seirawan chess/S-Chess;Gran Ajedrez/Grand Chess;Ajedrez de extinción/Extinction chess",
      "Ajedrez monstruo/Monster chess;Ajedrez con ejércitos distintos/Chess with different armies;Ajedrez Berolina/Berolina chess;Ajedrez de transición/Transcendental chess;Ajedrez de tres dimensiones/3D chess"],
    ["Nombra a un jugador admitido en el Salón de la Fama del Básquetbol que haya ganado una medalla de oro olímpica.",
      "Name a player inducted into the Naismith Basketball Hall of Fame who won an Olympic gold medal.",
      "Michael Jordan/MJ;Kobe Bryant/Kobe;Magic Johnson/Earvin Johnson;Larry Bird",
      "Shaquille O’Neal/Shaquille Oneal/Shaq;Dwyane Wade;Manu Ginóbili/Emanuel Ginobili;Charles Barkley;Scottie Pippen;Carmelo Anthony",
      "David Robinson;John Stockton;Karl Malone;Patrick Ewing;Hakeem Olajuwon;Kevin Garnett;Vince Carter;Chris Bosh;Dwight Howard;Sue Bird;Candace Parker",
      "Clyde Drexler;Ray Allen;Gary Payton;Reggie Miller;Jason Kidd;Grant Hill;Bill Russell;Jerry West;Oscar Robertson;Alonzo Mourning;Dawn Staley;Lisa Leslie",
      "Chris Mullin;Mitch Richmond;Tim Hardaway;Sheryl Swoopes;Teresa Edwards;Tamika Catchings;Seimone Augustus;Swin Cash;Rebecca Lobo;Anne Donovan",
      "Walt Bellamy;Jerry Lucas;Yolanda Griffith;Katie Smith;Katrina McClain;Cheryl Miller;Bill Bradley;Chamique Holdsclaw;Elena Delle Donne"],
    ["Nombra una posición de fútbol que se pueda jugar por la izquierda o por la derecha.",
      "Name a soccer position that can be played on either flank.",
      "Lateral/Lateral izquierdo/Lateral derecho/Full-back/Left back/Right back",
      "Extremo/Extremo izquierdo/Extremo derecho/Winger/Left winger/Right winger",
      "Carrilero/Carrilero izquierdo/Carrilero derecho/Wing-back",
      "Interior/Interior izquierdo/Interior derecho/Inside midfielder",
      "Volante de banda/Volante por izquierda/Volante por derecha/Medio de banda/Medio izquierdo/Medio derecho/Wide midfielder",
      "Defensa central/Central/Central izquierdo/Central derecho/Left center back/Right center back;Delantero abierto/Delantero por izquierda/Delantero por derecha/Wide forward"],
    ["Nombra a una persona que haya ganado medallas olímpicas en dos pruebas individuales distintas de un mismo deporte.",
      "Name someone who won Olympic medals in two different individual events in the same sport.",
      "Michael Phelps;Usain Bolt;Simone Biles;Katie Ledecky",
      "Rebeca Andrade;Mark Spitz;Carl Lewis;Nadia Comăneci;Florence Griffith Joyner/Flo-Jo;Léon Marchand",
      "Ian Thorpe;Caeleb Dressel;Kohei Uchimura;Elaine Thompson-Herah/Elaine Thompson;Shelly-Ann Fraser-Pryce;Paavo Nurmi;Emil Zátopek;Sifan Hassan;Mo Farah",
      "Sarah Sjöström;Summer McIntosh;Katinka Hosszú;Krisztina Egerszegi;Natalie Coughlin;Larisa Latynina;Olga Korbut;Sunisa Lee/Suni Lee;Jackie Joyner-Kersee;Michael Johnson",
      "Inge de Bruijn;Missy Franklin;Věra Čáslavská;Vitaly Shcherbo/Vitali Scherbo;Mary Lou Retton;Aly Raisman/Alexandra Raisman;Allyson Felix;Eric Heiden;Ireen Wüst",
      "Cindy Klassen;Bjørn Dæhlie/Bjorn Daehlie;Marit Bjørgen/Marit Bjoergen;Kristóf Milák;Eliud Kipchoge;Faith Kipyegon"],
    ["Nombra un país que haya jugado el Mundial de fútbol con su selección masculina y también con su selección femenina.",
      "Name a country that has played in both the men’s and women’s FIFA World Cups.",
      "México/Mexico;Estados Unidos/EE. UU./USA/United States;Brasil/Brazil;España/Spain;Alemania/Germany",
      "Argentina;Francia/France;Inglaterra/England;Japón/Japan;Canadá/Canada;Italia/Italy",
      "Países Bajos/Holanda/Netherlands;Portugal;Suecia/Sweden;Australia;Colombia;Costa Rica;Corea del Sur/South Korea;Nigeria",
      "Noruega/Norway;Dinamarca/Denmark;Suiza/Switzerland;Escocia/Scotland;Irlanda/República de Irlanda/Republic of Ireland;China;Sudáfrica/South Africa;Marruecos/Morocco;Chile",
      "Rusia/Russia;Nueva Zelanda/New Zealand;Ecuador;Ghana;Camerún/Cameroon;Jamaica;Panamá/Panama",
      "Haití/Haiti;Costa de Marfil/Côte d’Ivoire/Ivory Coast;Corea del Norte/North Korea/RPD de Corea"],
    ["Nombra un estadio que haya sido sede de partidos oficiales de dos deportes profesionales distintos.",
      "Name a stadium that has hosted official games in two different professional sports.",
      "Estadio Azteca/Estadio Banorte;Wembley Stadium/Estadio de Wembley/Wembley;Santiago Bernabéu/Estadio Santiago Bernabéu/Bernabéu;Tottenham Hotspur Stadium;AT&T Stadium/Cowboys Stadium;SoFi Stadium;Melbourne Cricket Ground/MCG;London Stadium/Estadio Olímpico de Londres;Stade de France/Estadio de Francia;Tokyo Dome/Domo de Tokio",
      "Neo Química Arena/Arena Corinthians/Corinthians Arena;MetLife Stadium;Hard Rock Stadium/Joe Robbie Stadium/Sun Life Stadium/Pro Player Stadium;Mercedes-Benz Stadium;Lumen Field/CenturyLink Field/Qwest Field;Gillette Stadium;Soldier Field;Bank of America Stadium",
      "BMO Field;Rogers Centre/SkyDome;BC Place/BC Place Stadium;Estadio Olímpico de Montreal/Olympic Stadium Montreal/Stade olympique;Yankee Stadium (actual)/Yankee Stadium;Oakland Coliseum/Oakland-Alameda County Coliseum;Fenway Park;Wrigley Field de Chicago/Wrigley Field",
      "Astrodome/Houston Astrodome;San Diego Stadium/Jack Murphy Stadium/Qualcomm Stadium;Shea Stadium;Three Rivers Stadium;Riverfront Stadium/Cinergy Field;Veterans Stadium;RFK Stadium/Robert F. Kennedy Memorial Stadium;Kingdome",
      "Candlestick Park;Tropicana Field/ThunderDome de San Petersburgo;Atlanta–Fulton County Stadium/Atlanta Fulton County Stadium;Busch Memorial Stadium/Busch Stadium II;Allianz Arena/FC Bayern Munich Arena;Deutsche Bank Park/Waldstadion/Commerzbank-Arena;Estadio Olímpico de Berlín/Olympiastadion Berlin;Twickenham Stadium/Allianz Stadium Twickenham",
      "Aviva Stadium;Croke Park;Principality Stadium/Millennium Stadium;Sapporo Dome/Daiwa House Premist Dome/Domo de Sapporo;Nissan Stadium de Yokohama/Estadio Internacional de Yokohama/International Stadium Yokohama;Sydney Cricket Ground/SCG;Optus Stadium/Perth Stadium;Eden Park"]
  ]);

  agregar("geografia", [
    ["Nombra un país cuya bandera nacional tenga un animal dibujado en ella o en su escudo.",
      "Name a country with an animal depicted on its national flag or on the coat of arms shown on it.",
      "México/Mexico;España/Spain;Guatemala;Ecuador",
      "Bolivia;Perú/Peru;Albania;Egipto/Egypt;Venezuela",
      "Croacia/Croatia;Serbia;Montenegro;Andorra;Kazajistán/Kazakhstan",
      "Moldavia/Moldova;Uganda;Zambia;Zimbabue/Zimbabwe;Sri Lanka",
      "Bután/Bhutan;Dominica;Papúa Nueva Guinea/Papua New Guinea;Fiyi/Fiji",
      "Kiribati"],
    ["Nombra un país del hemisferio sur que tenga glaciares fuera de la Antártida.",
      "Name a country with glaciers south of the equator and outside Antarctica.",
      "Argentina;Chile",
      "Nueva Zelanda/New Zealand;Perú/Peru",
      "Bolivia;Ecuador",
      "Tanzania;Kenia/Kenya",
      "Australia",
      "Francia/France;Reino Unido/RU/UK/United Kingdom"],
    ["Nombra una ciudad cuyo nombre incluya el nombre de una persona. Cuentan nombres de santos, héroes y gobernantes.",
      "Name a city whose name includes a person’s name. Saints, heroes and rulers count.",
      "Ciudad Juárez/Juárez;San Francisco;San Diego;Washington D. C./Washington DC;San José/San José de Costa Rica",
      "San Antonio;Ciudad Victoria;Ciudad Obregón;Santiago de Chile/Santiago;São Paulo/Sao Paulo;Santo Domingo;San Juan/San Juan de Puerto Rico",
      "Oaxaca de Juárez/Oaxaca;Puebla de Zaragoza/Puebla;Xalapa-Enríquez/Xalapa/Jalapa;San Miguel de Allende;Dolores Hidalgo;Matamoros;Acapulco de Juárez/Acapulco;Santiago de Compostela",
      "San Luis Potosí;San Cristóbal de las Casas;San Pedro Garza García;San Juan del Río, Querétaro/San Juan Querétaro;San Petersburgo/Saint Petersburg/St Petersburg;Ciudad Bolívar;Sucre;Ciudad Ho Chi Minh/Ho Chi Minh City/Saigón/Saigon;Alejandría/Alexandria;Darwin",
      "Vancouver;Victoria;Prince George;Charlottetown;Hamilton;Adelaida/Adelaide;Brisbane;Hobart;Ekaterimburgo/Yekaterinburg;Kaliningrado/Kaliningrad;Ciudad Quezón/Quezon City;Santo Tomé/São Tomé",
      "Hidalgo del Parral;Villa de Álvarez;Jacksonville;Lincoln;Cleveland;Columbus;Jefferson City;Madison;Houston;Austin;Bismarck;Fayetteville;San Bernardino;Santa Mónica;San Luis de Misuri/St Louis/Saint Louis;Saint Paul/St Paul;San Mateo;San Rafael;San Fernando"]
  ]);

  agregar("cine", [
    ["Nombra una película en la que una carrera a pie, en bicicleta o en un vehículo forme parte central de la historia.",
      "Name a film in which a foot, cycling or motor race is central to the story.",
      "Cars;Rápido y furioso/The Fast and the Furious/Fast and Furious 1;F1: La película/F1/F1 The Movie;Rush",
      "Contra lo imposible/Ford v Ferrari/Le Mans ’66;Gran Turismo/Gran Turismo (2023);Meteoro/Speed Racer;Need for Speed;Rápido y furioso: Reto Tokio/The Fast and the Furious: Tokyo Drift/Tokyo Drift;Cars 3",
      "Cars 2;Días de trueno/Days of Thunder;Talladega Nights/Talladega Nights: The Ballad of Ricky Bobby;Carros de fuego/Chariots of Fire;Ben-Hur/Ben Hur;Herbie a toda marcha/Herbie Fully Loaded;Death Race/La carrera de la muerte/Death Race (2008)",
      "Grand Prix/Grand Prix (1966);Le Mans/Le Mans (1971);Carrera de la muerte del año 2000/Death Race 2000;Carrera contra el destino/Race/Race (2016)/Jesse Owens: El héroe de Berlín;McFarland USA/McFarland, USA;The Cannonball Run/Los locos del Cannonball;Initial D/Initial D (2005)",
      "Run Fatboy Run;Brittany Runs a Marathon;Breaking Away;American Flyers;The Program/The Program (2015);Without Limits;Prefontaine;Redline/Redline (2009)",
      "Saint Ralph;The Flying Scotsman;The Racer/The Racer (2020);La Grande Boucle;The Gumball Rally;Cannonball Run II;The World’s Fastest Indian"],
    ["Nombra una serie en la que cada episodio o temporada cuente una historia distinta con protagonistas diferentes.",
      "Name a series in which each episode or season tells a different story with different main characters.",
      "Black Mirror;La dimensión desconocida/The Twilight Zone;Love, Death & Robots/Love Death and Robots",
      "American Horror Story/AHS;True Detective;Fargo;El gabinete de curiosidades de Guillermo del Toro/Guillermo del Toro’s Cabinet of Curiosities/Cabinet of Curiosities",
      "Cuentos de la cripta/Tales from the Crypt;Escalofríos/Goosebumps/Goosebumps (1995);The White Lotus;American Crime Story;Alfred Hitchcock presenta/Alfred Hitchcock Presents",
      "Más allá del límite/The Outer Limits;Philip K. Dick’s Electric Dreams/Electric Dreams;Inside No. 9;Creepshow;Channel Zero;Slasher",
      "Room 104;Modern Love;Little America;Amazing Stories/Cuentos asombrosos;Masters of Horror;American Crime;Feud;Genius",
      "Fear Itself;The Terror;Dirty John;Accused;Cruel Summer;Easy;Soulmates;Historias para no dormir;Tales of the Unexpected"]
  ]);

  CC.add("historia", { anios: true, diarioDesde: diarioDesde }, [
    ["¿En qué año se encontraron los restos del Titanic en el Atlántico Norte?", 1985, "In what year was the wreck of the Titanic found in the North Atlantic?"],
    ["¿En qué año entró en vigor la ley que abolió la esclavitud en la mayor parte del Imperio británico?", 1834, "In what year did the law abolishing slavery across most of the British Empire come into force?"],
    ["¿En qué año se encontró en Siberia a Lyuba, una cría de mamut lanudo conservada en el hielo?", 2007, "In what year was Lyuba, a woolly mammoth calf preserved in ice, discovered in Siberia?"],
    ["¿En qué año declaró México el estado de guerra contra las potencias del Eje tras el hundimiento de dos de sus buques petroleros?", 1942, "In what year did Mexico declare a state of war with the Axis powers after two Mexican oil tankers were sunk?"],
    ["¿En qué año se convirtió Valentina Tereshkova en la primera mujer que viajó al espacio?", 1963, "In what year did Valentina Tereshkova become the first woman to travel into space?"],
    ["¿En qué año se consagró la basílica de San Pedro que hoy se puede visitar en el Vaticano?", 1626, "In what year was the current St. Peter’s Basilica in the Vatican consecrated?"],
    ["¿En qué año firmó Franklin D. Roosevelt la resolución que fijó Acción de Gracias en el cuarto jueves de noviembre en Estados Unidos?", 1941, "In what year did Franklin D. Roosevelt sign the resolution setting U.S. Thanksgiving on the fourth Thursday in November?"],
    ["¿En qué año puso Banxico en circulación el billete de 50 pesos de la familia G, que muestra un ajolote?", 2021, "In what year did the Bank of Mexico issue the series G 50-peso banknote featuring an axolotl?"]
  ]);

  var huevo = "Nombra un platillo o un postre que lleve huevo como ingrediente";
  var ingles = {}, espanol = {};
  ingles[huevo] = "Name a dish made with eggs.";
  espanol[huevo] = "Nombra un platillo que lleve huevo en su preparación.";
  CC.traducciones(ingles, espanol);
  var platosNuevos = CC.build([huevo,
    "Tortilla de patatas/Tortilla española/Tortilla de papas;Omelette/Omelet/Tortilla francesa/Tortilla de huevo/Omelette de queso/Tortilla francesa con queso;Huevos revueltos/Scrambled eggs;Huevo frito/Huevo estrellado/Fried egg;Huevos rancheros;Huevos benedictinos/Eggs Benedict/Huevos Benedict;Quiche lorraine;Flan de huevo/Flan/Crema volteada/Leche flan filipino/Quesillo venezolano;Chilaquiles con huevo;Shakshuka/Chakchouka;Pad thai;Tiramisú clásico/Tiramisú;Crepas/Crêpes;Chiles rellenos capeados;Pastel de chocolate/Tarta de chocolate;Chocoflan/Pastel imposible;Tamagoyaki;Tamago kake gohan;Kwek-kwek;Khai jiao/Kai jeow;Kuku sabzi/Kookoo sabzi;Nargisi kofta;Balut;Frittata;Baleada con huevo;Gallo pinto con huevo;Huevos a la mexicana;Huevos ahogados en salsa roja;Huevos con chorizo;Huevos con jamón;Huevos con machaca/Machaca con huevo;Huevos con nopales;Huevos con salchicha;Huevos divorciados;Huevos en salsa verde;Huevos encamisados yucatecos;Huevos motuleños;Mangú con los tres golpes/Tres golpes dominicanos;Migas mexicanas con huevo;Pan de yema de Oaxaca;Papadzules;Pastel de tres leches;Torta de huevo mexicana",
    "Tortitas de camarón con romeritos;Ají de gallina;Alfajor de maicena;Arepa de huevo/Arepa con huevo;Arroz chaufa/Chaufa;Bolo de fubá/Pastel brasileño de harina de maíz;Changua;Charquicán con huevo;Chipa de almidón;Chipa guasú/Chipa guazú;Chivito uruguayo;Chorrillana chilena;Cuscuz paulista;Empanada de pino;Fanesca;Farofa de huevo/Farofa de ovo;Feijão tropeiro;Huevos pericos;Leche asada;Leche nevada chilena;Llapingachos con huevo;Majadito batido;Matambre arrollado;Milanesa a caballo;Mote pillo;Papa a la huancaína;Papo de anjo;Pastel de choclo chileno;Pastel de papa arequipeño;Pique macho/Pique a lo macho;Postre chajá;Quindim;Revuelto gramajo;Salteña boliviana;Silpancho;Sopa a la minuta;Sopa paraguaya;Suspiro a la limeña;Tacu tacu a lo pobre;Tarta pascualina/Pascualina;Trancapecho;Virado a la paulista/Virado à paulista;Açorda alentejana",
    "Arenque bajo abrigo con huevo/Shuba con huevo;Arroz a la cubana;Bacalao a Brás/Bacalhau à Brás;Bacalao a Gomes de Sá/Bacalhau à Gomes de Sá;Bitoque portugués;Blini;Brioche;Budín de pan y mantequilla/Bread and butter pudding;Clafoutis;Crema catalana;Crème brûlée;Croque-madame;Desayuno inglés completo/Full English breakfast;Ensalada niçoise/Ensalada nizarda;Ensalada Olivier/Ensalada rusa con huevo;Espaguetis a la carbonara/Carbonara/Pasta a la carbonara/Spaghetti alla carbonara;Eton mess;Fios de ovos/Huevo hilado;Gougères;Huevos a la flamenca;Huevos al purgatorio/Uova in purgatorio;Huevos con mayonesa/Œufs mayonnaise;Huevos con salsa de mostaza/Senfeier;Huevos en cocotte/Œufs cocotte;Huevos en meurette/Œufs en meurette;Huevos escoceses/Scotch eggs;Huevos rotos/Huevos estrellados con patatas;Isla flotante/Île flottante;Kaiserschmarrn;Käsespätzle/Spätzle con queso;Kedgeree;Knedlíky s vejci/Trozos de knedlík con huevo;Kulich;Natillas de huevo;Ovos moles de Aveiro;Pão de ló portugués;Pastel de nata/Pastel de Belém;Pastel vasco de crema/Gâteau basque à la crème;Pastiera napolitana/Pastiera napoletana;Pisto manchego con huevo;Revuelto de ajetes;Sabayón/Zabaione/Zabaglione;Sernik polaco",
    "Stracciatella romana/Sopa romana de huevo;Suflé de queso/Soufflé de queso;Syrniki;Tagliatelle al ragú/Tagliatelle alla bolognese;Tarta de Santiago;Tarta inglesa de crema de huevo/English custard tart;Tocino de cielo;Torrijas/Torrejas de pan/Pan francés/French toast/Pain perdu;Tortellini en caldo/Tortellini in brodo;Tortilla de la Mère Poulard/Omelette de la Mère Poulard;Yemas de Santa Teresa;Yorkshire pudding/Pudín de Yorkshire;Zarangollo murciano;Akashiyaki;Arroz frito de Yangzhou;Bibimbap;Chawanmushi;Congee de cerdo y huevo centenario;Donggeurangttaeng;Egg foo young/Fu yung de huevo;Gyeran-bap/Gyeran bap;Gyeran-jjim/Gyeran jjim;Gyeran-mari/Gyeran mari;Gyeran-ppang/Gyeranppang;Hot cakes japoneses esponjosos/Japanese soufflé pancakes;Huevo centenario/Pidan/Huevo de los cien años;Huevo marinado para ramen/Ajitsuke tamago/Ajitama;Huevo salado de pato;Huevos chinos al vapor/Zheng shui dan;Huevos de té chinos/Cha ye dan;Jianbing;Katsudon;Kimbap de huevo/Gyeran gimbap;Mayak gyeran;Okonomiyaki;Omurice/Omuraisu;Onsen tamago;Oyakodon;Sopa china de algas con huevo;Sopa china de huevo hilado/Dan hua tang;Tamago sando/Sándwich japonés de huevo;Tamagodon;Tartaleta de huevo de Hong Kong/Dan tat",
    "Tomate salteado con huevo/Xihongshi chao jidan;Bánh mì ốp la;Cerdo estofado vietnamita con huevo/Thịt kho trứng;Chả trứng hấp;Cơm tấm con huevo;Gado-gado;Kerak telor;Khai luk khoei/Huevos de yerno;Khai phalo/Kai palo;Martabak telur;Nasi goreng con huevo;Nasi lemak;Pastel de rábano frito de Singapur/Chai tow kway;Roti telur;Semur telur;Tapsilog;Telur balado;Telur masak kicap;Telur pindang;Tortang talong;Tortilla de ostras/Orh luak;Tostada de kaya con huevos;Anda bhurji/Huevos revueltos indios;Appam de huevo/Egg hopper/Mutta appam;Baghali ghatogh;Baida roti;Biryani de huevo/Anda biryani;Çılbır/Huevos turcos con yogur;Curry indio de huevo/Anda curry/Dimer dalna;Kuku sib zamini;Menemen;Mirza ghasemi;Mughlai paratha;Mutta mala;Mutta roast de Kerala/Kerala egg roast;Nargesi esfenaj;Rollo de huevo de Calcuta/Kolkata egg roll;Sabich;Bobotie;Brik de huevo/Brik à l'œuf;Chipsi mayai;Doro wat/Doro wot;Eggah egipcia",
    "Ful medames con huevo;Guiso ghanés de huevo/Ghanaian egg stew;Malva pudding/Pudín de malva;Melktert;Ñame frito con salsa de huevo nigeriana;Ojja de merguez/Ojja merguez;Pastela marroquí de pollo/Bastilla de pollo;Rolex ugandés/Ugandan rolex;Rollo nigeriano de huevo/Nigerian egg roll;Tajín marroquí de kefta con huevo;Barritas Nanaimo/Nanaimo bars;Burrito de desayuno con huevo/Breakfast burrito con huevo;Ensalada Cobb;Ensalada de huevo/Egg salad;Grits con huevo;Huevo en canasta/Egg in a hole/Egg in a basket;Huevos florentinos/Eggs Florentine;Huevos rellenos/Deviled eggs;Huevos Royale/Eggs Royale;Joe's Special;Lamington;Loco moco;Omelette Denver/Denver omelet;Pastel neozelandés de tocino y huevo/Bacon and egg pie;Pavlova;Tartaleta canadiense de mantequilla/Butter tart;Bizcocho de soletilla/Ladyfingers;Bizcocho de vainilla/Pastel de vainilla;Brownies de chocolate/Brownie;Éclairs de crema;Galletas con chispas de chocolate/Chocolate chip cookies;Hot cakes/Pancakes/Tortitas americanas;Huevo duro/Huevo cocido/Hard-boiled egg;Huevo escalfado/Huevo pochado/Poached egg;Huevo pasado por agua/Huevo tibio/Soft-boiled egg;Magdalenas;Merengue horneado/Suspiros;Pastel de zanahoria/Carrot cake;Profiteroles rellenos;Sándwich de huevo frito/Sándwich de huevo;Tortilla de espinacas/Omelette de espinacas;Waffles/Gofres"
  ]);
  // es del Diario del 7 de diciembre de 2026: si ese mes carga tarde (data/diarias.js), se completa cuando cargue
  CC.cuandoConsigna("clasica", huevo, function (platillos) { platosNuevos.forEach(function (nuevo) {
    var existente = platillos.answers.filter(function (a) { return a.keys.indexOf(CC.norm(nuevo.name)) !== -1; })[0];
    if (!existente) { platillos.answers.push(nuevo); return; }
    ["keys", "toks"].forEach(function (campo) {
      nuevo[campo].forEach(function (valor) {
        if (existente[campo].indexOf(valor) === -1) existente[campo].push(valor);
      });
    });
  }); });

  // Los pares incluyen territorios de ultramar y los límites del Sáhara Occidental que figuran en los mapas de la ONU.
  var paises = [
    ["AFG", "Afganistán", "Afghanistan"],
    ["AGO", "Angola"],
    ["ALB", "Albania"],
    ["AND", "Andorra", "Principado de Andorra"],
    ["ARE", "Emiratos Árabes Unidos", "Emiratos Árabes", "EAU", "United Arab Emirates", "UAE"],
    ["ARG", "Argentina"],
    ["ARM", "Armenia"],
    ["ATG", "Antigua y Barbuda", "Antigua and Barbuda"],
    ["AUS", "Australia"],
    ["AUT", "Austria"],
    ["AZE", "Azerbaiyán", "Azerbaijan"],
    ["BDI", "Burundi"],
    ["BEL", "Bélgica", "Belgium"],
    ["BEN", "Benín", "Benin"],
    ["BFA", "Burkina Faso"],
    ["BGD", "Bangladesh"],
    ["BGR", "Bulgaria"],
    ["BHR", "Baréin", "Bahréin", "Bahrein", "Bahrain"],
    ["BHS", "Bahamas"],
    ["BIH", "Bosnia y Herzegovina", "Bosnia", "Bosnia and Herzegovina"],
    ["BLR", "Bielorrusia", "Belarús"],
    ["BLZ", "Belice", "Belize"],
    ["BOL", "Bolivia", "Estado Plurinacional de Bolivia"],
    ["BRA", "Brasil", "Brazil"],
    ["BRB", "Barbados"],
    ["BRN", "Brunéi", "Brunei"],
    ["BTN", "Bután", "Bhutan"],
    ["BWA", "Botsuana", "Botswana"],
    ["CAF", "República Centroafricana", "Centroáfrica", "Central African Republic"],
    ["CAN", "Canadá"],
    ["CHE", "Suiza", "Switzerland"],
    ["CHL", "Chile"],
    ["CHN", "China"],
    ["CIV", "Costa de Marfil", "Ivory Coast"],
    ["CMR", "Camerún", "Cameroon"],
    ["COD", "República Democrática del Congo", "RD Congo", "Congo-Kinsasa", "Congo Kinshasa", "DR Congo"],
    ["COG", "República del Congo", "Congo", "Congo-Brazzaville"],
    ["COL", "Colombia"],
    ["COM", "Comoras", "Comoros"],
    ["CPV", "Cabo Verde", "Cape Verde"],
    ["CRI", "Costa Rica"],
    ["CUB", "Cuba"],
    ["CYP", "Chipre", "Cyprus"],
    ["CZE", "Chequia", "República Checa", "Czechia"],
    ["DEU", "Alemania", "Germany"],
    ["DJI", "Yibuti", "Djibouti"],
    ["DMA", "Dominica"],
    ["DNK", "Dinamarca", "Denmark", "Reino de Dinamarca", "Groenlandia", "Greenland"],
    ["DOM", "República Dominicana", "Dominicana", "Dominican Republic"],
    ["DZA", "Argelia", "Algeria"],
    ["ECU", "Ecuador"],
    ["EGY", "Egipto", "Egypt"],
    ["ERI", "Eritrea"],
    ["ESH", "Sáhara Occidental", "Sahara del Oeste", "Western Sahara", "República Árabe Saharaui Democrática", "RASD"],
    ["ESP", "España", "Spain", "Reino de España"],
    ["EST", "Estonia"],
    ["ETH", "Etiopía", "Ethiopia"],
    ["FIN", "Finlandia", "Finland"],
    ["FJI", "Fiyi", "Fiji"],
    ["FRA", "Francia", "France", "Guayana Francesa", "Guyana Francesa", "French Guiana", "San Martín francés", "Saint-Martin francés", "Saint Martin francés"],
    ["FSM", "Micronesia", "Estados Federados de Micronesia"],
    ["GAB", "Gabón"],
    ["GBR", "Reino Unido", "Gran Bretaña", "UK", "United Kingdom", "R. U."],
    ["GEO", "Georgia"],
    ["GHA", "Ghana"],
    ["GIN", "Guinea"],
    ["GMB", "Gambia"],
    ["GNB", "Guinea-Bisáu", "Guinea-Bissau"],
    ["GNQ", "Guinea Ecuatorial", "Equatorial Guinea"],
    ["GRC", "Grecia", "Greece"],
    ["GRD", "Granada", "Grenada"],
    ["GTM", "Guatemala"],
    ["GUY", "Guyana"],
    ["HND", "Honduras"],
    ["HRV", "Croacia", "Croatia"],
    ["HTI", "Haití"],
    ["HUN", "Hungría", "Hungary"],
    ["IDN", "Indonesia"],
    ["IND", "India"],
    ["IRL", "Irlanda", "Ireland"],
    ["IRN", "Irán"],
    ["IRQ", "Irak", "Iraq"],
    ["ISL", "Islandia", "Iceland"],
    ["ISR", "Israel"],
    ["ITA", "Italia", "Italy"],
    ["JAM", "Jamaica"],
    ["JOR", "Jordania", "Jordan"],
    ["JPN", "Japón", "Japan"],
    ["KAZ", "Kazajistán", "Kazajstán", "Kazakhstan"],
    ["KEN", "Kenia", "Kenya"],
    ["KGZ", "Kirguistán", "Kirguizistán", "Kyrgyzstan"],
    ["KHM", "Camboya", "Cambodia"],
    ["KIR", "Kiribati"],
    ["KNA", "San Cristóbal y Nieves", "Saint Kitts and Nevis"],
    ["KOR", "Corea del Sur", "South Korea"],
    ["UNK", "Kosovo"],
    ["KWT", "Kuwait", "Kuwáit"],
    ["LAO", "Laos"],
    ["LBN", "Líbano", "Lebanon"],
    ["LBR", "Liberia"],
    ["LBY", "Libia", "Libya"],
    ["LCA", "Santa Lucía", "Saint Lucia"],
    ["LIE", "Liechtenstein"],
    ["LKA", "Sri Lanka"],
    ["LSO", "Lesoto", "Lesotho"],
    ["LTU", "Lituania", "Lithuania"],
    ["LUX", "Luxemburgo", "Luxembourg"],
    ["LVA", "Letonia", "Latvia"],
    ["MAR", "Marruecos", "Morocco"],
    ["MCO", "Mónaco"],
    ["MDA", "Moldavia", "Moldova"],
    ["MDG", "Madagascar"],
    ["MDV", "Maldivas", "Maldives"],
    ["MEX", "México", "Méjico", "Estados Unidos Mexicanos", "República Mexicana"],
    ["MHL", "Islas Marshall", "Marshall Islands"],
    ["MKD", "Macedonia del Norte", "Macedonia", "North Macedonia"],
    ["MLI", "Malí", "Mali"],
    ["MLT", "Malta"],
    ["MMR", "Myanmar", "Birmania"],
    ["MNE", "Montenegro"],
    ["MNG", "Mongolia"],
    ["MOZ", "Mozambique"],
    ["MRT", "Mauritania"],
    ["MUS", "Mauricio", "Mauritius"],
    ["MWI", "Malaui", "Malawi"],
    ["MYS", "Malasia", "Malaysia"],
    ["NAM", "Namibia"],
    ["NER", "Níger", "Niger"],
    ["NGA", "Nigeria"],
    ["NIC", "Nicaragua"],
    ["NLD", "Países Bajos", "Holanda", "Netherlands", "Reino de los Países Bajos", "Sint Maarten", "San Martín neerlandés"],
    ["NOR", "Noruega", "Norway"],
    ["NPL", "Nepal"],
    ["NRU", "Nauru"],
    ["NZL", "Nueva Zelanda", "New Zealand"],
    ["OMN", "Omán", "Oman"],
    ["PAK", "Pakistán"],
    ["PAN", "Panamá"],
    ["PER", "Perú", "República del Perú"],
    ["PHL", "Filipinas", "Philippines"],
    ["PLW", "Palau"],
    ["PNG", "Papúa Nueva Guinea", "Papua New Guinea"],
    ["POL", "Polonia", "Poland"],
    ["PRK", "Corea del Norte", "North Korea"],
    ["PRT", "Portugal", "República Portuguesa"],
    ["PRY", "Paraguay"],
    ["PSE", "Palestina", "Palestine"],
    ["QAT", "Catar", "Qatar"],
    ["ROU", "Rumania", "Romania"],
    ["RUS", "Rusia", "Russia"],
    ["RWA", "Ruanda", "Rwanda"],
    ["SAU", "Arabia Saudita", "Arabia Saudí", "Saudi Arabia"],
    ["SDN", "Sudán"],
    ["SEN", "Senegal"],
    ["SGP", "Singapur", "Singapore"],
    ["SLB", "Islas Salomón", "Solomon Islands"],
    ["SLE", "Sierra Leona", "Sierra Leone"],
    ["SLV", "El Salvador", "Salvador"],
    ["SMR", "San Marino"],
    ["SOM", "Somalia"],
    ["SRB", "Serbia"],
    ["SSD", "Sudán del Sur", "South Sudan"],
    ["STP", "Santo Tomé y Príncipe", "São Tomé and Príncipe"],
    ["SUR", "Surinam", "Suriname"],
    ["SVK", "Eslovaquia", "Slovakia"],
    ["SVN", "Eslovenia", "Slovenia"],
    ["SWE", "Suecia", "Sweden"],
    ["SWZ", "Esuatini", "Suazilandia", "Eswatini"],
    ["SYC", "Seychelles"],
    ["SYR", "Siria", "Syria"],
    ["TCD", "Chad"],
    ["TGO", "Togo"],
    ["THA", "Tailandia", "Thailand"],
    ["TJK", "Tayikistán", "Tajikistan"],
    ["TKM", "Turkmenistán"],
    ["TLS", "Timor Oriental", "Timor-Leste"],
    ["TON", "Tonga"],
    ["TTO", "Trinidad y Tobago", "Trinidad and Tobago"],
    ["TUN", "Túnez", "Tunisia"],
    ["TUR", "Turquía", "Türkiye"],
    ["TUV", "Tuvalu"],
    ["TWN", "Taiwán", "Taiwan"],
    ["TZA", "Tanzania"],
    ["UGA", "Uganda"],
    ["UKR", "Ucrania", "Ukraine"],
    ["URY", "Uruguay"],
    ["USA", "Estados Unidos", "EUA", "EEUU", "EE. UU.", "USA", "Estados Unidos de América", "United States", "EU", "United States of America", "U.S."],
    ["UZB", "Uzbekistán"],
    ["VAT", "Vaticano", "Ciudad del Vaticano", "Santa Sede", "Vatican City"],
    ["VCT", "San Vicente y las Granadinas", "San Vicente y Granadinas", "Saint Vincent and the Grenadines"],
    ["VEN", "Venezuela"],
    ["VNM", "Vietnam"],
    ["VUT", "Vanuatu"],
    ["WSM", "Samoa"],
    ["YEM", "Yemen"],
    ["ZAF", "Sudáfrica", "South Africa"],
    ["ZMB", "Zambia"],
    ["ZWE", "Zimbabue", "Zimbabwe"]
  ];
  var fronteras = [
    "BRA:FRA", "FRA:SUR", "FRA:NLD", "CAN:DNK", "CYP:GBR", "ESP:GBR", "ESP:MAR", "AFG:IRN", "AFG:PAK", "AFG:TKM",
    "AFG:UZB", "AFG:TJK", "AFG:CHN", "AGO:COG", "AGO:COD", "AGO:ZMB", "AGO:NAM", "ALB:MNE", "ALB:GRC", "ALB:MKD",
    "ALB:UNK", "AND:FRA", "AND:ESP", "ARE:OMN", "ARE:SAU", "ARG:BOL", "ARG:BRA", "ARG:CHL", "ARG:PRY", "ARG:URY",
    "ARM:AZE", "ARM:GEO", "ARM:IRN", "ARM:TUR", "AUT:CZE", "AUT:DEU", "AUT:HUN", "AUT:ITA", "AUT:LIE", "AUT:SVK",
    "AUT:SVN", "AUT:CHE", "AZE:GEO", "AZE:IRN", "AZE:RUS", "AZE:TUR", "BDI:COD", "BDI:RWA", "BDI:TZA", "BEL:FRA",
    "BEL:DEU", "BEL:LUX", "BEL:NLD", "BEN:BFA", "BEN:NER", "BEN:NGA", "BEN:TGO", "BFA:CIV", "BFA:GHA", "BFA:MLI",
    "BFA:NER", "BFA:TGO", "BGD:MMR", "BGD:IND", "BGR:GRC", "BGR:MKD", "BGR:ROU", "BGR:SRB", "BGR:TUR", "BIH:HRV",
    "BIH:MNE", "BIH:SRB", "BLR:LVA", "BLR:LTU", "BLR:POL", "BLR:RUS", "BLR:UKR", "BLZ:GTM", "BLZ:MEX", "BOL:BRA",
    "BOL:CHL", "BOL:PRY", "BOL:PER", "BRA:COL", "BRA:GUY", "BRA:PRY", "BRA:PER", "BRA:SUR", "BRA:URY", "BRA:VEN",
    "BRN:MYS", "BTN:CHN", "BTN:IND", "BWA:NAM", "BWA:ZAF", "BWA:ZMB", "BWA:ZWE", "CAF:CMR", "CAF:TCD", "CAF:COD",
    "CAF:COG", "CAF:SSD", "CAF:SDN", "CAN:USA", "CHE:FRA", "CHE:ITA", "CHE:LIE", "CHE:DEU", "CHL:PER", "CHN:MMR",
    "CHN:IND", "CHN:KAZ", "CHN:NPL", "CHN:PRK", "CHN:KGZ", "CHN:LAO", "CHN:MNG", "CHN:PAK", "CHN:RUS", "CHN:TJK",
    "CHN:VNM", "CIV:GHA", "CIV:GIN", "CIV:LBR", "CIV:MLI", "CMR:TCD", "CMR:COG", "CMR:GNQ", "CMR:GAB", "CMR:NGA",
    "COD:COG", "COD:RWA", "COD:SSD", "COD:TZA", "COD:UGA", "COD:ZMB", "COG:GAB", "COL:ECU", "COL:PAN", "COL:PER",
    "COL:VEN", "CRI:NIC", "CRI:PAN", "CZE:DEU", "CZE:POL", "CZE:SVK", "DEU:DNK", "DEU:FRA", "DEU:LUX", "DEU:NLD",
    "DEU:POL", "DJI:ERI", "DJI:ETH", "DJI:SOM", "DOM:HTI", "DZA:TUN", "DZA:LBY", "DZA:NER", "DZA:MRT", "DZA:MLI",
    "DZA:MAR", "ECU:PER", "EGY:ISR", "EGY:LBY", "EGY:PSE", "EGY:SDN", "ERI:ETH", "ERI:SDN", "ESP:FRA", "ESP:PRT",
    "EST:LVA", "EST:RUS", "ETH:KEN", "ETH:SOM", "ETH:SSD", "ETH:SDN", "FIN:NOR", "FIN:SWE", "FIN:RUS", "FRA:ITA",
    "FRA:LUX", "FRA:MCO", "GAB:GNQ", "GBR:IRL", "GEO:RUS", "GEO:TUR", "GHA:TGO", "GIN:GNB", "GIN:LBR", "GIN:MLI",
    "GIN:SEN", "GIN:SLE", "GMB:SEN", "GNB:SEN", "GRC:TUR", "GRC:MKD", "GTM:SLV", "GTM:HND", "GTM:MEX", "GUY:SUR",
    "GUY:VEN", "HND:SLV", "HND:NIC", "HRV:HUN", "HRV:MNE", "HRV:SRB", "HRV:SVN", "HUN:ROU", "HUN:SRB", "HUN:SVK",
    "HUN:SVN", "HUN:UKR", "IDN:TLS", "IDN:MYS", "IDN:PNG", "IND:MMR", "IND:NPL", "IND:PAK", "IRN:IRQ", "IRN:PAK",
    "IRN:TUR", "IRN:TKM", "IRQ:JOR", "IRQ:KWT", "IRQ:SAU", "IRQ:SYR", "IRQ:TUR", "ISR:JOR", "ISR:LBN", "ISR:PSE",
    "ISR:SYR", "ITA:SMR", "ITA:SVN", "ITA:VAT", "JOR:PSE", "JOR:SAU", "JOR:SYR", "KAZ:KGZ", "KAZ:RUS", "KAZ:TKM",
    "KAZ:UZB", "KEN:SOM", "KEN:SSD", "KEN:TZA", "KEN:UGA", "KGZ:TJK", "KGZ:UZB", "KHM:LAO", "KHM:THA", "KHM:VNM",
    "KOR:PRK", "MKD:UNK", "MNE:UNK", "SRB:UNK", "KWT:SAU", "LAO:MMR", "LAO:THA", "LAO:VNM", "LBN:SYR", "LBR:SLE",
    "LBY:TCD", "LBY:NER", "LBY:SDN", "LBY:TUN", "LSO:ZAF", "LTU:LVA", "LTU:POL", "LTU:RUS", "LVA:RUS", "MDA:ROU",
    "MDA:UKR", "MEX:USA", "MKD:SRB", "MLI:MRT", "MLI:NER", "MLI:SEN", "MMR:THA", "MNE:SRB", "MNG:RUS", "MOZ:MWI",
    "MOZ:ZAF", "MOZ:SWZ", "MOZ:TZA", "MOZ:ZMB", "MOZ:ZWE", "MRT:SEN", "MWI:TZA", "MWI:ZMB", "MYS:THA", "NAM:ZAF",
    "NAM:ZMB", "NER:TCD", "NER:NGA", "NGA:TCD", "NOR:SWE", "NOR:RUS", "OMN:SAU", "OMN:YEM", "POL:RUS", "POL:SVK",
    "POL:UKR", "PRK:RUS", "QAT:SAU", "ROU:SRB", "ROU:UKR", "RUS:UKR", "RWA:TZA", "RWA:UGA", "SAU:YEM", "SDN:TCD",
    "SDN:SSD", "SSD:UGA", "SVK:UKR", "SWZ:ZAF", "SYR:TUR", "TJK:UZB", "TKM:UZB", "TZA:UGA", "TZA:ZMB", "ZAF:ZWE",
    "ZMB:ZWE", "DZA:ESH", "ESH:MAR", "ESH:MRT"
  ];
  var territorios = {
    guayanafrancesa: ["FRA", "BRA:FRA", "FRA:SUR"],
    guyanafrancesa: ["FRA", "BRA:FRA", "FRA:SUR"],
    frenchguiana: ["FRA", "BRA:FRA", "FRA:SUR"],
    sanmartinfrances: ["FRA", "FRA:NLD"],
    saintmartinfrances: ["FRA", "FRA:NLD"],
    sintmaarten: ["NLD", "FRA:NLD"],
    sanmartinneerlandes: ["NLD", "FRA:NLD"],
    gibraltar: ["GBR", "ESP:GBR"],
    groenlandia: ["DNK", "CAN:DNK"],
    greenland: ["DNK", "CAN:DNK"],
    akrotiriydhekelia: ["GBR", "CYP:GBR"],
    akrotiriydekelia: ["GBR", "CYP:GBR"],
    akrotiri: ["GBR", "CYP:GBR"],
    dhekelia: ["GBR", "CYP:GBR"],
    dekelia: ["GBR", "CYP:GBR"],
    ceutaymelilla: ["ESP", "ESP:MAR"],
    ceuta: ["ESP", "ESP:MAR"],
    melilla: ["ESP", "ESP:MAR"],
    gaza: ["PSE", "EGY:PSE", "ISR:PSE"],
    franjadegaza: ["PSE", "EGY:PSE", "ISR:PSE"],
    gazastrip: ["PSE", "EGY:PSE", "ISR:PSE"],
    cisjordania: ["PSE", "ISR:PSE", "JOR:PSE"],
    westbank: ["PSE", "ISR:PSE", "JOR:PSE"]
  };

  var texto = "Nombra dos países que compartan una frontera terrestre.";
  var nombres = Object.create(null), alias = Object.create(null), respuestas = Object.create(null);

  function clavePais(tokens) {
    if (/^(el|la|los|las|the)$/.test(tokens[0])) tokens = tokens.slice(1);
    return tokens.join("");
  }

  function palabras(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").match(/[a-z0-9]+/g) || [];
  }

  paises.forEach(function (pais) {
    var id = pais[0];
    nombres[id] = pais[1];
    pais.slice(1).forEach(function (nombre) {
      alias[clavePais(palabras(nombre))] = id;
    });
  });
  var comunes = "CAN:USA MEX:USA ESP:PRT AND:ESP AND:FRA FRA:ESP ARG:CHL ARG:BRA BEL:FRA FRA:DEU CHN:IND DEU:POL ECU:PER GRC:TUR".split(" ").map(function (par) { return par.split(":").sort().join(":"); });
  var conocidos = "USA CAN MEX GTM BLZ ESP PRT FRA DEU ITA ARG BRA CHL PER COL ECU BOL CHN IND PAK RUS UKR POL JPN GBR AND CUB GRC TUR MAR EGY ZAF".split(" ");
  var niveles = [[], [], [], [], [], []];
  fronteras.forEach(function (par, i) {
    var ids = par.split(":");
    var visible = ids.slice().sort(function (a, b) { return nombres[a].localeCompare(nombres[b], "es"); });
    var nivel = comunes.indexOf(par) >= 0 ? 0
      : conocidos.indexOf(ids[0]) >= 0 && conocidos.indexOf(ids[1]) >= 0 ? 1
      : i < 7 ? 5
      : conocidos.indexOf(ids[0]) >= 0 || conocidos.indexOf(ids[1]) >= 0 ? 2
      : i % 3 + 3;
    niveles[nivel].push({ par: par, nombre: nombres[visible[0]] + " y " + nombres[visible[1]] });
  });
  agregar("geografia", [[texto, "Name two countries that share a land border."].concat(niveles.map(function (nivel) {
    return nivel.map(function (fila) { return fila.nombre; }).join(";");
  }))]);
  var pregunta = CC.cats.geografia.prompts[CC.cats.geografia.prompts.length - 1];
  niveles.reduce(function (filas, nivel) { return filas.concat(nivel); }, []).forEach(function (fila, i) {
    respuestas[fila.par] = pregunta.answers[i];
  });

  function lugar(clave) {
    return territorios[clave] || (alias[clave] ? [alias[clave]] : null);
  }

  function encontrar(primero, segundo) {
    var par = [primero[0], segundo[0]].sort().join(":");
    if (primero.length > 1 && primero.indexOf(par) === -1) return null;
    if (segundo.length > 1 && segundo.indexOf(par) === -1) return null;
    return respuestas[par] || null;
  }

  var claves = Object.keys(alias).concat(Object.keys(territorios).filter(function (clave) {
    return !alias[clave];
  }));

  // Corregir cada nombre antes de consultar fronteras evita convertir un país válido en otro.
  function aproximar(clave) {
    if (clave.length < 4) return null;
    var mejor = null, distancia = clave.length === 4 ? 1 : 2, empate = false;
    claves.forEach(function (candidata) {
      if (candidata.length < 4 || Math.abs(clave.length - candidata.length) > distancia) return;
      var d = CC.dist(clave, candidata);
      if (d > distancia || (d > 1 && clave[0] !== candidata[0])) return;
      var destino = lugar(candidata);
      if (!mejor || d < distancia) {
        mejor = destino; distancia = d; empate = false;
      } else if (destino.join(":") !== mejor.join(":")) {
        empate = true;
      }
    });
    return empate ? null : mejor;
  }

  pregunta.prueba = "fronteras";
  pregunta.maxRespuesta = 100;
  pregunta.resolver = function (raw) {
    var tokens = palabras(raw), cortes = [], reconocidos = false, resultado = null;
    function agregarCorte(izquierda, derecha) {
      var a = clavePais(izquierda), b = clavePais(derecha);
      if (a && b) cortes.push([a, b, lugar(a), lugar(b)]);
    }
    for (var i = 1; i < tokens.length; i++) {
      var izquierda = tokens.slice(0, i);
      agregarCorte(izquierda, tokens.slice(i));
      if (/^(y|e|con|and|with)$/.test(tokens[i])) agregarCorte(izquierda, tokens.slice(i + 1));
    }

    for (var j = 0; j < cortes.length; j++) {
      var corte = cortes[j];
      if (!corte[2] || !corte[3]) continue;
      reconocidos = true;
      var exacta = encontrar(corte[2], corte[3]);
      if (exacta) return { a: exacta, fixed: false };
    }
    if (reconocidos) return null;

    var correcciones = Object.create(null);
    function corregir(clave, exacta) {
      if (exacta) return exacta;
      if (!(clave in correcciones)) correcciones[clave] = aproximar(clave);
      return correcciones[clave];
    }
    for (var k = 0; k < cortes.length; k++) {
      var candidato = cortes[k], a = corregir(candidato[0], candidato[2]), b = corregir(candidato[1], candidato[3]);
      if (!a || !b) continue;
      var par = encontrar(a, b);
      if (!par) continue;
      if (resultado && resultado !== par) return null;
      resultado = par;
    }
    return resultado ? { a: resultado, fixed: true, clara: true } : null;
  };
})();
