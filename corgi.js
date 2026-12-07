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

  function pxa(x, y, col, w, h, op) {
    return '<rect x="' + x + '" y="' + y + '" width="' + (w || 1) + '" height="' + (h || 1) + '" fill="' + col + '" fill-opacity="' + op + '"/>';
  }
  // llanta de cara blanca con tapón cromado; los rayos se alternan (fa / fb) para que gire
  function ruedaBlanca(cx, cy, R) {
    var out = "";
    for (var y = -R; y <= R; y++) {
      var run = null;
      for (var x = -R; x <= R + 1; x++) {
        var d = Math.sqrt(x * x + y * y), c = null;
        if (x <= R && d <= R + 0.4) c = d > R - 1.1 ? INK : d > R - 3 ? "#2b2c3a" : d > R - 5.2 ? (y < -2 && x < 0 ? "#ffffff" : "#ece6d8") : d > R - 6.3 ? "#2b2c3a" : d > 2.2 ? (x - y < -2 ? "#eef2f7" : "#b9c1cc") : "#8f99a8";
        if (run && run.c === c) { run.w++; continue; }
        if (run && run.c) out += px(cx + run.x, cy + y, run.c, run.w, 1);
        run = { x: x, c: c, w: 1 };
      }
    }
    var a = R - 6.5;
    out += '<g class="fa">' + px(cx, cy - a, "#6d7587", 1, 2 * a + 1) + px(cx - a, cy, "#6d7587", 2 * a + 1, 1) + "</g>";
    out += '<g class="fb">';
    for (var i = -a + 1; i <= a - 1; i++) out += px(cx + i, cy + i, "#6d7587") + px(cx + i, cy - i, "#6d7587");
    return out + "</g>" + px(cx - 1, cy - 1, "#eef2f7", 2, 2);
  }
  function convertible(v) {
    var out = "", R0 = "#e8423f", Rl = "#ff8f82", Rm = "#d2352f", Rd = "#9e2420", Cr = "#d5dbe3", Cw = "#ffffff", Cs = "#8f99a8";
    var ruedas = [[30, 52], [100, 52]];
    function arriba(x) { return x < 4 ? 99 : x < 18 ? Math.round(27 + (x - 4) * 6 / 14) : x < 34 ? 33 : x < 92 ? 35 : x < 120 ? Math.round(34 + (x - 92) * 3 / 28) : x <= 125 ? Math.round(37 + (x - 120) * 0.9) : 99; }
    function abajo(x) { return x < 6 ? 49 : x > 122 ? 50 : 52; }
    // asiento trasero, volante y el corgi (al doble), que quedan detrás de la puerta
    out += px(27, 22, INK, 10, 1) + px(26, 23, INK, 1, 12) + px(27, 23, "#f4e6cc", 9, 12) + px(36, 23, INK, 1, 12);
    for (var tz = 0; tz < 3; tz++) out += px(29 + tz * 3, 25, "#d9c6a4", 1, 9);
    out += corgiSvg(v, "sube", 0, 30, 9, 26);
    out += px(84, 25, INK, 2, 1) + px(83, 26, INK, 1, 6) + px(86, 26, INK, 1, 3) + px(84, 31, "#3a3f5c", 3, 4);
    // parabrisas con marco cromado y reflejo
    for (var y = 19; y <= 35; y++) {
      var x0 = Math.round(86 + (y - 19) * 6 / 16), x1 = Math.round(91 + (y - 19) * 6 / 16);
      out += px(x0, y, Cr, 1, 1) + pxa(x0 + 1, y, "#bfe8ff", x1 - x0 - 1, 1, 0.55) + px(x1, y, Cs, 1, 1);
      if (y > 22 && y < 30 && (y % 3 === 0)) out += pxa(x0 + 2, y, Cw, 1, 1, 0.8);
    }
    out += px(86, 18, Cr, 6, 1);
    // carrocería, fila por fila
    for (y = 26; y <= 52; y++) {
      var run = null;
      for (var x = 0; x <= 128; x++) {
        var c = null, t = arriba(x);
        if (x < 128 && y >= t && y <= abajo(x)) {
          var enArco = false, borde = false;
          ruedas.forEach(function (w) { var d = Math.sqrt((x - w[0]) * (x - w[0]) + (y - w[1]) * (y - w[1])); if (d < 13) enArco = true; else if (d < 14.2) borde = true; });
          if (!enArco) {
            if (y === t || borde || y === abajo(x) || x === 4 || x === 125) c = INK;
            else if (y <= t + 2) c = Rl;
            else if (y <= 41) c = R0;
            else if (y === 42 && x > 14 && x < 116) c = Cw;
            else if (y === 43 && x > 14 && x < 116) c = Cs;
            else if (y <= 47) c = Rm;
            else if (y <= 49) c = Rd;
            else c = Cr;
          }
        }
        if (run && run.c === c) { run.w++; continue; }
        if (run && run.c) out += px(run.x, y, run.c, run.w, 1);
        run = { x: x, c: c, w: 1 };
      }
    }
    // línea de la puerta, manija y espejo
    out += px(60, 37, Rd, 1, 13) + px(62, 39, Cr, 4, 1) + px(62, 40, Cs, 4, 1) + px(92, 31, INK, 1, 4) + px(91, 30, Cr, 3, 2);
    // calavera trasera y defensa
    out += px(4, 28, INK, 3, 1) + px(4, 29, "#ff3a3a", 3, 6) + px(5, 29, "#ffb0a0", 1, 2) + px(0, 44, INK, 7, 1) + px(0, 45, Cr, 6, 4) + px(0, 45, Cw, 6, 1) + px(0, 49, INK, 7, 1);
    // faro, parrilla, defensa delantera y adorno del cofre
    out += px(119, 36, INK, 5, 1) + px(118, 37, INK, 1, 5) + px(119, 37, Cr, 5, 5) + px(120, 38, "#fff6c8", 3, 3) + px(120, 38, Cw, 1, 1);
    for (var g = 0; g < 4; g++) out += px(119, 43 + g, g % 2 ? Cs : Cr, 7, 1);
    out += px(116, 47, INK, 12, 1) + px(116, 48, Cr, 12, 3) + px(116, 48, Cw, 12, 1) + px(116, 51, INK, 12, 1);
    out += px(111, 32, Cr, 3, 1) + px(112, 31, Cw, 2, 1);
    // escape con humito
    out += px(2, 51, Cs, 4, 2) + '<g class="fa">' + pxa(-2, 50, "#c9d1d8", 2, 2, 0.6) + "</g>" + '<g class="fb">' + pxa(-4, 48, "#c9d1d8", 3, 3, 0.4) + "</g>";
    out += ruedaBlanca(30, 52, 11) + ruedaBlanca(100, 52, 11);
    return out;
  }
  // tubo grueso (cuadro de la bici, patas, puntales)
  function tubo(x0, y0, x1, y1, c, w) {
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), out = "", h = (w - 1) / 2;
    for (var i = 0; i <= n; i++) out += px(Math.round(x0 + (x1 - x0) * i / n - h), Math.round(y0 + (y1 - y0) * i / n - h), c, w, w);
    return out;
  }
  function circulo(cx, cy, R, colorDe) {
    var out = "";
    for (var y = -R; y <= R; y++) {
      var run = null;
      for (var x = -R; x <= R + 1; x++) {
        var d = Math.sqrt(x * x + y * y), c = x <= R && d <= R + 0.4 ? colorDe(d, x, y) : null;
        if (run && run.c === c) { run.w++; continue; }
        if (run && run.c) out += px(cx + run.x, cy + y, run.c, run.w, 1);
        run = { x: x, c: c, w: 1 };
      }
    }
    return out;
  }

  function ruedaChica(cx, cy, R) {
    return circulo(cx, cy, R, function (d, x, y) { return d > R - 1.1 ? INK : d > R - 2.4 ? "#2b2c3a" : d > 1.6 ? (x < 0 && y < 0 ? "#eef2f7" : "#b9c1cc") : "#5d6577"; });
  }
  // Geografía: avioneta roja con franja crema, el corgi en la cabina con gafas y bufanda al viento
  function avioneta(v) {
    var R0 = "#e8423f", Rl = "#ff8f82", Rd = "#9e2420", Cr = "#fff3df", Crd = "#d9c7a4", Me = "#5d6577", Mel = "#a9b3c2", out = "", x, y;
    // timón de cola con escarapela
    for (y = 12; y <= 35; y++) {
      var a0 = Math.round(7 + (35 - y) * 0.12), a1 = Math.round(25 - (35 - y) * 0.4);
      out += px(a0, y, INK, 1, 1) + px(a1, y, INK, 1, 1) + px(a0 + 1, y, y === 12 ? INK : y < 16 ? Rl : R0, a1 - a0 - 1, 1) + px(a1 - 4, y, Rd, 1, 1);
    }
    out += circulo(15, 24, 3, function (d) { return d > 2.4 ? "#2d58c4" : d > 1.2 ? "#ffffff" : R0; });
    // estabilizador
    out += px(1, 36, INK, 26, 1) + px(1, 37, Cr, 26, 2) + px(1, 39, Crd, 26, 1) + px(1, 40, INK, 26, 1) + px(0, 37, INK, 1, 3);
    // el corgi (detrás del borde de la cabina) y su bufanda
    out += corgiSvg(v, "sube", 0, 26, 8, 21);
    out += px(58, 23, INK, 11, 5) + px(59, 24, "#d8343a", 9, 3) + px(60, 24, "#ff6a5a", 6, 1);
    out += '<g class="bufanda">' + px(48, 22, "#d8343a", 11, 3) + px(38, 20, "#c82e36", 11, 3) + px(30, 18, "#b82838", 9, 3) + px(24, 17, "#9c1f2b", 7, 2) + px(32, 19, "#ffd43b", 2, 1) + px(44, 21, "#ffd43b", 2, 1) + "</g>";
    // fuselaje, fila por fila
    function medio(x) { return x < 10 ? -1 : x < 40 ? 3 + (x - 10) / 30 * 6 : x < 100 ? 9 : x <= 114 ? 9 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 100) / 15, 2))) : -1; }
    for (y = 28; y <= 48; y++) {
      var run = null;
      for (x = 0; x <= 128; x++) {
        var hm = medio(x), c = null;
        if (hm > 0 && Math.abs(y - 38) <= hm) {
          var top = Math.round(38 - hm), bot = Math.round(38 + hm);
          if (y <= top || y >= bot || x === 10) c = INK;
          else if (x >= 99) c = x === 99 ? INK : y <= top + 2 ? Mel : y >= bot - 2 ? "#3a3f5c" : Me;
          else if (y <= top + 2) c = Rl;
          else if ((y === 37 || y === 38) && x > 14) c = Cr;
          else if (y === 39 && x > 14) c = Crd;
          else if (y >= bot - 2) c = Rd;
          else c = R0;
        }
        if (run && run.c === c) { run.w++; continue; }
        if (run && run.c) out += px(run.x, y, run.c, run.w, 1);
        run = { x: x, c: c, w: 1 };
      }
    }
    for (x = 20; x < 96; x += 6) out += px(x, 33, "#ffb8a8", 1, 1) + px(x, 43, "#c84a40", 1, 1);
    // borde de cuero de la cabina, parabrisas y tubos de escape
    out += px(40, 28, INK, 34, 1) + px(40, 29, "#7a4a28", 34, 2) + px(41, 29, "#a86b3a", 32, 1);
    for (y = 18; y <= 28; y++) { var wx = Math.round(78 - (28 - y) * 0.3); out += px(wx, y, Mel, 1, 1) + pxa(wx + 1, y, "#bfe8ff", 4, 1, 0.6) + px(wx + 5, y, Me, 1, 1); }
    out += px(76, 17, Mel, 7, 1) + pxa(80, 21, "#ffffff", 1, 4, 0.8);
    out += px(101, 44, INK, 6, 3) + px(102, 45, "#3a3f5c", 4, 1);
    out += '<g class="fa">' + pxa(94, 45, "#c9d1d8", 3, 3, 0.6) + "</g>" + '<g class="fb">' + pxa(90, 43, "#c9d1d8", 4, 4, 0.4) + "</g>";
    // ala
    out += px(40, 46, INK, 60, 1) + px(40, 47, "#ffffff", 60, 1) + px(40, 48, Cr, 60, 2) + px(40, 50, Crd, 60, 1) + px(40, 51, INK, 60, 1) + px(39, 47, INK, 1, 4) + px(100, 47, INK, 1, 4);
    out += px(90, 47, R0, 10, 4) + px(90, 47, Rl, 10, 1) + px(84, 47, Crd, 1, 4);
    // tren de aterrizaje
    out += tubo(57, 52, 52, 61, Me, 2) + tubo(71, 52, 76, 61, Me, 2) + ruedaChica(52, 62, 5) + ruedaChica(76, 62, 5);
    // hélice: cono y aspas (o el disco borroso cuando gira rápido)
    for (y = 32; y <= 44; y++) { var hw = Math.round(6 * (1 - Math.abs(y - 38) / 7)); if (hw > 0) out += px(114, y, y < 37 ? Mel : Me, hw, 1); }
    out += px(114, 31, INK, 1, 15);
    out += '<g class="fa">' + px(119, 12, "#6b4425", 3, 24) + px(119, 42, "#6b4425", 3, 24) + px(119, 12, "#ffd43b", 3, 3) + px(119, 63, "#ffd43b", 3, 3) + "</g>";
    out += '<g class="fb">' + pxa(119, 14, "#c9d1d8", 3, 50, 0.35) + pxa(120, 20, "#ffffff", 1, 38, 0.3) + "</g>";
    return out;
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
  // ---------- El corgi de perfil (mira a la derecha), pintado con figuras: 54 x 38 ----------
  // Orejas grandes, franja blanca en la cara, hocico y pecho blancos, patas cortas y colita esponjosa.
  // modo: "sube" (va en un vehículo: sin patas) o "corre" (patas en dos cuadros, f = 0 o 1).
  var LADO_SPR = {};
  function corgiLado(v, modo, f) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var key = v + modo + (f || 0);
    if (LADO_SPR[key]) return LADO_SPR[key];
    var P = palDe(v), n = VARIANTS[v].name, F = P.F, D = P.D, W = P.W || "#fff6e6", Cc = P.C || D, g = lienzo(56, 40), i;
    var casco = n === "Brady";
    // patas de atrás y de adelante (solo cuando corre)
    if (modo === "corre") {
      var pa = f ? [[9, 31, 1], [15, 30, -1], [33, 30, 1], [39, 31, -1]] : [[11, 30, -1], [14, 31, 1], [35, 31, -1], [38, 30, 1]];
      pa.forEach(function (q, j) {
        var c = j % 2 ? F : D, x = q[0] + q[2], y = q[1];
        g.re(x, y - 4, 4, 5, n === "Jaquavius" ? Cc : c); g.re(x, y, 4, 3, W); g.px(x + 3, y + 2, mezcla(W, INK, 0.25));
      });
    }
    // colita y cola esponjosa
    g.el(4, 17, 3.4, 3.2, F); g.el(3, 16, 1.6, 1.4, mezcla(F, "#ffffff", 0.25));
    g.el(10, 22, 6.5, 7, F); g.el(9, 27, 4.5, 3.5, W);
    // cuerpo, panza y pecho
    g.el(23, 22, 15, 8.4, F); g.el(23, 28.5, 11, 3, W); g.el(36, 23, 7, 8.5, W);
    // pelitos del lomo
    for (i = 0; i < 6; i++) { g.px(14 + i * 4, 16 + (i % 2), mezcla(F, D, 0.6)); g.px(15 + i * 4, 17 + (i % 2), mezcla(F, D, 0.6)); }
    // manchas de merle o de tricolor
    if (n === "Niebla") [[16, 19, 3, 2], [26, 18, 2.5, 2], [21, 24, 2, 1.6], [8, 20, 2, 2]].forEach(function (m) { g.el(m[0], m[1], m[2], m[3], P.C); });
    if (n === "Jaquavius") { g.el(37, 16, 4, 3, Cc); g.el(9, 27, 4.5, 3.5, Cc); g.el(9, 28, 3, 2, W); }
    // cuello y cabeza
    g.el(37, 16.5, 6, 6, F); g.el(42, 12, 8.6, 8, F);
    // orejas (la de atrás más oscura)
    if (!casco) {
      g.po([33, 10, 33.5, 0, 39.5, 5.5], D);
      g.po([37.5, 7, 41.5, 0, 46, 6.5], F); g.po([39.5, 6.5, 41.5, 2.5, 44, 6.5], P.P);
    }
    // franja blanca, mejilla y hocico
    g.po([42.5, 4, 45, 4, 47.5, 12, 41.5, 13], W);
    g.el(46, 16, 4.5, 3.2, W); g.el(49, 14.5, 4.6, 3, W); g.po([45, 11, 52, 12.5, 46, 13.5], F);
    if (n === "Jaquavius") { g.re(44, 7, 3, 1.5, Cc); g.el(45, 17.5, 3, 1.6, Cc); }
    // nariz, boca y lengua
    g.re(51, 11.5, 3, 2.5, INK); g.px(51, 11.5, "#7a80a0");
    g.ln(47, 18, 50, 17, INK); g.px(46, 17, INK); g.el(48.5, 19, 1.4, 1.2, P.T);
    // ojo con brillo y chapita
    g.re(43, 8.5, 3, 3, INK); g.px(43, 8.5, "#ffffff"); g.px(46, 13, P.B);
    // accesorio de cada corgi
    if (n === "Donna") { g.po([34, 17, 43, 19, 41, 21, 35, 20], P.a); g.po([36, 19, 41, 20, 37, 25], P.a); g.px(37, 21, P.b); g.px(39, 22, P.b); g.px(38, 19, P.b); }
    else if (n === "Jaquavius") { g.el(41, 4.5, 8, 4.4, P.y); g.re(32, 6.5, 19, 2, P.d); g.el(46, 3.5, 2, 2, P.l); g.px(39, 2, P.l); }
    else if (casco) {
      g.el(40.5, 9, 10, 8.6, P.h); g.re(30.5, 12, 4, 6, P.h); g.re(39, 0.4, 3, 9, P.n); g.re(40, 0.4, 1, 9, P.w);
      g.el(42, 12, 2.6, 2.4, P.n); g.el(42, 12, 1.4, 1.2, P.r);
      g.re(44, 10, 4, 3, F); g.re(44.5, 9.5, 3, 3, INK); g.px(44.5, 9.5, "#ffffff");
      g.ln(48, 9, 48, 19, P.m); g.ln(48, 13, 54, 13, P.m); g.ln(48, 17, 53, 17, P.m);
    }
    else if (n === "Niebla") { g.re(33, 8, 17, 2, P.g); g.el(45, 9.5, 3, 3, P.g); g.el(45, 9.5, 1.8, 1.8, P.c); g.px(44, 8.5, "#ffffff"); }
    else if (n === "Nube") { g.po([37, 3, 37, 0, 39, 1.5, 41, -1, 43, 1.5, 45, 0, 45, 3], P.o); g.re(37, 3, 8, 2, P.o); g.px(39, 3, P.r); g.px(42, 3, P.z); }
    var s = terminar(g, { plano: { "#ffffff": 1, "#7a80a0": 1 } });
    LADO_SPR[key] = s;
    return s;
  }
  // el corgi de perfil como SVG; hasta: fila donde se corta (lo de abajo lo tapa el vehículo)
  function corgiSvg(v, modo, f, dx, dy, hasta) {
    var s = corgiLado(v, modo, f);
    if (hasta) s = { w: s.w, h: hasta, d: s.d.subarray(0, s.w * hasta), pal: s.pal };
    return svgDe(s, dx, dy);
  }
  // Pokémon: el corgi va montado en un Pidgeot (140 x 84): cresta larga roja y amarilla, antifaz negro,
  // pecho crema, cola en abanico roja y amarilla y garras rosas. Las alas suben (fa) y bajan (fb).
  // La paleta se puede cambiar (para otras monturas o la versión shiny).
  var AVE = { c: "#c98d55", d: "#8f5a30", l: "#ddb07a", v: "#f6e4bc", r: "#e8503a", a: "#f8d24a", k: "#e8b494", kd: "#c08868", g: "#f0a8a0" };
  var AVE_SPR = {};
  function aveMontura(v, P) {
    P = P || AVE;
    function capa(alas) {
      var g = lienzo(140, 96), C = P.c, D = P.d, L = P.l, q;
      // ala: plumas primarias que salen de la muñeca (abanico) y cobertoras redondas junto al cuerpo
      function ala(col, abajo, dx) {
        var M = function (y) { return abajo ? 96 - y : y; }, cl = mezcla(col, "#ffffff", 0.14), wx = 54 + dx, wy = 12;
        // plumas primarias en abanico desde la muñeca, con la punta clara
        [[16, 0], [13, 10], [16, 20], [24, 28], [34, 34]].forEach(function (t, j) {
          var tx = t[0] + dx, ty = t[1], ang = Math.atan2(ty - wy, tx - wx), nx = Math.sin(ang) * 3.4, ny = -Math.cos(ang) * 3.4;
          g.pob([wx + nx, M(wy + ny), tx + nx, M(ty + ny), tx - Math.cos(ang) * 2, M(ty - Math.sin(ang) * 2), tx - nx, M(ty - ny), wx - nx, M(wy - ny)], j % 2 ? col : cl);
          g.ln(tx + Math.cos(ang) * 1, M(ty + Math.sin(ang) * 1), tx + Math.cos(ang) * 5, M(ty + Math.sin(ang) * 5), mezcla(col, P.v, 0.55));
        });
        // brazo del ala (cobertoras) y plumas secundarias
        g.pob([78 + dx * 0.4, M(44), 66 + dx, M(8), 56 + dx, M(4), 46 + dx, M(10), 44 + dx, M(26), 56 + dx, M(38)], col);
        for (var j = 0; j < 4; j++) g.ln(50 + dx + j * 6, M(16 + j * 3), 54 + dx + j * 6, M(34 + j * 2), mezcla(col, INK, 0.25));
        g.el(62 + dx, M(16), 5, 4, cl);
      }
      // ala de atrás
      ala(D, alas === 1, 12);
      // cola en abanico: plumas anchas rojas y amarillas
      [[3, 30, P.r], [1, 40, P.a], [2, 50, P.r], [6, 60, P.a], [14, 69, P.r]].forEach(function (t) {
        var bx = 46, by = 51, ang = Math.atan2(t[1] - by, t[0] - bx), nx = Math.sin(ang) * 4.5, ny = -Math.cos(ang) * 4.5;
        g.pob([bx + nx * 0.6, by + ny * 0.6, t[0] + nx, t[1] + ny, t[0] - 2, t[1], t[0] - nx, t[1] - ny, bx - nx * 0.6, by - ny * 0.6], t[2]);
      });
      // cuerpo, panza y pecho
      g.el(62, 49, 30, 14, C); g.el(76, 56, 18, 7, P.v); g.el(98, 47, 9, 11, P.v);
      for (q = 0; q < 6; q++) { g.px(72 + q * 4, 55 + (q % 2), mezcla(P.v, D, 0.3)); g.px(96 + (q % 3) * 3, 42 + q * 2, mezcla(P.v, D, 0.3)); }
      // cuello y cabeza
      g.el(103, 40, 10, 10, C); g.el(115, 32, 11, 10, C); g.el(118, 37, 7, 4.5, P.v);
      // cresta larga que sale de la frente, sube y cae hacia atrás: roja arriba y amarilla abajo
      g.pob([120, 26, 114, 12, 104, 4, 92, 2, 80, 5, 71, 12, 67, 21, 74, 15, 82, 11, 92, 10, 102, 13, 110, 20, 114, 28], P.r);
      g.pob([118, 27, 111, 17, 102, 11, 92, 9, 82, 11, 74, 16, 70, 24, 78, 18, 86, 15, 96, 15, 104, 19, 110, 25, 113, 30], P.a);
      // pico
      g.po([124, 30, 139, 35, 124, 38], P.k); g.po([124, 37, 136, 36, 125, 40], P.kd); g.px(127, 32, "#ffffff");
      // antifaz negro y ojo fiero
      g.po([110, 29, 122, 27, 123, 31, 112, 33], INK); g.re(118, 28, 3, 2, "#ffffff"); g.px(119, 28, INK); g.px(119, 29, INK);
      // garras rosas
      g.el(74, 65, 4.5, 2.6, P.g); g.el(86, 65, 4.5, 2.6, P.g); for (q = 0; q < 3; q++) { g.px(71 + q * 3, 67, INK); g.px(83 + q * 3, 67, INK); }
      // ala de enfrente
      ala(L, alas === 1, 0);
      return terminar(g, { plano: { "#ffffff": 1 } });
    }
    var key = JSON.stringify(P), A = AVE_SPR[key] || (AVE_SPR[key] = [capa(0), capa(1)]);
    return '<g class="fa">' + svgDe(A[0]) + "</g>" + '<g class="fb">' + svgDe(A[1]) + "</g>" + corgiSvg(v, "sube", 0, 30, 7, 31);
  }
  var VIAJEROS = {
    // Geografía: avioneta con el corgi en la cabina y su bufanda al viento (cuadrícula de 128 x 68)
    avion: { w: 128, h: 68, draw: function (v) { return avioneta(v); } },
    // Deportes: el corgi en alta resolución corre con las patas que se alternan
    corre: { w: 56, h: 40, draw: function (v) {
      return '<g class="fa">' + corgiSvg(v, "corre", 0, 0, 0) + "</g>" + '<g class="fb">' + corgiSvg(v, "corre", 1, 0, 0) + "</g>";
    } },
    // Cine y series: convertible rojo de los años 50 (cuadrícula de 128 x 64)
    auto: { w: 128, h: 64, faro: [124, 39.5], cola: [4.5, 30], draw: function (v) { return convertible(v); } },
    // Pokémon: el corgi montado en un ave grande que aletea (cuadrícula de 120 x 76)
    ave: { w: 140, h: 96, draw: function (v) { return aveMontura(v); } }
  };
  function viajero(v, tipo, ancho) {
    var o = VIAJEROS[tipo];
    return '<svg class="viajero-svg vj-' + tipo + '" width="' + ancho + '" height="' + Math.round(ancho * o.h / o.w) + '" viewBox="0 0 ' + o.w + " " + o.h +
      '" shape-rendering="crispEdges" role="img" aria-label="Corgi">' + o.draw(v) + "</svg>";
  }

  root.Corgi = { svg: svg, item: item, icon: icon, variants: VARIANTS, flyer: flyer, vehiculos: VEHICULOS, mezcla: mezcla, globo: globo,
    viajero: viajero, viajeros: VIAJEROS, pixel: { lienzo: lienzo, terminar: terminar } };
})(typeof window !== "undefined" ? window : globalThis);
