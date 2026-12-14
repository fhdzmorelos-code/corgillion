// Acentos parejos en la letra de títulos (Press Start 2P). Esa letra aplasta las mayúsculas con acento
// (É, Ó, Í, Ñ…) para que quepan en su cuadro. Aquí cada una se dibuja como la mayúscula normal y el acento
// va encima, aparte. El texto real no cambia (copiar, leer y textContent siguen con su acento).
(function () {
  "use strict";
  var BASE = { "Á": "A", "É": "E", "Í": "I", "Ó": "O", "Ú": "U", "Ñ": "N", "Ü": "U" };
  var MARCA = { "Á": "a", "É": "a", "Í": "a", "Ó": "a", "Ú": "a", "Ñ": "t", "Ü": "d" };
  var BUSCA = /[ÁÉÍÓÚÑÜáéíóúñü]/;
  var memo = typeof WeakMap === "function" ? new WeakMap() : null;

  function estilo(el) {
    var e = memo && memo.get(el);
    if (e) return e;
    var cs = getComputedStyle(el);
    e = { pixel: cs.fontFamily.indexOf("Press Start") >= 0, mayus: cs.textTransform === "uppercase", sombra: cs.textShadow };
    if (memo) memo.set(el, e);
    return e;
  }

  function arregla(nodo) {
    var txt = nodo.nodeValue, el = nodo.parentNode;
    if (!txt || !BUSCA.test(txt) || !el || el.nodeType !== 1) return;
    if (el.closest("svg, script, style, textarea, .acn")) return;
    var e = estilo(el);
    if (!e.pixel) return;
    // si no hay ninguna mayúscula con acento (p. ej. "Clóset" sin mayúsculas), no se toca: cambiarlo volvería a avisar sin fin
    var hay = false;
    for (var k = 0; k < txt.length && !hay; k++) hay = !!BASE[e.mayus ? txt[k].toUpperCase() : txt[k]];
    if (!hay) return;
    var frag = document.createDocumentFragment(), suelto = "";
    for (var i = 0; i < txt.length; i++) {
      var ch = txt[i], may = e.mayus ? ch.toUpperCase() : ch;
      if (!BASE[may]) { suelto += ch; continue; }
      if (suelto) { frag.appendChild(document.createTextNode(suelto)); suelto = ""; }
      var s = document.createElement("span");
      s.className = "acn acn-" + MARCA[may];
      s.setAttribute("data-b", BASE[may]);
      if (e.sombra && e.sombra !== "none") s.style.setProperty("--ts", e.sombra);
      s.textContent = ch;
      frag.appendChild(s);
    }
    if (suelto) frag.appendChild(document.createTextNode(suelto));
    // todo va dentro de un solo span: en botones con flex y gap las letras sueltas se separaban ("PON É RSELO")
    var junto = document.createElement("span");
    junto.className = "acn-txt";
    junto.appendChild(frag);
    el.replaceChild(junto, nodo);
  }

  function recorre(raiz) {
    if (raiz.nodeType === 3) return arregla(raiz);
    if (raiz.nodeType !== 1 || raiz.closest && raiz.closest("svg, script, style, .acn")) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null, false), lista = [], n;
    while ((n = w.nextNode())) if (BUSCA.test(n.nodeValue)) lista.push(n);
    lista.forEach(arregla);
  }

  function inicia() {
    recorre(document.body);
    new MutationObserver(function (cambios) {
      cambios.forEach(function (c) {
        if (c.type === "characterData") return recorre(c.target);
        for (var i = 0; i < c.addedNodes.length; i++) recorre(c.addedNodes[i]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) inicia(); else document.addEventListener("DOMContentLoaded", inicia);
})();
