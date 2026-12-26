// Se carga después de todos los datos: cada respuesta escrita a mano acepta también sus nombres en inglés.
// Va al final para que esos nombres no interfieran al juntar respuestas repetidas (CC.completarFilas).
CC.order.forEach(function (id) {
  CC.cats[id].prompts.forEach(function (p) {
    if (CC.deBase(p)) return;   // las bases de cine, juegos y anime ya traen sus nombres en inglés
    CC.despues(p, CC.bilingue);
  });
});
// Con el inicio ya en pantalla, el resto de las respuestas se arma en los ratos libres.
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", function () { setTimeout(CC.adelantar, 1500); });
