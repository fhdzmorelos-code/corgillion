// Las consignas del Diario están repartidas por mes en data/diarias/AAAA-MM.js. La lista de meses está en
// <template id="diarias"> de index.html: lo de un <template> no se carga solo, pero el service worker (sw.js) guarda
// todo lo que lleva src=, así que todos los meses se pueden jugar sin internet.
// Al abrir solo se cargan los meses que pueden salir en el Diario de hoy (o en el de ayer o mañana, por la hora de
// Ciudad de México). Los meses viejos se cargan cuando la página ya terminó de abrir: sirven para el modo Libre y para
// ver las respuestas de días viejos. Con ?diarias=tarde en la dirección (para probar) todos los meses se cargan tarde.
(function () {
  function fmt(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function mover(t, n) { var p = t.split("-"); return fmt(new Date(+p[0], p[1] - 1, +p[2] + n)); }

  // Cuando el Diario del día t no tiene suficientes consignas que se estrenen ese día, rellena con las anteriores
  // (game.js, dailyDeck). Desde el 16 de diciembre de 2026 solo usa las que no tienen fecha o las que se estrenaron
  // desde el día 1 del mes de la víspera: así el mazo de cada día es el mismo para todos, aunque los meses viejos
  // todavía no hayan cargado.
  CC.corteDiario = function (t) { return t < "2026-12-16" ? "" : mover(t, -1).slice(0, 7) + "-01"; };

  var desde = CC.corteDiario(mover(fmt(new Date()), -1)).slice(0, 7);
  var todasTarde = /[?&]diarias=tarde(?:&|$)/.test(location.search);
  var lista = document.getElementById("diarias"), tarde = [];
  [].forEach.call(lista ? lista.content.querySelectorAll("script") : [], function (s) {
    var src = s.getAttribute("src"), mes = (/(\d{4}-\d{2})\.js/.exec(src) || [])[1] || "";
    if (!todasTarde && mes >= desde) document.write('<script src="' + src + '"><\/script>');
    else tarde.push(src);
  });

  function buscar(ps, q) { for (var i = 0; i < ps.length; i++) if (ps[i].q === q) return ps[i]; return null; }

  // Para retocar una consigna del Diario desde otro archivo (por ejemplo, data/consignas_revision.js):
  // si su mes todavía no cargó, el retoque se hace cuando cargue.
  var esperan = [];
  CC.cuandoConsigna = function (cat, q, fn) {
    var p = buscar(CC.cats[cat] ? CC.cats[cat].prompts : [], q);
    if (p) fn(p); else esperan.push([cat, q, fn]);
  };
  CC.diariasListas = !tarde.length;

  // Lo que los demás archivos hicieron al abrir con las consignas que ya estaban se repite con las que llegan tarde:
  // completar respuestas (CC.retoques, de data/reglas.js), CC.cuandoConsigna, la copia en Cine y series
  // (data/cine_copias.js) y los nombres en inglés (data/fin.js).
  function adoptar(antes) {
    var nuevas = {};
    CC.order.forEach(function (c) {
      var ps = CC.cats[c].prompts, n = antes[c] || 0;
      if (ps.length > n) nuevas[c] = ps.slice(n);
    });
    (CC.retoques || []).forEach(function (r) {
      var cat = r[0], ps = nuevas[cat];
      if (!ps) return;
      var hay = {};
      ps.forEach(function (p) { hay[p.q] = 1; });
      var filas = r[1].filter(function (f) { return hay[f[0]]; });
      if (!filas.length) return;
      var todas = CC.cats[cat].prompts;
      CC.cats[cat].prompts = ps;
      try { r[2](cat, filas); } finally { CC.cats[cat].prompts = todas; }
    });
    CC.retoques = null;
    esperan = esperan.filter(function (e) {
      var p = buscar(nuevas[e[0]] || [], e[1]);
      if (p) e[2](p);
      return !p;
    });
    if (nuevas.pokemon && CC.limitarOro) CC.limitarOro(nuevas.pokemon);   // data/pokemon_oro.js
    if (nuevas.clasica && CC.copiarACine && CC.cats.cine) {
      var n = CC.cats.cine.prompts.length;
      CC.copiarACine(nuevas.clasica);
      if (CC.cats.cine.prompts.length > n) nuevas.cine = (nuevas.cine || []).concat(CC.cats.cine.prompts.slice(n));
    }
    Object.keys(nuevas).forEach(function (c) {
      nuevas[c].forEach(function (p) {
        var d = Object.getOwnPropertyDescriptor(p, "answers");
        if (d && !d.get) CC.bilingue(p.answers);
      });
    });
    CC.diariasListas = true;
  }

  window.addEventListener("load", function () {
    if (!tarde.length) { CC.retoques = null; return; }
    var antes = {}, faltan = tarde.length;
    CC.order.forEach(function (c) { antes[c] = CC.cats[c].prompts.length; });
    tarde.forEach(function (src) {
      var s = document.createElement("script");
      s.src = src;
      s.async = false;   // en orden, como si estuvieran en index.html
      s.onload = s.onerror = function () { if (--faltan === 0) adoptar(antes); };
      document.body.appendChild(s);
    });
  });
})();
