// Estelas: lo que deja la montura detrás al volar (premios del pase mensual).
// Cada una es una fila de piezas que salen de la cola de la montura y se quedan atrás.
(function (root) {
  "use strict";

  var C = root.Corgi;
  // [id, nombre, inglés]
  var LISTA = [
    ["estrellas", "Estrellitas", "Little stars"],
    ["burbujas", "Burbujas", "Bubbles"],
    ["hojas", "Hojas", "Leaves"],
    ["confeti", "Confeti", "Confetti"],
    ["arcoiris", "Arcoíris", "Rainbow"]
  ];

  // Pixel art: cada letra es un color de la paleta que se le da
  function pixeles(filas, pal) {
    var w = filas[0].length, h = filas.length, r = "";
    filas.forEach(function (f, y) {
      for (var x = 0; x < w; x++) if (pal[f[x]]) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + pal[f[x]] + '"/>';
    });
    return '<svg class="es-px" viewBox="0 0 ' + w + " " + h + '" shape-rendering="crispEdges" aria-hidden="true">' + r + "</svg>";
  }
  var FORMAS = {
    estrellas: [["...a...", "..aba..", "aabbbaa", ".abbba.", "..aba..", ".a...a."], [{ a: "#ffb622", b: "#fff2a8" }, { a: "#ff86a8", b: "#ffe0ea" }, { a: "#7edaff", b: "#ffffff" }]],
    burbujas: [[".aaa.", "a.bba", "a..ba", "a...a", ".aaa."], [{ a: "#2a7fd0", b: "#ffffff" }, { a: "#3f9be3", b: "#ffffff" }]],
    hojas: [["...aa", "..aab", ".aaba", "aaba.", "ab...", "b...."], [{ a: "#57bf78", b: "#1f786e" }, { a: "#c4d93a", b: "#889138" }, { a: "#ff9a3c", b: "#c25a1e" }]],
    confeti: [["aa", "aa", "aa"], [{ a: "#ff5c8a" }, { a: "#ffcf19" }, { a: "#4c6ef5" }, { a: "#35ad51" }, { a: "#ac91fa" }]]
  };

  function piezas(id, n) {
    var f = FORMAS[id], out = "";
    for (var i = 0; i < n; i++) out += '<i class="es-p" style="--i:' + i + ";--n:" + n + '">' + pixeles(f[0], f[1][i % f[1].length]) + "</i>";
    return out;
  }
  function rastro(id) {
    if (id === "arcoiris") return '<i class="es-arco"></i>';
    return piezas(id, id === "confeti" ? 10 : 7);
  }

  // La montura volando con su estela, de "size" px de ancho
  function html(id, v, size, montura) {
    var w = Math.round(size * 0.55);
    return '<span class="estela es-' + id + '" style="--s:' + size + 'px" aria-hidden="true"><span class="es-rastro">' + rastro(id) +
      '</span><span class="es-mont">' + (montura && C.viajeros[montura] ? C.viajero(v, montura, w) : C.svg(v, w)) + "</span></span>";
  }
  // Ícono chico para la carta del pase: tres piezas de la estela
  function icono(id, size) {
    var dentro = id === "arcoiris" ? '<i class="es-arco"></i>' : piezas(id, 3);
    return '<span class="estela-ic es-' + id + '" style="--s:' + size + 'px" aria-hidden="true">' + dentro + "</span>";
  }

  // La estela sola, para ponerla detrás de una montura (dentro de .flyer o de la vista del Clóset).
  // dir: "izq" sale de la cola hacia atrás (aviones, autos, la bici); "abajo" cae del globo.
  function viaje(id, dir) {
    return '<span class="es-viaje es-' + id + " es-" + dir + '" aria-hidden="true">' + rastro(id) + "</span>";
  }

  root.Estelas = { lista: LISTA, html: html, icono: icono, viaje: viaje };
})(window);
