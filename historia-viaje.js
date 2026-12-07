// Paisaje original del recorrido de Historia. Las distancias del viaje no representan años.
function paisajeHistoria(h) {
  "use strict";
  var P = 620, CRUCE = 140, ACTUAL = 6740;
  // Rótulo, cielo, sierra, loma, suelo, camino, agua, relieve, anchura del cauce.
  var TRAMOS = [
    [["Paleolítico · ca. 36 000–9700 a. C.", "Paleolithic · c. 36,000–9700 BCE"], "#b9d9e6", "#859fb5", "#7c9da6", "#b5c7c8", "#929998", "#729eae", 41, 4],
    [["Aldeas del Creciente Fértil · ca. 9000–5500 a. C.", "Fertile Crescent villages · c. 9000–5500 BCE"], "#efd4a1", "#b39778", "#9e9b6d", "#b8a471", "#a18459", "#649da6", 25, 9],
    [["Antiguo Egipto · ca. 2600–1200 a. C.", "Ancient Egypt · c. 2600–1200 BCE"], "#f7d195", "#c8a57d", "#c5a16a", "#cbb282", "#ae9463", "#4e939f", 26, 25],
    [["Ur y Babilonia · ca. 2100–539 a. C.", "Ur and Babylon · c. 2100–539 BCE"], "#ebba8b", "#b3997f", "#a69461", "#ad9060", "#937653", "#59979c", 22, 15],
    [["Chichén Itzá · ca. 800–1100", "Chichén Itzá · c. 800–1100"], "#b9dbc1", "#789b85", "#577a58", "#8d9561", "#c2b995", "#4b9f99", 27, 3],
    [["China de los Song del Norte · 960–1127", "Northern Song China · 960–1127"], "#d0ded2", "#879d94", "#739282", "#8a9a73", "#9c896c", "#679898", 31, 19],
    [["Europa medieval · siglos XIII–XV", "Medieval Europe · 13th–15th centuries"], "#c1cddd", "#8b9bad", "#7b9470", "#889b66", "#9d8d74", "#638f9a", 39, 10],
    [["México-Tenochtitlan · ca. 1428–1521", "Mexico-Tenochtitlan · c. 1428–1521"], "#bbd6e4", "#8b9aa8", "#819b91", "#829169", "#b3a18e", "#5997a7", 22, 29],
    [["Andes incas · siglos XV–XVI", "Inca Andes · 15th–16th centuries"], "#c8dbda", "#7f9397", "#5a826b", "#759057", "#8b8d7b", "#719d9c", 63, 1],
    [["Japón de los samuráis · ca. 1600–1650", "Samurai Japan · c. 1600–1650"], "#c9d9d1", "#8a9f97", "#638575", "#829068", "#a4a08c", "#668e8d", 37, 15],
    [["Era industrial · ca. 1870–1917", "Industrial era · c. 1870–1917"], "#dbb9a6", "#999298", "#817f83", "#8f8582", "#777985", "#6c838c", 21, 8],
    [["Ciudad contemporánea · siglos XX–XXI", "Contemporary city · 20th–21st centuries"], "#b3c8e1", "#8398af", "#697e99", "#828c96", "#646d7c", "#638a9e", 18, 8]
  ];

  function inicio(i) { return i === 11 ? ACTUAL : i * P; }
  function suavizar(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }
  function marco(m) {
    var i = Math.max(0, Math.min(10, Math.floor((m + CRUCE) / P)));
    if (m >= ACTUAL - CRUCE) i = 11;
    return [TRAMOS[Math.max(0, i - 1)], TRAMOS[i], i ? suavizar((m - inicio(i) + CRUCE) / (2 * CRUCE)) : 1];
  }
  function rotulos(m) {
    var f = marco(m);
    return [f[0][0], f[1][0], f[2]];
  }
  function mezcla(f, i) { return h.mezcla(f[0][i], f[1][i], f[2]); }
  function altura(f, i) { return f[0][i] + (f[1][i] - f[0][i]) * f[2]; }
  function camino(m) { return Math.round(Math.sin(m / 120) * 2 + Math.sin(m / 287) * 2); }
  function col(o, m) { return Math.round((m - o.m) * h.CPM + o.vx); }

  // cuadros del mamut como sprites de paleta para h.pegar (se arman una sola vez)
  var MAMUT = null, ALF = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&*+-/:;<=>?@^_~";
  function spritesMamut() {
    if (MAMUT !== null) return MAMUT;
    var d = typeof window !== "undefined" && window.Animaciones && window.Animaciones.mamut;
    if (!d || !h.pegar) return (MAMUT = false);
    MAMUT = d.frames.map(function (t) {
      var px = new Int16Array(d.w * d.h), i = 0, n = 0;
      for (var j = 0; j < t.length; j++) {
        var c = t.charCodeAt(j);
        if (c >= 48 && c <= 57) { n = n * 10 + c - 48; continue; }
        var val = c === 46 ? -1 : ALF.indexOf(t.charAt(j)), rep = n || 1;
        while (rep-- > 0 && i < px.length) px[i++] = val;
        n = 0;
      }
      return { w: d.w, h: d.h, d: px, pal: d.pal.slice() };
    });
    return MAMUT;
  }
  function pintar(k, o) {
    function caja(x, y, w, alto, c) { h.r(k, x, y, w, alto, o.tono(c)); }
    function linea(x, y, xx, yy, c) { h.linea(k, x, y, xx, yy, o.tono(c)); }
    function bola(x, y, radio, c) { h.circ(k, x, y, radio, o.tono(c)); }
    function pico(x, y, w, alto, c, sombra) {
      h.tri(k, x, y, w, alto, o.tono(c), sombra && o.tono(sombra));
    }
    function roca(x, b, puntos, c) {
      var cima = 0, i, j, y;
      for (i = 1; i < puntos.length; i += 2) cima = Math.min(cima, puntos[i]);
      for (y = cima; y < 0; y++) {
        var cortes = [];
        for (i = 0, j = puntos.length - 2; i < puntos.length; j = i, i += 2) {
          var a = puntos[i + 1], z = puntos[j + 1];
          if ((a > y) !== (z > y)) cortes.push(puntos[i] + (y - a) * (puntos[j] - puntos[i]) / (z - a));
        }
        cortes.sort(function (l, r) { return l - r; });
        for (i = 0; i < cortes.length - 1; i += 2) caja(x + cortes[i], b + y, cortes[i + 1] - cortes[i], 1, c);
      }
    }
    function bloque(x, y, w, alto, c, lado) {
      caja(x, y, w, alto, c);
      caja(x, y, w, 1, h.mezcla(c, "#ffffff", 0.25));
      caja(x + w - Math.max(2, w / 5), y + 1, Math.max(2, w / 5), alto - 1, lado || h.mezcla(c, "#26313b", 0.25));
    }
    function sombra(x, b, ancho, fondo, fuerza) {
      var desvio = fondo * (o.tarde ? 2.5 : 1.3), alpha = fuerza * (o.noche ? 0.76 : 1);
      for (var j = 0; j < 4; j++) {
        h.ra(k, x - desvio * j / 3 - ancho * 0.5, b + j * fondo / 4, ancho * (1 - j * 0.14),
          fondo / 4, "#263343", alpha * (1 - j * 0.14));
      }
    }
    function ladrillos(x, y, w, alto, base, sem) {
      var oscuro = h.mezcla(base, "#273341", 0.23), claro = h.mezcla(base, "#f0d3a7", 0.29);
      for (var fila = 0; fila * 3.5 + 2 < alto; fila++) {
        var dy = y + 2 + fila * 3.5;
        for (var a = 1 + fila % 2 * 4; a < w - 3; a += 8) {
          var grano = h.hash(sem + fila * 31 + a);
          if (grano > 0.32) {
            caja(x + a, dy, Math.min(w - a, 2 + grano * 4), 0.5, grano > 0.68 ? claro : oscuro);
            if (grano > 0.78) caja(x + a, dy + 0.5, 0.5, 1.5, oscuro);
          }
        }
      }
    }
    function luzLocal(x, y, tam, color, intensidad) {
      if (o.noche || o.tarde) h.luz(k, x, y, tam, color, intensidad * (o.noche ? 1 : 0.39));
    }
    function farol(x, b, color, alto, sobreAgua) {
      var y = b - alto;
      caja(x, y, 0.75, alto, "#584447");
      caja(x - 1, y - 1, 3, 3, color);
      caja(x - 0.5, y - 0.5, 1.5, 2, o.noche ? "#fff1ab" : "#d8b693");
      luzLocal(x, y + 1, 7, color, 0.58);
      if (o.noche && sobreAgua) reflejo(x, b + 1, 7, color, 0.44);
    }
    function reflejo(x, y, ancho, c, fuerza) {
      for (var fila = 0; fila < 5; fila++) {
        var ondas = Math.sin(o.t * 2.1 + fila * 1.6 + x * 0.09) * ancho * 0.2;
        var w = ancho * (0.76 - fila * 0.09);
        h.ra(k, x + ondas - w / 2, y + fila * 1.25, w, 0.5, c, fuerza * (1 - fila * 0.15));
      }
    }
    function valla(x, b, ancho, madera) {
      sombra(x + ancho * 0.5, b, ancho, 2.5, 0.28);
      linea(x, b - 3, x + ancho, b - 3, madera);
      linea(x, b - 6, x + ancho, b - 5, madera);
      for (var j = 0; j <= ancho; j += 6) {
        caja(x + j, b - 7, 1.25, 7, madera);
        caja(x + j, b - 7, 0.5, 4, "#c1a584");
      }
    }
    function puesto(x, b, tela, sem) {
      sombra(x + 7, b, 19, 4, 0.3);
      caja(x + 1, b - 8, 1, 8, "#5f4a40"); caja(x + 12, b - 8, 1, 8, "#5f4a40");
      caja(x, b - 5, 14, 2, "#906c50");
      for (var j = 0; j < 7; j++) caja(x - 1 + j * 2.3, b - 10, 2.3, j % 2 ? 2.5 : 3.5, j % 2 ? tela : "#d9bd99");
      for (var a = 0; a < 4; a++) bola(x + 2 + a * 3, b - 6, 0.65, h.hash(a + sem) > 0.5 ? "#b16c48" : "#93a05a");
    }
    function juncos(x, b, sem) {
      for (var j = 0; j < 5; j++) {
        var al = 2 + h.hash(sem + j) * 6, dx = j * 1.4;
        linea(x + dx, b, x + dx - 1 + Math.sin(o.t * 1.4 + j) * 0.65, b - al, j % 2 ? "#8b9d61" : "#697e55");
      }
    }
    function humo(x, y, sem, color) {
      for (var j = 0; j < 5; j++) {
        var t = (o.t * 0.6 + j / 5 + sem) % 1;
        h.circa(k, x + t * 13, y - t * 18, 1.2 + t * 2.6, o.tono(color), (1 - t) * 0.35);
      }
    }
    function detalleAgua(x, y, w) {
      for (var j = 0; j < 6; j++) {
        var t = (o.t * 0.12 + j / 6) % 1;
        h.ra(k, x + t * w, y + h.hash(j + 13) * 4, 2 + j % 3, 0.5, "#d9f1dd", (1 - t) * 0.35);
      }
    }
    function arbol(x, b, tipo, alto) {
      var colores = [["#506267", "#93b0ad"], ["#52744d", "#8ca766"], ["#47754f", "#8fad66"], ["#3f674f", "#80a47a"]];
      var c = colores[tipo];
      sombra(x - 2, b - 0.5, alto * 0.8, 4, 0.28);
      caja(x - 1, b - alto / 2, 2.5, alto / 2, "#745745");
      caja(x - 0.5, b - alto / 2, 0.5, alto / 2, "#a98761");
      if (tipo === 0 || tipo === 3) {
        pico(x, b - 2, alto * 0.68, alto * 0.74, c[0], h.mezcla(c[0], "#202b39", 0.28));
        pico(x, b - alto * 0.38, alto * 0.46, alto * 0.64, c[0], c[0]);
        linea(x - 4, b - alto / 2, x - 1, b - alto * 0.77, c[1]);
        caja(x - alto * 0.22, b - alto * 0.36, alto * 0.24, 0.75, c[1]);
        if (tipo === 0) caja(x - alto * 0.11, b - alto * 0.63, alto * 0.12, 0.75, "#c3d4ce");
      } else {
        bola(x, b - alto * 0.64, alto * 0.31, c[0]);
        bola(x - alto * 0.17, b - alto * 0.58, alto * 0.24, c[0]);
        bola(x + alto * 0.12, b - alto * 0.59, alto * 0.21, h.mezcla(c[0], "#32453a", 0.22));
        bola(x - alto * 0.09, b - alto * 0.75, alto * 0.18, c[1]);
        caja(x - alto * 0.25, b - alto * 0.63, alto * 0.16, 0.7, c[1]);
      }
    }
    function palmera(x, b, alto) {
      sombra(x - 3, b, alto * 0.88, 3.5, 0.25);
      linea(x, b, x + 2, b - alto * 0.7, "#96734e");
      linea(x + 2, b - alto * 0.7, x + 5, b - alto, "#ad8759");
      var y = b - alto;
      for (var j = -2; j <= 2; j++) {
        linea(x + 5, y, x + 5 + j * 3, y - 1 - Math.abs(j % 2), "#9ba761");
        linea(x + 5 + j * 3, y - 1 - Math.abs(j % 2), x + 5 + j * 4, y + 2 + Math.abs(j), "#61784e");
      }
      caja(x + 3, y, 3, 1, "#b49257");
    }
    function casa(x, b, w, alto, c, techo, azotea) {
      sombra(x + w / 2, b - 0.5, w + 3, 4, 0.31);
      bloque(x, b - alto, w, alto, c);
      ladrillos(x, b - alto + 1, w, alto - 1, c, Math.round(w * 7 + alto));
      if (azotea) caja(x - 1, b - alto - 1, w + 2, 2, h.mezcla(c, "#fff1cf", 0.35));
      else pico(x + w / 2, b - alto + 1, w + 3, w * 0.38, techo, h.mezcla(techo, "#202b39", 0.22));
      caja(x + w * 0.22, b - 6, 2.5, 6, "#4a3b38");
      var ventana = x + w * 0.62, y = b - alto + 4;
      caja(ventana - 0.5, y - 0.5, 3.5, 4.5, "#57494b");
      if (o.noche) {
        h.r(k, ventana, y, 2.5, 3, "#dbac70");
        luzLocal(ventana + 1, y + 1, 4, "#ffbd79", 0.25);
      }
    }
    function escalones(x, b, w, pasos, alto, c, lado, vence) {
      for (var j = 0; j < pasos; j++) {
        var a = w - j * (w / pasos) * vence;
        bloque(x - a / 2, b - (j + 1) * alto, a, alto + 0.5, c, lado);
      }
    }
    function terraza(x, y, w) {
      caja(x, y, w, 3, "#749756"); caja(x, y + 3, w, 4, "#778279");
      caja(x, y, w, 0.5, "#a4af73");
      for (var j = 0; j < w - 3; j += 6) {
        caja(x + j, y + 4 + (j % 4) / 2, 5, 0.5, "#a6a492");
        caja(x + j, y + 5, 0.5, 1, "#565e55");
      }
      caja(x, y + 6, w, 1, "#596957");
    }
    function alero(x, y, w, c) {
      pisoTejado(x, y, w, c);
      linea(x - w / 2 - 2, y, x - w / 2 + 4, y + 3, c);
      linea(x + w / 2 + 2, y, x + w / 2 - 4, y + 3, c);
      caja(x - w / 2 + 4, y + 3, w - 8, 1, "#48444c");
      caja(x - w * 0.36, y + 0.5, w * 0.72, 0.5, h.mezcla(c, "#e2dfca", 0.42));
      for (var a = -w * 0.3; a < w * 0.31; a += 4) caja(x + a, y + 1, 0.5, 1.5, h.mezcla(c, "#262d40", 0.4));
    }
    function pisoTejado(x, y, w, c) {
      pico(x, y + 2, w, 7, c, h.mezcla(c, "#233044", 0.3));
      caja(x - w / 2, y + 1, w, 2, c);
    }
    function canoa(x, y, w, vela) {
      reflejo(x - 1, y + 1, w * 0.8, "#384e55", 0.46);
      linea(x - w / 2, y - 3, x - w / 2 + 4, y + 1, "#9a6341");
      caja(x - w / 2 + 3, y - 1, w - 6, 3, "#85563f");
      linea(x + w / 2 - 4, y + 1, x + w / 2, y - 3, "#9a6341");
      if (vela) {
        caja(x, y - 17, 1, 17, "#6f5140");
        pico(x - 4, y - 5, 9, 11, "#e7d5a3", "#bca681");
      } else {
        bola(x, y - 4, 1.4, "#b88559");
        linea(x + 1, y - 3, x + 5, y + Math.sin(o.t * 3) * 2, "#dfa36b");
      }
      detalleAgua(x - w, y + 2, w + 5);
    }

    // El mamut de la hoja del dueño (data/animaciones.js): camina despacio de ida y vuelta junto a la cueva.
    function mamut(x, b) {
      var cuadros = spritesMamut();
      if (!cuadros) return;
      var ida = (o.t * 2.2) % 56, derecha = ida < 28, dx = derecha ? ida - 14 : 42 - ida;
      var s = cuadros[Math.floor(o.t * 4) % cuadros.length];
      var centro = x + dx;
      sombra(centro, b, s.w / h.Z * 0.82, 3, 0.38);
      h.pegar(k, s, Math.round(centro * h.Z - s.w / 2), Math.round(b * h.Z - s.h + 2), !derecha, o);
    }
    function paleolitico(x, b) {
      sombra(x - 26, b, 88, 7, 0.36);
      roca(x, b, [-74, 0, -60, -17, -51, -22, -45, -33, -22, -43, -7, -40, 1, -31, 17, -23, 27, 0], "#83969b");
      roca(x, b, [-62, 0, -51, -11, -43, -29, -28, -31, -14, -37, -2, -28, 12, -25, 22, 0], "#667e88");
      roca(x, b, [-49, 0, -41, -14, -29, -24, -17, -23, -8, -15, -2, 0], "#4d6470");
      roca(x, b, [-43, 0, -39, -9, -30, -18, -19, -19, -12, -11, -12, -7, -7, 0], "#2d404c");
      linea(x - 57, b - 14, x - 43, b - 17, "#9ba9a8");
      linea(x - 32, b - 34, x - 15, b - 38, "#9caeae");
      linea(x - 41, b - 30, x - 47, b - 20, "#adbbba");
      linea(x + 1, b - 24, x + 11, b - 15, "#526773");
      for (var rocaN = 0; rocaN < 14; rocaN++) {
        var a = x - 69 + h.hash(rocaN + 215) * 83, y = b + h.hash(rocaN + 270) * 5;
        caja(a, y - 1, 2 + h.hash(rocaN + 703) * 4, 1.2, rocaN % 2 ? "#a7b7b7" : "#71848b");
      }
      caja(x - 32, b - 5, 22, 4, "#68594d");
      linea(x - 31, b - 8, x - 24, b - 10, "#ca9b6e");
      linea(x - 25, b - 10, x - 20, b - 8, "#c5956d");
      linea(x - 25, b - 10, x - 24, b - 6, "#bb916c");
      mamut(x - 62, b + 5);
      pico(x + 25, b + 2, 25, 20, "#b69b81", "#7d6457");
      pico(x + 25, b + 2, 9, 11, "#564b4c");
      linea(x + 20, b - 16, x + 27, b - 21, "#89735c");
      linea(x + 23, b - 17, x + 17, b + 1, "#d2b291");
      linea(x + 28, b - 14, x + 34, b + 0.5, "#aa886d");
      for (var piedra = -2; piedra <= 2; piedra++) bola(x + 8 + piedra * 1.7, b + 6, 0.75, "#98928b");
      pico(x + 8, b + 6, 6, 5 + Math.sin(o.t * 8), "#ffab59");
      pico(x + 8, b + 5, 3, 3.8 + Math.cos(o.t * 11), "#ffe08c");
      for (var chispa = 0; chispa < 4; chispa++) {
        var t = (o.t * (0.7 + chispa * 0.08) + chispa / 4) % 1;
        h.ra(k, x + 6 + chispa * 1.2 + t * 4, b + 2 - t * 9, 0.5, 0.5, "#ffdf93", 1 - t);
      }
      humo(x + 8, b, 0, "#d7d5ca");
      h.luz(k, x + 8, b + 3, 14, "#ff9454", o.noche ? 0.75 : 0.23);
    }
    function aldea(x, b) {
      casa(x - 53, b - 2, 22, 14, "#c6a37c", "", true);
      casa(x - 15, b - 5, 27, 23, "#bb9067", "", true);
      casa(x - 33, b + 1, 25, 18, "#d7b185", "", true);
      casa(x + 6, b, 25, 17, "#cca576", "", true);
      linea(x + 9, b + 3, x + 18, b - 19, "#8b674f");
      linea(x + 12, b + 3, x + 21, b - 19, "#8b674f");
      for (var j = 0; j < 5; j++) caja(x + 11 + j * 1.7, b - j * 4, 4, 1, "#ad7f55");
      bloque(x + 39, b - 21, 12, 21, "#b99276");
      caja(x + 38, b - 23, 14, 3, "#d4ac83");
      ladrillos(x + 39, b - 20, 12, 20, "#b99276", 53);
      valla(x - 64, b + 5, 24, "#987051");
      for (var a = 0; a < 7; a++) {
        linea(x + 29 + a * 7, b + 6, x + 39 + a * 7, b + 15, "#7c7652");
        linea(x + 30 + a * 7, b + 5, x + 40 + a * 7, b + 14, "#c2b66b");
        if (a % 3 === 0) juncos(x + 30 + a * 7, b + 8, a * 3);
      }
      bola(x - 22, b + 5, 2.4, "#b48356"); caja(x - 23, b + 2, 3, 1, "#dda96d");
      bola(x - 17, b + 6, 2.1, "#c2a36b");
      humo(x - 22, b - 12, 0.3, "#e0d2bd");
      farol(x + 30, b + 2, "#eab26c", 4, false);
      detalleAgua(x - 40, b + 8, 85);
    }
    function egipto(x, b) {
      sombra(x - 4, b - 5, 134, 8, 0.3);
      pico(x - 43, b - 5, 52, 31, "#d0b486", "#a8895a");
      pico(x - 5, b - 5, 87, 53, "#e0c38e", "#b89c6d");
      pico(x + 40, b - 5, 55, 33, "#d7ba86", "#b59867");
      for (var j = 1; j <= 8; j++) {
        var ancho = 4 + j * 4;
        caja(x - 6 - ancho, b - 58 + j * 6.25, ancho, 0.5, j % 2 ? "#ebd2a5" : "#bfa377");
        caja(x - 1, b - 57.5 + j * 6.25, ancho * 0.76, 0.5, "#a88a63");
      }
      linea(x - 5, b - 55, x - 32, b - 9, "#e5cda2");
      palmera(x - 72, b + 3, 16); palmera(x + 75, b + 6, 19);
      juncos(x - 54, b + 9, 81);
      juncos(x + 60, b + 7, 28);
      reflejo(x - 17, b + 6, 49, "#dbc690", 0.31);
      canoa(x + 33 + Math.sin(o.t * 0.37) * 18, b + 10, 23, true);
    }
    function karnak(x, b) {
      sombra(x + 9, b, 33, 5, 0.41);
      for (var j = 0; j < 4; j++) {
        bloque(x + j * 7, b - 18, 4, 18, "#c8aa7c");
        caja(x - 1 + j * 7, b - 19, 6, 3, "#e4c495");
        caja(x + j * 7 + 0.5, b - 16, 0.5, 14, "#e3c495");
        caja(x + j * 7, b - 11, 4, 1, "#968372");
        caja(x + j * 7 - 0.5, b - 2, 5.5, 2, "#ae916b");
      }
      caja(x - 3, b - 23, 29, 4, "#bb996a");
      caja(x - 3, b - 23, 29, 1, "#ddbb83");
      farol(x + 14, b, "#edb465", 5, true);
    }
    function ur(x, b) {
      sombra(x, b, 52, 5, 0.32);
      escalones(x, b, 48, 3, 5, "#b88264", "#9a6857", 0.8);
      ladrillos(x - 15, b - 15, 30, 15, "#b88264", 107);
      pico(x, b, 23, 13, "#ce9c72", "#a8745b");
    }
    function babilonia(x, b) {
      sombra(x - 2, b - 0.5, 112, 6, 0.44);
      escalones(x + 37, b - 9, 54, 5, 5, "#a77c61", "#896650", 0.89);
      caja(x - 58, b - 16, 114, 16, "#886e58");
      ladrillos(x - 58, b - 16, 113, 15, "#886e58", 23);
      for (var j = 0; j < 17; j++) caja(x - 57 + j * 7, b - 18, 4, 3, "#b69370");
      bloque(x - 28, b - 37, 16, 37, "#456c98", "#365378");
      bloque(x + 12, b - 37, 16, 37, "#456c98", "#365378");
      bloque(x - 14, b - 30, 28, 30, "#557ca3", "#3a6190");
      ladrillos(x - 28, b - 37, 15, 36, "#456c98", 11);
      ladrillos(x + 12, b - 37, 15, 36, "#456c98", 17);
      caja(x - 29, b - 34, 17, 1.2, "#83a4aa"); caja(x + 12, b - 34, 17, 1.2, "#83a4aa");
      for (var enc = 0; enc < 3; enc++) {
        caja(x - 28 + enc * 5.6, b - 40, 3.5, 3, "#557ca3");
        caja(x + 12 + enc * 5.6, b - 40, 3.5, 3, "#557ca3");
      }
      bola(x, b - 16, 7, "#28394a"); caja(x - 7, b - 16, 15, 16, "#28394a");
      for (var a = -24; a <= 24; a += 8) {
        caja(x + a, b - 27, 3, 1, "#e2b67d");
        caja(x + a, b - 23, 3, 1, "#c8a977");
      }
      farol(x - 33, b + 2, "#f6b76c", 7, true); farol(x + 33, b + 2, "#f6b76c", 7, true);
      caja(x + 36, b + 5, 23, 2, "#8d7259");
      for (var poste = 0; poste < 4; poste++) caja(x + 38 + poste * 5, b + 5, 1, 4, "#775743");
      reflejo(x, b + 2, 47, "#72a7bf", 0.4);
      detalleAgua(x - 56, b + 5, 114);
    }
    function chichen(x, b) {
      arbol(x - 65, b - 4, 2, 27); arbol(x + 44, b - 5, 2, 21);
      sombra(x - 3, b, 91, 8, 0.38);
      caja(x - 44, b - 4, 88, 4, "#b6ac8e");
      escalones(x, b - 4, 71, 8, 4, "#cdc3a5", "#aaa58c", 0.86);
      bloque(x - 9, b - 45, 18, 10, "#d5c8ab");
      caja(x - 11, b - 46, 22, 2, "#e2d6b7");
      caja(x - 8, b - 43, 17, 0.5, "#a59c83");
      ladrillos(x - 9, b - 43, 18, 8, "#d5c8ab", 96);
      caja(x - 2, b - 41, 4, 6, "#655e56");
      for (var grada = 0; grada < 8; grada++) {
        var a = 34 - grada * 3.6;
        ladrillos(x - a, b - 7 - grada * 4, a * 2, 3.5, "#cdc3a5", grada * 19);
      }
      pico(x, b - 4, 19, 32, "#e4d7b8", "#a69f84");
      for (var j = 0; j < 12; j++) caja(x - 2 - j * 0.62, b - 34 + j * 2.5, 4 + j * 1.25, 0.5, "#948e78");
      bloque(x + 51, b - 11, 25, 11, "#b8af96");
      bola(x + 67, b - 14, 2, "#b8af96");
      bola(x + 67, b - 14, 0.8, "#726b63");
      ladrillos(x + 51, b - 10, 25, 10, "#b8af96", 58);
      for (var losa = -26; losa <= 26; losa += 8) caja(x + losa, b + 4 + losa % 3, 5, 0.75, "#b9b396");
    }
    function cenote(x, b) {
      sombra(x, b + 2, 33, 9, 0.46);
      for (var j = 0; j < 7; j++) caja(x - 17 + j * 1.8, b + 2 + j, 34 - j * 3.6, 1.3,
        j === 0 ? "#c2b998" : j < 3 ? "#9b927b" : "#4a8f8b");
      arbol(x + 17, b + 3, 2, 17); juncos(x - 13, b + 3, 94);
      reflejo(x - 2, b + 6, 18, "#a1debc", 0.45);
      detalleAgua(x - 9, b + 5, 18);
    }
    function song(x, b) {
      sombra(x + 7, b, 47, 6, 0.41);
      bloque(x - 11, b - 26, 30, 26, "#c3b69a");
      ladrillos(x - 11, b - 26, 30, 25, "#c3b69a", 137);
      caja(x - 1, b - 17, 8, 17, "#695d50");
      caja(x - 2, b - 17, 1, 17, "#aa8f71"); caja(x + 7, b - 17, 1, 17, "#aa8f71");
      alero(x + 4, b - 28, 44, "#487268");
      bloque(x - 3, b - 40, 15, 10, "#b18c67");
      alero(x + 4, b - 41, 24, "#557f71");
      for (var j = 0; j < 27; j++) {
        var y = Math.floor(Math.sin(j / 26 * Math.PI) * 7);
        caja(x - 48 + j, b + 4 - y, 1, 3, "#8e6550");
        caja(x - 48 + j, b + 4 - y, 1, 0.5, "#d1a77b");
        if (j % 4 === 0) caja(x - 48 + j, b + 1 - y, 1, 3, "#c19365");
      }
      canoa(x - 34 + Math.sin(o.t * 0.36) * 16, b + 11, 12);
      casa(x + 31, b, 15, 11, "#c9ab84", "#796758");
      casa(x + 48, b, 11, 8, "#c1a88a", "#83715e");
      puesto(x + 21, b + 7, "#a26760", 18); puesto(x + 44, b + 8, "#728477", 51);
      farol(x - 10, b + 3, "#f28b59", 14, true); farol(x + 14, b + 3, "#f28b59", 14, true);
      juncos(x - 54, b + 10, 164);
    }
    function medieval(x, b) {
      var piedra = "#a7a8a9";
      sombra(x - 8, b, 86, 8, 0.43);
      bloque(x - 37, b - 27, 65, 25, piedra);
      ladrillos(x - 37, b - 26, 64, 24, piedra, 23);
      bola(x + 5, b - 9, 6, "#535462"); caja(x - 1, b - 9, 13, 7, "#535462");
      for (var porton = 0; porton < 4; porton++) caja(x + porton * 3, b - 9, 0.5, 7, "#938274");
      for (var j = -35; j < 30; j += 6) caja(x + j, b - 30, 4, 3, "#babbb8");
      [-38, -9, 25].forEach(function (a, i) {
        var alto = i === 1 ? 41 : 35;
        bloque(x + a - 6, b - alto, 13, alto, piedra, "#828a90");
        ladrillos(x + a - 6, b - alto, 12, alto, piedra, i * 49);
        pico(x + a, b - alto, 17, 12, "#716e82", "#535b72");
        caja(x + a, b - alto + 9, 2, 5, "#505767");
        linea(x + a, b - alto - 12, x + a, b - alto - 16, "#766265");
        caja(x + a, b - alto - 16, 5 + Math.sin(o.t * 2 + i), 1.5, i === 1 ? "#c37965" : "#7c92a0");
      });
      casa(x + 41, b + 1, 14, 12, "#c49a72", "#905e51");
      casa(x + 56, b + 3, 17, 13, "#d9c09a", "#886365");
      puesto(x + 33, b + 9, "#977480", 112); puesto(x + 54, b + 9, "#8f965e", 136);
      farol(x + 30, b + 6, "#f1bb72", 8, true);
      farol(x - 6, b + 1, "#f1bb72", 10, false);
      bloque(x - 62, b + 8 - 15, 12, 15, "#957b67");
      pico(x - 56, b - 7, 17, 5, "#805d59");
      bola(x - 49, b + 4, 5.5, "#5f5049");
      for (var a = 0; a < 4; a++) {
        var giro = o.t * 0.85 + a * Math.PI / 2;
        linea(x - 49, b + 4, x - 49 + Math.cos(giro) * 4, b + 4 + Math.sin(giro) * 4, "#c5a37b");
      }
      detalleAgua(x - 52, b + 8, 22);
    }
    function tenochtitlan(x, b) {
      sombra(x - 3, b + 2, 94, 8, 0.36);
      caja(x - 61, b - 2, 121, 4, "#99998d");
      caja(x - 62, b - 2, 124, 0.75, "#cdc3aa");
      for (var losa = -60; losa < 60; losa += 5) caja(x + losa, b, 3, 0.5, "#666d6f");
      escalones(x, b - 2, 64, 5, 5, "#c0bfb0", "#8f928a", 0.69);
      [-13, 13].forEach(function (a, i) {
        var c = i ? "#a4544c" : "#597f91";
        bloque(x + a - 8, b - 42, 16, 15, "#d3c6ac");
        caja(x + a - 9, b - 43, 18, 4, c);
        caja(x + a - 3, b - 37, 6, 10, "#5b534a");
        caja(x + a - 7, b - 32, 13, 0.75, c);
        caja(x + a - 7, b - 41, 13, 0.5, "#e4c28d");
        pico(x + a, b - 2, 16, 25, "#d7cdb3", "#a0a397");
        for (var escalon = 0; escalon < 8; escalon++) {
          var w = 3.2 + escalon * 1.2;
          caja(x + a - w * 0.5, b - 24 + escalon * 2.7, w, 0.5, "#8b938c");
        }
        farol(x + a - 9, b - 24, "#efab71", 3, false);
      });
      for (var j = 0; j < 3; j++) {
        bloque(x - 62 + j * 51, b + 10, 25, 4, "#769559");
        for (var c = 0; c < 6; c++) {
          caja(x - 61 + j * 51 + c * 4, b + 8, 2, 3, c % 2 ? "#a2b66b" : "#899f52");
          if (c % 2) caja(x - 61 + j * 51 + c * 4, b + 11, 0.75, 4, "#796952");
        }
      }
      canoa(x + 35 + Math.sin(o.t * 0.42) * 13, b + 6, 18);
      juncos(x - 69, b + 8, 14); juncos(x + 64, b + 8, 176);
    }
    function andes(x, b) {
      sombra(x - 7, b + 3, 91, 8, 0.31);
      pico(x + 21, b - 3, 80, 68, "#658476", "#4f7169");
      pico(x + 17, b - 10, 45, 57, "#75927a", "#587b6d");
      linea(x + 19, b - 56, x + 5, b - 28, "#8ea183");
      linea(x + 23, b - 58, x + 41, b - 17, "#668674");
      linea(x + 33, b - 43, x + 54, b - 12, "#4e756a");
      for (var j = 0; j < 7; j++) terraza(x - 45 + j * 3, b - j * 6, 90 - j * 8);
      for (var a = 0; a < 15; a++) caja(x - 24 + a * 1.6, b - a * 1.9, 4, 1, "#b7b4a0");
      casa(x - 21, b - 36, 12, 7, "#ada798", "#807a70");
      casa(x - 4, b - 36, 14, 10, "#b3ab97", "#858271");
      juncos(x - 54, b + 5, 172); juncos(x + 31, b - 2, 181);
      for (var banco = 0; banco < 4; banco++) {
        h.ra(k, x - 18 + banco * 7 + Math.sin(o.t * 0.4 + banco) * 10, b - 45 - banco * 2,
          44 - banco * 3, 1.5, "#e5eee7", (o.noche ? 0.21 : 0.34) - banco * 0.035);
      }
    }
    function himeji(x, b) {
      sombra(x - 5, b - 2, 103, 8, 0.36);
      pico(x - 7, b, 102, 23, "#7f8c88", "#656f73");
      ladrillos(x - 39, b - 12, 68, 11, "#7f8c88", 72);
      for (var j = 0; j < 4; j++) {
        var w = 40 - j * 7, y = b - 16 - j * 9;
        bloque(x - w / 2, y - 8, w, 9, "#e1decf", "#b7bcb8");
        alero(x, y - 7, w + 9, "#596c76");
        for (var a = -w / 2 + 5; a < w / 2 - 3; a += 6) {
          caja(x + a, y - 2, 2, 2, "#636d73");
          if (o.noche && j < 2 && (a + 24) % 4 > 1) h.r(k, x + a + 0.5, y - 1.5, 1, 1.5, "#e0b774");
        }
      }
      casa(x + 41, b, 16, 11, "#d4c5ad", "#6d7078");
      alero(x - 38, b - 12, 24, "#5e6c73");
      caja(x - 47, b - 10, 2, 10, "#b4aa97"); caja(x - 30, b - 10, 2, 10, "#b4aa97");
      arbol(x + 65, b + 4, 3, 18);
      valla(x + 26, b + 5, 20, "#8a7669");
      farol(x - 49, b + 3, "#f2ad72", 7, true); farol(x + 28, b + 3, "#f2ad72", 7, true);
      reflejo(x + 1, b + 4, 31, "#c0d2cc", 0.25);
      detalleAgua(x - 57, b + 7, 105);
    }
    function industria(x, b) {
      sombra(x, b, 123, 7, 0.42);
      for (var j = 0; j < 3; j++) {
        bloque(x - 42 + j * 31, b - 26 - j * 3, 28, 26 + j * 3, "#9d6a64", "#7d5355");
        ladrillos(x - 42 + j * 31, b - 26 - j * 3, 27, 25 + j * 3, "#9d6a64", j * 28);
        pico(x - 28 + j * 31, b - 26 - j * 3, 29, 7, "#646272");
        for (var a = 0; a < 4; a++) {
          var v = x - 39 + j * 31 + a * 6;
          caja(v - 0.5, b - 20.5, 4, 9, "#62535e");
          h.r(k, v, b - 20, 3, 8, o.noche && a !== 3 ? "#dcb67d" : o.tono("#a8a3ac"));
          caja(v + 1.5, b - 20, 0.5, 8, "#796974");
          caja(v, b - 16.5, 3, 0.5, "#796974");
        }
      }
      bloque(x + 26, b - 60, 7, 47, "#996f64");
      caja(x + 25, b - 60, 9, 2, "#b28a79");
      caja(x + 25, b - 51, 8, 1, "#8a675f");
      ladrillos(x + 26, b - 49, 7, 19, "#996f64", 86);
      humo(x + 30, b - 60, 0.4, "#b6aeb0");
      bloque(x - 61, b - 26, 11, 10, "#6e6470");
      pico(x - 55, b - 26, 13, 3, "#827781");
      linea(x - 60, b - 16, x - 61, b - 3, "#675557");
      linea(x - 52, b - 16, x - 51, b - 3, "#675557");
      var loco = x - 33 + Math.sin(o.t * 0.55) * 16;
      caja(loco - 10, b - 2, 28, 6, "#414552");
      caja(loco + 12, b - 7, 7, 11, "#525263");
      caja(loco - 8, b - 6, 4, 5, "#474652");
      caja(loco - 7, b - 2, 18, 1, "#756e70");
      h.r(k, loco + 17, b - 3, 2, 1.5, o.noche ? "#f3d28c" : o.tono("#ceaa81"));
      luzLocal(loco + 19, b - 2, 7, "#f8c880", 0.62);
      bola(loco, b + 4, 3, "#373e4d"); bola(loco + 13, b + 4, 3, "#373e4d");
      bola(loco, b + 4, 1.2, "#b0a28d"); bola(loco + 13, b + 4, 1.2, "#b0a28d");
      humo(loco - 6, b - 6, 0.72, "#d8cbc2");
      caja(x - 64, b + 7, 124, 1, "#645c63");
      caja(x - 64, b + 9, 124, 1, "#857577");
      for (var riel = -60; riel <= 59; riel += 5) caja(x + riel, b + 8, 2, 1.5, "#534e59");
      farol(x + 51, b + 8, "#e8b779", 13, false);
    }
    function tranvia(x, b) {
      sombra(x, b + 2, 49, 4, 0.32);
      caja(x - 21, b, 48, 1, "#6c6972");
      var a = x + Math.sin(o.t * 0.9) * 12;
      bloque(a - 11, b - 10, 23, 9, "#996159");
      caja(a - 10, b - 11, 21, 2, "#bcaa98");
      for (var j = -7; j < 9; j += 5) h.r(k, a + j, b - 8, 3, 3, o.noche ? "#eed49a" : o.tono("#a6b2b1"));
      bola(a - 5, b - 0.5, 1.3, "#393947"); bola(a + 7, b - 0.5, 1.3, "#393947");
      luzLocal(a + 8, b - 6, 7, "#f4c788", 0.44);
    }
    function ciudad(x, b, sem) {
      bloque(x - 86, b - 29, 40, 29, "#879aad");
      bloque(x - 41, b - 41, 34, 41, "#8496aa");
      bloque(x + 22, b - 35, 40, 35, "#879aad");
      for (var j = 0; j < 12; j++) {
        var semilla = sem * 31 + j + 150, alto = 16 + Math.floor(h.hash(semilla) * 52), a = x - 77 + j * 14;
        var w = 9 + Math.round(h.hash(semilla + 92) * 5), c = ["#69818f", "#827f91", "#727f9c", "#8a8087"][j % 4];
        bloque(a, b - alto, w, alto, c);
        caja(a + 1, b - alto + 1, 0.5, alto - 1, h.mezcla(c, "#cddae2", 0.52));
        if (alto > 42 && j % 2 === 0) {
          caja(a + 2, b - alto - 3, w - 4, 3, c);
          caja(a + w / 2, b - alto - 7, 0.75, 5, "#596c7d");
          if (o.noche && j % 3 === 0) h.ra(k, a + w / 2, b - alto - 7, 0.75, 0.75, "#ffad82", 0.55 + Math.sin(o.t * 2.2 + j) * 0.4);
        }
        for (var y = b - alto + 4; y < b - 3; y += 5) {
          var semVentana = sem + j * 61 + Math.round(b - y);
          var luz = o.noche && h.hash(semVentana) > 0.52, luz2 = o.noche && h.hash(semVentana + 73) > 0.64;
          h.r(k, a + 2, y, w > 12 ? 3 : 2, 1.5, luz ? "#eacb93" : o.tono("#9daeba"));
          h.r(k, a + w - 4, y, 2, 1.5, luz2 ? "#a5cecf" : o.tono("#91a1ad"));
        }
        if (j % 3 === 1) caja(a + w * 0.34, b - 4, 3, 4, "#475461");
      }
      sombra(x + 4, b + 4, 166, 6, 0.32);
      caja(x - 82, b - 15, 170, 4, "#535869"); caja(x - 81, b - 15, 169, 0.7, "#a5a9b1");
      for (var pilar = -72; pilar < 88; pilar += 32) {
        bloque(x + pilar, b - 12, 4, 17, "#717887");
        linea(x + pilar, b - 9, x + pilar - 7, b - 13, "#747b87");
        linea(x + pilar + 3, b - 9, x + pilar + 9, b - 13, "#747b87");
        if (o.noche && pilar % 3 !== 0) luzLocal(x + pilar + 2, b - 10, 8, "#9fc5d2", 0.43);
      }
      caja(x + 15, b - 22, 30, 8, "#5f677a");
      caja(x + 14, b - 23, 32, 2, "#8b96a2");
      for (var ventana = 0; ventana < 4; ventana++) h.r(k, x + 17 + ventana * 7, b - 20, 4, 2, o.noche ? "#acd8d9" : o.tono("#9aaebc"));
      var tren = x - 22 + Math.sin(o.t * 0.44) * 39;
      for (var n = 0; n < 3; n++) {
        bloque(tren + n * 15, b - 22, 14, 7, "#adb9be");
        h.r(k, tren + n * 15 + 2, b - 20, 10, 2, o.noche ? "#e5d7b0" : o.tono("#677e93"));
        caja(tren + n * 15 + 6, b - 20, 0.5, 4, "#7e8b96");
      }
      luzLocal(tren + 44, b - 18, 7, "#ebd3a3", 0.55);
    }

    var paisaje = [paleolitico, aldea, egipto, babilonia, chichen, song, medieval, tenochtitlan, andes, himeji, industria, ciudad];
    for (var i = 0; i < paisaje.length; i++) {
      var m = inicio(i) + (i === 0 ? 137 : i === 11 ? 87 : 180), x = col(o, m);
      if (x > -96 && x < o.W + 96) paisaje[i](x, o.S - 23, i);
    }
    [[3 * P - 178, karnak], [3 * P - 37, ur], [5 * P - 125, cenote], [ACTUAL - 158, tranvia]].forEach(function (sitio) {
      var x = col(o, sitio[0]);
      if (x > -48 && x < o.W + 48) sitio[1](x, o.S - 23);
    });
    for (var repeticion = Math.max(1, Math.floor((o.m - ACTUAL - 800) / 420)); ; repeticion++) {
      var xc = col(o, ACTUAL + 87 + repeticion * 420);
      if (xc > o.W + 90) break;
      if (xc > -90) ciudad(xc, o.S - 23, repeticion + 11);
    }
    var primero = Math.floor((o.m - (o.vx + 18) / h.CPM) / 42);
    for (var t = primero; ; t++) {
      var mt = t * 42 + h.hash(t + 983) * 17, xt = col(o, mt);
      if (xt > o.W + 18) break;
      var f = marco(mt), tipo = f[2] < 0.55 ? TRAMOS.indexOf(f[0]) : TRAMOS.indexOf(f[1]);
      var local = mt - inicio(tipo);
      if ((local < 44 || local > 349) && h.hash(t + 37) < (tipo === 4 || tipo === 8 || tipo === 9 ? 0.88 : 0.49)) {
        var b = o.S - 22 + h.hash(t + 83) * 8;
        if (tipo === 2 && h.hash(t + 30) > 0.4) {
          palmera(xt, b, 11 + h.hash(t + 5) * 9);
        } else if (tipo === 2 || tipo === 3 || tipo === 7) {
          juncos(xt, b, t + 121);
        } else if (tipo < 10) {
          arbol(xt, b, tipo === 0 ? 0 : tipo === 4 ? 2 : tipo === 9 ? 3 : 1, 7 + h.hash(t + 92) * 10);
          if ((tipo === 4 || tipo === 9) && h.hash(t + 76) > 0.43) arbol(xt + 6, b + 2, tipo === 4 ? 2 : 3, 8 + h.hash(t + 24) * 7);
        } else {
          if (t % 3 === 0) farol(xt, b + 6, "#f0ce9c", 12, tipo === 10);
          else {
            bola(xt + 2, b, 2.5, "#657969"); bola(xt, b - 1, 1.4, "#85917b");
          }
        }
      }
      if (h.hash(t + 52) > 0.52) {
        var y = o.S - 6 - h.hash(t + 38) * 3;
        if (tipo === 0) {
          caja(xt, y, 4, 0.75, "#70858d");
          caja(xt + 0.5, y - 1, 2.5, 1, "#becbc5");
        } else if (tipo < 10) {
          juncos(xt - 4, y + 1, t + 433);
          if (tipo === 4 || tipo === 8) bola(xt + 1, y + 0.5, 1, tipo === 4 ? "#a6b97b" : "#a69d69");
        } else {
          caja(xt - 3, y, 6, 0.75, "#838685");
          caja(xt, y - 1.2, 4, 0.65, "#a8a49c");
        }
      }
    }
  }

  function dibujar(k, o) {
    var f = marco(o.m), clima = mezcla(f, 1), S = o.S;
    var cielo = o.hora.cielo.map(function (c, i) {
      return h.mezcla(c, o.tono(clima), (o.noche ? 0.14 : 0.39) + i * 0.04);
    });
    var aire = Object.assign({}, o, { hora: Object.assign({}, o.hora, { cielo: cielo }) });
    h.cielo(k, aire, Math.round(o.H * 0.65));
    h.nubes(k, aire, 20, Math.max(24, S - 40), Math.max(3, Math.round(o.W / 56)), 0.12);
    var columnas = k.memo.historiaColumnas || (k.memo.historiaColumnas = []);
    var x, m, sierra, loma, orilla;
    for (x = 0; x < o.W; x += 2) {
      m = o.m + (x - o.vx) / h.CPM;
      f = marco(m);
      var alturaSierra = altura(f, 7);
      var a = o.m * 0.46 + (x - o.vx) / h.CPM;
      var b = o.m * 0.76 + (x - o.vx) / h.CPM;
      var perfil = 0.46 + Math.sin(a / 95) * 0.24 + Math.sin(a / 44 + 1) * 0.12 + Math.sin(a / 13) * alturaSierra / 2000;
      var cresta = Math.abs(Math.sin(a / 103)) * Math.abs(Math.cos(a / 191 + 0.2));
      sierra = Math.round(S - 21 - alturaSierra * (perfil + cresta * Math.min(0.5, alturaSierra / 120)));
      loma = Math.round(S - 23 - alturaSierra * (0.2 + Math.sin(b / 81 + 2) * 0.14 + Math.sin(b / 18) * 0.027));
      var cauce = altura(f, 8);
      orilla = Math.round(S - 16 - cauce * 0.40 + Math.sin(m / 44) * 2 + Math.sin(m / 83 + 1) * 2);
      var finAgua = S - 3 + Math.sin(m / 75) * 2;
      var terreno = mezcla(f, 4), suelo = o.tono(terreno), via = o.tono(mezcla(f, 5)), piso = S - 1 + camino(m);
      var pesoAgua = Math.min(1, cauce / 10);
      var agua = o.tono(h.mezcla(terreno, mezcla(f, 6), pesoAgua));
      var montana = o.tono(mezcla(f, 2)), pasto = o.tono(mezcla(f, 3));
      var luzCresta = 0.14 + Math.max(0, Math.sin(a / 39 + 0.9)) * 0.27;
      var altoSierra = Math.min(loma, orilla - 3);
      h.r(k, x, sierra, 2, altoSierra - sierra, montana);
      h.r(k, x, sierra, 2, Math.min(altoSierra - sierra, (altoSierra - sierra) * (0.25 + cresta * 0.35)),
        h.mezcla(montana, "#c8d4d3", luzCresta * (o.noche ? 0.27 : 0.63)));
      if (alturaSierra > 36 && sierra < S - 58) {
        h.r(k, x, sierra, 2, Math.min(8, (S - 58 - sierra) * 0.57), h.mezcla(montana, "#d9e6e5", o.noche ? 0.25 : 0.63));
      }
      h.r(k, x, loma, 2, orilla - 3 - loma, pasto);
      h.r(k, x, Math.max(loma, orilla - 11 + Math.sin(b / 29) * 2), 2, Math.max(0, Math.min(orilla - loma - 3, 7 + Math.sin(b / 23))),
        h.mezcla(pasto, suelo, 0.32));
      h.r(k, x, orilla - 3, 2, 3, h.mezcla(suelo, pesoAgua > 0.75 ? agua : pasto, 0.26));
      h.r(k, x, finAgua - 0.5, 2, Math.max(1, piso - finAgua + 2), suelo);
      h.r(k, x, orilla, 2, finAgua - orilla, agua);
      h.r(k, x, orilla, 2, 0.75, h.mezcla(suelo, agua, 0.52));
      h.r(k, x, orilla + 1, 2, (finAgua - orilla - 1) * (0.22 + Math.sin(m / 59) * 0.13), h.mezcla(agua, pasto, 0.33));
      var semilla = Math.floor(m / 7);
      if (h.hash(semilla) > 0.43) {
        var y = orilla + 2 + (finAgua - orilla - 2) * h.hash(semilla + 132);
        h.ra(k, x, y, h.hash(semilla + 607) > 0.7 ? 2.75 : 1.5, 0.5, "#d9e8e1",
          (0.24 + Math.sin(m / 12 + o.t * 1.7) * 0.15) * pesoAgua);
      }
      if (h.hash(semilla + 267) > 0.62 && finAgua - orilla > 12) {
        var reflejo = 0.58 + (o.noche ? 0.14 : 0.24) * Math.sin(o.t * 1.5 + m * 0.026);
        h.ra(k, x, orilla + 6 + h.hash(semilla + 363) * 3, 2.5, 0.55, o.noche ? "#b9d5e1" : "#eedeb5",
          reflejo * pesoAgua * 0.31);
      }
      var columna = columnas[x] || (columnas[x] = []);
      columna[0] = m; columna[1] = piso; columna[2] = suelo; columna[3] = via;
    }
    pintar(k, o);
    for (x = 0; x < o.W; x += 2) {
      var muestra = columnas[x];
      m = muestra[0]; piso = muestra[1];
      var tierra = muestra[2];
      via = muestra[3];
      h.r(k, x, piso + 12, 2, o.H - piso - 12, tierra);
      h.r(k, x, piso - 1, 2, 1, h.mezcla(tierra, "#3f434d", 0.21));
      h.r(k, x, piso, 2, 12, via);
      h.r(k, x, piso, 2, 1, h.mezcla(via, "#354047", 0.2));
      h.r(k, x, piso + 10, 2, 1, h.mezcla(via, "#ece0c7", o.noche ? 0.1 : 0.2));
      h.r(k, x, piso + 11, 2, 1, h.mezcla(via, tierra, 0.53));
      if (h.hash(Math.floor(m / 5) + 651) > 0.46) {
        h.r(k, x, piso + 1 + h.hash(Math.floor(m / 5) + 99) * 10, 1.5, 0.5, h.mezcla(via, "#e6dbcb", 0.22));
      }
      if (m >= 10 * P - CRUCE) {
        var opacidad = suavizar((m - ACTUAL + CRUCE) / (2 * CRUCE));
        if (Math.floor(m / 11) % 2 === 0) h.ra(k, x, piso + 6, 2, 0.5, "#d9cb9f", opacidad * 0.8);
        if (Math.floor(m / 5) % 2 === 0) h.ra(k, x, piso - 0.5, 2, 0.75, "#d2d0c2", opacidad * 0.63);
      }
      if (h.hash(Math.floor(m / 7) + 778) > 0.3) {
        var yr = piso + 14 + h.hash(Math.floor(m / 7) + 99) * 15;
        h.r(k, x, yr, 2, 1, h.mezcla(tierra, "#f4e7cd", 0.29));
      }
      if (Math.floor(m / 5) % 3 === 0 && h.hash(Math.floor(m / 5) + 1785) > 0.62) {
        var base = piso + 15 + h.hash(Math.floor(m / 5) + 23) * 6;
        var sombra = h.mezcla(tierra, "#283440", 0.19);
        h.r(k, x, base, 3, 0.5, sombra);
        h.r(k, x + 1, base - 1, 1, 1, h.mezcla(tierra, "#e0d9b1", 0.28));
      }
    }
    if (o.noche && o.veh) {
      var v = o.veh, faro = v.x + v.w * v.u - 2, yFaro = v.y + v.h * v.u * 0.56;
      for (var banda = 0; banda < 6; banda++) {
        h.ra(k, faro + banda * 3.8, yFaro + banda * 0.68 - banda * 0.35, 4, 1.5 + banda * 1.5,
          "#ffdba2", 0.13 - banda * 0.017);
      }
      h.luz(k, faro, yFaro, 7, "#ffda94", 0.48);
      h.luz(k, faro + 18, S + 4, 14, "#ffcc81", 0.34);
    }
  }
  return { dibujar: dibujar, rotulos: rotulos };
}
