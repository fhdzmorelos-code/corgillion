// Viajes: en Geografía, Deportes, Cine y series y Pokémon la partida no sube, avanza.
// Cada categoría tiene su mundo en pixel art que se dibuja cuadro por cuadro en un lienzo de baja resolución
// (cada punto = 4 px). El vehículo se queda quieto en la pantalla y el mundo pasa por detrás.
(function (root) {
  "use strict";
  var INK = "#1b1f3b";
  var CPM = 0.4;   // puntos del lienzo por metro recorrido (1.6 px por metro)

  // ---------- dibujo básico ----------
  // Todo se dibuja en "puntos" del lienzo (4 px de pantalla), pero el lienzo tiene el doble de resolución (Z = 2):
  // las figuras grandes quedan igual de pixeladas y los detalles finos (estrellas, hilos, ojos, brillos) usan medio punto.
  var Z = 2;
  var RGB = {}, PACK = {}, MEZ = {};
  function rgb(h) { return RGB[h] || (RGB[h] = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]); }
  function pack(h) {
    var v = PACK[h];
    if (v === undefined) { var q = rgb(h); v = PACK[h] = ((255 << 24) | (q[2] << 16) | (q[1] << 8) | q[0]) >>> 0; }
    return v;
  }
  function mezcla(a, b, k) {
    var key = a + b + Math.round(k * 64), o = MEZ[key];
    if (o) return o;
    var p = rgb(a), q = rgb(b);
    o = "#";
    for (var i = 0; i < 3; i++) { var v = Math.round(p[i] + (q[i] - p[i]) * Math.round(k * 64) / 64); o += (v < 16 ? "0" : "") + v.toString(16); }
    return (MEZ[key] = o);
  }
  function mixp(a, b, t) {
    var p = rgb(a), q = rgb(b);
    return ((255 << 24) | (Math.round(p[2] + (q[2] - p[2]) * t) << 16) | (Math.round(p[1] + (q[1] - p[1]) * t) << 8) | Math.round(p[0] + (q[0] - p[0]) * t)) >>> 0;
  }
  function capa(cv, W, H) {
    var k = cv._vj;
    if (!k || k.W !== W || k.H !== H) {
      cv.width = W * Z; cv.height = H * Z;
      var c = cv.getContext("2d"), img = c.createImageData(W * Z, H * Z);
      k = cv._vj = { W: W, H: H, FW: W * Z, FH: H * Z, c: c, img: img, d: new Uint32Array(img.data.buffer), memo: {}, luces: [] };
    }
    return k;
  }
  // rectángulo en puntos finos (fin exclusivo) con un color ya empacado
  function fr(k, x0, y0, x1, y1, v) {
    if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 > k.FW) x1 = k.FW; if (y1 > k.FH) y1 = k.FH;
    for (var y = y0; y < y1; y++) { var o = y * k.FW; for (var x = x0; x < x1; x++) k.d[o + x] = v; }
  }
  function fra(k, x0, y0, x1, y1, c, al) {
    if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 > k.FW) x1 = k.FW; if (y1 > k.FH) y1 = k.FH;
    var q = rgb(c);
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
      var i = y * k.FW + x, v = k.d[i], r0 = v & 255, g0 = (v >>> 8) & 255, b0 = (v >>> 16) & 255;
      k.d[i] = ((255 << 24) | (Math.round(b0 + (q[2] - b0) * al) << 16) | (Math.round(g0 + (q[1] - g0) * al) << 8) | Math.round(r0 + (q[0] - r0) * al)) >>> 0;
    }
  }
  function r(k, x, y, w, h, c) {
    if (!(w > 0) || !(h > 0)) return;
    fr(k, Math.round(x * Z), Math.round(y * Z), Math.round((x + w) * Z), Math.round((y + h) * Z), pack(c));
  }
  function p(k, x, y, c) { r(k, x, y, 1, 1, c); }
  function ra(k, x, y, w, h, c, al) {
    if (al >= 1) return r(k, x, y, w, h, c);
    if (al <= 0.01 || !(w > 0) || !(h > 0)) return;
    fra(k, Math.round(x * Z), Math.round(y * Z), Math.round((x + w) * Z), Math.round((y + h) * Z), c, al);
  }
  function pa(k, x, y, c, al) { ra(k, x, y, 1, 1, c, al); }
  // medio punto: para detalles finos
  function d1(k, x, y, c, al) {
    var fx = Math.round(x * Z), fy = Math.round(y * Z);
    if (fx < 0 || fy < 0 || fx >= k.FW || fy >= k.FH) return;
    if (al === undefined || al >= 1) k.d[fy * k.FW + fx] = pack(c); else fra(k, fx, fy, fx + 1, fy + 1, c, al);
  }
  // vuelve a pintar el cielo encima (para bordes rotos o mordidos)
  function rc(k, x, y, w, h) {
    var x0 = Math.max(0, Math.round(x * Z)), y0 = Math.max(0, Math.round(y * Z)), x1 = Math.min(k.FW, Math.round((x + w) * Z)), y1 = Math.min(k.FH, Math.round((y + h) * Z));
    for (var yy = y0; yy < y1; yy++) { var v = k.filas[yy], o = yy * k.FW; for (var xx = x0; xx < x1; xx++) k.d[o + xx] = v; }
  }
  // línea gruesa (un punto) que se ve lisa porque avanza de medio en medio punto
  function linea(k, x0, y0, x1, y1, c) {
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 0.5) * Z, v = pack(c);
    for (var i = 0; i <= n; i++) {
      var fx = Math.round((x0 + (x1 - x0) * i / n) * Z), fy = Math.round((y0 + (y1 - y0) * i / n) * Z);
      fr(k, fx, fy, fx + Z, fy + Z, v);
    }
  }
  // hilo: línea de medio punto (cuerdas, redes, antenas, cables)
  function hilo(k, x0, y0, x1, y1, c, al) {
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 0.5) * Z;
    for (var i = 0; i <= n; i++) d1(k, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, al);
  }
  function disco(k, fcx, fcy, FR, v) {
    var y0 = Math.ceil(fcy - FR), y1 = Math.floor(fcy + FR);
    for (var y = y0; y <= y1; y++) {
      var dy = y + 0.5 - fcy, w = FR * FR - dy * dy;
      if (w < 0) continue;
      w = Math.sqrt(w);
      fr(k, Math.round(fcx - w), y, Math.round(fcx + w), y + 1, v);
    }
  }
  function circ(k, cx, cy, R, c, borde) {
    var fcx = (cx + 0.5) * Z, fcy = (cy + 0.5) * Z, FR = (R + 0.5) * Z;
    if (borde) { disco(k, fcx, fcy, FR, pack(borde)); FR -= Z * 0.6; }
    disco(k, fcx, fcy, FR, pack(c));
  }
  // círculo transparente
  function circa(k, cx, cy, R, c, al) {
    var fcx = (cx + 0.5) * Z, fcy = (cy + 0.5) * Z, FR = (R + 0.5) * Z, y0 = Math.ceil(fcy - FR), y1 = Math.floor(fcy + FR);
    for (var y = y0; y <= y1; y++) {
      var dy = y + 0.5 - fcy, w = FR * FR - dy * dy;
      if (w < 0) continue;
      w = Math.sqrt(w);
      fra(k, Math.round(fcx - w), y, Math.round(fcx + w), y + 1, c, al);
    }
  }
  // triángulo con la base abajo: centro x, base en y, ancho de la base, alto
  function tri(k, cx, base, ancho, alto, c, sombra) {
    var FA = Math.max(1, Math.round(alto * Z)), fb = Math.round(base * Z), fcx = Math.round(cx * Z), v = pack(c), vs = sombra ? pack(sombra) : 0;
    for (var j = 0; j < FA; j++) {
      var w = Math.max(1, Math.round(ancho * Z * (j + 1) / FA / 2)), y = fb - FA + j;
      fr(k, fcx - w, y, fcx + w, y + 1, v);
      if (sombra) fr(k, fcx, y, fcx + w, y + 1, vs);
    }
  }
  // degradado de arriba hacia abajo
  function grad(k, x, y, w, h, c0, c1) {
    var x0 = Math.round(x * Z), x1 = Math.round((x + w) * Z), y0 = Math.round(y * Z), y1 = Math.round((y + h) * Z), n = Math.max(1, y1 - y0 - 1);
    for (var fy = y0; fy < y1; fy++) fr(k, x0, fy, x1, fy + 1, mixp(c0, c1, (fy - y0) / n));
  }
  // bloque con volumen: degradado, filo de luz arriba y a la izquierda y sombra del lado derecho
  function caja(k, x, y, w, h, c, lado) {
    grad(k, x, y, w, h, mezcla(c, "#ffffff", 0.1), mezcla(c, INK, 0.28));
    var x0 = Math.round(x * Z), y0 = Math.round(y * Z), x1 = Math.round((x + w) * Z), y1 = Math.round((y + h) * Z);
    fr(k, x0, y0, x1, y0 + 1, pack(mezcla(c, "#ffffff", 0.35)));
    fr(k, x0, y0 + 1, x0 + 1, y1, pack(mezcla(c, "#ffffff", 0.18)));
    if (lado !== false && w > 3) { var sw = Math.max(Z, Math.round(w * 0.2 * Z)); fra(k, x1 - sw, y0 + 1, x1, y1, INK, 0.22); }
  }
  // sombra suave en el suelo
  function sombraSuelo(k, cx, y, w, al) {
    for (var j = 0; j < 3; j++) ra(k, cx - w / 2 + j * w * 0.12, y + j * 0.5, w - j * w * 0.24, 0.5, INK, (al || 0.3) * (1 - j * 0.25));
  }
  // dibujo de puntos finos a partir de filas de letras (cada letra = medio punto); x, y = esquina de arriba a la izquierda
  function sprite(k, x, y, filas, pal, voltear) {
    var fx0 = Math.round(x * Z), fy0 = Math.round(y * Z), n = filas.length;
    for (var j = 0; j < n; j++) {
      var f = filas[j], L = f.length, fy = fy0 + j;
      if (fy < 0 || fy >= k.FH) continue;
      for (var i = 0; i < L; i++) {
        var ch = f.charAt(voltear ? L - 1 - i : i);
        if (ch === "." || ch === " ") continue;
        var c = pal[ch];
        if (!c) continue;
        var fx = fx0 + i;
        if (fx < 0 || fx >= k.FW) continue;
        k.d[fy * k.FW + fx] = pack(c);
      }
    }
  }
  // luces: se juntan mientras se dibuja y al final se suman como un resplandor (los focos, ventanas y neones brillan)
  function luz(k, x, y, R, c, al) { if (k.luces.length < 260) k.luces.push([(x + 0.5) * Z, (y + 0.5) * Z, R * Z, c, al]); }
  // dibuja algo más grande (s veces), con su punto (x, y) fijo en la pantalla
  function escalado(s, fn) { var z0 = Z; Z = z0 * s; try { fn(); } finally { Z = z0; } }
  function brillos(k) {
    var L = k.luces, d = k.d, FW = k.FW, FH = k.FH;
    for (var n = 0; n < L.length; n++) {
      var l = L[n], fcx = l[0], fcy = l[1], FR = l[2], q = rgb(l[3]), al = l[4];
      var y0 = Math.max(0, Math.floor(fcy - FR)), y1 = Math.min(FH - 1, Math.ceil(fcy + FR)), x0 = Math.max(0, Math.floor(fcx - FR)), x1 = Math.min(FW - 1, Math.ceil(fcx + FR)), R2 = FR * FR;
      for (var y = y0; y <= y1; y++) {
        var dy = y - fcy, o = y * FW;
        for (var x = x0; x <= x1; x++) {
          var dx = x - fcx, t = 1 - (dx * dx + dy * dy) / R2;
          if (t <= 0) continue;
          t = t * t * al;
          var v = d[o + x], cr = (v & 255) + q[0] * t, cg = ((v >>> 8) & 255) + q[1] * t, cb = ((v >>> 16) & 255) + q[2] * t;
          d[o + x] = ((255 << 24) | ((cb > 255 ? 255 : cb) << 16) | ((cg > 255 ? 255 : cg) << 8) | (cr > 255 ? 255 : cr)) >>> 0;
        }
      }
    }
    k.luces = [];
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
      for (var y = 0; y < k.FH; y++) {
        var f = Math.min(1, y / Z / Math.max(1, hasta)) * (n - 1), i = Math.min(n - 2, Math.floor(f));
        filas.push(mixp(C[i], C[i + 1], f - i));
      }
    }
    k.filas = filas;
    for (var yy = 0; yy < k.FH; yy++) {
      var v = filas[yy], o2 = yy * k.FW;
      for (var xx = 0; xx < k.FW; xx++) k.d[o2 + xx] = v;
    }
    if (o.noche) {
      var est = k.memo.est;
      if (!est) {
        est = k.memo.est = [];
        for (var e = 0; e < k.W * hasta / 22; e++) est.push([hash(e * 3 + 1) * k.W, hash(e * 3 + 2) * hasta, hash(e * 3 + 3) * 6.28, hash(e * 5 + 7)]);
      }
      est.forEach(function (s) {
        var b = 0.5 + 0.5 * Math.sin(o.t * (1 + s[2] * 0.3) + s[2]), al = (0.25 + b * b * 0.75) * (1 - s[1] / hasta * 0.6);
        d1(k, s[0], s[1], s[3] < 0.15 ? "#ffe9c4" : s[3] < 0.3 ? "#cfe0ff" : "#ffffff", al);
        if (s[3] > 0.93) { d1(k, s[0] - 0.5, s[1], "#ffffff", al * 0.5); d1(k, s[0] + 0.5, s[1], "#ffffff", al * 0.5); d1(k, s[0], s[1] - 0.5, "#ffffff", al * 0.5); d1(k, s[0], s[1] + 0.5, "#ffffff", al * 0.5); }
      });
      // estrella fugaz de vez en cuando
      var ciclo = (o.t % 9) / 9;
      if (ciclo < 0.12) {
        var fx = k.W * (0.15 + hash(Math.floor(o.t / 9)) * 0.6) + ciclo * 260, fy = hasta * 0.1 + ciclo * 90;
        for (var tr = 0; tr < 16; tr++) d1(k, fx - tr * 0.9, fy - tr * 0.32, "#ffffff", (1 - tr / 16) * (1 - ciclo / 0.12));
      }
    }
    // sol o luna
    var L = o.luna || {}, ax = L.x != null ? L.x : Math.round(k.W * 0.84), ay = L.y != null ? L.y : Math.round(hasta * 0.22) + 4, R = L.R || 5, sol = o.hora.sol;
    if (o.noche) {
      luz(k, ax, ay, R * 4, "#4a5a9a", 0.35); luz(k, ax, ay, R * 2, "#fff6d0", 0.25);
      circ(k, ax, ay, R, sol[0]);
      if (L.llena) {
        circa(k, ax + R * 0.3, ay + R * 0.25, R * 0.75, "#d9d2b0", 0.35);
        [[-0.4, -0.3, 0.22], [0.35, 0.3, 0.18], [-0.1, 0.45, 0.13], [0.45, -0.35, 0.1], [-0.55, 0.2, 0.1]].forEach(function (c) { circa(k, ax + c[0] * R, ay + c[1] * R, Math.max(0.6, c[2] * R), "#b9b294", 0.55); });
      } else circ(k, ax + 2, ay - 1, R - 1, o.hora.cielo[1]);
    } else {
      luz(k, ax, ay, R * 4, sol[1], 0.35);
      circ(k, ax, ay, R, sol[0]); circa(k, ax - 1, ay - 1, R * 0.55, sol[1], 0.8);
    }
  }
  // nube esponjosa: se arma una vez (máscara en puntos finos) y luego solo se pega con el color del momento
  var NUBES = {};
  function mascaraNube(w, sem) {
    var key = w + "-" + sem;
    if (NUBES[key]) return NUBES[key];
    var FW = w * Z, FH = 12 * Z, m = new Uint8Array(FW * FH), bolas = [], n = Math.max(3, Math.round(w / 5)), i, x, y;
    for (i = 0; i < n; i++) {
      var t = (i + 0.5) / n, R = (2.4 + Math.sin(t * Math.PI) * 3.2 + hash(sem * 13 + i) * 1.3) * Z;
      bolas.push([Z * 2.5 + t * (FW - Z * 5), FH - R - 0.2 * Z + Math.min(R * 0.55, 1.6 * Z), R]);
    }
    var x0 = bolas[0][0], x1 = bolas[n - 1][0];
    for (y = 0; y < FH; y++) for (x = 0; x < FW; x++) {
      var dentro = 0, luz2 = 0;
      for (i = 0; i < n; i++) {
        var b = bolas[i], dx = x - b[0], dy = y - b[1], d2 = dx * dx + dy * dy;
        if (d2 <= b[2] * b[2]) { dentro = 1; if (dy < -b[2] * 0.35 && dx < b[2] * 0.3) luz2 = 1; }
      }
      if (y >= FH - 2.2 * Z && x >= x0 && x <= x1) dentro = 1;
      if (!dentro) continue;
      m[y * FW + x] = y >= FH - 1 * Z ? 3 : y >= FH - 2 * Z ? 2 : luz2 ? 4 : 1;
    }
    return (NUBES[key] = { w: FW, h: FH, m: m });
  }
  function nube(k, x, y, w, nb, al, sem) {
    var M = mascaraNube(w, sem || 0), fx0 = Math.round(x * Z), fy0 = Math.round((y - 8) * Z), cols = [null, rgb(nb[0]), rgb(nb[1]), rgb(nb[2]), rgb(mezcla(nb[0], "#ffffff", 0.6))];
    for (var j = 0; j < M.h; j++) {
      var fy = fy0 + j;
      if (fy < 0 || fy >= k.FH) continue;
      for (var i = 0; i < M.w; i++) {
        var t = M.m[j * M.w + i], fx = fx0 + i;
        if (!t || fx < 0 || fx >= k.FW) continue;
        var q = cols[t], id = fy * k.FW + fx, v = k.d[id], r0 = v & 255, g0 = (v >>> 8) & 255, b0 = (v >>> 16) & 255;
        k.d[id] = ((255 << 24) | (Math.round(b0 + (q[2] - b0) * al) << 16) | (Math.round(g0 + (q[1] - g0) * al) << 8) | Math.round(r0 + (q[0] - r0) * al)) >>> 0;
      }
    }
  }
  function nubes(k, o, y0, y1, cuantas, lento) {
    var nb = o.hora.nube;
    for (var i = 0; i < cuantas; i++) {
      var w = 14 + Math.floor(hash(i * 7 + 11) * 24), y = Math.round(y0 + hash(i * 7 + 12) * (y1 - y0));
      var vel = 0.6 + hash(i * 7 + 13) * 1.5, anch = k.W + 70;
      var x = (((hash(i * 7 + 14) * anch - o.cam * (lento || 0.15) - o.t * vel) % anch) + anch) % anch - 35;
      nube(k, x, y, w, nb, o.noche ? 0.6 : 0.94, i);
    }
  }
  function pajaros(k, o, y0, y1) {
    if (o.noche) return;
    for (var i = 0; i < 5; i++) {
      var anch = k.W + 80, x = (((hash(i + 900) * anch + o.t * (5 + i)) % anch) + anch) % anch - 40, y = y0 + hash(i + 901) * (y1 - y0) + Math.sin(o.t + i) * 2;
      var ala = Math.sin(o.t * 9 + i * 2);
      for (var j = 0; j < 3; j++) {
        var bx = x - j * 4.5, by = y + Math.abs(j - 1) * 2;
        d1(k, bx, by, INK); d1(k, bx + 0.5, by, INK);
        var a = ala > 0.3 ? -1 : ala < -0.3 ? 0.5 : 0;
        d1(k, bx - 0.5, by + a * 0.5, INK); d1(k, bx - 1, by + a, INK); d1(k, bx + 1, by + a * 0.5, INK); d1(k, bx + 1.5, by + a, INK);
      }
    }
  }
  // columna de pantalla de una posición del mundo (en metros) en una capa que se mueve a la velocidad f
  function col(o, m, f) { return Math.round(((m - o.m * (f || 1)) * CPM + o.vx) * Z) / Z; }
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
    // globos aerostáticos y un dirigible a lo lejos
    for (var gl = 0; gl < 3; gl++) {
      var gan = W + 60, gx = (((hash(gl + 520) * gan - o.cam * 0.05 + o.t * (1 + gl * 0.4)) % gan) + gan) % gan - 30, gy = 14 + hash(gl + 521) * Math.max(10, S - 70) + Math.sin(o.t * 0.6 + gl) * 2;
      if (gl < 2) { var gc = ["#e8423f", "#ffd43b"][gl]; circ(k, gx, gy, 2.6, gc); r(k, gx - 0.5, gy - 2.6, 1, 5.2, mezcla(gc, "#ffffff", 0.4)); circa(k, gx - 1, gy - 1, 1, "#ffffff", 0.5); hilo(k, gx - 1.5, gy + 2, gx - 0.5, gy + 4, "#5a4636"); hilo(k, gx + 1.5, gy + 2, gx + 0.5, gy + 4, "#5a4636"); r(k, gx - 0.75, gy + 4, 1.5, 1, "#a86b33"); if (noche) luz(k, gx, gy + 3, 3, "#ffb03a", 0.5); }
      else { r(k, gx - 7, gy - 1.5, 14, 3, "#c9d1d8"); r(k, gx - 6, gy - 2, 12, 4, "#c9d1d8"); r(k, gx - 6, gy - 2, 12, 0.5, "#eef2f7"); tri(k, gx - 7.5, gy + 1.5, 3, 3, "#8f99a8"); r(k, gx - 1.5, gy + 2, 3, 1, "#5d6577"); d1(k, gx - 1, gy + 2.5, "#ffe14f"); }
    }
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
    // ballenas y barquitos en el mar
    for (var wm = Math.floor(a0 / 90) * 90; wm < a1; wm += 90) {
      if (geoTierra(wm) || h2(wm, 77) > 0.45) continue;
      var wx = cx + Math.sin((wm - th) * CPM / R) * R, wb = Math.round(cy - Math.sqrt(Math.max(0, R * R - Math.pow(wx - cx, 2)))), fase = (o.t * 0.4 + h2(wm, 78) * 5) % 3;
      if (h2(wm, 79) < 0.5) {
        if (fase < 1.6) { var sube = Math.sin(fase / 1.6 * Math.PI) * 2; circ(k, wx, wb + 2.5 - sube, 3, "#2a4a7a"); circa(k, wx - 1, wb + 1.5 - sube, 1.5, "#4a6a9a", 0.8); d1(k, wx + 2, wb + 1 - sube, INK);
          if (fase > 0.4 && fase < 1.3) for (var gs = 0; gs < 6; gs++) d1(k, wx + 1 + Math.sin(gs) * 1.2, wb - 1 - sube - gs * 0.8 - (fase - 0.4) * 3, "#e8fbff", 1 - gs / 7); }
        else { var cola = (fase - 1.6) / 1.4; if (cola < 0.6) { tri(k, wx - 2, wb + 1 - Math.sin(cola / 0.6 * Math.PI) * 3, 5, 2, "#2a4a7a"); } }
      } else { var bxx = wx + Math.sin(o.t * 0.3 + wm) * 3; caja(k, bxx - 4, wb - 1, 8, 1.5, "#fff3df"); r(k, bxx - 3, wb + 0.5, 6, 0.5, "#8a5a33"); hilo(k, bxx, wb - 1, bxx, wb - 7, "#5a3a1c"); tri(k, bxx + 2, wb - 1.5, 4, 5, "#ffffff", "#d7ecff"); if (noche) luz(k, bxx, wb - 2, 3, "#ffd86b", 0.5); }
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
    // banderas que ondean arriba y flashes de cámaras entre el público
    for (var bf = x0 + 8; bf < x1 - 8; bf += 22) { hilo(k, bf, top - 4, bf, top - 11, "#c9d1d8"); for (var bj = 0; bj < 4; bj += 0.5) { var ond = Math.sin(o.t * 6 - bj * 1.4 + bf) * 0.6; r(k, bf + 0.5 + bj, top - 11 + ond, 0.5, 2.5, bj < 2 ? colr : "#ffffff"); } }
    for (var fl = 0; fl < 3; fl++) { var fh = hash(Math.floor(o.t * 5) * 7 + fl + i * 13); if (fh < 0.5) { var fx = x0 + fh * 2 * (x1 - x0), fy = top + hash(Math.floor(o.t * 5) + fl * 3) * 28; d1(k, fx, fy, "#ffffff"); luz(k, fx, fy, 3, "#ffffff", 0.7); } }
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
  // CINE Y SERIES: en convertible por una ciudad de película, siempre al caer la noche, llena de luces y guiños al cine
  // =====================================================================
  // el cielo de Cine no depende de la hora: siempre es un atardecer ya casi de noche
  var CINE_HORA = { cielo: ["#07061c", "#110b30", "#1f1046", "#36175a", "#5a1f6a", "#8a2c6e", "#c64a6c"], astro: "luna",
    sol: ["#fff1d0", "#fffbe8"], nube: ["#6a3a78", "#53306a", "#3d2456"] };
  var TONO_CINE = {};
  function tonoCine(c) { return TONO_CINE[c] || (TONO_CINE[c] = mezcla(c, "#2a1850", 0.3)); }
  var NEON = ["#ff4fa3", "#3fe0ff", "#ffe14f", "#7dff6a", "#ff7a3d", "#c77dff"];
  var VENT = ["#ffd86b", "#ffe9a8", "#ffcf5a", "#ffd86b", "#9fe8ff", "#ffb0d8"];
  function ventanas(k, x, y, w, h, o, sem, prob) {
    var lit = o.noche || o.tarde;
    for (var yy = y + 2; yy < y + h - 2; yy += 3) for (var xx = x + 1.5; xx < x + w - 2; xx += 2.5) {
      var q = h2(sem * 131 + Math.round((xx - x) * 2), Math.round(yy - y));
      if (q > (prob || 0.6)) continue;
      if (!lit) { r(k, xx, yy, 1.5, 2, "#9fc4e8"); d1(k, xx, yy, "#e8f6ff"); continue; }
      if (q > 0.45) { r(k, xx, yy, 1.5, 2, "#251c3e"); continue; }
      var c = VENT[(q * 97 | 0) % VENT.length];
      if (q < 0.03) c = ["#7fb8ff", "#b48cff", "#8affd0"][Math.floor(o.t * 1.3 + sem) % 3];   // una tele encendida
      r(k, xx, yy, 1.5, 2, c);
      d1(k, xx, yy, "#ffffff", 0.55);
      if (q > 0.3 && q < 0.34) { d1(k, xx + 0.5, yy + 1, "#3a2440"); d1(k, xx + 0.5, yy + 1.5, "#3a2440"); d1(k, xx + 1, yy + 1.5, "#3a2440"); }   // alguien en la ventana
    }
  }
  function humo(k, x, y, o, ph) {
    for (var i = 0; i < 10; i++) {
      var e = ((o.t * 0.35 + i / 10 + ph) % 1), cy = y - e * 44, cx = x + Math.sin(e * 5 + ph) * 4 + e * 12;
      circa(k, cx, cy, 1.5 + e * 5, mezcla("#4a3f5c", "#9f99b8", e), 0.75 - e * 0.55);
    }
  }
  function fuego(k, x, y, o, ph) {
    for (var i = 0; i < 6; i++) {
      var h = 3 + Math.abs(Math.sin(o.t * 8 + i * 1.7 + ph)) * 5;
      r(k, x + i * 0.8, y - h, 1, h, i % 2 ? "#ff922b" : "#ff5a2a"); r(k, x + i * 0.8 + 0.25, y - h * 0.6, 0.5, h * 0.5, "#ffe066"); d1(k, x + i * 0.8, y - h - 0.5, "#fff3b0");
    }
    luz(k, x + 2.5, y - 3, 14, "#ff7a2a", 0.45 + Math.sin(o.t * 11 + ph) * 0.08);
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
  // letras de 3 x 5 (en medios puntos) para los neones
  var F3 = {
    A: [".#.", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."], C: [".##", "#..", "#..", "#..", ".##"], D: ["##.", "#.#", "#.#", "#.#", "##."],
    E: ["###", "#..", "##.", "#..", "###"], H: ["#.#", "#.#", "###", "#.#", "#.#"], I: ["###", ".#.", ".#.", ".#.", "###"], L: ["#..", "#..", "#..", "#..", "###"],
    M: ["#.#", "###", "###", "#.#", "#.#"], N: ["##.", "#.#", "#.#", "#.#", "#.#"], O: ["###", "#.#", "#.#", "#.#", "###"], P: ["##.", "#.#", "##.", "#..", "#.."],
    R: ["##.", "#.#", "##.", "#.#", "#.#"], S: [".##", "#..", ".#.", "..#", "##."], T: ["###", ".#.", ".#.", ".#.", ".#."], V: ["#.#", "#.#", "#.#", "#.#", ".#."],
    Z: ["###", "..#", ".#.", "#..", "###"], X: ["#.#", "#.#", ".#.", "#.#", "#.#"], "2": ["##.", "..#", ".#.", "#..", "###"], "4": ["#.#", "#.#", "###", "..#", "..#"]
  };
  // letrero de neón que a veces parpadea
  function neon(k, x, y, txt, c, o, sem, vertical) {
    var on = !(Math.sin(o.t * 7 + sem * 3) > 0.96 || (hash(sem | 0) < 0.25 && Math.sin(o.t * 1.3 + sem) > 0.85));
    var col = on ? c : mezcla(c, "#2a1850", 0.7), hi = mezcla(c, "#ffffff", 0.55), cx = x, cy = y, n = txt.length;
    var bw = vertical ? 2.5 : n * 2 + 0.5, bh = vertical ? n * 3 + 0.5 : 3.5;
    r(k, x - 0.5, y - 0.5, bw, bh, "#160d26"); hilo(k, x - 0.5, y - 0.5, x - 0.5 + bw, y - 0.5, mezcla(c, "#160d26", 0.5)); hilo(k, x - 0.5, y - 0.5 + bh, x - 0.5 + bw, y - 0.5 + bh, mezcla(c, "#160d26", 0.5));
    for (var i = 0; i < n; i++) {
      var g = F3[txt.charAt(i)];
      if (g) for (var j = 0; j < 5; j++) for (var u = 0; u < 3; u++) if (g[j].charAt(u) === "#") d1(k, cx + u * 0.5, cy + j * 0.5, on && j === 0 ? hi : col);
      if (vertical) cy += 3; else cx += 2;
    }
    if (on) luz(k, x + bw / 2, y + bh / 2, Math.max(bw, bh) * 0.7 + 4, c, 0.4);
  }
  // reflector de estreno que barre el cielo
  function reflector(k, x, base, o, ph, largo) {
    var ang = -Math.PI / 2 + Math.sin(o.t * 0.3 + ph) * 0.6, dx = Math.cos(ang), dy = Math.sin(ang);
    for (var j = 0; j < largo; j += 0.5) { var w = 0.5 + j * 0.08; ra(k, x + dx * j - w, base + dy * j, w * 2, 0.5, "#fff2d0", 0.12 * (1 - j / largo)); }
    luz(k, x, base, 5, "#fff2d0", 0.5);
  }
  // azotea: tinaco, antena o letrero
  function azotea(k, x, y, w, o, sem) {
    var q = hash(sem + 17);
    if (q < 0.3) { r(k, x + w * 0.6, y - 5, 4, 4, "#5a3a2a"); r(k, x + w * 0.6, y - 5.5, 4, 0.5, "#7a5a3a"); tri(k, x + w * 0.6 + 2, y - 5.5, 5, 2, "#3a2a2a"); hilo(k, x + w * 0.6 + 0.5, y - 1, x + w * 0.6 + 0.5, y, "#2a1a1a"); hilo(k, x + w * 0.6 + 3.5, y - 1, x + w * 0.6 + 3.5, y, "#2a1a1a"); }
    else if (q < 0.55) { hilo(k, x + w * 0.3, y, x + w * 0.3, y - 9, "#5d6577"); hilo(k, x + w * 0.3 - 1.5, y - 6, x + w * 0.3 + 1.5, y - 6, "#5d6577"); var bl = Math.sin(o.t * 2.5 + sem) > 0.2; d1(k, x + w * 0.3, y - 9.5, bl ? "#ff4a4a" : "#4a1a2a"); if (bl) luz(k, x + w * 0.3, y - 9.5, 3, "#ff3a3a", 0.5); }
    else if (q < 0.85) { var tx = ["HOTEL", "BAR", "PIZZA", "VIDEO", "DINER", "MOTEL", "CINE", "24H"][(q * 1000 | 0) % 8]; if (tx.length * 2 < w) { hilo(k, x + 2, y, x + 2, y - 2, "#3a3f5c"); hilo(k, x + w - 3, y, x + w - 3, y - 2, "#3a3f5c"); neon(k, x + (w - tx.length * 2) / 2, y - 5.5, tx, NEON[(q * 77 | 0) % NEON.length], o, sem); } }
  }
  // edificio del fondo medio
  function edificioMedio(k, x, b, o, sem) {
    var w = 14 + Math.floor(hash(sem) * 12), h = 18 + Math.floor(hash(sem + 1) * 30), c = tonoCine(["#5a4a7a", "#4a5a80", "#6a4a6a", "#5a5a70", "#4a4a6a"][sem % 5]);
    caja(k, x, b - h, w, h, c);
    ventanas(k, x, b - h, w - 2, h - 2, o, sem, 0.62);
    // cornisa y escalera de incendios
    r(k, x - 0.5, b - h - 1, w + 1, 1, mezcla(c, "#ffffff", 0.15));
    if (hash(sem + 5) < 0.4) for (var e = b - h + 8; e < b - 4; e += 6) { hilo(k, x + 1, e, x + 5, e, "#2a2238"); hilo(k, x + 1, e, x + 5, e - 6, "#2a2238"); }
    azotea(k, x, b - h - 1, w, o, sem);
    if (hash(sem + 9) < 0.3) neon(k, x + w - 3, b - h + 6, ["CINE", "BAR", "HOTEL"][sem % 3], NEON[sem % NEON.length], o, sem + 1, true);
    return w;
  }
  // el simio gigante (mx, my = donde agarra la aguja)
  function simioBestia(k, mx, my, o) {
    var golpe = Math.sin(o.t * 1.6), pecho = Math.sin(o.t * 0.5) > 0.85;
    var P = "#2e1e1a", Pd = "#1a100e", Pl = "#5a4030", Cara = "#8a6a50";
    circ(k, mx - 6, my + 12, 7, P); r(k, mx - 12, my + 12, 12, 12, P); circa(k, mx - 8, my + 9, 4, Pl, 0.55);
    for (var f = 0; f < 14; f++) d1(k, mx - 12 + hash(f + 300) * 11, my + 8 + hash(f + 301) * 15, f % 2 ? Pl : Pd);
    r(k, mx - 11, my + 23, 4, 8, P); r(k, mx - 4, my + 23, 4, 6, Pd); r(k, mx - 12, my + 30.5, 5, 1, Pd);
    circ(k, mx - 2, my + 2, 4.5, P); r(k, mx - 4, my + 0.5, 6, 4.5, Cara); r(k, mx - 4.5, my - 0.5, 7, 1, Pd);
    d1(k, mx - 3, my + 1.5, "#ffffff"); d1(k, mx, my + 1.5, "#ffffff"); d1(k, mx - 2.5, my + 1.5, INK); d1(k, mx + 0.5, my + 1.5, INK);
    d1(k, mx - 2, my + 2.5, Pd); d1(k, mx - 1, my + 2.5, Pd); r(k, mx - 3, my + 3.5, 4, 0.5, Pd);
    if (golpe > 0.6) { r(k, mx - 3, my + 3.5, 4, 1, "#5a1a1a"); d1(k, mx - 2.5, my + 3.5, "#ffffff"); d1(k, mx, my + 3.5, "#ffffff"); }
    r(k, mx + 1, my + 6, 5, 2.5, P); r(k, mx + 2.5, my + 3, 1.5, 4, P);   // brazo en la aguja
    if (pecho) { r(k, mx - 12, my + 10, 4, 3, Pl); r(k, mx - 6, my + 10, 4, 3, Pl); }
    else { var bx = mx - 14 - (golpe > 0 ? 6 : 0), by = my + 8 - (golpe > 0 ? 6 : 0); linea(k, mx - 10, my + 10, bx, by, P); circ(k, bx, by, 1.5, P); }
  }
  // piezas grandes del fondo medio (se mueven más lento que la calle)
  var CINE_MEDIO = [
    function letrero(k, x, b, o) {   // colina con letrero gigante, casitas iluminadas y reflectores
      for (var c = -60; c <= 60; c += 0.5) { var hy = 34 * Math.cos(c / 60 * 1.5); grad(k, x + c, b - hy, 0.5, hy, tonoCine("#4a5e3a"), tonoCine("#2a3a26")); }
      for (var cs = 0; cs < 26; cs++) { var hx = x - 50 + hash(cs + 70) * 100, hyy = b - 34 * Math.cos((hx - x) / 60 * 1.5) * hash(cs + 71) * 0.8; d1(k, hx, hyy, "#ffd86b"); if (cs % 5 === 0) luz(k, hx, hyy, 2, "#ffd86b", 0.4); }
      var L = "CORGIWOOD";
      for (var i = 0; i < L.length; i++) {
        var lx = x - 30 + i * 7, fil = LETRA[L.charAt(i)], ly = b - 30 + Math.abs(i - 4) * 0.6;
        hilo(k, lx + 1, ly + 7, lx + 1, ly + 11, "#5d6577"); hilo(k, lx + 4, ly + 7, lx + 4, ly + 11, "#5d6577");
        for (var fy = 0; fy < 7; fy++) for (var fx = 0; fx < 5; fx++) if (fil[fy].charAt(fx) === "#") { r(k, lx + fx + 0.5, ly + fy + 0.5, 1, 1, "#8f8aa0"); r(k, lx + fx, ly + fy, 1, 1, "#fbf6ea"); }
        luz(k, lx + 2.5, ly + 3.5, 7, "#fff4d8", 0.18);
      }
      reflector(k, x - 44, b - 8, o, 0.5, 90); reflector(k, x + 46, b - 8, o, 2.6, 90);
    },
    function simio(k, x, b, o) {   // rascacielos art déco con un simio gigante y avionetas alrededor
      var gris = tonoCine("#8a8aa8");
      caja(k, x - 12, b - 56, 24, 56, gris); ventanas(k, x - 12, b - 56, 22, 54, o, 77, 0.7);
      caja(k, x - 8, b - 82, 16, 26, gris); ventanas(k, x - 8, b - 82, 14, 24, o, 78, 0.7);
      caja(k, x - 5, b - 96, 10, 14, mezcla(gris, "#ffffff", 0.1)); caja(k, x - 3, b - 104, 6, 8, mezcla(gris, "#ffffff", 0.2));
      for (var rr = 0; rr < 5; rr++) hilo(k, x - 5 + rr * 2.5, b - 96, x - 5 + rr * 2.5, b - 82, "#5a5a78");
      r(k, x - 0.5, b - 120, 1, 16, "#d9dde8"); d1(k, x - 0.5, b - 120.5, "#ff4a4a"); luz(k, x, b - 120, 4, "#ff4a4a", 0.6);
      // la punta iluminada desde abajo
      luz(k, x, b - 96, 16, "#c8a8ff", 0.25); luz(k, x, b - 82, 22, "#ffd8a0", 0.18);
      // el simio, agarrado de la aguja (al doble)
      escalado(1.9, function () { simioBestia(k, (x - 3) / 1.9, (b - 112) / 1.9 + 3, o); });
      // avionetas
      for (var a = 0; a < 3; a++) {
        var an = o.t * 0.7 + a * 2.1, ax = x + Math.cos(an) * 40, ay = b - 108 + Math.sin(an) * 12, dir = Math.sin(an) > 0 ? -1 : 1;
        r(k, ax - 3, ay, 6, 1.5, "#4a4a5a"); r(k, ax - 0.5, ay - 1.5, 1, 4.5, "#5d6577"); r(k, ax - 2.5, ay - 1.5, 5, 0.5, "#6d7587"); r(k, ax - 2.5, ay + 2, 5, 0.5, "#6d7587");
        d1(k, ax + dir * 3.5, ay + 0.5, Math.floor(o.t * 20) % 2 ? "#c9d1d8" : "#4a4a5a"); d1(k, ax - dir * 3, ay - 0.5, "#ff4a4a");
      }
    },
    function kaiju(k, x, b, o) {   // monstruo gigante con placas que brillan y su aliento azul
      var dx = Math.sin(o.t * 0.2) * 6, y = b - 76 + Math.abs(Math.sin(o.t * 0.6)) * 1.5, carga = (o.t % 7) / 7, sopla = carga > 0.72;
      var c = "#4a6e60", cl = "#6e9a88", cd = "#2e4a40", X = x + dx;
      // cola
      for (var tl = 0; tl < 30; tl++) circ(k, X - 10 - tl, b - 6 - Math.sin(tl * 0.18 + o.t) * 2 - tl * 0.1, Math.max(1, 5 - tl * 0.15), c);
      // cuerpo, piernas, brazos
      caja(k, X - 10, y + 14, 22, 44, c, true); circa(k, X - 4, y + 30, 6, cl, 0.5);
      r(k, X - 9, y + 56, 8, 18, cd); r(k, X + 3, y + 56, 8, 18, c); r(k, X - 10, b - 2, 10, 2, cd); r(k, X + 2, b - 2, 11, 2, cd);
      r(k, X + 10, y + 22, 9, 3, c); r(k, X + 17, y + 24, 2, 3, cl);
      // cabeza
      r(k, X - 4, y + 2, 15, 13, c); r(k, X + 8, y + 7, 9, 6, c); r(k, X + 8, y + 12, 8, 1, cd);
      d1(k, X + 9, y + 5, "#ffe066"); d1(k, X + 9.5, y + 5, "#ffe066"); luz(k, X + 9, y + 5, 2, "#ffe066", 0.5);
      if (sopla) { r(k, X + 9, y + 12, 7, 2, "#1a0a10"); }
      // placas de la espalda: se encienden cuando va a soplar
      var brillo = carga > 0.55 ? 0.4 + (carga - 0.55) * 3 : 0.15 + Math.sin(o.t * 2) * 0.05;
      for (var s = 0; s < 8; s++) {
        var py = y + 4 + s * 6.5, pw = 6 - Math.abs(s - 3) * 0.6;
        tri(k, X - 11, py + 5, pw, 5, mezcla(cl, "#7fe8ff", Math.min(1, brillo)), cd);
        if (brillo > 0.3) luz(k, X - 11, py + 2, 5, "#5fd8ff", brillo * 0.4);
      }
      if (sopla) {
        var lar = Math.min(1, (carga - 0.72) * 8) * 60;
        for (var j = 0; j < lar; j += 0.5) { var w = 1 + j * 0.05; ra(k, X + 17 + j, y + 12 - w / 2 + Math.sin(j * 0.6 + o.t * 30) * 0.3, 0.5, w, "#bff6ff", 0.85 - j / 90); }
        for (var g = 0; g < lar; g += 8) luz(k, X + 17 + g, y + 12, 7, "#3fd0ff", 0.4);
      }
      // edificios a sus pies y un helicóptero con reflector
      [-26, 18, 30].forEach(function (d2, i) { var hh = 26 + i * 8; caja(k, x + d2, b - hh, 11, hh, tonoCine("#4a4a70")); ventanas(k, x + d2, b - hh, 10, hh, o, 300 + i, 0.6); });
      var hx = x + 40 + Math.sin(o.t * 0.5) * 16, hy = b - 92 + Math.sin(o.t * 0.9) * 4;
      r(k, hx - 2.5, hy, 5, 2.5, "#3a3f5c"); r(k, hx + 2.5, hy + 0.5, 5, 1, "#3a3f5c"); hilo(k, hx - 5 + Math.sin(o.t * 40) * 2, hy - 0.5, hx + 5 - Math.sin(o.t * 40) * 2, hy - 0.5, "#8f99a8");
      d1(k, hx - 2, hy + 1, "#9fe8ff"); d1(k, hx + 6, hy + 0.5, Math.sin(o.t * 6) > 0 ? "#ff4a4a" : "#4a1a2a");
      for (var sj = 0; sj < 40; sj += 0.5) { var sw = 0.4 + sj * 0.12; ra(k, hx - 1 - sj * 0.5 - sw, hy + 2.5 + sj, sw * 2, 0.5, "#fff6d0", 0.16 * (1 - sj / 40)); }
    },
    function robot(k, x, b, o) {   // robot gigante con ojos y pecho encendidos
      var c = tonoCine("#9aa3b8"), cs = tonoCine("#5d6577"), y = b - 84, br = Math.sin(o.t * 0.8) * 4;
      caja(k, x - 7, y + 40, 6, 44, cs); caja(k, x + 2, y + 40, 6, 44, cs); r(k, x - 9, b - 3, 9, 3, "#3a3f5c"); r(k, x + 1, b - 3, 9, 3, "#3a3f5c");
      caja(k, x - 12, y + 14, 25, 28, c); r(k, x - 12, y + 14, 25, 1, "#e9eef5"); r(k, x - 14, y + 14, 4, 6, cs); r(k, x + 11, y + 14, 4, 6, cs);
      caja(k, x - 17, y + 16 + br, 5, 24, cs); caja(k, x + 13, y + 16 - br, 5, 24, cs);
      caja(k, x - 6, y, 13, 13, c); r(k, x - 4, y + 4, 9, 2.5, "#1a1a2a");
      var ojo = Math.sin(o.t * 3) > 0 ? "#ff4a4a" : "#ffb03a"; r(k, x - 3.5, y + 4.5, 8, 1.5, ojo); luz(k, x + 0.5, y + 5, 7, ojo, 0.5);
      circ(k, x, y + 26, 3.5, "#7fe8ff"); circa(k, x - 1, y + 25, 1.5, "#ffffff", 0.7); luz(k, x, y + 26, 10, "#3fd0ff", 0.45);
      hilo(k, x + 0.5, y, x + 0.5, y - 6, "#c9d1d8"); d1(k, x + 0.5, y - 6.5, "#ff4a4a");
      for (var v = 0; v < 6; v++) d1(k, x - 10 + v * 4, y + 34, (Math.floor(o.t * 4) + v) % 3 ? "#ffe14f" : "#3a3f5c");
    },
    function hotel(k, x, b, o) {   // hotel embrujado en la colina, con fantasma y relámpagos
      var rayo = (o.t % 11) < 0.25 && Math.floor(o.t * 20) % 2 === 0;
      for (var c = -44; c <= 44; c += 0.5) { var hy = 20 * Math.cos(c / 44 * 1.5); grad(k, x + c, b - hy, 0.5, hy, tonoCine("#3a4a3a"), tonoCine("#1a2a1a")); }
      caja(k, x - 20, b - 50, 40, 32, "#4a3a5e"); tri(k, x, b - 50, 44, 11, "#2a2040"); caja(k, x - 5, b - 68, 10, 18, "#4a3a5e"); tri(k, x, b - 68, 14, 8, "#2a2040");
      ventanas(k, x - 20, b - 50, 38, 30, { noche: true, t: o.t }, 55, 0.4);
      d1(k, x - 0.5, b - 62, Math.sin(o.t * 1.5) > 0.5 ? "#ffe066" : "#3a2a50");
      // árbol seco
      linea(k, x + 30, b - 18, x + 30, b - 34, "#1a1420"); linea(k, x + 30, b - 30, x + 36, b - 38, "#1a1420"); linea(k, x + 30, b - 27, x + 24, b - 34, "#1a1420"); hilo(k, x + 36, b - 38, x + 40, b - 38, "#1a1420");
      var gx = x + 28 + Math.sin(o.t * 0.9) * 10, gy = b - 62 + Math.sin(o.t * 1.7) * 3;
      circa(k, gx, gy, 4, "#f4f7fb", 0.85); ra(k, gx - 4, gy, 9, 5, "#f4f7fb", 0.85);
      for (var f = 0; f < 4; f++) circa(k, gx - 3 + f * 2.2, gy + 5 + Math.sin(o.t * 4 + f) * 0.5, 1, "#f4f7fb", 0.6);
      d1(k, gx - 1.5, gy - 0.5, INK); d1(k, gx + 1.5, gy - 0.5, INK); r(k, gx - 0.5, gy + 1.5, 1.5, 1.5, INK);
      luz(k, gx, gy + 2, 9, "#c8e8ff", 0.25);
      if (rayo) { var lx = x - 30; for (var j = 0; j < 30; j++) { lx += (hash(j + Math.floor(o.t)) - 0.5) * 3; d1(k, lx, b - 110 + j * 1.6, "#ffffff"); } luz(k, x - 30, b - 90, 40, "#b8a8ff", 0.35); }
    },
    function castillo(k, x, b, o) {   // castillo esmeralda al final de un camino amarillo
      var v = "#3fd07a", vd = "#1f9a5a";
      for (var j = 0; j < 12; j++) { var w = 2 + j * 1.6; r(k, x - w / 2 + 10 - j * 1.6, b - 12 + j + 0.5, w, 1, j % 2 ? "#e8c040" : "#f6d860"); }
      [-18, -10, 0, 10, 18].forEach(function (d, i) { var h = 30 + (i === 2 ? 30 : i % 2 ? 14 : 0); caja(k, x + d - 3, b - 12 - h, 6, h, i % 2 ? vd : v); tri(k, x + d, b - 12 - h, 9, 10, v, vd); luz(k, x + d, b - 14 - h, 5, "#7fffb0", 0.35); d1(k, x + d - 0.5, b - h, "#e8ffe8"); });
      luz(k, x, b - 40, 30, "#3fff8a", 0.25);
      for (var i2 = 0; i2 < 24; i2++) d1(k, x - 18 + hash(i2) * 36, b - 14 - ((o.t * 6 + hash(i2 + 9) * 60) % 60), "#c8ffd8", 0.7);
    },
    function nave(k, x, b, o) {   // nave nodriza que se lleva una vaca con su rayo
      var y = b - 100 + Math.sin(o.t * 0.6) * 3;
      for (var j = 0; j < 8; j++) { var w = 90 - Math.abs(j - 4) * 14; r(k, x - w / 2, y + j, w, 1, mixHex("#3a3f5c", "#8f99a8", j < 4 ? 1 - j / 4 : 0)); }
      r(k, x - 16, y - 5, 32, 5, "#8f99a8"); r(k, x - 10, y - 8, 20, 3, "#c9d1d8"); circa(k, x, y - 6, 5, "#9fe8ff", 0.5);
      for (var l = 0; l < 14; l++) { var lc = (Math.floor(o.t * 5) + l) % 3 ? "#ffe14f" : "#ff4a4a"; d1(k, x - 39 + l * 6, y + 4, lc); luz(k, x - 39 + l * 6, y + 4, 2.5, lc, 0.35); }
      var on = Math.sin(o.t * 0.5) > -0.2;
      if (on) {
        for (var jj = 0; jj < b - y - 8; jj += 0.5) { var ww = 6 + jj * 0.3; ra(k, x - ww / 2, y + 8 + jj, ww, 0.5, "#c8ff9a", 0.2 * (1 - jj / (b - y))); }
        luz(k, x, y + 10, 14, "#b8ff6a", 0.4);
        var vy = b - 10 - ((o.t * 6) % (b - y - 20)), gira = Math.sin(o.t * 2);
        r(k, x - 3, vy, 6, 3.5, "#ffffff"); r(k, x - 1, vy + 0.5, 2, 1.5, INK); r(k, x + 2.5 * gira, vy - 1.5, 2, 2, "#ffffff"); d1(k, x - 2.5, vy + 3.5, INK); d1(k, x + 2, vy + 3.5, INK);
      }
    },
    function barco(k, x, b, o) {   // trasatlántico partido en la bahía, con las luces aún prendidas e iceberg
      grad(k, x - 70, b - 7, 140, 7, tonoCine("#2f4f8a"), tonoCine("#1a2a5a"));
      for (var c = 0; c < 140; c += 0.5) if (Math.sin(c * 0.4 + o.t * 2) > 0.9) d1(k, x - 70 + c, b - 7, "#bfe8ff");
      for (var j = 0; j < 36; j += 0.5) r(k, x - 46 + j, b - 7 - j * 0.5, 0.5, 7 + j * 0.5, j < 31 ? "#14142a" : "#c8342f");
      for (var w = 0; w < 9; w++) { d1(k, x - 42 + w * 3.5, b - 9 - w * 1.75, "#ffd86b"); if (w % 3 === 0) luz(k, x - 42 + w * 3.5, b - 9 - w * 1.75, 2, "#ffd86b", 0.4); }
      r(k, x - 40, b - 22, 22, 4, "#f4f1ea"); [-36, -28, -20].forEach(function (d) { r(k, x + d, b - 31, 4, 9, "#e3a03a"); r(k, x + d, b - 31, 4, 2, INK); });
      tri(k, x + 36, b - 7, 28, 20, "#e8fbff", "#9fd0ee"); tri(k, x + 44, b - 7, 14, 11, "#d0f0ff", "#9fd0ee");
      luz(k, x + 36, b - 14, 16, "#9fe8ff", 0.15);
    },
    function torre(k, x, b, o) {   // torre negra con un ojo de fuego en la punta
      for (var c = -40; c <= 40; c += 0.5) { var hy = 14 * Math.cos(c / 40 * 1.5); r(k, x + c, b - hy, 0.5, hy, tonoCine("#2a2030")); }
      for (var j = 0; j < 90; j++) { var w = 9 - j * 0.07 + (j > 80 ? (j - 80) * 0.5 : 0); r(k, x - w / 2, b - 12 - j, w, 1, j % 9 === 0 ? "#2a2232" : "#16121e"); }
      r(k, x - 6, b - 106, 2, 6, "#16121e"); r(k, x + 4, b - 106, 2, 6, "#16121e");
      var abre = 0.6 + Math.sin(o.t * 0.7) * 0.4;
      r(k, x - 3, b - 104 - abre, 6, abre * 2, "#ff7a1a"); r(k, x - 2, b - 104 - abre * 0.6, 4, abre * 1.2, "#ffd040"); r(k, x - 0.25, b - 104 - abre, 0.5, abre * 2, INK);
      luz(k, x, b - 104, 22, "#ff5a10", 0.45);
      var ang = Math.sin(o.t * 0.25) * 0.8 + Math.PI / 2;
      for (var s = 0; s < 70; s += 0.5) ra(k, x + Math.cos(ang) * s - 0.5 - s * 0.05, b - 104 + Math.sin(ang) * s * 0.25, 1 + s * 0.1, 0.5, "#ffb060", 0.08 * (1 - s / 70));
    },
    function codigo(k, x, b, o) {   // edificio con lluvia de código verde en la fachada
      var w = 30, h = 76;
      caja(k, x - w / 2, b - h, w, h, "#0c1a12");
      for (var cl = 0; cl < w - 2; cl += 1.5) {
        var vel = 6 + hash(cl * 7) * 10, cab = ((o.t * vel + hash(cl * 3) * 200) % (h + 20)) - 10;
        for (var j = 0; j < 14; j++) {
          var yy = cab - j * 1.5;
          if (yy < 1 || yy > h - 2) continue;
          var ch = h2(cl * 10, Math.floor(yy / 1.5) + Math.floor(o.t * 3)) < 0.5;
          d1(k, x - w / 2 + 1 + cl, b - h + yy, j === 0 ? "#d8ffe0" : ch ? "#3fff7a" : "#1f9a4a", j === 0 ? 1 : 1 - j / 14);
          if (j === 0) d1(k, x - w / 2 + 1.5 + cl, b - h + yy, "#8affb0", 0.6);
        }
      }
      luz(k, x, b - h / 2, 30, "#2aff6a", 0.12);
      neon(k, x - 4, b - h - 5, "CODE", "#3fff7a", o, 404);
    },
    function autocine(k, x, b, o) {   // autocinema: pantalla con la película y el haz del proyector
      var sx = x - 26, sy = b - 46, W2 = 52, H2 = 30;
      r(k, sx + 6, sy + H2, 2, b - sy - H2, "#2a2238"); r(k, sx + W2 - 8, sy + H2, 2, b - sy - H2, "#2a2238");
      r(k, sx - 1, sy - 1, W2 + 2, H2 + 2, "#2a2238");
      var esc2 = Math.floor(o.t / 6) % 3, fl = 0.85 + Math.sin(o.t * 30) * 0.05;
      grad(k, sx, sy, W2, H2, mezcla(["#ffd8a0", "#a0d8ff", "#ffb0a0"][esc2], "#000000", 1 - fl), mezcla(["#ff9a60", "#4a80c0", "#c05040"][esc2], "#000000", 1 - fl));
      if (esc2 === 0) { var dx = (o.t % 6) * 4; r(k, sx + 8 + dx, sy + 16, 14, 8, "#2a1a10"); r(k, sx + 20 + dx, sy + 10, 6, 6, "#2a1a10"); r(k, sx + 10 + dx, sy + 24, 3, 6, "#2a1a10"); r(k, sx + 17 + dx, sy + 24, 3, 6, "#2a1a10"); for (var t2 = 0; t2 < 6; t2++) tri(k, sx + 10 + dx + t2 * 2, sy + 16, 2, 2, "#2a1a10"); }
      else if (esc2 === 1) { var py = sy + 12 + Math.sin(o.t * 2) * 3; r(k, sx + 14, py, 24, 4, "#1a2a4a"); r(k, sx + 22, py - 3, 8, 3, "#1a2a4a"); for (var l2 = 0; l2 < 5; l2++) d1(k, sx + 16 + l2 * 5, py + 4.5, "#ffe14f"); }
      else { circ(k, sx + 26, sy + 15, 9, "#ffe8c0"); r(k, sx + 10 + Math.sin(o.t) * 3, sy + 8, 2, 14, "#2a1010"); circ(k, sx + 11 + Math.sin(o.t) * 3, sy + 7, 2, "#2a1010"); }
      luz(k, x, sy + H2 / 2, 30, "#ffd8b0", 0.12);
      var px2 = x + 46, py2 = b - 10; r(k, px2 - 3, py2, 6, 10, "#3a3f5c"); d1(k, px2 - 3, py2 + 2, "#fff6d0");
      for (var j = 0; j < 1; j += 0.02) { var tx = px2 - 3 + (sx + W2 / 2 - px2) * j, ty = py2 + 2 + (sy + H2 / 2 - py2 - 2) * j, ww = 1 + j * 26; ra(k, tx, ty - ww / 2, 1, ww, "#fff6d0", 0.06 * (1 - j * 0.6)); }
      for (var a = 0; a < 4; a++) { var axx = x - 30 + a * 14; r(k, axx, b - 4, 9, 2.5, ["#c8342f", "#3a6ad8", "#e8c040", "#3a9a5a"][a]); r(k, axx + 2, b - 6, 5, 2, ["#c8342f", "#3a6ad8", "#e8c040", "#3a9a5a"][a]); d1(k, axx + 2, b - 1.5, INK); d1(k, axx + 7, b - 1.5, INK); }
    }
  ];
  function mixHex(a, b2, t) { return mezcla(a, b2, t); }
  var ESCALA_MEDIO = { kaiju: 1.45, robot: 1.3, castillo: 1.3, nave: 1.2, torre: 1.15, letrero: 1.25, hotel: 1.2, barco: 1.25, autocine: 1.2, codigo: 1.1 };
  // piezas de la calle (se mueven con el auto)
  var CINE_CALLE = [
    function cine(k, x, S, o) {   // cine de estreno: marquesina de focos, alfombra roja y flashes
      caja(k, x, S - 46, 50, 46, "#7a2238"); r(k, x - 1, S - 48, 52, 2, "#4a1222");
      for (var cl = 0; cl < 5; cl++) r(k, x + 4 + cl * 10, S - 44, 1, 12, "#9a3a50");
      neon(k, x + 15, S - 56, "CINE", "#ffe14f", o, 11);
      r(k, x + 2, S - 30, 46, 9, "#fff3df"); r(k, x + 2, S - 30, 46, 1, "#e8d8b8");
      for (var f = 0; f < 23; f++) { var on = (Math.floor(o.t * 8) + f) % 3; d1(k, x + 2.5 + f * 2, S - 31, on ? "#ffe066" : "#ff922b"); d1(k, x + 2.5 + f * 2, S - 20.5, on ? "#ff922b" : "#ffe066"); }
      luz(k, x + 25, S - 26, 26, "#ffd88a", 0.35);
      for (var l = 0; l < 4; l++) { var pc = ["#e8423f", "#2d58c4", "#1b1f3b", "#2b8a3e"][l]; r(k, x + 5 + l * 11, S - 28, 8, 5, pc); d1(k, x + 6 + l * 11, S - 27.5, "#ffffff", 0.6); }
      // carteles a los lados de la puerta
      [x + 4, x + 38].forEach(function (cx, i) { r(k, cx, S - 17, 8, 12, "#d9a514"); r(k, cx + 1, S - 16, 6, 10, ["#3a1a50", "#1a3a50"][i]); circ(k, cx + 4, S - 12, 1.5, ["#ff4fa3", "#3fe0ff"][i]); luz(k, cx + 4, S - 11, 6, "#ffd88a", 0.25); });
      r(k, x + 17, S - 17, 16, 17, "#2a0a14"); r(k, x + 18, S - 16, 6.5, 15, "#ffcf7a"); r(k, x + 25.5, S - 16, 6.5, 15, "#ffcf7a"); luz(k, x + 25, S - 8, 10, "#ffcf7a", 0.3);
      r(k, x + 15, S - 1, 20, 1, "#c8202a"); r(k, x + 13, S, 24, 1.5, "#a8182a");
      [x + 13, x + 37].forEach(function (cx) { r(k, cx, S - 5, 1, 5, "#d9a514"); }); hilo(k, x + 13.5, S - 4, x + 37, S - 4, "#c8202a");
      if (hash(Math.floor(o.t * 3) + x | 0) < 0.25) { var fx2 = x + 4 + hash(Math.floor(o.t * 3)) * 42; luz(k, fx2, S - 4, 9, "#ffffff", 0.8); }
    },
    function dino(k, x, S, o) {   // dinosaurio que asoma detrás de un portón con antorchas
      var asoma = Math.max(0, Math.sin(o.t * 0.6)) * 8, y = S - 40 - asoma, ruge = Math.sin(o.t * 0.6) > 0.9;
      var V = tonoCine("#5a7a3a"), Vd = tonoCine("#3a5a24"), Vl = tonoCine("#7a9a4a");
      caja(k, x + 12, y + 6, 20, 14, V); r(k, x + 26, y, 14, 9, V); r(k, x + 28, y + 9 - (ruge ? 0 : 2), 12, ruge ? 4 : 2, Vd);
      for (var dn = 0; dn < 5; dn++) d1(k, x + 29 + dn * 2, y + 9, "#ffffff");
      d1(k, x + 34, y + 2, "#ffe066"); d1(k, x + 34.5, y + 2, INK); r(k, x + 27, y, 10, 1, Vl);
      r(k, x + 30, y + 14, 2, 4, Vd); r(k, x + 14, y + 20, 9, 22, Vd);
      // portón de madera con antorchas
      caja(k, x + 2, S - 32, 4, 32, "#5a3a22"); caja(k, x + 46, S - 32, 4, 32, "#5a3a22");
      r(k, x, S - 36, 52, 4, "#6b4425"); r(k, x, S - 36, 52, 1, "#8a5a33"); r(k, x + 6, S - 26, 40, 26, "#4a2e1a");
      for (var v = 0; v < 40; v += 4) r(k, x + 6 + v, S - 26, 0.5, 26, "#3a2212");
      hilo(k, x + 6, S - 14, x + 46, S - 14, "#2a1a0a");
      fuego(k, x - 1, S - 36, o, 1); fuego(k, x + 49, S - 36, o, 2);
    },
    function globos(k, x, S, o) {   // casita que se lleva un montón de globos
      var y = S - 16 - Math.abs(Math.sin(o.t * 0.5)) * 4;
      caja(k, x + 6, y, 20, 13, "#d8a490"); tri(k, x + 16, y, 25, 8, "#5a7aa8", "#46628a"); r(k, x + 14, y + 6, 4, 7, "#6b4425"); r(k, x + 21, y + 3, 3, 3, "#ffe066"); luz(k, x + 22, y + 4, 5, "#ffd86b", 0.35);
      r(k, x + 9, y + 3, 3, 3, "#ffe066"); r(k, x + 22, y - 6, 2, 4, "#8a4a3a");
      for (var g = 0; g < 46; g++) {
        var gx = x + 16 + Math.cos(g * 2.4) * (g % 10) * 1.7 + Math.sin(o.t + g) * 0.4, gy = y - 18 - Math.sin(g * 2.4) * (g % 10) * 1.2 - (g % 6);
        hilo(k, x + 16, y - 7, gx, gy + 1, "#c9d1d8", 0.6);
        var gc = ["#e8423f", "#ffd43b", "#4dabf7", "#69db7c", "#cc5de8", "#ff922b", "#ff8fc8"][g % 7];
        circ(k, gx, gy, 1.2, gc); d1(k, gx - 0.5, gy - 0.5, mezcla(gc, "#ffffff", 0.6));
      }
    },
    function tiburon(k, x, S, o) {   // canal con aleta de tiburón y letrero de playa
      grad(k, x, S - 3, 64, 3, "#2a4a8a", "#16264a");
      for (var c = 0; c < 64; c += 0.5) if (Math.sin(c * 0.5 + o.t * 3) > 0.85) d1(k, x + c, S - 3, "#bfe8ff");
      var fx = x + 32 + Math.sin(o.t * 0.7) * 24;
      tri(k, fx, S - 3, 8, 8, "#5d6577", "#3a3f5c"); hilo(k, fx - 6, S - 2.5, fx + 6, S - 2.5, "#e8fbff", 0.6);
      r(k, x + 2, S - 28, 1, 25, "#8f99a8"); r(k, x + 2, S - 28, 16, 9, "#fff3df"); r(k, x + 4, S - 26, 12, 1, "#e8423f"); r(k, x + 4, S - 23, 8, 1, "#e8423f"); luz(k, x + 10, S - 24, 8, "#fff3df", 0.2);
    },
    function corona(k, x, S, o) {   // estatua con corona medio enterrada en la arena
      r(k, x - 4, S - 4, 62, 4, tonoCine("#e3c48a")); tri(k, x + 26, S - 2, 58, 7, tonoCine("#e8cf96"));
      var v = "#5fb3a0"; caja(k, x + 16, S - 20, 17, 16, v); r(k, x + 18, S - 15, 3, 2, "#2f6a5a"); r(k, x + 27, S - 15, 3, 2, "#2f6a5a");
      for (var s = 0; s < 5; s++) tri(k, x + 17.5 + s * 3.5, S - 20, 3, 6, v, "#4a9a88");
      r(k, x + 36, S - 34, 3, 30, v); r(k, x + 35, S - 37, 5, 3, "#d9a514"); r(k, x + 36, S - 41, 3, 4, "#ff9f1a"); luz(k, x + 37, S - 40, 8, "#ff9f1a", 0.5);
    },
    function senal(k, x, S, o) {   // reflector que pinta un hueso en las nubes
      caja(k, x + 6, S - 11, 11, 11, "#5d6577"); r(k, x + 8, S - 15, 7, 4, "#c9d1d8");
      var ang = Math.sin(o.t * 0.4) * 0.3 - 1.2;
      for (var j = 0; j < 80; j += 0.5) ra(k, x + 11.5 + Math.cos(ang) * j * -0.6 - (1.5 + j * 0.13), S - 15 - j, 3 + j * 0.26, 0.5, "#fff6c2", 0.15 * (1 - j / 80));
      var hx = x + 11.5 + Math.cos(ang) * 80 * -0.6, hy = S - 100;
      circa(k, hx, hy, 11, "#fff6c2", 0.85); r(k, hx - 7, hy - 1, 14, 3, INK); circ(k, hx - 7, hy - 1, 2, INK); circ(k, hx - 7, hy + 2, 2, INK); circ(k, hx + 7, hy - 1, 2, INK); circ(k, hx + 7, hy + 2, 2, INK);
      luz(k, hx, hy, 18, "#fff6c2", 0.3); luz(k, x + 11.5, S - 15, 6, "#fff6c2", 0.6);
    },
    function autoTiempo(k, x, S, o) {   // auto deportivo plateado que deja dos rastros de fuego
      var y = S + 6;
      for (var f = 0; f < 44; f += 0.5) if (Math.sin(o.t * 10 + f) > -0.3) { d1(k, x - f, y + 3, f % 2 ? "#ff922b" : "#ff6b3d"); d1(k, x - f, y + 6.5, f % 2 ? "#ff6b3d" : "#ffe066"); }
      luz(k, x - 10, y + 5, 12, "#ff6a2a", 0.35);
      caja(k, x, y, 25, 6, "#c9d1d8"); r(k, x + 4, y - 3, 13, 3, "#8f99a8"); r(k, x + 6, y - 2, 9, 2, "#3a3f5c"); for (var g = 0; g < 6; g++) d1(k, x + 2 + g * 4, y + 1, "#7a8090");
      circ(k, x + 5, y + 6, 2, INK); circ(k, x + 20, y + 6, 2, INK); d1(k, x + 5, y + 6, "#c9d1d8"); d1(k, x + 20, y + 6, "#c9d1d8");
      d1(k, x + 24.5, y + 1.5, "#fff6d0"); luz(k, x + 25, y + 2, 5, "#fff6d0", 0.5);
      if (Math.sin(o.t * 6) > 0.7) for (var z = 0; z < 5; z++) hilo(k, x + 12, y - 4, x + 12 + Math.cos(z * 1.3 + o.t) * 9, y - 4 + Math.sin(z * 1.3 + o.t) * 6, "#9fe6f5");
    },
    function alcantarilla(k, x, S, o) {   // un globo rojo junto a la alcantarilla...
      r(k, x + 6, S + 1, 11, 2, "#3a3f5c"); r(k, x + 7, S + 1, 9, 1, INK); for (var b2 = 0; b2 < 4; b2++) d1(k, x + 8 + b2 * 2, S + 1.5, "#5d6577");
      var sx = Math.sin(o.t) * 2, gy = S - 24 + Math.sin(o.t * 1.3) * 2;
      hilo(k, x + 11.5, S, x + 11.5 + sx, gy + 4, "#f4f1ea");
      circ(k, x + 11 + sx, gy, 4, "#e8423f"); circa(k, x + 9.5 + sx, gy - 1.5, 1.2, "#ff9a9a", 0.9); tri(k, x + 11.5 + sx, gy + 5.5, 2, 1.5, "#a8282a");
      luz(k, x + 11.5, S + 1, 4, "#ffe066", 0.3);
    },
    function ruinas(k, x, S, o) {   // edificio destruido con fuego y humo
      caja(k, x, S - 32, 32, 32, tonoCine("#6b6f85"));
      for (var c = 0; c < 32; c += 0.5) rc(k, x + c, S - 32, 0.5, Math.abs(Math.sin(c * 0.7)) * 10 + (c > 20 ? 9 : 0));
      ventanas(k, x, S - 22, 30, 22, o, 919, 0.4);
      fuego(k, x + 6, S - 23, o, 1); humo(k, x + 9, S - 27, o, 0.3);
      r(k, x + 36, S - 4, 13, 4, "#5d6577"); circ(k, x + 39, S, 2, INK); circ(k, x + 46, S, 2, INK); fuego(k, x + 39, S - 4, o, 2);
    },
    function tornado(k, x, S, o) {   // tornado con una vaca volando
      for (var j = 0; j < 64; j += 0.5) { var w = 2 + j * 0.36, cx = x + 20 + Math.sin(j * 0.2 + o.t * 3) * (4 + j * 0.08); ra(k, cx - w, S - j, w * 2, 0.5, j % 4 < 2 ? "#9a94aa" : "#7a7490", 0.5); }
      var vx = x + 20 + Math.cos(o.t * 2) * 17, vy = S - 46 + Math.sin(o.t * 2) * 6;
      r(k, vx, vy, 7, 4, "#ffffff"); r(k, vx + 2, vy + 1, 2, 2, INK); r(k, vx + 4.5, vy + 0.5, 1.5, 1, INK); r(k, vx + 6, vy - 1, 3, 3, "#ffffff"); d1(k, vx + 8, vy - 1.5, "#ffb0c0"); d1(k, vx, vy + 4, INK); d1(k, vx + 5, vy + 4, INK);
    }
  ];
  // edificios de la calle: fachada con tienda iluminada, toldo, neón y azotea
  function edificioCalle(k, x, S, o, sem) {
    var w = 18 + Math.floor(hash(sem) * 18), h = 16 + Math.floor(hash(sem + 1) * 24), c = tonoCine(["#b5838d", "#6d6875", "#8d99ae", "#a5a58d", "#b08968", "#7f5539"][sem % 6]);
    caja(k, x, S - h, w, h, c);
    ventanas(k, x, S - h, w - 3, h - 9, o, sem);
    // tienda de planta baja
    r(k, x + 2, S - 7, w - 4, 7, "#2a1a20"); r(k, x + 3, S - 6, w - 10, 5, "#ffd89a"); r(k, x + w - 6, S - 6, 3, 6, "#3a2228");
    for (var s = 0; s < w - 10; s += 3) r(k, x + 3 + s, S - 6, 0.5, 5, "#c8a070");
    luz(k, x + w / 2 - 2, S - 4, 9, "#ffc870", 0.35);
    var tc = NEON[sem % NEON.length];
    for (var t2 = 0; t2 < w - 2; t2 += 2) r(k, x + 1 + t2, S - 9, 2, 2, t2 % 4 ? "#f4f1ea" : mezcla(tc, "#3a2a40", 0.3));
    if (hash(sem + 2) < 0.5) neon(k, x + 2, S - h + 3, ["PIZZA", "BAR", "VIDEO", "DINER", "24H"][sem % 5], tc, o, sem);
    if (hash(sem + 4) < 0.35) humo(k, x + w / 2, S - h, o, hash(sem + 3));
    return w;
  }
  // las luces se reflejan en el asfalto mojado
  function reflejo(k, x, y0, c, o, ph) {
    for (var j = 0; j < 12; j += 0.5) d1(k, x + Math.sin(j * 1.3 + o.t * 3 + ph) * 0.5, y0 + j, c, 0.35 * (1 - j / 12));
  }
  // el faro del convertible ilumina la calle; su sombra va debajo
  function farosAuto(k, o) {
    var v = o.veh;
    if (!v || !v.faro) return;
    var fx = v.x + v.faro[0] * v.u, fy = v.y + v.faro[1] * v.u, piso = v.y + v.h * v.u;
    sombraSuelo(k, v.x + v.w * v.u * 0.5, piso - 1, v.w * v.u * 0.9, 0.4);
    for (var j = 0; j < 70; j += 0.5) { var w = 1 + j * 0.16, cy = fy + j * 0.06; ra(k, fx + j, cy - w * 0.35, 0.5, Math.min(w, piso - cy + 1), "#fff4c8", 0.2 * (1 - j / 70)); }
    luz(k, fx, fy, 7, "#fff6d8", 0.7);
    if (v.cola) luz(k, v.x + v.cola[0] * v.u, v.y + v.cola[1] * v.u, 5, "#ff3a3a", 0.55);
  }
  var LOTE = 90;
  function cineDibujar(k, o0) {
    var W = k.W, H = k.H, S = o0.S, i, x, m;
    var o = { W: o0.W, H: o0.H, S: S, vx: o0.vx, m: o0.m, t: o0.t, cam: o0.cam, veh: o0.veh, hora: CINE_HORA, noche: true, tarde: true, cine: true, tono: tonoCine,
      luna: { x: Math.round(W * 0.7), y: Math.max(14, Math.round(S * 0.24)), R: 12, llena: true } };
    cielo(k, o, S);
    // bruma rosada en el horizonte
    for (var j = 0; j < 40; j++) ra(k, 0, S - 60 + j, W, 1, "#ff6a8a", 0.004 + j * 0.003);
    // una bicicleta voladora cruza la luna de vez en cuando
    var cb = (o.t % 24) / 24, bx = o.luna.x - 40 + cb * 80, by = o.luna.y + 4 - Math.sin(cb * Math.PI) * 10;
    if (cb < 1) { r(k, bx - 3, by, 7, 1, INK); circ(k, bx - 4, by + 2, 2, INK); circ(k, bx + 4, by + 2, 2, INK); r(k, bx - 1, by - 4, 2, 4, INK); circ(k, bx - 0.5, by - 6, 1.5, INK); r(k, bx + 1.5, by - 3, 2, 2, INK); r(k, bx - 4, by - 3, 2, 2, INK); }
    nubes(k, o, 4, Math.max(8, S - 110), Math.ceil(W / 70));
    // reflectores de estreno detrás de la ciudad
    var gr = rango(o, 0.1);
    for (m = Math.floor(gr[0] / 260) * 260; m < gr[1] + 260; m += 260) reflector(k, col(o, m + 60, 0.1), S - 20, o, m * 0.013, Math.min(150, S));
    // horizonte de rascacielos (muy lejos)
    var f1 = 0.15, g1 = rango(o, f1);
    for (m = Math.floor(g1[0] / 20) * 20; m < g1[1] + 20; m += 20) {
      var id = Math.floor(m / 20), q = hash(id + 77), h = 20 + Math.floor(q * 46), w = 8 + Math.floor(hash(id + 78) * 12), top = S - 6 - h;
      x = col(o, m, f1);
      grad(k, x, top, w, h + 6, "#2a1c4a", "#1a1232");
      if (q > 0.62) { r(k, x + w / 2 - 1.5, top - 3, 3, 3, "#241842"); hilo(k, x + w / 2, top - 3, x + w / 2, top - 10, "#3a2a5a"); var bl = Math.sin(o.t * 3 + id) > 0; d1(k, x + w / 2, top - 10.5, bl ? "#ff4a4a" : "#5a1a2a"); if (bl) luz(k, x + w / 2, top - 10.5, 3, "#ff3a3a", 0.5); }
      else if (q < 0.18) tri(k, x + w / 2, top, w, 7, "#241842");
      for (var vy = top + 1.5; vy < S - 6; vy += 1.5) for (var vx2 = x + 1; vx2 < x + w - 1; vx2 += 1.5) { var qq = h2(id * 37 + Math.round((vx2 - x) * 2), Math.round((vy - top) * 2)); if (qq < 0.32) d1(k, vx2, vy, qq < 0.05 ? "#9fe8ff" : qq < 0.08 ? "#ffb0d8" : "#ffcf6a", 0.45 + qq); }
    }
    for (j = 0; j < 14; j++) ra(k, 0, S - 22 + j, W, 1, "#3a1a50", 0.03 * j);
    // fondo medio: edificios con neones y, cada tanto, una pieza grande de película
    var f2 = 0.4, g2 = rango(o, f2), PASO = 420;
    for (m = Math.floor(g2[0] / 46) * 46 - 46; m < g2[1] + 46; m += 46) {
      var off0 = ((m - PASO / 2) % PASO + PASO) % PASO;
      if (Math.min(off0, PASO - off0) < 95) continue;   // ahí va una pieza grande
      edificioMedio(k, col(o, m, f2), S - 4, o, ((Math.floor(m / 46) % 997) + 997) % 997);
    }
    for (i = Math.floor(g2[0] / PASO) - 1; i <= Math.floor(g2[1] / PASO) + 1; i++) (function (pz, px0) {
      var esc = ESCALA_MEDIO[pz.name] || 1;
      luz(k, px0, S - 40, 46, "#ff5a8a", 0.12);   // la ciudad ilumina a la pieza desde atrás
      escalado(esc, function () { pz(k, px0 / esc, (S - 4) / esc, o); });
    })(CINE_MEDIO[((i % CINE_MEDIO.length) + CINE_MEDIO.length) % CINE_MEDIO.length], col(o, i * PASO + PASO / 2, f2));
    // la calle: edificios, faroles y piezas especiales
    var g3 = rango(o);
    for (i = Math.floor(g3[0] / LOTE) - 1; i <= Math.floor(g3[1] / LOTE) + 1; i++) {
      x = col(o, i * LOTE);
      var tipo = ((i % 3) + 3) % 3;
      if (tipo === 1) CINE_CALLE[((Math.floor(i / 3) % CINE_CALLE.length) + CINE_CALLE.length) % CINE_CALLE.length](k, x, S, o);
      else if (tipo === 0) edificioCalle(k, x, S, o, ((i % 997) + 997) % 997 + 3);
      else if (hash(i + 4000) < 0.6) {
        // terreno baldío con escombros y algún auto abandonado
        for (var e2 = 0; e2 < 5; e2++) { var ex = x + 4 + Math.floor(hash(i * 5 + e2) * 26); tri(k, ex, S, 6 + (e2 % 3) * 2, 2 + (e2 % 3), tonoCine("#8a8494"), tonoCine("#6a6474")); }
        if (hash(i + 4100) < 0.5) { caja(k, x + 10, S - 5, 14, 4, tonoCine("#6b8f9a")); r(k, x + 13, S - 7, 7, 2, tonoCine("#6b8f9a")); circ(k, x + 13, S - 1, 1, INK); circ(k, x + 21, S - 1, 1, INK); }
      }
      // farol de hierro con su luz
      var fx = x + 32;
      r(k, fx, S - 22, 1, 22, "#2a2238"); r(k, fx - 0.5, S - 3, 2, 3, "#2a2238"); hilo(k, fx + 0.5, S - 21, fx + 3, S - 23, "#2a2238"); r(k, fx + 2, S - 23.5, 3, 1.5, "#2a2238");
      d1(k, fx + 2.5, S - 22, "#fff3b0"); d1(k, fx + 3.5, S - 22, "#fff3b0"); luz(k, fx + 3, S - 22, 10, "#ffd88a", 0.55);
      for (var c = 0; c < 20; c += 0.5) ra(k, fx + 3 - c * 0.35, S - 21.5 + c, c * 0.7 + 1, 0.5, "#fff3b0", 0.07);
    }
    // banqueta con estrellas del paseo de la fama
    grad(k, 0, S, W, 3, tonoCine("#b8a8c0"), tonoCine("#8a7a98")); r(k, 0, S + 3, W, 1, tonoCine("#5d5070"));
    var off = (o.m * CPM) % 14;
    for (x = -off; x < W; x += 14) { var sx = x + 3; d1(k, sx + 1, S + 0.5, "#f0c040"); r(k, sx, S + 1, 2.5, 0.5, "#e8a0b8"); d1(k, sx + 0.5, S + 1.5, "#e8a0b8"); d1(k, sx + 1.5, S + 1.5, "#e8a0b8"); d1(k, sx + 1, S + 1, "#f0c040"); }
    // asfalto mojado con reflejos
    grad(k, 0, S + 4, W, 14, "#2a2440", "#1a1628");
    var off2 = (o.m * CPM) % 16;
    for (x = -off2; x < W; x += 16) { r(k, x, S + 10.5, 8, 0.5, "#e8c040"); ra(k, x, S + 11, 8, 0.5, "#e8c040", 0.4); }
    for (i = Math.floor(g3[0] / LOTE) - 1; i <= Math.floor(g3[1] / LOTE) + 1; i++) { x = col(o, i * LOTE); reflejo(k, x + 35, S + 5, "#ffd88a", o, i); reflejo(k, x + 10, S + 5, NEON[((i % 6) + 6) % 6], o, i + 3); }
    // autos que pasan en sentido contrario por el carril de atrás
    for (var a = 0; a < 2; a++) {
      var ax = W + 40 - ((o.t * (34 + a * 9) + a * 300) % (W + 120)), ay = S + 5 + a * 0.5, cc = ["#3a6ad8", "#e8c040"][a];
      caja(k, ax, ay, 16, 3.5, cc); r(k, ax + 3, ay - 2, 8, 2, mezcla(cc, INK, 0.3)); r(k, ax + 4, ay - 1.5, 6, 1.5, "#3a4a6a"); circ(k, ax + 3, ay + 3.5, 1, INK); circ(k, ax + 13, ay + 3.5, 1, INK);
      d1(k, ax, ay + 1, "#fff6d8"); luz(k, ax, ay + 1, 6, "#fff6d8", 0.6); for (var hb = 0; hb < 20; hb += 0.5) ra(k, ax - hb, ay + 0.5 - hb * 0.04, 0.5, 1 + hb * 0.12, "#fff4c8", 0.12 * (1 - hb / 20));
      d1(k, ax + 15.5, ay + 1, "#ff3a3a"); luz(k, ax + 16, ay + 1, 3, "#ff3a3a", 0.4);
    }
    r(k, 0, S + 18, W, H - S - 18, "#16121f");
    farosAuto(k, o);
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
    caja(k, x, S - 18, 28, 18, o.tono("#fff3df")); caja(k, x - 1, S - 22, 30, 4, o.tono("#e8423f"), false); r(k, x, S - 23, 28, 1, o.tono("#c2352f"));
    r(k, x + 10, S - 10, 8, 10, o.noche ? "#ffe066" : "#8fd3ff"); r(k, x + 13, S - 20, 2, 6, "#ffffff"); r(k, x + 11, S - 18, 6, 2, "#ffffff");
    r(k, x + 2, S - 15, 5, 4, o.noche ? "#ffe066" : "#8fd3ff"); r(k, x + 21, S - 15, 5, 4, o.noche ? "#ffe066" : "#8fd3ff");
  }
  function techoAzul(k, x, S, o) {   // tienda: techo azul
    caja(k, x, S - 14, 22, 14, o.tono("#fff3df")); caja(k, x - 1, S - 17, 24, 3, o.tono("#3b6fd8"), false); r(k, x + 8, S - 8, 6, 8, o.noche ? "#ffe066" : "#8fd3ff");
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
      grad(k, x, S - hh, 1, hh, mezcla(colr, INK, 0.08), mezcla(colr, "#ffffff", 0.3));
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
    }, arbol: function (k, x, S, o) { arbolRedondo(k, x, S, o.tono(["#e8742a", "#d9452f", "#f0a32a"][Math.floor(Math.abs(x)) % 3]), o.tono("#f6c05a"), 11); } },
    { n: "Hoenn", en: "Hoenn", agua: true, suelo: "#f0d58c", pasto: "#5fc85a", fondo: function (k, o, S, a, b) {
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
    { n: "Alola", en: "Alola", agua: true, suelo: "#f4e0a0", pasto: "#4fc85a", fondo: function (k, o, S, a, b) {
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
  // ---------- criaturas y entrenadores (diseños propios, al estilo de la saga) ----------
  // bicho(k, x, piso, tipo, o, dir, fase): x = centro, piso = donde pisa; dir 1 mira a la derecha
  var BICHOS = {
    fuego: { c: "#f08a3a", d: "#c8642a", l: "#ffe0b0" }, hoja: { c: "#6cc85a", d: "#3f9a3c", l: "#d8f5a8" }, agua: { c: "#5aa8f0", d: "#3a78c8", l: "#d0ecff" },
    roca: { c: "#a89a88", d: "#7a6c5c", l: "#d8ccb8" }, chispa: { c: "#f4d84a", d: "#c8a82a", l: "#fff8c8" }, rosa: { c: "#ffa8c8", d: "#e07aa0", l: "#fff0f6" },
    sombra: { c: "#8a6ac8", d: "#5a3a98", l: "#d8c8ff" }, nieve: { c: "#e8f4ff", d: "#a8c0e0", l: "#ffffff" }
  };
  var TIPOS = ["fuego", "hoja", "agua", "roca", "chispa", "rosa", "sombra", "nieve"];
  function ojo(k, x, y, cerrado) {
    if (cerrado) { d1(k, x - 0.5, y, INK); d1(k, x, y, INK); return; }
    d1(k, x, y, INK); d1(k, x, y + 0.5, INK); d1(k, x - 0.5, y, "#ffffff");
  }
  function bicho(k, x, piso, tipo, o, dir, ph, salto) {
    var P = BICHOS[tipo] || BICHOS.fuego, s = dir || 1, paso = Math.floor(o.t * 8 + (ph || 0) * 10) % 2, y = piso - (salto || 0);
    // cola según el tipo
    if (tipo === "fuego") {
      linea(k, x - s * 2.5, y - 2.5, x - s * 4, y - 4.5, P.c);
      var fl = Math.sin(o.t * 12 + (ph || 0) * 7) * 0.5;
      circ(k, x - s * 4.5, y - 6 + fl, 1.2, "#ff6a2a"); d1(k, x - s * 4.5, y - 7.5 + fl, "#ffd040"); d1(k, x - s * 4.5, y - 6 + fl, "#fff3b0");
      if (o.noche || o.cine) luz(k, x - s * 4.5, y - 6, 5, "#ff7a2a", 0.4);
    } else if (tipo === "hoja") { tri(k, x - s * 3.5, y - 1.5, 3, 4, P.d); }
    else if (tipo === "agua") { circ(k, x - s * 3, y - 1.5, 1, P.d); }
    else if (tipo === "chispa") { linea(k, x - s * 2.5, y - 2, x - s * 3.5, y - 4, P.d); linea(k, x - s * 3.5, y - 4, x - s * 2.5, y - 5, P.d); linea(k, x - s * 2.5, y - 5, x - s * 4, y - 7, P.c); }
    else if (tipo === "rosa") { circ(k, x - s * 3, y - 2.5, 1.2, P.l); }
    // patas
    if (tipo !== "sombra") {
      r(k, x - 2 + (paso ? 0.5 : 0), y - 1, 1, 1, P.d); r(k, x + 1 - (paso ? 0.5 : 0), y - 1, 1, 1, P.d);
    }
    // cuerpo y cabeza
    if (tipo === "sombra") {
      var fl2 = Math.sin(o.t * 2 + (ph || 0) * 5);
      circa(k, x, y - 4 + fl2, 3, P.c, 0.85);
      for (var w = 0; w < 4; w++) circa(k, x - 2.25 + w * 1.5, y - 1.5 + fl2 + Math.sin(o.t * 5 + w) * 0.4, 0.8, P.c, 0.6);
      d1(k, x + s * 0.5, y - 5 + fl2, "#ffe14f"); d1(k, x + s * 1.5, y - 5 + fl2, "#ffe14f"); r(k, x - 0.5 + s * 0.5, y - 3.5 + fl2, 1.5, 0.5, "#3a1a50");
      if (o.noche || o.cine) luz(k, x, y - 4, 7, "#a87aff", 0.3);
      return;
    }
    circ(k, x, y - 3, 2.6, P.c); circa(k, x + s * 0.3, y - 2, 1.6, P.l, 0.9);
    var hx = x + s * 2.2, hy = y - 5.5;
    circ(k, hx, hy, 2.2, P.c);
    // orejas o adornos de la cabeza
    if (tipo === "fuego" || tipo === "chispa") { tri(k, hx - s * 1, hy - 1.5, 1.6, 2.4, P.c); tri(k, hx + s * 0.8, hy - 1.5, 1.6, 2.4, P.c); d1(k, hx - s * 1, hy - 2.5, tipo === "chispa" ? INK : P.d); }
    else if (tipo === "hoja") { hilo(k, hx, hy - 2, hx - s * 0.5, hy - 3.5, P.d); tri(k, hx - s * 1.2, hy - 3, 2.5, 2, P.c, P.d); }
    else if (tipo === "agua") { circ(k, hx + s * 0.6, hy - 1.8, 0.9, P.l); }
    else if (tipo === "roca") { d1(k, x - 1, y - 4.5, P.d); d1(k, x + 0.5, y - 2, P.d); d1(k, hx, hy - 1.5, P.d); r(k, x - s * 2.5, y - 3, 1, 1.5, P.d); }
    else if (tipo === "rosa") { circa(k, hx - 0.5, hy - 2, 1, P.l, 1); }
    else if (tipo === "nieve") { d1(k, hx - 1, hy - 2.5, "#bfe8ff"); d1(k, hx, hy - 3, "#bfe8ff"); d1(k, hx + 1, hy - 2.5, "#bfe8ff"); }
    circa(k, hx - s * 0.6, hy - 0.8, 0.8, "#ffffff", 0.35);
    ojo(k, hx + s * 0.9, hy - 0.2, false);
    if (tipo === "chispa" || tipo === "rosa") { d1(k, hx + s * 0.5, hy + 1, "#ff6a6a", 0.8); }
    d1(k, hx + s * 2, hy + 0.5, INK);
  }
  // pájaro criatura que vuela
  function ave(k, x, y, o, ph, color) {
    var a = Math.sin(o.t * 10 + ph);
    circ(k, x, y, 1.2, color || "#5a8ad8"); d1(k, x + 1.5, y - 0.5, "#ffb03a"); d1(k, x + 1, y - 0.5, INK); circa(k, x - 0.3, y + 0.4, 0.7, "#ffffff", 0.8);
    var ay = a > 0 ? -2 : 0.5;
    hilo(k, x - 0.5, y - 0.5, x - 2.5, y + ay, color || "#5a8ad8"); hilo(k, x, y - 0.5, x - 2, y + ay - 0.5, color || "#5a8ad8");
    d1(k, x - 2, y + 0.5, color || "#5a8ad8");
  }
  // entrenador: gorra, chamarra, mochila; pose 1 = brazo arriba (lanza)
  var PIELES = ["#ffd8a8", "#e0a370", "#a0663c", "#f0c090"];
  function entrenador(k, x, piso, o, ropa, gorra, dir, pose, ph) {
    var s = dir || 1, piel = PIELES[Math.floor((ph || 0) * 4) % 4], paso = 0;
    r(k, x - 1.5, piso - 4, 1.2, 4, "#2a3a6a"); r(k, x + 0.3, piso - 4, 1.2, 4, "#2a3a6a"); r(k, x - 1.8, piso - 0.5, 1.6, 0.5, INK); r(k, x + 0.2, piso - 0.5, 1.6, 0.5, INK);
    caja(k, x - 2, piso - 8.5, 4, 4.5, ropa, false); r(k, x - 2, piso - 5, 4, 0.5, mezcla(ropa, INK, 0.4));
    r(k, x - s * 3, piso - 8, 1.5, 3.5, "#c8a040");   // mochila
    if (pose === 1) { r(k, x + s * 1.5, piso - 12, 1, 4, ropa); d1(k, x + s * 1.75, piso - 12.5, piel); }
    else r(k, x + s * 1.5 - (s < 0 ? 0.5 : 0), piso - 8, 1, 3.5, ropa);
    circ(k, x, piso - 10.5, 1.8, piel);
    r(k, x - 2, piso - 12.5, 4, 1.4, gorra); r(k, x + s * 1, piso - 11.5, s > 0 ? 2.5 : -2.5, 0.6, gorra); if (s < 0) r(k, x - 3.5, piso - 11.5, 2.5, 0.6, gorra);
    d1(k, x - 0.25, piso - 12.5, "#ffffff");
    d1(k, x + s * 0.8, piso - 10.5, INK);
  }
  function bola(k, x, y, giro) {
    circ(k, x, y, 1.3, "#e8423f"); r(k, x - 1.6, y + 0.25, 3.5, 1.5, "#ffffff"); hilo(k, x - 1.5, y + 0.25, x + 1.8, y + 0.25, INK);
    d1(k, x + 0.25, y + 0.25, "#ffffff"); d1(k, x - 0.5, y - 0.75, "#ff9a9a");
  }
  // escena: un entrenador intenta atrapar a una criatura de la hierba alta
  function escenaCaptura(k, x, S, o, i, R) {
    var c = (o.t + i * 3.3) % 9, tipo = TIPOS[(i * 3 + 1) % TIPOS.length], gx = x + 22, ph = hash(i * 7 + 1);
    entrenador(k, x, S + 9, o, ["#e8423f", "#3b6fd8", "#2b8a3e", "#f08c00"][i % 4], ["#c8202a", "#ffffff", "#1b1f3b", "#e8423f"][i % 4], 1, c > 2 && c < 3 ? 1 : 0, ph);
    hierba(k, gx - 6, S + 10, 18, o);
    if (c < 2 || c >= 7) { var asoma = Math.max(0, Math.sin((c < 2 ? c : c - 7) * Math.PI / 2)) * 4; bicho(k, gx + 3, S + 10 - asoma + 3, tipo, o, -1, ph); hierba(k, gx - 6, S + 12, 18, o); }
    else if (c < 3) { var f = c - 2, bx = x + 1.5 + (gx + 3 - x - 1.5) * f, by = S - 3 - Math.sin(f * Math.PI) * 10 + f * 9; bola(k, bx, by); bicho(k, gx + 3, S + 9.5, tipo, o, -1, ph); if (f > 0.85) luz(k, gx + 3, S + 6, 8, "#ffffff", 0.7); }
    else if (c < 6) { var mv = Math.sin((c - 3) * 9) * (c < 5.4 ? 0.6 : 0); bola(k, gx + 3 + mv, S + 7.5); }
    else { bola(k, gx + 3, S + 7.5); for (var e = 0; e < 3; e++) { var sx = gx + 1 + e * 2, sy = S + 4 - (c - 6) * 6 - e; d1(k, sx, sy, "#ffe14f"); d1(k, sx - 0.5, sy, "#fff6c2"); d1(k, sx + 0.5, sy, "#fff6c2"); d1(k, sx, sy - 0.5, "#fff6c2"); } }
  }
  // escena: batalla entre dos entrenadores con sus criaturas
  function escenaBatalla(k, x, S, o, i) {
    var t1 = TIPOS[(i * 5 + 2) % TIPOS.length], t2 = TIPOS[(i * 5 + 4) % TIPOS.length], c = (o.t + i) % 4;
    entrenador(k, x, S + 9, o, "#3b6fd8", "#e8423f", 1, 0, hash(i + 3));
    entrenador(k, x + 46, S + 9, o, "#7048e8", "#1b1f3b", -1, c < 1 ? 1 : 0, hash(i + 4));
    var ataca = c > 1 && c < 1.6, lunge = ataca ? Math.sin((c - 1) / 0.6 * Math.PI) * 8 : 0, recibe = c > 1.3 && c < 2;
    bicho(k, x + 14 + lunge, S + 10, t1, o, 1, 0.1, ataca ? 2 : 0);
    bicho(k, x + 32 + (recibe ? 1.5 : 0), S + 10, t2, o, -1, 0.6, Math.abs(Math.sin(o.t * 3)) * 0.5);
    if (recibe) { var cx = x + 29, cy = S + 5; for (var e = 0; e < 6; e++) { var an = e * 1.05 + c * 4; hilo(k, cx, cy, cx + Math.cos(an) * 3, cy + Math.sin(an) * 3, "#ffe14f"); } luz(k, cx, cy, 6, "#fff6c2", 0.6); }
    // barras de vida
    r(k, x + 10, S - 2, 8, 1, INK); r(k, x + 10.5, S - 1.75, 7, 0.5, "#69db7c");
    var vida = 7 * (1 - ((o.t + i) % 12) / 16); r(k, x + 28, S - 2, 8, 1, INK); r(k, x + 28.5, S - 1.75, vida, 0.5, vida < 2.5 ? "#e8423f" : vida < 4 ? "#ffd43b" : "#69db7c");
  }
  // escena: criaturas jugando alrededor de un árbol, o una criatura grande dormida
  function escenaJuego(k, x, S, o, i, R) {
    if (i % 2) {
      var an = o.t * 1.4, t1 = TIPOS[(i + 5) % TIPOS.length], t2 = TIPOS[(i + 6) % TIPOS.length];
      R.arbol(k, x + 10, S + 2, o);
      bicho(k, x + 10 + Math.cos(an) * 12, S + 10 + Math.sin(an) * 1.5, t1, o, Math.sin(an) > 0 ? -1 : 1, 0.3, Math.abs(Math.sin(o.t * 6)) * 1.5);
      bicho(k, x + 10 + Math.cos(an + 2.6) * 12, S + 10 + Math.sin(an + 2.6) * 1.5, t2, o, Math.sin(an + 2.6) > 0 ? -1 : 1, 0.8, Math.abs(Math.sin(o.t * 6 + 1)) * 1.5);
    } else {
      var X = x + 10, Y = S + 10, resp = Math.sin(o.t * 1.2) * 0.6, cc = ["#3a7a8a", "#6a5a9a", "#8a6a4a"][i % 3];
      circ(k, X, Y - 6, 7 + resp, cc); circa(k, X + 1, Y - 4, 5 + resp, "#f4e6cc", 1); circ(k, X - 4, Y - 12, 2, cc); circ(k, X + 4, Y - 12, 2, cc);
      r(k, X - 2.5, Y - 8, 2, 0.5, INK); r(k, X + 1, Y - 8, 2, 0.5, INK); r(k, X - 1, Y - 6, 2, 0.5, mezcla(cc, INK, 0.4));
      r(k, X - 7, Y - 1, 3, 1, mezcla(cc, INK, 0.3)); r(k, X + 4, Y - 1, 3, 1, mezcla(cc, INK, 0.3));
      for (var z = 0; z < 3; z++) { var zt = ((o.t * 0.5 + z / 3) % 1), zx = X + 6 + zt * 6, zy = Y - 14 - zt * 10; d1(k, zx, zy, "#ffffff", 1 - zt); d1(k, zx + 0.5, zy, "#ffffff", 1 - zt); d1(k, zx, zy + 1, "#ffffff", 1 - zt); d1(k, zx + 0.5, zy + 1, "#ffffff", 1 - zt); d1(k, zx + 0.25, zy + 0.5, "#ffffff", 1 - zt); }
      bicho(k, X + 13, Y, TIPOS[(i + 2) % TIPOS.length], o, -1, 0.5, 0);
    }
  }
  function pokeDibujar(k, o) {
    var W = k.W, H = k.H, S = o.S, rg = rango(o), i, x;
    cielo(k, o, S - 6);
    nubes(k, o, 4, Math.max(8, S - 80), Math.ceil(W / 50));
    // bandadas de criaturas voladoras de día; de noche, fantasmitas y bichos de luz
    for (var av = 0; av < 3; av++) {
      var anch = W + 120, axx = (((hash(av + 600) * anch + o.t * (7 + av * 2)) % anch) + anch) % anch - 60, ayy = 12 + hash(av + 601) * Math.max(10, S - 90) + Math.sin(o.t * 0.8 + av) * 3;
      if (o.noche) bicho(k, W - axx, ayy + 10, "sombra", o, -1, av);
      else for (var a2 = 0; a2 < 3 + av; a2++) ave(k, axx - a2 * 5 - (a2 % 2) * 2, ayy + (a2 % 2) * 2.5 + Math.abs(a2 - 1) * 0.5, o, av * 3 + a2, ["#5a8ad8", "#d87a3a", "#8a6ac8"][av]);
    }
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
        var tx = col(o, mm), q = h2(mm, i), dm = mm - i * REGION;
        if (tx < -30 || tx > W + 30) continue;
        if ((dm > 205 && dm < 330) || (dm > 395 && dm < 540) || (dm > 575 && dm < 670)) continue;   // ahí van las escenas
        if (q < 0.45) R.arbol(k, tx, S, o);
        else if (q < 0.7) hierba(k, tx, S + 10, 16, o);
        else if (q < 0.74) pokebola(k, tx, S + 11);
        else { r(k, tx, S - 4, 1, 5, "#8a5a33"); r(k, tx + 4, S - 4, 1, 5, "#8a5a33"); r(k, tx, S - 3, 5, 1, "#c98b4c"); }
      }
      // arco de entrada a la región
      caja(k, x0 - 1, S - 30, 3, 30, o.tono("#8a5a33")); caja(k, x0 - 4, S - 32, 9, 3, o.tono("#6b4425"), false);
      // agua con criaturas que saltan
      if (R.agua) for (var pz = 0; pz < 3; pz++) {
        var cz = ((o.t * 0.45 + pz * 0.37) % 1.6), zx = col(o, i * REGION + 150 + pz * 190, 0.3);
        if (cz < 1 && zx > a && zx < b) { var zy = S - 10 - Math.sin(cz * Math.PI) * 9; circ(k, zx + cz * 10, zy, 1.4, pz === 1 ? "#ffb03a" : "#f06a5a"); tri(k, zx + cz * 10 - 2, zy + 1, 2, 2, "#ffd0a0"); d1(k, zx + cz * 10 + 0.8, zy - 0.5, INK); if (cz < 0.15 || cz > 0.85) for (var sp2 = 0; sp2 < 4; sp2++) d1(k, zx + cz * 10 - 1.5 + sp2, S - 12 - (sp2 % 2), "#e8fbff"); }
      }
      if (R.agua) { var sx2 = col(o, i * REGION + 520, 0.3), ss = (o.t * 0.3) % 2; if (ss < 1 && sx2 > a && sx2 < b) for (var sg = 0; sg < 9; sg++) { var u = ss * 1.4 - sg * 0.09; if (u < 0 || u > 1) continue; circ(k, sx2 + u * 30, S - 11 - Math.sin(u * Math.PI) * 14, 2.4 - sg * 0.12, sg ? "#3a6ad8" : "#2a4ab8"); if (!sg) { d1(k, sx2 + u * 30 + 1, S - 12.5 - Math.sin(u * Math.PI) * 14, "#ffe14f"); tri(k, sx2 + u * 30, S - 13 - Math.sin(u * Math.PI) * 14, 2, 2.5, "#e8fbff"); } } }
      // escenas de la región: una captura, una batalla y criaturas jugando o dormidas
      var e1 = col(o, i * REGION + 230), e2 = col(o, i * REGION + 420), e3 = col(o, i * REGION + 600);
      if (e1 > -50 && e1 < W + 10) escenaCaptura(k, e1, S, o, i, R);
      if (e2 > -60 && e2 < W + 10) escenaBatalla(k, e2, S, o, i);
      if (e3 > -40 && e3 < W + 10) escenaJuego(k, e3, S, o, i, R);
      // de noche, bichos de luz sobre la hierba
      if (o.noche) for (var lc = 0; lc < 6; lc++) { var lx2 = a + hash(lc + i * 9) * (b - a) + Math.sin(o.t * 0.7 + lc) * 4, ly2 = S - 4 - hash(lc + 40) * 14 + Math.cos(o.t * 0.9 + lc) * 2, br = Math.max(0, Math.sin(o.t * 2 + lc * 1.7)); if (br > 0.1) { d1(k, lx2, ly2, "#e6ff7a", br); luz(k, lx2, ly2, 3, "#c8ff5a", br * 0.5); } }
    }
    // una criatura acompaña a la bici, corriendo detrás
    var vh = o.veh;
    bicho(k, vh ? vh.x - 4 : o.vx - 23, vh ? vh.y + vh.h * vh.u - 0.5 : S + 11, "fuego", o, 1, 0.2, Math.abs(Math.sin(o.t * 9)) * 1.2);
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
    geografia: { veh: "avion", escala: [2, 1], alto: [130, 90], subir: [120, 70], zonas: geoZonas, dibujar: geoDibujar, centro: true,
      curva: function (W, dx) { var R = Math.max(W * 2.4, 520); return Math.abs(dx) >= R ? R : R - Math.sqrt(R * R - dx * dx); } },
    deportes: { veh: "corre", sombra: true, escala: [2, 1.5], alto: [-36, -28], zonas: depZonas, dibujar: depDibujar },
    cine: { veh: "auto", escala: [2, 1], alto: [-44, -30], zonas: cineZonas, dibujar: cineDibujar },
    pokemon: { veh: "bici", sombra: true, escala: [2, 1], alto: [-36, -26], zonas: pokeZonas, dibujar: pokeDibujar }
  };
  function dibujar(cat, cv, o) {
    var T = TEMAS[cat];
    if (!T) return;
    var k = capa(cv, o.W, o.H);
    o.cam = o.m * CPM;
    k.luces = [];
    T.dibujar(k, o);
    // sombra del corredor o de la bici en el suelo
    var v = o.veh;
    if (v && T.sombra) sombraSuelo(k, v.x + v.w * v.u * 0.5, v.y + v.h * v.u - 0.5, v.w * v.u * 0.85, 0.3);
    brillos(k);
    k.c.putImageData(k.img, 0, 0);
  }
  root.Viajes = { CPM: CPM, tiene: function (cat) { return !!TEMAS[cat]; }, tema: function (cat) { return TEMAS[cat]; }, dibujar: dibujar };
})(typeof window !== "undefined" ? window : globalThis);
