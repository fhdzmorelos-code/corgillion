// Emotes: animaciones cortas de tu mascota (premios del pase mensual).
// Cada una es el dibujo del corgi con una animación de CSS y, si hace falta, piezas que flotan alrededor.
(function (root) {
  "use strict";

  var C = root.Corgi;
  // [id, nombre, inglés]
  var LISTA = [
    ["rebote", "Rebote", "Bounce"],
    ["guau", "¡Guau!", "Woof!"],
    ["corazones", "Corazones", "Hearts"],
    ["baile", "Bailecito", "Little dance"],
    ["siesta", "Siesta", "Nap"],
    ["voltereta", "Voltereta", "Backflip"]
  ];

  // Piezas de pixel art (rejillas con "#" = color)
  function pixeles(filas, color, cls) {
    var w = filas[0].length, h = filas.length, r = "";
    filas.forEach(function (f, y) {
      for (var x = 0; x < w; x++) if (f[x] === "#") r += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    });
    return '<svg class="em-px ' + (cls || "") + '" viewBox="0 0 ' + w + " " + h + '" fill="' + color + '" shape-rendering="crispEdges" aria-hidden="true">' + r + "</svg>";
  }
  var CORAZON = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
  var NOTA = ["..####", "..#..#", "..#..#", "..#..#", "###.##", "###.##"];
  var ESTRELLA = ["...#...", "...#...", ".#####.", "..###..", ".##.##.", "#.....#"];

  function extras(id) {
    if (id === "corazones") return [0, 1, 2].map(function (i) { return '<i class="em-x em-cor" style="--i:' + i + '">' + pixeles(CORAZON, "#ff5c8a") + "</i>"; }).join("");
    if (id === "baile") return [0, 1].map(function (i) { return '<i class="em-x em-nota" style="--i:' + i + '">' + pixeles(NOTA, "#1b1f3b") + "</i>"; }).join("");
    if (id === "siesta") return [0, 1, 2].map(function (i) { return '<i class="em-x em-z" style="--i:' + i + '">Z</i>'; }).join("");
    if (id === "guau") return '<i class="em-x em-globo">¡GUAU!</i>';
    if (id === "voltereta") return [0, 1, 2].map(function (i) { return '<i class="em-x em-est" style="--i:' + i + '">' + pixeles(ESTRELLA, "#ffcf19") + "</i>"; }).join("");
    if (id === "rebote") return '<i class="em-x em-sombra"></i>';
    return "";
  }

  // El corgi haciendo el emote, de "size" px
  function html(id, v, size) {
    return '<span class="emote em-' + id + '" style="--s:' + size + 'px" aria-hidden="true"><span class="em-perro">' +
      C.svg(v, size, "", undefined, id === "siesta") + "</span>" + extras(id) + "</span>";
  }

  root.Emotes = { lista: LISTA, html: html };
})(window);
