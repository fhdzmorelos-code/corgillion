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
    balon: {
      pal: { O: "#1b1f3b", W: "#ffffff", K: "#1b1f3b", S: "#d5dbe2" },
      rows: ["....OOOO....", "..OOWWWWOO..", ".OWWWKKWWWO.", ".OWWKKKKWWO.", "OKWWWKKWWWKO", "OKKWWWWWWKKO",
        "OWWKWWWWKWWO", "OWKKKWWKKKSO", ".OWKWWWWKSO.", ".OWWWKKWSSO.", "..OOSKKSOO..", "....OOOO...."]
    }
  };

  function rects(g, pal) {
    var out = "";
    for (var y = 0; y < g.length; y++) {
      var x = 0, row = g[y];
      while (x < row.length) {
        var ch = row[x];
        if (ch === "." || !pal[ch]) { x++; continue; }
        var w = 1;
        while (x + w < row.length && row[x + w] === ch) w++;
        out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + pal[ch] + '"/>';
        x += w;
      }
    }
    return out;
  }

  function svg(v, size, cls) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var g = BASE.map(function (r) { return r.split(""); });
    VARIANTS[v].acc.forEach(function (a) {
      for (var i = 0; i < a[2].length; i++) if (a[2][i] !== ".") g[a[0]][a[1] + i] = a[2][i];
    });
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
  // Pata levantada que sostiene los hilos o el paraguas (el corgi va en x = 6; la pata queda en x = 29..32, y = 42..65)
  function pata(pal) {
    var F = pal.F, W = pal.W || "#fff6e6";
    return px(26, 62, INK, 4, 1) + px(25, 63, INK, 1, 2) + px(26, 63, F, 6, 2) + px(26, 65, INK, 6, 1) +
      px(29, 45, INK, 1, 17) + px(30, 45, F, 2, 18) + px(32, 45, INK, 1, 18) + px(31, 46, pal.D || F, 1, 16) +
      px(29, 42, INK, 4, 1) + px(28, 43, INK, 1, 3) + px(33, 43, INK, 1, 3) + px(29, 43, W, 4, 2) + px(29, 45, W, 4, 1) + px(30, 44, pal.S || "#e9dcc4", 1, 1);
  }
  function racimo(corgi, pal) {
    var bolas = [[24, 9, 6, "#ff922b"], [14, 16, 7, "#ff6b6b"], [33, 15, 7, "#4dabf7"], [10, 29, 6, "#69db7c"], [37, 28, 6, "#cc5de8"], [23, 24, 7, "#ffd43b"]];
    var out = "";
    bolas.forEach(function (b) { out += cuerdas(b[0], 31, b[1] + b[2], 43); });
    bolas.forEach(function (b) {
      for (var y = b[1] - b[2]; y <= b[1] + b[2]; y++) for (var x = b[0] - b[2]; x <= b[0] + b[2]; x++) {
        var d = Math.sqrt((x - b[0]) * (x - b[0]) + (y - b[1]) * (y - b[1]));
        if (d > b[2] + 0.4) continue;
        out += px(x, y, d > b[2] - 0.7 ? INK : x - b[0] < -2 && y - b[1] < -1 ? mezcla(b[3], "#ffffff", 0.4) : x - b[0] > 2 ? mezcla(b[3], INK, 0.2) : b[3]);
      }
      out += px(b[0] - 1, b[2] + b[1] + 1, INK, 3, 1);
    });
    return out + '<g transform="translate(6 50)">' + corgi + "</g>" + pata(pal);
  }
  // Paraguas abierto que el corgi sostiene con la pata levantada
  function paraguas(corgi, pal) {
    var out = "", cols = ["#e8423f", "#fff3df"], cx = 30.5, R = 17;
    for (var y = 12; y <= 29; y++) {
      var hw = Math.round(R * Math.sqrt(Math.max(0, 1 - Math.pow((29 - y) / 17, 2))));
      for (var x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
        var borde = x === Math.round(cx - hw) || x === Math.round(cx + hw) - 1 || y === 12 || (y === 29 && Math.floor((x - 1) / 4) % 2 === 0);
        var g = Math.floor((Math.atan2(x - cx + 0.5, 31 - y) / Math.PI + 0.5) * 8);
        out += px(x, y, borde ? INK : y < 16 && x < cx ? mezcla(cols[g % 2], "#ffffff", 0.3) : cols[g % 2]);
      }
    }
    out += px(30, 8, INK, 2, 4) + px(30, 30, "#3a3f5c", 2, 13);
    return out + '<g transform="translate(6 50)">' + corgi + "</g>" + pata(pal);
  }
  var VEHICULOS = [
    { name: "Clásico", en: "Classic", draw: globoAerostatico(["#e8423f", "#fff3df"], "#8a2a22") },
    { name: "Arcoíris", en: "Rainbow", draw: globoAerostatico(["#ff5a5a", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#9775fa"], "#3a3f5c") },
    { name: "Globitos", en: "Balloons", draw: racimo },
    { name: "Paraguas", en: "Umbrella", draw: paraguas }
  ];
  function palDe(v) { v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length; return Object.assign({}, COMMON, VARIANTS[v].pal); }
  function corgiRects(v) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var g = BASE.map(function (r) { return r.split(""); });
    VARIANTS[v].acc.forEach(function (a) {
      for (var i = 0; i < a[2].length; i++) if (a[2][i] !== ".") g[a[0]][a[1] + i] = a[2][i];
    });
    return rects(g, Object.assign({}, COMMON, VARIANTS[v].pal, { O: INK, E: INK, N: INK }));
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

  // ---------- El corgi de perfil (mira a la derecha) para los viajes de Geografía, Deportes, Cine y Pokémon ----------
  // 26 x 17; las patas tienen dos cuadros (fa y fb) que se alternan con CSS.
  var LADO = [
    "...............O...O......",
    "..............OPO.OFO.....",
    "..............OPFOOFFO....",
    ".............OFFFFFFFFO...",
    ".............OFFFFFEHFFO..",
    ".............OFFFFFFFFWWOO",
    ".OO.........OFFFFFFFWWWWWN",
    "OFFO........OFFFFFFWWWWWOO",
    ".OFFOOOOOOOOFFFFFFWWWOO...",
    "..OFFFFFFFFFFFFFFWWWO.....",
    "..OFFFFFFFFFFFFFWWWWO.....",
    "..OLFFFFFFFFFFFWWWWWO.....",
    "..ODDFFFFFFFFFFWWWWO......",
    "...OWWWWWWWWWWWWWWO......."
  ];
  var PATAS = [
    ["...OFFO.......OFFO........", "...OWWO.......OWWO........", "...OOOO.......OOOO........"],
    ["..OFFO.........OFFO.......", ".OWWO...........OWWO......", ".OOO.............OOO......"]
  ];
  // accesorio de cada corgi visto de lado: [fila, columna, píxeles]
  var ACC_LADO = [
    [[8, 17, "aaaa"], [9, 17, "aba"], [10, 18, "a"]],
    [[0, 14, ".yyyyyy."], [1, 13, "yyyllyyyy"], [2, 13, "dddddddddd"], [6, 16, "CC"]],
    [[0, 14, "xhhhhhhx"], [1, 13, "xhnrhhhhhx"], [2, 13, "xddddddddddx"], [5, 24, "m"], [6, 24, "m"], [7, 23, "mm"]],
    [[4, 14, "ggggggcEg"], [5, 18, "ggg"]],
    [[0, 15, "o.o.o"], [1, 15, "ooroo"], [2, 15, "ozooo"]]
  ];
  function ladoRects(v, filas, dx, dy, desde, hasta) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var g = filas.map(function (r) { return r.split(""); }), pal = Object.assign({}, COMMON, VARIANTS[v].pal, { O: INK, E: INK, N: INK });
    ACC_LADO[v].forEach(function (a) {
      if (!g[a[0]]) return;
      for (var i = 0; i < a[2].length; i++) if (a[2][i] !== "." && a[1] + i < g[a[0]].length) g[a[0]][a[1] + i] = a[2][i];
    });
    if (desde != null) g = g.slice(desde, hasta);
    return '<g transform="translate(' + dx + " " + (dy + (desde || 0)) + ')">' + rects(g, pal) + "</g>";
  }
  function ladoCompleto(v, dx, dy) {
    return ladoRects(v, LADO, dx, dy) +
      '<g class="fa">' + ladoRects(v, LADO.concat(PATAS[0]), dx, dy, 14, 17) + "</g>" +
      '<g class="fb">' + ladoRects(v, LADO.concat(PATAS[1]), dx, dy, 14, 17) + "</g>";
  }
  function rueda(cx, cy, r, aro, rayo) {
    var out = "";
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) {
      var d = Math.sqrt(x * x + y * y);
      if (d > r + 0.4) continue;
      out += px(cx + x, cy + y, d > r - 1.2 ? INK : d > r - 2.2 ? aro : d < 1.2 ? "#c9d1d8" : rayo ? "rgba(0,0,0,0)" : "#3a3f5c");
    }
    if (rayo) {
      out += '<g class="fa">' + px(cx, cy - r + 2, "#8f99a8", 1, 2 * r - 3) + px(cx - r + 2, cy, "#8f99a8", 2 * r - 3, 1) + "</g>";
      out += '<g class="fb">';
      for (var i = -r + 3; i <= r - 3; i++) out += px(cx + i, cy + i, "#8f99a8") + px(cx + i, cy - i, "#8f99a8");
      out += "</g>";
    } else {
      out += '<g class="fa">' + px(cx - 1, cy - r + 2, "#c9d1d8", 2, 2) + "</g>" + '<g class="fb">' + px(cx - 1, cy + r - 3, "#c9d1d8", 2, 2) + "</g>";
    }
    return out;
  }
  var VIAJEROS = {
    // Geografía: biplano con el corgi en la cabina y su bufanda al viento
    avion: { w: 64, h: 34, draw: function (v) {
      var R = "#e8423f", Rd = "#b02e2b", Cr = "#fff3df", Y = "#ffd43b", Yd = "#d9a514", out = "";
      out += ladoRects(v, LADO, 20, 5, 0, 10);
      out += '<g class="bufanda">' + px(24, 12, "#d8343a", 9, 2) + px(18, 11, "#d8343a", 6, 2) + px(14, 10, "#9c1f2b", 4, 2) + "</g>";
      out += px(46, 10, INK, 1, 5) + px(47, 11, "#bfe8ff", 2, 4);
      out += px(4, 5, INK, 1, 11) + px(5, 4, INK, 5, 1) + px(5, 5, R, 5, 10) + px(10, 7, INK, 1, 8) + px(6, 6, Cr, 2, 8);
      out += px(6, 15, INK, 50, 1) + px(6, 16, R, 50, 7) + px(6, 23, INK, 50, 1) + px(5, 16, INK, 1, 7) + px(8, 18, Cr, 46, 2) + px(6, 21, Rd, 50, 2);
      out += px(56, 16, INK, 1, 7) + px(57, 17, "#c9d1d8", 2, 5) + px(59, 18, INK, 1, 3);
      out += '<g class="fa">' + px(58, 9, "#5d6577", 2, 8) + px(58, 21, "#5d6577", 2, 8) + "</g>" + '<g class="fb">' + px(58, 15, "#5d6577", 2, 5) + "</g>";
      out += px(20, 22, INK, 26, 1) + px(20, 23, Y, 26, 2) + px(20, 25, Yd, 26, 1) + px(20, 26, INK, 26, 1);
      out += px(30, 27, INK, 1, 3) + px(36, 27, INK, 1, 3) + rueda(30, 30, 3, "#3a3f5c") + rueda(36, 30, 3, "#3a3f5c");
      out += px(1, 17, INK, 4, 1) + px(1, 18, R, 4, 3) + px(1, 21, INK, 4, 1);
      return out;
    } },
    // Deportes: el corgi corre con las patas que se alternan
    corre: { w: 26, h: 17, draw: function (v) { return ladoCompleto(v, 0, 0); } },
    // Cine y series: convertible rojo
    auto: { w: 64, h: 32, draw: function (v) {
      var R = "#e8423f", Rd = "#a72a27", Rl = "#ff8a7a", out = "";
      out += ladoRects(v, LADO, 18, 1, 0, 12);
      out += px(34, 10, INK, 1, 6) + px(35, 9, "#bfe8ff", 3, 7) + px(38, 9, INK, 1, 7) + px(34, 9, INK, 4, 1);
      out += px(31, 13, INK, 4, 1) + px(32, 12, "#3a3f5c", 2, 1);
      out += px(4, 15, INK, 54, 1) + px(3, 16, INK, 1, 9) + px(58, 16, INK, 1, 2) + px(58, 18, INK, 3, 1) + px(61, 19, INK, 1, 6);
      out += px(4, 16, R, 54, 2) + px(4, 18, R, 57, 6) + px(4, 17, Rl, 52, 1) + px(4, 22, Rd, 57, 2) + px(3, 25, INK, 59, 1);
      out += px(59, 19, "#fff3b0", 2, 2) + px(4, 18, "#ff5a5a", 1, 2) + px(20, 19, Rd, 1, 4) + px(40, 19, Rd, 1, 4);
      out += rueda(14, 25, 6, "#c9d1d8", true) + rueda(49, 25, 6, "#c9d1d8", true);
      return out;
    } },
    // Pokémon: bicicleta; las patas pedalean
    bici: { w: 48, h: 36, draw: function (v) {
      var B = "#3b6fd8", out = "";
      out += rueda(9, 28, 7, "#3a3f5c", true) + rueda(39, 28, 7, "#3a3f5c", true);
      [[9, 28, 22, 28], [22, 28, 16, 16], [16, 16, 34, 16], [34, 16, 39, 28], [22, 28, 34, 16], [9, 28, 16, 16], [34, 16, 33, 11]].forEach(function (l) {
        var n = Math.max(Math.abs(l[2] - l[0]), Math.abs(l[3] - l[1]));
        for (var i = 0; i <= n; i++) out += px(Math.round(l[0] + (l[2] - l[0]) * i / n), Math.round(l[1] + (l[3] - l[1]) * i / n), B, 1, 1);
      });
      out += px(31, 10, INK, 5, 2) + px(13, 14, INK, 6, 2);
      out += ladoRects(v, LADO, 2, 0, 0, 14);
      out += '<g class="fa">' + px(17, 14, INK, 2, 8) + px(17, 21, INK, 6, 2) + px(22, 26, "#8f99a8", 1, 5) + "</g>";
      out += '<g class="fb">' + px(17, 14, INK, 2, 12) + px(17, 25, INK, 5, 2) + px(20, 28, "#8f99a8", 5, 1) + "</g>";
      out += px(21, 27, "#5d6577", 3, 3);
      return out;
    } }
  };
  function viajero(v, tipo, ancho) {
    var o = VIAJEROS[tipo];
    return '<svg class="viajero-svg vj-' + tipo + '" width="' + ancho + '" height="' + Math.round(ancho * o.h / o.w) + '" viewBox="0 0 ' + o.w + " " + o.h +
      '" shape-rendering="crispEdges" role="img" aria-label="Corgi">' + o.draw(v) + "</svg>";
  }

  root.Corgi = { svg: svg, item: item, icon: icon, variants: VARIANTS, flyer: flyer, vehiculos: VEHICULOS, mezcla: mezcla, globo: globo,
    viajero: viajero, viajeros: VIAJEROS };
})(typeof window !== "undefined" ? window : globalThis);
