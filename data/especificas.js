// Versiones específicas como respuestas aparte (decisión del dueño, 14 de diciembre de 2026):
// "Topo" se queda en su nivel y "Topo de nariz estrellada", "Topo europeo" o "Topo dorado" cuentan solos, más arriba.
// CC.aparte(cats, filas) recibe filas ["consigna exacta", n0, n1, n2, n3, n4, n5] como CC.completarFilas, pero antes
// separa: si una respuesta nueva ya estaba metida como alias de otra más general ("Topo/Topo europeo"),
// le quita ese alias a la general para que la nueva cuente aparte con su propio nivel.
// Si la respuesta que ya estaba es la misma cosa (su nombre es uno de los de la nueva), no se separa: solo se juntan los alias.
// data/diarias.js repite los dos pasos con los meses del Diario que cargan tarde (por CC.retoques).
(function () {
  function separar(cat, filas) {
    var c = CC.cats[cat];
    if (!c) return;
    var porQ = Object.create(null);
    filas.forEach(function (f) { (porQ[f[0]] = porQ[f[0]] || []).push(f); });
    c.prompts.forEach(function (pr) {
      var fs = porQ[pr.q];
      if (!fs) return;
      var d = Object.getOwnPropertyDescriptor(pr, "answers");
      if (d && d.get) return;   // las listas de cine, juegos y anime salen de bases de datos
      fs.forEach(function (f) {
        CC.build(f).forEach(function (nueva) {
          pr.answers.forEach(function (a) {
            var comparte = a.keys.some(function (k) { return nueva.keys.indexOf(k) >= 0; });
            if (!comparte || nueva.keys.indexOf(CC.norm(a.name)) >= 0) return;
            a.keys = a.keys.filter(function (k) { return nueva.keys.indexOf(k) < 0; });
          });
        });
      });
    });
  }
  CC.aparteFilas = [];   // para revisar desde la consola qué filas se agregaron
  CC.aparte = function (cats, filas) {
    CC.aparteFilas = CC.aparteFilas.concat(filas);
    cats.forEach(function (cat) {
      if (CC.retoques) CC.retoques.push([cat, filas, separar]);
      separar(cat, filas);
      CC.completarFilas(cat, filas);
    });
  };
})();
