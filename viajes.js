// Viajes de las categorías que avanzan de lado.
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
  // Altura y color de las dos capas de relieve detrás de la curva del planeta.
  var GEO_RELIEVE = {
    selva: [28, 17, "#79aa92", "#498260"], templado: [19, 10, "#91b2a4", "#659175"],
    medit: [29, 14, "#aab18c", "#8b9b6d"], desierto: [16, 8, "#d5b789", "#c89e68"],
    rojo: [33, 16, "#c89178", "#a96859"], seco: [17, 8, "#b3ba8f", "#8d9c69"],
    monte: [44, 24, "#88a8ad", "#5e8b77"], costa: [17, 7, "#8ab3a7", "#6c9b83"],
    isla: [18, 9, "#93b3a2", "#6e9474"], mar: [0, 0, "#96bac9", "#84adbc"]
  };
  var BIO_ORILLA = ["#d2c08f", "#b7ae80", "#e1d7a8"];
  var BIO_BAJIO = ["#77b6b7", "#619aa9", "#a3d0c1"];

  function suavizaBorde(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  function geoRelieve(k, o, x, y, m, bioma, vecino, f, orilla) {
    if (bioma === "mar") return;
    var a = GEO_RELIEVE[bioma], b = GEO_RELIEVE[vecino];
    var costa = suavizaBorde(orilla / 72);
    if (costa < 0.02) return;
    for (var c = 0; c < 2; c++) {
      var u = m * CPM - o.cam * (c ? 0.26 : 0.48);
      var forma = 0.29 + Math.abs(Math.sin(u / (c ? 26 : 48))) * 0.53 + Math.sin(u / (c ? 11 : 19)) * 0.14;
      var alto = Math.round((a[c] + (b[c] - a[c]) * f) * forma * costa);
      var base = mezcla(a[c + 2], b[c + 2], f);
      var color = o.tono(base), franja = o.tono(mezcla(base, c ? "#d8d59f" : "#e0e5d4", 0.27));
      r(k, x, y - alto, 1, alto + 1, color);
      r(k, x, y - alto, 1, 0.5, franja);
      if (c && alto > 7) {
        var plano = y - 2 - Math.round(alto * 0.43);
        r(k, x, plano, 1, 1, o.tono(mezcla(base, "#4c6470", 0.24)));
        if (Math.sin(u / 11) > 0.38) r(k, x, plano + 2.5, 1, 0.5, franja);
      }
    }
  }
  function geoTramo(m) { var u = ((m % VUELTA) + VUELTA) % VUELTA; return Math.floor(u / TRAMO); }
  // Distancia a una playa, positiva en tierra. Las islas del mar tienen costas continuas.
  function geoOrilla(i, dentro) {
    var bioma = GEO[i].bio;
    if (bioma === "mar") return Math.max(9 - Math.abs(dentro - 210), 6 - Math.abs(dentro - 420), -60 - dentro, dentro - TRAMO - 60);
    if (bioma === "isla") return 150 - Math.abs(dentro - TRAMO / 2);
    var antes = GEO[(i + GEO.length - 1) % GEO.length].bio, despues = GEO[(i + 1) % GEO.length].bio;
    var inicio = antes === "mar" || antes === "isla" || antes === "costa" ? 60 : -140;
    var fin = bioma === "costa" ? 400 : despues === "mar" || despues === "isla" ? TRAMO - 60 : TRAMO + 140;
    return Math.min(dentro - inicio, fin - dentro);
  }
  function geoTierra(m) {
    return geoOrilla(geoTramo(m), ((m % TRAMO) + TRAMO) % TRAMO) > 0;
  }
  // maravillas: x = centro, b = suelo
  var MARAVILLA = [
    function chichen(k, x, b) {
      var piedra = "#b9b4a6", sombra = "#8e897c", claro = "#dcd7ca", oscuro = "#6a655a";
      for (var s = 0; s < 6; s++) { var w = 40 - s * 6; r(k, x - w / 2, b - 4 - s * 4, w, 4, piedra); r(k, x + w / 4, b - 4 - s * 4, w / 4, 4, sombra); r(k, x - w / 2, b - 4 - s * 4, w, 1, claro); r(k, x - w / 2, b - 1 - s * 4, w, 0.5, sombra); }
      r(k, x - 3, b - 24, 6, 24, "#7d786c"); for (var e = 0; e < 24; e += 2) { r(k, x - 3, b - 24 + e, 6, 1, oscuro); r(k, x - 3, b - 24 + e, 6, 0.5, "#9a9588"); }
      r(k, x - 4, b - 24, 1, 24, oscuro); r(k, x + 3, b - 24, 1, 24, oscuro);
      r(k, x - 6, b - 31, 12, 7, piedra); r(k, x - 6, b - 31, 12, 1, claro); r(k, x - 7, b - 32, 14, 1, oscuro); r(k, x - 2, b - 29, 4, 5, "#3a3530"); r(k, x + 3, b - 31, 3, 7, sombra);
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
    function eiffel(k, x, b, o) {
      var lit = o && o.noche, c = lit ? "#e0a030" : "#7a5c3e", cl = lit ? "#ffd870" : "#9c7a52";
      for (var j = 0; j < 52; j++) {
        var w = j < 10 ? 12 - j * 0.4 : j < 26 ? 8 - (j - 10) * 0.22 : Math.max(1, 4.5 - (j - 26) * 0.14);
        w = Math.round(w);
        p(k, x - w, b - j, c); p(k, x + w, b - j, c);
        if (j % 3 === 0 && w > 1) linea(k, x - w, b - j, x + w, b - j - 3, cl);
      }
      for (var a = -6; a <= 6; a++) p(k, x + a, b - 7 + Math.round(a * a / 9), c);
      r(k, x - 9, b - 11, 18, 2, c); r(k, x - 5, b - 26, 10, 2, c); r(k, x - 2, b - 44, 4, 1, c); r(k, x, b - 56, 1, 4, c);
      if (lit) { luz(k, x, b - 8, 16, "#ffcf5a", 0.4); luz(k, x, b - 28, 12, "#ffcf5a", 0.35); luz(k, x, b - 50, 8, "#fff3b0", 0.4); if (Math.sin(o.t * 1.2) > 0) for (var f = 0; f < 30; f++) ra(k, x + 1 + f, b - 56 - f * 0.25, 1, 1, "#fff6c2", 0.4 - f / 80); }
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
      r(k, x - 4, b - 15, 8, 12, "#c9c0ae"); r(k, x - 3, b - 14, 6, 11, "#8f8778");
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
  // Cada maravilla se pinta una vez en un sprite con contorno un tono más oscuro que su color (no negro);
  // así también se tiñe con la luz de la hora como todo lo demás. El mar (2, 10) y la Torre Eiffel de noche se pintan directo.
  var MONU = {}, MONU_VIVO = { 2: 1, 10: 1 };
  function monumento(i) {
    if (MONU[i]) return MONU[i];
    var W = 160, H = 72, FW = W * Z, FH = H * Z, d = new Uint32Array(FW * FH);
    var t = { W: W, H: H, FW: FW, FH: FH, d: d, luces: [], memo: {}, filas: new Uint32Array(FH), clip: 0 };
    MARAVILLA[i](t, 80, 68, { t: 0, noche: false, tarde: false, tono: function (c) { return c; } });
    var pal = [], ix = {}, x0 = FW, x1 = 0, y0 = FH, y1 = 0, x, y, q;
    function hex(v) { var s = "#", c = [v & 255, (v >>> 8) & 255, (v >>> 16) & 255]; for (var j = 0; j < 3; j++) s += (c[j] < 16 ? "0" : "") + c[j].toString(16); return s; }
    function idx(h) { if (ix[h] === undefined) { ix[h] = pal.length; pal.push(h); } return ix[h]; }
    var out = new Int16Array(FW * FH);
    for (q = 0; q < d.length; q++) out[q] = d[q] ? idx(hex(d[q])) : -1;
    for (y = 1; y < FH - 1; y++) for (x = 1; x < FW - 1; x++) {
      q = y * FW + x;
      if (!d[q]) { var v = d[q + FW] || d[q - 1] || d[q + 1]; if (v) out[q] = idx(mezcla(hex(v), INK, 0.45)); }
      if (out[q] >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    var w = x1 - x0 + 1, h = y1 - y0 + 1, dd = new Int16Array(w * h);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) dd[y * w + x] = out[(y + y0) * FW + x + x0];
    return (MONU[i] = { w: w, h: h, d: dd, pal: pal, ox: x0 - 80 * Z, oy: y0 - 68 * Z });
  }
  function maravilla(k, gi, x, b, o) {
    if (MONU_VIVO[gi] || (gi === 3 && o.noche)) { MARAVILLA[gi](k, x, b, o); return; }
    var s = monumento(gi);
    pegar(k, s, x * Z + s.ox, b * Z + s.oy, false, o);
    if (gi === 7) {
      // Taj Mahal: puerta encendida de noche y el estanque largo con su reflejo
      r(k, x - 3, b - 14, 6, 11, o.noche ? "#ffe9a8" : o.tono("#8f8778"));
      if (o.noche) luz(k, x, b - 9, 8, "#ffe9a8", 0.4);
      r(k, x - 21, b, 42, 5, o.tono("#c9c0ae")); r(k, x - 20, b + 0.5, 40, 4, o.tono(o.noche ? "#24346a" : "#5fa8d8"));
      for (var j = 0; j < 7; j++) { var al = 0.45 - j * 0.05; ra(k, x - 8 + j * 0.5, b + 1 + j * 0.5, 16 - j, 0.5, o.tono("#f4f1ea"), al); }
      ra(k, x - 22.5, b + 1, 2, 3, o.tono("#f4f1ea"), 0.35); ra(k, x + 20.5, b + 1, 2, 3, o.tono("#f4f1ea"), 0.35);
      if (Math.sin(o.t * 2) > 0.3) d1(k, x + 6 + Math.sin(o.t) * 4, b + 2, "#ffffff");
    }
  }

  function entornoMaravilla(k, gi, x, y, o) {
    var i, t = o.tono;
    if (gi === 1 || gi === 3) {
      // Manhattan y el barrio bajo de París, detrás del monumento.
      for (i = -6; i <= 6; i++) {
        var u = x + i * 7 - 2, h = 5 + Math.floor(hash(gi * 82 + i) * (gi === 1 ? 17 : 8));
        if (gi === 3 && Math.abs(i) < 3) continue;
        var pared = t(gi === 1 ? "#64788e" : "#a98e80"), techo = t(gi === 1 ? "#8297a6" : "#705f69");
        caja(k, u, y - 1.5 - h, 6, h, pared);
        if (gi === 3) tri(k, u + 3, y - 1.5 - h, 7, 3, techo);
        else r(k, u + 1, y - 3.5 - h, 4, 2, techo);
        for (var v = 3; v < h; v += 3) d1(k, u + 1 + (v % 2) * 2, y - 1.5 - v, o.noche ? "#d5ac74" : techo);
      }
    } else if (gi === 0 || gi === 4 || gi === 7 || gi === 9) {
      for (i = 0; i < 6; i++) {
        var lado = i < 3 ? -1 : 1, pos = x + lado * (32 + (i % 3) * 7), base = y - 1 + hash(i + gi) * 3;
        if (gi === 0) palmera(k, pos, base, o.t, i);
        else if (gi === 4 || gi === 7) pino(k, pos, base, t("#608157"), t("#415f4e"), 7 + i % 3);
        else {
          r(k, pos, base - 4, 1, 4, t("#695344"));
          circ(k, pos, base - 5, 2.5 + i % 2, t("#ca9ba9"));
          circ(k, pos - 1, base - 6, 1.5, t("#edbfbd"));
        }
      }
    } else if (gi === 5 || gi === 6 || gi === 13) {
      // Dunas, roca en estratos y terrazas cultivadas junto al camino.
      var color = t(gi === 5 ? "#edcb8d" : gi === 6 ? "#de9b73" : "#78935a");
      var sombra = t(gi === 5 ? "#bc945b" : gi === 6 ? "#9c624f" : "#526d52");
      for (i = 0; i < 3; i++) {
        var ancho = 10 + i * 7;
        r(k, x - 36 - i * 3, y + i * 2, ancho, 1, color);
        r(k, x - 36 - i * 3, y + i * 2 + 1, ancho - 1, 0.5, sombra);
        r(k, x + 24 - i * 2, y + i * 2, ancho, 1, color);
      }
    }
  }
  function geoDibujar(k, o) {
    var W = k.W, H = k.H, S = o.S, R = Math.max(W * 2.4, 520), cx = o.vx, cy = S + R, th = o.m;
    cielo(k, o, S + 20);
    nubes(k, o, 6, Math.max(10, S - 60), Math.ceil(W / 40), 0.1);
    pajaros(k, o, 10, S - 50);
    // globos aerostáticos y un dirigible a lo lejos
    for (var gl = 0; gl < 3; gl++) {
      var gan = W + 60, gx = (((hash(gl + 520) * gan - o.cam * 0.05 + o.t * (1 + gl * 0.4)) % gan) + gan) % gan - 30, gy = 14 + hash(gl + 521) * Math.max(10, S - 70) + Math.sin(o.t * 0.6 + gl) * 2;
      if (gl < 2) { var gc = ["#e8423f", "#ffd43b"][gl]; circ(k, gx, gy, 2.6, gc); r(k, gx - 0.5, gy - 2.6, 1, 5.2, mezcla(gc, "#ffffff", 0.4)); circa(k, gx - 1, gy - 1, 1, "#ffffff", 0.5); hilo(k, gx - 1.5, gy + 2, gx - 0.5, gy + 4, "#5a4636"); hilo(k, gx + 1.5, gy + 2, gx + 0.5, gy + 4, "#5a4636"); r(k, gx - 0.75, gy + 4, 1.5, 1, "#a86b33"); if (o.noche) luz(k, gx, gy + 3, 3, "#ffb03a", 0.5); }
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
      var gi = geoTramo(m), bioma = GEO[gi].bio, dentro = ((m % TRAMO) + TRAMO) % TRAMO;
      var orilla = geoOrilla(gi, dentro), tierra = orilla > 0;
      var bio = BIO[tierra ? bioma === "mar" ? "isla" : bioma : "mar"];
      var n = dentro < TRAMO / 2 ? -1 : 1;
      var vecino = GEO[(gi + n + GEO.length) % GEO.length].bio;
      var f = suavizaBorde(1 - Math.min(dentro, TRAMO - dentro) / 145) * 0.5;
      if (f > 0 && tierra && geoOrilla((gi + n + GEO.length) % GEO.length, n > 0 ? 0 : TRAMO) > 0 && vecino !== bioma) {
        var próximo = BIO[vecino];
        bio = [mezcla(bio[0], próximo[0], f), mezcla(bio[1], próximo[1], f), mezcla(bio[2], próximo[2], f)];
      }
      var franjaCosta = 1 - suavizaBorde(Math.abs(orilla) / (tierra ? 55 : 78));
      if (franjaCosta > 0) {
        var costa = tierra ? BIO_ORILLA : BIO_BAJIO;
        bio = [mezcla(bio[0], costa[0], franjaCosta), mezcla(bio[1], costa[1], franjaCosta), mezcla(bio[2], costa[2], franjaCosta)];
      }
      var c0 = o.tono(bio[0]), c1 = o.tono(bio[1]), c2 = o.tono(bio[2]);
      if (tierra) {
        geoRelieve(k, o, x, ys2, m, bioma, vecino, f, orilla);
        var ond = Math.round(Math.sin(m * 0.023) * 2.7 + Math.cos(m * 0.055) * 0.8);
        // En vista lateral, la playa se curva hacia el primer plano. Los islotes no ocupan toda la columna.
        var finTierra = Math.min(H, ys2 + Math.round(bioma === "mar" ? 2 + orilla * 0.55 : 3 + orilla * 2.8));
        if (finTierra < H) {
          var bajío = o.tono(BIO_BAJIO[0]), fondoMar = o.tono(BIO.mar[0]);
          r(k, x, finTierra, 1, H - finTierra, fondoMar);
          r(k, x, finTierra, 1, Math.min(H - finTierra, 7), mezcla(bajío, fondoMar, suavizaBorde(orilla / 34) * 0.42));
          if (finTierra + 7 < H) r(k, x, finTierra + 7, 1, 3, mezcla(bajío, fondoMar, 0.72));
          var pleamar = 0.28 + Math.sin(m * 0.13 + o.t * 1.4) * 0.16;
          ra(k, x, finTierra + 0.5, 1, 0.5, o.tono("#ecf1da"), pleamar);
        }
        r(k, x, ys2, 1, 1, c2); r(k, x, ys2 + 1, 1, finTierra - ys2 - 1, c0);
        if (ys2 + 14 + ond < finTierra) r(k, x, ys2 + 14 + ond, 1, finTierra - ys2 - 14 - ond, mezcla(c0, c1, 0.36));
        if (ys2 + 6 + ond * 0.5 < finTierra) r(k, x, ys2 + 6 + ond * 0.5, 1, 0.5, mezcla(c0, c2, 0.47));
        for (var yy = ys2 + 3; yy < finTierra; yy += 5) if (h2(Math.floor(m / 3), yy) < 0.35) p(k, x, yy, c1);
        if (noche && h2(Math.floor(m), 7) < 0.05) { var b = 0.5 + 0.5 * Math.sin(o.t * 3 + m); pa(k, x, ys2 + 2 + (Math.floor(m) % 4), "#ffe066", 0.5 + b * 0.5); }
      } else {
        r(k, x, ys2, 1, H - ys2, c0);
        r(k, x, ys2, 1, 3, mezcla(c0, c2, 0.47));
        r(k, x, ys2 + 14 + Math.round(Math.sin(m * 0.04) * 2), 1, H - ys2 - 12, mezcla(c0, c1, 0.40));
        if (franjaCosta > 0.32) {
          var espuma = 1 + Math.sin(m * 0.075 - o.t * 1.25) * 1.1;
          ra(k, x, ys2 + espuma, 1, 0.75, o.tono("#ecf1da"), franjaCosta * 0.85);
          ra(k, x, ys2 + espuma + 2, 1, 0.5, o.tono("#acd8cd"), franjaCosta * 0.47);
        }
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
      if (cen < 110 || geoOrilla(geoTramo(dm), u % TRAMO) < 19 || h2(dm, 3) < 0.35) continue;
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
      var id = ((i % GEO.length) + GEO.length) % GEO.length;
      entornoMaravilla(k, id, lx, lb, o);
      maravilla(k, id, lx, lb, o);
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
  var UNION_DEP = 16;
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
  // Cubiertas de estadio, tribunas abiertas y pabellones acristalados.
  var CUBIERTAS_DEP = ["anillo", "marquesina", "cristal", "abierta", "abierta", "marquesina", null, "cristal", null, "piscina", "anillo", null];
  var PINO_DEP = pinito("#416e61", true);
  function cubiertaDeportiva(k, o, inicio, fin, a, b, y, tipo, color) {
    var claro = o.tono("#b9c7d0"), sombra = o.tono("#485d73"), viga = o.tono("#64798a");
    var ancho = fin - inicio, centro = (inicio + fin) / 2;
    if (tipo === "anillo" || tipo === "cristal" || tipo === "piscina") {
      var alto = tipo === "piscina" ? 14 : 21, vidrio = tipo === "piscina" ? "#6cb1c5" : "#759cb8";
      for (var x = Math.ceil(a); x < b; x++) {
        var u = 2 * (x - centro) / ancho, techo = y - Math.round(Math.max(0, 1 - u * u) * alto);
        r(k, x, techo, 1, y - techo + 1, tipo === "anillo" ? sombra : o.tono(vidrio));
        r(k, x, techo, 1, 0.75, claro);
        r(k, x, techo + 1 + (y - techo) * 0.38, 1, 0.5, viga);
        if (Math.floor(x - inicio) % 12 === 1) r(k, x, techo + 1, 1, y - techo + 1, sombra);
      }
      if (tipo === "cristal") r(k, a, y - 6, b - a, 1, o.tono(color));
    } else if (tipo === "marquesina") {
      r(k, a, y - 8, b - a, 6, sombra);
      r(k, a, y - 9, b - a, 1, claro);
      r(k, a, y - 5, b - a, 0.75, o.tono(color));
      for (var j = inicio + 10; j < fin; j += 15) {
        if (j < a - 10 || j > b + 2) continue;
        hilo(k, j, y - 8, j + 8, y - 2, claro);
        hilo(k, j + 8, y - 8, j + 8, y, viga);
      }
    } else for (var t = inicio + 9; t < fin; t += 14) {
      if (t < a - 9 || t > b + 1) continue;
      r(k, t, y - 5, 0.75, 5, viga);
      r(k, t, y - 5, 7, 0.75, claro);
    }
  }

  // Dos niveles con pasillos, accesos y elementos fijos en coordenadas del recinto.
  function gradas(k, o, inicio, fin, x0, x1, S, colr, i) {
    var top = S - 34, noche = o.noche, mid = (inicio + fin) / 2;
    var tipo = CUBIERTAS_DEP[((i % DEP.length) + DEP.length) % DEP.length];
    cubiertaDeportiva(k, o, inicio, fin, x0, x1, top - 2, tipo, colr);
    for (var f = 0; f < 8; f++) {
      var y = top + f * 4, arriba = f < 4;
      r(k, x0, y, x1 - x0, 4, o.tono(arriba ? mezcla(colr, INK, 0.32 + (f % 2) * 0.08) : f % 2 ? mezcla(colr, INK, 0.1) : mezcla(colr, "#ffffff", 0.08)));
      r(k, x0, y + 3.5, x1 - x0, 0.5, o.tono(mezcla(colr, INK, arriba ? 0.55 : 0.3)));
      for (var x = inicio + Math.max(0, Math.ceil((x0 - inicio) / 2)) * 2; x < x1; x += 2) {
        if (x < 0 || x >= k.W) continue;
        var wx = Math.floor((x - o.vx) / CPM / 2.5 + o.m / 2.5), h = h2(wx * 2 + f, i * 31 + 7);
        if (h < 0.15) continue;
        var ola = Math.sin(wx * 0.15 - o.t * 4) > 0.85 ? 1 : 0, sube = (h * 10 | 0) % 7 === 0 && Math.sin(o.t * 6 + wx) > 0.5 ? 1 : 0;
        var gente = ["#ffd8a8", "#e0a370", "#a0663c", "#6b4425"][(h * 40 | 0) % 4], ropa = ["#ffffff", "#ffd43b", "#e8423f", "#4dabf7", colr][(h * 97 | 0) % 5];
        if (arriba) { gente = mezcla(gente, INK, 0.3); ropa = mezcla(ropa, INK, 0.3); }
        p(k, x, y - ola - sube, o.tono(gente)); p(k, x, y + 1 - ola - sube, o.tono(ropa));
        // de noche: celulares y pulseras de luz de colores
        if (noche && h > 0.88 && Math.sin(o.t * 2 + wx * 1.3 + f) > -0.2) { var lc = ["#ffe066", "#7fd8ff", "#ff8ad8", "#ffffff", "#8affb0"][(h * 977 | 0) % 5]; d1(k, x + 0.5, y - 0.5 - ola - sube, lc); if (h > 0.97) luz(k, x + 0.5, y - ola, 2, lc, 0.5); }
      }
    }
    // sombra del techo sobre las filas de arriba y el pasillo entre los dos pisos (con anuncios)
    ra(k, x0, top, x1 - x0, 5, INK, 0.28);
    var gris = o.tono("#9aa9b6"), oscuro = o.tono("#536779");
    for (var acceso = inicio + 24; acceso < fin - 10; acceso += 35) {
      if (acceso < x0 - 6 || acceso > x1) continue;
      r(k, acceso, top + 3, 4, 29, oscuro);
      for (var es = 0; es < 9; es++) r(k, acceso, top + 4 + es * 3, 4, 0.65, gris);
      r(k, acceso + 4, top + 3, 0.6, 28, o.tono("#d0d5d9"));
      r(k, acceso - 1, S - 6, 6, 5, oscuro); r(k, acceso, S - 5, 4, 4, o.tono("#304052"));
      if (noche) { r(k, acceso + 0.5, S - 6, 3, 0.75, "#ffdb95"); luz(k, acceso + 2, S - 5, 4, "#ffdb95", 0.28); }
    }
    r(k, x0, top + 15.5, x1 - x0, 1.5, o.tono("#3a3f5c"));
    for (var x3 = inicio + 4; x3 < x1; x3 += 26) if (x3 > x0 - 14) r(k, x3, top + 15.75, 14, 1, ["#ffd43b", "#ffffff", "#69db7c", "#ff922b"][((x3 - inicio) / 26 | 0) % 4]);
    // techo con borde claro y vigas
    r(k, x0, top - 5, x1 - x0, 3, o.tono("#c9d1d8")); r(k, x0, top - 5, x1 - x0, 0.5, o.tono("#f4f6fa")); r(k, x0, top - 2, x1 - x0, 1, o.tono("#5d6577"));
    for (var vg = inicio + 6; vg < x1; vg += 12) if (vg > x0 - 1) r(k, vg, top - 4.5, 1, 2.5, o.tono("#9aa3b2"));
    r(k, x0, S - 2, x1 - x0, 2, o.tono("#3a3f5c"));
    // banderas que ondean arriba y flashes de cámaras entre el público
    for (var bf = inicio + 8; bf < fin - 8; bf += 22) if (bf > x0 - 5 && bf < x1) { hilo(k, bf, top - 5, bf, top - 12, "#c9d1d8"); for (var bj = 0; bj < 4; bj += 0.5) { var ond = Math.sin(o.t * 6 - bj * 1.4 + bf) * 0.6; r(k, bf + 0.5 + bj, top - 12 + ond, 0.5, 2.5, bj < 2 ? colr : "#ffffff"); } }
    for (var fl = 0; fl < 3; fl++) { var fh = hash(Math.floor(o.t * 5) * 7 + fl + i * 13); if (fh < 0.5) { var fx = x0 + fh * 2 * (x1 - x0), fy = top + hash(Math.floor(o.t * 5) + fl * 3) * 28; d1(k, fx, fy, "#ffffff"); luz(k, fx, fy, 3, "#ffffff", 0.7); } }
    // anuncios que corren abajo
    for (var x2 = inicio; x2 < x1; x2 += 18) if (x2 > x0 - 12) r(k, x2, S - 2, 12, 1, ["#ffd43b", "#ffffff", "#69db7c", "#ff922b"][((x2 - inicio) / 18 | 0) % 4]);
    // pantalla gigante sobre el techo
    if (mid > x0 - 17 && mid < x1 + 17) {
      r(k, mid - 9, top - 9, 1, 5, o.tono("#5d6577")); r(k, mid + 8, top - 9, 1, 5, o.tono("#5d6577"));
      r(k, mid - 15.5, top - 22.5, 31, 14, o.tono("#2a2f48")); r(k, mid - 15, top - 22, 30, 13, o.tono("#3a3f5c"));
      r(k, mid - 14, top - 21, 28, 11, noche ? "#14204a" : "#1c2a58");
      var fase = ((Math.floor(o.t / 3 + i) % 3) + 3) % 3;
      if (fase === 0) { r(k, mid - 12, top - 19, 9, 7, colr); r(k, mid + 3, top - 19, 9, 7, "#e9eef5"); r(k, mid - 1, top - 17, 2, 1, "#ffffff"); r(k, mid - 1, top - 15, 2, 1, "#ffffff"); }
      else if (fase === 1) { for (var cb = 0; cb < 7; cb++) r(k, mid - 13 + cb * 4, top - 20 + (Math.sin(o.t * 6 + cb) > 0 ? 0 : 1), 3, 8, ["#ffd43b", "#ff922b", "#e8423f", "#cc5de8", "#4dabf7", "#69db7c", "#ffffff"][cb]); }
      else { r(k, mid - 12, top - 20, 24, 9, mezcla(colr, "#ffffff", 0.25)); for (var gx = 0; gx < 5; gx++) r(k, mid - 10 + gx * 4.5, top - 17 + Math.abs(Math.sin(o.t * 5 + gx)) * -1, 3, 4, "#ffffff"); }
      d1(k, mid - 14, top - 21, "#ffffff", 0.6);
      if (noche || o.tarde) luz(k, mid, top - 16, 16, mezcla(colr, "#ffffff", 0.5), 0.35);
    }
    // torres de luz: poste de celosía y un panel de focos
    [inicio + 20, fin - 24].forEach(function (lx) {
      if (lx < x0 - 34 || lx > x1 + 22) return;
      hilo(k, lx - 1, top - 2, lx, top - 26, o.tono("#5d6577")); hilo(k, lx + 2, top - 2, lx + 1, top - 26, o.tono("#3e4558"));
      for (var tb = top - 4; tb > top - 26; tb -= 3) hilo(k, lx - 1, tb, lx + 2, tb - 2, o.tono("#5d6577"));
      r(k, lx - 4.5, top - 31.5, 10, 6, o.tono("#3e4558")); r(k, lx - 4, top - 31, 9, 5, o.tono("#c9d1d8"));
      for (var fy2 = 0; fy2 < 2; fy2++) for (var fx2 = 0; fx2 < 4; fx2++) r(k, lx - 3.5 + fx2 * 2, top - 30.5 + fy2 * 2.5, 1.5, 1.5, noche || o.tarde ? "#fffbe0" : o.tono("#e9eef5"));
      if (noche) { luz(k, lx + 0.5, top - 28.5, 10, "#fffbe0", 0.6); for (var c = 0; c < 26; c++) ra(k, lx - c * 0.6, top - 26 + c * 1.6, c * 1.2 + 2, 2, "#fffbe0", 0.06); }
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
  // Un paso entre canchas ocupa el centro de la unión. El pavimento se mezcla hacia cada cancha.
  function enlaceDeportivo(k, o, x, S, antes, después) {
    var textura = o.tono("#a5a18e"), pavimento = o.tono("#7f8793"), sombra = o.tono("#526271");
    var a = Math.max(0, Math.floor(x - UNION_DEP)), b = Math.min(k.W, Math.ceil(x + UNION_DEP));
    for (var px = a; px < b; px++) {
      var dx = px + 0.5 - x, d = Math.abs(dx), f = suavizaBorde(1 - d / UNION_DEP);
      var matiz = o.tono((dx < 0 ? antes : después).piso[0]);
      ra(k, px, S, 1, 18, mezcla(textura, matiz, 0.32 * (1 - f)), f);
      ra(k, px, S + 18, 1, k.H - S - 18, sombra, f);
      ra(k, px, S + 18, 1, 2, pavimento, f);
    }
    var riel = o.tono("#c5c8bc");
    for (var j = -9; j < 9; j += 2) r(k, x + j + 1, S + 11, 1, 2.5, riel);
    r(k, x - 9, S + 14.5, 18, 0.5, sombra);
    [x - 10, x + 9].forEach(function (vx, i) {
      r(k, vx, S - 7, 1, 8, sombra); r(k, vx - 2, S - 9, 4, 2, pavimento);
      r(k, vx - 1.5, S - 8.5, 3, 1, o.noche ? "#ffdb96" : riel);
      if (o.noche) luz(k, vx, S - 8, 4, "#ffcf88", 0.35);
      var n = i ? 1 : -1, recinto = i ? después : antes;
      r(k, vx + Math.min(0, n * 6), S - 2, 7, 0.75, o.tono(recinto.gradas || "#809583"));
    });
  }

  function bordeDeportivo(x, inicio, fin) {
    return suavizaBorde(Math.min(x - inicio, fin - x) / (UNION_DEP * 1.7));
  }
  function depDibujar(k, o) {
    var W = k.W, H = k.H, S = o.S, rg = rango(o);
    cielo(k, o, S - 10);
    nubes(k, o, 4, Math.max(8, S - 70), Math.ceil(W / 50));
    pajaros(k, o, 6, S - 60);
    // El paisaje lejano sigue de fondo entre todos los recintos.
    var distante = o.tono("#789b9b"), cerca = o.tono("#759689");
    for (var z = 0; z < W; z += 2) {
      var az = z + o.cam * 0.26;
      var alto = 11 + Math.round(7 * Math.sin(az * 0.04) + 3 * Math.sin(az * 0.083));
      r(k, z, S - alto, 2, alto, distante);
      r(k, z, S - 4 - Math.round(Math.sin(az * 0.067) * 2), 2, 7, cerca);
    }
    var primero = Math.floor(rg[0] / CAMPO), último = Math.floor(rg[1] / CAMPO);
    for (var i = primero; i <= último; i++) {
      var d = DEP[((i % DEP.length) + DEP.length) % DEP.length], x0 = col(o, i * CAMPO), x1 = col(o, (i + 1) * CAMPO), mid = (x0 + x1) >> 1;
      var cx0 = Math.max(x0, -2), cx1 = Math.min(x1, W + 2);
      // fondo de cada deporte
      if (d.gradas) {
        var entrada = x0 + UNION_DEP, salida = x1 - UNION_DEP;
        var inicioGrada = Math.max(entrada, cx0), finGrada = Math.min(salida, cx1);
        if (finGrada > inicioGrada) gradas(k, o, entrada, salida, inicioGrada, finGrada, S, d.gradas, i);
      }
      else if (d.n === "Golf") {
        cordillera(k, o, S, cx0, cx1, 0.30, 170, 25, "#8baab1", 34, false, "#bdcace", [x0, x1]);
        colinas(k, o, S, cx0, cx1, 0.6, 105, 15, "#65956a", 39, null, [x0, x1]);
        for (var x = cx0; x < cx1; x++) {
          var altoGolf = bordeDeportivo(x, x0, x1);
          if (altoGolf < 0.08) continue;
          var hy = S - Math.round(altoGolf * (8 + Math.sin((x - x0) * 0.05) * 4 + Math.sin((x - x0) * 0.013) * 4));
          r(k, x, hy, 1, S - hy, o.tono("#7ab978"));
          r(k, x, hy, 1, 0.65, o.tono("#a9d18b"));
          r(k, x, hy + 3, 1, 1, o.tono("#6da571"));
        }
        for (var a = x0 + 22; a < x1 - 16; a += 27) if (a > cx0 - 7 && a < cx1 + 7) arbolRedondo(k, a, S - 3, o.tono("#4e8c62"), o.tono("#82b175"), 9 + hash(a - x0) * 5);
      } else if (d.n === "Vóleibol de playa") {
        for (x = cx0; x < cx1; x++) {
          var marea = bordeDeportivo(x, x0, x1);
          if (marea < 0.08) continue;
          r(k, x, S - 20 * marea, 1, 20 * marea, o.tono(mezcla("#60999e", "#4786a2", marea)));
          r(k, x, S - 11 * marea, 1, 11 * marea, o.tono("#58bac0"));
          var ola = Math.sin((x - x0) * 0.12) * 2.1 + Math.sin((x - x0) * 0.21 - o.t) * 0.9;
          r(k, x, S - (4 - ola) * marea, 1, 6 * marea, o.tono("#dec59a"));
          if (Math.sin((x - x0) * 0.37 + o.t * 1.3) > 0.15) r(k, x, S - (4.5 - ola) * marea, 1, 0.5, o.tono("#e4f5de"));
          if (Math.sin((x - x0) * 0.42 - o.t * 1.5) > 0.87) d1(k, x, S - (10 - ((x - x0) % 4)) * marea, o.tono("#a5dbd8"));
        }
        for (a = x0 + 23; a < x1 - 16; a += 40) if (a > cx0 - 10 && a < cx1 + 10) palmera(k, a, S, o.t, a - x0);
      } else if (d.n === "Esquí") {
        cordillera(k, o, S, cx0, cx1, 0.37, 105, 58, "#93a9c3", 41, true, "#c9dce6", [x0, x1]);
        colinas(k, o, S, cx0, cx1, 0.70, 85, 16, "#aec9d5", 55, null, [x0, x1]);
        for (a = x0 + 18; a < x1 - 14; a += 17) if (a > cx0 - 7 && a < cx1 + 7) PINO_DEP(k, a, S - 1, 2.8 + hash(a - x0) * 2.8, o);
        var inicioCable = x0 + 16, finCable = x1 - 16;
        var idCable = Math.max(0, Math.floor((cx0 - inicioCable) / 35));
        for (var cable = inicioCable + idCable * 35; cable < Math.min(cx1, finCable); cable += 35) {
          var nivel = S - 21 - Math.sin((cable - x0) * 0.044) * 4;
          var segundo = S - 21 - Math.sin((cable + 35 - x0) * 0.044) * 4;
          r(k, cable, nivel, 1, S - nivel, o.tono("#879ba9"));
          hilo(k, cable, nivel, Math.min(cable + 35, finCable), segundo, o.tono("#648096"));
          var avance = 4 + (o.t * 5 + cable - x0) % 26;
          var altura = nivel + avance / 35 * (segundo - nivel);
          if (cable + avance < finCable) { r(k, cable + avance, altura, 0.75, 2, o.tono("#648096")); r(k, cable + avance - 1.5, altura + 2, 3.5, 2.5, o.tono("#ba6863")); }
        }
      }
      // la cancha: una franja vista un poco desde arriba
      if (d.n === "Fútbol" || d.n === "Fútbol americano" || d.n === "Rugby") {
        r(k, cx0, S, cx1 - cx0, 18, o.tono(d.piso[0]));
        for (var sx = x0; sx < x1; sx += 24) { var s0 = Math.max(cx0, sx + 12), s1 = Math.min(cx1, sx + 24); if (s1 > s0) r(k, s0, S, s1 - s0, 18, o.tono(d.piso[1])); }
      } else for (var f = 0; f < 18; f++) r(k, cx0, S + f, cx1 - cx0, 1, o.tono(d.piso[(f >> 2) % 2]));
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
      // Borde de pista y pasillo de servicio, con juntas ancladas a la cancha.
      var bordePista = o.tono(d.gradas ? "#858b98" : mezcla(d.piso[0], "#85775c", 0.50));
      var pasillo = o.tono(d.gradas ? "#5e6578" : mezcla(d.piso[1], "#54483d", 0.53));
      r(k, cx0, S + 18, cx1 - cx0, H - S - 18, pasillo);
      r(k, cx0, S + 18, cx1 - cx0, 2, bordePista);
      r(k, cx0, S + 23, cx1 - cx0, 0.75, mezcla(bordePista, pasillo, 0.55));
      for (var junta = x0 + 8; junta < x1; junta += 16) if (junta > cx0 - 4 && junta < cx1 + 1) hilo(k, junta, S + 20, junta - 3, S + 25, pasillo);
      for (x = cx0; x < cx1; x += 4) if (h2(x + Math.floor(o.m * CPM), 1) < 0.24) d1(k, x, S + 21 + (x % 4), bordePista);
    }
    for (var empalme = primero; empalme <= último + 1; empalme++) {
      var unión = col(o, empalme * CAMPO);
      if (unión < -UNION_DEP || unión > W + UNION_DEP) continue;
      var actual = ((empalme % DEP.length) + DEP.length) % DEP.length;
      enlaceDeportivo(k, o, unión, S, DEP[(actual + DEP.length - 1) % DEP.length], DEP[actual]);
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
  // Relieves y cuerpos que rompen la cuadrícula de ventanas de la ciudad.
  function fachadaCine(k, x, y, w, h, c, estilo) {
    var claro = mezcla(c, "#e8c4b0", 0.32), oscuro = mezcla(c, "#22182d", 0.38);
    if (estilo === 0) {
      r(k, x + 3, y - 4, w - 6, 5, c);
      r(k, x + 5, y - 7, w - 10, 3, oscuro);
      r(k, x + 6, y - 7, w - 12, 0.75, claro);
      for (var p = 1; p < w - 2; p += 5) r(k, x + p, y + 1, 0.75, h - 2, oscuro);
    } else if (estilo === 1) {
      r(k, x + 1, y + 1, w - 2, 1.5, claro);
      for (var f = 11; f < h; f += 9) {
        r(k, x, y + f, w - 1, 1, oscuro);
        r(k, x + 2, y + f - 0.5, w - 4, 0.5, claro);
      }
      r(k, x + w - 4, y + 2, 2.5, h - 2, oscuro);
    } else {
      r(k, x + 2, y - 1, w - 4, 1, claro);
      for (var j = 4; j < h - 2; j += 6) {
        r(k, x + 1, y + j, 2.5, 0.5, claro);
        r(k, x + w - 6, y + j + 2, 3, 0.5, oscuro);
      }
      r(k, x + 4, y + 1, 0.5, h - 2, claro);
    }
  }
  // edificio del fondo medio
  function edificioMedio(k, x, b, o, sem) {
    var w = 14 + Math.floor(hash(sem) * 12), h = 18 + Math.floor(hash(sem + 1) * 30), c = tonoCine(["#5a4a7a", "#4a5a80", "#6a4a6a", "#5a5a70", "#4a4a6a"][sem % 5]);
    if (x > k.W + 12 || x + w < -12) return w;
    caja(k, x, b - h, w, h, c);
    ventanas(k, x, b - h, w - 2, h - 2, o, sem, 0.62);
    fachadaCine(k, x, b - h, w, h, c, sem % 3);
    // cornisa y escalera de incendios
    r(k, x - 0.5, b - h - 1, w + 1, 1, mezcla(c, "#ffffff", 0.15));
    if (hash(sem + 5) < 0.4) for (var e = b - h + 8; e < b - 4; e += 6) { hilo(k, x + 1, e, x + 5, e, "#2a2238"); hilo(k, x + 1, e, x + 5, e - 6, "#2a2238"); }
    azotea(k, x, b - h - 1, w, o, sem);
    if (hash(sem + 9) < 0.3) neon(k, x + w - 3, b - h + 6, ["CINE", "BAR", "HOTEL"][sem % 3], NEON[sem % NEON.length], o, sem + 1, true);
    return w;
  }
  function simioBestia(alza) {
    return spr("cineSimio" + Number(alza), function () {
      var g = PIX.lienzo(98, 98), pelo = "#4b3940", sombra = "#302634", luz = "#76594e", piel = "#a47f66", pielD = "#755950";
      g.pob([47, 57, 58, 65, 61, 80, 79, 88, 82, 94, 47, 95, 44, 87, 48, 80, 33, 69], sombra);
      // El brazo derecho rodea la aguja. Los dedos se dibujan por delante de la torre.
      g.pob([51, 31, 65, 30, 73, 35, 78, 24, 78, 14, 91, 13, 94, 26, 90, 41, 80, 51, 65, 49], pelo);
      g.elb(85, 16, 9, 9, pielD, sombra);
      for (var d = 0; d < 3; d++) g.re(83, 10 + d * 4, 7, 2, piel);
      g.pob([22, 47, 43, 38, 63, 47, 60, 68, 48, 82, 23, 76, 16, 62], pelo);
      g.pob([27, 52, 37, 43, 55, 45, 52, 66, 41, 73, 29, 67], pielD, sombra);
      g.po([29, 51, 41, 44, 53, 49, 45, 50, 41, 57, 31, 59], luz);
      // Una pierna está enganchada en la cornisa.
      g.pob([21, 62, 38, 64, 34, 78, 23, 85, 35, 90, 35, 96, 19, 96, 11, 90, 12, 78], pelo);
      g.re(23, 92, 9, 2, pielD);
      var mano = alza ? [10, 27] : [18, 62], codo = alza ? [12, 45] : [9, 56];
      g.ln(27, 43, codo[0], codo[1], sombra, 15);
      g.ln(codo[0], codo[1], mano[0], mano[1], pelo, 12);
      g.ln(codo[0] - 3, codo[1] - 2, mano[0] - 3, mano[1], luz, 4);
      g.elb(mano[0], mano[1], 8.5, 7, pielD, sombra);
      g.re(mano[0] - 4, mano[1] - 4, 8, 2, piel);
      // Cejas bajas, nariz ancha y mandíbula clara.
      g.pob([24, 32, 26, 20, 34, 12, 47, 10, 57, 15, 63, 26, 62, 40, 55, 49, 38, 49, 29, 43], pelo);
      g.elb(28, 30, 4, 5, pielD, sombra); g.elb(58, 30, 4, 5, pielD, sombra);
      g.po([31, 25, 37, 21, 44, 24, 53, 21, 58, 26, 55, 35, 58, 42, 50, 47, 39, 46, 33, 42, 34, 35], piel);
      g.ln(33, 26, 42, 28, sombra, 3); g.ln(46, 28, 56, 25, sombra, 3);
      g.re(37, 28, 5, 2, "#f4d39c"); g.re(47, 28, 5, 2, "#f4d39c");
      g.re(40, 28, 2, 2, sombra); g.re(47, 28, 2, 2, sombra);
      g.el(44, 34, 6, 3, pielD); g.re(40, 34, 3, 2, sombra); g.re(46, 34, 3, 2, sombra);
      g.po([37, 39, 43, 37, 53, 38, 55, 41, 51, alza ? 45 : 42, 40, 42], "#352333");
      if (alza) g.re(41, 39, 10, 2, "#e8c5a1");
      for (var i = 0; i < 6; i++) g.ln(26 + i * 5, 72 - (i % 3) * 2, 24 + i * 5, 76, luz, 1);
      return PIX.terminar(g, { plano: { "#f4d39c": 1 } });
    });
  }

  function kaijuBestia(fase) {
    return spr("cineKaiju" + fase, function () {
      var g = PIX.lienzo(159, 185), piel = "#3c5259", oscuro = "#26343f", brillo = "#607f83", vientre = "#66807b";
      var placa = ["#537887", "#6ca7c0", "#96e5ef"][fase], filo = ["#7295a0", "#a0d5e5", "#cefcf9"][fase];
      g.pob([76, 133, 67, 166, 42, 177, 17, 179, 3, 171, 2, 165, 16, 168, 37, 162, 54, 149, 59, 124], oscuro);
      g.po([10, 169, 29, 170, 48, 162, 64, 149, 67, 155, 55, 169, 36, 175, 17, 175], brillo);
      for (var i = 0; i < 9; i++) {
        var x = 60 - i * 3.8 + (i > 5 ? (i - 5) * 3 : 0), y = 33 + i * 14, p = 11 + Math.sin(i * 0.43) * 10;
        g.pob([x + 9, y + 3, x - p, y - 10, x - p + 3, y + 1, x - p - 2, y + 3, x - p + 4, y + 9, x + 8, y + 12], placa, oscuro);
        g.ln(x - p + 1, y - 6, x - 3, y + 2, filo, 2);
      }
      g.pob([76, 110, 105, 119, 109, 149, 106, 172, 117, 178, 113, 183, 88, 183, 81, 176, 80, 148], oscuro);
      g.pob([55, 55, 71, 35, 88, 33, 110, 46, 116, 68, 109, 94, 115, 111, 106, 137, 84, 153, 64, 145, 54, 119, 48, 92], piel);
      g.po([94, 49, 110, 52, 114, 67, 105, 90, 110, 113, 102, 130, 89, 139, 83, 123, 86, 99, 86, 78], vientre);
      for (i = 0; i < 6; i++) g.ln(87 + i % 2 * 3, 70 + i * 8, 105 - i % 3 * 2, 66 + i * 8, "#4b6767", 2);
      g.pob([66, 104, 87, 105, 94, 121, 85, 145, 81, 165, 97, 177, 94, 183, 66, 183, 58, 176, 61, 159, 60, 138, 54, 125], piel, oscuro);
      g.po([62, 125, 74, 111, 85, 112, 77, 127, 69, 137, 64, 151, 61, 143], brillo);
      for (i = 0; i < 4; i++) g.po([72 + i * 5, 177, 76 + i * 5, 178, 77 + i * 5, 182, 72 + i * 5, 181], vientre);
      g.pob([88, 64, 97, 66, 105, 76, 121, 70, 130, 73, 125, 82, 108, 88, 102, 87, 88, 78], piel, oscuro);
      for (i = 0; i < 3; i++) g.ln(123, 76 + i * 2, 129 + i, 72 + i * 3, "#9db5a5", 1.5);
      // Cráneo inclinado, mandíbula partida y brillo en la boca durante el aliento.
      g.pob([62, 48, 64, 20, 73, 11, 90, 9, 105, 15, 111, 26, 127, 28, 133, 33, 129, 41, 113, 43, 109, 54, 93, 62, 71, 57], piel, oscuro);
      g.po([67, 25, 74, 14, 89, 12, 99, 17, 90, 20, 83, 20, 76, 28], brillo);
      g.pob([101, 39, 125, 43, 129, fase === 2 ? 53 : 45, 110, fase === 2 ? 57 : 49, 98, 48], vientre, oscuro);
      g.po([99, 38, 114, 38, 131, 38, 128, fase === 2 ? 49 : 41, 117, fase === 2 ? 48 : 42, 104, 43], fase === 2 ? "#86d6f4" : "#221e31");
      for (i = 0; i < 4; i++) g.po([107 + i * 5, 39, 110 + i * 5, 39, 108 + i * 5, 42 + i % 2], "#f3deb5");
      g.re(102, 24, 6, 3, "#f1c78b"); g.re(107, 24, 2, 3, oscuro);
      g.ln(98, 23, 109, 22, oscuro, 3); g.re(122, 31, 4, 2, oscuro);
      for (i = 0; i < 24; i++) {
        var sx = 56 + Math.floor(hash(i + 23) * 29), sy = 56 + Math.floor(hash(i + 24) * 55);
        if (g.at(sx, sy) === piel) g.ln(sx, sy, sx + 3, sy + 1, i % 2 ? oscuro : brillo, 1.5);
      }
      return PIX.terminar(g, { plano: { "#f1c78b": 1, "#f3deb5": 1, "#86d6f4": 1, "#cefcf9": 1 } });
    });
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
      var gris = tonoCine("#9c8995"), piedra = tonoCine("#c4a49a");
      caja(k, x - 12, b - 46, 24, 46, gris); ventanas(k, x - 12, b - 46, 22, 44, o, 77, 0.7);
      caja(k, x - 8, b - 65, 16, 19, gris); ventanas(k, x - 8, b - 65, 14, 17, o, 78, 0.7);
      caja(k, x - 5, b - 78, 10, 13, mezcla(gris, "#ffffff", 0.1)); caja(k, x - 3, b - 86, 6, 8, mezcla(gris, "#ffffff", 0.2));
      for (var rr = 0; rr < 5; rr++) hilo(k, x - 5 + rr * 2.5, b - 78, x - 5 + rr * 2.5, b - 65, "#5a5a78");
      for (rr = 0; rr < 5; rr++) r(k, x - 10 + rr * 4, b - 42, 0.75, 42, mezcla(piedra, gris, 0.55));
      [46, 65, 78].forEach(function (z, i) { var w = [26, 18, 12][i]; r(k, x - w / 2, b - z, w, 1, piedra); });
      r(k, x - 0.5, b - 109, 1, 23, "#d9dde8"); d1(k, x - 0.5, b - 109.5, "#ff4a4a"); luz(k, x, b - 109, 4, "#ff4a4a", 0.6);
      // la punta iluminada desde abajo
      luz(k, x, b - 78, 16, "#c8a8ff", 0.25); luz(k, x, b - 65, 22, "#ffd8a0", 0.18);
      ponIzq(k, simioBestia(Math.sin(o.t * 1.7) > 0.55), x - 42, b - 62);
      // avionetas
      for (var a = 0; a < 3; a++) {
        var an = o.t * 0.7 + a * 2.1, ax = x + Math.cos(an) * 40, ay = b - 94 + Math.sin(an) * 10, dir = Math.sin(an) > 0 ? -1 : 1;
        r(k, ax - 3, ay, 6, 1.5, "#4a4a5a"); r(k, ax - 0.5, ay - 1.5, 1, 4.5, "#5d6577"); r(k, ax - 2.5, ay - 1.5, 5, 0.5, "#6d7587"); r(k, ax - 2.5, ay + 2, 5, 0.5, "#6d7587");
        d1(k, ax + dir * 3.5, ay + 0.5, Math.floor(o.t * 20) % 2 ? "#c9d1d8" : "#4a4a5a"); d1(k, ax - dir * 3, ay - 0.5, "#ff4a4a");
      }
    },
    function kaiju(k, x, b, o) {   // monstruo gigante con placas que brillan y su aliento azul
      var X = x + Math.sin(o.t * 0.45) * 2, piso = b + Math.sin(o.t * 1.15) * 0.5;
      var carga = (o.t % 7) / 7, fase = carga > 0.72 && carga < 0.97 ? 2 : carga > 0.51 ? 1 : 0;
      var bocaX = X + 17, bocaY = piso - 70, impactoX = x + 42, impactoY = b - 59;
      ponIzq(k, kaijuBestia(fase), X - 47, piso);
      if (fase) for (var s = 0; s < 3; s++) luz(k, X - 23 - s * 4, b - 67 + s * 15, 9, "#5fd8ff", fase === 2 ? 0.29 : 0.13);

      // Fachadas al frente del monstruo. La azotea cede durante el impacto.
      edificioMedio(k, x - 26, b, o, 309);
      edificioMedio(k, x + 12, b, o, 310);
      var daño = carga > 0.82, alto = daño ? 55 : 62;
      var ladrillo = tonoCine("#a37b72"), techo = tonoCine("#ceb39c");
      caja(k, x + 34, b - alto, 16, alto, ladrillo, true);
      ventanas(k, x + 34, b - alto, 14, alto - 2, o, 324, 0.68);
      for (var f = 10; f < alto; f += 8) r(k, x + 34, b - f, 15, 0.5, mezcla(ladrillo, techo, 0.5));
      if (daño) {
        r(k, x + 42, b - alto - 3, 8, 3, ladrillo); r(k, x + 46, b - alto - 6, 4, 3, ladrillo);
        hilo(k, x + 46, b - alto + 1, x + 41, b - alto + 10, "#37283d");
      } else r(k, x + 33, b - alto - 1, 18, 1.5, techo);

      if (fase === 2) {
        var largo = Math.min(1, (carga - 0.72) * 15), alcance = (impactoX - bocaX) * largo;
        for (var j = 0; j < alcance; j += 0.5) {
          var y = bocaY + (impactoY - bocaY) * j / (impactoX - bocaX), ancho = 2 + j * 0.17;
          ra(k, bocaX + j, y - ancho / 2, 0.5, ancho, "#429ce2", 0.77);
          r(k, bocaX + j, y - 0.5 + Math.sin(j + o.t * 25) * 0.5, 0.5, 1.5, "#bdf9ff");
        }
        luz(k, bocaX, bocaY, 6, "#71e7ff", 0.5);
      }
      if (daño) {
        var golpe = (carga - 0.82) * 5.5;
        for (var e = 0; e < 8; e++) {
          var ex = impactoX + (hash(e + 16) - 0.3) * golpe * 30;
          var ey = impactoY - (7 + hash(e + 22) * 19) * golpe + golpe * golpe * 33;
          r(k, ex, ey, e % 2 ? 1.5 : 1, 1, e % 3 ? techo : "#a8f4ff");
        }
        humo(k, impactoX, impactoY + 2, o, 0.25);
        if (fase === 2) luz(k, impactoX, impactoY, 12, "#69daff", 0.55);
      }
      // Helicóptero con reflector sobre los edificios.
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
  var ESCALA_MEDIO = { robot: 1.3, castillo: 1.3, nave: 1.2, torre: 1.15, letrero: 1.25, hotel: 1.2, barco: 1.25, autocine: 1.2, codigo: 1.1 };
  // piezas de la calle (se mueven con el auto)
  var CINE_CALLE = [
    function cine(k, x, S, o) {   // cine de estreno: marquesina de focos, alfombra roja y flashes
      caja(k, x, S - 46, 50, 46, "#7a2238"); r(k, x - 1, S - 48, 52, 2, "#4a1222");
      r(k, x + 6, S - 51, 38, 3, "#572139"); r(k, x + 11, S - 53, 28, 2, "#ae6659");
      r(k, x + 1, S - 47, 48, 0.75, "#d29478");
      for (var cl = 0; cl < 5; cl++) {
        r(k, x + 4 + cl * 10, S - 45, 2, 13, "#9a3a50");
        r(k, x + 4.5 + cl * 10, S - 44, 0.75, 12, "#d1866f");
        if (cl < 4) { r(k, x + 8 + cl * 10, S - 42, 4, 7, "#441f3b"); r(k, x + 9 + cl * 10, S - 41, 2, 5, "#9c6670"); }
      }
      neon(k, x + 15, S - 56, "CINE", "#ffe14f", o, 11);
      r(k, x + 2, S - 30, 46, 9, "#fff3df"); r(k, x + 2, S - 30, 46, 1, "#e8d8b8");
      for (var f = 0; f < 23; f++) { var on = (Math.floor(o.t * 8) + f) % 3; d1(k, x + 2.5 + f * 2, S - 31, on ? "#ffe066" : "#ff922b"); d1(k, x + 2.5 + f * 2, S - 20.5, on ? "#ff922b" : "#ffe066"); }
      luz(k, x + 25, S - 26, 26, "#ffd88a", 0.35);
      for (var l = 0; l < 4; l++) { var pc = ["#e8423f", "#2d58c4", "#1b1f3b", "#2b8a3e"][l]; r(k, x + 5 + l * 11, S - 28, 8, 5, pc); d1(k, x + 6 + l * 11, S - 27.5, "#ffffff", 0.6); }
      // carteles a los lados de la puerta
      [x + 4, x + 38].forEach(function (cx, i) { r(k, cx, S - 17, 8, 12, "#d9a514"); r(k, cx + 1, S - 16, 6, 10, ["#3a1a50", "#1a3a50"][i]); circ(k, cx + 4, S - 12, 1.5, ["#ff4fa3", "#3fe0ff"][i]); luz(k, cx + 4, S - 11, 6, "#ffd88a", 0.25); });
      r(k, x + 17, S - 17, 16, 17, "#2a0a14"); r(k, x + 18, S - 16, 6.5, 15, "#ffcf7a"); r(k, x + 25.5, S - 16, 6.5, 15, "#ffcf7a"); luz(k, x + 25, S - 8, 10, "#ffcf7a", 0.3);
      r(k, x + 18, S - 15, 14, 0.75, "#fff0bd"); r(k, x + 22, S - 9, 2, 0.75, "#9a6648"); r(k, x + 26, S - 9, 2, 0.75, "#9a6648");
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
    fachadaCine(k, x, S - h, w, h - 8, c, sem % 3);
    // tienda de planta baja
    r(k, x + 2, S - 7, w - 4, 7, "#2a1a20"); r(k, x + 3, S - 6, w - 10, 5, "#ffd89a"); r(k, x + w - 6, S - 6, 3, 6, "#3a2228");
    for (var s = 0; s < w - 10; s += 3) r(k, x + 3 + s, S - 6, 0.5, 5, "#c8a070");
    luz(k, x + w / 2 - 2, S - 4, 9, "#ffc870", 0.35);
    var tc = NEON[sem % NEON.length];
    for (var t2 = 0; t2 < w - 2; t2 += 2) r(k, x + 1 + t2, S - 9, 2, 2, t2 % 4 ? "#f4f1ea" : mezcla(tc, "#3a2a40", 0.3));
    r(k, x, S - 9.5, w, 0.75, mezcla(c, "#e8c4b0", 0.38));
    r(k, x + w - 6, S - 2, 4, 1, "#8d6570"); r(k, x + 2, S - 0.5, w - 4, 0.5, "#b18682");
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
      else if (q < 0.44) { r(k, x + 2, top - 4, w - 4, 4, "#30204c"); r(k, x + 3, top - 5, w - 6, 1, "#433055"); }
      r(k, x + w - 2, top + 1, 1, h + 5, "#1c1432");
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
      if (px0 < -200 || px0 > W + 200) return;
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
  // POKÉMON: volando en un ave por regiones inspiradas en las de los juegos, en orden.
  // Casas, árboles, hierba, entrenadores y criaturas son sprites con contorno y sombra
  // (diseños propios, al estilo de los juegos portátiles); se pintan una vez y luego solo se pegan.
  // =====================================================================
  var REGION = 1300;
  var PIX = root.Corgi && root.Corgi.pixel, SPR = {};
  function spr(id, fn) { return SPR[id] || (SPR[id] = fn()); }
  // pega un sprite en puntos finos, con el tono del momento del día
  function pegar(k, s, fx, fy, voltear, o) {
    var key = o && o.tono ? o.tono("#808080") : "";
    if (s.ck !== key) { s.P = s.pal.map(function (c) { return pack(o && o.tono ? o.tono(c) : c); }); s.ck = key; }
    var P = s.P, w = s.w, h = s.h, d = s.d, D = k.d, FW = k.FW, FH = k.clip ? Math.min(k.FH, Math.round(k.clip * Z)) : k.FH;
    fx = Math.round(fx); fy = Math.round(fy);
    if (fx >= FW || fy >= FH || fx + w <= 0 || fy + h <= 0) return;
    for (var y = 0; y < h; y++) {
      var yy = fy + y;
      if (yy < 0 || yy >= FH) continue;
      var fila = yy * FW, base = y * w;
      for (var x = 0; x < w; x++) {
        var xx = fx + x;
        if (xx < 0 || xx >= FW) continue;
        var v = d[base + (voltear ? w - 1 - x : x)];
        if (v >= 0) D[fila + xx] = P[v];
      }
    }
  }
  // de pie: x = centro (en puntos), piso = donde pisa; dir -1 lo voltea
  function pon(k, s, x, piso, dir, o) { pegar(k, s, x * Z - s.w / 2, piso * Z - s.h, dir < 0, o); }
  // de un lado: x = orilla izquierda (en puntos)
  function ponIzq(k, s, x, piso, o) { pegar(k, s, x * Z, piso * Z - s.h, false, o); }
  var PLANO = { "#ffffff": 1, "#ffd43b": 1, "#bfe6ff": 1, "#5aa0e0": 1, "#7fc8f0": 1 };
  function fin(g) { return PIX.terminar(g, { plano: PLANO }); }

  // ---------- pueblo: casas, centro de curación y tienda ----------
  // ventana con marco blanco, vidrio con brillo y macetero con flores
  function ventana(g, x, y, w, h, flores) {
    g.re(x, y, w, h, "#ffffff"); g.re(x + 1, y + 1, w - 2, h - 2, "#5aa0e0"); g.re(x + 1, y + 1, 3, 2, "#bfe6ff");
    g.re(x + (w >> 1), y + 1, 1, h - 2, "#ffffff"); g.re(x + 1, y + (h >> 1), w - 2, 1, "#ffffff");
    if (flores) { g.re(x - 1, y + h, w + 2, 3, "#8a5a33"); for (var i = 0; i < w; i += 2) g.px(x + i, y + h - 1, ["#ff6b9a", "#ffd43b", "#ffffff", "#e8423f"][(i >> 1) % 4]); }
  }
  // casa de dos aguas vista de frente (W = ancho en puntos finos)
  function spCasa(T, P, W, nieve) {
    return spr("casa" + T + P + W + (nieve ? "n" : ""), function () {
      var g = PIX.lienzo(W + 4, 62), Td = mezcla(T, INK, 0.34), x0 = 2, x1 = W + 2, i, y, vent = [];
      // chimenea
      g.re(x1 - 16, 3, 7, 14, "#b8a48e"); g.re(x1 - 17, 1, 9, 3, "#8a7866");
      // techo: hileras de tejas, más ancho abajo
      for (y = 8; y < 30; y++) {
        var f = (y - 8) / 22, a = Math.round(x0 + 7 - f * 7), b = Math.round(x1 - 7 + f * 7), u = (y - 8) % 4;
        g.re(a, y, b - a, 1, u === 3 ? Td : T);
        if (u !== 3) for (i = a + 3 + ((y - 8) >> 2) % 2 * 4; i < b - 1; i += 8) g.px(i, y, mezcla(T, INK, 0.18));
      }
      g.re(x0 - 1, 29, W + 2, 3, Td);
      if (nieve) { g.re(x0 + 6, 6, W - 12, 3, "#f4f8ff"); g.re(x0 - 1, 28, W + 2, 2, "#f4f8ff"); for (i = x0 + 2; i < x1; i += 5) g.re(i, 30, 1, 2 + (i % 3), "#dfeaf8"); }
      // pared con sombra bajo el alero
      g.re(x0 + 2, 32, W - 4, 24, P); g.re(x0 + 2, 32, W - 4, 2, mezcla(P, INK, 0.2));
      // puerta con escalón
      var pu = x0 + 7;
      g.re(pu, 39, 12, 17, "#6b4425"); g.re(pu + 1, 40, 10, 16, "#a8703c"); g.re(pu + 1, 47, 10, 1, "#7a4a28"); g.re(pu + 9, 47, 1, 2, "#ffd43b");
      g.re(pu - 1, 56, 14, 2, "#b0b0c0");
      // ventanas con macetas
      for (var vx = pu + 18; vx + 14 <= x1 - 5; vx += 21) { ventana(g, vx, 38, 14, 10, true); vent.push([vx + 1, 39, 12, 8]); }
      // cimiento de piedra
      g.re(x0 + 1, 56, W - 2, 4, "#a4a4b6"); for (i = x0 + 3; i < x1 - 2; i += 6) g.px(i, 57, "#868698");
      var s = fin(g); s.vent = vent; return s;
    });
  }
  // centro de curación: techo rojo con franja blanca, letrero con cruz y puertas de vidrio
  function spCentro() {
    return spr("centro", function () {
      var W = 92, g = PIX.lienzo(W + 4, 66), T = "#e8423f", Td = "#a8282a", x0 = 2, x1 = W + 2, y, vent = [];
      for (y = 14; y < 31; y++) { var f = (y - 14) / 17, a = Math.round(x0 + 5 - f * 5), b = Math.round(x1 - 5 + f * 5); g.re(a, y, b - a, 1, y >= 22 && y < 25 ? "#ffffff" : T); }
      g.re(x0 - 1, 30, W + 2, 3, Td);
      // letrero redondo
      g.elb(48, 11, 10, 9, "#ffffff", "#8a8a9c"); g.re(46, 5, 4, 12, T); g.re(42, 9, 12, 4, T);
      // pared
      g.re(x0 + 2, 33, W - 4, 25, "#fff3e6"); g.re(x0 + 2, 33, W - 4, 2, "#e0cdb8"); g.re(x0 + 2, 51, W - 4, 2, T);
      // puertas automáticas
      g.re(36, 37, 24, 21, "#8a8a9c"); g.re(37, 38, 22, 20, "#7fc8f0"); g.re(48, 38, 1, 20, "#8a8a9c"); g.re(38, 39, 3, 6, "#bfe6ff"); g.re(50, 39, 3, 6, "#bfe6ff");
      // ventanales
      ventana(g, 8, 39, 22, 10, false); ventana(g, 66, 39, 22, 10, false); vent.push([9, 40, 20, 8], [67, 40, 20, 8], [37, 38, 22, 13]);
      g.re(x0 + 1, 58, W - 2, 4, "#a4a4b6"); g.re(34, 58, 28, 2, "#c8c8d6");
      var s = fin(g); s.vent = vent; return s;
    });
  }
  // tienda: techo azul a rayas, letrero con una bolsa y aparador con productos
  function spTienda() {
    return spr("tienda", function () {
      var W = 70, g = PIX.lienzo(W + 4, 62), T = "#3b6fd8", x0 = 2, x1 = W + 2, y, i, vent = [];
      for (y = 12; y < 28; y++) { var f = (y - 12) / 16, a = Math.round(x0 + 5 - f * 5), b = Math.round(x1 - 5 + f * 5); g.re(a, y, b - a, 1, (y >> 1) % 2 ? T : "#5a8ae8"); }
      g.re(x0 - 1, 27, W + 2, 3, "#24489a");
      g.re(x0 + 2, 30, W - 4, 26, "#f4ead8"); g.re(x0 + 2, 30, W - 4, 2, "#d8c8b0");
      // letrero
      g.re(24, 32, 26, 8, "#ffffff"); g.re(25, 33, 24, 6, T); g.re(34, 34, 6, 4, "#ffffff"); g.re(35, 33, 4, 1, "#ffffff");
      // puerta de vidrio y aparador
      g.re(8, 41, 16, 15, "#8a8a9c"); g.re(9, 42, 14, 14, "#7fc8f0"); g.re(16, 42, 1, 14, "#8a8a9c"); g.re(10, 43, 2, 5, "#bfe6ff");
      g.re(30, 42, 34, 12, "#ffffff"); g.re(31, 43, 32, 10, "#7fc8f0");
      for (i = 0; i < 8; i++) { g.re(32 + i * 4, 46, 3, 3, ["#e8423f", "#ffd43b", "#69db7c", "#cc5de8"][i % 4]); g.re(32 + i * 4, 50, 3, 2, ["#4dabf7", "#ff8a3d", "#ffffff", "#e8423f"][i % 4]); }
      g.re(31, 49, 32, 1, "#8a8a9c");
      vent.push([9, 42, 14, 14], [31, 43, 32, 10]);
      g.re(x0 + 1, 56, W - 2, 4, "#a4a4b6");
      var s = fin(g); s.vent = vent; return s;
    });
  }
  // farol, buzón, cerca y letrero de ruta
  function spFarol() { return spr("farol", function () { var g = PIX.lienzo(10, 40); g.re(4, 8, 2, 30, "#4a5068"); g.re(2, 36, 6, 3, "#4a5068"); g.re(1, 2, 8, 7, "#3a3f5c"); g.re(2, 3, 6, 5, "#fff3b0"); g.re(3, 0, 4, 2, "#3a3f5c"); return fin(g); }); }
  function spBuzon(c) { return spr("buzon" + c, function () { var g = PIX.lienzo(10, 16); g.re(4, 7, 2, 8, "#6b4425"); g.el(5, 5, 4, 3.4, c); g.re(1, 5, 8, 4, c); g.re(8, 1, 1, 5, "#e8423f"); g.re(8, 1, 2, 2, "#e8423f"); return fin(g); }); }
  function spCerca() { return spr("cerca", function () { var g = PIX.lienzo(18, 12); for (var i = 0; i < 3; i++) { g.re(1 + i * 6, 1, 3, 10, "#f4ead8"); g.px(2 + i * 6, 0, "#f4ead8"); } g.re(0, 3, 18, 2, "#f4ead8"); g.re(0, 7, 18, 2, "#f4ead8"); return fin(g); }); }
  function spLetrero() { return spr("letrero", function () { var g = PIX.lienzo(22, 22); g.re(9, 10, 4, 11, "#6b4425"); g.re(1, 1, 20, 11, "#8a5a33"); g.re(2, 2, 18, 9, "#c98b4c"); for (var i = 0; i < 3; i++) g.re(4, 4 + i * 2, 10 + (i % 2) * 4, 1, "#7a4a28"); return fin(g); }); }

  // ---------- vegetación ----------
  function spArbol(c, tr, flor) {
    return spr("arbol" + c + (flor || ""), function () {
      var g = PIX.lienzo(38, 48), cd = mezcla(c, INK, 0.28), cl = mezcla(c, "#ffffff", 0.22), i;
      g.re(16, 31, 7, 14, tr); g.re(14, 43, 11, 3, tr); g.re(18, 34, 1, 8, mezcla(tr, INK, 0.3)); g.re(21, 37, 1, 5, mezcla(tr, INK, 0.3));
      g.el(19, 15, 13, 11, c); g.el(10, 22, 8.5, 7.5, c); g.el(28, 22, 8.5, 7.5, c); g.el(19, 26, 12.5, 7, c);
      g.el(19, 30, 10, 3.5, cd); g.el(9, 26, 5, 3, cd); g.el(29, 26, 5, 3, cd);
      g.el(14, 9, 5.5, 3.6, cl); g.el(24, 11, 4.5, 3, cl); g.el(7, 19, 3.6, 3, cl); g.el(29, 17, 3.6, 3, cl); g.el(18, 19, 4, 3, cl);
      for (i = 0; i < 26; i++) { var x = 6 + Math.floor(hash(i * 3 + 7) * 27), y = 6 + Math.floor(hash(i * 5 + 2) * 24); if (g.at(x, y) && g.at(x, y + 1)) { g.px(x, y, cd); g.px(x + 1, y + 1, cd); } }
      if (flor) for (i = 0; i < 12; i++) { var fx = 6 + Math.floor(hash(i * 7 + 40) * 27), fy = 6 + Math.floor(hash(i * 11 + 41) * 22); if (g.at(fx, fy)) { g.px(fx, fy, flor); g.px(fx + 1, fy, flor); g.px(fx, fy + 1, "#ffffff"); } }
      return fin(g);
    });
  }
  function spPino(c, nieve) {
    return spr("pino" + c + (nieve ? "n" : ""), function () {
      var g = PIX.lienzo(30, 52), cd = mezcla(c, INK, 0.3), i;
      g.re(13, 40, 5, 10, "#6b4425");
      for (i = 0; i < 4; i++) {
        var y0 = 2 + i * 9, an = 6 + i * 3.5;
        g.po([15, y0, 15 + an, y0 + 14, 15 - an, y0 + 14], c);
        g.re(Math.round(15 - an + 2), y0 + 13, Math.round(an * 2 - 4), 2, cd);
        if (nieve) g.po([15, y0, 15 + an * 0.5, y0 + 6, 15 + an * 0.15, y0 + 5, 15 - an * 0.2, y0 + 7, 15 - an * 0.55, y0 + 6], "#f4f8ff");
      }
      return fin(g);
    });
  }
  function spPalmera(coco) {
    return spr("palmera" + (coco ? 1 : 0), function () {
      var g = PIX.lienzo(40, 50), i;
      for (i = 0; i < 9; i++) { var x = 17 + Math.round(Math.sin(i / 9 * 1.4) * 5), y = 46 - i * 4; g.re(x, y, 5, 4, i % 2 ? "#a8703c" : "#c98b4c"); g.re(x, y + 3, 5, 1, "#7a4a28"); }
      var cx = 23, cy = 12, H = "#3fa84a";
      g.pob([cx, cy, 2, 16, 6, 21, cx, cy + 3], H); g.pob([cx, cy, 38, 17, 34, 22, cx, cy + 3], H);
      g.pob([cx, cy, 8, 3, 4, 9, cx - 2, cy + 3], H); g.pob([cx, cy, 34, 2, 38, 8, cx + 2, cy + 3], H); g.pob([cx - 2, cy, 20, 0, 27, 1, cx + 2, cy], "#5fc85a");
      if (coco) { g.el(20, 16, 2.2, 2.2, "#7a4a28"); g.el(25, 16, 2.2, 2.2, "#6b4425"); }
      return fin(g);
    });
  }
  // hierba alta: matas de hojas con punta; dos cuadros para que se meza
  function spHierba(c, f) {
    return spr("hierba" + c + f, function () {
      var g = PIX.lienzo(18, 16), cl = mezcla(c, "#ffffff", 0.3);
      for (var i = 0; i < 4; i++) { var b = 1 + i * 4, tip = b + 2 + (f ? (i % 2 ? 1 : -1) : 0), top = 2 + (i % 2) * 3; g.po([b, 15, tip, top, b + 4.5, 15], c); g.ln(tip, top + 3, b + 2, 13, cl); }
      return fin(g);
    });
  }
  function spMata(c) { return spr("mata" + c, function () { var g = PIX.lienzo(22, 14); g.el(7, 8, 6, 5, c); g.el(14, 7, 7, 6, c); g.el(11, 10, 9, 3.5, mezcla(c, INK, 0.2)); g.el(12, 4.5, 3, 2, mezcla(c, "#ffffff", 0.25)); return fin(g); }); }
  function spFlor(c, f) { return spr("flor" + c + f, function () { var g = PIX.lienzo(8, 9), x = f ? 4 : 3; g.re(x, 4, 1, 5, "#3f8f3f"); g.px(x + 1, 6, "#3f8f3f"); g.re(x - 1, 1, 3, 3, c); g.px(x, 2, "#ffd43b"); return PIX.terminar(g, { plano: PLANO, sombra: false }); }); }
  function arbolDe(n) {
    var A = {
      Kanto: function (q) { return spArbol("#3f9a44", "#8a5a33"); },
      Johto: function (q) { return spArbol(["#e8742a", "#d9452f", "#f0a32a"][Math.floor(q * 3)], "#7a4a28"); },
      Hoenn: function (q) { return spPalmera(q < 0.5); },
      Sinnoh: function (q) { return spPino("#2f6a4e", true); },
      Teselia: function (q) { return spArbol("#4f9a5a", "#6b5a4a"); },
      Kalos: function (q) { return spArbol("#f0a0c8", "#7a5a4a", "#ffffff"); },
      Alola: function (q) { return spPalmera(true); },
      Galar: function (q) { return spArbol("#2f7a3f", "#6b4425"); },
      Paldea: function (q) { return spArbol("#8a9a4a", "#8a6a4a", "#ffd43b"); }
    };
    var fn = A[n] || A.Kanto;
    return function (k, x, S, o, q) { pon(k, fn(q || 0), x, S + 1, 1, o); };
  }
  var TECHOS = { Kanto: ["#e0553a", "#3f8fd8"], Johto: ["#a8603a", "#7a5a9a"], Hoenn: ["#f08c3a", "#2fa8a0"], Sinnoh: ["#4a78c8", "#5a9a6a"],
    Teselia: ["#6a7a9a", "#c84a5a"], Kalos: ["#5a6e9a", "#9a5ab0"], Alola: ["#d8a860", "#e86a5a"], Galar: ["#a8483a", "#5a6a7a"], Paldea: ["#e07a3a", "#c89a3a"] };
  // ---------- fondos de las regiones ----------
  // Estilo de las referencias: una sola luz arriba a la izquierda, contorno un tono más oscuro que la base (no negro),
  // 3 o 4 tonos por objeto, montañas por capas que se pierden en la bruma y ventanas amarillas de noche.
  var RAMPA = {}, NRAMPA = 0;
  function rampa(c0, c1, n) {
    var key = c0 + c1 + n, a = RAMPA[key];
    if (a) return a;
    if (++NRAMPA > 400) { RAMPA = {}; NRAMPA = 1; }
    a = new Uint32Array(n);
    for (var i = 0; i < n; i++) a[i] = mixp(c0, c1, n > 1 ? i / (n - 1) : 0);
    return (RAMPA[key] = a);
  }
  // columna de puntos finos [y0, y1) pintada con una rampa que empieza en la fila yr
  function colF(k, fx, y0, y1, ram, yr) {
    if (y0 < 0) y0 = 0; if (y1 > k.FH) y1 = k.FH;
    var n = ram.length - 1;
    for (var y = y0; y < y1; y++) { var i = y - yr; k.d[y * k.FW + fx] = ram[i < 0 ? 0 : i > n ? n : i]; }
  }
  function borde(c) { return mezcla(c, INK, 0.45); }
  // Cordillera: picos de caras rectas; la cara izquierda tiene luz y la derecha sombra, con vetas de roca,
  // contorno arriba, nieve en las cimas altas y bruma al pie. P = metros entre picos; alto en puntos.
  function cordillera(k, o, S, a, b, f, P, alto, c, sem, nieve, bruma, tramo) {
    var fa = Math.max(0, Math.round(a * Z)), fb = Math.min(k.FW, Math.round(b * Z)), fS = Math.round(S * Z), H = Math.round(alto * Z) + 2, top = fS - H;
    var hz = o.tono(bruma || mezcla(c, "#ffffff", 0.4));
    var luzR = rampa(o.tono(mezcla(c, "#ffffff", 0.28)), hz, H), medR = rampa(o.tono(c), hz, H), somR = rampa(o.tono(mezcla(c, INK, 0.22)), hz, H);
    var vb = pack(o.tono(borde(c))), nl = pack(o.tono("#f6f9ff")), ns = pack(o.tono("#c2cee6")), ant = -1, s7 = sem * 1013;
    for (var fx = fa; fx < fb; fx++) {
      var mn = o.m * f + (fx / Z - o.vx) / CPM, i0 = Math.floor(mn / P), best = 0, lado = 0, cima = 0, dd = 0;
      for (var i = i0 - 1; i <= i0 + 1; i++) {
        var pi = (i + 0.3 + hash(i * 7 + s7) * 0.4) * P, hi = H * (0.45 + 0.55 * hash(i * 7 + s7 + 1)), wi = P * (0.5 + 0.45 * hash(i * 7 + s7 + 2));
        var hh = hi * (1 - Math.abs(mn - pi) / wi);
        if (hh > best) { best = hh; lado = mn < pi ? 0 : 1; cima = hi; dd = Math.abs(mn - pi) / wi; }
      }
      if (tramo) {
        var bordeTramo = bordeDeportivo(fx / Z, tramo[0], tramo[1]);
        best *= bordeTramo; cima *= bordeTramo;
      }
      if (best < 1) { ant = -1; continue; }
      var wf = Math.floor(mn * CPM * Z), y0 = fS - Math.round(best);
      // cara con luz, vetas en tono medio y cara en sombra
      colF(k, fx, y0, fS, lado ? somR : (h2(wf >> 2, sem) < 0.16 && dd > 0.15 ? medR : luzR), top);
      if (nieve && cima > H * 0.55) {
        var ys = fS - Math.round(cima) + Math.round((cima - H * 0.55) * 0.75 + h2(wf >> 1, sem + 9) * 3 - 1);
        if (ys > y0) { var v = lado ? ns : nl; for (var y = Math.max(0, y0); y < ys && y < k.FH; y++) k.d[y * k.FW + fx] = v; }
      }
      // contorno de arriba, también en los escalones entre columnas
      if (y0 >= 0) k.d[y0 * k.FW + fx] = vb;
      if (ant > y0 + 1) for (var y2 = y0; y2 < ant; y2++) k.d[y2 * k.FW + fx] = vb;
      else if (ant >= 0 && ant < y0 - 1) for (var y3 = ant; y3 < y0; y3++) k.d[y3 * k.FW + fx - 1] = vb;
      ant = y0;
    }
  }
  // Colinas redondas: luz a la izquierda, sombra a la derecha, contorno arriba y árboles redondos encima
  function colinas(k, o, S, a, b, f, P, alto, c, sem, arbol, tramo) {
    var fa = Math.max(0, Math.round(a * Z)), fb = Math.min(k.FW, Math.round(b * Z)), fS = Math.round(S * Z), H = Math.round(alto * Z) + 2, top = fS - H, s7 = sem * 977;
    var R0 = rampa(o.tono(mezcla(c, "#ffffff", 0.2)), o.tono(c), H), R1 = rampa(o.tono(c), o.tono(mezcla(c, INK, 0.12)), H), R2 = rampa(o.tono(mezcla(c, INK, 0.2)), o.tono(mezcla(c, INK, 0.28)), H);
    var vb = pack(o.tono(borde(c))), ant = -1;
    function cerro(i) { return [(i + 0.5 + (hash(i * 5 + s7) - 0.5) * 0.3) * P, H * (0.45 + 0.55 * hash(i * 5 + s7 + 1)), P * (0.42 + 0.3 * hash(i * 5 + s7 + 2))]; }
    for (var fx = fa; fx < fb; fx++) {
      var mn = o.m * f + (fx / Z - o.vx) / CPM, i0 = Math.floor(mn / P), best = 0, tt = 0;
      for (var i = i0 - 1; i <= i0 + 1; i++) {
        var h = cerro(i), t = (mn - h[0]) / h[2];
        if (t <= -1 || t >= 1) continue;
        var hh = h[1] * Math.sqrt(1 - t * t);
        if (hh > best) { best = hh; tt = t; }
      }
      if (tramo) best *= bordeDeportivo(fx / Z, tramo[0], tramo[1]);
      if (best < 1) { ant = -1; continue; }
      var y0 = fS - Math.round(best);
      colF(k, fx, y0, fS, tt < -0.2 ? R0 : tt < 0.4 ? R1 : R2, top);
      if (y0 >= 0) k.d[y0 * k.FW + fx] = vb;
      if (ant > y0 + 1) for (var y2 = y0; y2 < ant; y2++) k.d[y2 * k.FW + fx] = vb;
      else if (ant >= 0 && ant < y0 - 1) for (var y3 = ant; y3 < y0; y3++) k.d[y3 * k.FW + fx - 1] = vb;
      ant = y0;
    }
    if (!arbol) return;
    var g = rango(o, f);
    for (var j = Math.floor(g[0] / P) - 1; j <= Math.floor(g[1] / P) + 1; j++) {
      var hc = cerro(j), n = 1 + Math.floor(hash(j * 5 + s7 + 3) * 3);
      for (var q = 0; q < n; q++) {
        var dm = (hash(j * 11 + q + s7) - 0.5) * hc[2] * 1.1, x = col(o, hc[0] + dm, f);
        if (x < a + 2 || x > b - 2) continue;
        var t2 = dm / hc[2], yy = S - hc[1] / Z * Math.sqrt(Math.max(0, 1 - t2 * t2)) + 1.5;
        arbol(k, x, yy, 1.6 + hash(j * 13 + q + s7) * 1.4, o);
      }
    }
  }
  // arbolitos lejanos: redondo (copa con contorno y brillo arriba a la izquierda) y pino
  function arbolito(c) {
    return function (k, x, y, R, o) {
      r(k, x - 0.5, y - R * 0.4, 1, R * 0.6 + 1, o.tono("#5a3d24"));
      circ(k, x, y - R, R, o.tono(c), o.tono(borde(c)));
      circ(k, x + R * 0.25, y - R * 0.8, R * 0.55, o.tono(mezcla(c, INK, 0.12)));
      circ(k, x - R * 0.35, y - R * 1.3, R * 0.4, o.tono(mezcla(c, "#ffffff", 0.2)));
    };
  }
  function pinito(c, nieve) {
    return function (k, x, y, R, o) {
      var h = R * 3.2;
      r(k, x - 0.5, y - 1, 1, 1.5, o.tono("#5a3d24"));
      tri(k, x, y - 0.5, R * 2.4 + 1, h + 1, o.tono(borde(c)));
      tri(k, x, y - 1, R * 2.4, h, o.tono(c), o.tono(mezcla(c, INK, 0.22)));
      if (nieve) tri(k, x, y - 1 - h * 0.55, R * 1.1, h * 0.45, o.tono("#eef3fb"), o.tono("#c8d4ea"));
    };
  }
  // bloque con contorno: un muro o un piso de un edificio
  function bloque(k, x, y, w, h, c, o) {
    r(k, x - 0.5, y - 0.5, w + 1, h + 1, o.tono(borde(c)));
    caja(k, x, y, w, h, o.tono(c));
  }
  // techo de dos aguas (o cono) con contorno y la mitad derecha en sombra
  function techo(k, cx, base, ancho, alto, c, o) {
    tri(k, cx, base + 0.5, ancho + 1.5, alto + 1, o.tono(borde(c)));
    tri(k, cx, base, ancho, alto, o.tono(mezcla(c, "#ffffff", 0.12)), o.tono(mezcla(c, INK, 0.25)));
  }
  // ventanita que de noche se enciende
  function ventana2(k, x, y, w, h, o, q) {
    if (o.noche || (o.tarde && q < 0.5)) { r(k, x, y, w, h, q < 0.75 ? "#ffd86b" : "#3a2a50"); if (q < 0.75) { d1(k, x, y, "#fff6c8"); luz(k, x + w / 2, y + h / 2, 4, "#ffcf5a", 0.3); } }
    else { r(k, x, y, w, h, o.tono("#7fa8d8")); d1(k, x, y, "#e8f6ff"); }
  }
  // un pico suelto (volcán, montaña famosa): caras con luz y sombra, cráter opcional, nieve y reflejo en el agua
  function pico(k, o, cx, base, w, h, c, a, b, cr, nieve, refl) {
    var fa = Math.max(0, Math.round(Math.max(a, cx - w) * Z)), fb = Math.min(k.FW, Math.round(Math.min(b, cx + w) * Z)), fS = Math.round(base * Z), H = Math.round(h * Z) + 2, top = fS - H;
    var hz = o.tono(mezcla(c, "#ffffff", 0.3));
    var L = rampa(o.tono(mezcla(c, "#ffffff", 0.25)), hz, H), D = rampa(o.tono(mezcla(c, INK, 0.25)), hz, H), M = rampa(o.tono(c), hz, H);
    var vb = pack(o.tono(borde(c))), nl = pack(o.tono("#f6f9ff")), ns = pack(o.tono("#c2cee6")), ant = -1;
    for (var fx = fa; fx < fb; fx++) {
      var rel = Math.round((fx / Z - cx) * Z), t = rel / Z / w, at = Math.abs(t), hh = h * (1 - at) * (1 + 0.06 * Math.sin(rel * 0.35));
      if (cr && at < cr) hh = h * (1 - cr) - (at < cr * 0.85 ? 1.5 : 0);
      if (hh < 0.5) { ant = -1; continue; }
      var y0 = fS - Math.round(hh * Z);
      colF(k, fx, y0, fS, t < -0.05 ? (h2(rel >> 2, 5) < 0.15 ? M : L) : D, top);
      if (nieve) { var ys = fS - Math.round(h * Z * (1 - Math.max(at, cr || 0))) + Math.round(nieve * Z + h2(rel >> 1, 7) * 3); for (var y = Math.max(0, y0); y < ys; y++) k.d[y * k.FW + fx] = t < 0 ? nl : ns; }
      if (y0 >= 0) k.d[y0 * k.FW + fx] = vb;
      if (ant > y0 + 1) for (var y2 = y0; y2 < ant; y2++) k.d[y2 * k.FW + fx] = vb;
      else if (ant >= 0 && ant < y0 - 1) for (var y3 = ant; y3 < y0; y3++) k.d[y3 * k.FW + fx - 1] = vb;
      ant = y0;
      if (refl) { var rl = Math.min(fS - y0, refl * Z) * 0.6; fra(k, fx, fS, fx + 1, fS + Math.round(rl), o.tono(mezcla(c, INK, 0.3)), 0.28); }
    }
  }
  // mar del fondo: más claro en el horizonte, olas que se juntan a lo lejos y destellos de luz
  function marFondo(k, o, S, a, b, c0, c1) {
    var y0 = S - 24;
    grad(k, a, y0, b - a, 24, o.tono(c0), o.tono(c1));
    r(k, a, y0, b - a, 0.5, o.tono(mezcla(c0, "#ffffff", 0.45)));
    var g = rango(o, 0.3);
    for (var fila = 0; fila < 7; fila++) {
      var yy = y0 + 2 + fila * fila * 0.45 + fila * 0.6, paso = 10 + fila * 5, lg = 2 + fila * 0.8;
      for (var m = Math.floor(g[0] * CPM / paso) * paso - paso; m < g[1] * CPM + paso; m += paso) {
        var x = col(o, m / CPM, 0.3) + Math.sin(o.t * 0.8 + m + fila) * 1.5 + hash(m * 3 + fila) * paso;
        if (x < a || x + lg > b) continue;
        hilo(k, x, yy, x + lg, yy, mezcla(c0, "#ffffff", 0.55 - fila * 0.04), 0.7);
      }
    }
    // destellos del sol o de la luna
    for (var s = 0; s < 14; s++) {
      var sx = a + hash(s + 777) * (b - a), sy = y0 + 1 + hash(s + 778) * 20;
      if (Math.sin(o.t * 3 + s * 1.7) > 0.6) d1(k, sx, sy, o.noche ? "#dfe8ff" : "#ffffff");
    }
  }
  function velero(k, x, y, o) {
    bloque(k, x - 5, y - 2, 10, 2, "#f4ead8", o);
    linea(k, x, y - 2, x, y - 13, o.tono("#5a3a1c"));
    tri(k, x + 3.5, y - 3, 7, 10, o.tono("#ffffff"), o.tono("#dfe6f2"));
    tri(k, x - 2, y - 3, 4, 7, o.tono("#e8423f"), o.tono("#b8302c"));
    ra(k, x - 5, y + 0.5, 10, 1, INK, 0.15);
  }
  var REG = [
    { n: "Kanto", en: "Kanto", suelo: "#e3c48a", pasto: "#6cc24a", fondo: function (k, o, S, a, b) {
      cordillera(k, o, S, a, b, 0.08, 160, 44, "#8fa6cf", 1, false, "#c9daf0");
      colinas(k, o, S, a, b, 0.2, 120, 20, "#6fb35a", 1, arbolito("#3f8a3c"));
      for (var i = -1; i <= 1; i++) {
        var tx = col(o, (Math.floor(o.m * 0.4 / 500) + i) * 500 + 250, 0.4);
        if (tx < a - 60 || tx > b + 20) continue;
        // monte rocoso con la cueva de la luna
        pico(k, o, tx, S, 22, 24, "#9a8a78", a, b, 0.12);
        if (tx > a + 2 && tx < b - 2) { circ(k, tx - 4, S - 4, 3, o.tono("#4a3a2e")); r(k, tx - 7, S - 4, 7, 4, o.tono("#2e2420")); }
        // la torre de Pueblo Lavanda: tres pisos que se angostan, ventanas y techo en punta
        var lx = tx + 44;
        if (lx > a + 6 && lx < b - 6) {
          bloque(k, lx - 6, S - 20, 12, 20, "#9a74c0", o); bloque(k, lx - 5, S - 36, 10, 16, "#9a74c0", o); bloque(k, lx - 4, S - 48, 8, 12, "#9a74c0", o);
          r(k, lx - 7, S - 21, 14, 1, o.tono("#6a4a90")); r(k, lx - 6, S - 37, 12, 1, o.tono("#6a4a90"));
          techo(k, lx, S - 48, 11, 9, "#5f3f8a", o);
          for (var w = 0; w < 5; w++) ventana2(k, lx - 1, S - 45 + w * 8, 2, 3, o, h2(w, 11));
          r(k, lx - 2, S - 5, 4, 5, o.tono("#3a2a50"));
        }
      }
    } },
    { n: "Johto", en: "Johto", suelo: "#d9b47a", pasto: "#7fb84a", fondo: function (k, o, S, a, b) {
      cordillera(k, o, S, a, b, 0.08, 170, 42, "#9a94c4", 2, false, "#d8d4ee");
      colinas(k, o, S, a, b, 0.2, 110, 18, "#7aa850", 2, arbolito("#c8603a"));
      for (var i = -1; i <= 1; i++) {
        var tx = col(o, (Math.floor(o.m * 0.4 / 520) + i) * 520 + 200, 0.4);
        // la torre de las campanas (dorada) y la torre quemada (oscura): pisos con aleros curvos
        [[0, "#d8963c", "#8a3a2a", 5], [70, "#7a6a60", "#3e322c", 4]].forEach(function (tw) {
          var px0 = tx + tw[0]; if (px0 < a + 14 || px0 > b - 14) return;
          for (var piso = 0; piso < tw[3]; piso++) {
            var ww = 18 - piso * 3, yy = S - 10 - piso * 10;
            bloque(k, px0 - ww / 2, yy, ww, 8, tw[1], o);
            for (var v = 0; v < ww - 3; v += 3) ventana2(k, px0 - ww / 2 + 1.5 + v, yy + 3, 1, 3, o, h2(piso * 9 + v, tw[0] + 3));
            var ew = ww + 8;
            r(k, px0 - ew / 2, yy - 2.5, ew, 2.5, o.tono(borde(tw[2])));
            r(k, px0 - ew / 2 + 0.5, yy - 2, ew - 1, 1.5, o.tono(tw[2]));
            r(k, px0 - ew / 2 + 0.5, yy - 2, ew - 1, 0.5, o.tono(mezcla(tw[2], "#ffffff", 0.25)));
            d1(k, px0 - ew / 2 - 0.5, yy - 3, o.tono(tw[2])); d1(k, px0 + ew / 2, yy - 3, o.tono(tw[2]));
          }
          var cima = S - 10 - (tw[3] - 1) * 10;
          techo(k, px0, cima - 2, 10, 6, tw[2], o);
          r(k, px0 - 0.5, cima - 14, 1, 7, o.tono("#e8c060"));
        });
        // el faro de Ciudad Olivo con su luz que gira
        var fx = tx + 140;
        if (fx > a + 4 && fx < b - 4) {
          bloque(k, fx - 3, S - 40, 7, 40, "#f4f1ea", o);
          r(k, fx - 3, S - 30, 7, 4, o.tono("#e8423f")); r(k, fx - 3, S - 18, 7, 4, o.tono("#e8423f"));
          bloque(k, fx - 4, S - 47, 9, 6, "#5d6577", o); r(k, fx - 2, S - 46, 5, 4, "#fff3b0");
          techo(k, fx + 0.5, S - 47, 10, 4, "#c2352f", o);
          var giro = Math.sin(o.t * 1.6);
          if (giro > 0) for (var c = 0; c < 26; c++) ra(k, fx + 5 + c, S - 45 - c * 0.15, 2, 2 + c * 0.1, "#fff6c2", (0.45 - c / 60) * giro);
          if (o.noche || o.tarde) luz(k, fx + 0.5, S - 44, 12, "#fff3b0", 0.5);
        }
      }
    } },
    { n: "Hoenn", en: "Hoenn", agua: true, suelo: "#f0d58c", pasto: "#5fc85a", fondo: function (k, o, S, a, b) {
      cordillera(k, o, S - 24, a, b, 0.06, 200, 26, "#8fb8c8", 3, false, "#cfe6ee");
      marFondo(k, o, S, a, b, "#5ab8e0", "#1f6fb8");
      for (var i = -1; i <= 1; i++) {
        var vx = col(o, (Math.floor(o.m * 0.3 / 600) + i) * 600 + 300, 0.3);
        if (vx > a - 50 && vx < b + 50) {
          // el volcán humeante, con lava que brilla en el cráter
          pico(k, o, vx, S - 24, 46, 44, "#8a6a5a", a, b, 0.16, 0, 12);
          for (var c = -6; c <= 6; c++) if (vx + c > a && vx + c < b) { r(k, vx + c, S - 24 - 37.5 + Math.abs(c) * 0.08, 1, 1, c % 3 ? "#ff7a2a" : "#ffd04a"); }
          if (vx > a + 4 && vx < b - 4) { linea(k, vx - 3, S - 61, vx - 7, S - 52, "#e8502a"); if (o.noche || o.tarde) luz(k, vx, S - 62, 14, "#ff7a2a", 0.45); }
          humo(k, vx, S - 66, o, 0.2);
        }
        var bx = col(o, (Math.floor(o.m * 0.3 / 600) + i) * 600 + 80, 0.3) + Math.round(Math.sin(o.t * 0.3) * 6);
        if (bx > a + 6 && bx < b - 6) velero(k, bx, S - 21 + Math.sin(o.t * 1.5) * 0.4, o);
      }
    } },
    { n: "Sinnoh", en: "Sinnoh", suelo: "#dfe8f4", pasto: "#7fb07a", fondo: function (k, o, S, a, b) {
      cordillera(k, o, S, a, b, 0.06, 150, 62, "#7d8cb4", 3, true, "#d4ddef");
      for (var i = -1; i <= 1; i++) {
        var px0 = col(o, (Math.floor(o.m * 0.15 / 700) + i) * 700 + 350, 0.15);
        if (px0 > a - 70 && px0 < b + 70) {
          // el Monte Corona, nevado, con las columnas de la Columna Lanza en la cima
          pico(k, o, px0, S, 64, 80, "#6f7ca0", a, b, 0.07, 9);
          for (var c = 0; c < 5; c++) { var cx = px0 - 9 + c * 4; if (cx > a && cx < b) bloque(k, cx, S - 89 + (c % 2) * 3, 1.5, 12 - (c % 2) * 3, "#e9eef5", o); }
          if (px0 > a + 10 && px0 < b - 10) bloque(k, px0 - 10, S - 77.5, 20, 1.5, "#d8dfea", o);
        }
      }
      colinas(k, o, S, a, b, 0.22, 100, 16, "#c8d6ea", 3, pinito("#3f7a5a", true));
      for (var s = 0; s < 40; s++) { var sx = (((hash(s + 3000) * (b - a) + o.t * 4 + Math.sin(o.t + s) * 6) % (b - a)) + (b - a)) % (b - a) + a, sy = (hash(s + 3100) * S + o.t * 10) % S; d1(k, sx, sy, "#ffffff"); d1(k, sx + 0.5, sy, "#ffffff", 0.6); }
    } },
    { n: "Teselia", en: "Unova", suelo: "#b9b9c9", pasto: "#6cb85a", fondo: function (k, o, S, a, b) {
      // dos filas de rascacielos: los de atrás más claros por la bruma; los de enfrente con volumen y ventanas
      [[0.14, 30, "#aab6d4", 36, 5000, 0.15, 28], [0.25, 40, "#6f7fa8", 34, 5100, 0.4, 16]].forEach(function (cp, fila) {
        var g = rango(o, cp[0]), pas = cp[1];
        for (var m = Math.floor(g[0] / pas) * pas - pas; m < g[1] + pas; m += pas) {
          var q = hash(Math.floor(m / pas) + cp[4]), x = col(o, m, cp[0]), h = cp[6] + Math.floor(q * cp[3]), w = 10 + Math.floor(hash(Math.floor(m / pas) + cp[4] + 1) * 6);
          if (x + w < a || x > b) continue;
          var x0 = Math.max(a, x), x1 = Math.min(b, x + w);
          if (fila) bloque(k, x0, S - h, x1 - x0, h, cp[2], o);
          else { r(k, x0 - 0.5, S - h - 0.5, x1 - x0 + 1, h + 0.5, o.tono(mezcla(cp[2], INK, 0.2))); r(k, x0, S - h, x1 - x0, h, o.tono(cp[2])); r(k, x1 - 2, S - h, 2, h, o.tono(mezcla(cp[2], INK, 0.1))); }
          ventanas(k, x0, S - h + 1, x1 - x0, h - 1, o, m, cp[5]);
          if (q > 0.7 && x > a && x + w < b) { r(k, x + w / 2 - 0.5, S - h - 6, 1, 6, o.tono("#5d6577")); if (Math.sin(o.t * 3 + m) > 0) d1(k, x + w / 2 - 0.25, S - h - 6.5, "#ff4a4a"); }
          else if (q < 0.25 && x > a && x + w < b) bloque(k, x + 2, S - h - 3, w - 4, 3, cp[2], o);
        }
      });
      for (var i = -1; i <= 1; i++) {
        var px0 = col(o, (Math.floor(o.m * 0.5 / 600) + i) * 600 + 120, 0.5);
        // el puente rojo colgante: tablero con volumen, dos torres y cables en curva
        if (px0 > a - 140 && px0 < b + 20) {
          for (var c = 0; c < 140; c++) {
            var xx = px0 + c; if (xx < a || xx >= b) continue;
            r(k, xx, S - 18.5, 1, 4, o.tono(borde("#d8403a"))); r(k, xx, S - 18, 1, 1, o.tono("#f06a5a")); r(k, xx, S - 17, 1, 2, o.tono("#c2352f"));
            var u = c < 20 ? (20 - c) / 20 : c > 120 ? (c - 120) / 20 : Math.abs(c - 70) / 50, yc = S - 18 - (c < 20 || c > 120 ? 24 * (1 - u) : 24 * u * u);
            d1(k, xx, yc, o.tono("#e9eef5")); d1(k, xx + 0.5, yc, o.tono("#c9d1d8"));
            if (c % 6 === 0 && c > 20 && c < 120) hilo(k, xx, yc, xx, S - 18.5, o.tono("#c9d1d8"), 0.8);
          }
          [px0 + 18, px0 + 118].forEach(function (tx) { if (tx > a && tx < b - 4) { bloque(k, tx, S - 44, 4, 30, "#d8403a", o); r(k, tx, S - 38, 4, 1, o.tono("#8a2a28")); } });
        }
        // la noria: aro con volumen, rayos y cabinas de colores que giran
        var fw = col(o, (Math.floor(o.m * 0.5 / 600) + i) * 600 + 420, 0.5);
        if (fw > a + 22 && fw < b - 22) {
          linea(k, fw - 1, S - 26, fw - 8, S, o.tono("#5d6577")); linea(k, fw + 1, S - 26, fw + 8, S, o.tono("#3e4558"));
          for (var e = 0; e < 6.28; e += 0.06) { d1(k, fw + Math.cos(e) * 18, S - 26 + Math.sin(e) * 18, o.tono(e > 1.6 && e < 4.7 ? "#f4f6fa" : "#b8c0cc")); d1(k, fw + Math.cos(e) * 17.5, S - 26 + Math.sin(e) * 17.5, o.tono("#8a94a8")); }
          for (var cab2 = 0; cab2 < 8; cab2++) {
            var an = o.t * 0.3 + cab2 * 0.785, cx2 = fw + Math.cos(an) * 18, cy2 = S - 26 + Math.sin(an) * 18, cc = ["#e8423f", "#ffd43b", "#4dabf7", "#69db7c"][cab2 % 4];
            hilo(k, fw, S - 26, cx2, cy2, o.tono("#c9d1d8"));
            bloque(k, cx2 - 1.5, cy2 + 0.5, 3, 2.5, cc, o);
            if (o.noche) luz(k, cx2, cy2 + 1.5, 3, cc, 0.4);
          }
          circ(k, fw, S - 26, 1.5, o.tono("#5d6577"));
        }
      }
    } },
    { n: "Kalos", en: "Kalos", suelo: "#e8d6b0", pasto: "#7fc860", fondo: function (k, o, S, a, b) {
      cordillera(k, o, S, a, b, 0.07, 180, 30, "#a8b4dc", 6, false, "#dde4f4");
      colinas(k, o, S, a, b, 0.2, 100, 14, "#88c070", 6, arbolito("#4f9a48"));
      for (var i = -1; i <= 1; i++) {
        var tx = col(o, (Math.floor(o.m * 0.35 / 650) + i) * 650 + 320, 0.35);
        // la Torre Prisma: patas de celosía (la izquierda con luz), barandales y luz en la punta
        if (tx > a + 12 && tx < b - 12) {
          var lit = o.noche || o.tarde, cl = lit ? "#f0c060" : "#a8aec8", cs = lit ? "#b8803a" : "#727894";
          for (var j = 0; j < 70; j++) {
            var w = j < 12 ? 10 - j * 0.4 : j < 40 ? 5.2 - (j - 12) * 0.12 : Math.max(0.8, 1.9 - (j - 40) * 0.035);
            d1(k, tx - w, S - j, o.tono(cl)); d1(k, tx - w + 0.5, S - j, o.tono(cl)); d1(k, tx + w, S - j, o.tono(cs)); d1(k, tx + w - 0.5, S - j, o.tono(cs));
            if (j % 4 === 0 && j < 66) { hilo(k, tx - w, S - j, tx + w, S - j - 2, o.tono(cs)); hilo(k, tx + w, S - j, tx - w, S - j - 2, o.tono(mezcla(cs, INK, 0.2))); }
          }
          bloque(k, tx - 7, S - 12, 14, 1.5, lit ? "#f0c060" : "#9aa0bc", o); bloque(k, tx - 5, S - 40, 10, 1.5, lit ? "#f0c060" : "#9aa0bc", o);
          if (!lit) { /* arco entre las patas */ for (var ar = -6; ar <= 6; ar++) d1(k, tx + ar, S - 3 - Math.sqrt(36 - ar * ar) * 0.9, o.tono("#9aa0bc")); }
          var brillo = 0.5 + 0.5 * Math.sin(o.t * 2); circ(k, tx, S - 72, 2.5, mezcla("#ffe066", "#ff9ad5", brillo), o.tono("#8a6a9a"));
          if (lit) { luz(k, tx, S - 72, 10, "#ffe066", 0.6); luz(k, tx, S - 40, 14, "#ffcf5a", 0.3); luz(k, tx, S - 12, 16, "#ffcf5a", 0.25); }
        }
        // el castillo: muros claros, torres con techos azules en punta y ventanas
        var cx = tx - 120;
        if (cx > a + 6 && cx < b - 46) {
          bloque(k, cx, S - 20, 40, 20, "#f4efe4", o);
          for (var tt = 0; tt < 5; tt++) techo(k, cx + 4 + tt * 8, S - 20, 8, 6, "#5a6e9a", o);
          [[cx - 4, 28], [cx + 38, 28], [cx + 17, 34]].forEach(function (tw) {
            bloque(k, tw[0], S - tw[1], 6, tw[1], "#ece4d4", o); techo(k, tw[0] + 3, S - tw[1], 8, 9, "#4a5e8a", o);
            ventana2(k, tw[0] + 2, S - tw[1] + 4, 2, 3, o, h2(tw[0] | 0, 3) * 0.6);
          });
          for (var v = 0; v < 6; v++) ventana2(k, cx + 3 + v * 6, S - 15, 2.5, 4, o, h2(v, 17));
          r(k, cx + 18, S - 6, 4, 6, o.tono("#6b4a2a"));
        }
      }
      for (var x = a; x < b; x++) { var fl = h2(x + Math.floor(o.m * CPM * 0.6), 11); if (fl < 0.4) p(k, x, S - 2 - (fl * 10 | 0) % 3, ["#ff6b9a", "#ffd43b", "#cc5de8", "#ffffff"][(fl * 100 | 0) % 4]); }
    } },
    { n: "Alola", en: "Alola", agua: true, suelo: "#f4e0a0", pasto: "#4fc85a", fondo: function (k, o, S, a, b) {
      marFondo(k, o, S, a, b, "#6fd8e8", "#1590c8");
      for (var i = -1; i <= 1; i++) {
        var ix = col(o, (Math.floor(o.m * 0.3 / 500) + i) * 500 + 250, 0.3);
        if (ix < a - 70 || ix > b + 70) continue;
        // isla con un volcán dormido, selva y una playa clara al pie
        pico(k, o, ix + 10, S - 24, 26, 26, "#8a7058", a, b, 0.1, 0, 10);
        for (var c0 = -36; c0 <= 36; c0++) {
          var xi = ix + c0; if (xi < a || xi >= b) continue;
          var hi = Math.round(15 * Math.sqrt(1 - (c0 / 37) * (c0 / 37)) * 2) / 2;
          r(k, xi, S - 24 - hi, 1, hi, o.tono(c0 < -10 ? "#5fb85a" : c0 < 14 ? "#3f9a4a" : "#2f7a3a"));
          r(k, xi, S - 24 - hi, 1, 0.5, o.tono("#1f5a2a"));
        }
        for (var tq = 0; tq < 5; tq++) { var ax = ix - 26 + tq * 12 + hash(tq + 40) * 4, at2 = (ax - ix) / 37; if (ax > a + 3 && ax < b - 3) arbolito("#2f7a3a")(k, ax, S - 24 - 15 * Math.sqrt(Math.max(0, 1 - at2 * at2)) + 2, 2 + hash(tq + 41), o); }
        for (var c = -34; c <= 34; c++) if (ix + c >= a && ix + c < b) { r(k, ix + c, S - 24, 1, 1, o.tono("#f4e0a0")); if ((c + Math.floor(o.t * 3)) % 7 === 0) d1(k, ix + c, S - 23, "#ffffff"); }
        if (ix > a + 4 && ix < b - 20) { palmera(k, ix - 18, S - 24, o.t, ix); palmera(k, ix + 26, S - 24, o.t, ix + 1); }
      }
    } },
    { n: "Galar", en: "Galar", suelo: "#cfc4a8", pasto: "#5fae4d", fondo: function (k, o, S, a, b) {
      cordillera(k, o, S, a, b, 0.07, 220, 28, "#8aa88a", 8, false, "#d4e2d4");
      colinas(k, o, S, a, b, 0.2, 130, 16, "#7fb060", 8, arbolito("#3f7a3a"));
      for (var i = -1; i <= 1; i++) {
        var sx = col(o, (Math.floor(o.m * 0.4 / 600) + i) * 600 + 150, 0.4);
        // el estadio: muro con arcos, franjas roja y azul, torres de luz y pantalla
        if (sx > a + 36 && sx < b - 36) {
          bloque(k, sx - 32, S - 24, 64, 24, "#c9d1d8", o);
          r(k, sx - 32, S - 25, 64, 2, o.tono("#e8423f")); r(k, sx - 32, S - 16, 64, 2, o.tono("#3b6fd8"));
          for (var ar = 0; ar < 8; ar++) { r(k, sx - 29 + ar * 8, S - 11, 4, 11, o.tono("#5d6577")); r(k, sx - 28.5 + ar * 8, S - 13, 3, 2, o.tono("#5d6577")); }
          bloque(k, sx - 8, S - 34, 16, 9, "#3a3f5c", o); r(k, sx - 7, S - 33, 14, 7, o.noche ? "#7fd8ff" : o.tono("#4dabf7")); d1(k, sx - 6.5, S - 32.5, "#e8f6ff");
          if (o.noche) luz(k, sx, S - 30, 10, "#7fd8ff", 0.35);
          [sx - 36, sx + 34].forEach(function (lx) { r(k, lx, S - 44, 2, 44, o.tono("#5d6577")); bloque(k, lx - 2, S - 47, 6, 3, o.noche ? "#fffbe0" : "#e9eef5", o); if (o.noche || o.tarde) luz(k, lx + 1, S - 45, 12, "#fffbe0", 0.5); });
        }
        // la torre del reloj y la muralla del castillo
        var ct = sx + 120;
        if (ct > a + 26 && ct < b - 12) {
          bloque(k, ct - 22, S - 28, 22, 28, "#b8a888", o);
          for (var al = 0; al < 6; al++) bloque(k, ct - 22 + al * 4, S - 31, 2, 2.5, "#b8a888", o);
          bloque(k, ct, S - 58, 9, 58, "#c4b490", o);
          techo(k, ct + 4.5, S - 58, 11, 12, "#4a6a5a", o);
          circ(k, ct + 4, S - 49, 3, "#f4f1ea", o.tono("#8a7a5a"));
          var hr = o.t * 0.05, mi = o.t * 0.6;
          hilo(k, ct + 4.5, S - 48.5, ct + 4.5 + Math.sin(hr) * 1.5, S - 48.5 - Math.cos(hr) * 1.5, INK); hilo(k, ct + 4.5, S - 48.5, ct + 4.5 + Math.sin(mi) * 2.4, S - 48.5 - Math.cos(mi) * 2.4, INK);
          if (o.noche) luz(k, ct + 4.5, S - 48.5, 6, "#ffe9a8", 0.35);
          for (var v = 0; v < 3; v++) ventana2(k, ct - 18 + v * 7, S - 20, 2, 4, o, h2(v, 23));
        }
      }
      for (var x = a; x < b; x++) { var mn = Math.floor(o.m * CPM * 0.6) + x; if (h2(Math.floor(mn / 4), 21) < 0.08) { r(k, x, S - 4, 4, 3, o.tono("#f4f1ea")); r(k, x, S - 4, 4, 0.5, "#ffffff"); r(k, x + 3, S - 2, 1, 1, o.tono("#dcd6c8")); p(k, x + 4, S - 4, "#3a3f5c"); } }
    } },
    { n: "Paldea", en: "Paldea", suelo: "#e6c48a", pasto: "#a8b84a", fondo: function (k, o, S, a, b) {
      cordillera(k, o, S, a, b, 0.06, 190, 30, "#c8a880", 9, false, "#f0dcc0");
      for (var i = -1; i <= 1; i++) {
        var cr = col(o, (Math.floor(o.m * 0.15 / 800) + i) * 800 + 400, 0.15);
        // la montaña del Gran Cráter en medio de la región, con su boca oscura y neblina adentro
        if (cr > a - 110 && cr < b + 110) {
          pico(k, o, cr, S, 100, 52, "#b0906a", a, b, 0.42);
          for (var c = -40; c <= 40; c++) { var xx = cr + c; if (xx < a || xx >= b) continue; var d = 5 * Math.sqrt(1 - Math.pow(c / 41, 2)); r(k, xx, S - 30.2, 1, d, "#3a2a50"); if (d > 2) ra(k, xx, S - 30.2 + d * 0.4, 1, 1, "#c8b8e8", 0.25 + 0.15 * Math.sin(o.t + c * 0.2)); }
        }
      }
      colinas(k, o, S, a, b, 0.22, 110, 14, "#b8b058", 9, arbolito("#7a8a3a"));
      for (var i2 = -1; i2 <= 1; i2++) {
        var ac = col(o, (Math.floor(o.m * 0.4 / 600) + i2) * 600 + 300, 0.4);
        // la academia: edificio claro, cúpula naranja con brillo y torre con reloj
        if (ac > a + 30 && ac < b - 30) {
          bloque(k, ac - 28, S - 24, 56, 24, "#f4ead8", o);
          r(k, ac - 29, S - 25, 58, 1.5, o.tono("#e8742a"));
          for (var v = 0; v < 8; v++) ventana2(k, ac - 25 + v * 6.5 + (v > 3 ? 2 : 0), S - 18, 3, 5, o, h2(v, 29));
          bloque(k, ac - 3, S - 56, 6, 30, "#f4ead8", o); techo(k, ac, S - 56, 9, 7, "#e8742a", o);
          circ(k, ac, S - 46, 1.5, "#ffd43b", o.tono("#b8803a"));
          circ(k, ac, S - 28, 9, o.tono("#e8742a"), o.tono(borde("#e8742a"))); r(k, ac - 10, S - 26, 20, 3, o.tono("#f4ead8"));
          circ(k, ac - 3, S - 32, 2.5, o.tono("#ffb070")); bloque(k, ac - 6, S - 12, 12, 12, "#e8dcc4", o); r(k, ac - 2, S - 8, 4, 8, o.tono("#6b4a2a"));
        }
        // molino blanco con aspas que giran
        var mo = ac + 150;
        if (mo > a + 14 && mo < b - 14) {
          bloque(k, mo - 3, S - 24, 6, 24, "#f4ead8", o); techo(k, mo, S - 24, 9, 6, "#a8603a", o);
          ventana2(k, mo - 1, S - 16, 2, 3, o, 0.2);
          var an = o.t * 1.2;
          for (var as = 0; as < 4; as++) { var ca = Math.cos(an + as * 1.57), sa = Math.sin(an + as * 1.57); linea(k, mo, S - 26, mo + ca * 13, S - 26 + sa * 13, o.tono("#8a5a33")); for (var tb = 5; tb < 13; tb += 1.5) hilo(k, mo + ca * tb, S - 26 + sa * tb, mo + ca * tb - sa * 3, S - 26 + sa * tb + ca * 3, o.tono("#f4ead8")); }
          circ(k, mo, S - 26, 1, o.tono("#5a3a1c"));
        }
      }
    } },
  ];
  REG.forEach(function (R) { R.arbol = arbolDe(R.n); R.techos = TECHOS[R.n] || TECHOS.Kanto; });

  // ---------- Pokémon reales (sprites animados de PokeAPI en data/sprites_pokemon.js) ----------
  // Cada región con los Pokémon de su generación, por hábitat:
  // s = pradera y camino, h = escondidos en la hierba alta, w = en el estanque, b = revolotean junto a los árboles,
  // a = volando, n = de noche, d = dormido, m = en el mar (salta, chico, sube, nada, flota)
  var POKE = {
    Kanto: { s: [25, 133, 52, 39, 4], h: [1, 19], w: [7], b: [12], a: [16, 12], n: [92, 35], d: 143 },
    Johto: { s: [155, 179, 175, 161], h: [152, 161], w: [158, 183], b: [165], a: [187, 165], n: [163], d: 216 },
    Hoenn: { s: [255, 300, 311, 312, 280], h: [252, 263], w: [258], b: [333], a: [276, 333], n: [355], d: 287, m: { salta: 320, chico: 129, sube: 130, flota: 72 } },
    Sinnoh: { s: [390, 403, 427, 417, 459], h: [387, 399], w: [393, 399], b: [396], a: [396], n: [425], d: 446 },
    Teselia: { s: [498, 506, 572, 585], h: [495, 504], w: [501], b: [540, 587], a: [519, 587], n: [607], d: 531 },
    Kalos: { s: [653, 700, 702, 674], h: [650, 659], w: [656], b: [669], a: [661], n: [708], d: 143 },
    Alola: { s: [725, 744, 734, 778], h: [722, 778], w: [728], b: [742], a: [731, 741], n: [778], d: 775, m: { salta: 226, chico: 746, nada: 131, flota: 222 } },
    Galar: { s: [813, 831, 835, 819], h: [810, 827], w: [816], b: [821], a: [821], n: [854], d: 831 },
    Paldea: { s: [909, 915, 921, 926, 924], h: [906, 928], w: [912], b: [940], a: [940], n: [971], d: 915 }
  };
  var ALF = {}, CICLO = [0, 1, 2, 1];
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (c, i) { ALF[c] = i; });
  // sprite de un Pokémon (cuadro f): las letras son colores de la paleta, "." es transparente y un número repite
  function spPk(id, f) {
    return spr("pk" + id + "_" + f, function () {
      var e = root.POKE_SPR && root.POKE_SPR[id];
      if (!e) return null;
      var w = e[0], h = e[1], s = e[3 + f] || e[3], d = new Int16Array(w * h), i = 0, n = 0;
      for (var j = 0; j < s.length; j++) {
        var c = s.charCodeAt(j);
        if (c >= 48 && c <= 57) { n = n * 10 + c - 48; continue; }
        var v = c === 46 ? -1 : ALF[s.charAt(j)], r2 = n || 1;
        while (r2-- > 0 && i < d.length) d[i++] = v;
        n = 0;
      }
      return { w: w, h: h, d: d, pal: e[2].split(",").map(function (x) { return "#" + x; }) };
    });
  }
  // a la mitad (para los que se ven lejos: en el cielo o en el mar); cada 2 x 2 toma el color que más se repite
  function spPkLejos(id, f) {
    return spr("pkl" + id + "_" + f, function () {
      var s = spPk(id, f);
      if (!s) return null;
      var w = Math.ceil(s.w / 2), h = Math.ceil(s.h / 2), d = new Int16Array(w * h);
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var cu = {}, mejor = -1, max = 0, op = 0;
        for (var q = 0; q < 4; q++) {
          var xx = x * 2 + (q & 1), yy = y * 2 + (q >> 1);
          if (xx >= s.w || yy >= s.h) continue;
          var v = s.d[yy * s.w + xx];
          if (v < 0) continue;
          op++; cu[v] = (cu[v] || 0) + 1;
          if (cu[v] > max) { max = cu[v]; mejor = v; }
        }
        d[y * w + x] = op >= 2 ? mejor : -1;
      }
      return { w: w, h: h, d: d, pal: s.pal };
    });
  }
  // dibuja un Pokémon de pie, a la mitad de su tamaño (de la altura de un entrenador), con su sombra en el piso.
  // x = centro, piso = donde pisa; dir 1 mira a la derecha (los sprites miran a la izquierda); aire = sin sombra (vuela, nada o se asoma)
  function pokemon(k, id, x, piso, o, dir, ph, salto, aire) {
    var f = CICLO[Math.floor(o.t * 5 + (ph || 0) * 7) % 4], s = spPkLejos(id, f);
    if (!s) return null;
    if (!aire) sombraSuelo(k, x, piso - 1, Math.max(6, s.w / Z * 0.7) - (salto || 0), 0.22);
    pegar(k, s, x * Z - s.w / 2, (piso - (salto || 0)) * Z - s.h, (dir || 1) > 0, o);
    return s;
  }
  // estanque chiquito en el pasto de atrás (x = centro, y = línea del agua)
  function charco(k, x, y, rx, ry, o) {
    var A = o.tono("#4aa8e0"), Ad = o.tono("#2f7fc0"), Al = o.tono("#9fdcff"), B = o.tono("#3a7a3a");
    for (var j = -ry; j <= ry; j += 0.5) {
      var hw = rx * Math.sqrt(Math.max(0, 1 - (j / ry) * (j / ry)));
      r(k, x - hw - 0.5, y + j, hw * 2 + 1, 0.5, B); r(k, x - hw + 0.5, y + j, hw * 2 - 1, 0.5, j < 0 ? Ad : A);
    }
    hilo(k, x - rx * 0.5, y + ry * 0.4, x - rx * 0.1, y + ry * 0.4, Al);
  }
  REG.forEach(function (R) { R.pk = POKE[R.n]; });
  function elige(lista, i) { return lista[((i % lista.length) + lista.length) % lista.length]; }


  // ---------- entrenadores (al estilo de los muñequitos de los juegos portátiles: cabeza grande) ----------
  var GENTE = [
    { id: 0, ropa: "#e8423f", gorra: "#e8423f", pelo: "#3a2a20", piel: "#ffd8a8", pant: "#3b5bb0", moch: "#ffd43b" },
    { id: 1, ropa: "#3b9bd8", pelo: "#a8542a", piel: "#f0c090", pant: "#e8423f", moch: "#f4ead8", falda: true, largo: true },
    { id: 2, ropa: "#2b8a3e", gorra: "#26304f", pelo: "#1b1f3b", piel: "#a0663c", pant: "#3a3a4a", moch: "#c8a040" },
    { id: 3, ropa: "#7048e8", pelo: "#e8c860", piel: "#ffd8a8", pant: "#2a2a3a", moch: "#e8423f", largo: true },
    { id: 4, ropa: "#f08c00", gorra: "#f4f4f4", pelo: "#5a3a2a", piel: "#e0a370", pant: "#4a6a3a", moch: "#3b6fd8" },
    { id: 5, ropa: "#f4f4f4", pelo: "#9aa0aa", piel: "#f0c090", pant: "#6a5a4a", moch: "#8a5a33" },
    { id: 6, ropa: "#ff7ab0", pelo: "#2a2030", piel: "#a0663c", pant: "#f4f4f4", moch: "#3fb8b0", falda: true, largo: true },
    { id: 7, ropa: "#26304f", gorra: "#d8343a", pelo: "#e8e0d0", piel: "#ffd8a8", pant: "#26304f", moch: "#d8343a" }
  ];
  var ENTRENADOR_PALDEA = { id: 8, ropa: "#6454a4", gorra: "#4b3979", pelo: "#29243c", piel: "#e2ac80", pant: "#343451", moch: "#b67849" };
  // paso: 0 o 1 (camina); pose: 0 normal, 1 brazo arriba (lanza), 2 señala al frente
  function spGente(t, paso, pose) {
    return spr("g" + t.id + paso + pose, function () {
      var g = PIX.lienzo(22, 31), R = t.ropa, Rd = mezcla(R, INK, 0.28), sk = t.piel, a = paso ? 6 : 8, b = paso ? 12 : 10;
      // piernas y zapatos
      if (t.falda) { g.re(a + 1, 22, 2, 5, sk); g.re(b, 22, 2, 5, sk); }
      else { g.re(a, 21, 3, 6, t.pant); g.re(b, 21, 3, 6, mezcla(t.pant, INK, 0.2)); }
      g.re(a - 1, 26, 5, 3, "#3a3448"); g.re(b, 26, 5, 3, "#3a3448"); g.re(a, 28, 4, 1, "#f4f4f4"); g.re(b + 1, 28, 4, 1, "#f4f4f4");
      // mochila
      g.elb(5, 17, 3, 4, t.moch);
      // torso, falda y cierre de la chamarra
      g.el(11, 18, 4.6, 4.8, R);
      if (t.falda) g.po([6, 20, 16, 20, 17.5, 24, 4.5, 24], t.pant);
      g.re(13, 15, 1, 6, Rd);
      // brazo
      if (pose === 1) { g.ln(11, 15, 15, 8, Rd, 2); g.el(15.5, 7, 1.6, 1.6, sk); }
      else if (pose === 2) { g.ln(11, 15, 17, 16, Rd, 2); g.el(18, 16, 1.6, 1.6, sk); }
      else { g.re(10, 15, 2, 6, Rd); g.re(10, 21, 2, 2, sk); }
      // cabeza grande, nuca con pelo y cara
      g.el(11.5, 9.5, 5.8, 5.4, sk);
      g.el(8.8, 8, 4.8, 4.8, t.pelo);
      if (t.largo) g.po([4, 8, 9, 8, 8.5, 18, 4, 16], t.pelo);
      g.el(13.5, 10.5, 3.4, 3.8, sk);
      if (t.gorra) { g.el(11, 6, 5.8, 3.4, t.gorra); g.re(5.5, 6, 11, 2, t.gorra); g.re(13, 7, 7, 1.6, mezcla(t.gorra, INK, 0.3)); g.re(9, 3.5, 3, 2, t.gorra === "#f4f4f4" ? "#e8423f" : "#ffffff"); }
      else { g.el(11.5, 5.8, 5.8, 3.2, t.pelo); g.po([11, 5, 18, 6, 16, 9, 14, 7], t.pelo); }
      // ojo y mejilla
      g.re(15, 9, 2, 3, INK); g.px(15, 9, "#ffffff"); g.re(16, 13, 1, 1, mezcla(sk, "#ff5a5a", 0.4));
      return PIX.terminar(g, { plano: { "#ffffff": 1 } });
    });
  }
  function gente(k, x, piso, o, t, dir, pose, paso) { pon(k, spGente(t, paso || 0, pose || 0), x, piso, dir, o); }
  // pokébola: roja arriba, blanca abajo, con botón
  function bola(k, x, y) {
    var s = spr("bola", function () { var g = PIX.lienzo(10, 10); g.el(5, 5, 4.3, 4.3, "#ffffff"); for (var yy = 0; yy < 5; yy++) for (var xx = 0; xx < 10; xx++) if (g.at(xx, yy)) g.px(xx, yy, "#e8423f"); g.re(0, 5, 10, 1, INK); g.el(5, 5.5, 1.8, 1.8, INK); g.px(5, 5, "#ffffff"); g.px(3, 2, "#ffb0b0"); return PIX.terminar(g, { plano: { "#ffffff": 1, "#ffb0b0": 1 } }); });
    pegar(k, s, x * Z - 5, y * Z - 5, false);
  }
  // escena: un entrenador intenta atrapar a un Pokémon que se asoma de la hierba alta
  function escenaCaptura(k, x, S, o, i, R) {
    var c = (o.t + i * 3.3) % 9, id = elige(R.pk.h, i * 3 + 1), gx = x + 22, P = S + 12;
    gente(k, x, P, o, GENTE[(i * 3) % GENTE.length], 1, c > 2 && c < 3 ? 1 : 0);
    hierbaAlta(k, gx - 11, P - 1, 5, o, R);
    if (c < 3 || c >= 7) {
      var asoma = c < 2 ? Math.min(1, c * 1.5) : c < 3 ? 1 : Math.min(1, (c - 7) * 1.5);
      k.clip = P - 2;
      pokemon(k, id, gx, P - 1 + (1 - asoma) * 14, o, -1, i * 0.3, 0, true);
      k.clip = 0;
      hierbaAlta(k, gx - 11, P + 1, 5, o, R);
      if (c >= 2 && c < 3) { var f = c - 2, bx = x + 3 + (gx - x - 3) * f, by = P - 14 - Math.sin(f * Math.PI) * 10 + f * 2; bola(k, bx, by); if (f > 0.85) luz(k, gx, P - 8, 11, "#ffffff", 0.8); }
    } else if (c < 6) { var mv = Math.sin((c - 3) * 9) * (c < 5.4 ? 0.6 : 0); bola(k, gx + mv, P - 3); hierbaAlta(k, gx - 11, P + 1, 5, o, R); }
    else { bola(k, gx, P - 3); hierbaAlta(k, gx - 11, P + 1, 5, o, R); for (var e = 0; e < 3; e++) { var sx = gx - 2 + e * 2, sy = P - 6 - (c - 6) * 6 - e; d1(k, sx, sy, "#ffe14f"); d1(k, sx - 0.5, sy, "#fff6c2"); d1(k, sx + 0.5, sy, "#fff6c2"); d1(k, sx, sy - 0.5, "#fff6c2"); } }
  }
  // barra de vida al estilo de los juegos
  function vida(k, x, y, v) {
    r(k, x - 0.5, y - 0.5, 11, 2.5, INK); r(k, x, y, 10, 1.5, "#f4f4f4"); r(k, x + 0.5, y + 0.5, 9, 0.5, "#3a3f5c");
    r(k, x + 0.5, y + 0.5, 9 * v, 0.5, v < 0.25 ? "#e8423f" : v < 0.5 ? "#ffd43b" : "#69db7c");
  }
  // escena: batalla entre dos entrenadores con sus Pokémon
  function escenaBatalla(k, x, S, o, i, R) {
    var c = (o.t + i) % 4, P = S + 12, a1 = elige(R.pk.s, i * 5 + 2), a2 = elige(R.pk.h.concat(R.pk.w), i * 5 + 5);
    gente(k, x, P, o, GENTE[(i * 3 + 1) % GENTE.length], 1, c > 0.8 && c < 1.4 ? 2 : 0);
    gente(k, x + 58, P, o, GENTE[(i * 3 + 2) % GENTE.length], -1, c < 0.6 ? 2 : 0);
    var ataca = c > 1 && c < 1.6, lunge = ataca ? Math.sin((c - 1) / 0.6 * Math.PI) * 7 : 0, recibe = c > 1.3 && c < 2;
    var s1 = pokemon(k, a1, x + 17 + lunge, P + 1, o, 1, 0.1, ataca ? 2 : 0);
    var s2 = pokemon(k, a2, x + 41 + (recibe ? 1.5 : 0), P + 1, o, -1, 0.6);
    if (recibe && !(Math.floor(o.t * 16) % 2)) { var cx = x + 40, cy = P - 7; for (var e = 0; e < 8; e++) { var an = e * 0.785 + c * 4; hilo(k, cx + Math.cos(an) * 1.5, cy + Math.sin(an) * 1.5, cx + Math.cos(an) * 4.5, cy + Math.sin(an) * 4.5, "#ffe14f"); } luz(k, cx, cy, 7, "#fff6c2", 0.7); }
    if (s1) vida(k, x + 12, P + 1 - s1.h / Z - 4, 1);
    if (s2) vida(k, x + 36, P + 1 - s2.h / Z - 4, 1 - ((o.t + i) % 12) / 14);
  }
  // escena: Pokémon jugando alrededor de un árbol, o uno grande dormido con otro que lo acompaña
  function escenaJuego(k, x, S, o, i, R) {
    var P = S + 12;
    if (i % 2) {
      var an = o.t * 1.2, t1 = elige(R.pk.s, i + 5), t2 = elige(R.pk.h, i + 6);
      R.arbol(k, x + 16, S, o, 0.3);
      pokemon(k, t1, x + 16 + Math.cos(an) * 14, P + Math.sin(an) * 1.5, o, Math.sin(an) > 0 ? -1 : 1, 0.3, Math.abs(Math.sin(o.t * 6)) * 1.5);
      pokemon(k, t2, x + 16 + Math.cos(an + 3.1) * 14, P + Math.sin(an + 3.1) * 1.5, o, Math.sin(an + 3.1) > 0 ? -1 : 1, 0.8, Math.abs(Math.sin(o.t * 6 + 1)) * 1.5);
    } else {
      var s = spPkLejos(R.pk.d, 0);
      if (s) { sombraSuelo(k, x + 16, P - 1, s.w / Z * 0.8, 0.25); pegar(k, s, (x + 16) * Z - s.w / 2, P * Z - s.h, false, o); }
      var top = s ? P - s.h / Z : P - 12;
      for (var z = 0; z < 3; z++) { var zt = ((o.t * 0.5 + z / 3) % 1), zx = x + 22 + zt * 6, zy = top - 1 - zt * 9; r(k, zx, zy, 2, 0.5, "#ffffff"); d1(k, zx + 1, zy + 0.5, "#ffffff"); d1(k, zx + 0.5, zy + 1, "#ffffff"); r(k, zx, zy + 1.5, 2, 0.5, "#ffffff"); }
      pokemon(k, elige(R.pk.s, i + 2), x + 36, P, o, -1, 0.5);
    }
  }
  // Lechonk cruza el sendero, se esconde entre las matas y vuelve a asomarse.
  function escenaLechonk(k, x, S, o, R) {
    var t = o.t % 8, gx = x + 27, frente = S + 15;
    var seAcerca = t < 2.4, escondido = t >= 3.1 && t < 4.6;
    var avance = Math.min(t / 2.4, 1), vuelta = Math.max(0, Math.min((t - 5.2) / 2.8, 1));
    var px = gx - 21 + avance * 21 - vuelta * 21;
    var piso = S + 9 + avance * 6 - vuelta * 6;
    var mira = t >= 0.9 && t < 6.5;
    var tx = x - 8 + Math.min(t, 0.9, (8 - t) * 0.75) * 4;
    sombraSuelo(k, tx, S + 10, 6, 0.25);
    gente(k, tx, S + 11, o, ENTRENADOR_PALDEA, mira ? 1 : -1,
      t >= 2.5 && t < 4.6 ? 2 : 0, mira ? 0 : Math.floor(t * 7) % 2);
    hierbaAlta(k, gx - 6, frente - 1, 4, o, R);
    if (!escondido) {
      var entreMatas = px > gx - 6;
      var hocico = t >= 4.6 && t < 5.2;
      var salto = (seAcerca || vuelta > 0) ? Math.max(0, Math.sin(t * 14)) : 0;
      if (entreMatas) k.clip = frente - 1;
      pokemon(k, 915, px, piso + (hocico ? 3 : 0), o, t < 5.2 ? 1 : -1, 0.3, salto, entreMatas);
      k.clip = 0;
    }
    var roce = t >= 2.1 && t < 3.3;
    hierbaAlta(k, gx - 12 + (roce ? Math.sin(t * 22) : 0), frente + 2, 5, o, R);
    if (roce) {
      var hoja = o.tono("#c4d66b"), vuelo = (t - 2.1) / 1.2;
      d1(k, gx - 4 - vuelo * 4, frente - 8 - Math.sin(vuelo * Math.PI) * 4, hoja);
      d1(k, gx + 2 + vuelo * 4, frente - 7 - Math.sin(vuelo * Math.PI) * 3, hoja);
    }
  }
  // Quaxly salta al estanque y deja ondas que se abren a partir del chapuzón.
  function escenaQuaxly(k, x, S, o) {
    var t = o.t % 6, agua = S + 7, salto = Math.min(t / 1.25, 1);
    var vuelve = Math.max(0, Math.min((t - 3.8) / 2.2, 1));
    var px = x - 20 + salto * 23 - vuelve * 23;
    charco(k, x, agua, 15, 4, o);
    if (t < 1.25 || t >= 4.8) {
      pokemon(k, 912, px, agua + 3, o, t < 1.25 ? 1 : -1, 0.5,
        t < 1.25 ? Math.sin(salto * Math.PI) * 9 : Math.max(0, Math.sin(t * 13)));
    } else {
      k.clip = agua + 1.5;
      pokemon(k, 912, px, agua + 5 + Math.sin(t * 5) * 0.5, o, t < 3.8 ? 1 : -1, 0.5, 0, true);
      k.clip = 0;
    }
    var onda = t - 1.25;
    if (onda >= 0 && onda < 1.25) {
      var bordeAgua = o.tono("#b9ecff"), ancho = 2 + onda * 8;
      ra(k, x + 3 - ancho, agua + 2, ancho * 2, 0.5, bordeAgua, 1 - onda / 1.25);
      if (onda < 0.5) for (var d = -1; d <= 1; d++) {
        d1(k, x + 3 + d * (2 + onda * 9), agua - Math.sin(onda * Math.PI * 2) * (5 - Math.abs(d)), bordeAgua);
      }
    }
  }
  // hierba alta: n matas seguidas (cada una mide 9 puntos)
  function hierbaAlta(k, x, piso, n, o, R) {
    var c = R.n === "Sinnoh" ? "#4f9a6a" : R.n === "Paldea" ? "#8aa84a" : "#3faa48";
    for (var j = 0; j < n; j++) { var f = Math.floor(o.t * 1.5 + (x + j * 9) * 0.07) % 2; ponIzq(k, spHierba(c, f), x + j * 4.5, piso, o); }
  }
  // suelo: pasto con matitas, camino de tierra con piedritas y un borde de escalón
  function suelo(k, o, R, a, b, S, H) {
    var G = o.tono(R.pasto), Gd = o.tono(mezcla(R.pasto, INK, 0.2)), Gl = o.tono(mezcla(R.pasto, "#ffffff", 0.25)), U = o.tono(R.suelo), Ud = o.tono(mezcla(R.suelo, INK, 0.16)), Ul = o.tono(mezcla(R.suelo, "#ffffff", 0.3));
    r(k, a, S, b - a, 4, G); r(k, a, S + 4, b - a, 9, U); r(k, a, S + 4, b - a, 0.5, Ud); r(k, a, S + 12.5, b - a, 0.5, Ud);
    r(k, a, S + 13, b - a, 4, G); r(k, a, S + 17, b - a, 1, Gd); r(k, a, S + 17, b - a, 0.5, Gl); r(k, a, S + 18, b - a, H - S - 18, o.tono(mezcla(R.pasto, INK, 0.38)));
    var off = Math.round((o.m * CPM - o.vx) * Z), fa = Math.max(0, Math.round(a * Z)), fb = Math.min(k.FW, Math.round(b * Z)), fy0 = Math.round(S * Z);
    for (var fx = fa; fx < fb; fx++) {
      var wx = fx + off, t = wx >> 3, q = h2(t, 77), u = wx & 7;
      // matitas en el pasto de atrás y de adelante
      if (q < 0.5 && u < 3) { var yy = fy0 + (q < 0.25 ? 3 : 29); k.d[(yy) * k.FW + fx] = pack(u === 1 ? Gd : Gd); if (u !== 1) k.d[(yy - 1) * k.FW + fx] = pack(Gd); if (u === 1) k.d[(yy + 1) * k.FW + fx] = pack(Gd); }
      if (q > 0.85 && u < 2) { var yl = fy0 + (q > 0.93 ? 5 : 31); k.d[yl * k.FW + fx] = pack(Gl); }
      // piedritas en el camino
      var q2 = h2(wx >> 2, 91);
      if (q2 < 0.06 && (wx & 3) < 2) { var py = fy0 + 10 + Math.floor(h2(wx >> 2, 92) * 12); k.d[py * k.FW + fx] = pack(Ud); k.d[(py - 1) * k.FW + fx] = pack(Ul); }
    }
  }
  // pueblo: [metros desde el inicio de la región, qué es]
  var PUEBLO = [[12, "letrero"], [30, "casa0"], [104, "buzon"], [118, "centro"], [244, "farol"], [256, "tienda"], [362, "casa1"], [462, "farol"]];
  var ESCENAS = [[560, 655], [820, 990], [1120, 1240]];
  // Pokémon del mar (Hoenn y Alola), lejos y a la mitad del tamaño; el agua tapa lo que está abajo de la línea
  function mar(k, o, R, m0, S, a, b) {
    var M = R.pk.m, L = S - 24, x, u, P = 600, base = Math.floor(o.m * 0.3 / P);
    function dentro(x, m) { return x > a + m && x < b - m; }
    function salpica(x, y) { for (var q = 0; q < 6; q++) d1(k, x - 3 + q * 1.2, y - (q % 2) - Math.abs(q - 2.5) * 0.4, "#e8fbff"); }
    k.clip = L + 2;
    for (var j = -1; j <= 2; j++) {
      var m = (base + j) * P, ph = hash(base + j + 300) * 3;
      // uno grande que salta en arco
      if (M.salta) { u = (o.t * 0.22 + ph) % 1.6; x = col(o, m + 40, 0.3); if (u < 1 && dentro(x, 6)) { pokemon(k, M.salta, x + u * 26, L + 8 - Math.sin(u * Math.PI) * 15, o, 1, 0, 0, true); if (u < 0.12 || u > 0.88) salpica(x + u * 26, L + 1); } }
      // dos chiquitos que brincan seguido
      if (M.chico) for (var c = 0; c < 2; c++) { u = (o.t * 0.5 + c * 0.6 + ph) % 1.3; x = col(o, m + 170 + c * 45, 0.3); if (u < 1 && dentro(x, 4)) { pokemon(k, M.chico, x + u * 10, L + 5 - Math.sin(u * Math.PI) * 9, o, -1, c, 0, true); if (u < 0.15 || u > 0.85) salpica(x + u * 10, L + 1); } }
      // uno que sale del agua, se queda un rato y se vuelve a meter
      if (M.sube) { u = (o.t / 11 + ph) % 1; x = col(o, m + 330, 0.3); var hh = u < 0.2 ? u / 0.2 : u < 0.65 ? 1 : u < 0.85 ? 1 - (u - 0.65) / 0.2 : 0; if (hh > 0 && dentro(x, 14)) { pokemon(k, M.sube, x, L + 3 + (1 - hh) * 30, o, -1, 0.2, Math.sin(o.t * 2) * 0.6, true); if (hh > 0.2) salpica(x, L + 1); } }
      // uno que nada de un lado a otro
      if (M.nada) { x = col(o, m + 430 + Math.sin(o.t * 0.15 + ph) * 60, 0.3); if (dentro(x, 12)) { pokemon(k, M.nada, x, L + 8 + Math.sin(o.t * 1.4) * 0.5, o, Math.cos(o.t * 0.15 + ph) > 0 ? 1 : -1, 0.4, 0, true); hilo(k, x - 10, L + 2, x + 10, L + 2, "#e8fbff"); } }
      // uno que flota en las olas
      if (M.flota) { x = col(o, m + 540, 0.3); if (dentro(x, 8)) { pokemon(k, M.flota, x, L + 7 + Math.sin(o.t * 1.8 + ph) * 0.6, o, 1, 0.7, 0, true); hilo(k, x - 6, L + 2, x + 6, L + 2, "#e8fbff"); } }
    }
    k.clip = 0;
  }
  function pokeDibujar(k, o) {
    var W = k.W, H = k.H, S = o.S, rg = rango(o), i, x;
    cielo(k, o, S - 6);
    nubes(k, o, 4, Math.max(8, S - 80), Math.ceil(W / 50));
    // Pokémon que vuelan lejos (de día) o fantasmas que flotan (de noche), de la región que se ve
    var Rv = REG[((Math.floor(Math.max(0, o.m) / REGION) % REG.length) + REG.length) % REG.length];
    for (var av = 0; av < 2; av++) {
      var anch = W + 160, axx = (((hash(av + 600) * anch + o.t * (9 + av * 4)) % anch) + anch) % anch - 80, ayy = 22 + hash(av + 601) * Math.max(10, S - 110) + Math.sin(o.t * 0.9 + av) * 3;
      if (o.noche) pokemon(k, elige(Rv.pk.n, av), W - axx, ayy + Math.sin(o.t * 1.6 + av) * 2, o, -1, av, 0, true);
      else pokemon(k, elige(Rv.pk.a, av), axx, ayy, o, 1, av * 0.4, 0, true);
    }
    for (i = Math.floor(rg[0] / REGION); i <= Math.floor(rg[1] / REGION); i++) {
      var ii = ((i % 360) + 360) % 360, R = REG[ii % REG.length], x0 = col(o, i * REGION), x1 = col(o, (i + 1) * REGION), m0 = i * REGION;
      var a = Math.max(0, x0), b = Math.min(W, x1);
      if (b <= a) continue;
      R.fondo(k, o, S, a, b);
      if (R.pk.m) mar(k, o, R, m0, S, a, b);
      suelo(k, o, R, a, b, S, H);
      // pueblo al empezar la región
      PUEBLO.forEach(function (p) {
        var px0 = col(o, m0 + p[0]);
        if (px0 < -60 || px0 > W + 4) return;
        var s = p[1] === "casa0" ? spCasa(R.techos[0], "#fff3df", 56, R.n === "Sinnoh") : p[1] === "casa1" ? spCasa(R.techos[1], "#f4ead8", 72, R.n === "Sinnoh") :
          p[1] === "centro" ? spCentro() : p[1] === "tienda" ? spTienda() : p[1] === "farol" ? spFarol() : p[1] === "buzon" ? spBuzon(R.techos[0]) : spLetrero();
        ponIzq(k, s, px0, S + 1, o);
        if (o.noche && s.vent) s.vent.forEach(function (v) {
          var fx = Math.round(px0 * Z) + v[0], fy = Math.round((S + 1) * Z) - s.h + v[1];
          fra(k, fx, fy, fx + v[2], fy + v[3], "#ffd86b", 0.85); luz(k, (fx + v[2] / 2) / Z, (fy + v[3] / 2) / Z, 7, "#ffcf5a", 0.35);
        });
        if (p[1] === "farol" && (o.noche || o.tarde)) luz(k, px0 + 2.5, S - 16, 9, "#fff3b0", o.noche ? 0.6 : 0.3);
      });
      // gente del pueblo: alguien pasea con su Pokémon
      var ida = (o.t * 0.06 + ii * 0.37) % 2, pos = ida < 1 ? ida : 2 - ida, gx = col(o, m0 + 60 + pos * 360), dirp = ida < 1 ? 1 : -1;
      if (gx > -40 && gx < W + 40) { gente(k, gx, S + 11, o, GENTE[(ii + 3) % GENTE.length], dirp, 0, Math.floor(o.t * 4) % 2); pokemon(k, elige(R.pk.s, ii + 4), gx - dirp * 10, S + 12, o, dirp, 0.4, Math.abs(Math.sin(o.t * 7)) * 1.2); }
      var qx = col(o, m0 + 180);
      if (qx > -20 && qx < W + 20) gente(k, qx, S + 11, o, GENTE[5], 1, 0);
      // ruta: cada Pokémon en su hábitat (árboles con bichos, hierba alta, estanques, pradera), matas, cercas y pokébolas
      for (var mm = m0 + 476; mm < m0 + REGION - 6; mm += 22) {
        var tx = col(o, mm), q = h2(mm, ii), q2 = h2(mm, 5), dm = mm - m0, ix = Math.floor(mm / 22) + ii;
        if (tx < -40 || tx > W + 40) continue;
        if (ESCENAS.some(function (e) { return dm > e[0] - 20 && dm < e[1]; })) continue;
        if (q < 0.34) {
          R.arbol(k, tx, S, o, h2(mm, 3));
          // un bicho o un hada revolotea junto a la copa, o alguien descansa a la sombra
          if (q2 < 0.45) pokemon(k, elige(R.pk.b, ix), tx + Math.sin(o.t * 0.8 + q2 * 9) * 7, S - 14 + Math.sin(o.t * 3 + q2 * 7) * 1.5, o, Math.cos(o.t * 0.8 + q2 * 9) > 0 ? 1 : -1, q2 * 5, 0, true);
          else if (q2 < 0.75) pokemon(k, elige(R.pk.s, ix), tx + 9, S + 4, o, -1, q2 * 9);
        } else if (q < 0.52) {
          // hierba alta: un Pokémon se asoma y se vuelve a esconder
          hierbaAlta(k, tx - 9, S + 2, 4, o, R);
          var as = Math.max(0, Math.sin(o.t * 0.9 + q2 * 20)), hx = tx - 1 + q2 * 4;
          k.clip = S + 1; pokemon(k, elige(R.pk.h, ix), hx, S + 2 + (1 - as) * 12, o, q2 < 0.5 ? 1 : -1, q2 * 9, 0, true); k.clip = 0;
          hierbaAlta(k, tx - 9, S + 4, 4, o, R);
        } else if (q < 0.64) {
          // estanque con un Pokémon de agua que flota
          charco(k, tx, S + 1.5, 12, 2.5, o);
          k.clip = S + 1.5; pokemon(k, elige(R.pk.w, ix), tx + Math.sin(o.t * 0.5 + q2 * 9) * 4, S + 4 + Math.sin(o.t * 2 + q2) * 0.4, o, Math.cos(o.t * 0.5 + q2 * 9) > 0 ? 1 : -1, q2 * 9, 0, true); k.clip = 0;
          hilo(k, tx - 5 + Math.sin(o.t * 0.5 + q2 * 9) * 4, S + 1.5, tx + 5 + Math.sin(o.t * 0.5 + q2 * 9) * 4, S + 1.5, "#e8fbff");
        } else if (q < 0.8) {
          // pradera: uno o dos Pokémon que juegan o brincan
          pokemon(k, elige(R.pk.s, ix), tx, S + 4, o, q2 < 0.5 ? 1 : -1, q2 * 9, (q2 * 100 | 0) % 3 ? 0 : Math.max(0, Math.sin(o.t * 5 + q2 * 20)) * 2);
          if (q2 > 0.6) pokemon(k, elige(R.pk.s, ix + 1), tx + 11, S + 4, o, -1, q2 * 4, Math.max(0, Math.sin(o.t * 5 + q2 * 20 + 1.5)) * 1.5);
        }
        else if (q < 0.84) bola(k, tx, S + 14);
        else if (q < 0.94) pon(k, spMata(R.n === "Sinnoh" ? "#4f8a6a" : "#3f9a44"), tx, S + 3, 1, o);
        else { pon(k, spCerca(), tx, S + 3, 1, o); pon(k, spCerca(), tx + 9, S + 3, 1, o); }
      }
      // en el pasto de adelante, alguno pasea de vez en cuando
      for (var fp = 0; fp < 5; fp++) {
        var fpm = m0 + 120 + fp * 250 + Math.sin(o.t * 0.12 + fp) * 20, fpx = col(o, fpm);
        if (fpx > -20 && fpx < W + 20) pokemon(k, elige(R.pk.s.concat(R.pk.h), ii * 3 + fp), fpx, S + 17, o, Math.cos(o.t * 0.12 + fp) > 0 ? 1 : -1, fp, Math.abs(Math.sin(o.t * 6 + fp)) * 1);
      }
      // flores que se mecen en el pasto de adelante
      for (var fl = 0; fl < 15; fl++) { var fm = m0 + 30 + fl * 87, fxx = col(o, fm); if (fxx > -4 && fxx < W + 4) pon(k, spFlor(["#ff6b9a", "#ffffff", "#ffd43b", "#e8423f"][fl % 4], Math.floor(o.t * 1.5 + fl) % 2), fxx, S + 17, 1, o); }
      // escenas de la ruta: una captura, una batalla y Pokémon jugando o dormidos
      var e1 = col(o, m0 + ESCENAS[0][0] + 10), e2 = col(o, m0 + ESCENAS[1][0] + 10), e3 = col(o, m0 + ESCENAS[2][0] + 10);
      if (e1 > -60 && e1 < W + 20) {
        if (R.n === "Paldea") escenaLechonk(k, e1, S, o, R);
        else if (e1 > -40 && e1 < W + 10) escenaCaptura(k, e1, S, o, ii, R);
      }
      if (e2 > -70 && e2 < W + 10) escenaBatalla(k, e2, S, o, ii, R);
      if (e3 > -70 && e3 < W + 25) {
        if (R.n === "Paldea") escenaQuaxly(k, e3, S, o);
        else if (e3 < W + 10) escenaJuego(k, e3, S, o, ii, R);
      }
      // de noche, bichos de luz sobre la hierba
      if (o.noche) for (var lc = 0; lc < 6; lc++) { var lx2 = a + hash(lc + ii * 9) * (b - a) + Math.sin(o.t * 0.7 + lc) * 4, ly2 = S - 4 - hash(lc + 40) * 14 + Math.cos(o.t * 0.9 + lc) * 2, br = Math.max(0, Math.sin(o.t * 2 + lc * 1.7)); if (br > 0.1) { d1(k, lx2, ly2, "#e6ff7a", br); luz(k, lx2, ly2, 3, "#c8ff5a", br * 0.5); } }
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
    geografia: { veh: "avion", escala: [2, 1], alto: [130, 90], subir: [120, 70], zonas: geoZonas, dibujar: geoDibujar, centro: true,
      curva: function (W, dx) { var R = Math.max(W * 2.4, 520); return Math.abs(dx) >= R ? R : R - Math.sqrt(R * R - dx * dx); } },
    deportes: { veh: "corre", sombra: true, escala: [2, 1.5], alto: [-36, -28], zonas: depZonas, dibujar: depDibujar },
    cine: { veh: "auto", escala: [2, 1], alto: [-44, -30], zonas: cineZonas, dibujar: cineDibujar },
    pokemon: { veh: "ave", vuela: true, escala: [2, 1.5], alto: [56, 40], zonas: pokeZonas, dibujar: pokeDibujar }
  };
  if (typeof paisajeHistoria === "function") {
    var historia = paisajeHistoria({
      CPM: CPM, mezcla: mezcla, r: r, ra: ra, circ: circ, circa: circa, linea: linea, tri: tri,
      luz: luz, hash: hash, cielo: cielo, nubes: nubes, pegar: pegar, Z: Z
    });
    TEMAS.historia = { veh: "veterano", sombra: true, escala: [1.72, 1.05], alto: [-20, -17],
      dibujar: historia.dibujar, rotulos: historia.rotulos };
  }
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
    if (v && T.vuela) sombraSuelo(k, v.x + v.w * v.u * 0.55, o.S + 8, v.w * v.u * 0.55, 0.22);
    brillos(k);
    k.c.putImageData(k.img, 0, 0);
  }
  root.Viajes = { CPM: CPM, tiene: function (cat) { return !!TEMAS[cat]; }, tema: function (cat) { return TEMAS[cat]; }, dibujar: dibujar };
})(typeof window !== "undefined" ? window : globalThis);
