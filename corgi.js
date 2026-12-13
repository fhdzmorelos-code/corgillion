// Pixel art del juego: el corgi (24x24, 5 variantes) y los hallazgos de cada nivel.
(function (root) {
  "use strict";

  // Mitad izquierda del corgi; la derecha es su espejo.
  // . vacío · O contorno · F pelaje · D pelaje en sombra · L pelaje claro · C marca
  // W blanco · S blanco en sombra · P oreja interior · E ojo · H brillo del ojo
  // N nariz · T lengua · B rubor
  var HALF = [
    "...OO.......",
    "..OFFO......",
    "..OFPFO.....",
    ".OFPPFFO....",
    ".OFPPFFFOOOO",
    ".OFFPFFFFFFL",
    ".OFFFFFFFFLW",
    ".OFFCCFFFFLW",
    ".OFFFEEHFFWW",
    ".OFFFEEEFWWW",
    ".ODFBBFFWWWW",
    "..ODFFWWWWNN",
    "..OODWWWWWWN",
    "...OWWWWWOWO",
    "....OOWWWWTT",
    "...OFFOOWWTT",
    "..OFFFFSWWWW",
    "..OFFFFSWWWW",
    "..OFDFFWWWWW",
    "..OFDFFWWWWW",
    "..OFDFOWWWOW",
    "..OFFFOWWWOW",
    "..OWWWOWWWOO",
    "...OOO.OOO.."
  ];
  var BASE = HALF.map(function (h) { return h + h.split("").reverse().join(""); });

  var COMMON = {
    O: "#1b1f3b", P: "#f2a7a0", E: "#1b1f3b", H: "#ffffff", N: "#1b1f3b",
    T: "#e8607a", B: "#f4a58f", S: "#e9dcc4"
  };

  // Accesorios: [fila, columna inicial, píxeles]; "." deja ver lo de abajo.
  var VARIANTS = [
    {
      name: "Donna", desc: "Roja y blanca con pañuelo",
      pal: { F: "#e08a3c", D: "#c26f27", L: "#f0a65c", C: "#c26f27", W: "#fff6e6", a: "#d8343a", b: "#9c1f2b" },
      acc: [[15, 6, "aaaaaaaaaaaa"], [16, 9, "abaaba"], [17, 10, "abba"], [18, 11, "aa"]]
    },
    {
      name: "Jaquavius", desc: "Tricolor con casco de minero",
      pal: { F: "#35343f", D: "#24232c", L: "#4a4957", C: "#d98a45", B: "#d98a45", W: "#fff6e6", y: "#f6c12d", l: "#fffbe0", d: "#b98510" },
      acc: [[1, 9, "yyyyyy"], [2, 8, "yyyllyyy"], [3, 8, "yyyllyyy"], [4, 6, "dddddddddddd"]]
    },
    {
      name: "Brady", desc: "Sable con casco plateado estilo Patriots",
      pal: { F: "#b8763a", D: "#8a5527", L: "#cf8f52", C: "#5b3a22", W: "#f7ead2", h: "#c4cbd2", d: "#8f979f", n: "#0c2340", r: "#c60c30", w: "#ffffff", m: "#0c2340", x: "#1b1f3b" },
      acc: [
        [1, 8, "xxxxxxxx"], [2, 6, "xhhhhwhhhhhx"], [3, 4, "xhhhhhwhhhhhhhhx"], [4, 3, "xhnnrhhhhhhhhrnnhx"],
        [5, 2, "xhhwnnhhhhhhhhnnwhhx"], [6, 2, "xhxhhhhhhhhhhhhhhxhx"], [7, 2, "xddddddddddddddddddx"],
        [8, 3, "m"], [8, 20, "m"], [9, 3, "m"], [9, 20, "m"], [10, 3, "m"], [10, 20, "m"], [11, 3, "m"], [11, 20, "m"],
        [12, 3, "mmmmmmm"], [12, 14, "mmmmmmm"]
      ]
    },
    {
      name: "Niebla", desc: "Azul merle con gafas de piloto",
      pal: { F: "#8d9bb0", D: "#66728a", L: "#a9b5c7", C: "#4b566b", W: "#f4f7fb", S: "#dfe5ee", g: "#3a2a20", c: "#7fe3ff" },
      acc: [
        [7, 4, "ggggg"], [7, 15, "ggggg"], [8, 2, "gggcEcgggggggggcEcggg"],
        [9, 4, "gcEcg"], [9, 15, "gcEcg"], [10, 4, "ggggg"], [10, 15, "ggggg"]
      ]
    },
    {
      name: "Nube", desc: "Crema esponjoso con corona",
      pal: { F: "#f3d9a4", D: "#dcbd80", L: "#fbeccb", C: "#fbeccb", W: "#fffaf0", o: "#f6c12d", r: "#d8343a", z: "#3f8fd6" },
      acc: [[0, 9, "o.oo.o"], [1, 9, "oooooo"], [2, 9, "orozoo"], [3, 9, "oooooo"]]
    }
  ];

  // Lo que el corgi atrapa en el aire, por nivel de rareza (0 = nubecita … 5 = hueso de oro).
  var ITEMS = [
    {
      pal: { O: "#1b1f3b", W: "#ffffff", S: "#c9d8ea" },
      rows: ["............", "....OOOO....", "..OOWWWWO...", ".OWWWWWWWOO.", "OWWWWWWWWWWO", "OWWWWWWWWSWO", ".OSSWWWSSSO.", "..OOOOOOOO.."]
    },
    {
      pal: { O: "#1b1f3b", P: "#f78fae", L: "#ffd9e5" },
      rows: [".........OO.", "........OPLO", ".......OPPLO", "......OPPLO.", ".....OPPLPO.", "....OPPLPO..", "...OPPLPO...", "..OPLPPO....", ".OLOOOO.....", "O..........."]
    },
    {
      pal: { O: "#1b1f3b", W: "#fff6e6", S: "#d9cbb0" },
      rows: [".OO......OO.", "OWWO....OWWO", "OWWWOOOOWWWO", ".OWWWWWWWWO.", ".OWSSSSSSWO.", "OWWSOOOOSWWO", "OWSO....OSWO", ".OO......OO."]
    },
    {
      pal: { O: "#1b1f3b", Y: "#7fdcf2", L: "#e8fbff" },
      rows: [".....OO.....", "....OYYO....", "....OYLO....", "OOOOOYLYOOOO", "OYYYYLLYYYYO", ".OYYYLYYYYO.", "..OYYYYYYO..", "..OYYOOYYO..", ".OYYO..OYYO.", ".OOO....OOO."]
    },
    {
      pal: { O: "#1b1f3b", P: "#b98af0", Q: "#efe2ff", Y: "#ffa94d", L: "#fff2c2" },
      rows: ["P...........", ".PP.........", "..PPP.......", "...PQPP.....", "....PQQPOO..", ".....PQOYYO.", "......OYLLYO", "......OYLLYO", ".......OYYO.", "........OO.."]
    },
    {
      pal: { O: "#1b1f3b", W: "#ffcf3f", S: "#d99a12", L: "#fff7c2" },
      rows: [".OO......OO.", "OLWO....OLWO", "OLWWOOOOWWWO", ".OLLLWWWWWO.", ".OWSSSSSSWO.", "OWWSOOOOSWWO", "OWSO....OSWO", ".OO......OO."]
    }
  ];

  // Íconos de categoría (12x12).
  var ICONS = {
    pokeball: {
      pal: { O: "#1b1f3b", R: "#e3363b", L: "#ff9a9a", W: "#ffffff", S: "#cfd6de" },
      rows: ["....OOOO....", "..OORRRROO..", ".ORRLLRRRRO.", ".ORLRRRRRRO.", "ORRROOOORRRO", "OOOOWWWWOOOO",
        "OWWWOOOOWWWO", "OSWWWWWWWWSO", ".OSWWWWWWSO.", ".OSSWWWWSSO.", "..OOSSSSOO..", "....OOOO...."]
    },
    trofeo: {
      pal: { O: "#1b1f3b", Y: "#f6c12d", L: "#fff1a8", D: "#b98510", B: "#7a4a28" },
      rows: ["..OOOOOOOO..", "OOOYLYYYYOOO", "OYOYLYYYYOYO", "OYOYLYYYDOYO", ".OOYYYYYDOO.", "..OYYYYYDO..",
        "...OYYYDO...", "....OYDO....", "....OYDO....", "...OOOOOO...", "..OBBBBBBO..", "..OOOOOOOO.."]
    },
    planeta: {
      pal: { O: "#1b1f3b", B: "#3f8fd6", L: "#8fd3ff", G: "#5bb04a", D: "#3f8a35" },
      rows: ["....OOOO....", "..OOLBGGOO..", ".OLBGGGBBBO.", ".OBGGDBBBGO.", "OBBGGBBBGGBO", "OBBBDBBBGDBO",
        "OBGGBBBBBBBO", "OBGDGBBGGBBO", ".OBGGBBGDBO.", ".OBBBBBBBBO.", "..OOBBBBOO..", "....OOOO...."]
    },
    claqueta: {
      pal: { O: "#1b1f3b", W: "#ffffff", K: "#3a3f5c", D: "#2b2f4a", L: "#9aa3c0", Y: "#ffd43b" },
      rows: ["OOOOOOOOOOO.", "OWWKKWWKKWO.", "OOOOOOOOOOOO", "OWWKKWWKKWWO", "OOOOOOOOOOOO", "ODDDDDDDDDDO",
        "ODLLLLDLLLDO", "ODDDDDDDDDDO", "ODLLLDLLLLDO", "ODDDDDDYYDDO", "ODDDDDDYYDDO", "OOOOOOOOOOOO"]
    },
    relojArena: {
      pal: { O: "#1b1f3b", M: "#b97848", L: "#ffd194", G: "#e3f3ee", S: "#f4b54d", D: "#ce7c3c" },
      rows: [".OOOOOOOOOO.", ".OLLMMMMMMO.", "..OGGGGGGO..", "..OGSSSSGO..", "...OGSSGO...", "....OSGO....",
        "....OGSO....", "...OGSGGO...", "..OGSDSSGO..", "..OSSSDDGO..", ".OLLMMMMMMO.", ".OOOOOOOOOO."]
    },
    balon: {
      pal: { O: "#1b1f3b", W: "#ffffff", K: "#1b1f3b", S: "#d5dbe2" },
      rows: ["....OOOO....", "..OOWWWWOO..", ".OWWWKKWWWO.", ".OWWKKKKWWO.", "OKWWWKKWWWKO", "OKKWWWWWWKKO",
        "OWWKWWWWKWWO", "OWKKKWWKKKSO", ".OWKWWWWKSO.", ".OWWWKKWSSO.", "..OOSKKSOO..", "....OOOO...."]
    },
    // Modo Personalizado (Party): timón y los íconos de sus opciones
    timon: {
      pal: {"O": "#1b1f3b", "M": "#b06a2c", "L": "#e3a35f", "D": "#7a4519", "Y": "#f6c12d"},
      rows: ["....OMMO....", "...OOMMOO...", "..OMMLLMMO..", ".OMLOLLOLMO.", ".OML.LL.LMO.", "OMLLLYYLLLMO", "ODLLLYYLLLDO", ".ODL.LL.LDO.", ".ODLOLLOLDO.", "..ODDLLDDO..", "...OODDOO...", "....ODDO...."]
    },
    cartas: {
      pal: {"O": "#1b1f3b", "W": "#ffffff", "S": "#cfd6de", "R": "#ff6e80", "B": "#7bd9ff"},
      rows: ["....OOOOOOO.", "....OBBBBBO.", "..OOOOOOOBO.", "..OWWWWWOBO.", "OOOOOOOOOBO.", "OWWWWWWOWOO.", "OWRWRWWOWO..", "OWRRRWWOOO..", "OWWRWWWO....", "OWWWWWSO....", "OSSSSSSO....", "OOOOOOOO...."]
    },
    bandera: {
      pal: {"O": "#1b1f3b", "P": "#cfd6de", "K": "#3a3f5c", "W": "#ffffff"},
      rows: [".OO.........", ".OPOOOOOOOO.", ".OPWWKKWWKO.", ".OPWWKKWWKO.", ".OPKKWWKKWO.", ".OPKKWWKKWO.", ".OPOOOOOOOO.", ".OPO........", ".OPO........", ".OPO........", "OOPOO.......", "OOOOO......."]
    },
    ojo: {
      pal: {"O": "#1b1f3b", "W": "#ffffff", "B": "#3f8fd6", "L": "#8fd3ff", "K": "#1b1f3b"},
      rows: ["............", "............", "....OOOO....", "..OOWWWWOO..", ".OWWBBBBWWO.", "OWWBLKKBBWWO", "OWWBKKKBBWWO", ".OWWBBBBWWO.", "..OOWWWWOO..", "....OOOO....", "............", "............"]
    },
    gancho: {
      pal: {"O": "#1b1f3b", "M": "#e3a35f", "D": "#b06a2c", "P": "#cfd6de"},
      rows: ["....OOO.....", "...OP..O....", "......OP....", ".....OP.....", ".....OO.....", "....OMMO....", "...OMMMMO...", "..OMMMMMMO..", ".OMMMMMMMMO.", "OMMDDDDDDMMO", "OOOOOOOOOOOO", "............"]
    },
    mano: {
      pal: {"O": "#1b1f3b", "S": "#ffd6a8", "D": "#e0a774"},
      rows: ["...OO.......", "..OSSO......", "..OSSO......", "..OSSOOOO...", "..OSSOSSOOO.", "OOOSSOSSOSSO", "OSOSSSSSSSSO", "OSSSSSSSSSSO", ".OSSSSSSSSDO", ".OSSSSSSSDO.", "..OSSSSSDDO.", "...OOOOOOO.."]
    }
  };

  // ===== ACCESORIOS-INICIO ===== Accesorios del pase (clóset), en orden del 1 al 25. Este bloque se puede generar con un script;
  // cada uno: id, n (nombre), en (inglés), slot (cabeza, cara, cuello o cuerpo), pal (letra → color) y px: [fila, columna, "píxeles"]
  // sobre la cuadrícula de 24 × 24 del corgi ("." = transparente, "k" = contorno #1b1f3b).
  var ACCESORIOS = [
    {"id": "mono", "n": "Moño rojo", "en": "Red bow", "slot": "cuello", "pal": {"r": "#d8343a", "l": "#ff7b7b", "d": "#8f1d28"}, "px": [[16, 0, "........kkk..kkk........"], [17, 0, "........klrddrlk........"], [18, 0, "........krrddrrk........"], [19, 0, "........kkk..kkk........"]]},
    {"id": "gorra", "n": "Gorra de béisbol", "en": "Baseball cap", "slot": "cabeza", "pal": {"b": "#3f8fd6", "l": "#8fd3ff", "d": "#245a9c", "w": "#ffffff"}, "px": [[1, 0, "........kkkkkkkk........"], [2, 0, ".......kblbbbblbk......."], [3, 0, "......kblbbwwbblbk......"], [4, 0, "......kbbbbbbbbbbk......"], [5, 0, ".....kddddddddddddk....."], [6, 0, "......kkkkkkkkkkkk......"]]},
    {"id": "lentes", "n": "Lentes redondos", "en": "Round glasses", "slot": "cara", "pal": {"g": "#6b4a2b"}, "px": [[7, 0, ".....ggg........ggg....."], [8, 0, "..ggg...gggggggg...ggg.."], [9, 0, "....g...g......g...g...."], [10, 0, ".....ggg........ggg....."]]},
    {"id": "bufanda", "n": "Bufanda a rayas", "en": "Striped scarf", "slot": "cuello", "pal": {"r": "#e03131", "w": "#fff6e6", "d": "#a61e1e", "s": "#d9cbb0"}, "px": [[14, 0, "....kkkkkkkkkkkkkkkk...."], [15, 0, "...krrwwrrwwwwrrwwrrk..."], [16, 0, "...kddssddssssddssddk..."], [17, 0, "...kkkkkkkkkkkkkkkkkk..."], [17, 5, "krwk"], [18, 5, "kwrk"], [19, 5, "krwk"], [20, 5, "kwrk"], [21, 5, "kkkk"]]},
    {"id": "paja", "n": "Sombrero de paja", "en": "Straw hat", "slot": "cabeza", "pal": {"y": "#e9c46a", "l": "#fbe6a2", "d": "#b98a2e", "r": "#d8343a"}, "px": [[1, 0, "........kkkkkkkk........"], [2, 0, ".......kylyyyylyk......."], [3, 0, ".......krrrrrrrrk......."], [4, 0, "kyydyydyyyyyyyyyydyydyyk"], [5, 0, ".kkkkkkkkkkkkkkkkkkkkkk."]]},
    {"id": "bigote", "n": "Bigote de manubrio", "en": "Handlebar mustache", "slot": "cara", "pal": {"m": "#5b3a22", "l": "#8a5a36"}, "px": [[11, 0, "....k..............k...."], [12, 0, "....km.kkkk..kkkk.mk...."], [13, 0, ".....kmlmmmmmmmmlmk....."], [14, 0, "......kkkkkkkkkkkk......"]]},
    {"id": "paliacate", "n": "Paliacate de vaquero", "en": "Cowboy bandana", "slot": "cuello", "pal": {"b": "#2b6cb0", "w": "#e7f1ff"}, "px": [[14, 0, ".....kkkkkkkkkkkkkk....."], [15, 0, ".....kbbbwbbbbwbbbk....."], [16, 0, ".......kbwbbbbwbk......."], [17, 0, "........kbbwwbbk........"], [18, 0, ".........kbbbbk........."], [19, 0, "..........kbbk.........."], [20, 0, "...........kk..........."]]},
    {"id": "lana", "n": "Gorro de lana", "en": "Bobble beanie", "slot": "cabeza", "pal": {"g": "#2f9e44", "l": "#69db7c", "d": "#1f6f2f", "c": "#a9e3b5", "w": "#ffffff"}, "px": [[0, 0, "..........kwwk.........."], [1, 0, "........kkkwwkkk........"], [2, 0, ".......kggggggggk......."], [3, 0, "......kglgggggglgk......"], [4, 0, ".....kgdgdgddgdgdgk....."], [5, 0, ".....kcccccccccccck....."], [6, 0, ".....kkkkkkkkkkkkkk....."]]},
    {"id": "sol", "n": "Lentes de sol", "en": "Sunglasses", "slot": "cara", "pal": {"n": "#2b2f4a", "l": "#8fa3c7"}, "px": [[7, 0, "...kkkkkk......kkkkkk..."], [8, 0, "..knlnnnkkkkkkkknnnlnk.."], [9, 0, "...knnnnk......knnnnk..."], [10, 0, "....kkkk........kkkk...."]]},
    {"id": "collar", "n": "Collar con placa", "en": "Collar with tag", "slot": "cuello", "pal": {"r": "#c92a2a", "y": "#ffd43b", "d": "#d99a12"}, "px": [[14, 0, ".....kkkkkkkkkkkkkk....."], [15, 0, ".....krrrrrrrrrrrrk....."], [16, 0, ".....kkkkkkyykkkkkk....."], [17, 0, "..........kyyk.........."], [18, 0, "..........kddk.........."], [19, 0, "...........kk..........."]]},
    {"id": "pipa", "n": "Pipa", "en": "Pipe", "slot": "cara", "pal": {"p": "#8a5a36", "d": "#5b3a22", "h": "#dfe5ee"}, "px": [[8, 19, ".h"], [9, 18, "h.h"], [10, 19, "h"], [11, 18, "kkkk"], [12, 18, "kppk"], [13, 13, "kkkkkppk"], [14, 18, "kddk"], [15, 19, "kk"]]},
    {"id": "detective", "n": "Sombrero de detective", "en": "Detective hat", "slot": "cabeza", "pal": {"c": "#8a6238", "b": "#b08452", "d": "#6b4a2b"}, "px": [[0, 0, "..........kkkk.........."], [1, 0, ".........kcbbck........."], [2, 0, "........kcbccbck........"], [3, 0, ".......kcbcbbcbck......."], [4, 0, "......kcbcbccbcbck......"], [5, 0, "....kddddddddddddddk...."], [6, 0, ".....kkkkkkkkkkkkkk....."]]},
    {"id": "gabardina", "n": "Gabardina de detective", "en": "Detective trench coat", "slot": "cuerpo", "pal": {"t": "#c9a46a", "d": "#a07f45", "l": "#e3c995", "b": "#5b3a22", "e": "#7a5a2c"}, "px": [[14, 0, "...kllk..........kllk..."], [15, 0, "..kttllk........kllttk.."], [16, 0, "..kttttlk......klttttk.."], [17, 0, "..kdttttlk....klttttdk.."], [18, 0, "..kdtttttlkkkkltttttdk.."], [19, 0, "..kdttttbtdkkdtbttttdk.."], [20, 0, "..keeeeeeeekkeeeeeeeek.."], [21, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "corbata", "n": "Corbata", "en": "Necktie", "slot": "cuello", "pal": {"r": "#c92a2a", "d": "#8a1c1c"}, "px": [[14, 0, ".........kkkkkk........."], [15, 0, "..........kddk.........."], [16, 0, "...........kk..........."], [17, 0, "..........krrk.........."], [18, 0, "..........krrk.........."], [19, 0, ".........krrrrk........."], [20, 0, ".........kdrrdk........."], [21, 0, "..........kkkk.........."]]},
    {"id": "copa", "n": "Sombrero de copa", "en": "Top hat", "slot": "cabeza", "pal": {"n": "#2b2f4a", "l": "#4a5070", "r": "#c92a2a"}, "px": [[0, 0, "........kkkkkkkk........"], [1, 0, "........klnnnnlk........"], [2, 0, "........klnnnnlk........"], [3, 0, "........krrrrrrk........"], [4, 0, "....knnnnnnnnnnnnnnk...."], [5, 0, "....kkkkkkkkkkkkkkkk...."]]},
    {"id": "monoculo", "n": "Monóculo", "en": "Monocle", "slot": "cara", "pal": {"g": "#e0a820", "c": "#dff6ff"}, "px": [[7, 16, "ggg"], [8, 15, "g...g"], [9, 15, "g...g"], [10, 16, "ggg"], [11, 19, "g"], [12, 20, "g"], [13, 20, "g"], [14, 19, "g"]]},
    {"id": "smoking", "n": "Smoking", "en": "Tuxedo", "slot": "cuerpo", "pal": {"j": "#23262f", "l": "#3a3f5c", "n": "#2b2f4a"}, "px": [[15, 0, "...kjjk..nnkknn..kjjk..."], [16, 0, "..kjjjjl.nn..nn.ljjjjk.."], [17, 0, "..kjjjjjl......ljjjjjk.."], [18, 0, "..kjjjjjjl....ljjjjjjk.."], [19, 0, "..kjjjjjjjlkkljjjjjjjk.."], [20, 0, "..kjjjjjjjjkkjjjjjjjjk.."], [21, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "mago", "n": "Sombrero de mago", "en": "Wizard hat", "slot": "cabeza", "pal": {"p": "#7048e8", "l": "#9775fa", "d": "#4c2fb0", "y": "#ffd43b"}, "px": [[0, 0, "..........kppk.........."], [1, 0, ".........kpllpk........."], [2, 0, "........kpyppypk........"], [3, 0, ".......kpppllpppk......."], [4, 0, "...kddddddddddddddddk..."], [5, 0, "....kkkkkkkkkkkkkkkk...."]]},
    {"id": "capa", "n": "Capa de superhéroe", "en": "Superhero cape", "slot": "cuerpo", "pal": {"r": "#e03131", "d": "#a61e1e", "y": "#ffd43b"}, "px": [[15, 0, "..krrk....kyyk....krrk.."], [16, 0, ".krrk..............krrk."], [17, 0, ".krrk..............krrk."], [18, 0, "krrrk..............krrrk"], [19, 0, "krrdk..............kdrrk"], [20, 0, "krddk..............kddrk"], [21, 0, "kkkk................kkkk"]]},
    {"id": "chef", "n": "Gorro de chef", "en": "Chef hat", "slot": "cabeza", "pal": {"w": "#ffffff", "s": "#dfe5ee"}, "px": [[0, 0, ".......kkk.kk.kkk......."], [1, 0, "......kwwwkwwkwwwk......"], [2, 0, "......kwwwwwwwwwwk......"], [3, 0, "......kwswwwwwwswk......"], [4, 0, ".......kssssssssk......."], [5, 0, ".......kkkkkkkkkk......."]]},
    {"id": "pirata", "n": "Sombrero pirata", "en": "Pirate hat", "slot": "cabeza", "pal": {"n": "#23262f", "y": "#ffd43b", "w": "#ffffff"}, "px": [[1, 0, "...kk...kkkkkkkk...kk..."], [2, 0, "...knk.knnnnnnnnk.knk..."], [3, 0, "...knnknnnnwwnnnnknnk..."], [4, 0, "...knnnnnnnnnnnnnnnnk..."], [5, 0, "...kyyyyyyyyyyyyyyyyk..."], [6, 0, "....kkkkkkkkkkkkkkkk...."], [7, 4, "kkkkk"], [8, 4, "kkkkk"], [9, 4, "kkkkk"], [10, 5, "kkk"]]},
    {"id": "astronauta", "n": "Traje de astronauta", "en": "Astronaut suit", "slot": "cuerpo", "pal": {"w": "#f4f7fb", "s": "#b8c2d0", "b": "#3f8fd6", "r": "#e03131", "y": "#ffd43b"}, "px": [[14, 0, "....kkkkkkkkkkkkkkkk...."], [15, 0, "...kssssssssssssssssk..."], [16, 0, "..kwwwwwwwwwwwwwwwwwwk.."], [17, 0, "..kwwwkkkkkkkkkkkkwwwk.."], [18, 0, "..kwwwkbrbybbybrbkwwwk.."], [19, 0, "..kwwwkbbbbbbbbbbkwwwk.."], [20, 0, "..kswwkkkkkkkkkkkkwwsk.."], [21, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "laureles", "n": "Corona de laureles", "en": "Laurel wreath", "slot": "cabeza", "pal": {"g": "#e0a820", "l": "#ffe066"}, "px": [[3, 0, "..kk.kk.kk....kk.kk.kk.."], [4, 0, ".kglkglkglkkkklgklgklgk."], [5, 0, ".kgllgllgllggllgllgllgk."], [6, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "armadura", "n": "Armadura de caballero", "en": "Knight armor", "slot": "cuerpo", "pal": {"s": "#c4cbd2", "l": "#f1f3f5", "m": "#a5afba", "d": "#6b7685"}, "px": [[14, 0, "..kkkk............kkkk.."], [15, 0, ".kslssk.kkkkkkkk.ksslsk."], [16, 0, ".ksssskkmmlmmlmmkkssssk."], [17, 0, "..kkkkkmmmmllmmmmkkkkk.."], [18, 0, "..kmmmkmmmmllmmmmkmmmk.."], [19, 0, "..kmmmkmmmmmmmmmmkmmmk.."], [20, 0, "..kdddkkkkkkkkkkkkdddk.."], [21, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "aureola", "n": "Aureola con alas", "en": "Halo and wings", "slot": "cabeza", "pal": {"y": "#ffd43b", "l": "#fff3bf", "w": "#ffffff", "s": "#dfe5ee"}, "px": [[0, 0, "........llyyyyll........"], [1, 0, ".......y........y......."], [14, 0, "kk....................kk"], [15, 0, "kwk..................kwk"], [16, 0, "kwwk................kwwk"], [17, 0, "kswk................kwsk"], [18, 0, "kwk..................kwk"], [19, 0, "kk....................kk"]]}
  ];
  // ===== ACCESORIOS-FIN =====
  var ACC_ID = {};
  ACCESORIOS.forEach(function (a) { ACC_ID[a.id] = a; });
  // Lugar del accesorio propio de cada corgi (Donna, Jaquavius, Brady, Niebla, Nube); se quita si le pones otro ahí.
  var PROPIO = ["cuello", "cabeza", "cabeza", "cara", "cabeza"];
  var ORDEN_SLOT = ["cuerpo", "cuello", "cara", "cabeza"];
  // Atuendo de cada corgi: { "3": { cabeza: "copa", cara: "pipa", propio: false } }. Lo pone game.js.
  var ATUENDOS = {};
  function setAtuendos(o) { ATUENDOS = o || {}; }
  function pinta(g, a) {
    a.px.forEach(function (f) {
      for (var i = 0; i < f[2].length; i++) {
        var ch = f[2][i];
        if (ch !== ".") g[f[0]][f[1] + i] = ch === "k" ? INK : a.pal[ch];
      }
    });
  }
  // La cuadrícula del corgi con su accesorio propio y su atuendo (las celdas pueden ser letras o colores "#rrggbb").
  function grilla(v, at) {
    var g = BASE.map(function (r) { return r.split(""); });
    at = at === undefined ? ATUENDOS[v] || {} : at || {};
    var tapa = at.propio === false || !!at[PROPIO[v]] || (v === 2 && !!at.cara);   // el casco de Brady también tapa la cara
    if (!tapa) VARIANTS[v].acc.forEach(function (a) {
      for (var i = 0; i < a[2].length; i++) if (a[2][i] !== ".") g[a[0]][a[1] + i] = a[2][i];
    });
    ORDEN_SLOT.forEach(function (sl) { if (ACC_ID[at[sl]]) pinta(g, ACC_ID[at[sl]]); });
    return g;
  }
  // El accesorio solo, recortado a su tamaño (para el clóset y el pase).
  function accSvg(id, size, cls) {
    var a = ACC_ID[id];
    if (!a) return "";
    var g = [], x0 = 24, x1 = 0, y0 = 24, y1 = 0;
    for (var y = 0; y < 24; y++) g.push(new Array(25).join(".").split(""));
    pinta(g, a);
    g.forEach(function (row, y) {
      row.forEach(function (c, x) { if (c !== ".") { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
    });
    var w = x1 - x0 + 1, h = y1 - y0 + 1, lado = Math.max(w, h);
    var vx = x0 - (lado - w) / 2, vy = y0 - (lado - h) / 2;
    return '<svg class="acc-svg ' + (cls || "") + '" width="' + size + '" height="' + size + '" viewBox="' + vx + " " + vy + " " + lado + " " + lado +
      '" shape-rendering="crispEdges" aria-hidden="true">' + rects(g, {}) + "</svg>";
  }

  function rects(g, pal) {
    var out = "";
    for (var y = 0; y < g.length; y++) {
      var x = 0, row = g[y];
      while (x < row.length) {
        var ch = row[x];
        var col = ch.charAt(0) === "#" ? ch : pal[ch];
        if (ch === "." || !col) { x++; continue; }
        var w = 1;
        while (x + w < row.length && row[x + w] === ch) w++;
        out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + col + '"/>';
        x += w;
      }
    }
    return out;
  }

  // at: atuendo a mostrar (si no se da, el que tiene guardado ese corgi; null = sin nada puesto)
  function svg(v, size, cls, at) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var g = grilla(v, at);
    return '<svg class="corgi ' + (cls || "") + '" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" shape-rendering="crispEdges" role="img" aria-label="Corgi ' +
      VARIANTS[v].name + '">' + rects(g, Object.assign({}, COMMON, VARIANTS[v].pal)) + "</svg>";
  }

  // ---------- Vehículos: en qué sube el corgi ----------
  // Todo se dibuja en una cuadrícula de 48 x 80; el corgi (24 x 24) va en x = 12.
  var INK = "#1b1f3b";
  function mezcla(a, b, k) {
    var o = "#";
    for (var i = 1; i < 7; i += 2) {
      var v = Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k);
      o += (v < 16 ? "0" : "") + v.toString(16);
    }
    return o;
  }
  function px(x, y, col, w, h, cls) {
    return '<rect x="' + x + '" y="' + y + '" width="' + (w || 1) + '" height="' + (h || 1) + '" fill="' + col + '"' + (cls ? ' class="' + cls + '"' : "") + "/>";
  }
  // Globo aerostático: medio ancho de cada fila (en celdas de 2 x 2) y gajos que se curvan con la forma.
  var PERFIL = [3, 5, 7, 8, 9, 10, 10, 11, 11, 11, 11, 11, 10, 10, 9, 9, 8, 7, 6, 5, 4, 3];
  function envoltura(franjas, boca) {
    var out = "", n = PERFIL.length, gajos = Math.max(8, franjas.length * 2);
    function dentro(r, c) { return r >= 0 && r < n && c >= -PERFIL[r] && c < PERFIL[r]; }
    for (var r = 0; r < n; r++) {
      var w = PERFIL[r];
      for (var c = -w; c < w; c++) {
        var col, t = (c + 0.5) / w;
        if (!dentro(r - 1, c) || !dentro(r + 1, c) || !dentro(r, c - 1) || !dentro(r, c + 1)) col = INK;
        else if (r >= n - 2) col = boca;
        else {
          var g = Math.floor((Math.asin(Math.max(-1, Math.min(1, t))) / Math.PI + 0.5) * gajos);
          col = franjas[g % franjas.length];
          if (t < -0.55 || (r < 5 && t < -0.2)) col = mezcla(col, "#ffffff", 0.35);
          else if (t > 0.6 || r > n - 6) col = mezcla(col, INK, 0.22);
        }
        out += px((12 + c) * 2, r * 2, col, 2, 2);
      }
    }
    // brillo en la parte de arriba
    out += px(13, 8, "#ffffff", 2, 4) + px(15, 6, "#ffffff", 2, 2);
    return out;
  }
  function canasta() {
    var out = px(11, 63, INK, 26, 1) + px(10, 64, INK, 1, 14) + px(37, 64, INK, 1, 14) + px(11, 78, INK, 26, 1);
    out += px(11, 64, "#7a4a22", 26, 2);
    for (var y = 66; y < 78; y += 2) for (var x = 11; x < 37; x += 2) out += px(x, y, (x + y) % 4 ? "#c98b4c" : "#a86b33", 2, 2);
    return out;
  }
  function cuerdas(x0, x1, y0, y1) {
    var out = "", n = y1 - y0;
    for (var i = 0; i <= n; i++) out += px(Math.round(x0 + (x1 - x0) * i / n), y0 + i, "#5a4636");
    return out;
  }
  function llama() {
    return '<g class="llama">' + px(22, 44, "#ff6b3d", 4, 5) + px(23, 43, "#ffb347", 2, 6) + px(23, 46, "#fff2a8", 2, 2) + px(21, 46, "#ff6b3d", 1, 2) + px(26, 46, "#ff6b3d", 1, 2) + "</g>" +
      px(21, 48, "#3a3f5c", 6, 2);
  }
  function globoAerostatico(franjas, boca) {
    return function (corgi) {
      return envoltura(franjas, boca) + cuerdas(18, 12, 44, 63) + cuerdas(29, 35, 44, 63) + llama() +
        '<g transform="translate(12 48)">' + corgi + "</g>" + canasta();
    };
  }
  // Racimo de globos: los hilos bajan por detrás de la cabeza hasta un arnés en la espalda del corgi
  function racimo(corgi) {
    var bolas = [[24, 9, 6, "#ff922b"], [14, 16, 7, "#ff6b6b"], [33, 15, 7, "#4dabf7"], [10, 29, 6, "#69db7c"], [37, 28, 6, "#cc5de8"], [23, 24, 7, "#ffd43b"]];
    var out = "";
    // nudo de los hilos (queda detrás del corgi) y los hilos, que también pasan por detrás
    bolas.forEach(function (b) { out += cuerdas(b[0], b[0] < 24 ? 21 : 26, b[1] + b[2], 60); });
    bolas.forEach(function (b) {
      for (var y = b[1] - b[2]; y <= b[1] + b[2]; y++) for (var x = b[0] - b[2]; x <= b[0] + b[2]; x++) {
        var d = Math.sqrt((x - b[0]) * (x - b[0]) + (y - b[1]) * (y - b[1]));
        if (d > b[2] + 0.4) continue;
        out += px(x, y, d > b[2] - 0.7 ? INK : x - b[0] < -2 && y - b[1] < -1 ? mezcla(b[3], "#ffffff", 0.4) : x - b[0] > 2 ? mezcla(b[3], INK, 0.2) : b[3]);
      }
      out += px(b[0] - 1, b[2] + b[1] + 1, INK, 3, 1);
    });
    // el corgi y, encima, el arnés: correas que bajan de los hombros y se cruzan en el pecho
    var A = "#3b6fd8", Ad = "#2a4fa0";
    return out + '<g transform="translate(12 50)">' + corgi + "</g>" +
      px(15, 66, Ad, 2, 1) + px(16, 67, A, 2, 1) + px(17, 68, A, 2, 1) + px(18, 69, A, 3, 1) +
      px(31, 66, Ad, 2, 1) + px(30, 67, A, 2, 1) + px(29, 68, A, 2, 1) + px(27, 69, A, 3, 1) +
      px(21, 69, INK, 6, 1) + px(21, 70, A, 6, 2) + px(23, 70, "#d9a514", 2, 2);
  }
  var VEHICULOS = [
    { name: "Clásico", en: "Classic", draw: globoAerostatico(["#e8423f", "#fff3df"], "#8a2a22") },
    { name: "Arcoíris", en: "Rainbow", draw: globoAerostatico(["#ff5a5a", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#9775fa"], "#3a3f5c") },
    { name: "Globitos", en: "Balloons", draw: racimo }
  ];
  function palDe(v) { v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length; return Object.assign({}, COMMON, VARIANTS[v].pal); }
  function corgiRects(v) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    return rects(grilla(v), Object.assign({}, COMMON, VARIANTS[v].pal, { O: INK, E: INK, N: INK }));
  }
  // El corgi en su vehículo: ancho en píxeles; el alto sale de la proporción 48 x 80.
  function flyer(v, veh, ancho, cls) {
    var k = ((veh || 0) % VEHICULOS.length + VEHICULOS.length) % VEHICULOS.length;
    return '<svg class="flyer-svg ' + (cls || "") + '" width="' + ancho + '" height="' + Math.round(ancho * 80 / 48) +
      '" viewBox="0 0 48 80" shape-rendering="crispEdges" role="img" aria-label="Corgi ' + VARIANTS[((v % 5) + 5) % 5].name + '">' +
      VEHICULOS[k].draw(corgiRects(v), palDe(v)) + "</svg>";
  }

  // Globo sin corgi (para el menú): franjas del color de la categoría y la canasta vacía.
  function globo(franjas, ancho, cls) {
    return '<svg class="globo-svg ' + (cls || "") + '" width="' + ancho + '" height="' + Math.round(ancho * 80 / 48) +
      '" viewBox="0 0 48 80" shape-rendering="crispEdges" aria-hidden="true">' +
      envoltura(franjas, mezcla(franjas[0], INK, 0.45)) + cuerdas(18, 12, 44, 63) + cuerdas(29, 35, 44, 63) + llama() + canasta() + "</svg>";
  }
  function item(tier, size, cls) {
    var it = ITEMS[tier], w = 12, h = it.rows.length;
    return '<svg class="item ' + (cls || "") + '" width="' + size + '" height="' + Math.round(size * h / w) +
      '" viewBox="0 0 ' + w + " " + h + '" shape-rendering="crispEdges" aria-hidden="true">' +
      rects(it.rows.map(function (r) { return r.split(""); }), it.pal) + "</svg>";
  }

  function icon(name, size) {
    var it = ICONS[name];
    if (!it) return "";
    return '<svg class="icon" width="' + size + '" height="' + size + '" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">' +
      rects(it.rows.map(function (r) { return r.split(""); }), it.pal) + "</svg>";
  }

  // ---------- Pintar con figuras: sombra y contorno automáticos, como los sprites de los juegos portátiles ----------
  // Se pinta en una rejilla (óvalos, rectángulos, polígonos, líneas); terminar() pone luz arriba, sombra abajo
  // y un contorno oscuro del color de cada parte. Lo usan el ave de Pokémon (aquí) y los fondos de Pokémon (viajes.js).
  function lienzo(w, h) {
    var c = new Array(w * h), g = { w: w, h: h, c: c, planos: {} };
    function pt(x, y, col) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < w && y < h) c[y * w + x] = col; }
    g.px = pt;
    g.re = function (x, y, ww, hh, col) { for (var j = 0; j < hh; j++) for (var i = 0; i < ww; i++) pt(x + i, y + j, col); };
    g.el = function (cx, cy, rx, ry, col) {
      for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) {
        var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) pt(x, y, col);
      }
    };
    g.po = function (P, col) {
      var n = P.length / 2, y0 = 1e9, y1 = -1e9, i;
      for (i = 0; i < n; i++) { y0 = Math.min(y0, P[i * 2 + 1]); y1 = Math.max(y1, P[i * 2 + 1]); }
      for (var y = Math.floor(y0); y < y1; y++) {
        var yc = y + 0.5, xs = [];
        for (i = 0; i < n; i++) {
          var ax = P[i * 2], ay = P[i * 2 + 1], j = (i + 1) % n, bx = P[j * 2], by = P[j * 2 + 1];
          if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay) / (by - ay) * (bx - ax));
        }
        xs.sort(function (a, b) { return a - b; });
        for (var q = 0; q + 1 < xs.length; q += 2) for (var x = Math.round(xs[q]); x < Math.round(xs[q + 1]); x++) pt(x, y, col);
      }
    };
    g.ln = function (x0, y0, x1, y1, col, gr) {
      gr = gr || 1;
      var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = (gr - 1) / 2;
      for (var i = 0; i <= n; i++) g.re(Math.round(x0 + (x1 - x0) * i / n - o), Math.round(y0 + (y1 - y0) * i / n - o), gr, gr, col);
    };
    // con borde propio (para separar una parte de otra, como el ala del cuerpo)
    g.elb = function (cx, cy, rx, ry, col, b) { b = b || mezcla(col, INK, 0.6); g.planos[b] = 1; g.el(cx, cy, rx, ry, b); g.el(cx, cy, rx - 1, ry - 1, col); };
    g.pob = function (P, col, b) {
      b = b || mezcla(col, INK, 0.6); g.planos[b] = 1; g.po(P, b);
      var n = P.length / 2, mx = 0, my = 0, Q = [], i;
      for (i = 0; i < n; i++) { mx += P[i * 2] / n; my += P[i * 2 + 1] / n; }
      for (i = 0; i < n; i++) { var dx = mx - P[i * 2], dy = my - P[i * 2 + 1], d = Math.sqrt(dx * dx + dy * dy) || 1; Q.push(P[i * 2] + dx / d * 1.3, P[i * 2 + 1] + dy / d * 1.3); }
      g.po(Q, col);
    };
    g.at = function (x, y) { return x < 0 || y < 0 || x >= w || y >= h ? null : c[y * w + x] || null; };
    return g;
  }
  // op.plano: colores que no se sombrean (ojos, brillos, vidrios); op.borde false: sin contorno
  function terminar(g, op) {
    op = op || {};
    var w = g.w, h = g.h, c = g.c, out = c.slice(), plano = Object.assign({}, g.planos, op.plano || {}), x, y, col, i;
    plano[INK] = 1;
    if (op.sombra !== false) for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; col = c[i];
      if (!col || plano[col]) continue;
      var up = g.at(x, y - 1), dn = g.at(x, y + 1), dn2 = g.at(x, y + 2), rt = g.at(x + 1, y), lf = g.at(x - 1, y);
      if (up === null) out[i] = mezcla(col, "#ffffff", 0.3);
      else if (dn === null) out[i] = mezcla(col, INK, 0.3);
      else if (dn2 === null) out[i] = mezcla(col, INK, 0.16);
      else if (up !== col && !plano[up]) out[i] = mezcla(col, "#ffffff", 0.14);
      else if (rt === null) out[i] = mezcla(col, INK, 0.16);
      else if (lf === null) out[i] = mezcla(col, "#ffffff", 0.12);
    }
    if (op.borde !== false) for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x;
      if (c[i]) continue;
      var v = g.at(x, y + 1) || g.at(x, y - 1) || g.at(x - 1, y) || g.at(x + 1, y);
      if (v) out[i] = v === INK ? INK : mezcla(v, INK, 0.75);
    }
    var pal = [], ix = {}, d = new Int16Array(w * h);
    for (i = 0; i < w * h; i++) { col = out[i]; if (!col) { d[i] = -1; continue; } if (ix[col] === undefined) { ix[col] = pal.length; pal.push(col); } d[i] = ix[col]; }
    return { w: w, h: h, d: d, pal: pal };
  }
  // sprite terminado → rectángulos SVG (juntando los puntos seguidos del mismo color)
  function svgDe(s, dx, dy) {
    var out = "";
    for (var y = 0; y < s.h; y++) for (var x = 0; x < s.w;) {
      var v = s.d[y * s.w + x];
      if (v < 0) { x++; continue; }
      var n = 1;
      while (x + n < s.w && s.d[y * s.w + x + n] === v) n++;
      out += px(x + (dx || 0), y + (dy || 0), s.pal[v], n, 1);
      x += n;
    }
    return out;
  }
  // Pokémon: el corgi va montado en Pidgeot, Charizard o Gyarados (sacados de la imagen de referencia del dueño,
  // en data/monturas.js). Cada montura trae 2 cuadros (aletea o se ondula); el corgi que la monta se pinta con los
  // colores del corgi elegido: en la paleta, "F1.05" = pelo con 1.05 de brillo (C puntas, W blanco, Y casco, B visera).
  var MONTURAS = ["pidgeot", "charizard", "gyarados"];
  var MON_ALF = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&*+-/:;<=>?@^_~", MON_SPR = {};
  // lo que lleva en la cabeza cada corgi: Y = cúpula del casco, B = visera ("F" = su propio pelo, sin casco)
  var CABEZA = { Donna: { Y: "F", B: "F" }, Jaquavius: { Y: "#f6c12d", B: "#e0a820" }, Brady: { Y: "#c4cbd2", B: "#8f979f" },
    Niebla: { Y: "F", B: "#3a2a20" }, Nube: { Y: "F", B: "#f6c12d" } };
  function brillo(c, k) {
    var n = parseInt(c.slice(1), 16), t = [n >> 16, (n >> 8) & 255, n & 255].map(function (x) { return Math.min(255, Math.round(x * k)); });
    return "#" + ((1 << 24) | (t[0] << 16) | (t[1] << 8) | t[2]).toString(16).slice(1);
  }
  // Con el código "shiny" (Ajustes) las monturas salen en su versión variocolor: paleta 6 de data/monturas.js.
  var SHINY = false;
  function setShiny(b) { SHINY = !!b; }
  function montura(v, nombre) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var e = root.MONTURAS && root.MONTURAS[nombre];
    if (!e) return "";
    var brilla = SHINY && e[5], key = nombre + v + (brilla ? "s" : "");
    if (MON_SPR[key]) return MON_SPR[key];
    var P = palDe(v), cab = CABEZA[VARIANTS[v].name], base = { F: P.F, C: P.C || P.D, W: P.W || "#fff6e6", Y: cab.Y, B: cab.B };
    var pal = (brilla ? e[5] : e[2]).split(",").map(function (x) {
      if (/^[FCWYB]/.test(x)) { var c = base[x.charAt(0)]; if (c === "F") c = P.F; return brillo(c, parseFloat(x.slice(1))); }
      return "#" + x;
    });
    var w = e[0], h = e[1], out = "";
    [e[3], e[4]].forEach(function (t, f) {
      var d = new Int16Array(w * h), i = 0, n = 0;
      for (var j = 0; j < t.length; j++) {
        var c = t.charCodeAt(j);
        if (c >= 48 && c <= 57) { n = n * 10 + c - 48; continue; }
        var val = c === 46 ? -1 : MON_ALF.indexOf(t.charAt(j)), r = n || 1;
        while (r-- > 0 && i < d.length) d[i++] = val;
        n = 0;
      }
      out += '<g class="' + (f ? "fb" : "fa") + '">' + svgDe({ w: w, h: h, d: d, pal: pal }) + "</g>";
    });
    return (MON_SPR[key] = out);
  }
  function tamMontura(nombre) { var e = root.MONTURAS && root.MONTURAS[nombre]; return e ? { w: e[0], h: e[1] } : { w: 90, h: 84 }; }
  function viajeroDeLamina(tipo, geometria) {
    var dibujo = root.ArteViajeros[tipo];
    return Object.assign({ w: dibujo.w, h: dibujo.h, draw: function (v) {
      var i = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
      return (dibujo.frames[i] || dibujo.frames[0]).map(function (src, f) {
        return '<image class="' + (f ? "fb" : "fa") + '" width="' + dibujo.w + '" height="' + dibujo.h +
          '" href="' + src + '" style="image-rendering:pixelated"/>';
      }).join("");
    } }, geometria);
  }
  var CHASIS_HISTORIA, CONDUCTORES_HISTORIA = {};
  function autoHistoria(v) {
    if (!CHASIS_HISTORIA) {
      var g = lienzo(116, 68), laton = "#d6a85c", cuero = "#59343a", nogal = "#47323a", metal = "#2c303a";
      g.pob([4, 41, 17, 38, 22, 30, 52, 33, 65, 40, 70, 28, 95, 28, 103, 24, 109, 30, 111, 49, 102, 56, 19, 55, 4, 48], nogal, INK);
      g.pob([9, 22, 20, 22, 28, 33, 24, 40, 12, 38], cuero, INK);
      g.pob([39, 27, 51, 28, 56, 40, 44, 42, 39, 37], cuero, INK);
      g.po([10, 24, 19, 24, 23, 28, 11, 27], "#87545b");
      g.po([40, 29, 50, 30, 53, 34, 41, 33], "#87545b");
      g.pob([68, 42, 70, 29, 94, 29, 103, 26, 106, 32, 105, 42, 85, 44], metal, INK);
      g.re(73, 30, 23, 2, "#696168");
      g.re(102, 30, 5, 16, "#74543a");
      for (var a = 74; a < 98; a += 3) g.re(a, 34, 1, 2, laton);
      g.pob([10, 44, 26, 41, 43, 45, 85, 45, 94, 42, 110, 42, 112, 47, 98, 49, 83, 55, 28, 55, 18, 51, 8, 50], metal, INK);
      g.ln(34, 48, 79, 48, laton);
      g.ln(39, 52, 77, 52, "#685655");
      g.elb(109, 38, 4, 5, "#f2d58a", "#59413e");
      g.re(108, 34, 2, 7, "#fff2bc");
      g.elb(4, 43, 2, 3, "#c8785d", INK);
      CHASIS_HISTORIA = svgDe(terminar(g));
    }
    var p = palDe(v), cab = CABEZA[VARIANTS[v].name];
    if (!CONDUCTORES_HISTORIA[v]) {
      var d = lienzo(116, 68), pelo = p.F, claro = p.W || "#fff6e6";
      d.pob([47, 13, 44, 4, 48, 4, 56, 12, 60, 11, 62, 5, 65, 5, 67, 15, 70, 18, 69, 22, 75, 24,
        73, 29, 64, 32, 63, 36, 67, 40, 65, 44, 59, 43, 54, 40, 51, 34, 47, 30, 48, 25, 44, 21], pelo, INK);
      d.po([46, 6, 48, 6, 54, 13, 51, 16], "#d28f83");
      d.po([57, 23, 61, 19, 65, 23, 74, 24, 71, 28, 64, 30, 56, 27], claro);
      d.po([53, 31, 59, 33, 63, 38, 62, 42, 59, 41], claro);
      d.po([47, 24, 54, 28, 64, 29, 62, 33, 51, 32, 43, 27, 35, 28, 38, 24, 33, 21, 43, 22], "#b94f36");
      d.re(62, 18, 3, 3, INK); d.re(62, 18, 1, 1, "#fffaef"); d.re(71, 24, 4, 2, INK);
      if (cab.Y !== "F") {
        d.pob([46, 13, 51, 9, 62, 9, 67, 13, 66, 16, 46, 16], cab.Y, INK);
        d.re(62, 15, 7, 2, cab.B);
      }
      d.ln(66, 33, 75, 46, "#936447");
      d.elb(66, 33, 5, 2, "#756259", INK);
      d.re(62, 32, 4, 3, claro);
      CONDUCTORES_HISTORIA[v] = svgDe(terminar(d));
    }
    return CHASIS_HISTORIA + CONDUCTORES_HISTORIA[v] + ruedaHistoria(21) + ruedaHistoria(92);
  }
  function ruedaHistoria(x) {
    var cx = x + 0.5, cy = 54;
    return '<g transform="translate(' + cx + ' ' + cy + ')"><circle r="13" fill="#242633"/>' +
      '<circle r="10.5" fill="#252330" stroke="#e7d7ae" stroke-width="2.5"/>' +
      '<g class="rueda-historia" stroke="#beac87" stroke-width="1.6">' +
      '<path d="M-9 0H9 M0 -9V9 M-6 -6L6 6 M-6 6L6 -6"/><circle r="2" fill="#e6d4aa"/></g></g>';
  }
  var VIAJEROS = root.ArteViajeros ? {
    avion: viajeroDeLamina("avion"),
    corre: viajeroDeLamina("corre"),
    auto: viajeroDeLamina("auto", { faro: [118, 41], cola: [6, 39] })
  } : {};
  VIAJEROS.veterano = { w: 116, h: 68, draw: autoHistoria };
  // Pokémon: una entrada por montura, con el tamaño de su dibujo
  MONTURAS.forEach(function (n) { var t = tamMontura(n); VIAJEROS[n] = { w: t.w, h: t.h, clase: "vj-ave", draw: function (v) { return montura(v, n); } }; });
  // Monturas para elegir en cada categoría (data/monturas_viaje.js: aviones, autos y corredores de la lámina del dueño).
  // Se dibujan del mismo ancho que el viajero de siempre de su categoría, para que el viaje no cambie de medidas.
  var MONTURAS_CAT = { pokemon: MONTURAS.slice() }, NOMBRES_MON = {};
  // (los corredores van a su tamaño de la lámina, que ya se parece al de siempre)
  var BASE_CAT = { geografia: ["avion", 128], cine: ["auto", 128], deportes: ["corre", 0] };
  Object.keys(BASE_CAT).forEach(function (cat) {
    var lista = root.MonturasViaje && root.MonturasViaje[cat];
    if (!lista || !lista.length) return;
    var base = BASE_CAT[cat][0];
    MONTURAS_CAT[cat] = lista.map(function (d, i) {
      var W = BASE_CAT[cat][1] || d.w, id = base + "-" + i, H = Math.round(W * d.h / d.w);
      VIAJEROS[id] = { w: W, h: H, clase: "vj-" + base, draw: function (v) {
        var k = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
        return (d.frames[k] || d.frames[0]).map(function (src, f) {
          return '<image class="' + (f ? "fb" : "fa") + '" width="' + W + '" height="' + H + '" href="' + src + '" preserveAspectRatio="none" style="image-rendering:pixelated"/>';
        }).join("");
      } };
      if (base === "auto") { VIAJEROS[id].faro = [W - 3, Math.round(H * 0.56)]; VIAJEROS[id].cola = [3, Math.round(H * 0.56)]; }
      NOMBRES_MON[id] = [d.n, d.en];
      return id;
    });
  });
  ["Pidgeot", "Charizard", "Gyarados"].forEach(function (n, i) { NOMBRES_MON[MONTURAS[i]] = [n, n]; });
  // Animaciones de las hojas del dueño (data/animaciones.js): 2 a 4 cuadros que se turnan con CSS (.fr, ver styles.css).
  // Reemplazan a las monturas de Pokémon y dan los tres autos de Historia.
  var ANIM = root.Animaciones || {};
  function conAnimacion(id, W, extra) {
    var d = ANIM[id];
    if (!d) return;
    var H = Math.round(W * d.h / d.w), n = d.frames[0].length, o = VIAJEROS[id] || {};
    VIAJEROS[id] = Object.assign(o, extra || {}, { w: W, h: H, n: n, draw: function (v) {
      var k = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length, lista = SHINY && d.shiny ? d.shiny : d.frames;
      return (lista[k] || lista[0]).map(function (src, f) {
        return '<image class="fr" style="--k:' + f + ';image-rendering:pixelated" width="' + W + '" height="' + H + '" href="' + src + '" preserveAspectRatio="none"/>';
      }).join("");
    } });
  }
  // Conserva la altura en juego aunque las hojas nuevas tengan una proporción distinta.
  var ALTURA_MON = [82, 78, 80];
  MONTURAS.forEach(function (n, i) {
    var d = ANIM[n];
    if (d) conAnimacion(n, Math.round(ALTURA_MON[i] * d.w / (d.altoMontura || d.h)), { clase: "vj-ave" });
  });
  if (ANIM["veterano-0"]) {
    MONTURAS_CAT.historia = ["veterano-0", "veterano-1", "veterano-2"].filter(function (id) { return ANIM[id]; });
    [["Chofer", "Chauffeur"], ["Caballero", "Gentleman"], ["General", "General"]].forEach(function (nom, i) {
      var id = "veterano-" + i;
      if (!ANIM[id]) return;
      conAnimacion(id, ANIM[id].w, { clase: "vj-veterano" });
      NOMBRES_MON[id] = nom;
    });
  }
  function viajero(v, tipo, ancho) {
    var o = VIAJEROS[tipo];
    return '<svg class="viajero-svg vj-' + tipo + (o.clase ? " " + o.clase : "") + (o.n ? " n" + o.n + '" style="--n:' + o.n : "") + '" width="' + ancho + '" height="' + Math.round(ancho * o.h / o.w) + '" viewBox="0 0 ' + o.w + " " + o.h +
      '" shape-rendering="crispEdges" role="img" aria-label="Corgi">' + o.draw(v) + "</svg>";
  }

  root.Corgi = { svg: svg, item: item, icon: icon, variants: VARIANTS, flyer: flyer, vehiculos: VEHICULOS, mezcla: mezcla, globo: globo,
    viajero: viajero, viajeros: VIAJEROS, monturas: MONTURAS, monturasCat: MONTURAS_CAT, nombresMontura: NOMBRES_MON, setShiny: setShiny,
    accesorios: ACCESORIOS, accSvg: accSvg, setAtuendos: setAtuendos, slotPropio: PROPIO,
    pixel: { lienzo: lienzo, terminar: terminar } };
})(typeof window !== "undefined" ? window : globalThis);
