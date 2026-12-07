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
  function montura(v, nombre) {
    v = ((v % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
    var key = nombre + v;
    if (MON_SPR[key]) return MON_SPR[key];
    var e = root.MONTURAS && root.MONTURAS[nombre];
    if (!e) return "";
    var P = palDe(v), cab = CABEZA[VARIANTS[v].name], base = { F: P.F, C: P.C || P.D, W: P.W || "#fff6e6", Y: cab.Y, B: cab.B };
    var pal = e[2].split(",").map(function (x) {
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
  var VIAJEROS = root.ArteViajeros ? {
    avion: viajeroDeLamina("avion"),
    corre: viajeroDeLamina("corre"),
    auto: viajeroDeLamina("auto", { faro: [118, 41], cola: [6, 39] })
  } : {};
  // Pokémon: una entrada por montura, con el tamaño de su dibujo
  MONTURAS.forEach(function (n) { var t = tamMontura(n); VIAJEROS[n] = { w: t.w, h: t.h, clase: "vj-ave", draw: function (v) { return montura(v, n); } }; });
  function viajero(v, tipo, ancho) {
    var o = VIAJEROS[tipo];
    return '<svg class="viajero-svg vj-' + tipo + (o.clase ? " " + o.clase : "") + '" width="' + ancho + '" height="' + Math.round(ancho * o.h / o.w) + '" viewBox="0 0 ' + o.w + " " + o.h +
      '" shape-rendering="crispEdges" role="img" aria-label="Corgi">' + o.draw(v) + "</svg>";
  }

  root.Corgi = { svg: svg, item: item, icon: icon, variants: VARIANTS, flyer: flyer, vehiculos: VEHICULOS, mezcla: mezcla, globo: globo,
    viajero: viajero, viajeros: VIAJEROS, monturas: MONTURAS, pixel: { lienzo: lienzo, terminar: terminar } };
})(typeof window !== "undefined" ? window : globalThis);
