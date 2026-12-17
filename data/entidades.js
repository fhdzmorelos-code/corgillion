// Relaciones entre consignas: una respuesta se escribe una sola vez y cuenta en todas las consignas compatibles.
// Cada relación dice "todas las respuestas de FUENTE también valen en DESTINO", con su nivel ajustado:
// nivel en destino = nivel en fuente + mas, sin bajar de min ni pasar de max (nunca oro automático).
// - Las respuestas que ya estaban en DESTINO conservan su nombre, nivel y alias. Si una de FUENTE comparte
//   alguna clave con ellas, no se agrega (se considera la misma cosa).
// - Las agregadas llevan extra: true. Así el autocorrector (data/core.js) corrige primero la lista propia
//   como siempre y busca las extra con un índice, sin empeorar al pasar de 1,500 respuestas.
// - Funciona también con los meses del Diario que cargan tarde (CC.cuandoConsigna).
// Para agregar otra relación, añade una fila a RELACIONES y prueba con la consola: CC.relacionesAplicadas.
// Las fuentes privadas y el taller están en referencias/taller-banco (no se publican).
(function () {
  var RELACIONES = [
    // Decisión del dueño (17 de diciembre de 2026): los modelos reales de carro cuentan en "algo que tenga motor".
    { cat: "clasica", destino: "Nombra algo que tenga motor",
      fuente: "Nombra un modelo de carro (por ejemplo, Nissan Tsuru o Ford Mustang)", mas: 1, min: 2, max: 4 }
  ];

  CC.relacionesAplicadas = [];
  RELACIONES.forEach(function (r) {
    var origen = null, destino = null, hecho = false;
    function unir() {
      if (hecho || !origen || !destino) return;
      hecho = true;
      if (CC.bilingue) CC.bilingue(destino.answers);
      var usadas = Object.create(null), antes = destino.answers.length, largo = 0;
      destino.answers.forEach(function (a) { a.keys.forEach(function (k) { usadas[k] = 1; }); });
      origen.answers.forEach(function (a) {
        if (!a.keys.length || a.keys.some(function (k) { return usadas[k]; })) return;
        var nivel = Math.max(r.min, Math.min(r.max, a.tier + r.mas));
        destino.answers.push({ name: a.name, tier: nivel, keys: a.keys.slice(), toks: (a.toks || []).slice(), extra: true });
        a.keys.forEach(function (k) { usadas[k] = 1; });
        if (a.name.length > largo) largo = a.name.length;
      });
      if (CC.bilingue) CC.bilingue(destino.answers);
      if (largo + 5 > (destino.maxRespuesta || 60)) destino.maxRespuesta = largo + 5;
      CC.relacionesAplicadas.push({ destino: r.destino, fuente: r.fuente, antes: antes, despues: destino.answers.length });
    }
    CC.cuandoConsigna(r.cat, r.fuente, function (p) { origen = p; unir(); });
    CC.cuandoConsigna(r.cat, r.destino, function (p) { destino = p; unir(); });
  });
})();
