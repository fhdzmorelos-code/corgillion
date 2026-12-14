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
    {"id": "mono", "n": "Moño rojo", "en": "Red bow", "slot": "cuello", "pal": {"a": "#8f1d38", "b": "#d8343a", "c": "#ff8880"}, "px": [[16, 0, ".......kkk....kkk......."], [17, 0, ".......kcbkkkkbck......."], [18, 0, ".......kbbkaakbbk......."], [19, 0, ".......kaakkkkaak......."], [20, 0, ".......kkk....kkk......."]]},
    {"id": "gorra", "n": "Gorra de béisbol", "en": "Baseball cap", "slot": "cabeza", "pal": {"a": "#235398", "b": "#398ee4", "c": "#93daff"}, "px": [[1, 0, "........kkkkkkkk........"], [2, 0, "......kbcbbbbbbcbk......"], [3, 0, ".....kcbbbbbbbbbbck....."], [4, 0, ".....kbaaaaaaaaaabk....."], [5, 0, "....kbbbbbbbbbbbbbbk...."], [6, 0, "....kkkaaakkkkaaakkk...."]]},
    {"id": "lentes", "n": "Lentes redondos", "en": "Round glasses", "slot": "cara", "pal": {"a": "#80552d", "b": "#d59b42", "c": "#b8f5ff"}, "px": [[6, 0, ".....bbb........bbb....."], [7, 0, "...kbcbbk......kbbcbk..."], [8, 0, "..kkb...bkkkkkkb...bkk.."], [9, 0, "...kb...bk....kb...bk..."], [10, 0, "...kabbbk......kbbbak..."], [11, 0, ".....aaa........aaa....."]]},
    {"id": "bufanda", "n": "Bufanda a rayas", "en": "Striped scarf", "slot": "cuello", "pal": {"a": "#a61e38", "b": "#ea3b48", "c": "#fff5d9"}, "px": [[16, 0, ".....kkkkkkkkkkkkkk....."], [17, 0, "....kbbccbbccbbccbbk...."], [18, 0, "....kaaccaaccaaccaak...."], [19, 0, "....kkbbkkkkkkkkkkkk...."], [20, 0, ".....kcck..............."], [21, 0, ".....kaak..............."], [22, 0, ".....kkkk..............."]]},
    {"id": "paja", "n": "Sombrero de paja", "en": "Straw hat", "slot": "cabeza", "pal": {"a": "#b64337", "b": "#e9b94f", "c": "#ffe6a0"}, "px": [[1, 0, "........kkkkkkkk........"], [2, 0, "......kbcbbbbbbcbk......"], [3, 0, "......kaaaaaaaaaak......"], [4, 0, ".kkkkkbbbbbbbbbbbbkkkkk."], [5, 0, ".kbbcbbbbcbbbbcbbbbcbbk."], [6, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "bigote", "n": "Bigote de manubrio", "en": "Handlebar mustache", "slot": "cara", "pal": {"a": "#482837", "b": "#77432e", "c": "#b67648"}, "px": [[11, 0, "...kk..............kk..."], [12, 0, "...kck..kkk..kkk..kck..."], [13, 0, "....kbbcbbbaabbbcbbk...."], [14, 0, ".....kkkaak..kaakkk....."]]},
    {"id": "paliacate", "n": "Paliacate de vaquero", "en": "Cowboy bandana", "slot": "cuello", "pal": {"a": "#165d9f", "b": "#269cd1", "c": "#e5faff"}, "px": [[16, 0, ".....kkkkkkkkkkkkkk....."], [17, 0, ".....kbbbbbbbbbbbbk....."], [18, 0, "......kbcbbbbbbcbk......"], [19, 0, ".......kabcbbcbak......."], [20, 0, "........kabccbak........"], [21, 0, ".........kabbak........."], [22, 0, "..........kkkk.........."]]},
    {"id": "lana", "n": "Gorro de lana", "en": "Bobble beanie", "slot": "cabeza", "pal": {"a": "#16755c", "b": "#3abd87", "c": "#e2ffdc"}, "px": [[0, 0, "..........kkkk.........."], [1, 0, ".........kcccck........."], [2, 0, ".........kkkkkk........."], [3, 0, ".......kbbbbbbbbk......."], [4, 0, "......kababaababak......"], [5, 0, ".....kccaccbbccacck....."], [6, 0, "......kkkkkkkkkkkk......"]]},
    {"id": "sol", "n": "Lentes de sol", "en": "Sunglasses", "slot": "cara", "pal": {"a": "#313961", "b": "#527ab5", "c": "#a1eaff"}, "px": [[7, 0, "..kkkkkkk......kkkkkkk.."], [8, 0, "..kacaaaakkkkkkaaaacak.."], [9, 0, "..kabcaaak....kaaacbak.."], [10, 0, "...kaabakk....kkabaak..."], [11, 0, ".....kkkk......kkkk....."]]},
    {"id": "collar", "n": "Collar con placa", "en": "Collar with tag", "slot": "cuello", "pal": {"a": "#ca3346", "b": "#f2b727", "c": "#fff1ab"}, "px": [[15, 0, ".....kkkkkkkkkkkkkk....."], [16, 0, ".....kaaaaaaaaaaaak....."], [17, 0, "......kkcbkkkkbckk......"], [18, 0, "......kbbbbbbbbbbk......"], [19, 0, "......kkbbkkkkbbkk......"], [20, 0, "........kk....kk........"]]},
    {"id": "pipa", "n": "Pipa", "en": "Pipe", "slot": "cara", "pal": {"a": "#60352c", "b": "#a86038", "c": "#f4b96a"}, "px": [[10, 0, "..................kkkk.."], [11, 0, "..................kcck.."], [12, 0, "..................kabk.."], [13, 0, ".............kkkkkkbbk.."], [14, 0, "..............kaaaabk..."], [15, 0, "...............kkkkk...."]]},
    {"id": "detective", "n": "Sombrero de detective", "en": "Detective hat", "slot": "cabeza", "pal": {"a": "#684329", "b": "#a36e41", "c": "#e4b880"}, "px": [[0, 0, ".........kk..kk........."], [1, 0, ".........kbkkbk........."], [2, 0, ".......kkbbkkbbkk......."], [3, 0, "......kbbbcbbcbbbk......"], [4, 0, ".....kakcbabbabckak....."], [5, 0, "....kakaaaaaaaaaakak...."], [6, 0, "....kk.kkkkkkkkkk.kk...."]]},
    {"id": "gabardina", "n": "Gabardina de detective", "en": "Detective trench coat", "slot": "cuerpo", "pal": {"a": "#815330", "b": "#c79a5c", "c": "#f1ce8f"}, "px": [[14, 0, "....kkkk........kkkk...."], [15, 0, "...kcccbk......kbccck..."], [16, 0, "...kbbccck....kcccbbk..."], [17, 0, "..kbbkbbck....kcbbkbbk.."], [18, 0, "..kbbakbbcckkccbbkabbk.."], [19, 0, "..kbbabbabckkcbabbabbk.."], [20, 0, "..kaaabbbbkkkkbbbbaaak.."], [21, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "corbata", "n": "Corbata", "en": "Necktie", "slot": "cuello", "pal": {"a": "#932449", "b": "#db3751", "c": "#ff9082"}, "px": [[16, 0, ".........kkkkkk........."], [17, 0, "..........kabk.........."], [18, 0, "...........bb..........."], [19, 0, "..........kbck.........."], [20, 0, "..........kbbk.........."], [21, 0, "..........kabk.........."], [22, 0, "...........kk..........."]]},
    {"id": "copa", "n": "Sombrero de copa", "en": "Top hat", "slot": "cabeza", "pal": {"a": "#343551", "b": "#626890", "c": "#e33b52"}, "px": [[0, 0, "........kkkkkkkk........"], [1, 0, "........kbaaaabk........"], [2, 0, "........kbaaaabk........"], [3, 0, "........kaaaaaak........"], [4, 0, "........kcccccck........"], [5, 0, "....kaaaaaaaaaaaaaak...."], [6, 0, "....kkkkkkkkkkkkkkkk...."]]},
    {"id": "monoculo", "n": "Monóculo", "en": "Monocle", "slot": "cara", "pal": {"a": "#b27c26", "b": "#ffce53", "c": "#baf6ff"}, "px": [[6, 0, "................kkk....."], [7, 0, "...............kbbbk...."], [8, 0, "..............kb.c.ak..."], [9, 0, "..............ka...bk..."], [10, 0, "...............kaabk...."], [11, 0, "................kkkb...."], [12, 0, "....................a..."], [13, 0, "....................b..."], [14, 0, "...................b...."], [15, 0, "..................a....."]]},
    {"id": "smoking", "n": "Smoking", "en": "Tuxedo", "slot": "cuerpo", "pal": {"a": "#353756", "b": "#fff5de", "c": "#de334f"}, "px": [[15, 0, "....kkk..........kkk...."], [16, 0, "...kaak.kk....kk.kaak..."], [17, 0, "...kaabkcckcckcckbaak..."], [18, 0, "...kaakbccbkkbccbkaak..."], [19, 0, "...kaaakabbkkbbakaaak..."], [20, 0, "...kaaaakbbkkbbkaaaak..."], [21, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "mago", "n": "Sombrero de mago", "en": "Wizard hat", "slot": "cabeza", "pal": {"a": "#5432ac", "b": "#9760fa", "c": "#ffdb55"}, "px": [[0, 0, "............kkk........."], [1, 0, "..........kkbbk........."], [2, 0, "..........kbaakk........"], [3, 0, ".........kbcaak........."], [4, 0, "........kacccbak........"], [5, 0, ".......kabcbaaaak......."], [6, 0, "...kaaaaaaaaaaaaaaaak..."], [7, 0, "....kkkkkkkkkkkkkkkk...."]]},
    {"id": "capa", "n": "Capa de superhéroe", "en": "Superhero cape", "slot": "cuerpo", "pal": {"a": "#ab1d48", "b": "#ec354f", "c": "#ffcd43"}, "px": [[15, 0, "...kkk............kkk..."], [16, 0, "..kbakkkkkckkckkkkkabk.."], [17, 0, "..kbbbaaaakcckaaaabbbk.."], [18, 0, ".kbbk..............kbbk."], [19, 0, "kbbak..............kabbk"], [20, 0, "kbaak..............kaabk"], [21, 0, "kaak................kaak"], [22, 0, "kkk..................kkk"]]},
    {"id": "chef", "n": "Gorro de chef", "en": "Chef hat", "slot": "cabeza", "pal": {"a": "#9dacca", "b": "#dde6f6", "c": "#ffffff"}, "px": [[0, 0, "..........kkkk.........."], [1, 0, "......kkkckcckckkk......"], [2, 0, ".....kcccaccccaccck....."], [3, 0, ".....kcccccccccccck....."], [4, 0, "......kbbabbbbabbk......"], [5, 0, ".......kaaaaaaaak......."], [6, 0, ".......kkkkkkkkkk......."]]},
    {"id": "pirata", "n": "Sombrero pirata", "en": "Pirate hat", "slot": "cabeza", "pal": {"a": "#34334f", "b": "#fbc13e", "c": "#fff6e7"}, "px": [[0, 0, "........kkkkkkkk........"], [1, 0, "...kk..kaaaaaaaak..kk..."], [2, 0, "...kakkacaaccaacakkak..."], [3, 0, "....kaaaccccccccaaak...."], [4, 0, "...kaaaacaaccaacaaaak..."], [5, 0, "...kbbbbbbbbbbbbbbbbk..."], [6, 0, "....kkkkkkkkkkkkkkkk...."], [7, 0, "...kkkkkkk.............."], [8, 0, "...kkaaak..............."], [9, 0, ".....kaak..............."], [10, 0, "......kk................"]]},
    {"id": "astronauta", "n": "Traje de astronauta", "en": "Astronaut suit", "slot": "cuerpo", "pal": {"a": "#619ad1", "b": "#e7f6ff", "c": "#f7603e"}, "px": [[15, 0, "....kkkkkkkkkkkkkkkk...."], [16, 0, "...kaabbbbaaaabbbbaak..."], [17, 0, "..kbbakkkkkkkkkkkkabbk.."], [18, 0, "..kbbakbaacbbcaabkabbk.."], [19, 0, "..kaabkabbbbbbbbakbaak.."], [20, 0, "..kaabkkkkkkkkkkkkbaak.."], [21, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "laureles", "n": "Corona de laureles", "en": "Laurel wreath", "slot": "cabeza", "pal": {"a": "#155b38", "b": "#45b53c", "c": "#b1f45f"}, "px": [[1, 0, "....ac............ca...."], [2, 0, "....acb..........bca...."], [3, 0, ".acc.ab..cc..cc..ba.cca."], [4, 0, ".abcb.a..cb..bc..a.bcba."], [5, 0, "..aaba.a.ab..ba.a.abaa.."], [6, 0, "....acbba.a..a.abbca...."], [7, 0, ".....abbaa....aabba....."]]},
    {"id": "armadura", "n": "Armadura de caballero", "en": "Knight armor", "slot": "cuerpo", "pal": {"a": "#617693", "b": "#acbfd1", "c": "#f1faff"}, "px": [[14, 0, "..kkkk............kkkk.."], [15, 0, ".kcbbk.kkkk..kkkk.kbbck."], [16, 0, ".kbbbakbccbkkbccbkabbbk."], [17, 0, ".kaaakkabbbccbbbakkaaak."], [18, 0, "..kkkkkabbbccbbbakkkkk.."], [19, 0, "..kabakbaabbbbaabkabak.."], [20, 0, "..kaaakaaaaaaaaaakaaak.."], [21, 0, "..kkkkkkkkkkkkkkkkkkkk.."]]},
    {"id": "aureola", "n": "Aureola con alas", "en": "Halo and wings", "slot": "cabeza", "pal": {"a": "#ffc632", "b": "#b5d7ef", "c": "#fffff1"}, "px": [[0, 0, ".........aaaaaa........."], [1, 0, ".......ka......ak......."], [2, 0, ".........aaaaaa........."], [12, 0, "kk....................kk"], [13, 0, "kck..................kck"], [14, 0, "kcck................kcck"], [15, 0, "kbcckk............kkccbk"], [16, 0, "kkcccck..........kcccckk"], [17, 0, "kbccck............kcccbk"], [18, 0, ".kkcck............kcckk."], [19, 0, "..kcbk............kbck.."], [20, 0, "..kkk..............kkk.."]]}
  ];
  // ===== ACCESORIOS-FIN =====
  // El orden de las 25 piezas anteriores forma parte del guardado. Las cinco de oro
  // tienen su propio dibujo, con sombras de ámbar, reflejos claros y gemas.
  var ORO = { d: "#99501c", a: "#dc8617", o: "#ffbf24", l: "#ffed80", b: "#fffddd", j: "#16bcae" };
  function premioOro(base, nombre, en, slot, filas, luces) {
    var dibujo = filas.map(function (f) {
      return [f[0], 0, f[1] + f[1].split("").reverse().join("")];
    });
    if (base === "pirata") dibujo.push([7, 3, "kkkkkkk"], [8, 4, "kaook"], [9, 4, "kdajk"], [10, 5, "kkk"]);
    ACCESORIOS.push({ id: base + "_oro", base: base, n: nombre, en: en, slot: slot, pal: ORO, px: dibujo, luces: luces });
  }
  premioOro("pirata", "Sombrero pirata de oro", "Golden pirate", "cabeza", [
    [0, "........kkkk"], [1, "..kk...klloo"], [2, "..klk.koadbd"], [3, "..kookoodbbb"],
    [4, "...kaaaadbbd"], [5, "...klllllooo"], [6, "....kkkkkkkk"]
  ], [[4, 3], [14, 1], [19, 5], [6, 9]]);
  premioOro("astronauta", "Traje espacial de oro", "Golden spacesuit", "cuerpo", [
    [14, "...kkkk....."], [15, "..kllookkkkk"], [16, "..kbadallllo"], [17, "..kookkkkkkk"],
    [18, "..kalkdjkjkk"], [19, "..kookkllllk"], [20, "..kadkdaaook"], [21, "..kkkkkkkkkk"]
  ], [[4, 15], [15, 16], [20, 19], [10, 20]]);
  premioOro("laureles", "Laureles dorados de César", "Caesar’s gold laurels", "cabeza", [
    [1, "...kk......."], [2, "...klk..kk.."], [3, "..kook.kbk.."], [4, "..kakkkoak.k"],
    [5, "...koldak.kl"], [6, "....kkooloaj"], [7, "......kkkkkk"]
  ], [[4, 2], [15, 4], [20, 3], [10, 6]]);
  premioOro("armadura", "Armadura de oro", "Golden armor", "cuerpo", [
    [14, "..kkkk......"], [15, ".klbllkk...k"], [16, ".klooaakkkko"], [17, ".kdaaakllboj"],
    [18, "..kkkkkaoljk"], [19, "..koakdoolbk"], [20, "..kadkkdaool"], [21, "..kkkkkkkkkk"]
  ], [[3, 15], [13, 17], [20, 16], [8, 20]]);
  premioOro("aureola", "Alas de ángel de oro", "Golden angel wings", "cabeza", [
    [0, "........llbb"], [1, ".......lo..."], [2, "........aool"],
    [12, "kk.........."], [13, "klk........."], [14, "kblk........"], [15, "kollkk......"],
    [16, "kkoollk....."], [17, "kllook......"], [18, "kaolkk......"], [19, ".klok......."], [20, "..kk........"]
  ], [[8, 1], [22, 15], [2, 17], [15, 1]]);

  // Los destellos comparten el reloj CSS con todo el vestuario, sin temporizadores por corgi.
  function destellos(puntos) {
    if (!puntos) return "";
    return '<g class="oro-luces" aria-hidden="true">' + puntos.map(function (p, i) {
      return '<g transform="translate(' + (p[0] + 0.5) + ' ' + (p[1] + 0.5) + ')">' +
        '<path class="oro-chispa" style="animation-delay:-' + (i * 0.55 + 0.18) + 's" fill="#fffef2" stroke="#ffb20e" stroke-width=".35" d="M-.5 -2.5h1v2h1.5v1H.5v2h-1v-2H-2v-1h1.5Z"/>' +
        '</g>';
    }).join("") + "</g>";
  }
  function brilloAtuendo(v, at, corriendo) {
    var traje = at === undefined ? ATUENDOS[v] : at, s = "";
    if (traje) ORDEN_SLOT.forEach(function (slot) {
      var a = ACC_ID[traje[slot]];
      if (corriendo && a && a.luces && slot === "cuerpo") {
        s += destellos([[-6, 15], [6, 15], [15, 19], [0, 20]]);
      } else if (a && a.luces) s += destellos(a.base === "aureola" ? a.luces.map(function (p) {
        return p[1] < 12 ? p : [p[0] + (p[0] < 12 ? -4 : 4), p[1]];
      }) : a.luces);
    });
    return s;
  }

  var ACC_ID = {};
  ACCESORIOS.forEach(function (a) { ACC_ID[a.id] = a; });
  // Lugar del accesorio propio de cada corgi (Donna, Jaquavius, Brady, Niebla, Nube); se quita si le pones otro ahí.
  var PROPIO = ["cuello", "cabeza", "cabeza", "cara", "cabeza"];
  var ORDEN_SLOT = ["cuerpo", "cuello", "cara", "cabeza"];
  // Atuendo de cada corgi: { "3": { cabeza: "copa", cara: "pipa", propio: false } }. Lo pone game.js.
  var ATUENDOS = {};
  function setAtuendos(o) { ATUENDOS = o || {}; }
  function pinta(g, a, soloHalo) {
    a.px.forEach(function (f) {
      if (soloHalo && f[0] > 11) return;
      for (var i = 0; i < f[2].length; i++) {
        var ch = f[2][i];
        if (ch !== ".") g[f[0]][f[1] + i] = ch === "k" ? INK : a.pal[ch];
      }
    });
  }
  // La cuadrícula del corgi con su accesorio propio y su atuendo (las celdas pueden ser letras o colores "#rrggbb").
  function grilla(v, at) {
    var g = (VARIANTS[v].base || BASE).map(function (r) { return r.split(""); });
    at = at === undefined ? ATUENDOS[v] || {} : at || {};
    var tapa = at.propio === false || !!at[PROPIO[v]] || (v === 2 && !!at.cara);   // el casco de Brady también tapa la cara
    if (!tapa) VARIANTS[v].acc.forEach(function (a) {
      for (var i = 0; i < a[2].length; i++) if (a[2][i] !== ".") g[a[0]][a[1] + i] = a[2][i];
    });
    ORDEN_SLOT.forEach(function (sl) {
      var a = ACC_ID[at[sl]];
      if (a) pinta(g, a, (a.base || a.id) === "aureola");
    });
    return g;
  }
  // Las plumas nacen detrás del pecho. Sólo el halo pasa por delante de las orejas.
  function alasDetras(v, at) {
    var traje = at === undefined ? ATUENDOS[v] : at, a = traje && ACC_ID[traje.cabeza];
    if (!a || (a.base || a.id) !== "aureola") return "";
    var g = [], y;
    for (y = 0; y < 24; y++) g.push(new Array(25).join(".").split(""));
    pinta(g, a);
    var plumas = g.slice(12);
    return '<g transform="translate(-4 12)">' + rects(plumas.map(function (r) {
      return r.slice(0, 12).concat("........".split(""), r.slice(12));
    }), a.pal) + '</g>';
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
      '" shape-rendering="crispEdges" aria-hidden="true">' + rects(g, {}) + destellos(a.luces) + "</svg>";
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
  // dormido: ojos cerrados (para el emote Siesta). Solo cambia los píxeles de ojo que se ven, así lentes y antifaces se quedan.
  function svg(v, size, cls, at, dormido) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var g = grilla(v, at);
    if (dormido) [[5, 7, 4], [16, 18, 19]].forEach(function (o) {
      for (var x = o[0]; x <= o[1]; x++) {
        if (g[8][x] === "E" || g[8][x] === "H") g[8][x] = g[8][o[2]];
        if (g[9][x] === "H") g[9][x] = "E";
      }
    });
    return '<svg class="corgi ' + (cls || "") + '" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" shape-rendering="crispEdges" role="img" aria-label="Corgi ' +
      VARIANTS[v].name + '">' + alasDetras(v, at) + rects(g, palDe(v)) + brilloAtuendo(v, at) + "</svg>";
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
  function canasta(baja) {
    var out = px(11, 63, INK, 26, 1) + px(10, 64, INK, 1, 14) + px(37, 64, INK, 1, 14) + px(11, 78, INK, 26, 1);
    out += px(11, 64, "#7a4a22", 26, 2);
    for (var y = 66; y < 78; y += 2) for (var x = 11; x < 37; x += 2) out += px(x, y, (x + y) % 4 ? "#c98b4c" : "#a86b33", 2, 2);
    return baja ? '<g transform="translate(0 22) scale(1 .72)">' + out + "</g>" : out;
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
    return function (corgi, vestido, v, tono) {
      var fin = vestido ? 68 : 63;
      var par = (tono || "").split("+");
      var colores = par[1] ? par : tono ? [tono].concat(franjas.slice(1)) : franjas;
      return envoltura(colores, tono ? mezcla(par[0], INK, .45) : boca) + cuerdas(18, 12, 44, fin) + cuerdas(29, 35, 44, fin) + llama() +
        '<g transform="translate(12 ' + (vestido ? 46 : 48) + ')">' + corgi + "</g>" + canasta(vestido) +
        '<g transform="translate(24 ' + fin + ')">' + patitas(palDe(v).W) + '</g>';
    };
  }
  // Racimo de globos: los hilos bajan por detrás de la cabeza hasta un arnés en la espalda del corgi
  function racimo(corgi, vestido, v, tono) {
    var bolas = [[24, 9, 6, "#ff922b"], [14, 16, 7, "#ff6b6b"], [33, 15, 7, "#4dabf7"], [10, 29, 6, "#69db7c"], [37, 28, 6, "#cc5de8"], [23, 24, 7, "#ffd43b"]];
    var out = "";
    var par = (tono || "").split("+");
    if (par[1]) bolas.forEach(function (b, i) { b[3] = par[i % 2]; });
    else if (tono) bolas[0][3] = bolas[1][3] = tono;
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
    out += '<g transform="translate(12 50)">' + corgi + "</g>";
    if (vestido) return out;
    return out +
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
    return alasDetras(v) + rects(grilla(v), palDe(v)) + brilloAtuendo(v);
  }
  // El corgi en su vehículo: ancho en píxeles; el alto sale de la proporción 48 x 80.
  var tonosMontura = {};
  function setTonos(tonos) { tonosMontura = tonos || {}; }
  function flyer(v, veh, ancho, cls, tono) {
    var k = ((veh || 0) % VEHICULOS.length + VEHICULOS.length) % VEHICULOS.length;
    if (tono === undefined) tono = tonosMontura["globo-" + k];
    if (VEHICULOS[k].especial) return VEHICULOS[k].especial(v, ancho, cls, tono);
    var at = ATUENDOS[v] || {}, cabeza = ACC_ID[at.cabeza];
    var vestido = !!(at.cuello || at.cuerpo || (cabeza && (cabeza.base || cabeza.id) === "aureola"));
    return '<svg class="flyer-svg ' + (cls || "") + '" width="' + ancho + '" height="' + Math.round(ancho * 80 / 48) +
      '" viewBox="0 0 48 80" shape-rendering="crispEdges" role="img" aria-label="Corgi ' + VARIANTS[((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length].name + '">' +
      VEHICULOS[k].draw(corgiRects(v), vestido, v, tono) + "</svg>";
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
  // Una ruta por color para que un coche no requiera mil nodos en el clóset.
  function svgDe(s) {
    var rutas = [];
    for (var y = 0; y < s.h; y++) for (var x = 0; x < s.w;) {
      var v = s.d[y * s.w + x];
      if (v < 0) { x++; continue; }
      var n = 1;
      while (x + n < s.w && s.d[y * s.w + x + n] === v) n++;
      rutas[v] = (rutas[v] || "") + "M" + x + " " + y + "h" + n + "v1H" + x + "z";
      x += n;
    }
    return rutas.map(function (ruta, i) {
      return '<path fill="' + s.pal[i] + '" d="' + ruta + '"/>';
    }).join("");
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
  // Historia comparte la cuadrícula frontal del clóset. El asiento va detrás
  // del corgi y el volante, las patitas y la puerta por delante. La carrocería
  // queda en caché sin el conductor para que cambiar de atuendo sea inmediato.
  var COCHES = [
    { n: "Chofer", en: "Chauffeur", color: "#b43d44", luz: "#f17551", sombra: "#702139" },
    { n: "Caballero", en: "Gentleman", color: "#237369", luz: "#60b39a", sombra: "#174054" },
    { n: "General", en: "General", color: "#334d89", luz: "#648cc5", sombra: "#272d58" }
  ];
  function carroceria(i, tono) {
    var c = COCHES[i], laton = "#df9e42", oro = "#ffda78", luz = "#fff1b6", cuero = "#884747";
    var b = lienzo(122, 68), g = lienzo(122, 68), x, lado;
    var par = (tono || "").split("+"), acento = par[1];
    tono = par[0];
    if (tono) c = { color: tono, luz: mezcla(tono, "#ffffff", .36), sombra: mezcla(tono, INK, .45) };
    // Respaldo de cuero con costuras, caja trasera y chasis.
    b.pob([26, 27, 32, 25, 42, 26, 50, 43, 76, 43, 76, 50, 32, 50], cuero, INK);
    b.ln(30, 27, 39, 27, "#de8a5a", 2);
    b.ln(32, 30, 37, 42, "#52293e", 2);
    b.pob([9, 36, 30, 34, 39, 43, 85, 43, 85, 33, 111, 33, 116, 54, 10, 54], c.sombra, INK);
    b.re(16, 53, 95, 3, INK);
    if (i === 0) {
      // Rueda de repuesto detrás del descapotable.
      b.elb(19, 32, 11, 11, "#35304a", INK);
      b.elb(19, 32, 8, 8, "#ffdf9d", "#161831");
      b.elb(19, 32, 6, 6, c.color, INK);
      b.el(19, 32, 2, 2, oro);
    } else if (i === 1) {
      // Baúl de viaje con dos correas.
      b.pob([7, 23, 10, 21, 27, 21, 30, 24, 30, 38, 7, 38], "#ac5d34", INK);
      b.re(9, 23, 18, 2, "#e49354"); b.re(8, 28, 21, 2, "#622d34");
      for (x = 12; x < 27; x += 11) {
        b.re(x, 22, 3, 15, "#63303b"); b.re(x, 28, 3, 3, oro); b.px(x + 1, 29, cuero);
      }
    } else {
      // Banderín y medallón para el General.
      b.re(23, 14, 2, 23, laton); b.el(24, 13, 2, 2, oro);
      b.po([23, 16, 15, 15, 5, 18, 10, 22, 5, 26, 16, 23, 23, 24], "#cb3945");
      b.re(16, 17, 2, 5, oro); b.re(14, 19, 6, 1, luz);
      b.pob([9, 30, 24, 28, 30, 33, 31, 38, 9, 38], c.color, INK);
      b.ln(13, 32, 23, 31, oro);
    }
    b.re(7, 38, 105, 5, c.color); b.re(8, 37, 22, 2, c.luz);
    b.elb(6, 39, 3, 4, "#ec4550", INK); b.re(5, 37, 2, 2, "#ffb968");

    // Frente del coche. El lado superior de la puerta coincide con la base
    // de la fila 21 del retrato, incluso para los trajes de cuerpo entero.
    g.pob([6, 46, 32, 42, 40, 44, 78, 44, 86, 37, 112, 38, 117, 50, 107, 54, 16, 54], c.color, INK);
    g.re(42, 46, 40, 6, c.color); g.re(44, 51, 40, 3, c.sombra);
    g.re(45, 46, 34, 1, c.luz); g.re(48, 49, 7, 2, INK); g.re(48, 49, 6, 1, oro);
    g.re(44, 53, 38, 1, acento || laton); g.re(43, 55, 42, 3, INK); g.re(44, 55, 40, 1, "#aaa4a4");
    g.ln(80, 36, 89, 45, INK, 3);
    g.ln(76, 42, 84, 30, INK, 4); g.ln(76, 42, 84, 30, cuero, 2);
    g.pob([85, 43, 85, 31, 88, 28, 108, 28, 113, 32, 113, 46, 86, 46], c.color, INK);
    g.re(88, 30, 21, 2, c.luz); g.re(88, 32, 21, 1, oro);
    for (x = 90; x <= 104; x += 3) {
      g.re(x, 35, 2, 5, c.sombra); g.re(x, 35, 1, 4, INK);
    }
    g.re(109, 29, 5, 14, laton); g.re(110, 30, 2, 11, luz);
    g.re(109, 25, 2, 5, laton); g.el(110, 25, 3, 2, oro);
    g.re(112, 43, 7, 8, INK); g.re(112, 46, 8, 2, oro);
    g.elb(114, 37, 6, 6, laton, INK); g.el(115, 37, 4, 4, luz); g.re(114, 34, 3, 3, "#ffffff");
    var esmalte = acento ? { color:acento, luz:mezcla(acento,"#ffffff",.32), sombra:mezcla(acento,INK,.33) } : c;
    // Los dos guardabarros siguen el mismo eje que los cubos de las ruedas.
    for (lado = 0; lado < 2; lado++) {
      x = lado ? (i === 2 ? 100 : 99) : 30;
      g.pob([x-19, 51, x-15, 44, x-9, 40, x+9, 40, x+15, 44, x+18, 51,
        x+13, 51, x+8, 45, x-8, 45, x-13, 51], esmalte.sombra, INK);
      g.re(x-9, 41, 18, 2, esmalte.color); g.re(x-7, 41, 13, 1, esmalte.luz);
      g.ln(x-14, 45, x-9, 42, esmalte.luz); g.ln(x+9, 42, x+14, 45, esmalte.color);
    }
    if (i === 2) {
      g.po([64, 45, 66, 48, 70, 48, 67, 50, 68, 53, 64, 51, 61, 53, 62, 50, 59, 48, 63, 48], oro);
    }
    return { fondo: svgDe(terminar(b)), frente: svgDe(terminar(g)) };
  }
  function autoHistoria(v, i, tono) {
    var k = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var c = COCHES[i], coche = tono ? carroceria(i, tono) : c.arte || (c.arte = carroceria(i));
    var x = i ? 5 : 0, mano = palDe(k).W;
    return '<g transform="translate(' + x + ' ' + x + ')">' + coche.fondo +
      '<g transform="translate(37 0) scale(2)">' + corgiRects(k) + '</g>' + coche.frente +
      '<g fill="' + mano + '" stroke="' + INK + '" stroke-width="1.5">' +
      '<rect x="45" y="42" rx="2" width="9" height="5"/><rect x="73" y="39" rx="2" width="8" height="6"/></g></g>' +
      ruedaClasica(30 + x, 55 + x) + ruedaClasica((i === 2 ? 100 : 99) + x, 55 + x);
  }
  // Cada pose indica la altura del lomo y la cola, luego los cuatro apoyos
  // (trasera y delantera del lado lejano, seguidas por las del lado cercano).
  // La primera es de reposo. Al correr se alternan extensión, apoyo y recogida.
  var PASOS = [
    [2, 15, 15, 26, 31, 26, 10, 27, 24, 27],
    [0, 13,  8, 23, 36, 21,  4, 21, 31, 24],
    [1, 14, 12, 23, 34, 24,  6, 24, 28, 27],
    [2, 16, 17, 24, 30, 26, 11, 26, 23, 27],
    [2, 17, 19, 26, 25, 26, 16, 27, 21, 24],
    [1, 16, 14, 26, 24, 23, 12, 27, 25, 25],
    [0, 14,  9, 25, 31, 21,  6, 25, 31, 23]
  ];
  // Perfil del uniforme en la misma rejilla de 40 × 30 que la zancada.
  // Las filas siguen la curva de la cadera, la cintura y el cuello.
  function uniforme(g, prenda) {
    var tipo = prenda.base || prenda.id, p = prenda.pal;
    if (tipo === "capa") {
      g.ln(16, 13, 25, 17, INK, 5);
      g.ln(16, 13, 25, 17, p.b, 3);
      g.ln(26, 17, 33, 15, INK, 4);
      g.ln(26, 17, 33, 15, p.a, 2);
      g.ln(22, 17, 28, 17, p.b, 2);
      return;
    }
    var metal = tipo === "armadura", traje = tipo === "astronauta", frac = tipo === "smoking";
    var oro = !!prenda.luces, luz = oro ? p.l : frac ? "#626681" : traje ? "#ffffff" : p.c;
    var base = oro ? p.o : frac ? p.a : p.b, sombra = oro ? p.d : frac ? "#23253c" : p.a;
    var ribete = oro ? p.a : mezcla(base, sombra, .55);
    // El borde inferior se estrecha para dejar sitio a las patas al flexionar.
    var perfilTorso = [[13, 23], [10, 28], [9, 31], [8, 32], [7, 34], [7, 34],
      [7, 34], [8, 34], [9, 33], [12, 33], [15, 32], [17, 30], [19, 26]];
    perfilTorso.forEach(function (f, i) {
      var x = f[0], y = 11 + i, w = f[1] - x + 1;
      g.re(x, y, w, 1, INK);
      if (!i || i === perfilTorso.length - 1) return;
      var anterior = perfilTorso[i - 1], inferior = perfilTorso[i + 1];
      var iz = Math.max(x + 1, anterior[0], inferior[0]), de = Math.min(f[1] - 1, anterior[1], inferior[1]);
      var color = i < 3 ? luz : i < 8 ? base : i < 10 ? ribete : sombra;
      g.re(iz, y, de - iz + 1, 1, color);
      if (i > 5) g.re(iz, y, 2, 1, sombra);
    });
    if (metal) {
      // Placas solapadas, remaches y escudo sobre el esternón.
      [10, 15, 20].forEach(function (x) {
        g.ln(x + 1, 13, x - 1, 18, sombra);
        g.ln(x + 2, 13, x, 18, luz);
        g.px(x + 2, 17, sombra);
        g.px(x + 2, 16, luz);
      });
      g.ln(10, 18, 21, 20, sombra);
      g.ln(11, 19, 21, 21, luz);
      g.po([22, 15, 34, 15, 33, 20, 28, 23, 22, 20], sombra);
      g.po([23, 16, 33, 16, 32, 19, 28, 22, 23, 19], base);
      g.ln(24, 17, 28, 20, luz);
      g.ln(28, 20, 32, 17, luz);
      g.elb(28, 18, 2.6, 2.6, oro ? p.j : "#5088c7", INK);
      g.px(27, 17, oro ? p.b : luz);
    } else if (traje) {
      // Costuras del traje presurizado y módulo de control.
      [11, 16].forEach(function (x) {
        g.ln(x + 2, 13, x, 19, ribete, 2);
        g.ln(x + 2, 13, x, 18, luz);
      });
      g.re(9, 16, 12, 2, oro ? p.j : p.c);
      g.re(24, 16, 9, 5, INK);
      g.re(25, 17, 7, 3, sombra);
      g.re(26, 18, 3, 1, oro ? p.j : "#89f5ff");
      g.re(30, 18, 1, 1, oro ? p.b : p.c);
    } else {
      // La camisa asoma bajo las solapas del esmoquin o la gabardina.
      g.po([21, 14, 34, 14, 28, 22], frac ? p.b : "#fff1d2");
      g.ln(21, 15, 27, 21, sombra, 2);
      g.ln(32, 15, 29, 20, sombra, 2);
      g.ln(22, 15, 26, 19, luz);
      g.ln(32, 15, 30, 18, luz);
      g.ln(9, 15, 16, 16, ribete);
      if (frac) {
        g.po([24, 15, 31, 18, 31, 15, 24, 18], p.c);
        g.re(27, 16, 2, 1, "#ad2245");
        g.re(13, 18, 5, 1, p.b);
        g.re(14, 17, 3, 1, p.c);
      } else {
        g.ln(9, 18, 22, 20, sombra, 2);
        g.re(15, 18, 4, 3, INK);
        g.re(16, 19, 2, 1, luz);
      }
      g.px(28, 19, INK);
      g.px(28, 21, luz);
    }
    // Hombrera o manga del lado visible, por encima de la unión con la pata.
    g.elb(21, 17.5, 4.7, 4, base, INK);
    g.re(19, 15, 4, 1, luz);
    g.re(18, 16, 2, 1, luz);
    g.re(18, 19, 6, 1, sombra);
    if (metal || traje) {
      g.re(19, 20, 4, 1, ribete);
      g.re(20, 17, 2, 1, metal ? luz : oro ? p.j : p.c);
    }
  }

  function telaEnCarrera(g, paso, prenda) {
    var tipo = prenda.base || prenda.id, p = prenda.pal, y = 18 + paso[0];
    if (tipo === "capa") {
      // El broche sigue el hombro, pero el vuelo de la tela se retrasa con la cola.
      var punta = paso[1] - 6;
      g.po([0, punta, 7, punta + 1, 14, y - 9, 22, y - 4, 14, y, 6, punta + 7, 1, punta + 5, 4, punta + 3], INK);
      g.po([2, punta + 1, 8, punta + 2, 14, y - 8, 21, y - 4, 14, y - 1, 6, punta + 6, 3, punta + 5, 6, punta + 3], p.b);
      g.ln(6, punta + 5, 16, y - 3, p.a, 2);
      g.ln(7, punta + 2, 14, y - 6, p.c);
      return;
    }
    // La manga se orienta hacia el pie, sin cambiar de largo al recogerlo.
    function manga(x, j, color, largo) {
      var dx = paso[j] - x, dy = paso[j + 1] - y;
      var t = Math.min(.68, largo / Math.sqrt(dx * dx + dy * dy));
      var u = Math.round(x + dx * t), v = Math.round(y + dy * t);
      g.ln(x, y, u, v, INK, 6);
      g.ln(x, y, u, v, color, 4);
      g.re(u - 1, v, 3, 1, prenda.luces ? p.l : tipo === "armadura" ? p.c : p.b);
    }
    manga(25, 8, prenda.luces ? p.o : p.a, 3);
    if (tipo === "astronauta" || tipo === "armadura") manga(12, 6, p.a, 2);
  }

  function zancada(p, paso, prenda) {
    var g = lienzo(40, 30), y = 18 + paso[0], cola = paso[1];
    function pata(x, j, cerca) {
      var u = paso[j], v = paso[j + 1];
      g.ln(x, y + 1, u, v, INK, 6);
      g.ln(x, y + 1, u, v, cerca ? p.F : p.D, 4);
      g.el(u, v, 2.2, 1.6, cerca ? p.W : p.S);
    }
    pata(15, 2, false);
    pata(29, 4, false);
    g.ln(10, y, 4, cola, INK, 6);
    g.ln(10, y, 4, cola, p.L, 4);
    g.el(4, cola, 2, 2, p.W);
    g.re(2, cola - 3, 4, 1, INK);
    g.re(1, cola - 2, 1, 4, INK);
    g.elb(20, y, 14, 6, p.F, INK);
    g.el(21, y + 2, 9, 3, p.W);
    g.el(12, y, 5, 4, p.D);
    if (p.manchas) { g.el(10, y - 2, 2, 2, INK); g.el(16, y + 2, 2, 1, INK); }
    pata(12, 6, true);
    pata(25, 8, true);
    g.el(12, y, 4, 3.5, p.F);
    g.el(26, y, 6, 4, p.W);
    g.el(30, y + 1, 2.5, 2.5, p.S);
    if (prenda) telaEnCarrera(g, paso, prenda);
    return svgDe(terminar(g, { sombra: false, borde: false }));
  }

  // El cierre queda bajo el hocico y la cinta vuelve por detrás del hombro.
  // Las piezas colgantes son más cortas que las del retrato sentado.
  var CUELLO_CORREDOR = {
    mono:      [[15, 7, "kkk....kkk"], [16, 7, "kcbkkkkbck"], [17, 7, "kbbkaakbbk"], [18, 7, "kkk....kkk"]],
    corbata:   [[15, 10, "kcck"], [16, 10, "kabk"], [17, 10, "kbbk"], [18, 10, "kcbk"], [19, 10, "kabk"], [20, 11, "kk"]],
    collar:    [[15, 6, "kaaaaaaaaaak"], [16, 7, "kkkbbbbkkk"], [17, 10, "kcbk"], [18, 10, "kbbk"], [19, 11, "kk"]],
    paliacate: [[15, 6, "kbbbbbbbbbbk"], [16, 7, "kbcbbbbcbk"], [17, 8, "kabccbak"], [18, 9, "kabbak"], [19, 10, "kkkk"]],
    bufanda:   [[15, 5, "kbbccbbccbbcck"], [16, 5, "kaaccaaccaacck"], [17, 5, "kbbkkkkkkkkkkk"],
      [18, 4, "kcck"], [19, 3, "kbbk"], [20, 3, "kkkk"]]
  };
  function vestirCuello(g, cara, cuello) {
    var tono = (cuello.id === "bufanda" || cuello.id === "paliacate") ? cuello.pal.b : cuello.pal.a;
    g.ln(18, 13, 24, 16, INK, 3);
    g.ln(18, 13, 24, 16, tono, 2);
    g.ln(31, 16, 34, 14, INK, 3);
    g.ln(31, 16, 34, 14, tono);
    pinta(cara, { pal: cuello.pal, px: CUELLO_CORREDOR[cuello.id] || cuello.px });
  }

  // Se reutiliza la animación entre disciplinas para el mismo pelaje y uniforme.
  var pasosPorCorgi = {};
  function corredor(v, estilo, w, h, tono) {
    var k = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var p = palDe(k), at = ATUENDOS[k] || {}, prenda = ACC_ID[at.cuerpo], cuello = ACC_ID[at.cuello];
    var propio = k === 0 && (cuello || prenda) ? false : at.propio;
    var cara = grilla(k, Object.assign({}, at, { cuerpo: null, cuello: null, propio: propio })).slice(0, 23);
    var clave = k + "-" + (prenda ? prenda.id : "");
    var equipo = lienzo(40, 30), s = Math.min(w / 40, h / 30);
    var libre = !at.cabeza && (at.propio === false || PROPIO[k] !== "cabeza" || (k === 2 && at.cara));
    if (prenda) uniforme(equipo, prenda);
    var par = (tono || "").split("+"), acento = par[1];
    tono = par[0];
    var banda = tono ? { a: mezcla(tono, INK, .35), b: tono, c: acento || mezcla(tono, "#ffffff", .55) } : null;
    // El equipo de cada disciplina cede su lugar a la ropa del clóset.
    if (estilo === 1) {
      if (libre) pinta(cara, { pal: banda || { a: "#2150a4", b: "#369bf4", c: "#dffaff" },
        px: [[4, 4, "kaaaaaaaaaaaaaak"], [5, 2, "kbbbbbbccccccbbbbbbk"], [6, 2, "kaaaaaaaaaaaaaaaaaak"]] });
      if (!at.cuerpo && !at.cuello) pinta(cara, { pal: { a: tono || "#2873da", b: acento || "#ffad16", c: "#fff799" },
        px: [[16, 6, "aa........aa"], [17, 7, "aa......aa"], [18, 8, "aa....aa"],
          [19, 9, "aakkaa"], [20, 10, "kbck"], [21, 10, "kbbk"]] });
    } else {
      var verde = estilo === 2, tela = verde ? "#32b276" : "#e54a3f", borde = verde ? "#166453" : "#992b40";
      if (banda) { tela = banda.b; borde = banda.a; }
      if (prenda) {
        // La mochila descansa sobre el lomo. La capa necesita la espalda libre.
        if (prenda.id !== "capa") {
          equipo.re(9, 8, 9, 7, INK);
          equipo.re(10, 9, 7, 5, borde);
          equipo.re(10, 9, 7, 3, tela);
          equipo.re(11, 9, 5, 1, acento || (verde ? "#8fe799" : "#ff9c65"));
          equipo.re(12, 11, 2, 2, "#ffdf79");
        }
      } else {
        equipo.re(10, 8, 7, 2, INK);
        equipo.re(8, 9, 11, 9, INK);
        equipo.re(7, 12, 2, 5, INK);
        equipo.re(8, 13, 1, 3, borde);
        equipo.ln(17, 16, 18, 21, borde, 2);
        equipo.re(9, 10, 9, 7, acento || borde);
        equipo.re(9, 10, 9, 5, tela);
        equipo.re(10, 11, 7, 1, acento || (verde ? "#8fe799" : "#ff9c65"));
        equipo.re(12, 14, 2, 2, "#ffdf79");
      }
      if (verde && libre) pinta(cara, { pal: banda || { a: borde, b: tela, c: "#a2ee84" }, px: ACC_ID.gorra.px });
    }
    if (cuello) vestirCuello(equipo, cara, cuello);
    else if (prenda && k === 0 && at.propio !== false) {
      pinta(cara, { pal: p, px: [[15, 6, "aaaaaaaaaaaa"], [16, 9, "abaaba"], [17, 11, "aa"]] });
    }
    if (prenda && prenda.id === "capa" && !cuello) {
      pinta(cara, { pal: prenda.pal, px: [[15, 3, "kbbk"], [16, 4, "kcck"], [17, 4, "kcak"], [18, 5, "kk"]] });
    }
    // La cara y toda la ropa comparten un anclaje. Las patas salen del pecho,
    // sin las dos filas de pies del retrato sentado.
    for (var y = 15; y < 23; y++) {
      for (var x = 0; x < 24; x++) {
        if (cara[y][x] !== (VARIANTS[k].base || BASE)[y][x]) continue;
        if ((prenda && prenda.id !== "capa") || y >= 20 || x < 7 || x >= 18) cara[y][x] = ".";
        else if (x === 17) cara[y][x] = "O";
      }
    }
    if (!pasosPorCorgi[clave]) pasosPorCorgi[clave] = PASOS.map(function (paso, i) {
      var attrs = i ? 'class="paso" style="--fase:' + (i - PASOS.length) + '"' : 'class="quieto"';
      return '<g ' + attrs + '>' + zancada(p, paso, prenda) + '</g>';
    }).join("");
    return '<g transform="translate(' + (w - 40 * s) / 2 + ' ' + (h - 30 * s) + ') scale(' + s + ')">' +
      pasosPorCorgi[clave] + '<g class="lomo">' + svgDe(terminar(equipo, { sombra: false, borde: false })) +
      '<g transform="translate(15 0)">' + alasDetras(k) + rects(cara, p) + brilloAtuendo(k, at, true) + '</g></g></g>';
  }

  // Conservar la lámina de la montura por delante del piloto. El contorno
  // sigue la cabina o la silla y deja libre el hueco del antiguo conductor.
  // x y suelo sitúan el centro y la base del pecho en píxeles de la lámina.
  var ASIENTOS = {
    "avion-0": { x: 46, suelo: 21, s: 1, corte: "H21V18H33V20H39V21H55V15H58V0" },
    "avion-1": { x: 41, suelo: 26, s: 1.13, corte: "H14V19H31V26H45L50 20H55V0" },
    "auto-0": { x: 44, suelo: 26, s: 1.15, corte: "H26V20H35V26H53V22H56V0", sube: 1 },
    "auto-1": { x: 39, suelo: 27, s: 1.15, corte: "H24V21H32V27H44V25H50V15H55V0", sube: 1 },
    "auto-2": { x: 34, suelo: 31, s: 1.25, corte: "H16V16H21V22H25V31H43V15H50V0", sube: 1 },
    pidgeot: { x: 52, suelo: 40, s: 1.36, corte: "H38V25H35V34H40V40H50V41H62V34H70V23H64V0", silla: "#a75332" },
    charizard: { x: 47, suelo: 31, s: 1.34, corte: "H39V16H34V24H33V28H37V31H49V32H56V29H58V24H64V0", silla: "#97512f" },
    gyarados: { x: 26, suelo: 28, s: 1.22, corte: "H10V21H15V25H18V28H38V24H43V14H35V0", silla: "#234b86" }
  };
  var clipJinete = 0;
  // La pintura comparte cuadrícula y recorte con la lámina del vehículo.
  // Conservar el tono elegido en la chapa y graduar la luz hacia tinta y blanco.
  var capasPintura = {};
  // El segundo esmalte sigue los paneles de cada modelo en la lámina original.
  function panelSecundario(id, x, y) {
    if (id === "avion-0") return x < 17 || y >= 35 || (y >= 22 && y <= 26 && x >= 34);
    if (id === "avion-1") return x < 17 || y >= 36 || (x >= 28 && y >= 28 && y <= 30);
    if (id === "auto-1") return y < 29 || y >= 42 || (y === 32 && x < 71);
    if (id === "auto-2") return y < 30 || (y >= 34 && (x < 21 || x >= 49));
    return false;
  }
  // En el descapotable solo se esmaltan el marco del parabrisas, el retrovisor,
  // la manija y las puntas de las defensas. El cristal conserva sus reflejos.
  function detalleDescapotable(x, y, nivel) {
    if (y <= 25 && x >= 53 && x <= 66) {
      if (y === 14 && x >= 58) return 17;
      if (x === y + 42 || x === y + 41) return 16;
      if (x <= 57 && y >= 23) return nivel + 10;
    }
    if (y === 30 && x >= 35 && x <= 38) return x === 35 ? 18 : 16;
    if ((y === 32 && x >= 1 && x <= 4) || (y === 33 && x >= 89 && x <= 94)) return nivel + 10;
    return nivel;
  }
  function pinturaViaje(id, i, w, tono) {
    var m = root.PinturaMonturas && root.PinturaMonturas[id];
    if (!m) return "";
    // La avioneta conserva su acabado rojo con el nuevo timón incluso sin tinte.
    if (!tono && id === "avion-0") tono = "#cd2519";
    if (!tono) return "";
    var clave = id + (i && m.salto ? ":1" : ":0");
    var cache = capasPintura[clave];
    if (cache && cache.tono === tono) return cache.svg;
    var par = tono.split("+"), pal = [];
    par.forEach(function (color, j) {
      var oscuro = Math.max(parseInt(color.slice(1,3),16), parseInt(color.slice(3,5),16), parseInt(color.slice(5,7),16)) < 100;
      [-.91, -.77, -.62, -.44, -.28, -.14, 0, .18, .37, .63].forEach(function (k) {
        if (j && k < 0) k = k < -.6 ? k : Math.min(0,k+.28);
        if (k > 0 && oscuro) k += .1;
        pal.push(mezcla(color, k < 0 ? "#090a20" : "#f9ffff", Math.abs(k)));
      });
    });
    var d = [], filas = m.filas;
    if (i && m.salto) {
      // La lámina repite una fila al subir la cabina. Las ruedas quedan en el suelo.
      var corte = m.salto - m.y;
      filas = filas.slice(0, corte).concat(filas.slice(corte - 1));
    }
    filas.forEach(function (fila, indice) {
      var y = m.y + indice;
      if (i && y >= m.salto) y--;
      for (var x = 0; x < w; x++) {
        var nivel = x < fila.length && fila[x] !== "." ? +fila[x] : -1;
        if (nivel >= 0 && par[1]) {
          if (id === "auto-0") nivel = detalleDescapotable(x, y, nivel);
          else if (panelSecundario(id, x, y)) nivel += 10;
        }
        d.push(nivel);
      }
    });
    var svg = '<g transform="translate(0 ' + (m.y - (i && m.salto ? 1 : 0)) + ')">' +
      svgDe({ w: w, h: d.length / w, d: d, pal: pal }) + '</g>';
    capasPintura[clave] = { tono: tono, svg: svg };
    return svg;
  }
  function cuadroEquipado(id, v, d, src, i, piloto, tono) {
    var t = ASIENTOS[id], recorte = "", fondo = "", manos = "";
    if (t) {
      var ref = "asiento-" + (++clipJinete), dy = i && t.sube ? -t.sube : 0;
      var sitio = ' transform="translate(' + t.x + ' ' + (t.suelo + dy) + ') scale(' + t.s + ')"';
      recorte = ' clip-path="url(#' + ref + ')"';
      fondo = '<defs><clipPath id="' + ref + '"><path transform="translate(0 ' + dy + ')" d="M0 0' +
        t.corte + 'H' + d.w + 'V' + (d.h - dy) + 'H0Z"/></clipPath></defs><g' + sitio + '>' +
        (t.silla ? '<path fill="' + (tono || t.silla) + '" stroke="' + INK + '" d="M-10 -4H10V0L7 2H-7L-10 0Z"/>' : "") +
        '<g transform="translate(-12 -22)">' + piloto + '</g></g>';
      manos = '<g' + sitio + '>' + patitas(palDe(v).W) + '</g>';
      if (tono && t.silla) manos += '<g' + sitio + '><path stroke="' + INK + '" stroke-width=".7" fill="' + tono + '" d="M-4 -1H4V2L0 4L-4 2Z"/></g>';
    }
    return fondo + '<g' + recorte + '><image width="' + d.w + '" height="' + d.h + '" href="' + src +
      '" preserveAspectRatio="none" style="image-rendering:pixelated"/>' + pinturaViaje(id, i, d.w, tono) + '</g>' + manos;
  }
  function patitas(color) {
    return '<path fill="' + color + '" stroke="' + INK + '" stroke-width=".8" d="M-8 -1H-4V1H-5V2H-8ZM4 -1H8V2H5V1H4Z"/>';
  }
  function cuadrosViaje(id, v, d, W, H, tono) {
    var lista = SHINY && d.shiny ? d.shiny : d.frames;
    var k = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var cuadros = lista[ASIENTOS[id] ? 0 : k] || lista[0], piloto = ASIENTOS[id] ? corgiRects(k) : "";
    var escala = ' transform="scale(' + W / d.w + ' ' + H / d.h + ')"';
    return cuadros.map(function (src, i) {
      var clase = d.shiny ? 'class="fr" style="--k:' + i + '"' : 'class="' + (i ? "fb" : "fa") + '"';
      return '<g ' + clase + escala + '>' + cuadroEquipado(id, k, d, src, i, piloto, tono) + "</g>";
    }).join("");
  }
  function ruedaClasica(x, y) {
    // El neumático y el aro marfil permanecen fijos. Un octavo de vuelta
    // completa el ciclo de los ocho radios.
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<circle r="12.7" fill="#1b1f3b"/><circle r="11.3" fill="#39324a"/>' +
      '<circle r="9.6" fill="#170f21" stroke="#e8d4a7" stroke-width="1.1"/>' +
      '<g class="radios-historia" stroke="#cdb488" stroke-width="1.55">' +
      '<path d="M-9 0H9M0 -9V9M-6.4 -6.4L6.4 6.4M6.4 -6.4L-6.4 6.4"/></g>' +
      '<circle r="3" fill="#a47b51"/><circle r="2" fill="#f3db9f"/>' +
      '<rect x="-1" y="-1" width="1" height="1" fill="#fff9cf"/></g>';
  }

  var VIAJEROS = root.ArteViajeros ? {
    avion: viajeroDeLamina("avion"),
    corre: viajeroDeLamina("corre"),
    auto: viajeroDeLamina("auto", { faro: [118, 41], cola: [6, 39] })
  } : {};
  // Pokémon: una entrada por montura, con el tamaño de su dibujo
  MONTURAS.forEach(function (n) { var t = tamMontura(n); VIAJEROS[n] = { w: t.w, h: t.h, clase: "vj-ave", draw: function (v) { return montura(v, n); } }; });
  // Monturas para elegir en cada categoría (data/monturas_viaje.js: aviones, autos y corredores de la lámina del dueño).
  // Se dibujan del mismo ancho que el viajero de siempre de su categoría, para que el viaje no cambie de medidas.
  // Pidgeot, Charizard y Gyarados están archivados por ahora: se siguen cargando (MONTURAS), pero no se ofrecen.
  // En Pokémon se viaja en la Bicicleta de ruta, que la agrega pase-mensual.js.
  var MONTURAS_CAT = { pokemon: [] }, NOMBRES_MON = {};
  // (los corredores van a su tamaño de la lámina, que ya se parece al de siempre)
  var BASE_CAT = { geografia: ["avion", 128], cine: ["auto", 128], deportes: ["corre", 0] };
  Object.keys(BASE_CAT).forEach(function (cat) {
    var lista = root.MonturasViaje && root.MonturasViaje[cat];
    if (!lista || !lista.length) return;
    var base = BASE_CAT[cat][0];
    MONTURAS_CAT[cat] = lista.map(function (d, i) {
      var W = BASE_CAT[cat][1] || d.w, id = base + "-" + i, H = Math.round(W * d.h / d.w);
      VIAJEROS[id] = { w: W, h: H, clase: "vj-" + base, draw: function (v, tono) {
        return base === "corre" ? corredor(v, i, W, H, tono) : cuadrosViaje(id, v, d, W, H, tono);
      } };
      if (base === "auto") { VIAJEROS[id].faro = [W - 3, Math.round(H * 0.56)]; VIAJEROS[id].cola = [3, Math.round(H * 0.56)]; }
      NOMBRES_MON[id] = [d.n, d.en];
      return id;
    });
  });
  ["Pidgeot", "Charizard", "Gyarados"].forEach(function (n, i) { NOMBRES_MON[MONTURAS[i]] = [n, n]; });
  // Animaciones de las hojas del dueño (data/animaciones.js): 2 a 4 cuadros que se turnan con CSS (.fr, ver styles.css).
  // Las monturas de Pokémon tienen versión normal y shiny.
  var ANIM = root.Animaciones || {};
  function conAnimacion(id, W, extra) {
    var d = ANIM[id];
    if (!d) return;
    var H = Math.round(W * d.h / d.w), n = d.frames[0].length, o = VIAJEROS[id] || {};
    VIAJEROS[id] = Object.assign(o, extra || {}, { w: W, h: H, n: n, draw: function (v, tono) {
      return cuadrosViaje(id, v, d, W, H, tono);
    } });
  }
  // Conserva la altura en juego aunque las hojas nuevas tengan una proporción distinta.
  var ALTURA_MON = [82, 78, 80];
  MONTURAS.forEach(function (n, i) {
    var d = ANIM[n];
    if (d) conAnimacion(n, Math.round(ALTURA_MON[i] * d.w / (d.altoMontura || d.h)), { clase: "vj-ave" });
  });
  // Mismos identificadores, tamaños en el camino y ejes que los autos anteriores.
  MONTURAS_CAT.historia = COCHES.map(function (c, i) {
    var id = "veterano-" + i;
    VIAJEROS[id] = { w: i === 2 ? 127 : 126, h: i ? 73 : 68, clase: "vj-veterano",
      draw: function (v, tono) { return autoHistoria(v, i, tono); } };
    NOMBRES_MON[id] = [c.n, c.en];
    return id;
  });
  VIAJEROS.veterano = VIAJEROS["veterano-0"];
  // Monturas archivadas (pedido del dueño, 2026-12-14): se guardan para meterlas en pases futuros. Se siguen cargando
  // (los números guardados no cambian), pero no se ofrecen. Quedan el globo Clásico, la Bicicleta de ruta, el
  // Excursionista, el Caza verde, el Descapotable, el Chofer y lo que da el pase.
  var ARCHIVADAS = {
    "avion-0": 1, "auto-1": 1, "auto-2": 1, "corre-1": 1, "corre-2": 1,
    "veterano-1": 1, "veterano-2": 1 // Caballero y General
  };
  Object.keys(ARCHIVADAS).forEach(function (id) { if (VIAJEROS[id]) VIAJEROS[id].archivada = true; });
  VEHICULOS[1].archivada = VEHICULOS[2].archivada = true;   // globos Arcoíris y Globitos
  function viajero(v, tipo, ancho, tono) {
    var o = VIAJEROS[tipo];
    if (tono === undefined) tono = tonosMontura[tipo];
    return '<svg class="viajero-svg vj-' + tipo + (o.clase ? " " + o.clase : "") + (o.n ? " n" + o.n + '" style="--n:' + o.n : "") + '" width="' + ancho + '" height="' + Math.round(ancho * o.h / o.w) + '" viewBox="0 0 ' + o.w + " " + o.h +
      '" shape-rendering="crispEdges" role="img" aria-label="Corgi ' + VARIANTS[((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length].name + '">' + o.draw(v, tono) + "</svg>";
  }

  root.Corgi = { svg: svg, item: item, icon: icon, variants: VARIANTS, flyer: flyer, vehiculos: VEHICULOS, mezcla: mezcla, globo: globo,
    viajero: viajero, viajeros: VIAJEROS, monturas: MONTURAS, monturasCat: MONTURAS_CAT, nombresMontura: NOMBRES_MON, setShiny: setShiny,
    accesorios: ACCESORIOS, accSvg: accSvg, setAtuendos: setAtuendos, slotPropio: PROPIO,
    setTonos: setTonos, pixel: { lienzo: lienzo, terminar: terminar, svgDe: svgDe } };
})(typeof window !== "undefined" ? window : globalThis);
