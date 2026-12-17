// Consignas por REGLA de las bases grandes: cine y series, videojuegos y anime.
// Cada base trae dos archivos generados: *_nombres.js (títulos y personas) y *_reglas.js (por consigna, qué índices valen y en qué nivel).
// Las respuestas de cada consigna se arman solo la primera vez que se juega (hay consignas con más de 20 mil respuestas).
// Debe cargarse DESPUÉS de data/core.js, de las consignas escritas a mano y de los archivos de datos.
(function (root) {
  "use strict";
  var CC = root.CC, CAT = "clasica";
  if (!CC) { return; }

  function indices(s) {
    var out = [], x = 0;
    if (!s) { return out; }
    s.split(",").forEach(function (d) { x += parseInt(d, 36); out.push(x); });
    return out;
  }

  function fila(N, f) {
    var src = f[1] === "p" ? N.p : N.t;
    return [f[0]].concat(f.slice(2).map(function (s) {
      return indices(s).map(function (i) { return src[i]; }).join(";");
    }));
  }

  // Una película o juego puede compartir un alias con otra edición. El título con
  // año siempre identifica su propia edición. Sin año se conserva la primera coincidencia.
  function reservarTitulos(lista) {
    var usadas = Object.create(null);
    lista.forEach(function (a) { usadas[CC.norm(a.name)] = a; });
    lista.forEach(function (a) {
      a.keys = a.keys.filter(function (k) {
        if (usadas[k]) return usadas[k] === a;
        usadas[k] = a;
        return true;
      });
    });
  }

  // answers se calcula al primer uso; si la consigna ya tenía respuestas, se conservan y se suman las nuevas
  function perezosa(pr, N, f, previas) {
    var cache = null;
    Object.defineProperty(pr, "answers", {
      configurable: true, enumerable: true,
      get: function () {
        if (cache) { return cache; }
        var nuevas = CC.build(fila(N, f));
        if (pr.since === "2026-12-18" && !previas) reservarTitulos(nuevas);
        if (!previas) { cache = nuevas; return cache; }
        var base = typeof previas === "function" ? previas() : previas, claves = {};
        base.forEach(function (a) { a.keys.forEach(function (k) { claves[k] = 1; }); });
        cache = base.concat(nuevas.filter(function (a) { return !a.keys.some(function (k) { return claves[k]; }); }));
        return cache;
      },
      set: function (v) { cache = v; }
    });
  }

  // anime por género, demografía, estudio, número de episodios o años: muy difíciles para Clásica y el diario, van solo en Cine y series
  // y los personajes de un anime en específico (Dragon Ball, Naruto…) también se van a Cine y series, a pedido del dueño
  var ANIME_ESPECIFICO = /^Nombra un anime (shonen|seinen|shojo|isekai|psicol|sobrenatural|con |del estudio|estrenado |de )|^Nombra un personaje de (Dragon Ball|Naruto|One Piece|Attack on Titan|Demon Slayer)/;
  ["CC_CINE", "CC_JUEGOS", "CC_ANIME"].forEach(function (nombre) {
    var N = root[nombre], R = root[nombre + "_REGLAS"];
    if (!N || !R) { return; }
    R.bloques.forEach(function (b) {
      // las de cine van también en Cine y series; un bloque con "cat" va solo en esa categoría
      var cats = b.cat ? [b.cat] : nombre === "CC_CINE" && CC.cats.cine ? [CAT, "cine"] : [CAT];
      cats.forEach(function (cat) {
        CC.add(cat, b.since ? { since: b.since } : null, []);
        b.filas.forEach(function (f) {
          var c = cat;
          if (nombre === "CC_ANIME" && CC.cats.cine && ANIME_ESPECIFICO.test(f[0])) { c = "cine"; CC.add(c, b.since ? { since: b.since } : null, []); }
          var pr = { id: c + ":" + f[0], cat: c, q: f[0], since: b.since || null };
          // "diarioDesde" del bloque la deja fuera del Diario de Clásica hasta esa fecha (sigue en Libre); Cine y series tiene su propio diario
          if (b.diarioDesde && c === CAT) { pr.diarioDesde = b.diarioDesde; }
          if (pr.since === "2026-12-18") pr.maxRespuesta = 120;
          perezosa(pr, N, f, null);
          CC.cats[c].prompts.push(pr);
        });
      });
    });
    // las escritas a mano del mismo tipo (por ejemplo, anime de deportes) también se van a Cine y series
    if (nombre === "CC_ANIME" && CC.cats.cine) {
      var yaEnCine = {};
      CC.cats.cine.prompts.forEach(function (pr) { yaEnCine[pr.q] = 1; });
      CC.cats[CAT].prompts = CC.cats[CAT].prompts.filter(function (pr) {
        if (!ANIME_ESPECIFICO.test(pr.q)) { return true; }
        if (!yaEnCine[pr.q]) { pr.cat = "cine"; pr.id = "cine:" + pr.q; CC.cats.cine.prompts.push(pr); }
        return false;
      });
    }
    function completar(lista, filas) {
      filas.forEach(function (f) {
        lista.forEach(function (pr) {
          if (pr.q !== f[0]) { return; }
          // sin leer pr.answers aquí: si otra base ya la completó, se armaría antes de tiempo
          var d = Object.getOwnPropertyDescriptor(pr, "answers");
          perezosa(pr, N, f, d.get ? function () { return d.get.call(pr); } : d.value);
        });
      });
    }
    completar(nombre === "CC_ANIME" && CC.cats.cine ? CC.cats[CAT].prompts.concat(CC.cats.cine.prompts) : CC.cats[CAT].prompts, R.completar || []);
    // data/diarias.js lo repite con las consignas de los meses del Diario que cargan tarde (están en Clásica)
    if (CC.retoques && R.completar) { CC.retoques.push([CAT, R.completar, function (cat, filas) { completar(CC.cats[cat].prompts, filas); }]); }
  });
})(typeof window !== "undefined" ? window : globalThis);
