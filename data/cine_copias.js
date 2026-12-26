// Copia en Cine y series las consignas escritas a mano de Clásica que son de cine, series o caricaturas.
// Comparten las respuestas con la de Clásica (si una se amplía, la otra también). Va antes de data/fin.js.
(function () {
  var cine = CC.cats.cine;
  if (!cine) return;
  var SI = /pel[ií]cula|serie|actor|actriz|director|[óo]scar|disney|pixar|dreamworks|shrek|toy story|looney|bob esponja|simpson|marvel|superh[ée]roe|star wars|harry potter|caricatura|telenovela|villano|princesa|cine|netflix|sitcom|stranger things|friends|game of thrones/i;
  var NO = /videojuego|nintendo|playstation|xbox|mario|sonic|zelda|minecraft|smash|pok[ée]mon|anime|manga|deporte|futbol|fútbol|nba|nfl|beisbol|béisbol|mundial|olímpic/i;
  var ya = {};
  cine.prompts.forEach(function (p) { ya[p.q] = 1; });
  // data/diarias.js la vuelve a llamar con las consignas de los meses del Diario que cargan tarde
  CC.copiarACine = function (lista) { lista.forEach(function (p) {
    if (ya[p.q] || !SI.test(p.q) || NO.test(p.q)) return;
    ya[p.q] = 1;
    var c = { id: "cine:" + p.q, cat: "cine", q: p.q, since: p.since };
    if (p.diarioDesde) c.diarioDesde = p.diarioDesde;   // si Clásica la guarda fuera del Diario, en Cine también
    var g = CC.lector(p);
    if (g) {
      var copia = function () { return p.answers; };
      copia.mano = g.mano;
      copia.despues = function (fn) { CC.despues(p, fn); };
      Object.defineProperty(c, "answers", { enumerable: true, configurable: true, get: copia });
    }
    else c.answers = p.answers;
    cine.prompts.push(c);
  }); };
  CC.copiarACine(CC.cats.clasica.prompts);
})();
