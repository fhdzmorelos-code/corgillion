// Viajes: en Geografía, Deportes, Cine y series y Pokémon la partida no sube, avanza.
// Cada categoría tiene su mundo en pixel art que se dibuja cuadro por cuadro en un lienzo de baja resolución
// (cada punto = 4 px). El vehículo se queda quieto en la pantalla y el mundo pasa por detrás.
(function (root) {
  "use strict";
  var INK = "#1b1f3b";
  var CPM = 0.4;   // puntos del lienzo por metro recorrido (1.6 px por metro)

  // ---------- dibujo básico ----------
  var RGB = {}, PACK = {};
  function rgb(h) { return RGB[h] || (RGB[h] = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]); }
  function pack(h) {
    var v = PACK[h];
    if (v === undefined) { var q = rgb(h); v = PACK[h] = ((255 << 24) | (q[2] << 16) | (q[1] << 8) | q[0]) >>> 0; }
    return v;
  }
  function mezcla(a, b, k) {
    var p = rgb(a), q = rgb(b), o = "#";
    for (var i = 0; i < 3; i++) { var v = Math.round(p[i] + (q[i] - p[i]) * k); o += (v < 16 ? "0" : "") + v.toString(16); }
    return o;
  }
  function capa(cv, W, H) {
    var k = cv._vj;
    if (!k || k.W !== W || k.H !== H) {
      cv.width = W; cv.height = H;
      var c = cv.getContext("2d"), img = c.createImageData(W, H);
      k = cv._vj = { W: W, H: H, c: c, img: img, d: new Uint32Array(img.data.buffer), memo: {} };
    }
    return k;
  }
  function p(k, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= k.W || y >= k.H) return;
    k.d[y * k.W + x] = pack(c);
  }
  function r(k, x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    var x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(k.W, x + w), y1 = Math.min(k.H, y + h), v = pack(c);
    for (var yy = y0; yy < y1; yy++) { var o = yy * k.W; for (var xx = x0; xx < x1; xx++) k.d[o + xx] = v; }
  }
  function ra(k, x, y, w, h, c, al) {
    if (al >= 1) return r(k, x, y, w, h, c);
    if (al <= 0.01) return;
    x = Math.round(x); y = Math.round(y);
    var q = rgb(c), x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(k.W, x + w), y1 = Math.min(k.H, y + h);
    for (var yy = y0; yy < y1; yy++) for (var xx = x0; xx < x1; xx++) {
      var i = yy * k.W + xx, v = k.d[i], r0 = v & 255, g0 = (v >>> 8) & 255, b0 = (v >>> 16) & 255;
      k.d[i] = ((255 << 24) | (Math.round(b0 + (q[2] - b0) * al) << 16) | (Math.round(g0 + (q[1] - g0) * al) << 8) | Math.round(r0 + (q[0] - r0) * al)) >>> 0;
    }
  }
  function pa(k, x, y, c, al) { ra(k, x, y, 1, 1, c, al); }
  // vuelve a pintar el cielo encima (para bordes rotos o mordidos)
  function rc(k, x, y, w, h) {
    x = Math.round(x); y = Math.round(y);
    var x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(k.W, x + w), y1 = Math.min(k.H, y + h);
    for (var yy = y0; yy < y1; yy++) { var v = k.filas[yy], o = yy * k.W; for (var xx = x0; xx < x1; xx++) k.d[o + xx] = v; }
  }
  function linea(k, x0, y0, x1, y1, c) {
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (var i = 0; i <= n; i++) p(k, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function circ(k, cx, cy, R, c, borde) {
    for (var y = -R; y <= R; y++) {
      var w = Math.floor(Math.sqrt(R * R - y * y) + 0.3);
      r(k, cx - w, cy + y, 2 * w + 1, 1, c);
      if (borde) { p(k, cx - w, cy + y, borde); p(k, cx + w, cy + y, borde); }
    }
    if (borde) { r(k, cx - 1, cy - R, 3, 1, borde); r(k, cx - 1, cy + R, 3, 1, borde); }
  }
  // triángulo con la base abajo: centro x, base en y, ancho de la base, alto
  function tri(k, cx, base, ancho, alto, c, sombra) {
    for (var j = 0; j < alto; j++) {
      var w = Math.max(1, Math.round(ancho * (j + 1) / alto / 2));
      r(k, cx - w, base - alto + j, 2 * w, 1, c);
      if (sombra) r(k, cx, base - alto + j, w, 1, sombra);
    }
  }
  // generador repetible
  function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; }
  function h2(a, b) { return hash(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663)); }

  // ---------- cielo común: degradado del momento del día, sol o luna, estrellas y nubes ----------
  function cielo(k, o, hasta) {
    var key = "cielo" + o.hora.cielo.join() + hasta, filas = k.memo[key];
    if (!filas) {
      filas = k.memo[key] = [];
      var C = o.hora.cielo, n = C.length;
      for (var y = 0; y < k.H; y++) {
        var f = Math.min(1, y / Math.max(1, hasta)) * (n - 1), i = Math.min(n - 2, Math.floor(f));
        filas.push(pack(mezcla(C[i], C[i + 1], f - i)));
      }
    }
    k.filas = filas;
    for (var yy = 0; yy < k.H; yy++) {
      var v = filas[yy], o2 = yy * k.W;
      for (var xx = 0; xx < k.W; xx++) k.d[o2 + xx] = v;
    }
    if (o.noche) {
      var est = k.memo.est;
      if (!est) {
        est = k.memo.est = [];
        for (var e = 0; e < k.W * hasta / 55; e++) est.push([Math.floor(hash(e * 3 + 1) * k.W), Math.floor(hash(e * 3 + 2) * hasta), hash(e * 3 + 3) * 6.28]);
      }
      est.forEach(function (s) {
        var b = 0.5 + 0.5 * Math.sin(o.t * (1 + s[2] * 0.3) + s[2]);
        pa(k, s[0], s[1], "#ffffff", 0.3 + b * b * 0.7);
      });
    }
    // sol o luna
    var ax = Math.round(k.W * 0.84), ay = Math.round(hasta * 0.22) + 4, sol = o.hora.sol;
    if (o.noche) {
      for (var rr = 6; rr < 13; rr++) for (var g = 0; g < 6.28; g += 1 / rr) pa(k, ax + Math.cos(g) * rr, ay + Math.sin(g) * rr, "#fff6d0", 0.12 * (1 - (rr - 6) / 7));
      circ(k, ax, ay, 5, sol[0]); circ(k, ax + 2, ay - 1, 4, o.hora.cielo[1]);
    } else {
      for (var r2 = 6; r2 < 12; r2++) for (var g2 = 0; g2 < 6.28; g2 += 1 / r2) pa(k, ax + Math.cos(g2) * r2, ay + Math.sin(g2) * r2, sol[1], 0.18 * (1 - (r2 - 6) / 6));
      circ(k, ax, ay, 5, sol[0]); r(k, ax - 2, ay - 2, 2, 2, sol[1]);
    }
  }
  function nubes(k, o, y0, y1, cuantas, lento) {
    var nb = o.hora.nube;
    for (var i = 0; i < cuantas; i++) {
      var w = 12 + Math.floor(hash(i * 7 + 11) * 22), y = Math.round(y0 + hash(i * 7 + 12) * (y1 - y0));
      var vel = 0.6 + hash(i * 7 + 13) * 1.5, anch = k.W + 60;
      var x = (((hash(i * 7 + 14) * anch - o.cam * (lento || 0.15) - o.t * vel) % anch) + anch) % anch - 30;
      var al = o.noche ? 0.55 : 0.92;
      ra(k, x + 2, y, w - 4, 1, nb[0], al); ra(k, x + 1, y + 1, w - 2, 1, nb[0], al); ra(k, x, y + 2, w, 2, nb[0], al);
      ra(k, x + 3, y - 1, Math.max(2, w / 3 | 0), 1, nb[0], al); ra(k, x + (w / 2 | 0), y - 2, Math.max(2, w / 4 | 0), 2, nb[0], al);
      ra(k, x, y + 4, w, 1, nb[1], al); ra(k, x + 1, y + 5, w - 2, 1, nb[2], al);
    }
  }
  function pajaros(k, o, y0, y1) {
    if (o.noche) return;
    for (var i = 0; i < 4; i++) {
      var anch = k.W + 80, x = (((hash(i + 900) * anch + o.t * (5 + i)) % anch) + anch) % anch - 40, y = y0 + hash(i + 901) * (y1 - y0) + Math.sin(o.t + i) * 2;
      var ala = Math.floor(o.t * 6 + i) % 2;
      for (var j = 0; j < 3; j++) {
        var bx = x - j * 5, by = y + Math.abs(j - 1) * 2;
        p(k, bx, by, INK); p(k, bx - 1, by + (ala ? -1 : 1), INK); p(k, bx + 1, by + (ala ? -1 : 1), INK);
      }
    }
  }
  // columna de pantalla de una posición del mundo (en metros) en una capa que se mueve a la velocidad f
  function col(o, m, f) { return Math.round((m - o.m * (f || 1)) * CPM + o.vx); }
  // rango de metros visibles en una capa
  function rango(o, f) { var a = o.m * (f || 1) - o.vx / CPM, b = a + o.W / CPM; return [a, b]; }

  // ---------- adornos sueltos ----------
  function arbolRedondo(k, x, b, c1, c2, alto) {
    alto = alto || 9;
    r(k, x, b - 4, 2, 4, "#6b4425");
    circ(k, x + 1, b - alto + 2, 4, c1); r(k, x - 1, b - alto, 3, 2, c2);
  }
  function pino(k, x, b, c1, c2, alto) {
    alto = alto || 14;
    r(k, x, b - 3, 2, 3, "#5a3a1c");
    for (var j = 0; j < 3; j++) tri(k, x + 1, b - 2 - j * (alto / 4 | 0), 10 - j * 2, alto / 2 | 0, c1, c2);
  }
  function palmera(k, x, b, t, ph) {
    for (var j = 0; j < 14; j++) p(k, x + Math.round(Math.sin(j / 5) * 2), b - j, j % 3 ? "#9a6b3c" : "#7a4f28");
    var tx = x + Math.round(Math.sin(14 / 5) * 2), ty = b - 14, mv = Math.sin(t * 1.3 + ph) * 1.2;
    [[-6, 2], [6, 2], [-4, 4], [5, 4], [0, -3]].forEach(function (h) {
      linea(k, tx, ty, tx + h[0] + mv, ty + h[1], "#3f9a3c");
      linea(k, tx, ty - 1, tx + h[0] + mv, ty + h[1] - 1, "#5fbf4d");
    });
    r(k, tx - 1, ty, 2, 2, "#7a4f28");
  }
  function cactus(k, x, b) {
    r(k, x, b - 9, 3, 9, "#3f8a35"); r(k, x - 3, b - 6, 2, 3, "#3f8a35"); r(k, x - 3, b - 7, 2, 1, "#3f8a35"); r(k, x + 4, b - 7, 2, 4, "#3f8a35"); r(k, x + 1, b - 8, 1, 6, "#5fae4d");
  }
  function casita(k, x, b, pared, techo, noche) {
    r(k, x, b - 6, 9, 6, pared); tri(k, x + 4, b - 6, 12, 4, techo); r(k, x + 3, b - 3, 2, 3, "#6b4425");
    r(k, x + 6, b - 5, 2, 2, noche ? "#ffe066" : "#8fd3ff");
  }

  // =====================================================================
  // GEOGRAFÍA: vuelta al mundo en avión sobre un planeta enorme
  // =====================================================================
  var VUELTA = 9000, TRAMO = 600;
  var GEO = [
    { n: "Chichén Itzá", en: "Chichen Itza", bio: "selva" },
    { n: "Estatua de la Libertad", en: "Statue of Liberty", bio: "templado" },
    { n: "Océano Atlántico", en: "Atlantic Ocean", bio: "mar" },
    { n: "Torre Eiffel", en: "Eiffel Tower", bio: "templado" },
    { n: "Coliseo", en: "Colosseum", bio: "medit" },
    { n: "Pirámides de Guiza", en: "Pyramids of Giza", bio: "desierto" },
    { n: "Petra", en: "Petra", bio: "rojo" },
    { n: "Taj Mahal", en: "Taj Mahal", bio: "seco" },
    { n: "Gran Muralla China", en: "Great Wall of China", bio: "monte" },
    { n: "Monte Fuji", en: "Mount Fuji", bio: "templado" },
    { n: "Océano Pacífico", en: "Pacific Ocean", bio: "mar" },
    { n: "Ópera de Sídney", en: "Sydney Opera House", bio: "costa" },
    { n: "Moáis de Rapa Nui", en: "Easter Island moai", bio: "isla" },
    { n: "Machu Picchu", en: "Machu Picchu", bio: "monte" },
    { n: "Cristo Redentor", en: "Christ the Redeemer", bio: "selva" }
  ];
  var BIO = {
    selva: ["#3f9a3c", "#2f7a30", "#5fae4d"], templado: ["#6cbf58", "#4f9f44", "#8fd07c"], medit: ["#9bbf5a", "#7f9f44", "#b8d27a"],
    desierto: ["#e8c170", "#cfa452", "#f4d898"], rojo: ["#d9895a", "#b96a40", "#eaa77a"], seco: ["#b9b35a", "#9a9444", "#d1cb78"],
    monte: ["#6fa85a", "#4f8540", "#8fc070"], costa: ["#8fc65a", "#6fa844", "#b0dd7a"], isla: ["#79c95c", "#5aa844", "#9be07a"],
    mar: ["#2f7fd0", "#2565b0", "#4fa0ec"]
  };
  function geoTramo(m) { var u = ((m % VUELTA) + VUELTA) % VUELTA; return Math.floor(u / TRAMO); }
  function geoTierra(m) {
    var u = ((m % VUELTA) + VUELTA) % VUELTA, i = Math.floor(u / TRAMO), dentro = u - i * TRAMO;
    if (GEO[i].bio === "mar") return hash(Math.floor(u / 40) + 5000) > 0.93;
    if (GEO[i].bio === "isla") return Math.abs(dentro - TRAMO / 2) < 150;
    if (GEO[i].bio === "costa") return dentro < 400;
    // estrechos entre continentes
    var antes = GEO[(i + GEO.length - 1) % GEO.length].bio, despues = GEO[(i + 1) % GEO.length].bio;
    if (antes === "mar" && dentro < 60) return false;
    if (despues === "mar" && dentro > TRAMO - 60) return false;
    return true;
  }
  // maravillas: x = centro, b = suelo
  var MARAVILLA = [
    function chichen(k, x, b) {
      var piedra = "#c9b38a", sombra = "#a8916a", oscuro = "#7d6a4c";
      for (var s = 0; s < 6; s++) { var w = 40 - s * 6; r(k, x - w / 2, b - 4 - s * 4, w, 4, piedra); r(k, x + w / 4, b - 4 - s * 4, w / 4, 4, sombra); r(k, x - w / 2, b - 4 - s * 4, w, 1, "#ddc9a0"); }
      r(k, x - 3, b - 24, 6, 24, "#b39c74"); for (var e = 0; e < 24; e += 2) r(k, x - 3, b - 24 + e, 6, 1, oscuro);
      r(k, x - 6, b - 31, 12, 7, piedra); r(k, x - 7, b - 32, 14, 1, oscuro); r(k, x - 2, b - 29, 4, 5, "#3a2a20"); r(k, x + 3, b - 31, 3, 7, sombra);
    },
    function libertad(k, x, b, o) {
      r(k, x - 7, b - 10, 14, 10, "#b8b1a2"); r(k, x - 5, b - 16, 10, 6, "#c9c3b5"); r(k, x + 2, b - 16, 3, 16, "#9f998b");
      var v = "#5fb3a0", vd = "#438f7f";
      r(k, x - 3, b - 30, 6, 14, v); r(k, x + 1, b - 30, 2, 14, vd); r(k, x - 2, b - 35, 4, 5, v);
      for (var c = -2; c <= 2; c++) p(k, x + c * 1.5, b - 37 - (c % 2 ? 0 : 1), v);
      r(k, x + 3, b - 41, 2, 12, v); r(k, x + 2, b - 43, 4, 2, "#d9a514"); r(k, x + 3, b - 46, 2, 3, "#ff9f1a"); p(k, x + 3, b - 47, "#ffe066");
      r(k, x - 5, b - 27, 2, 4, vd);
    },
    function atlantico(k, x, b, o) {
      var bx = x + Math.round(Math.sin(o.t * 0.3) * 10), by = b - 1 + Math.round(Math.sin(o.t * 1.4));
      r(k, bx - 12, by - 4, 24, 4, "#e8423f"); r(k, bx - 13, by - 5, 26, 1, INK); r(k, bx - 10, by, 20, 1, "#a72a27");
      r(k, bx - 8, by - 9, 16, 5, "#fff3df"); for (var w = 0; w < 4; w++) r(k, bx - 6 + w * 4, by - 8, 2, 2, o.noche ? "#ffe066" : "#2d58c4");
      r(k, bx + 2, by - 14, 3, 5, "#3a3f5c"); r(k, bx + 2, by - 15, 3, 1, "#e8423f");
      for (var hu = 0; hu < 4; hu++) pa(k, bx + 4 + hu * 2 + Math.sin(o.t + hu), by - 17 - hu * 2, "#dfe5ee", 0.7 - hu * 0.15);
      var bal = x - 30, sp = Math.sin(o.t * 0.8);
      r(k, bal, b - 1, 10, 2, "#3a5a80"); p(k, bal + 10, b - 2, "#3a5a80"); p(k, bal + 11, b - 3, "#3a5a80");
      if (sp > 0.3) for (var s = 0; s < 4; s++) pa(k, bal + 2 + (s % 2) * 2 - 1, b - 3 - s, "#e8fbff", 0.8);
    },
    function eiffel(k, x, b) {
      var c = "#7a5c3e", cl = "#9c7a52";
      for (var j = 0; j < 52; j++) {
        var w = j < 10 ? 12 - j * 0.4 : j < 26 ? 8 - (j - 10) * 0.22 : Math.max(1, 4.5 - (j - 26) * 0.14);
        w = Math.round(w);
        p(k, x - w, b - j, c); p(k, x + w, b - j, c);
        if (j % 3 === 0 && w > 1) linea(k, x - w, b - j, x + w, b - j - 3, cl);
      }
      for (var a = -6; a <= 6; a++) p(k, x + a, b - 7 + Math.round(a * a / 9), c);
      r(k, x - 9, b - 11, 18, 2, c); r(k, x - 5, b - 26, 10, 2, c); r(k, x - 2, b - 44, 4, 1, c); r(k, x, b - 56, 1, 4, c);
    },
    function coliseo(k, x, b) {
      var c = "#d9c09a", s = "#b39b74", h = "#6b5a40";
      r(k, x - 24, b - 18, 48, 18, c); r(k, x + 10, b - 18, 14, 18, s);
      for (var x2 = x - 24; x2 < x + 24; x2++) { var roto = x2 > x + 6 ? Math.round((x2 - x - 6) * 0.45) : 0; if (roto) rc(k, x2, b - 18, 1, roto); }
      for (var f = 0; f < 3; f++) for (var a = 0; a < 9; a++) {
        var ax = x - 22 + a * 5, ay = b - 16 + f * 6;
        if (ax > x + 6 && ay < b - 18 + Math.round((ax - x - 6) * 0.45)) continue;
        r(k, ax, ay, 3, 4, h); p(k, ax + 1, ay - 1, h);
      }
      r(k, x - 24, b - 19, 48, 1, "#ead4b0");
    },
    function giza(k, x, b) {
      [[x - 18, 26, 22], [x + 8, 20, 16], [x + 24, 14, 11]].forEach(function (pi) { tri(k, pi[0], b, pi[1] * 2, pi[2], "#e3b867", "#c49646"); });
      r(k, x - 36, b - 4, 10, 4, "#d3a75c"); r(k, x - 29, b - 7, 4, 4, "#d3a75c"); p(k, x - 27, b - 6, INK);
    },
    function petra(k, x, b) {
      var roca = "#c46e4e", rs = "#a35539", f = "#e09a72";
      for (var c = -26; c <= 26; c++) r(k, x + c, b - 40 - Math.round(Math.abs(Math.sin(c * 0.3)) * 4 + Math.abs(c) * 0.2), 1, 44, Math.abs(c) > 20 ? rs : roca);
      r(k, x - 12, b - 34, 24, 34, f); r(k, x - 12, b - 34, 24, 1, rs);
      tri(k, x, b - 22, 26, 5, f); linea(k, x - 13, b - 22, x, b - 27, rs); linea(k, x, b - 27, x + 13, b - 22, rs);
      for (var co = 0; co < 6; co++) r(k, x - 11 + co * 4, b - 21, 2, 18, "#d48660");
      r(k, x - 3, b - 12, 6, 12, "#3a2a20"); r(k, x - 4, b - 32, 8, 8, "#d48660"); circ(k, x, b - 33, 3, f);
    },
    function taj(k, x, b, o) {
      var bl = "#f4f1ea", sh = "#d9d3c4";
      r(k, x - 26, b - 3, 52, 3, sh); r(k, x - 14, b - 18, 28, 15, bl); r(k, x + 6, b - 18, 8, 15, sh);
      r(k, x - 4, b - 15, 8, 12, "#c9c0ae"); r(k, x - 3, b - 14, 6, 11, o.noche ? "#ffe9a8" : "#8f8778");
      circ(k, x, b - 25, 9, bl); r(k, x + 3, b - 32, 5, 12, sh); r(k, x - 9, b - 20, 18, 2, bl); r(k, x, b - 38, 1, 4, "#d9a514");
      [-22, 22].forEach(function (d) { r(k, x + d - 1, b - 30, 3, 27, bl); r(k, x + d - 2, b - 31, 5, 2, sh); r(k, x + d, b - 33, 1, 2, "#d9a514"); });
      circ(k, x - 11, b - 20, 3, bl); circ(k, x + 11, b - 20, 3, bl);
    },
    function muralla(k, x, b) {
      for (var c = -60; c <= 60; c++) {
        var y = b - 10 - Math.round(Math.sin(c * 0.06) * 7 + Math.sin(c * 0.13) * 3);
        r(k, x + c, y, 1, b - y, "#5f9a4a");
        r(k, x + c, y - 4, 1, 4, "#a89f8c"); if (c % 4 < 2) p(k, x + c, y - 5, "#a89f8c");
        p(k, x + c, y - 4, "#c4bba6");
        if (((c % 24) + 24) % 24 === 0) { r(k, x + c - 3, y - 10, 7, 7, "#a89f8c"); r(k, x + c - 3, y - 11, 7, 1, "#c4bba6"); r(k, x + c - 1, y - 8, 2, 3, "#5f5848"); }
      }
    },
    function fuji(k, x, b) {
      for (var j = 0; j < 40; j++) {
        var w = Math.round(6 + j * 1.6);
        r(k, x - w, b - 40 + j, 2 * w, 1, j < 12 ? "#f4f7fb" : j < 14 ? "#c9d6ea" : "#5a6e9a");
        r(k, x + w - Math.round(w * 0.35), b - 40 + j, Math.round(w * 0.35), 1, j < 12 ? "#d6deea" : "#465a85");
      }
      for (var z = 0; z < 6; z++) p(k, x - 8 + z * 3, b - 29 + (z % 2), "#f4f7fb");
      var t = x + 40;
      r(k, t - 8, b - 14, 16, 2, "#d8343a"); r(k, t - 9, b - 15, 18, 1, INK); r(k, t - 6, b - 11, 12, 1, "#d8343a"); r(k, t - 6, b - 12, 2, 12, "#d8343a"); r(k, t + 4, b - 12, 2, 12, "#d8343a");
    },
    function pacifico(k, x, b, o) {
      var bx = x + Math.round(Math.sin(o.t * 0.25) * 14), by = b - 1;
      r(k, bx - 7, by - 2, 14, 2, "#fff3df"); r(k, bx - 6, by, 12, 1, "#8a5a33"); linea(k, bx, by - 3, bx, by - 16, "#5a3a1c");
      tri(k, bx + 4, by - 3, 10, 12, "#ffffff", "#d7ecff");
      for (var s = 0; s < 3; s++) { var dx = x + 30 + s * 9, ar = Math.sin(o.t * 2 + s) > 0.7; if (ar) { r(k, dx, b - 3, 3, 2, "#5aa0d0"); p(k, dx + 3, b - 4, "#5aa0d0"); } }
    },
    function sidney(k, x, b) {
      r(k, x - 26, b - 4, 52, 4, "#c9b9a0");
      [[-16, 12, 18], [-6, 14, 22], [5, 12, 18], [14, 9, 13]].forEach(function (s) {
        for (var j = 0; j < s[2]; j++) {
          var w = Math.round(s[1] * Math.sqrt(1 - Math.pow(j / s[2], 2)));
          r(k, x + s[0], b - 4 - j, w, 1, "#f7f4ee");
          p(k, x + s[0], b - 4 - j, "#cfc8bb");
        }
      });
    },
    function moais(k, x, b) {
      [-14, -2, 10].forEach(function (d, i) {
        var h = 16 + (i % 2) * 3, xx = x + d;
        r(k, xx, b - h, 7, h, "#8f8170"); r(k, xx + 4, b - h, 3, h, "#706454"); r(k, xx - 1, b - h - 2, 8, 3, i === 1 ? "#b5523a" : "#8f8170");
        r(k, xx + 1, b - h + 4, 2, 2, "#4d4438"); r(k, xx + 5, b - h + 3, 2, 7, "#9e9080"); r(k, xx + 2, b - h + 9, 3, 1, "#4d4438");
      });
    },
    function machu(k, x, b) {
      for (var j = 0; j < 44; j++) {
        var w = Math.round(1 + j * 0.55);
        r(k, x + 14 - w, b - 44 + j, 2 * w, 1, j < 3 ? "#5a6e5a" : "#3f7f3a");
        r(k, x + 14 + Math.round(w * 0.3), b - 44 + j, Math.round(w * 0.7), 1, "#2f6a2e");
      }
      for (var tz = 0; tz < 5; tz++) r(k, x - 26 + tz * 3, b - 4 - tz * 3, 30 - tz * 5, 3, tz % 2 ? "#7fae5a" : "#6fa04c");
      for (var c = 0; c < 6; c++) { r(k, x - 22 + c * 5, b - 18 + (c % 3) * 3, 4, 4, "#a89f8c"); r(k, x - 22 + c * 5, b - 19 + (c % 3) * 3, 4, 1, "#c4bba6"); }
    },
    function cristo(k, x, b) {
      for (var j = 0; j < 30; j++) {
        var w = Math.round(3 + j * 1.2);
        r(k, x - w, b - 30 + j, 2 * w, 1, "#4f8540"); r(k, x + Math.round(w * 0.4), b - 30 + j, Math.round(w * 0.6), 1, "#3f6a33");
      }
      r(k, x - 1, b - 46, 3, 16, "#f4f1ea"); r(k, x - 10, b - 42, 21, 2, "#f4f1ea"); circ(k, x, b - 48, 2, "#f4f1ea"); r(k, x + 1, b - 46, 1, 16, "#d6d0c2");
    }
  ];
  function geoDibujar(k, o) {
    var W = k.W, H = k.H, S = o.S, R = Math.max(W * 2.4, 520), cx = o.vx, cy = S + R, th = o.m;
    cielo(k, o, S + 20);
    nubes(k, o, 6, Math.max(10, S - 60), Math.ceil(W / 40), 0.1);
    pajaros(k, o, 10, S - 50);
    // halo de la atmósfera sobre la curva del planeta
    for (var x = 0; x < W; x++) {
      var dx = x - cx;
      if (Math.abs(dx) >= R) continue;
      var ys = Math.round(cy - Math.sqrt(R * R - dx * dx));
      for (var hh = 1; hh < 7; hh++) pa(k, x, ys - hh, o.noche ? "#6f8fff" : "#ffffff", (o.noche ? 0.22 : 0.3) * (1 - hh / 7));
    }
    // la superficie: mar y tierra según la longitud de cada columna
    var noche = o.noche;
    for (x = 0; x < W; x++) {
      dx = x - cx;
      if (Math.abs(dx) >= R) continue;
      var ys2 = Math.round(cy - Math.sqrt(R * R - dx * dx)), m = th + Math.asin(dx / R) * R / CPM;
      var tierra = geoTierra(m), bio = BIO[tierra ? GEO[geoTramo(m)].bio === "mar" ? "isla" : GEO[geoTramo(m)].bio : "mar"];
      var c0 = o.tono(bio[0]), c1 = o.tono(bio[1]), c2 = o.tono(bio[2]);
      if (tierra) {
        r(k, x, ys2, 1, 1, c2); r(k, x, ys2 + 1, 1, H - ys2, c0);
        for (var yy = ys2 + 3; yy < H; yy += 5) if (h2(Math.floor(m / 3), yy) < 0.35) p(k, x, yy, c1);
        if (noche && h2(Math.floor(m), 7) < 0.05) { var b = 0.5 + 0.5 * Math.sin(o.t * 3 + m); pa(k, x, ys2 + 2 + (Math.floor(m) % 4), "#ffe066", 0.5 + b * 0.5); }
      } else {
        r(k, x, ys2, 1, H - ys2, c0);
        for (var y2 = ys2 + 1; y2 < H; y2 += 3) {
          var ola = Math.sin(m * 0.2 + y2 * 0.7 + o.t * 1.5);
          if (ola > 0.85) p(k, x, y2, c2); else if (ola < -0.8) p(k, x, y2, c1);
        }
        if (Math.sin(m * 0.5 + o.t * 2) > 0.9) p(k, x, ys2, "#e8fbff");
      }
    }
    // árboles, casitas y cactus, y las maravillas (de lejos hacia cerca no importa: no se enciman)
    var a0 = th - (cx + 10) / CPM, a1 = th + (W - cx + 10) / CPM;
    for (var dm = Math.floor(a0 / 22) * 22; dm < a1; dm += 22) {
      var u = ((dm % VUELTA) + VUELTA) % VUELTA, cen = Math.abs((u % TRAMO) - TRAMO / 2);
      if (cen < 110 || !geoTierra(dm) || h2(dm, 3) < 0.35) continue;
      var bi = GEO[geoTramo(dm)].bio, px2 = cx + Math.sin((dm - th) * CPM / R) * R, base = Math.round(cy - Math.sqrt(Math.max(0, R * R - Math.pow(px2 - cx, 2)))) + 1;
      var q = h2(dm, 9);
      if (bi === "desierto" || bi === "rojo") { if (q < 0.5) cactus(k, px2, base); }
      else if (bi === "selva" || bi === "isla" || bi === "costa") palmera(k, px2, base, o.t, dm);
      else if (bi === "monte") pino(k, px2, base, o.tono("#2f6a2e"), o.tono("#245524"), 12);
      else if (q < 0.25) casita(k, px2 - 4, base, o.tono("#fff3df"), o.tono("#e8423f"), noche);
      else arbolRedondo(k, px2, base, o.tono("#3f8f3f"), o.tono("#5fae4d"));
    }
    for (var i = Math.floor(a0 / TRAMO) - 1; i <= Math.floor(a1 / TRAMO) + 1; i++) {
      var mm = i * TRAMO + TRAMO / 2, ang = (mm - th) * CPM / R;
      if (Math.abs(ang) > 1.2) continue;
      var lx = Math.round(cx + Math.sin(ang) * R), lb = Math.round(cy - Math.sqrt(R * R - Math.pow(lx - cx, 2))) + 1;
      if (lx < -80 || lx > W + 80) continue;
      MARAVILLA[((i % GEO.length) + GEO.length) % GEO.length](k, lx, lb, o);
    }
  }
  function geoZonas(maxM) {
    var z = [];
    for (var i = 0; i * TRAMO + TRAMO / 2 <= maxM + 200; i++) { var g = GEO[i % GEO.length]; z.push([i * TRAMO + TRAMO / 2, g.n, g.en]); }
    return z;
  }

  // =====================================================================
  // DEPORTES: el corgi corre por canchas y campos de muchos deportes
  // =====================================================================
  var CAMPO = 400;
  var DEP = [
    { n: "Fútbol", en: "Soccer", piso: ["#4fae4a", "#5fbf55"], linea: "#ffffff", gradas: "#3b6fd8" },
    { n: "Fútbol americano", en: "American football", piso: ["#3f9f44", "#4daf50"], linea: "#ffffff", gradas: "#e8423f" },
    { n: "Básquetbol", en: "Basketball", piso: ["#d9a066", "#cf9358"], linea: "#ffffff", gradas: "#7048e8" },
    { n: "Béisbol", en: "Baseball", piso: ["#c98b4c", "#5fae4d"], linea: "#ffffff", gradas: "#1c7ed6" },
    { n: "Tenis", en: "Tennis", piso: ["#d26b3a", "#c45f30"], linea: "#ffffff", gradas: "#2b8a3e" },
    { n: "Atletismo", en: "Track and field", piso: ["#c4473a", "#b83d31"], linea: "#ffffff", gradas: "#f08c00" },
    { n: "Golf", en: "Golf", piso: ["#6cc24a", "#7fd05c"], linea: null, gradas: null },
    { n: "Hockey sobre hielo", en: "Ice hockey", piso: ["#e6f6ff", "#d6eefc"], linea: "#e8423f", gradas: "#0b7285" },
    { n: "Vóleibol de playa", en: "Beach volleyball", piso: ["#f0d58c", "#e6c877"], linea: "#2d58c4", gradas: null },
    { n: "Natación", en: "Swimming", piso: ["#4dabf7", "#3b95e0"], linea: "#ffffff", gradas: "#5f3dc4" },
    { n: "Rugby", en: "Rugby", piso: ["#4fae4a", "#45a043"], linea: "#ffffff", gradas: "#c92a2a" },
    { n: "Esquí", en: "Skiing", piso: ["#f4f8ff", "#e4ecf8"], linea: null, gradas: null }
  ];
  function gradas(k, o, x0, x1, S, colr, i) {
    var top = S - 34;
    r(k, x0, top - 4, x1 - x0, 3, o.tono(mezcla(colr, INK, 0.4)));
    for (var f = 0; f < 8; f++) {
      var y = top + f * 4;
      r(k, x0, y, x1 - x0, 4, o.tono(f % 2 ? mezcla(colr, INK, 0.15) : colr));
      for (var x = x0; x < x1; x += 2) {
        if (x < 0 || x >= k.W) continue;
        var wx = Math.floor((x - o.vx) / CPM / 2.5 + o.m / 2.5), h = h2(wx * 2 + f, i * 31 + 7);
        if (h < 0.15) continue;
        var ola = Math.sin(wx * 0.15 - o.t * 4) > 0.85 ? 1 : 0, sube = (h * 10 | 0) % 7 === 0 && Math.sin(o.t * 6 + wx) > 0.5 ? 1 : 0;
        var gente = ["#ffd8a8", "#e0a370", "#a0663c", "#6b4425"][(h * 40 | 0) % 4], ropa = ["#ffffff", "#ffd43b", "#e8423f", "#4dabf7", colr][(h * 97 | 0) % 5];
        p(k, x, y - ola - sube, gente); p(k, x, y + 1 - ola - sube, ropa);
      }
    }
    r(k, x0, S - 2, x1 - x0, 2, o.tono("#3a3f5c"));
    // anuncios que corren
    for (var x2 = x0; x2 < x1; x2 += 18) r(k, x2, S - 2, 12, 1, ["#ffd43b", "#ffffff", "#69db7c", "#ff922b"][((x2 - x0) / 18 | 0) % 4]);
    // torres de luz
    [x0 + 20, x1 - 24].forEach(function (lx) {
      r(k, lx, top - 26, 1, 22, "#5d6577"); r(k, lx - 4, top - 30, 9, 4, "#c9d1d8"); r(k, lx - 3, top - 29, 7, 2, o.noche ? "#fffbe0" : "#e9eef5");
      if (o.noche) for (var c = 0; c < 26; c++) ra(k, lx - c * 0.6, top - 26 + c * 1.6, c * 1.2 + 2, 2, "#fffbe0", 0.06);
    });
  }
  // jugadores chiquitos que corren de un lado a otro
  var PIEL = ["#ffd8a8", "#e0a370", "#a0663c", "#6b4425"];
  function jugador(k, x, y, cam, t, ph) {
    var paso = Math.floor(t * 6 + ph) % 2;
    r(k, x, y, 2, 2, PIEL[Math.floor(ph * 7) % 4]); r(k, x - 1, y + 2, 4, 3, cam); p(k, x - 1, y + 5, INK);
    r(k, x + (paso ? -1 : 0), y + 5, 1, 2, INK); r(k, x + (paso ? 2 : 1), y + 5, 1, 2, INK);
  }
  function porteria(k, x, S, dir) {
    for (var y = 0; y < 12; y++) for (var z = 0; z < 5; z++) if ((y + z) % 2 === 0) pa(k, x + dir * z, S + 2 - y + z, "#ffffff", 0.45);
    r(k, x, S - 10, 1, 13, "#ffffff"); r(k, x + dir * 6, S - 7, 1, 13, "#ffffff"); linea(k, x, S - 10, x + dir * 6, S - 7, "#ffffff");
  }
  function depDibujar(k, o) {
    var W = k.W, H = k.H, S = o.S, rg = rango(o);
    cielo(k, o, S - 10);
    nubes(k, o, 4, Math.max(8, S - 70), Math.ceil(W / 50));
    pajaros(k, o, 6, S - 60);
    for (var i = Math.floor(rg[0] / CAMPO); i <= Math.floor(rg[1] / CAMPO); i++) {
      var d = DEP[((i % DEP.length) + DEP.length) % DEP.length], x0 = col(o, i * CAMPO), x1 = col(o, (i + 1) * CAMPO), mid = (x0 + x1) >> 1;
      var cx0 = Math.max(x0, -2), cx1 = Math.min(x1, W + 2);
      // fondo de cada deporte
      if (d.gradas) gradas(k, o, cx0, cx1, S, d.gradas, i);
      else if (d.n === "Golf") {
        for (var x = cx0; x < cx1; x++) { var hy = S - 10 - Math.round(Math.sin((x - x0) * 0.05) * 5 + Math.sin((x - x0) * 0.013) * 6); r(k, x, hy, 1, S - hy, o.tono("#7fc06a")); }
        for (var a = x0 + 10; a < x1; a += 26) arbolRedondo(k, a, S - 4, o.tono("#3f8f3f"), o.tono("#5fae4d"), 12);
      } else if (d.n === "Vóleibol de playa") {
        r(k, cx0, S - 14, cx1 - cx0, 14, o.tono("#2f7fd0"));
        for (x = cx0; x < cx1; x++) if (Math.sin(x * 0.4 + o.t * 2) > 0.9) p(k, x, S - 13 + (x % 5), "#e8fbff");
        for (a = x0 + 14; a < x1; a += 40) palmera(k, a, S, o.t, a);
      } else if (d.n === "Esquí") {
        for (x = cx0; x < cx1; x++) { var my = S - 50 + Math.abs(((x - x0 + 30) % 60) - 30); r(k, x, my, 1, S - my, o.tono("#9fb3d6")); if (S - my > 20) r(k, x, my, 1, 6, "#f4f8ff"); }
        for (a = x0 + 8; a < x1; a += 14) pino(k, a, S, o.tono("#2f6a2e"), o.tono("#245524"), 16);
      }
      // la cancha: una franja vista un poco desde arriba
      for (var f = 0; f < 18; f++) r(k, cx0, S + f, cx1 - cx0, 1, o.tono(d.piso[(f >> 2) % 2]));
      if (d.n === "Natación") {
        for (x = cx0; x < cx1; x++) if (Math.sin(x * 0.5 + o.t * 3) > 0.8) p(k, x, S + 3 + (x % 12), "#bfe8ff");
        for (var cu = 0; cu < 4; cu++) for (x = cx0; x < cx1; x += 2) p(k, x, S + 4 + cu * 4, (x >> 1) % 4 < 2 ? "#e8423f" : "#ffffff");
        r(k, cx0, S + 16, cx1 - cx0, 4, o.tono("#e9eef5"));
        for (a = x0 + 6; a < x0 + 40; a += 6) r(k, a, S - 3, 4, 3, "#c9d1d8");
      }
      if (d.n === "Atletismo") for (var ln = 0; ln < 5; ln++) r(k, cx0, S + 2 + ln * 4, cx1 - cx0, 1, "#ffffff");
      if (d.n === "Béisbol") {
        r(k, cx0, S, cx1 - cx0, 18, o.tono("#5fae4d"));
        for (var b2 = 0; b2 < 3; b2++) { var bx = x0 + 60 + b2 * 50; r(k, bx - 20, S + 4, 44, 10, o.tono("#c98b4c")); r(k, bx, S + 8, 3, 2, "#ffffff"); }
        r(k, x1 - 40, S - 16, 38, 16, "#2b8a3e"); r(k, x1 - 40, S - 17, 38, 1, "#ffd43b");
      }
      if (d.n === "Básquetbol") for (var pl = 0; pl < 18; pl += 3) for (x = cx0; x < cx1; x += 9) p(k, x + (pl % 2) * 4, S + pl, o.tono("#b9814a"));
      if (d.n === "Hockey sobre hielo") { r(k, mid - 1, S, 2, 18, "#e8423f"); r(k, x0 + 60, S, 2, 18, "#2d58c4"); r(k, x1 - 60, S, 2, 18, "#2d58c4"); r(k, cx0, S - 3, cx1 - cx0, 3, "#ffffff"); r(k, cx0, S - 1, cx1 - cx0, 1, "#ffd43b"); }
      // rayas y marcas del campo
      if (d.linea && d.n !== "Natación" && d.n !== "Atletismo") {
        r(k, cx0, S + 1, cx1 - cx0, 1, d.linea); r(k, cx0, S + 16, cx1 - cx0, 1, d.linea);
        if (d.n === "Fútbol americano") for (x = x0 + 10; x < x1 - 10; x += 12) { linea(k, x, S + 1, x - 4, S + 16, "#ffffff"); }
        else if (d.n !== "Tenis" && d.n !== "Vóleibol de playa") { linea(k, mid, S + 1, mid - 4, S + 16, d.linea); for (var e = 0; e < 6.28; e += 0.1) p(k, mid - 2 + Math.cos(e) * 12, S + 8 + Math.sin(e) * 5, d.linea); }
      }
      // utilería de cada deporte
      var nn = d.n;
      if (nn === "Fútbol" || nn === "Hockey sobre hielo") { porteria(k, x0 + 14, S, -1); porteria(k, x1 - 14, S, 1); }
      if (nn === "Fútbol") { var bx2 = mid + 30 + Math.round(Math.sin(o.t) * 4); circ(k, bx2, S + 6, 2, "#ffffff", INK); p(k, bx2, S + 6, INK); for (a = x0 + 2; a < x1; a += x1 - x0 - 4) { r(k, a, S - 7, 1, 8, "#ffffff"); r(k, a + 1, S - 7, 3, 2, "#ffd43b"); } }
      if (nn === "Fútbol americano" || nn === "Rugby") [x0 + 12, x1 - 12].forEach(function (gx) {
        var am = nn === "Fútbol americano" ? "#ffd43b" : "#ffffff";
        r(k, gx, S - 8, 1, 14, am); r(k, gx - 6, S - 8, 13, 1, am); r(k, gx - 6, S - 26, 1, 18, am); r(k, gx + 6, S - 26, 1, 18, am);
      });
      if (nn === "Básquetbol") [x0 + 10, x1 - 10].forEach(function (hx, j) {
        var s = j ? 1 : -1;
        r(k, hx, S - 30, 2, 36, "#5d6577"); r(k, hx - s * 2, S - 32, 3, 2, "#5d6577"); r(k, hx - s * 6, S - 36, 2, 12, "#ffffff"); r(k, hx - s * 6, S - 33, 2, 4, "#e8423f");
        r(k, hx - s * 13 - (s > 0 ? 0 : 6), S - 26, 7, 1, "#ff6b1a"); for (var nt = 0; nt < 5; nt++) pa(k, hx - s * 10 - 3 + (nt % 3) * 2, S - 25 + nt, "#ffffff", 0.7);
      });
      if (nn === "Tenis") { r(k, mid, S - 6, 1, 22, "#ffffff"); for (var ny = 0; ny < 6; ny++) for (var nx = 0; nx < 6; nx += 2) pa(k, mid - 3 + nx + (ny % 2), S - 5 + ny, "#1b1f3b", 0.5); r(k, mid - 3, S - 6, 7, 1, "#ffffff");
        r(k, mid + 30, S - 18, 2, 22, "#5d6577"); r(k, mid + 28, S - 20, 7, 3, "#2b8a3e"); var pel = Math.abs(Math.sin(o.t * 2.2)); circ(k, mid - 20 + Math.cos(o.t * 2.2) * 30, S - 4 - pel * 14, 1, "#d8f542"); }
      if (nn === "Atletismo") for (var hu = x0 + 30; hu < x1 - 30; hu += 40) { r(k, hu, S - 6, 1, 14, "#ffffff"); r(k, hu, S - 7, 6, 2, "#ffffff"); r(k, hu, S - 6, 6, 1, INK); r(k, hu + 5, S - 6, 1, 10, "#ffffff"); }
      if (nn === "Atletismo") { r(k, x1 - 8, S - 26, 1, 30, "#5d6577"); r(k, x1 - 4, S - 26, 1, 30, "#5d6577"); r(k, x1 - 8, S - 26, 5, 3, "#ffffff"); }
      if (nn === "Golf") {
        circ(k, mid, S + 9, 6, "#e8c170"); r(k, mid - 9, S + 7, 18, 4, "#e8c170");
        r(k, x1 - 40, S - 18, 1, 26, "#ffffff"); var on = Math.sin(o.t * 3) * 1.5; r(k, x1 - 39, S - 18 + on * 0.3, 7, 2, "#e8423f"); r(k, x1 - 39, S - 16, 5, 2, "#e8423f");
        circ(k, x1 - 40, S + 8, 1, INK); circ(k, x0 + 60, S + 9, 8, o.tono("#3b8fd6"));
      }
      if (nn === "Vóleibol de playa") { r(k, mid, S - 22, 1, 30, "#8a5a33"); r(k, mid + 24, S - 22, 1, 30, "#8a5a33");
        for (var vy = 0; vy < 8; vy++) for (var vx = 0; vx < 24; vx += 2) pa(k, mid + vx + (vy % 2), S - 22 + vy, "#ffffff", 0.6); r(k, mid, S - 22, 25, 1, "#ffffff");
        var vb = Math.abs(Math.sin(o.t * 1.6)); circ(k, mid + 12 + Math.cos(o.t * 1.6) * 30, S - 26 - vb * 16, 2, "#ffd43b", "#2d58c4"); }
      if (nn === "Esquí") for (var gx2 = x0 + 30; gx2 < x1; gx2 += 34) { var cc = (gx2 / 34 | 0) % 2 ? "#e8423f" : "#2d58c4"; r(k, gx2, S - 10, 1, 16, "#5d6577"); r(k, gx2 + 1, S - 10, 5, 4, cc); r(k, gx2 + 10, S - 8, 1, 14, "#5d6577"); r(k, gx2 + 11, S - 8, 5, 4, cc); }
      if (nn === "Béisbol") { var pb = (o.t * 1.2) % 2; if (pb < 1) circ(k, x0 + 110 + pb * 40, S - 10 - Math.sin(pb * Math.PI) * 14, 1, "#ffffff"); }
      // jugadores en la cancha
      var EQUIPO = { "Fútbol": 6, "Fútbol americano": 6, "Básquetbol": 4, "Béisbol": 4, "Tenis": 2, "Atletismo": 4, "Hockey sobre hielo": 4, "Vóleibol de playa": 4, "Rugby": 6 }[nn] || 0;
      for (var jg = 0; jg < EQUIPO; jg++) {
        var ph = hash(i * 17 + jg), base = x0 + 30 + (x1 - x0 - 60) * (jg + 0.5) / EQUIPO;
        var jx = nn === "Atletismo" ? x0 + ((o.t * (14 + jg) + ph * 200) % (x1 - x0)) : base + Math.sin(o.t * (0.8 + ph) + ph * 6) * 12;
        jugador(k, jx, S + 3 + (jg % 3) * 3 + (nn === "Atletismo" ? jg % 4 : 0), jg % 2 ? "#ffffff" : d.gradas || "#e8423f", o.t, ph);
      }
      if (nn === "Natación") for (var na = 0; na < 4; na++) { var nx2 = x0 + ((o.t * (8 + na * 1.5) + na * 37) % (x1 - x0)); r(k, nx2, S + 3 + na * 4, 2, 2, ["#ffd43b", "#e8423f", "#ffffff", "#69db7c"][na]); if (Math.floor(o.t * 4 + na) % 2) p(k, nx2 - 2, S + 3 + na * 4, "#e8fbff"); }
      if (nn === "Esquí") for (var sk = 0; sk < 2; sk++) { var sx = x0 + ((o.t * 20 + sk * 120) % (x1 - x0)); jugador(k, sx, S + 6 + sk * 5, sk ? "#e8423f" : "#2d58c4", 0, sk); r(k, sx - 3, S + 13 + sk * 5, 8, 1, "#3a3f5c"); }
      // tabla con el nombre a la entrada
      r(k, x0, S - 40, 2, 58, o.tono("#3a3f5c"));
      // tierra debajo
      r(k, cx0, S + 18, cx1 - cx0, H - S - 18, o.tono("#7a4a22"));
      for (x = cx0; x < cx1; x += 3) if (h2(x + Math.floor(o.m * CPM), 1) < 0.3) p(k, x, S + 20 + (x % 7), o.tono("#5a3a1c"));
    }
  }
  function depZonas(maxM) {
    var z = [];
    for (var i = 0; i * CAMPO <= maxM + 200; i++) { var d = DEP[i % DEP.length]; z.push([i * CAMPO + 30, d.n, d.en]); }
    return z;
  }

  // =====================================================================
  // CINE Y SERIES: en auto por una ciudad (algo apocalíptica) llena de guiños al cine
  // =====================================================================
  function ventanas(k, x, y, w, h, o, sem, prob) {
    for (var yy = y + 2; yy < y + h - 2; yy += 3) for (var xx = x + 2; xx < x + w - 2; xx += 3) {
      var q = h2(sem * 131 + xx - x, yy - y);
      if (q > (prob || 0.55)) continue;
      var luz = o.noche || o.tarde ? (q < 0.4 ? "#ffd86b" : "#2b2f4a") : "#9fc4e8";
      if ((o.noche || o.tarde) && q > 0.38 && q < 0.4 && Math.sin(o.t * 2 + sem) > 0) luz = "#2b2f4a";
      r(k, xx, yy, 2, 2, luz);
    }
  }
  function humo(k, x, y, o, ph) {
    for (var i = 0; i < 9; i++) {
      var e = ((o.t * 0.35 + i / 9 + ph) % 1), cy = y - e * 40, cx = x + Math.sin(e * 5 + ph) * 4 + e * 10;
      circ(k, cx, cy, 2 + e * 4 | 0, mezcla("#3a3f5c", "#8f99a8", e));
    }
  }
  function fuego(k, x, y, o, ph) {
    for (var i = 0; i < 5; i++) {
      var h = 3 + Math.round(Math.abs(Math.sin(o.t * 8 + i * 1.7 + ph)) * 4);
      r(k, x + i, y - h, 1, h, i % 2 ? "#ff922b" : "#ff6b3d"); p(k, x + i, y - h, "#ffe066");
    }
  }
  // letras de 5 x 7 para el letrero de la colina
  var LETRA = {
    C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
    O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
    I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
    W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
    D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."]
  };
  // piezas grandes del fondo medio (se mueven más lento que la calle)
  var CINE_MEDIO = [
    function letrero(k, x, b, o) {   // colina con letrero gigante
      for (var c = -50; c <= 50; c++) { var hy = Math.round(28 * Math.cos(c / 50 * 1.5)); r(k, x + c, b - hy, 1, hy, o.tono("#5a6e4a")); }
      var L = "CORGIWOOD";
      for (var i = 0; i < L.length; i++) {
        var lx = x - 26 + i * 6, fil = LETRA[L[i]];
        r(k, lx + 1, b - 21, 1, 4, "#5d6577"); r(k, lx + 3, b - 21, 1, 4, "#5d6577");
        for (var fy = 0; fy < 7; fy++) for (var fx = 0; fx < 5; fx++) if (fil[fy][fx] === "#") { p(k, lx + fx + 1, b - 27 + fy + 1, "#9f998b"); p(k, lx + fx, b - 28 + fy, "#f4f1ea"); }
      }
    },
    function simio(k, x, b, o) {   // rascacielos con simio gigante y avionetas
      r(k, x - 8, b - 70, 16, 70, o.tono("#7a7f99")); r(k, x - 5, b - 80, 10, 10, o.tono("#8a8fa8")); r(k, x - 2, b - 92, 4, 12, o.tono("#9a9fb8")); r(k, x, b - 100, 1, 8, "#c9d1d8");
      ventanas(k, x - 8, b - 70, 16, 70, o, 77);
      var mx = x - 4, my = b - 96;
      r(k, mx - 6, my, 10, 12, "#3a2a20"); circ(k, mx - 1, my - 3, 4, "#3a2a20"); r(k, mx - 3, my - 3, 4, 3, "#7a5a44"); p(k, mx - 3, my - 4, "#ffffff");
      var br = Math.sin(o.t * 2) > 0 ? -3 : 0; r(k, mx + 4, my + 1 + br, 8, 2, "#3a2a20"); r(k, mx - 12, my + 3, 7, 2, "#3a2a20");
      for (var a = 0; a < 2; a++) { var ax = x + Math.cos(o.t * 0.8 + a * 3) * 24, ay = b - 90 + Math.sin(o.t * 0.8 + a * 3) * 6; r(k, ax - 3, ay, 7, 2, "#5d6577"); r(k, ax - 1, ay - 2, 3, 6, "#5d6577"); }
    },
    function kaiju(k, x, b, o) {   // monstruo gigante entre edificios
      var dx = Math.round(Math.sin(o.t * 0.25) * 6), y = b - 64 + Math.round(Math.abs(Math.sin(o.t * 0.5)) * 2);
      var c = "#3f5a4a", cl = "#5f7a6a";
      r(k, x + dx - 8, y + 10, 18, 40, c); r(k, x + dx - 4, y, 14, 14, c); r(k, x + dx + 6, y + 4, 8, 6, c); p(k, x + dx + 9, y + 3, "#ffe066");
      for (var s = 0; s < 6; s++) tri(k, x + dx - 9, y + 12 + s * 6, 6, 4, cl);
      r(k, x + dx + 8, y + 18, 8, 3, c); r(k, x + dx - 20, y + 40, 14, 5, c);
      if (Math.sin(o.t * 0.7) > 0.6) for (var j = 0; j < 30; j++) ra(k, x + dx + 14 + j, y + 6 + j * 0.15, 2, 2, "#7fdcf2", 0.8 - j / 40);
      [-22, 16, 26].forEach(function (d, i) { r(k, x + d, b - 30 - i * 6, 10, 30 + i * 6, o.tono("#5d6280")); ventanas(k, x + d, b - 30 - i * 6, 10, 30 + i * 6, o, 300 + i); });
    },
    function robot(k, x, b, o) {
      var c = "#8f99a8", cs = "#5d6577", y = b - 72;
      r(k, x - 6, y + 34, 5, 38, cs); r(k, x + 2, y + 34, 5, 38, cs); r(k, x - 10, y + 12, 21, 24, c); r(k, x - 10, y + 12, 21, 2, "#c9d1d8");
      r(k, x - 5, y, 11, 11, c); r(k, x - 3, y + 4, 7, 2, Math.sin(o.t * 3) > 0 ? "#ff5a5a" : "#ffe066");
      var br = Math.round(Math.sin(o.t * 0.8) * 4);
      r(k, x - 15, y + 12 + br, 5, 22, cs); r(k, x + 11, y + 12 - br, 5, 22, cs); circ(k, x, y + 24, 3, "#7fdcf2");
    },
    function hotel(k, x, b, o) {   // hotel embrujado en la colina, con fantasma
      for (var c = -40; c <= 40; c++) { var hy = Math.round(18 * Math.cos(c / 40 * 1.5)); r(k, x + c, b - hy, 1, hy, o.tono("#3f4a3a")); }
      r(k, x - 18, b - 46, 36, 30, "#4a3f5c"); tri(k, x, b - 46, 40, 10, "#2b2440"); r(k, x - 4, b - 62, 8, 16, "#4a3f5c"); tri(k, x, b - 62, 12, 7, "#2b2440");
      ventanas(k, x - 18, b - 46, 36, 30, { noche: true, t: o.t }, 55, 0.4);
      var gx = x + 26 + Math.round(Math.sin(o.t * 0.9) * 8), gy = b - 60 + Math.round(Math.sin(o.t * 1.7) * 3);
      circ(k, gx, gy, 4, "#f4f7fb"); r(k, gx - 4, gy, 9, 6, "#f4f7fb"); p(k, gx - 4, gy + 6, "#f4f7fb"); p(k, gx, gy + 6, "#f4f7fb"); p(k, gx + 4, gy + 6, "#f4f7fb");
      p(k, gx - 2, gy - 1, INK); p(k, gx + 1, gy - 1, INK); r(k, gx - 1, gy + 2, 2, 2, INK);
    },
    function castillo(k, x, b, o) {   // castillo esmeralda al final de un camino amarillo
      var v = "#3fbf6a", vd = "#2b8f4a";
      [-16, -8, 0, 8, 16].forEach(function (d, i) { var h = 26 + (i === 2 ? 22 : i % 2 ? 12 : 0); r(k, x + d - 3, b - h, 6, h, i % 2 ? vd : v); tri(k, x + d, b - h, 8, 8, v); });
      for (var i2 = 0; i2 < 20; i2++) pa(k, x - 14 + i2 * 1.5, b - 20 - Math.sin(o.t * 2 + i2) * 20, "#c8ffd8", 0.25);
    },
    function nave(k, x, b, o) {   // nave nodriza flotando con rayo
      var y = b - 92 + Math.round(Math.sin(o.t * 0.6) * 3);
      r(k, x - 40, y, 80, 6, "#5d6577"); r(k, x - 30, y - 4, 60, 4, "#8f99a8"); r(k, x - 12, y - 8, 24, 4, "#c9d1d8");
      for (var l = 0; l < 10; l++) p(k, x - 36 + l * 8, y + 3, (Math.floor(o.t * 5) + l) % 3 ? "#ffe066" : "#ff5a5a");
      if (Math.sin(o.t * 0.5) > 0) for (var j = 0; j < 80; j++) ra(k, x - 6 - j * 0.15, y + 6 + j, 12 + j * 0.3, 1, "#c8ff9a", 0.18 * (1 - j / 80));
    },
    function barco(k, x, b, o) {   // trasatlántico partido en la bahía, con iceberg
      r(k, x - 60, b - 6, 120, 6, o.tono("#2f5f9a"));
      for (var c = 0; c < 120; c++) if (Math.sin(c * 0.4 + o.t * 2) > 0.9) p(k, x - 60 + c, b - 6, "#bfe8ff");
      for (var j = 0; j < 30; j++) r(k, x - 40 + j, b - 6 - Math.round(j * 0.5), 1, 6 + Math.round(j * 0.5), j < 26 ? "#1b1f3b" : "#e8423f");
      r(k, x - 34, b - 18, 18, 4, "#f4f1ea"); [-30, -22].forEach(function (d) { r(k, x + d, b - 26, 4, 9, "#e3a03a"); r(k, x + d, b - 26, 4, 2, INK); });
      tri(k, x + 30, b - 6, 24, 16, "#e8fbff", "#bfe8ff");
    }
  ];
  // piezas de la calle (se mueven con el auto)
  var CINE_CALLE = [
    function cine(k, x, S, o) {   // cine con marquesina de focos
      r(k, x, S - 40, 44, 40, o.tono("#8a2a3a")); r(k, x, S - 42, 44, 2, o.tono("#5a1a2a"));
      r(k, x + 4, S - 30, 36, 8, "#fff3df"); for (var f = 0; f < 18; f++) p(k, x + 4 + f * 2, S - 31, (Math.floor(o.t * 8) + f) % 3 ? "#ffe066" : "#ff922b");
      for (var l = 0; l < 4; l++) r(k, x + 8 + l * 8, S - 28, 5, 4, ["#e8423f", "#2d58c4", INK, "#2b8a3e"][l]);
      r(k, x + 16, S - 14, 12, 14, "#3a1a20"); r(k, x + 18, S - 46, 8, 6, "#ffd43b");
    },
    function dino(k, x, S, o) {   // dinosaurio detrás de una reja
      var asoma = Math.round(Math.max(0, Math.sin(o.t * 0.6)) * 6), y = S - 30 - asoma;
      r(k, x + 10, y, 18, 10, "#5a7a3a"); r(k, x + 24, y + 4, 10, 5, "#5a7a3a"); r(k, x + 26, y + 8, 6, 1, "#ffffff"); p(k, x + 20, y + 2, "#ffe066"); r(k, x + 12, y + 10, 10, 20, "#4a6a2e");
      for (var v = 0; v < 48; v += 6) r(k, x + v, S - 24, 2, 24, "#8f99a8");
      r(k, x, S - 22, 48, 1, "#5d6577"); r(k, x, S - 12, 48, 1, "#5d6577");
      r(k, x + 14, S - 34, 20, 6, "#6b4425"); r(k, x + 12, S - 36, 24, 2, "#d9a514");
    },
    function globos(k, x, S, o) {   // casita que se lleva un montón de globos
      var y = S - 14 - Math.round(Math.abs(Math.sin(o.t * 0.5)) * 3);
      r(k, x + 6, y, 18, 12, "#e8b4a0"); tri(k, x + 15, y, 22, 7, "#5a7aa8"); r(k, x + 13, y + 5, 4, 7, "#6b4425"); r(k, x + 20, y + 3, 3, 3, "#ffe066");
      for (var g = 0; g < 34; g++) { var gx = x + 15 + Math.round(Math.cos(g * 2.4) * (g % 9) * 1.6), gy = y - 16 - Math.round(Math.sin(g * 2.4) * (g % 9) * 1.1) - (g % 5);
        linea(k, x + 15, y - 7, gx, gy + 1, "#c9d1d8"); circ(k, gx, gy, 1, ["#e8423f", "#ffd43b", "#4dabf7", "#69db7c", "#cc5de8", "#ff922b"][g % 6]); }
    },
    function tiburon(k, x, S, o) {   // canal con aleta de tiburón
      r(k, x, S - 2, 60, 2, "#5d6577");
      for (var c = 0; c < 60; c++) if (Math.sin(c * 0.5 + o.t * 3) > 0.85) p(k, x + c, S - 3, "#bfe8ff");
      var fx = x + 30 + Math.round(Math.sin(o.t * 0.7) * 22);
      tri(k, fx, S - 3, 8, 7, "#5d6577", "#3a3f5c");
      r(k, x + 2, S - 26, 1, 24, "#8f99a8"); r(k, x + 2, S - 26, 14, 8, "#fff3df"); r(k, x + 4, S - 24, 10, 1, "#e8423f"); r(k, x + 4, S - 21, 7, 1, "#e8423f");
    },
    function corona(k, x, S, o) {   // estatua con corona medio enterrada en la arena
      r(k, x - 4, S - 4, 60, 4, o.tono("#e3c48a")); tri(k, x + 26, S - 2, 56, 6, o.tono("#e8cf96"));
      var v = "#5fb3a0"; r(k, x + 16, S - 18, 16, 14, v); r(k, x + 18, S - 14, 3, 2, "#2f6a5a"); r(k, x + 26, S - 14, 3, 2, "#2f6a5a");
      for (var s = 0; s < 5; s++) tri(k, x + 17 + s * 3.4, S - 18, 3, 5, v);
      r(k, x + 34, S - 30, 3, 26, v); r(k, x + 33, S - 33, 5, 3, "#d9a514");
    },
    function senal(k, x, S, o) {   // reflector que pinta un hueso en las nubes
      r(k, x + 6, S - 10, 10, 10, "#5d6577"); r(k, x + 8, S - 14, 6, 4, "#c9d1d8");
      var ang = Math.sin(o.t * 0.4) * 0.3 - 1.2;
      for (var j = 0; j < 70; j++) ra(k, x + 11 + Math.cos(ang) * j * -0.6, S - 14 - j, 3 + j * 0.25, 1, "#fff6c2", 0.16 * (1 - j / 70));
      var hx = x + 11 + Math.cos(ang) * 70 * -0.6, hy = S - 92;
      if (o.noche || o.tarde) { circ(k, hx, hy, 9, "#fff6c2"); r(k, hx - 6, hy - 1, 12, 3, INK); circ(k, hx - 6, hy - 1, 2, INK); circ(k, hx - 6, hy + 2, 2, INK); circ(k, hx + 6, hy - 1, 2, INK); circ(k, hx + 6, hy + 2, 2, INK); }
    },
    function autoTiempo(k, x, S, o) {   // auto deportivo plateado con dos rastros de fuego
      var y = S + 6;
      for (var f = 0; f < 40; f++) { if (Math.sin(o.t * 10 + f) > -0.2) { p(k, x - f, y + 3, f % 2 ? "#ff922b" : "#ff6b3d"); p(k, x - f, y + 7, f % 2 ? "#ff6b3d" : "#ffe066"); } }
      r(k, x, y, 24, 6, "#c9d1d8"); r(k, x + 4, y - 3, 12, 3, "#8f99a8"); r(k, x + 6, y - 2, 8, 2, "#3a3f5c"); r(k, x, y + 2, 24, 1, "#8f99a8");
      circ(k, x + 5, y + 6, 2, INK); circ(k, x + 19, y + 6, 2, INK); r(k, x - 2, y + 1, 2, 3, "#5d6577");
      if (Math.sin(o.t * 6) > 0.7) for (var z = 0; z < 4; z++) linea(k, x + 12, y - 4, x + 12 + Math.cos(z * 1.6 + o.t) * 8, y - 4 + Math.sin(z * 1.6 + o.t) * 6, "#9fe6f5");
    },
    function alcantarilla(k, x, S, o) {   // un globo rojo junto a la alcantarilla...
      r(k, x + 6, S + 1, 10, 2, "#3a3f5c"); r(k, x + 7, S + 1, 8, 1, INK);
      var gy = S - 22 + Math.round(Math.sin(o.t * 1.3) * 2); linea(k, x + 11, S, x + 11 + Math.sin(o.t) * 2, gy + 4, "#f4f1ea");
      circ(k, x + 11 + Math.round(Math.sin(o.t) * 2), gy, 4, "#e8423f"); p(k, x + 9 + Math.round(Math.sin(o.t) * 2), gy - 2, "#ff9a9a");
    },
    function ruinas(k, x, S, o) {   // edificio destruido con fuego y humo
      r(k, x, S - 30, 30, 30, o.tono("#6b6f85"));
      for (var c = 0; c < 30; c++) rc(k, x + c, S - 30, 1, Math.round(Math.abs(Math.sin(c * 0.7)) * 10 + (c > 18 ? 8 : 0)));
      ventanas(k, x, S - 22, 30, 22, o, 919, 0.4);
      fuego(k, x + 6, S - 22, o, 1); humo(k, x + 9, S - 26, o, 0.3);
      r(k, x + 34, S - 4, 12, 4, "#5d6577"); circ(k, x + 37, S, 2, INK); circ(k, x + 44, S, 2, INK); fuego(k, x + 38, S - 4, o, 2);
    },
    function tornado(k, x, S, o) {   // tornado con una vaca volando
      for (var j = 0; j < 60; j++) { var w = 2 + j * 0.35, cx = x + 20 + Math.sin(j * 0.2 + o.t * 3) * (4 + j * 0.08); ra(k, cx - w, S - j, w * 2, 1, "#8f99a8", 0.5); }
      var vx = x + 20 + Math.cos(o.t * 2) * 16, vy = S - 44 + Math.sin(o.t * 2) * 6;
      r(k, vx, vy, 7, 4, "#ffffff"); r(k, vx + 2, vy + 1, 2, 2, INK); r(k, vx + 6, vy - 1, 3, 3, "#ffffff"); p(k, vx, vy + 4, INK); p(k, vx + 5, vy + 4, INK);
    }
  ];
  function edificioCalle(k, x, S, o, sem) {
    var w = 16 + Math.floor(hash(sem) * 18), h = 14 + Math.floor(hash(sem + 1) * 22), c = ["#b5838d", "#6d6875", "#8d99ae", "#a5a58d", "#b08968", "#7f5539"][sem % 6];
    r(k, x, S - h, w, h, o.tono(c)); r(k, x, S - h, w, 1, o.tono(mezcla(c, "#ffffff", 0.3))); r(k, x + w - 3, S - h, 3, h, o.tono(mezcla(c, INK, 0.25)));
    ventanas(k, x, S - h, w - 3, h - 8, o, sem);
    r(k, x + 3, S - 7, 6, 7, o.tono(mezcla(c, INK, 0.5)));
    if (hash(sem + 2) < 0.3) humo(k, x + w / 2, S - h, o, hash(sem + 3));
    return w;
  }
  var LOTE = 90;
  function cineDibujar(k, o) {
    var W = k.W, H = k.H, S = o.S, i, x;
    cielo(k, o, S);
    // lejos: bicicleta voladora frente a la luna (de noche) y nubes
    nubes(k, o, 4, Math.max(8, S - 100), Math.ceil(W / 60));
    if (o.noche) { var bx = (((o.t * 6) % (W + 60)) + W + 60) % (W + 60) - 30, by = Math.round(S * 0.22) + 6; r(k, bx - 3, by, 7, 1, INK); circ(k, bx - 4, by + 2, 2, INK); circ(k, bx + 4, by + 2, 2, INK); r(k, bx - 1, by - 4, 2, 4, INK); circ(k, bx - 1, by - 6, 1, INK); }
    // horizonte de rascacielos (muy lejos)
    var f1 = 0.2, g1 = rango(o, f1);
    for (var m = Math.floor(g1[0] / 30) * 30; m < g1[1] + 30; m += 30) {
      var q = hash(Math.floor(m / 30) + 77), h = 16 + Math.floor(q * 34), w = 9 + Math.floor(hash(Math.floor(m / 30) + 78) * 10);
      x = col(o, m, f1);
      r(k, x, S - h, w, h, o.tono(o.noche ? "#262b4a" : mezcla("#7c86b0", o.hora.cielo[5], 0.45)));
      if (q > 0.75) { r(k, x + w / 2 - 1, S - h - 10, 2, 10, o.tono("#2a2f52")); p(k, x + w / 2 - 1, S - h - 11, Math.sin(o.t * 3 + m) > 0 ? "#ff5a5a" : "#5a1a2a"); }
      ventanas(k, x, S - h, w, h, o, Math.floor(m / 30), 0.3);
    }
    // piezas del fondo medio
    var f2 = 0.5, g2 = rango(o, f2), PASO = 420;
    for (i = Math.floor(g2[0] / PASO) - 1; i <= Math.floor(g2[1] / PASO) + 1; i++) CINE_MEDIO[((i % CINE_MEDIO.length) + CINE_MEDIO.length) % CINE_MEDIO.length](k, col(o, i * PASO + PASO / 2, f2), S - 6, o);
    // la calle: edificios, faroles y piezas especiales
    var g3 = rango(o);
    for (i = Math.floor(g3[0] / LOTE) - 1; i <= Math.floor(g3[1] / LOTE) + 1; i++) {
      x = col(o, i * LOTE);
      var tipo = ((i % 3) + 3) % 3;
      if (tipo === 1) CINE_CALLE[((Math.floor(i / 3) % CINE_CALLE.length) + CINE_CALLE.length) % CINE_CALLE.length](k, x, S, o);
      else if (tipo === 0) edificioCalle(k, x, S, o, ((i % 997) + 997) % 997 + 3);
      else if (hash(i + 4000) < 0.6) {
        // terreno baldío con escombros y algún auto abandonado
        for (var e2 = 0; e2 < 5; e2++) { var ex = x + 4 + Math.floor(hash(i * 5 + e2) * 26); tri(k, ex, S, 6 + (e2 % 3) * 2, 2 + (e2 % 3), o.tono("#8a8494")); }
        if (hash(i + 4100) < 0.5) { r(k, x + 10, S - 5, 14, 4, o.tono("#6b8f9a")); r(k, x + 13, S - 7, 7, 2, o.tono("#6b8f9a")); circ(k, x + 13, S - 1, 1, INK); circ(k, x + 21, S - 1, 1, INK); }
      }
      // farol
      var fx = x + 30;
      r(k, fx, S - 20, 1, 20, "#3a3f5c"); r(k, fx - 2, S - 21, 4, 2, "#3a3f5c"); p(k, fx - 1, S - 19, o.noche || o.tarde ? "#fff3b0" : "#c9d1d8");
      if (o.noche || o.tarde) for (var c = 0; c < 18; c++) ra(k, fx - c * 0.4, S - 19 + c, c * 0.8 + 2, 1, "#fff3b0", 0.1);
    }
    // banqueta y asfalto
    r(k, 0, S, W, 3, o.tono("#a8a8b8")); r(k, 0, S + 3, W, 1, o.tono("#6d6d80"));
    r(k, 0, S + 4, W, 14, o.tono("#3a3d4f"));
    var off = Math.floor(o.m * CPM) % 16;
    for (x = -off; x < W; x += 16) r(k, x, S + 10, 8, 1, "#ffd43b");
    for (x = 0; x < W; x += 5) { var wx = x + Math.floor(o.m * CPM); if (h2(wx, 2) < 0.06) linea(k, x, S + 5 + (wx % 6), x + 3, S + 7 + (wx % 6), "#25283a"); }
    r(k, 0, S + 18, W, H - S - 18, o.tono("#2b2d3c"));
  }
  function cineZonas(maxM) {
    var N = [["Bulevar del Estreno", "Premiere Boulevard"], ["Barrio del Terror", "Horror Quarter"], ["Avenida de la Ciencia Ficción", "Sci-Fi Avenue"],
      ["Muelle de los Monstruos", "Monster Pier"], ["Calle de los Clásicos", "Classics Street"], ["Zona de Catástrofes", "Disaster Zone"]];
    var z = [];
    for (var i = 0; i * 900 <= maxM + 200; i++) z.push([i * 900 + 40, N[i % N.length][0], N[i % N.length][1]]);
    return z;
  }

  // =====================================================================
  // POKÉMON: en bici por regiones inspiradas en las de los juegos, en orden
  // =====================================================================
  var REGION = 700;
  function techoRojo(k, x, S, o) {   // centro de curación: techo rojo
    r(k, x, S - 18, 28, 18, o.tono("#fff3df")); r(k, x - 1, S - 22, 30, 4, o.tono("#e8423f")); r(k, x, S - 23, 28, 1, o.tono("#c2352f"));
    r(k, x + 10, S - 10, 8, 10, o.noche ? "#ffe066" : "#8fd3ff"); r(k, x + 13, S - 20, 2, 6, "#ffffff"); r(k, x + 11, S - 18, 6, 2, "#ffffff");
    r(k, x + 2, S - 15, 5, 4, o.noche ? "#ffe066" : "#8fd3ff"); r(k, x + 21, S - 15, 5, 4, o.noche ? "#ffe066" : "#8fd3ff");
  }
  function techoAzul(k, x, S, o) {   // tienda: techo azul
    r(k, x, S - 14, 22, 14, o.tono("#fff3df")); r(k, x - 1, S - 17, 24, 3, o.tono("#3b6fd8")); r(k, x + 8, S - 8, 6, 8, o.noche ? "#ffe066" : "#8fd3ff");
    for (var s = 0; s < 6; s++) r(k, x + s * 4, S - 14, 2, 2, o.tono("#3b6fd8"));
  }
  function hierba(k, x, S, w, o) {   // hierba alta que se mece
    for (var i = 0; i < w; i += 2) {
      var mv = Math.round(Math.sin(o.t * 2 + (x + i) * 0.3) * 0.8);
      r(k, x + i, S + 2, 2, 5, o.tono("#2f8f3a")); p(k, x + i + mv, S + 1, o.tono("#3fa84a")); p(k, x + i + 1 + mv, S, o.tono("#5fc85a"));
    }
  }
  function pokebola(k, x, y) { r(k, x, y, 4, 2, "#e8423f"); r(k, x, y + 2, 4, 2, "#ffffff"); r(k, x, y + 2, 4, 1, INK); p(k, x + 1, y + 2, "#ffffff"); }
  function montes(k, o, S, ini, fin, f, alto, colr, sem, nieve) {
    var g = rango(o, f);
    for (var x = 0; x < k.W; x++) {
      var mn = o.m * f + (x - o.vx) / CPM;
      if (x < ini || x >= fin) continue;
      var hh = Math.round(alto * (0.55 + 0.45 * Math.sin(mn * 0.004 + sem) * Math.sin(mn * 0.0017 + sem * 2)));
      r(k, x, S - hh, 1, hh, colr);
      if (nieve && hh > alto * 0.7) r(k, x, S - hh, 1, Math.round((hh - alto * 0.7) * 0.8) + 1, "#f4f8ff");
    }
    return g;
  }
  var REG = [
    { n: "Kanto", en: "Kanto", suelo: "#e3c48a", pasto: "#6cc24a", fondo: function (k, o, S, a, b) {
      montes(k, o, S, a, b, 0.2, 36, o.tono("#8fb0d8"), 1);
      for (var i = -1; i <= 1; i++) {
        var tx = col(o, (Math.floor(o.m * 0.4 / 500) + i) * 500 + 250, 0.4);
        if (tx > a - 40 && tx < b + 40) {
          for (var j = 0; j < 30; j++) { var rx = tx - 18 + j; var hy = 22 - Math.abs(j - 15); r(k, Math.max(a, Math.min(b, rx)), S - 8 - hy, rx >= a && rx < b ? 1 : 0, hy, o.tono("#8a7f70")); }
          var lx = tx + 40; if (lx > a && lx < b) { r(k, lx, S - 44, 8, 44, o.tono("#8a5fb0")); tri(k, lx + 4, S - 44, 12, 8, o.tono("#5f3f8a")); for (var w = 0; w < 5; w++) r(k, lx + 3, S - 40 + w * 8, 2, 3, o.noche ? "#ffe066" : "#3a2a50"); }
        }
      }
    }, arbol: function (k, x, S, o) { arbolRedondo(k, x, S, o.tono("#3f8f3f"), o.tono("#5fae4d"), 11); } },
    { n: "Johto", en: "Johto", suelo: "#d9b47a", pasto: "#7fb84a", fondo: function (k, o, S, a, b) {
      montes(k, o, S, a, b, 0.2, 34, o.tono("#9a9ac0"), 2);
      for (var i = -1; i <= 1; i++) {
        var tx = col(o, (Math.floor(o.m * 0.4 / 520) + i) * 520 + 200, 0.4);
        [[0, "#c98b4c", "#8a5a33"], [70, "#6b5a50", "#3a2a20"]].forEach(function (tw) {
          var px0 = tx + tw[0]; if (px0 < a - 30 || px0 > b + 10) return;
          for (var piso = 0; piso < 5; piso++) { var ww = 22 - piso * 3, yy = S - 10 - piso * 10; r(k, px0 - ww / 2, yy, ww, 8, o.tono(tw[1])); r(k, px0 - ww / 2 - 3, yy - 2, ww + 6, 2, o.tono(tw[2])); }
          r(k, px0, S - 64, 1, 8, o.tono(tw[2]));
        });
        var fx = tx + 130; if (fx > a && fx < b) { r(k, fx, S - 40, 6, 40, "#f4f1ea"); r(k, fx, S - 30, 6, 4, "#e8423f"); r(k, fx - 1, S - 46, 8, 6, "#5d6577"); if (Math.sin(o.t * 2) > 0) for (var c = 0; c < 20; c++) ra(k, fx + 7 + c, S - 44 - c * 0.2, 2, 2, "#fff6c2", 0.4 - c / 50); }
      }
    }, arbol: function (k, x, S, o) { arbolRedondo(k, x, S, o.tono(["#e8742a", "#d9452f", "#f0a32a"][Math.abs(x) % 3]), o.tono("#f6c05a"), 11); } },
    { n: "Hoenn", en: "Hoenn", suelo: "#f0d58c", pasto: "#5fc85a", fondo: function (k, o, S, a, b) {
      r(k, a, S - 12, b - a, 12, o.tono("#2f8fd0"));
      for (var x = a; x < b; x++) if (Math.sin(x * 0.4 + o.t * 2) > 0.9) p(k, x, S - 11 + (x % 9), "#e8fbff");
      for (var i = -1; i <= 1; i++) {
        var vx = col(o, (Math.floor(o.m * 0.3 / 600) + i) * 600 + 300, 0.3);
        if (vx > a - 50 && vx < b + 50) {
          for (var j = 0; j < 44; j++) { var ww = 4 + j * 1.3, yy = S - 12 - 44 + j; for (var c = -ww; c < ww; c++) if (vx + c >= a && vx + c < b) p(k, vx + c, yy, o.tono(j < 4 ? "#c2352f" : "#7a5a4a")); }
          humo(k, vx, S - 58, o, 0.2);
        }
        var bx = col(o, (Math.floor(o.m * 0.3 / 600) + i) * 600 + 80, 0.3) + Math.round(Math.sin(o.t * 0.3) * 6);
        if (bx > a && bx < b) { r(k, bx - 5, S - 13, 10, 2, "#fff3df"); linea(k, bx, S - 14, bx, S - 24, "#5a3a1c"); tri(k, bx + 3, S - 14, 8, 10, "#ffffff"); }
      }
    }, arbol: function (k, x, S, o) { palmera(k, x, S, o.t, x); } },
    { n: "Sinnoh", en: "Sinnoh", suelo: "#dfe8f4", pasto: "#7fb07a", fondo: function (k, o, S, a, b) {
      montes(k, o, S, a, b, 0.15, 70, o.tono("#7a86a8"), 3, true);
      for (var i = -1; i <= 1; i++) {
        var px0 = col(o, (Math.floor(o.m * 0.15 / 700) + i) * 700 + 350, 0.15);
        if (px0 > a - 70 && px0 < b + 70) {
          // el monte más alto de la región, nevado, con columnas en la cima
          for (var j = 0; j < 78; j++) {
            var ww = Math.round(4 + j * 0.8), yy = S - 78 + j;
            for (var c0 = -ww; c0 < ww; c0++) { var xx = px0 + c0; if (xx >= a && xx < b) p(k, xx, yy, j < 16 ? (c0 > ww * 0.3 ? "#d6deea" : "#f4f8ff") : o.tono(c0 > ww * 0.3 ? "#5f6a8a" : "#7a86a8")); }
          }
          for (var c = 0; c < 5; c++) { var cx = px0 - 10 + c * 5; if (cx > a && cx < b) r(k, cx, S - 90 + (c % 2) * 3, 2, 12 - (c % 2) * 3, "#e9eef5"); }
        }
      }
      for (var s = 0; s < 40; s++) { var sx = (((hash(s + 3000) * (b - a) + o.t * 4 + Math.sin(o.t + s) * 6) % (b - a)) + (b - a)) % (b - a) + a, sy = (hash(s + 3100) * S + o.t * 10) % S; p(k, sx, sy, "#ffffff"); }
    }, arbol: function (k, x, S, o) { pino(k, x, S, o.tono("#2f6a4e"), o.tono("#f4f8ff"), 16); } },
    { n: "Teselia", en: "Unova", suelo: "#b9b9c9", pasto: "#6cb85a", fondo: function (k, o, S, a, b) {
      var g = rango(o, 0.25);
      for (var m = Math.floor(g[0] / 26) * 26; m < g[1] + 26; m += 26) {
        var x = col(o, m, 0.25), h = 30 + Math.floor(hash(Math.floor(m / 26) + 5000) * 50), w = 12;
        if (x + w < a || x > b) continue;
        var x0 = Math.max(a, x), x1 = Math.min(b, x + w);
        r(k, x0, S - h, x1 - x0, h, o.tono("#6f7fa8")); ventanas(k, x0, S - h, x1 - x0, h, o, m, 0.35);
      }
      for (var i = -1; i <= 1; i++) {
        var px0 = col(o, (Math.floor(o.m * 0.5 / 600) + i) * 600 + 120, 0.5);
        if (px0 > a - 140 && px0 < b + 20) {
          for (var c = 0; c < 140; c++) { var xx = px0 + c; if (xx < a || xx >= b) continue; r(k, xx, S - 18, 1, 3, "#e8423f"); var cab = Math.round(Math.abs(Math.sin((c - 70) / 70 * 1.57)) * 22); p(k, xx, S - 18 - (c < 70 ? 22 - cab : cab), "#c9d1d8"); }
          [px0 + 20, px0 + 120].forEach(function (tx) { if (tx > a && tx < b) r(k, tx, S - 44, 3, 44, "#c2352f"); });
        }
        var fw = col(o, (Math.floor(o.m * 0.5 / 600) + i) * 600 + 420, 0.5);
        if (fw > a + 20 && fw < b - 20) { for (var e = 0; e < 6.28; e += 0.08) p(k, fw + Math.cos(e) * 18, S - 26 + Math.sin(e) * 18, "#e9eef5");
          for (var cab2 = 0; cab2 < 8; cab2++) { var an = o.t * 0.3 + cab2 * 0.785; linea(k, fw, S - 26, fw + Math.cos(an) * 18, S - 26 + Math.sin(an) * 18, "#c9d1d8"); r(k, fw + Math.cos(an) * 18 - 1, S - 25 + Math.sin(an) * 18, 3, 3, ["#e8423f", "#ffd43b", "#4dabf7", "#69db7c"][cab2 % 4]); }
          r(k, fw - 1, S - 26, 2, 26, "#5d6577"); }
      }
    }, arbol: function (k, x, S, o) { r(k, x, S - 16, 1, 16, "#3a3f5c"); r(k, x - 2, S - 17, 5, 2, "#3a3f5c"); p(k, x, S - 15, o.noche ? "#fff3b0" : "#c9d1d8"); } },
    { n: "Kalos", en: "Kalos", suelo: "#e8d6b0", pasto: "#7fc860", fondo: function (k, o, S, a, b) {
      montes(k, o, S, a, b, 0.2, 24, o.tono("#a7b8d8"), 6);
      for (var i = -1; i <= 1; i++) {
        var tx = col(o, (Math.floor(o.m * 0.35 / 650) + i) * 650 + 320, 0.35);
        if (tx > a - 20 && tx < b + 20) {
          for (var j = 0; j < 70; j++) { var w = Math.round(j < 12 ? 10 - j * 0.4 : j < 40 ? 6 - (j - 12) * 0.12 : Math.max(1, 3 - (j - 40) * 0.07)); if (tx - w >= a && tx + w < b) { p(k, tx - w, S - j, o.tono("#9a9fb8")); p(k, tx + w, S - j, o.tono("#9a9fb8")); if (j % 4 === 0) linea(k, tx - w, S - j, tx + w, S - j - 2, o.tono("#b8bdd0")); } }
          var luz = 0.5 + 0.5 * Math.sin(o.t * 2); circ(k, tx, S - 74, 3, mezcla("#ffe066", "#ff9ad5", luz));
        }
        var cx = tx - 120; if (cx > a && cx < b - 40) { r(k, cx, S - 22, 40, 22, o.tono("#f4f1ea")); for (var tt = 0; tt < 5; tt++) tri(k, cx + 4 + tt * 8, S - 22, 7, 7, o.tono("#5a6e9a")); for (var v = 0; v < 6; v++) r(k, cx + 3 + v * 6, S - 16, 3, 5, o.noche ? "#ffe066" : "#8fb0d8"); }
      }
      for (var x = a; x < b; x++) { var fl = h2(x + Math.floor(o.m * CPM * 0.6), 11); if (fl < 0.4) p(k, x, S - 2 - (fl * 10 | 0) % 3, ["#ff6b9a", "#ffd43b", "#cc5de8", "#ffffff"][(fl * 100 | 0) % 4]); }
    }, arbol: function (k, x, S, o) { r(k, x - 3, S - 6, 8, 6, o.tono("#3f8f3f")); for (var f = 0; f < 4; f++) p(k, x - 2 + f * 2, S - 5 + (f % 2), "#ff6b9a"); } },
    { n: "Alola", en: "Alola", suelo: "#f4e0a0", pasto: "#4fc85a", fondo: function (k, o, S, a, b) {
      r(k, a, S - 14, b - a, 14, o.tono("#1fa8d8"));
      for (var x = a; x < b; x++) if (Math.sin(x * 0.35 + o.t * 2.4) > 0.88) p(k, x, S - 13 + (x % 11), "#e8fbff");
      for (var i = -1; i <= 1; i++) {
        var ix = col(o, (Math.floor(o.m * 0.3 / 500) + i) * 500 + 250, 0.3);
        for (var c = -30; c <= 30; c++) { if (ix + c < a || ix + c >= b) continue; var hh = Math.round(16 * Math.cos(c / 30 * 1.5)); r(k, ix + c, S - 14 - hh, 1, hh, o.tono("#3f9a4a")); if (Math.abs(c) < 6) r(k, ix + c, S - 14 - hh - (6 - Math.abs(c)), 1, 6 - Math.abs(c), o.tono("#7a5a4a")); }
        if (ix > a && ix < b) palmera(k, ix + 14, S - 14 - 10, o.t, ix);
      }
    }, arbol: function (k, x, S, o) { palmera(k, x, S, o.t, x); if (Math.abs(x) % 3 === 0) { r(k, x + 6, S - 3, 3, 3, "#e8423f"); p(k, x + 7, S - 4, "#ffd43b"); } } },
    { n: "Galar", en: "Galar", suelo: "#cfc4a8", pasto: "#5fae4d", fondo: function (k, o, S, a, b) {
      montes(k, o, S, a, b, 0.2, 26, o.tono("#7fae6a"), 8);
      for (var i = -1; i <= 1; i++) {
        var sx = col(o, (Math.floor(o.m * 0.4 / 600) + i) * 600 + 150, 0.4);
        if (sx > a - 40 && sx < b) { var x0 = Math.max(a, sx - 30), x1 = Math.min(b, sx + 30); r(k, x0, S - 24, x1 - x0, 24, o.tono("#c9d1d8")); r(k, x0, S - 26, x1 - x0, 2, o.tono("#e8423f")); r(k, x0, S - 16, x1 - x0, 2, o.tono("#3b6fd8"));
          [sx - 26, sx + 24].forEach(function (lx) { if (lx > a && lx < b) { r(k, lx, S - 40, 2, 16, "#5d6577"); r(k, lx - 2, S - 42, 6, 3, o.noche ? "#fffbe0" : "#e9eef5"); } }); }
        var ct = sx + 120;
        if (ct > a && ct < b - 10) { r(k, ct, S - 56, 8, 56, o.tono("#b8a888")); tri(k, ct + 4, S - 56, 10, 10, o.tono("#5a6e5a")); circ(k, ct + 4, S - 46, 3, "#f4f1ea"); p(k, ct + 4, S - 48, INK); p(k, ct + 5, S - 46, INK); r(k, ct - 20, S - 30, 20, 30, o.tono("#a89878")); for (var al = 0; al < 5; al++) r(k, ct - 20 + al * 4, S - 32, 2, 2, o.tono("#a89878")); }
      }
      for (var x = a; x < b; x++) { var mn = Math.floor(o.m * CPM * 0.6) + x; if (h2(Math.floor(mn / 4), 21) < 0.08) { r(k, x, S - 4, 4, 3, "#f4f1ea"); p(k, x + 4, S - 4, "#3a3f5c"); } }
    }, arbol: function (k, x, S, o) { r(k, x - 6, S - 4, 14, 4, o.tono("#9a9080")); for (var s = 0; s < 14; s += 3) r(k, x - 6 + s, S - 4, 1, 4, o.tono("#7a7060")); } },
    { n: "Paldea", en: "Paldea", suelo: "#e6c48a", pasto: "#a8b84a", fondo: function (k, o, S, a, b) {
      montes(k, o, S, a, b, 0.15, 30, o.tono("#c9a87a"), 9);
      for (var i = -1; i <= 1; i++) {
        var cr = col(o, (Math.floor(o.m * 0.15 / 800) + i) * 800 + 400, 0.15);
        // la montaña del gran cráter en medio de la región
        for (var c = -70; c <= 70; c++) {
          var xx = cr + c; if (xx < a || xx >= b) continue;
          var hh = Math.round(Math.min(38, 38 * (70 - Math.abs(c)) / 26));
          r(k, xx, S - hh, 1, hh, o.tono(c > 20 ? "#a88a5a" : "#b89a6a"));
          if (Math.abs(c) < 44) { var d = Math.round(7 * Math.sqrt(1 - Math.pow(c / 44, 2))); r(k, xx, S - 38, 1, d, "#3a2a50"); if (Math.abs(c) > 40) p(k, xx, S - 39, o.tono("#c9aa7a")); }
        }
        var ac = col(o, (Math.floor(o.m * 0.4 / 600) + i) * 600 + 300, 0.4);
        if (ac > a - 30 && ac < b + 30) {
          r(k, Math.max(a, ac - 26), S - 26, Math.min(b, ac + 26) - Math.max(a, ac - 26), 26, o.tono("#f4ead8"));
          if (ac > a + 8 && ac < b - 8) { circ(k, ac, S - 30, 8, o.tono("#e8742a")); r(k, ac - 2, S - 56, 4, 18, o.tono("#f4ead8")); tri(k, ac, S - 56, 8, 6, o.tono("#e8742a")); circ(k, ac, S - 48, 1, "#ffd43b"); }
          for (var v = 0; v < 8; v++) { var vx = ac - 24 + v * 6; if (vx > a && vx < b) r(k, vx, S - 20, 3, 6, o.noche ? "#ffe066" : "#8fb0d8"); }
        }
        var mo = ac + 150;
        if (mo > a + 8 && mo < b - 8) { r(k, mo - 2, S - 26, 5, 26, o.tono("#f4ead8")); var an = o.t * 1.2; for (var as = 0; as < 4; as++) linea(k, mo, S - 26, mo + Math.cos(an + as * 1.57) * 12, S - 26 + Math.sin(an + as * 1.57) * 12, "#8a5a33"); }
      }
    }, arbol: function (k, x, S, o) { r(k, x, S - 5, 2, 5, "#7a5a3a"); circ(k, x + 1, S - 8, 4, o.tono("#8a9a4a")); } }
  ];
  function pokeDibujar(k, o) {
    var W = k.W, H = k.H, S = o.S, rg = rango(o), i, x;
    cielo(k, o, S - 6);
    nubes(k, o, 4, Math.max(8, S - 80), Math.ceil(W / 50));
    pajaros(k, o, 8, S - 70);
    for (i = Math.floor(rg[0] / REGION); i <= Math.floor(rg[1] / REGION); i++) {
      var R = REG[((i % REG.length) + REG.length) % REG.length], x0 = col(o, i * REGION), x1 = col(o, (i + 1) * REGION);
      var a = Math.max(0, x0), b = Math.min(W, x1);
      if (b <= a) continue;
      R.fondo(k, o, S, a, b);
      // terreno: pasto y camino
      r(k, a, S, b - a, 16, o.tono(R.pasto)); r(k, a, S + 4, b - a, 8, o.tono(R.suelo));
      r(k, a, S + 4, b - a, 1, o.tono(mezcla(R.suelo, INK, 0.15))); r(k, a, S + 16, b - a, H - S - 16, o.tono(mezcla(R.pasto, INK, 0.35)));
      for (x = a; x < b; x += 2) { var wx = x + Math.floor(o.m * CPM); if (h2(wx, 5) < 0.12) p(k, x, S + 5 + (wx % 6), o.tono(mezcla(R.suelo, INK, 0.12))); }
      // pueblo al empezar la región: centro de curación y tienda
      techoRojo(k, x0 + 16, S, o); techoAzul(k, x0 + 50, S, o);
      // árboles, hierba alta y alguna pokébola tirada
      for (var mm = i * REGION + 110; mm < (i + 1) * REGION - 30; mm += 26) {
        var tx = col(o, mm), q = h2(mm, i);
        if (tx < -30 || tx > W + 30) continue;
        if (q < 0.45) R.arbol(k, tx, S, o);
        else if (q < 0.7) hierba(k, tx, S + 10, 16, o);
        else if (q < 0.74) pokebola(k, tx, S + 11);
        else { r(k, tx, S - 4, 1, 5, "#8a5a33"); r(k, tx + 4, S - 4, 1, 5, "#8a5a33"); r(k, tx, S - 3, 5, 1, "#c98b4c"); }
      }
      // arco de entrada a la región
      r(k, x0 - 1, S - 30, 3, 30, o.tono("#8a5a33")); r(k, x0 - 4, S - 32, 9, 3, o.tono("#6b4425"));
    }
  }
  function pokeZonas(maxM) {
    var z = [];
    for (var i = 0; i * REGION <= maxM + 200; i++) { var R = REG[i % REG.length]; z.push([i * REGION + 40, R.n, R.en]); }
    return z;
  }

  // ---------- lo que usa game.js ----------
  var TEMAS = {
    // veh: vehículo; escala: px por píxel del dibujo (pantalla grande, celular); alto: px entre el suelo y la parte de abajo del vehículo;
    // subir: cuánto más arriba de la caja de la consigna queda el suelo
    geografia: { veh: "avion", escala: [3, 2], alto: [130, 90], subir: [120, 70], zonas: geoZonas, dibujar: geoDibujar, centro: true,
      curva: function (W, dx) { var R = Math.max(W * 2.4, 520); return Math.abs(dx) >= R ? R : R - Math.sqrt(R * R - dx * dx); } },
    deportes: { veh: "corre", escala: [4, 3], alto: [-36, -28], zonas: depZonas, dibujar: depDibujar },
    cine: { veh: "auto", escala: [3, 2], alto: [-44, -30], zonas: cineZonas, dibujar: cineDibujar },
    pokemon: { veh: "bici", escala: [3, 2], alto: [-36, -26], zonas: pokeZonas, dibujar: pokeDibujar }
  };
  function dibujar(cat, cv, o) {
    var T = TEMAS[cat];
    if (!T) return;
    var k = capa(cv, o.W, o.H);
    o.cam = o.m * CPM;
    T.dibujar(k, o);
    k.c.putImageData(k.img, 0, 0);
  }
  root.Viajes = { CPM: CPM, tiene: function (cat) { return !!TEMAS[cat]; }, tema: function (cat) { return TEMAS[cat]; }, dibujar: dibujar };
})(typeof window !== "undefined" ? window : globalThis);
