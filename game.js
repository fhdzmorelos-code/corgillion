(function () {
  "use strict";

  var GAME_NAME = "CORGILLION";
  var CC = window.CC, Corgi = window.Corgi;
  var app = document.getElementById("app");

  var TIERS = [
    { n: "Nubecita", en: "Cloudlet", p: 10, s: 2, say: "Una nubecita…", sayEn: "Just a cloudlet…" },
    { n: "Pluma", en: "Feather", p: 20, s: 3, say: "Una pluma.", sayEn: "A feather." },
    { n: "Hueso", en: "Bone", p: 35, s: 5, say: "¡Un hueso volador!", sayEn: "A flying bone!" },
    { n: "Estrella", en: "Star", p: 60, s: 8, say: "¡Una estrella!", sayEn: "A star!" },
    { n: "Cometa", en: "Comet", p: 80, s: 11, say: "¡Un cometa!", sayEn: "A comet!" },
    { n: "Hueso de Oro", en: "Golden Bone", p: 100, s: 15, say: "¡¡HUESO DE ORO!!", sayEn: "GOLDEN BONE!!" }
  ];
  // Ícono pixelado de cada categoría (ver Corgi.icon).
  var CAT_ICON = { clasica: "trofeo", pokemon: "pokeball", deportes: "balon", geografia: "planeta", cine: "claqueta", historia: "relojArena" };
  function catIcon(id, size) {
    // Personalizado: una bola disco como las de las esquinas, más grande y animada
    if (id === "personal") return '<span class="icon party-disco disco-ic" style="--t:' + size + 'px;--disco:0" aria-hidden="true">' + bolaDisco() + "</span>";
    return CAT_ICON[id] ? Corgi.icon(CAT_ICON[id], size) : "";
  }
  var QTIME = 25, RUN = 7, CLOCK = 45, FULL = 7000, SKIP_PEN = 5;
  var PX = 4;

  var MODES = {
    diario: { n: "Diario", en: "Daily", d: "7 consignas, las mismas para todos hoy. Un solo intento.",
      de: "7 prompts, the same for everyone today. One try.", finite: true },
    clasico: { n: "Libre", en: "Free play", d: "7 consignas al azar que cambian en cada intento.",
      de: "7 random prompts that change every time.", finite: true },
    sinfinal: { n: "Sin final", en: "Endless", d: "Consignas sin parar. Vuela hasta que te retires.",
      de: "Prompts nonstop. Fly until you retire.", finite: false },
    contra: { n: "Contrarreloj", en: "Time attack", d: "0:45 en el reloj. Lo raro suma hasta +15 s; pasar resta 5 s.",
      de: "0:45 on the clock. Rare answers add up to +15 s; skipping costs 5 s.", finite: false },
    // solo para el modo Personalizado (Party): ronda de 25 a 300 consignas
    ronda: { n: "Ronda", en: "Round", d: "", de: "", finite: true, oculto: true },
    practica: { n: "Práctica", en: "Practice", finite: true, oculto: true }
  };

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- guardado ----------
  // Los perfiles de prueba locales nunca escriben en la partida normal.
  var ensayo = window.Desfile && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && /[?&]ensayo=(\d{1,2})(?:&|$)/.exec(location.search);
  var nivelPrueba = ensayo ? Math.min(30, +ensayo[1]) : null;
  var KEY = "corgicava.v2" + (ensayo ? ".ensayo." + nivelPrueba : "");
  var save = { corgi: 0, vehiculo: 0, party: false, best: {}, bestParty: {}, daily: {}, dailyParty: {} };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin guardado */ }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* sin guardado */ } }

  if (!save.montCat || typeof save.montCat !== "object") save.montCat = {};   // montura elegida en Geografía, Cine y Deportes
  Corgi.setShiny(!!save.shiny);
  save.dorados = Math.max(0, Math.floor(+save.dorados || 0));   // puntos dorados del pase (ver Clóset)
  if (!save.atuendos || typeof save.atuendos !== "object") save.atuendos = {};
  Corgi.setAtuendos(save.atuendos);
  // Historial del Diario: lo de cada día y el mejor de siempre, por categoría. No va en save.best,
  // porque lo de save.best se sube a la tabla en línea como récord.
  if (!save.histDiario || typeof save.histDiario !== "object") save.histDiario = {};
  // 14 de diciembre de 2026: el Diario de Clásica cambió de consignas a media tarde. Si ese día se jugó con las de antes
  // (las que llevan diarioDesde), se borra ese intento para jugarlo otra vez; lo jugado con las nuevas se conserva.
  (function () {
    var DIA = "2026-12-14", viejas = {};
    CC.cats.clasica.prompts.forEach(function (p) { if (p.since === DIA && p.diarioDesde) viejas[p.q] = 1; });
    ["normal", "party"].forEach(function (k) {
      var ds = k === "party" ? save.dailyParty : save.daily, d = ds && ds.clasica, h = (save.histDiario[k] || {}).clasica;
      if (!d || d.date !== DIA || !(d.results || []).some(function (r) { return viejas[r.q]; })) return;
      delete ds.clasica;
      if (h && h.dias) {
        delete h.dias[DIA];
        if (h.fecha === DIA) { h.mejor = 0; h.fecha = ""; Object.keys(h.dias).forEach(function (f) { if (!h.fecha || h.dias[f] > h.mejor) { h.mejor = h.dias[f]; h.fecha = f; } }); }
      }
      persist();
    });
  })();
  ["normal", "party"].forEach(function (k) {
    var ds = k === "party" ? save.dailyParty : save.daily;
    save.histDiario[k] = save.histDiario[k] || {};
    Object.keys(ds || {}).forEach(function (c) { if (ds[c] && ds[c].done) anotarDiario(k === "party", c, ds[c].date, ds[c].score); });
  });
  function histDe(party) { return save.histDiario[party ? "party" : "normal"]; }
  function anotarDiario(party, clave, fecha, pts) {
    var h = histDe(party), e = h[clave] || (h[clave] = { dias: {}, mejor: 0, fecha: "" });
    e.dias[fecha] = Math.max(e.dias[fecha] || 0, pts);
    if (!e.fecha || pts > e.mejor) { e.mejor = pts; e.fecha = fecha; }
    var f = Object.keys(e.dias).sort();
    while (f.length > 120) delete e.dias[f.shift()];
  }
  function volumenGuardado(valor, inicial) {
    return typeof valor === "number" ? Math.max(0, Math.min(100, Math.round(valor))) : inicial;
  }
  save.volumenEfectos = volumenGuardado(save.volumenEfectos, 55);
  save.volumenMusica = volumenGuardado(save.volumenMusica, 65);
  SFX.setVolume(save.volumenEfectos);
  SFX.setOn(save.sound !== false);
  Musica.setVolume(save.volumenMusica);
  Musica.setOn(save.musica !== false);
  function corgiDe() {
    var i = +save.corgi;
    return Corgi.variants[i] ? i : 0;
  }
  // Con qué viaja el corgi en cada categoría: su montura elegida, el vehículo propio de la categoría
  // o, en las que no tienen viaje de lado (Clásica y otras), el globo o lo que se eligió en "Vuela en".
  function monturasDe(cat) { return Corgi.monturasCat[cat] || null; }
  // Las monturas archivadas (corgi.js) no se ofrecen; si tenías una puesta, viajas en la primera que sí está.
  function ofrecida(cat, i) {
    if (cat === "clasica") return !!Corgi.vehiculos[i] && !Corgi.vehiculos[i].archivada;
    var l = monturasDe(cat);
    return !!l && i >= 0 && i < l.length && !(Corgi.viajeros[l[i]] || {}).archivada;
  }
  function primeraOfrecida(cat) {
    var n = cat === "clasica" ? Corgi.vehiculos.length : (monturasDe(cat) || []).length;
    for (var i = 0; i < n; i++) if (ofrecida(cat, i)) return i;
    return 0;
  }
  function idxMontura(cat) {
    var i = cat === "pokemon" ? save.montura : save.montCat[cat];
    return ofrecida(cat, i) ? i : primeraOfrecida(cat);
  }
  function viajeroDe(cat) {
    var T = Viajes.tema(cat), l = monturasDe(cat);
    if (!T) return null;
    return l ? l[idxMontura(cat)] : T.veh;
  }

  // ---------- idioma (Ajustes) ----------
  // Las consignas y la interfaz se traducen; las respuestas siguen siendo las del banco en español,
  // pero se muestran en inglés cuando el diccionario de data/ingles.js tiene la palabra.
  var LANG = save.lang === "en" ? "en" : "es";
  function L(es, en) { return LANG === "en" ? en : es; }
  function tn(i) { return L(TIERS[i].n, TIERS[i].en); }
  function mn(m) { return L(MODES[m].n, MODES[m].en); }
  var CAT_EN = {
    clasica: ["Classic", "A bit of everything: everyday things, science, movies, games, sports and geography."],
    pokemon: ["Pokémon", "Only Pokémon: types, regions, generations, characters and items."],
    deportes: ["Sports", "Soccer, American football, basketball and a bit of everything else."],
    geografia: ["Geography", "Countries, capitals, borders, languages, cities, rivers, mountains and more."],
    cine: ["Movies & TV", "Films, series, actors, directors, cartoons and characters."],
    historia: ["History", "Guess the year of each event. The closer you get, the more points you earn."]
  };
  function cn(id) { if (id === "personal") return L("Personalizado", "Custom"); return LANG === "en" && CAT_EN[id] ? CAT_EN[id][0] : CC.cats[id].name; }
  function cd(id) {
    if (id === "personal") return L("Arma su partida: mezclen categorías, elijan cuántas consignas y pónganse una meta.", "Build your game: mix categories, pick how many prompts and set a goal.");
    return LANG === "en" && CAT_EN[id] ? CAT_EN[id][1] : CC.cats[id].desc; }
  function qt(q) { return LANG === "en" ? CC.qEN(q) : CC.qES(q); }
  function an(name, keys, q) { return LANG === "en" && name && !/nombre/.test(q || "") ? CC.nameEN(name, keys) : name; }
  // engrane pixelado para el botón de Ajustes
  function engrane(size) {
    var rows = ["...##...", ".#.##.#.", "..####..", "###..###", "###..###", "..####..", ".#.##.#.", "...##..."], r = "";
    rows.forEach(function (fila, y) { for (var x = 0; x < 8; x++) if (fila[x] === "#") r += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>'; });
    return '<svg class="icon gear-ic" viewBox="0 0 8 8" width="' + size + '" height="' + size + '" shape-rendering="crispEdges" aria-hidden="true">' + r + "</svg>";
  }
  var CORGI_EN = ["Red and white with a bandana", "Tricolor with a miner's helmet", "Sable with a silver Patriots-style helmet",
    "Blue merle with pilot goggles", "Fluffy cream with a crown"];
  function vd(i) { return LANG === "en" && CORGI_EN[i] ? CORGI_EN[i] : Corgi.variants[i].desc; }
  // "Se acabó el tiempo" y "Pasaste" se guardan así en los resultados; aquí solo se traducen al mostrarse
  function porque(w) { return LANG === "en" ? ({ "Se acabó el tiempo": "Time's up", "Pasaste": "Skipped" })[w] || w : w; }
  document.documentElement.lang = LANG;

  // ---------- utilidades ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function seeded(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    var a = h >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor((rnd || Math.random)() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // Solo en modos libres. El Diario siempre respeta la fecha original de estreno.
  function pool(catId) {
    var t = today();
    return CC.cats[catId].prompts.filter(function (p) { return !p.since || (p.libreDesde || p.since) <= t; });
  }
  // Mazo del diario de la fecha t: primero las consignas que se estrenan ese día, luego las anteriores.
  // Con una fecha sin estrenos el resultado es el mismo mazo de siempre, así que el avance guardado no se rompe.
  // Hay consignas que viven en dos categorías (las de cine de Clásica también están en Cine y series): en el diario
  // de un día cada una sale solo en la primera categoría del orden que la elige, para que no se repitan entre diarios.
  var mazosDia = {};
  function dailyDeck(catId, t) {
    var k = t + "|" + catId;
    if (mazosDia[k]) return mazosDia[k].slice();
    var usadas = {}, orden = CC.order || Object.keys(CC.cats);
    for (var i = 0; i < orden.length && orden[i] !== catId; i++) {
      if (CC.cats[orden[i]]) dailyDeck(orden[i], t).forEach(function (p) { usadas[p.q] = 1; });
    }
    var all = CC.cats[catId].prompts.filter(function (p) { return (!p.diarioDesde || p.diarioDesde <= t) && !usadas[p.q]; });
    var rnd = seeded(t + "|" + catId);
    var fresh = all.filter(function (p) { return p.since === t; });
    // desde el 16 de diciembre de 2026 rellena solo con consignas sin fecha o recientes (CC.corteDiario, en data/diarias.js)
    var corte = CC.corteDiario ? CC.corteDiario(t) : "";
    var older = all.filter(function (p) { return !p.since || (p.since < t && p.since >= corte); });
    var reservadas = fresh.filter(function (p) { return p.libreDesde; });
    var deck = shuffle(reservadas.length === RUN ? reservadas : fresh, rnd).slice(0, RUN);
    if (deck.length < RUN) deck = deck.concat(shuffle(older, rnd).slice(0, RUN - deck.length));
    mazosDia[k] = deck;
    return deck.slice();
  }
  function fmtClock(s) {
    s = Math.max(0, Math.ceil(s));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }
  function meters(pts) { return Math.round(pts * 10).toLocaleString(LANG === "en" ? "en-US" : "es-MX") + " m"; }
  // Historia por año tiene sus propios récords y Diario.
  function claveGuardado(cat) { return CC.cats[cat].guardado || cat; }
  function diarioDe(party) { return party ? save.dailyParty : save.daily; }
  function recordsDe(party) { return party ? save.bestParty : save.best; }
  function fechaDiario(party) {
    // El Diario en línea cambia de día a medianoche de Ciudad de México.
    return party ? new Date().toLocaleDateString("sv-SE", { timeZone: "America/Mexico_City" }) : today();
  }
  function bestOf(cat, mode, party) { return (recordsDe(party)[claveGuardado(cat)] || {})[mode] || 0; }
  function tiempoConsigna(party) { return G && G.personal ? G.personal.tq : party ? 35 : QTIME; }
  // En Party, después de juntar respuestas hay 25 s para escoger una
  var ELEGIR_PARTY = 25;
  // en Personalizado se elige; 0 es sin límite
  function tiempoElegir() { return G && G.personal ? G.personal.te : ELEGIR_PARTY; }
  function tiempoContra(party) { return party ? 60 : CLOCK; }
  function bono(tier, party) { return tier.s + (party ? 5 : 0); }
  function juntaRespuestas() { return G.party && G.mode !== "contra"; }
  function chip(t) {
    return t < 0 ? '<span class="chip t-x">' + L("Nada", "Nothing") + "</span>"
      : '<span class="chip t-' + t + '">' + Corgi.item(t, 18) + tn(t) + "</span>";
  }
  function show(html, enPartida) {
    if (!enPartida && window.Musica) Musica.cambiar("menu");
    document.body.classList.remove("jugando", "party-menu", "en-closet", "con-paginas");
    app.innerHTML = html;
    if (reduce) dibujarFondoCat(0);
    app.classList.remove("enter", "desde-der", "desde-izq"); void app.offsetWidth; app.classList.add("enter");
    if (dirPagina) app.classList.add(dirPagina > 0 ? "desde-der" : "desde-izq");
    dirPagina = 0;
    window.scrollTo(0, 0);
  }

  // ---------- inicio ----------
  var G = null, timer = null;

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  // ---------- Menú de categorías: carrusel de íconos ----------
  // Cada categoría es su ícono grande y animado; el del centro crece y debajo aparece el Reto diario.
  var COLOR_MODO = { diario: "#ffcf3f", clasico: "#ff7a59", sinfinal: "#4dabf7", contra: "#e8423f", ronda: "#b06a2c" };
  function extraModo(id, m) {
    var d = diarioDe(save.party)[claveGuardado(id)], t = fechaDiario(save.party);
    if (m === "diario") {
      if (d && d.date === t && d.done) return L("Hoy: ", "Today: ") + meters(d.score);
      if (d && d.date === t) return L("En curso", "In progress");
      if (!save.party && enLinea(id) && !save.player) return L("Pide entrar", "Sign in first");
      return L("Nuevo hoy", "New today");
    }
    var best = bestOf(id, m, save.party);
    return best ? L("Récord ", "Best ") + meters(best) : L("Sin récord", "No record");
  }
  function catSel() { return CC.cats[save.menuCat] || (save.menuCat === "personal" && save.party) ? save.menuCat : CC.order[0]; }

  // ---------- Modo Personalizado (solo con Party) ----------
  // Se arma la partida: qué categorías se mezclan, cuántas consignas (Ronda) y, si quieren, una meta en común.
  var PERS_COLOR = "#b06a2c", PERS_MIN = 25, PERS_MAX = 300;
  // La meta pide estos puntos por consigna
  var PERS_METAS = { facil: 25, normal: 40, dificil: 55 };
  function modoVisible(m) { return !MODES[m].oculto; }
  function ordenMenu() { return save.party ? CC.order.concat("personal") : CC.order; }
  function colorCat(id) { return id === "personal" ? PERS_COLOR : CC.cats[id].color; }
  function persTotal(cats) { var t = 0; cats.forEach(function (id) { t += pool(id).length; }); return t; }
  function persMax(cats) { return Math.max(PERS_MIN, Math.min(PERS_MAX, persTotal(cats))); }
  function persConf() {
    var c = save.personal && typeof save.personal === "object" ? save.personal : (save.personal = {});
    c.cats = (Array.isArray(c.cats) ? c.cats : CC.order).filter(function (id) { return CC.cats[id]; });
    if (!c.cats.length) c.cats = CC.order.slice();
    if (c.modo !== "sinfinal") c.modo = "ronda";
    if ([20, 35, 50].indexOf(c.tq) < 0) c.tq = 35;
    if ([15, 25, 0].indexOf(c.te) < 0) c.te = 25;
    if (!PERS_METAS[c.meta] && c.meta !== "no") c.meta = "normal";
    c.nuevas = c.nuevas !== false;
    c.n = Math.max(PERS_MIN, Math.min(persMax(c.cats), Math.round(+c.n) || 50));
    return c;
  }
  function panelPersonal() {
    var c = persConf(), max = persMax(c.cats), ronda = c.modo === "ronda";
    function op(g, v, on, html) {
      return '<button type="button" class="pers-op' + (on ? " on" : "") + '" data-pers="' + g + '" data-val="' + v + '" aria-pressed="' + on + '">' + html + "</button>";
    }
    function fila(icono, tit, cuerpo, nota) {
      return '<div class="pers-fila"><h3 class="pers-tit">' + (icono ? (icono === "personal" ? catIcon(icono, 22) : Corgi.icon(icono, 22)) : "") + "<span>" + tit + "</span></h3>" +
        '<div class="pers-ops">' + cuerpo + "</div>" + (nota ? '<p class="pers-nota">' + nota + "</p>" : "") + "</div>";
    }
    var nombresMeta = { facil: L("Fácil", "Easy"), normal: L("Normal", "Normal"), dificil: L("Difícil", "Hard") };
    var metas = op("meta", "no", c.meta === "no", "<b>" + L("Sin meta", "No goal") + "</b><small>" + L("Solo jugar", "Just play") + "</small>") +
      ["facil", "normal", "dificil"].map(function (k) {
        return op("meta", k, c.meta === k, "<b>" + nombresMeta[k] + '</b><small data-meta-m="' + k + '">' + meters(PERS_METAS[k] * c.n) + "</small>");
      }).join("");
    return '<section class="panel boletos pers" id="boletos" style="--c:' + PERS_COLOR + '"><div class="mi-cab"><h2>' + catIcon("personal", 24) +
      "<span>" + esc(cn("personal")) + "</span></h2><p>" + esc(cd("personal")) + "</p></div>" +
      fila("personal", L("Modo", "Mode"),
        op("modo", "ronda", ronda, "<b>" + L("Ronda personalizada", "Custom round") + "</b><small>" + L("De 25 a 300 consignas", "25 to 300 prompts") + "</small>") +
        op("modo", "sinfinal", !ronda, "<b>" + mn("sinfinal") + "</b><small>" + L("Hasta que se retiren", "Until you retire") + "</small>")) +
      fila(null, L("Categorías", "Categories"), CC.order.map(function (id) {
        return op("cat", id, c.cats.indexOf(id) >= 0, catIcon(id, 28) + "<b>" + esc(cn(id)) + "</b>");
      }).join(""), L("Hay ", "There are ") + persTotal(c.cats) + L(" consignas en lo que elegiste. El escenario sale al azar de una de estas categorías.",
        " prompts in your picks. The scenery comes at random from one of these categories.")) +
      (ronda
        ? fila("cartas", L("Consignas", "Prompts"),
            '<button type="button" class="btn ghost small pers-mas" data-pers="n" data-val="-5" aria-label="' + L("Cinco menos", "Five fewer") + '">−</button>' +
            '<input type="range" id="persN" min="' + PERS_MIN + '" max="' + max + '" step="1" value="' + c.n + '" aria-label="' + L("Cuántas consignas", "How many prompts") + '"' +
            (max <= PERS_MIN ? " disabled" : "") + ">" +
            '<button type="button" class="btn ghost small pers-mas" data-pers="n" data-val="5" aria-label="' + L("Cinco más", "Five more") + '">+</button>' +
            '<output id="persNval" class="pers-n">' + c.n + "</output>",
            L("Mínimo 25 y máximo ", "Minimum 25 and maximum ") + max + L(" con estas categorías.", " with these categories.")) +
          fila("bandera", L("Meta", "Goal"), metas, L("La meta crece con las consignas: Fácil pide 25 pts por consigna, Normal 40 y Difícil 55.",
            "The goal grows with the prompts: Easy asks 25 pts per prompt, Normal 40 and Hard 55."))
        : "") +
      fila("relojArena", L("Tiempo por consigna", "Time per prompt"), [20, 35, 50].map(function (s) { return op("tq", s, c.tq === s, "<b>" + s + " s</b>"); }).join("")) +
      fila("mano", L("Tiempo para escoger", "Time to choose"), [15, 25, 0].map(function (s) {
        return op("te", s, c.te === s, "<b>" + (s ? s + " s" : L("Sin límite", "No limit")) + "</b>");
      }).join("")) +
      fila("ojo", L("Consignas que ya salieron", "Prompts already played"),
        op("nuevas", 1, c.nuevas, "<b>" + L("Primero las que no han salido", "Unplayed ones first") + "</b>") +
        op("nuevas", 0, !c.nuevas, "<b>" + L("Todas revueltas", "All shuffled") + "</b>")) +
      '<div class="acts pers-acts"><button class="btn pers-ir" type="button" data-pers="ir">' + catIcon("personal", 24) + "<span>" + L("¡Despegar!", "Take off!") + "</span></button></div></section>";
  }
  function persClick(g, v) {
    var c = persConf();
    if (g === "ir") return otraPersonal({ cats: c.cats.slice(), n: c.modo === "ronda" ? c.n : 0, meta: c.modo === "ronda" && PERS_METAS[c.meta] ? PERS_METAS[c.meta] * c.n : 0,
      tq: c.tq, te: c.te, nuevas: c.nuevas }, c.modo);
    if (g === "cat") {
      var i = c.cats.indexOf(v);
      if (i < 0) c.cats.push(v); else if (c.cats.length > 1) c.cats.splice(i, 1);
      c.cats = CC.order.filter(function (id) { return c.cats.indexOf(id) >= 0; });
    } else if (g === "modo") c.modo = v;
    else if (g === "meta") c.meta = v;
    else if (g === "tq") c.tq = +v;
    else if (g === "te") c.te = +v;
    else if (g === "nuevas") c.nuevas = v === "1";
    else if (g === "n") c.n += +v;
    persConf(); persist();
    var b = $("boletos");
    if (b) b.outerHTML = panelPersonal();
    var f = document.querySelector('[data-pers="' + g + '"][data-val="' + v + '"]');
    if (f) f.focus();
  }
  // Mazo mezclado de las categorías elegidas; con "nuevas", primero las que no han salido en Party
  function mazoPersonal(P, n) {
    var nuevas = [], viejas = [], reg = vistasDe(true);
    P.cats.forEach(function (id) {
      var ya = {};
      (reg[id] || []).forEach(function (x) { ya[x] = 1; });
      pool(id).forEach(function (p) { (P.nuevas && ya[p.id] ? viejas : nuevas).push(p); });
    });
    return shuffle(nuevas).concat(shuffle(viejas)).slice(0, n);
  }
  // El escenario (fondo, montura y corgi) es el de una de las categorías elegidas, al azar
  function otraPersonal(P, mode) {
    start(P.cats[Math.floor(Math.random() * P.cats.length)], mode, null, Object.assign({}, P));
  }
  function festejarMeta() {
    SFX.done(true, true);
    confeti(5);
    var aviso = document.createElement("div");
    aviso.className = "meta-aviso";
    aviso.setAttribute("role", "status");
    aviso.innerHTML = Corgi.icon("bandera", 30) + "<b>" + L("¡Meta alcanzada!", "Goal reached!") + "</b>";
    document.body.appendChild(aviso);
    quitar(aviso, 2800);
  }

  function desfase(i, k, n) { var off = ((i - k) % n + n) % n; return off > n / 2 ? off - n : off; }
  function boletos(id) {
    if (id === "personal") return panelPersonal();
    var d = diarioDe(save.party)[claveGuardado(id)];
    var hoy = d && d.date === fechaDiario(save.party);
    var accion = hoy ? (d.done ? L("Ver resultados", "View results") : L("Continuar", "Continue")) : L("Jugar el Diario", "Play Daily");
    var tipo = viajeroDe(id), v = corgiDe();
    var dibujo = tipo ? Corgi.viajero(v, tipo, 240) : Corgi.flyer(v, save.vehiculo, 144);
    var flecha = '<i class="reto-flecha" aria-hidden="true"></i>';
    var modos = [
      ["clasico", L("7 consignas al azar en cada partida.", "7 random prompts each time you play.")],
      ["sinfinal", L("Sigue respondiendo hasta que decidas retirarte.", "Keep playing until you decide to stop.")],
      ["contra", L("Empiezas con ", "Start with ") + tiempoContra(save.party) + L(" s. Gana hasta ", " s. Earn up to ") +
        bono(TIERS[5], save.party) + L(" s extra. Pasar resta 5 s.", " s extra. Skipping costs 5 s.")]
    ];
    return '<section class="retos" id="boletos" data-reto="' + id + '">' +
      '<div class="reto-dia"><canvas id="portada" aria-hidden="true"></canvas>' +
      '<div class="reto-montura" aria-hidden="true">' + dibujo + '</div>' +
      '<div class="reto-texto"><div class="reto-cat">' + catIcon(id, 26) + '<span>' + esc(cn(id)) + '</span><i></i>' +
      extraModo(id, "diario") + '</div><h2>' + L("Reto diario", "Daily challenge") + '</h2>' +
      '<p>' + L("7 consignas iguales para todos.<br>Solo tienes un intento.", "The same 7 prompts for everyone.<br>One attempt per day.") + '</p>' +
      '<button type="button" class="reto-jugar" data-cat="' + id + '" data-mode="diario">' + accion + flecha + '</button></div></div>' +
      '<h3 class="reto-titulo">' + L("Más formas de jugar", "More ways to play") + '</h3>' +
      '<div class="reto-opciones">' + modos.map(function (modo) {
        var m = modo[0];
        return '<button type="button" class="reto-op" data-cat="' + id + '" data-mode="' + m + '">' +
          '<span class="reto-ico">' + Portadas.icono(m) + '</span><span class="reto-info"><b>' + mn(m) + '</b><span>' +
          modo[1] + '</span><small>' + Corgi.icon("trofeo", 17) + extraModo(id, m) + '</small></span>' + flecha + '</button>';
      }).join("") + '</div></section>';
  }
  function dibujarPortada() {
    var cv = $("portada");
    if (cv) Portadas.pintar(cv, catSel());
  }

  function menuGlobos() {
    var orden = ordenMenu(), sel = catSel(), n = orden.length, k = orden.indexOf(sel);
    var gl = orden.map(function (id, i) {
      return '<button class="gcat" data-carr="' + id + '" data-off="' + desfase(i, k, n) + '" style="--c:' + colorCat(id) + '">' +
        '<span class="gcat-mece"><span class="gcat-icono"><i></i><i></i><i></i><i></i>' + catIcon(id, 180) + "</span></span>" +
        "<b>" + esc(cn(id)) + "</b></button>";
    }).join("");
    return '<section class="carrusel" id="carrusel"><button class="btn giro izq" data-giro="-1" aria-label="' + L("Anterior", "Previous") + '">&lsaquo;</button>' +
      '<div class="pista">' + gl + '</div><button class="btn giro der" data-giro="1" aria-label="' + L("Siguiente", "Next") + '">&rsaquo;</button></section>' + boletos(sel);
  }
  function elegirGlobo(id) {
    save.menuCat = id; persist();
    var n = ordenMenu().length, k = ordenMenu().indexOf(id);
    document.querySelectorAll(".gcat").forEach(function (b, i) {
      var previo = Number(b.getAttribute("data-off")), nuevo = desfase(i, k, n);
      // El globo que da la vuelta por detrás reaparece por el otro lado.
      b.classList.toggle("gcat-salto", previo * nuevo < 0 && Math.abs(previo - nuevo) > 2);
      b.setAttribute("data-off", nuevo);
    });
    SFX.sube(0);
    var b = $("boletos");
    if (b) b.outerHTML = boletos(id);
    dibujarPortada();
    var guia = $("guiaReto");
    if (guia) {
      var abierta = guia.open;
      guia.outerHTML = comoSeJuega();
      $("guiaReto").open = abierta;
    }
    var corgi = $("panelCorgi");
    if (corgi) { corgi.outerHTML = panelCorgi(id); stickSide(); }
    var icono = navPag && navPag.querySelector('[data-pag="juego"] .pag-ic');
    if (icono) icono.innerHTML = iconoPagina("juego", 34);
  }
  function girar(dir) {
    var o = ordenMenu(), n = o.length, k = o.indexOf(catSel());
    elegirGlobo(o[(k + dir + n) % n]);
  }

  function montarMenu() {
    var c = $("carrusel");
    if (!c) return;
    // rueda del ratón y arrastrar para girar el carrusel
    var espera = 0, x0 = null;
    c.addEventListener("wheel", function (e) {
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 8) return;
      e.preventDefault();
      if (Date.now() < espera) return;
      espera = Date.now() + 380; girar(d > 0 ? 1 : -1);
    }, { passive: false });
    c.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    c.addEventListener("pointerup", function (e) {
      if (x0 != null && Math.abs(e.clientX - x0) > 50) { c._arrastre = true; girar(e.clientX < x0 ? 1 : -1); }
      x0 = null;
    });
    c.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); girar(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); girar(1); }
    });
  }
  // El corgi de "Tu corgi" se ve en lo que usa para viajar en la categoría del centro del carrusel.
  function escenario(cat, corgi) {
    var tipo = viajeroDe(cat);
    if (!tipo) return '<div class="stage" id="escenario">' + Corgi.flyer(corgi, save.vehiculo, 132, "idle") + "</div>";
    var w = Corgi.viajeros[tipo].w, ancho = w > 100 ? 210 : w > 80 ? 170 : 130;
    return '<div class="stage stage-vj" id="escenario">' + Corgi.viajero(corgi, tipo, ancho) + "</div>";
  }
  // Debajo de los corgis: las monturas de esa categoría. Clásica (y las que suben en globo) eligen en qué vuelan;
  // Historia tiene un solo vehículo y no muestra nada para elegir.
  function panelMonturas(cat, corgi) {
    var l = monturasDe(cat), html;
    if (l) {
      html = '<h3 class="picks-t">' + L("Viaja en", "Ride") + " · " + esc(cn(cat)) + '</h3><div class="picks mons">' +
        l.map(function (id, i) {
          if (!ofrecida(cat, i)) return "";
          var nom = Corgi.nombresMontura[id] || [id, id];
          return '<button class="pick mon' + (i === idxMontura(cat) ? " on" : "") + '" data-mc="' + cat + '" data-mi="' + i + '">' +
            Corgi.viajero(corgi, id, 58) + "<span>" + esc(L(nom[0], nom[1])) + "</span></button>";
        }).join("") + "</div>";
    } else if (Viajes.tema(cat)) {
      html = '<p class="mont-nota">' + L("En " + cn(cat) + " viajas en su vehículo propio.", "In " + cn(cat) + " you ride its own vehicle.") + "</p>";
    } else {
      html = '<h3 class="picks-t">' + L("Vuela en", "Ride") + " · " + esc(cn(cat)) + '</h3><div class="picks vehs">' +
        Corgi.vehiculos.map(function (x, i) {
          if (!ofrecida("clasica", i)) return "";
          return '<button class="pick veh' + (i === (save.vehiculo || 0) ? " on" : "") + '" data-veh="' + i + '">' +
            Corgi.flyer(corgi, i, 36) + "<span>" + esc(L(x.name, x.en)) + "</span></button>";
        }).join("") + "</div>";
    }
    return '<div id="monturas" class="mont-cat">' + html + "</div>";
  }

  function panelCorgi(cat) {
    var corgi = corgiDe(), v = Corgi.variants[corgi];
    var picks = Corgi.variants.map(function (x, i) {
      return '<button class="pick' + (i === corgi ? " on" : "") + '" data-corgi="' + i +
        '" title="' + esc(vd(i)) + '">' + Corgi.svg(i, 48) + "<span>" + esc(x.name) + "</span></button>";
    }).join("");
    return '<section class="panel kennel" id="panelCorgi"><h2>' + L("Tu corgi", "Your corgi") + "</h2>" +
      '<div class="bubble">' + L("¡Guau! Soy ", "Woof! I'm ") + esc(v.name) + L(". ¿Volamos?", ". Shall we fly?") + "</div>" +
      escenario(cat, corgi) +
      '<p class="vdesc">' + esc(vd(corgi)) + '</p><div class="picks">' + picks + "</div>" +
      '<button class="btn small cl-abrir" type="button" data-go="closet">' + Corgi.icon("gancho", 18) + L("Clóset", "Closet") +
      '<span class="cl-cuenta">' + Corgi.item(5, 16) + save.dorados + "</span></button>" +
      panelMonturas(cat, corgi) + "</section>";
  }

  var COLORES_PARTY = ["#ff6e80", "#ffe076", "#83f7ab", "#7bd9ff", "#ff9bea"];

  function bolaDisco() {
    var borde = [4, 2, 1, 1, 0, 0, 0, 0, 1, 1, 2, 4];
    var espejo = ["#8580ae", "#beb5e3", "#f2e9ff", "#6b628f", "#a49ac9"];
    var svg = '<svg viewBox="0 0 24 24" shape-rendering="crispEdges" focusable="false">';
    for (var f = 0; f < 4; f++) {
      svg += '<g class="party-cuadro" style="--cuadro:' + f + '">';
      borde.forEach(function (lado, y) {
        for (var x = lado; x < borde.length - lado; x++) {
          var contorno = !y || y === borde.length - 1 || x === lado || x === borde.length - 1 - lado;
          var n = (x + f) % 5, brillo = (3 * x + 2 * y + f) % 11 === 0;
          var color = contorno ? "#201831" : brillo ? COLORES_PARTY[(y + f) % 5] : espejo[(n + (y > 6 ? 3 : y % 2)) % 5];
          svg += '<rect x="' + x * 2 + '" y="' + y * 2 + '" width="2" height="2" fill="' + color + '"/>';
        }
      });
      svg += "</g>";
    }
    return svg + "</svg><i></i><i></i><i></i>";
  }

  // ---------- Tema de la interfaz: claro, oscuro o automático (Ajustes) ----------
  // Automático: oscuro de noche o si el teléfono o la compu están en modo oscuro. Party siempre es oscuro.
  var sistemaOscuro = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function temaElegido() { return save.tema === "claro" || save.tema === "oscuro" ? save.tema : "auto"; }
  function temaOscuro() {
    var t = temaElegido();
    return t === "auto" ? momento() === "noche" || !!(sistemaOscuro && sistemaOscuro.matches) : t === "oscuro";
  }
  function aplicarTema() {
    document.body.classList.toggle("oscuro", !!save.party || temaOscuro());
  }
  if (sistemaOscuro && sistemaOscuro.addEventListener) sistemaOscuro.addEventListener("change", aplicarTema);

  function temaParty() {
    document.body.classList.toggle("party", !!save.party);
    document.body.classList.toggle("party-menu", !!save.party);
    aplicarTema();
    if (!save.party || $("partyDiscos")) return;
    var discos = document.createElement("div"), bola = bolaDisco();
    discos.id = "partyDiscos";
    discos.setAttribute("aria-hidden", "true");
    discos.innerHTML = [0, 1, 2, 3].map(function (i) {
      return '<div class="party-disco" style="--disco:' + i + '">' + bola + "</div>";
    }).join("");
    document.body.appendChild(discos);
  }

  function cambiarParty() {
    save.party = !save.party;
    persist();
    home();
    if (!save.party || reduce) return;
    var logo = app.querySelector(".logo h1"), rafaga = document.createElement("span");
    var alcance = Math.min(window.innerWidth * 0.43, 440);
    rafaga.className = "party-rafaga";
    rafaga.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 114; i++) {
      var chispa = document.createElement("i"), lado = i % 2 ? 1 : -1;
      chispa.className = "party-confeti";
      chispa.style.left = (22 + Math.random() * 56) + "%";
      chispa.style.background = COLORES_PARTY[i % COLORES_PARTY.length];
      chispa.style.setProperty("--x", Math.round(lado * alcance * (0.18 + Math.random() * 0.82)) + "px");
      chispa.style.setProperty("--y", Math.round(-95 + Math.random() * 228) + "px");
      chispa.style.setProperty("--giro", lado * Math.round(140 + Math.random() * 440) + "deg");
      chispa.style.setProperty("--lado", (4 + Math.floor(Math.random() * 7)) + "px");
      chispa.style.animationDelay = Math.round(Math.random() * 340) + "ms";
      rafaga.appendChild(chispa);
    }
    logo.appendChild(rafaga);
    quitar(rafaga, 2100);
  }

  function tituloParty() {
    return '<span class="party-logo" aria-label="Party">' + "PARTY".split("").map(function (letra, i) {
      return '<span aria-hidden="true" style="--letra:' + i + ";color:" + COLORES_PARTY[i] + '">' + letra + "</span>";
    }).join("") + "</span>";
  }

  function home() {
    stopTimer(); G = null; vista = home;
    var cats = menuGlobos();

    show(
      '<header class="logo"><h1>' + Corgi.item(2, 44, "logo-deco") + '<span class="logo-nombre">' + GAME_NAME +
      (save.party ? tituloParty() : "") +
      "</span>" + Corgi.item(5, 44, "logo-deco flip") + "</h1><p>" +
      L("Cuanto más rara tu respuesta, más alto vuela tu corgi.", "The rarer your answer, the higher your corgi flies.") + "</p></header>" +
      '<main class="home sin-lado"><div class="col">' + cats + '<div class="info-fila' + (Online.enabled ? "" : " sola") + '">' + comoSeJuega() + whoPanel() + "</div></div></main>"
    );
    ponerPagina("juego");
    temaParty();
    stickSide();
    montarMenu();
    dibujarPortada();
    if (!save.party) flush();
  }

  // Cómo se juega: tres pasos y lo que puedes atrapar en el aire
  function comoSeJuega() {
    var historia = catSel() === "historia";
    var pasos = [
      [L("Lee la consigna", "Read the prompt"), historia ? L("Adivina el año del suceso.", "Guess the year of the event.") :
        L("Hay muchas respuestas válidas.", "There are many valid answers.")],
      historia ? [L("Acércate al año", "Get close"), L("Cuanto más te acerques, más puntos ganas.", "Closer guesses earn more points.")] :
        [L("Busca una respuesta rara", "Think of something rare"), L("Cuanto más rara sea, más puntos ganas.", "Rarer answers earn more points.")],
      [L("¡Sube con tu corgi!", "Climb with your corgi!"), L("Cada punto te eleva 10 metros.", "Each point takes you up 10 meters.")]
    ];
    var niveles = TIERS.map(function (x, i) {
      return '<li><span>' + Corgi.item(i, 36) + '</span><strong>' + tn(i) + '</strong><b>' +
        x.p + ' pts</b><small>' + x.p * 10 + ' m · +' + bono(x, save.party) + ' s</small></li>';
    }).join("");
    return '<details class="guia-reto" id="guiaReto"><summary>' + Corgi.item(3, 25) + L("Cómo se juega", "How to play") + '</summary>' +
      '<div class="guia-contenido"><p>' + esc(cd(catSel())) + '</p><ol>' +
      pasos.map(function (p) { return '<li><strong>' + p[0] + '</strong><span>' + p[1] + '</span></li>'; }).join("") +
      '</ol><ul>' + niveles + '</ul><p>' + L("Los segundos extra se suman en Contrarreloj.", "Extra seconds apply in Time Attack.") +
      (historia ? "" : L(" Tu corgi corrige erratas y acepta respuestas en inglés: el primer Enter acomoda tu respuesta y el segundo la manda. Si tiene dudas, te deja elegir.",
        " Your corgi fixes typos and accepts answers in English: the first Enter tidies your answer and the second one sends it. If unsure, it lets you choose.")) + '</p></div></details>';
  }


  // La columna del corgi acompaña al bajar por la página: se queda fija y, si es más alta que la ventana, se fija por su parte de abajo.
  function stickSide() {
    var el = document.querySelector(".home .side");
    if (el) el.style.top = Math.min(16, window.innerHeight - el.offsetHeight - 16) + "px";
  }

  // ---------- El cielo hacia arriba (pantalla completa) ----------
  // Colores del cielo por altura, encima de los del momento del día: se oscurece hasta el espacio.
  var ALTO = [[2700, "#3f7fe0"], [4600, "#2d58c4"], [6000, "#233a96"], [7000, "#1a2366"], [8200, "#0f1238"],
    [12000, "#0b0a24"], [16000, "#170a2e"], [20500, "#05040f"]];
  // Nombres de las zonas que va cruzando el globo
  var ZONAS = [[500, "Papalotes", "Kites"], [2100, "Mar de nubes", "Sea of clouds"], [3600, "Ruta de los aviones", "Airliner lane"],
    [6100, "Auroras", "Auroras"], [7000, "Borde del espacio", "Edge of space"], [9000, "Satélites", "Satellites"],
    [11500, "La Luna", "The Moon"], [14500, "Planetas", "Planets"], [19000, "Galaxia", "Galaxy"]];
  var rgbMemo = {};
  function rgb(h) {
    return rgbMemo[h] || (rgbMemo[h] = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]);
  }
  // Globo lejano de 7 x 8 (s = tamaño de cada punto)
  var MINI = ["..###..", ".#l###.", "#l#####", "#######", ".#####.", "..###..", "..r.r..", "..bbb.."];
  function globito(px, x, y, col, s) {
    s = s || 1;
    MINI.forEach(function (fila, j) {
      for (var i = 0; i < fila.length; i++) {
        var ch = fila[i];
        if (ch === ".") continue;
        px(x + i * s, y + j * s, ch === "#" ? col : ch === "l" ? Corgi.mezcla(col, "#ffffff", 0.45) : ch === "r" ? "#5a4636" : "#8a5a33", s, s);
      }
    });
  }

  // ---------- Cielo y colores según la hora en que se juega ----------
  // cielo: franjas de arriba hacia abajo; tinte: color y fuerza con que se tiñen colinas, árboles y pasto.
  var HORAS = {
    amanecer: { cielo: ["#3d4f9e", "#6b6fb5", "#a585b8", "#dc9ea2", "#f4b58e", "#ffcf98", "#ffe4b8"], astro: "sol",
      sol: ["#ff9f4a", "#ffd27a"], nube: ["#ffe4dc", "#f5c6bd", "#e4aaa8"], tinte: ["#ff9a5c", 0.14], estrellas: 0 },
    dia: { cielo: ["#2a7ee8", "#3a90f3", "#4ba1fa", "#5fb2ff", "#76c2ff", "#91d1ff", "#afdfff"], astro: "sol",
      sol: ["#ffe066", "#fff6b0"], nube: ["#ffffff", "#d7ecff", "#bcdcf7"], tinte: null, estrellas: 0 },
    atardecer: { cielo: ["#2c2f7a", "#55408f", "#8f4f93", "#cc5f7c", "#ec855e", "#ffaa5c", "#ffcd7a"], astro: "sol",
      sol: ["#ff6a2a", "#ffb25e"], nube: ["#ffc9a8", "#f0a28a", "#d8817a"], tinte: ["#ff7a3d", 0.2], estrellas: 0 },
    noche: { cielo: ["#070b24", "#0b1335", "#101b45", "#152455", "#1b2d66", "#223878", "#2a4388"], astro: "luna",
      sol: ["#f4f1d0", "#fffbe8"], nube: ["#3b4876", "#323e68", "#29335a"], tinte: ["#0b1335", 0.5], estrellas: 1 }
  };
  // ?hora=noche (o amanecer, dia, atardecer) en la dirección fuerza un momento, para probarlo
  var horaFija = (location.search.match(/[?&]hora=(amanecer|dia|atardecer|noche)/) || [])[1];
  function momento() {
    if (horaFija) return horaFija;
    var h = new Date().getHours();
    return h >= 6 && h < 8 ? "amanecer" : h >= 8 && h < 18 ? "dia" : h >= 18 && h < 20 ? "atardecer" : "noche";
  }
  var HORA = HORAS[momento()], tonoMemo = {};
  function aplicarHora() {
    var m = momento();
    HORA = HORAS[m]; tonoMemo = {};
    document.documentElement.setAttribute("data-hora", m);
    aplicarTema();
    return m;
  }
  // tiñe un color de la superficie (colinas, árboles, pasto) con la luz del momento
  function tono(col) {
    if (!HORA.tinte) return col;
    if (tonoMemo[col]) return tonoMemo[col];
    var a = rgb(col), b = rgb(HORA.tinte[0]), k = HORA.tinte[1], out = "#";
    for (var i = 0; i < 3; i++) { var v = Math.round(a[i] + (b[i] - a[i]) * k); out += (v < 16 ? "0" : "") + v.toString(16); }
    return (tonoMemo[col] = out);
  }
  // sol (con rayos de día) o media luna; x, y es su centro aproximado
  function dibujaAstro(px, x, y) {
    var c = HORA.sol;
    if (HORA.astro === "luna") {
      px(x - 3, y - 1, c[0], 6, 8); px(x - 4, y, c[0], 8, 6); px(x - 2, y + 1, "#d9d4b0", 2, 2); px(x + 1, y + 4, "#d9d4b0", 2, 1);
      px(x, y - 1, HORA.cielo[1], 4, 3); px(x + 1, y + 2, HORA.cielo[1], 3, 2);
      return;
    }
    px(x - 3, y - 1, c[0], 6, 8); px(x - 4, y, c[0], 8, 6); px(x - 2, y, c[1], 3, 2);
    if (HORA === HORAS.dia) {
      [[-7, 2, 2, 1], [5, 2, 2, 1], [0, -4, 1, 2], [0, 8, 1, 2], [-6, -3, 1, 1], [5, -3, 1, 1], [-6, 7, 1, 1], [5, 7, 1, 1]]
        .forEach(function (a) { px(x + a[0], y + a[1], "#ffd23f", a[2], a[3]); });
    }
  }
  function dibujaEstrellas(px, r, W, alto) {
    if (!HORA.estrellas) return;
    for (var i = 0, n = Math.floor(W * alto / 40); i < n; i++) {
      var x = Math.floor(r() * W), y = Math.floor(r() * alto);
      px(x, y, r() < 0.7 ? "#ffffff" : "#c9d6ff");
      if (r() < 0.08) { px(x - 1, y, "#8fa3e0"); px(x + 1, y, "#8fa3e0"); px(x, y - 1, "#8fa3e0"); px(x, y + 1, "#8fa3e0"); }
    }
  }
  // dónde va el sol o la luna: al amanecer sale por la izquierda y al atardecer se pone por la derecha
  function lugarAstro(W, alto, yDia) {
    var m = momento();
    return m === "amanecer" ? [18, alto - 9] : m === "atardecer" ? [W - 26, alto - 9] : [W - 30, yDia];
  }

  function paintWorld() {
    var cv = $("strata");
    if (!cv) return;
    var W = Math.ceil(Math.max(window.innerWidth, 1040) / PX) + 2, H = Math.ceil(mundoAlto() / PX);
    var S0 = Math.round(sueloY() / PX), r = seeded("cielo-alto"), x, y, i, n, k;
    var techo = techoAlt() + TECHO / PXM;
    cv.width = W; cv.height = H;
    cv.style.width = W * PX + "px"; cv.style.height = H * PX + "px"; cv.style.marginLeft = -(W * PX / 2) + "px";
    $("world").style.height = H * PX + "px";
    var c = cv.getContext("2d"), img = c.createImageData(W, H), d = img.data;
    function pxa(a, b, col, w, h, al) {
      var q = rgb(col);
      if (al == null) al = 1;
      for (var yy = b; yy < b + (h || 1); yy++) for (var xx = a; xx < a + (w || 1); xx++) {
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        var o = (yy * W + xx) * 4;
        if (al >= 1) { d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; }
        else { d[o] += (q[0] - d[o]) * al; d[o + 1] += (q[1] - d[o + 1]) * al; d[o + 2] += (q[2] - d[o + 2]) * al; }
        d[o + 3] = 255;
      }
    }
    function px(a, b, col, w, h) { pxa(a, b, col, w, h, 1); }
    function alt(fila) { return (S0 - fila) * PX / PXM; }
    function filaDe(m) { return Math.round(S0 - m * PXM / PX); }
    function entre(m0, m1) { return filaDe(m0 + r() * (m1 - m0)); }
    function hay(m) { return m <= techo; }

    // degradado: los colores del momento del día cerca del suelo y, más arriba, cada vez más oscuro
    var cielo = HORA.cielo, paradas = [];
    for (i = 0; i < cielo.length; i++) paradas.push([i * 420, cielo[cielo.length - 1 - i]]);
    var osc = HORA.estrellas ? 0.65 : HORA.tinte ? 0.25 : 0;
    ALTO.forEach(function (p) { paradas.push([p[0], osc ? Corgi.mezcla(p[1], cielo[0], osc) : p[1]]); });
    function colorEn(m) {
      for (var j = 1; j < paradas.length; j++) if (m <= paradas[j][0]) {
        var p0 = paradas[j - 1], p1 = paradas[j];
        return Corgi.mezcla(p0[1], p1[1], (m - p0[0]) / (p1[0] - p0[0]));
      }
      return paradas[paradas.length - 1][1];
    }
    var prev = null, memo = {};
    for (y = 0; y < S0; y++) {
      var esc2 = Math.max(0, Math.floor(alt(y) / 160)), col = memo[esc2] || (memo[esc2] = colorEn(esc2 * 160));
      px(0, y, col, W, 1);
      if (prev && col !== prev) for (x = y % 2; x < W; x += 2) px(x, y, prev);   // borde tramado entre franjas
      prev = col;
    }

    // estrellas: de noche desde abajo; de día aparecen al subir
    function densidad(m) { return Math.max(HORA.estrellas ? 0.5 * Math.min(1, m / 400) : 0, Math.min(1, Math.max(0, (m - 5000) / 3000))); }
    for (i = 0, n = Math.floor(W * S0 / 40); i < n; i++) {
      x = Math.floor(r() * W); y = Math.floor(r() * S0);
      if (r() > densidad(alt(y))) continue;
      var b = r();
      pxa(x, y, b < 0.7 ? "#ffffff" : b < 0.85 ? "#c9d6ff" : "#ffe9a8", 1, 1, 0.45 + r() * 0.55);
      if (r() < 0.04) ["#8fa3e0"].forEach(function (cc) { pxa(x - 1, y, cc, 1, 1, 0.7); pxa(x + 1, y, cc, 1, 1, 0.7); pxa(x, y - 1, cc, 1, 1, 0.7); pxa(x, y + 1, cc, 1, 1, 0.7); });
    }
    // sol o luna, cerca del suelo
    dibujaAstro(px, Math.floor(W * 0.8), filaDe(HORA.astro === "luna" ? 1500 : 1300));

    var nb = HORA.nube;
    function nube(a, b2, w, al) {
      pxa(a + 2, b2, nb[0], w - 4, 1, al); pxa(a + 1, b2 + 1, nb[0], w - 2, 1, al); pxa(a, b2 + 2, nb[0], w, 2, al);
      pxa(a + 3, b2 - 1, nb[0], Math.max(2, Math.floor(w / 3)), 1, al); pxa(a + Math.floor(w / 2), b2 - 2, nb[0], Math.max(2, Math.floor(w / 4)), 2, al);
      pxa(a, b2 + 4, nb[1], w, 1, al); pxa(a + 1, b2 + 5, nb[2], w - 2, 1, al);
    }
    // nubes sueltas
    for (i = 0; i < W / 5; i++) {
      var mn2 = 500 + r() * 4700;
      if (HORA.estrellas && r() < 0.5) continue;
      nube(Math.floor(r() * (W + 20)) - 20, filaDe(mn2), 10 + Math.floor(r() * 24), mn2 > 3600 ? 0.55 : 0.95);
    }
    // mar de nubes: una franja que cruza todo el ancho
    if (hay(2100)) {
      for (x = 0; x < W; x++) {
        var top = filaDe(2100) + Math.round(Math.sin(x * 0.09) * 3 + Math.sin(x * 0.031 + 1) * 4);
        pxa(x, top, nb[0], 1, 8, 0.93); pxa(x, top + 8, nb[1], 1, 2, 0.93); pxa(x, top + 10, nb[2], 1, 1, 0.8);
      }
    }
    // cirros altos
    for (i = 0; i < W / 6; i++) {
      var cx2 = Math.floor(r() * W), cy2 = entre(4300, 6900), cl = 18 + Math.floor(r() * 50);
      for (k = 0; k < cl; k++) pxa(cx2 + k, cy2 + Math.round(k * 0.08), nb[0], 1, 1, 0.45 * Math.sin(Math.PI * k / cl));
    }
    // Vía Láctea: una franja inclinada de polvo de estrellas (de noche cerca del suelo y siempre en el espacio)
    function viaLactea(base) {
      for (var j = 0; j < W * 9; j++) {
        var vx = Math.floor(r() * W), off = (r() + r() + r() - 1.5) * 14, vy = Math.round(base + (vx - W / 2) * 0.32 + off);
        pxa(vx, vy, r() < 0.8 ? "#ffffff" : "#ffe9c4", 1, 1, (0.18 + r() * 0.4) * (1 - Math.abs(off) / 22));
      }
      for (var h = 0; h < 70; h++) {
        var hx = Math.floor(r() * W), hy = Math.round(base + (hx - W / 2) * 0.32 + (r() - 0.5) * 16), hr = 4 + Math.floor(r() * 7), hc = ["#9b7bff", "#5ad1ff", "#ff8ad1"][h % 3];
        for (var yy = -hr; yy <= hr; yy++) for (var xx = -hr; xx <= hr; xx++) if (xx * xx + yy * yy < hr * hr && r() < 0.5) pxa(hx + xx, hy + yy, hc, 1, 1, 0.05);
      }
    }
    if (HORA.estrellas) viaLactea(filaDe(2700));
    if (hay(9200)) viaLactea(filaDe(9200));
    // constelaciones: líneas tenues entre estrellas brillantes (las estrellas titilan en la capa viva)
    var CONST = [
      [[0, 0], [7, 2], [13, 3], [19, 6], [21, 13], [30, 13], [31, 5]],          // cazo de la Osa Mayor
      [[0, 0], [6, 5], [12, 1], [18, 6], [24, 0]],                              // Casiopea
      [[4, 0], [14, 1], [7, 8], [9, 9], [11, 10], [3, 18], [15, 17]],          // Orión
      [[6, 0], [6, 16], [0, 7], [12, 8], [8, 11]],                              // Cruz del Sur
      [[0, 6], [5, 0], [11, 3], [16, 9], [11, 14], [5, 12]]                     // León (más o menos)
    ];
    var brillantes = [];
    function linea(x0, y0, x1, y1, col, al) {
      var n2 = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (var q = 0; q <= n2; q++) pxa(Math.round(x0 + (x1 - x0) * q / n2), Math.round(y0 + (y1 - y0) * q / n2), col, 1, 1, al);
    }
    function constelaciones(m0, m1, cuantas) {
      for (var j = 0; j < cuantas; j++) {
        var f = CONST[Math.floor(r() * CONST.length)], ox = 10 + Math.floor(r() * (W - 60)), oy = entre(m0, m1), esc3 = 1.4 + r() * 0.8;
        var pts = f.map(function (p) { return [ox + Math.round(p[0] * esc3), oy + Math.round(p[1] * esc3)]; });
        var lineas = f === CONST[2] ? [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] : f === CONST[3] ? [[0, 1], [2, 3]] : pts.map(function (p, q) { return [q, q + 1]; }).slice(0, -1);
        if (f === CONST[0]) lineas.push([3, 6]);
        if (f === CONST[4]) lineas.push([5, 0]);
        lineas.forEach(function (l) { linea(pts[l[0]][0], pts[l[0]][1], pts[l[1]][0], pts[l[1]][1], "#bcd0ff", 0.16); });
        pts.forEach(function (p) { px(p[0], p[1], "#ffffff"); brillantes.push(p); });
      }
    }
    if (HORA.estrellas) constelaciones(1100, 3800, Math.ceil(W / 160));
    if (hay(7600)) constelaciones(7600, Math.min(techo, 17000), Math.ceil(W / 70));
    // luna
    function bola(cx3, cy3, R, col, sombra) {
      for (var yy = -R; yy <= R; yy++) for (var xx = -R; xx <= R; xx++) {
        var dd = Math.sqrt(xx * xx + yy * yy);
        if (dd > R + 0.3) continue;
        px(cx3 + xx, cy3 + yy, dd > R - 1 ? "#1b1f3b" : xx + yy > R * 0.6 ? sombra : col);
      }
    }
    if (hay(11500)) {
      var lx = Math.floor(W * 0.72), ly = filaDe(11500);
      bola(lx, ly, 22, "#e6e2cf", "#b9b39b");
      [[-8, -6, 4], [6, 3, 5], [-3, 9, 3], [10, -9, 3], [-12, 5, 2]].forEach(function (cr) { bola(lx + cr[0], ly + cr[1], cr[2], "#c9c3aa", "#a9a38a"); });
    }
    // planeta con anillos y un planeta rojo
    if (hay(14500)) {
      var qx = Math.floor(W * 0.24), qy = filaDe(14500);
      for (x = -24; x <= 24; x++) { var ry = Math.round(5 * Math.sqrt(1 - (x * x) / 576)); px(qx + x, qy - ry, "#e7c98e"); }
      bola(qx, qy, 13, "#f0a35e", "#c47a3a");
      for (x = -24; x <= 24; x++) { var ry2 = Math.round(5 * Math.sqrt(1 - (x * x) / 576)); if (Math.abs(x) > 12 || ry2 > 0) px(qx + x, qy + ry2, "#e7c98e"); }
    }
    if (hay(16800)) bola(Math.floor(W * 0.8), filaDe(16800), 6, "#e8603f", "#b1432a");
    // nebulosas y galaxia
    for (i = 0; i < 46; i++) {
      var nm = 15000 + r() * 4600;
      if (!hay(nm)) continue;
      var nx = Math.floor(r() * W), ny = filaDe(nm), nr = 6 + Math.floor(r() * 14), ncol = ["#c86bff", "#ff6bb5", "#5ad1ff"][i % 3];
      for (y = -nr; y <= nr; y++) for (x = -nr; x <= nr; x++) if (x * x + y * y < nr * nr && r() < 0.6) pxa(nx + x, ny + y, ncol, 1, 1, 0.07);
    }
    if (hay(19000)) {
      var gx = Math.floor(W * 0.56), gy = filaDe(19000);
      for (k = 0; k < 700; k++) {
        var brazo = k % 2, ang = k * 0.012 * 3 + brazo * Math.PI, rad = k * 0.04;
        pxa(gx + Math.round(Math.cos(ang) * rad * 1.6), gy + Math.round(Math.sin(ang) * rad * 0.7), k % 5 ? "#e2d4ff" : "#ffffff", 1, 1, 0.75 - k / 1400);
      }
      pxa(gx - 1, gy - 1, "#fffbe0", 3, 3, 1);
    }

    // el suelo: colinas, árboles, casitas, campos y la plataforma de despegue
    for (x = 0; x < W; x++) {
      var h1 = Math.round(6 + Math.sin(x * 0.045) * 3 + Math.sin(x * 0.11 + 1) * 1.5);
      px(x, S0 - h1 - 3, tono("#8fd07c"), 1, h1 + 3);
      var h2 = Math.round(2 + Math.sin(x * 0.08 + 2) * 2 + Math.sin(x * 0.19) * 1);
      if (h2 > 0) px(x, S0 - h2, tono("#6cbf58"), 1, h2);
    }
    var CX = Math.floor(W / 2);
    for (i = 0; i < W / 26; i++) {
      x = 4 + Math.floor(r() * (W - 8));
      if (Math.abs(x - CX) < 16) continue;
      if (r() < 0.6) {
        y = S0 - 5 - Math.floor(r() * 3);
        px(x + 1, y + 3, tono("#6b4425"), 1, 3); px(x, y, tono("#3f8f3f"), 3, 3); px(x + 1, y - 1, tono("#3f8f3f")); px(x, y, tono("#5fae4d"));
      } else {
        y = S0 - 5;
        px(x, y, tono("#fff3df"), 5, 4); px(x - 1, y - 1, tono("#e8423f"), 7, 1); px(x, y - 2, tono("#e8423f"), 5, 1); px(x + 1, y - 3, tono("#c2352f"), 3, 1);
        px(x + 2, y + 2, tono("#6b4425"), 1, 2); px(x + 3, y + 1, tono("#8fd3ff"));
      }
    }
    for (y = S0; y < H; y++) {
      var fondo = y - S0;
      for (x = 0; x < W; x++) {
        var q2 = r();
        var base = fondo < 3 ? (q2 < 0.5 ? "#6cc24a" : "#5bb04a") : Math.floor((fondo + Math.floor(x / 37) * 3) / 6) % 2 ? "#4a9a3c" : "#55a843";
        if (fondo >= 3 && Math.floor(x / 37) % 5 === 2 && fondo > 8) base = Math.floor(fondo / 3) % 2 ? "#d9b54a" : "#c9a33e";
        px(x, y, tono(q2 < 0.1 ? Corgi.mezcla(base, "#1b1f3b", 0.12) : base));
      }
    }
    for (x = 0; x < W; x++) {
      if (r() < 0.3) px(x, S0 - 1, tono("#6cc24a"));
      if (r() < 0.04) { px(x, S0 - 2, tono(["#ffffff", "#ffcf3f", "#f28fb8"][Math.floor(r() * 3)])); px(x, S0 - 1, tono("#3f8a35")); }
    }
    px(CX - 11, S0 - 1, "#1b1f3b", 22, 1); px(CX - 10, S0, "#a8743f", 20, 2); px(CX - 10, S0 + 2, "#7a4a22", 20, 1);
    px(CX - 9, S0 + 3, "#5a3a1c", 1, 3); px(CX + 8, S0 + 3, "#5a3a1c", 1, 3);
    px(CX + 12, S0 - 9, "#5a3a1c", 1, 9); px(CX + 13, S0 - 9, "#e8423f", 4, 2); px(CX + 13, S0 - 7, "#ffffff", 3, 1);
    c.putImageData(img, 0, 0);
    VIVO.mundo = armarMundoVivo({ W: W, S0: S0, filaDe: filaDe, entre: entre, hay: hay, densidad: densidad, brillantes: brillantes,
      luna: hay(11500) ? [lx, ly, 22] : null, planeta: hay(14500) ? [qx, qy] : null,
      lunaBaja: HORA.astro === "luna" ? [Math.floor(W * 0.8), filaDe(1500), 4] : null });

    var t = "";
    for (i = 1; i * 1000 <= techoAlt(); i++) t += '<span class="tick" style="top:' + (sueloY() - i * 1000 * PXM) + 'px">' + i + " km</span>";
    ZONAS.forEach(function (z) {
      if (z[0] <= techoAlt() + 500) t += '<span class="zona" style="top:' + (sueloY() - z[0] * PXM - 34) + 'px">' + L(z[1], z[2]) + "</span>";
    });
    // la meta del modo Personalizado: una bandera a esa altura
    var meta = G && G.personal && G.personal.meta;
    if (meta && meta * 10 <= techoAlt()) t += '<span class="zona meta-zona" style="top:' + (sueloY() - meta * 10 * PXM - 34) + 'px">' + Corgi.icon("bandera", 22) + L("Meta", "Goal") + "</span>";
    $("ticks").innerHTML = t;
  }

  // ---------- Cielo vivo: lo que se mueve encima del cielo pintado ----------
  // Una capa transparente de baja resolución (cada punto = 4 px) que se redibuja ~30 veces por segundo.
  // En la partida va dentro del mundo y solo dibuja lo que está a la vista; en el inicio cubre la ventana.
  var VIVO = { mundo: null, inicio: null, fugaces: [], ult: 0, t0: performance.now() };
  var RGBA = {};
  function capaVivo(cv, W, H) {
    var k = cv._capa;
    if (!k || k.W !== W || k.H !== H) {
      cv.width = W; cv.height = H;
      var c = cv.getContext("2d"), img = c.createImageData(W, H);
      k = cv._capa = { W: W, H: H, c: c, img: img, d: new Uint32Array(img.data.buffer) };
    }
    k.d.fill(0);
    return k;
  }
  // un punto con transparencia; si ya había algo más opaco ahí, se queda lo de antes
  function punto(k, x, y, col, a) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= k.W || y >= k.H || a <= 0.02) return;
    var q = RGBA[col] || (RGBA[col] = rgb(col)), i = y * k.W + x, av = Math.min(255, Math.round(a * 255));
    if ((k.d[i] >>> 24) >= av) return;
    k.d[i] = ((av << 24) | (q[2] << 16) | (q[1] << 8) | q[0]) >>> 0;
  }
  function bloque(k, x, y, w, h, col, a) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) punto(k, x + i, y + j, col, a); }
  function nubeViva(k, a, b, w, al) {
    var nb = HORA.nube;
    bloque(k, a + 2, b, w - 4, 1, nb[0], al); bloque(k, a + 1, b + 1, w - 2, 1, nb[0], al); bloque(k, a, b + 2, w, 2, nb[0], al);
    bloque(k, a + 3, b - 1, Math.max(2, Math.floor(w / 3)), 1, nb[0], al); bloque(k, a + Math.floor(w / 2), b - 2, Math.max(2, Math.floor(w / 4)), 2, nb[0], al);
    bloque(k, a, b + 4, w, 1, nb[1], al); bloque(k, a + 1, b + 5, w - 2, 1, nb[2], al);
  }
  function globitoVivo(k, x, y, col, s) {
    MINI.forEach(function (fila, j) {
      for (var i = 0; i < fila.length; i++) {
        var ch = fila[i];
        if (ch !== ".") bloque(k, x + i * s, y + j * s, s, s, ch === "#" ? col : ch === "l" ? Corgi.mezcla(col, "#ffffff", 0.45) : ch === "r" ? "#5a4636" : "#8a5a33", 1);
      }
    });
  }
  function ciclo(x0, v, t, ancho) { var a = (x0 + v * t) % ancho; return a < 0 ? a + ancho : a; }
  // estrella que titila: casi siempre un punto; a ratos brilla y saca cuatro picos
  function titilar(k, x, y, t, ph, sp, grande) {
    var s = 0.5 + 0.5 * Math.sin(t * sp + ph), a = s * s * s;
    punto(k, x, y, "#ffffff", 0.35 + a * 0.65);
    if (a > 0.55) {
      var b = (a - 0.55) * 2.2;
      punto(k, x - 1, y, "#cfe0ff", b); punto(k, x + 1, y, "#cfe0ff", b); punto(k, x, y - 1, "#cfe0ff", b); punto(k, x, y + 1, "#cfe0ff", b);
      if (grande) { punto(k, x - 2, y, "#9fb8ff", b * 0.6); punto(k, x + 2, y, "#9fb8ff", b * 0.6); punto(k, x, y - 2, "#9fb8ff", b * 0.6); punto(k, x, y + 2, "#9fb8ff", b * 0.6); }
    }
  }
  function pajaros(k, x, y, n, t, ph, dir) {
    var ala = Math.floor(t * 7 + ph) % 2;
    for (var i = 0; i < n; i++) {
      var bx = x - dir * i * 5, by = y + Math.abs(i - 1) * 2 + Math.round(Math.sin(t * 2 + i + ph));
      var forma = ala ? [[-2, -1], [-1, 0], [1, 0], [2, -1]] : [[-2, 1], [-1, 0], [1, 0], [2, 1]];
      punto(k, bx, by, "#1b1f3b", 0.85);
      forma.forEach(function (p) { punto(k, bx + p[0], by + p[1], "#1b1f3b", 0.8); });
    }
  }
  function fugaz(k, f, t, oy) {
    var e = (t - f.t0) / f.vida;
    if (e > 1) return false;
    var hx = f.x + f.dx * e * f.vida, hy = f.y + f.dy * e * f.vida, op = e < 0.15 ? e / 0.15 : 1 - (e - 0.15) / 0.85;
    for (var i = 0; i < f.largo; i++) {
      var q = i / f.largo;
      punto(k, hx - f.dx / f.v * i, hy - f.dy / f.v * i - oy, i < 2 ? "#ffffff" : q < 0.5 ? "#e8f1ff" : "#9fb8ff", op * (1 - q));
    }
    punto(k, hx, hy - oy + 1, "#cfe0ff", op * 0.5); punto(k, hx, hy - oy - 1, "#cfe0ff", op * 0.5);
    return true;
  }
  function nuevaFugaz(W, y0, y1, t) {
    var dir = Math.random() < 0.5 ? 1 : -1, v = 90 + Math.random() * 90, ang = 0.35 + Math.random() * 0.35;
    return { x: Math.random() * W, y: y0 + Math.random() * (y1 - y0), dx: dir * v * Math.cos(ang), dy: v * Math.sin(ang), v: v,
      largo: 10 + Math.floor(Math.random() * 14), vida: 0.45 + Math.random() * 0.5, t0: t };
  }

  // Objetos vivos del cielo de la partida, en celdas del lienzo grande (se arman al pintarlo)
  function armarMundoVivo(o) {
    var r = seeded("vivo-" + momento()), W = o.W, i, M = { W: W, S0: o.S0, est: [], nubes: [], aves: [], globos: [], papalotes: [], aviones: [],
      sats: [], cometas: [], luces: [], auroras: [], extra: o };
    for (i = 0; i < W * o.S0 / 230; i++) {
      var y = Math.floor(r() * o.S0), m = (o.S0 - y) * PX / PXM;
      if (r() < o.densidad(m) * 0.9) M.est.push([Math.floor(r() * W), y, r() * 6.28, 0.6 + r() * 2.2, r() < 0.12]);
    }
    o.brillantes.forEach(function (p) { M.est.push([p[0], p[1], r() * 6.28, 0.8 + r() * 1.5, true]); });
    M.est.sort(function (a, b) { return a[1] - b[1]; });
    for (i = 0; i < W / 14; i++) M.nubes.push([r() * (W + 80), o.entre(400, 5200), 10 + Math.floor(r() * 22), (r() < 0.5 ? -1 : 1) * (0.6 + r() * 2.2), 0.75 + r() * 0.2]);
    if (!HORA.estrellas) for (i = 0; i < W / 45; i++) M.aves.push([r() * W, o.entre(200, 2800), 3 + Math.floor(r() * 4), (r() < 0.5 ? -1 : 1) * (5 + r() * 6), r() * 6]);
    var colores = ["#e8423f", "#4dabf7", "#ffd43b", "#69db7c", "#cc5de8", "#ff922b"];
    for (i = 0; i < W / 28; i++) M.globos.push([r() * W, o.entre(600, 4500), colores[i % colores.length], r() < 0.25 ? 2 : 1, r() * 6]);
    if (!HORA.estrellas) for (i = 0; i < W / 50; i++) M.papalotes.push([Math.floor(r() * W), o.entre(150, 800), colores[i % 4], r() * 6]);
    for (i = 0; i < Math.max(2, W / 130); i++) M.aviones.push([o.entre(3300, 5800), (r() < 0.5 ? -1 : 1) * (14 + r() * 10), r() * 400]);
    for (i = 0; i < W / 60; i++) if (o.hay(8000)) M.sats.push([r() * W, o.entre(8000, 11500), (r() < 0.5 ? -1 : 1) * (2 + r() * 4), r() * 6]);
    for (i = 0; i < 5; i++) if (o.hay(9000)) M.cometas.push([r() * W, o.entre(9000, 19500), (r() < 0.5 ? -1 : 1) * (1.5 + r() * 2.5), r() * 6]);
    if (HORA.estrellas) for (i = 0; i < W / 4; i++) M.luces.push([r() * W, o.S0 - 2 - Math.floor(r() * 28) + (r() < 0.5 ? Math.floor(r() * 40) : 0), r() * 6.28, 1 + r() * 2]);
    if (o.hay(6000)) M.auroras.push([o.filaDe(6200), 0, 1], [o.filaDe(6900), 2.1, 0.9]);
    if (HORA.estrellas) M.auroras.push([o.filaDe(3000), 4.2, 0.45]);
    M.ovni = o.hay(9600) ? o.filaDe(9600) : null;
    M.estacion = o.hay(10400) ? o.filaDe(10400) : null;
    M.astro = o.hay(13200) ? o.filaDe(13200) : null;
    return M;
  }

  function dibujarMundoVivo(t) {
    var M = VIVO.mundo, w = $("world"), cv = $("vivo");
    if (!M || !w || !cv) return;
    var tr = getComputedStyle(w).transform, ty = 0;
    if (tr && tr !== "none") ty = parseFloat(tr.split(",")[5]) || 0;
    var top = Math.floor(-ty / PX), H = Math.ceil(window.innerHeight / PX) + 2, bot = top + H, W = M.W, o = M.extra, i, a;
    cv.style.top = top * PX + "px"; cv.style.width = W * PX + "px"; cv.style.height = H * PX + "px"; cv.style.marginLeft = -(W * PX / 2) + "px";
    var k = capaVivo(cv, W, H);
    function ve(y, m) { return y > top - (m || 30) && y < bot + (m || 30); }

    // estrellas que titilan (la lista va ordenada por altura: se brinca lo que no se ve)
    for (i = 0; i < M.est.length; i++) {
      var s = M.est[i];
      if (s[1] < top) continue;
      if (s[1] >= bot) break;
      titilar(k, s[0], s[1] - top, t, s[2], s[3], s[4]);
    }
    // auroras que ondulan
    M.auroras.forEach(function (au) {
      if (!ve(au[0], 50)) return;
      for (var x = 0; x < W; x++) {
        var yc = au[0] + Math.sin(x * 0.045 + au[1] + t * 0.35) * 8 + Math.sin(x * 0.017 - t * 0.18) * 14 - top;
        var brillo = (0.55 + 0.45 * Math.sin(x * 0.08 - t * 1.3 + au[1])) * au[2];
        for (var h = 0; h < 24; h += 1) {
          var q = h / 24, al = (1 - q) * 0.42 * brillo * (0.7 + 0.3 * Math.sin(x * 0.31 + h * 0.5 + t * 3));
          punto(k, x, yc - h, q < 0.5 ? "#5dffb0" : q < 0.8 ? "#7fd8ff" : "#c86bff", al);
        }
      }
    });
    // luna con halo que respira
    [o.luna, o.lunaBaja].forEach(function (L) {
      if (!L || !ve(L[1], 60)) return;
      var pulso = 0.6 + 0.4 * Math.sin(t * 0.9);
      for (var rr = L[2] + 2; rr < L[2] + 10; rr++) {
        var al = 0.18 * pulso * (1 - (rr - L[2] - 2) / 8);
        for (var g = 0; g < 6.28; g += 1 / rr) punto(k, L[0] + Math.cos(g) * rr, L[1] - top + Math.sin(g) * rr, "#fff6d0", al);
      }
    });
    // planeta con su lunita que da vueltas
    if (o.planeta && ve(o.planeta[1], 40)) {
      var ang = t * 0.5, mx = o.planeta[0] + Math.cos(ang) * 30, my = o.planeta[1] + Math.sin(ang) * 8 - top;
      bloque(k, mx, my, 2, 2, Math.sin(ang) > 0 ? "#d9e2ea" : "#8f99a8", 1);
    }
    // nubes que pasan
    M.nubes.forEach(function (n) { if (ve(n[1])) nubeViva(k, Math.round(ciclo(n[0], n[3], t, W + 80) - 40), n[1] - top, n[2], n[4]); });
    // papalotes que se mecen
    M.papalotes.forEach(function (p) {
      if (!ve(p[1])) return;
      var x = p[0] + Math.round(Math.sin(t * 0.9 + p[3]) * 3), y = p[1] - top + Math.round(Math.sin(t * 1.4 + p[3]));
      punto(k, x + 1, y, p[2], 1); bloque(k, x, y + 1, 3, 1, p[2], 1); punto(k, x + 1, y + 2, p[2], 1); punto(k, x + 1, y + 1, "#ffffff", 1);
      for (var j = 0; j < 10; j++) punto(k, x + 1 + Math.sin(t * 3 + j * 0.8 + p[3]) * 1.6, y + 3 + j, "#1b1f3b", 0.6);
    });
    // globos que flotan
    M.globos.forEach(function (g) {
      if (!ve(g[1])) return;
      globitoVivo(k, Math.round(ciclo(g[0], 0.8 * (g[4] > 3 ? 1 : -1), t, W + 20) - 10), Math.round(g[1] - top + Math.sin(t * 0.6 + g[4]) * 3), g[2], g[3]);
    });
    // pájaros que aletean
    M.aves.forEach(function (b) { if (ve(b[1])) pajaros(k, ciclo(b[0], b[3], t, W + 60) - 30, b[1] - top, b[2], t, b[4], b[3] > 0 ? 1 : -1); });
    // aviones con estela
    M.aviones.forEach(function (p) {
      if (!ve(p[0], 10)) return;
      var dir = p[1] > 0 ? 1 : -1, x = Math.round(ciclo(p[2], p[1], t, W + 260) - 130), y = p[0] - top;
      if (dir < 0) x = W - x;
      for (var j = 0; j < 110; j++) { punto(k, x - dir * (8 + j), y + 1, "#ffffff", 0.55 * (1 - j / 110)); punto(k, x - dir * (8 + j), y + 2, "#ffffff", 0.4 * (1 - j / 110)); }
      bloque(k, x - 6, y, 12, 3, "#e9eef5", 1); bloque(k, x - 6, y + 3, 12, 1, "#b7c1cd", 1); bloque(k, x - 2, y + 2, 4, 3, "#b7c1cd", 1);
      bloque(k, x + (dir > 0 ? 5 : -7), y + 1, 2, 1, "#1b1f3b", 1); bloque(k, x - (dir > 0 ? 6 : -4), y - 2, 2, 2, "#e8423f", 1);
      if (Math.floor(t * 2) % 2) punto(k, x - dir * 6, y - 3, "#ff5a5a", 1);
    });
    // satélites con luz que parpadea
    M.sats.forEach(function (s) {
      if (!ve(s[1])) return;
      var x = Math.round(ciclo(s[0], s[2], t, W + 20) - 10), y = s[1] - top;
      bloque(k, x, y, 3, 2, "#c9d1d8", 1); bloque(k, x - 4, y, 3, 2, "#3b6fd8", 1); bloque(k, x + 4, y, 3, 2, "#3b6fd8", 1); bloque(k, x + 1, y - 2, 1, 2, "#c9d1d8", 1);
      if (Math.sin(t * 4 + s[3]) > 0.6) punto(k, x + 1, y - 3, "#ff5a5a", 1);
    });
    // estación espacial
    if (M.estacion != null && ve(M.estacion)) {
      var ex = Math.round(ciclo(W * 0.2, 3, t, W + 60) - 30), ey = M.estacion - top;
      bloque(k, ex - 10, ey, 21, 1, "#8f99a8", 1); bloque(k, ex - 2, ey - 2, 5, 5, "#e9eef5", 1); bloque(k, ex - 1, ey - 1, 3, 3, "#b7c1cd", 1);
      [-10, -7, 5, 8].forEach(function (d) { bloque(k, ex + d, ey - 4, 3, 9, "#2d58c4", 1); bloque(k, ex + d, ey - 4, 3, 1, "#7fb2ff", 1); });
      if (Math.floor(t * 1.5) % 2) { punto(k, ex - 11, ey, "#5dffb0", 1); punto(k, ex + 11, ey, "#ff5a5a", 1); }
    }
    // un ovni que pasea y a ratos baja su rayo
    if (M.ovni != null && ve(M.ovni, 40)) {
      var ux = Math.round(W / 2 + Math.sin(t * 0.25) * W * 0.36), uy = Math.round(M.ovni - top + Math.sin(t * 1.3) * 4);
      if (Math.sin(t * 0.45) > 0.55) for (var bj = 0; bj < 26; bj++) bloque(k, ux - 3 - Math.floor(bj / 4), uy + 3 + bj, 7 + Math.floor(bj / 2), 1, "#c8ff9a", 0.22 * (1 - bj / 26));
      bloque(k, ux - 3, uy - 3, 7, 3, "#9fe6f5", 0.9); bloque(k, ux - 2, uy - 4, 5, 1, "#9fe6f5", 0.9);
      bloque(k, ux - 7, uy, 15, 2, "#8f99a8", 1); bloque(k, ux - 5, uy + 2, 11, 1, "#5d6577", 1);
      for (var lu = 0; lu < 4; lu++) punto(k, ux - 6 + lu * 4, uy + 1, (Math.floor(t * 6) + lu) % 4 === 0 ? "#ffe066" : "#ff5a5a", 1);
    }
    // corgi astronauta que flota a la deriva
    if (M.astro != null && ve(M.astro, 30)) {
      var axx = Math.round(W * 0.33 + Math.sin(t * 0.15) * 30), ayy = Math.round(M.astro - top + Math.sin(t * 0.4) * 6);
      for (var cy = -4; cy <= 4; cy++) for (var cx = -4; cx <= 4; cx++) {
        var dd = cx * cx + cy * cy;
        if (dd <= 18) punto(k, axx + cx, ayy + cy, dd > 12 ? "#e9eef5" : dd > 6 ? "#9fe6f5" : "#e08a3c", 1);
      }
      punto(k, axx - 1, ayy - 1, "#1b1f3b", 1); punto(k, axx + 1, ayy - 1, "#1b1f3b", 1); punto(k, axx, ayy + 1, "#1b1f3b", 1);
      bloque(k, axx - 3, ayy + 5, 7, 5, "#e9eef5", 1); bloque(k, axx - 5 + Math.round(Math.sin(t) ), ayy + 6, 2, 2, "#e9eef5", 1); bloque(k, axx + 4, ayy + 6 - Math.round(Math.sin(t)), 2, 2, "#e9eef5", 1);
      bloque(k, axx - 2, ayy + 10, 2, 2, "#e9eef5", 1); bloque(k, axx + 1, ayy + 10, 2, 2, "#e9eef5", 1); punto(k, axx + 3, ayy - 4, "#ffe066", Math.sin(t * 3) > 0 ? 1 : 0.3);
    }
    // cometas con cola brillante
    M.cometas.forEach(function (c) {
      if (!ve(c[1], 40)) return;
      var x = ciclo(c[0], c[2], t, W + 80) - 40, y = c[1] - top + Math.sin(t * 0.2 + c[3]) * 3, dir = c[2] > 0 ? 1 : -1;
      for (var j = 0; j < 34; j++) { var q = j / 34; punto(k, x - dir * j, y - j * 0.35, q < 0.3 ? "#e8fbff" : "#7fdcf2", 0.85 * (1 - q)); punto(k, x - dir * j, y - j * 0.35 + 1, "#7fdcf2", 0.4 * (1 - q)); }
      bloque(k, x - 1, y - 1, 3, 3, "#ffffff", 1);
    });
    // luciérnagas sobre el pasto, de noche
    M.luces.forEach(function (l) {
      if (!ve(l[1])) return;
      var b2 = Math.max(0, Math.sin(t * l[3] + l[2])), al = b2 * b2 * b2 * b2;
      var x = l[0] + Math.sin(t * 0.7 + l[2]) * 2, y = l[1] - top + Math.cos(t * 0.5 + l[2]) * 2;
      punto(k, x, y, "#e6ff7a", al); if (al > 0.5) { punto(k, x + 1, y, "#b8ff4a", al * 0.4); punto(k, x - 1, y, "#b8ff4a", al * 0.4); }
    });
    // estrellas fugaces: más seguido de noche y en el espacio
    var mArriba = (o.S0 - top) * PX / PXM, dens = o.densidad(Math.max(0, mArriba - 300));
    if (dens > 0.15 && Math.random() < (0.25 + 1.4 * dens) * 0.033) VIVO.fugaces.push(nuevaFugaz(W, top, top + H * 0.55, t));
    VIVO.fugaces = VIVO.fugaces.filter(function (f) { return fugaz(k, f, t, top); });
    k.c.putImageData(k.img, 0, 0);
  }

  // Fondo del inicio: nubes que pasan, globos que suben, pájaros y, de noche, estrellas, fugaces y luciérnagas
  // Tamaño de las capas fijas del fondo (100vw × 100vh). En el iPhone no coincide con innerHeight, que cambia
  // al moverse la barra del navegador: si se dibujara con innerHeight, el cielo se estiraría y se rearmaría al hacer scroll.
  function tamFondo() {
    var ids = ["cieloFijo", "cieloVivo", "fondoCat"];
    for (var i = 0; i < ids.length; i++) { var c = $(ids[i]); if (c && c.clientHeight) return { w: c.clientWidth, h: c.clientHeight }; }
    return { w: window.innerWidth, h: window.innerHeight };
  }
  function armarInicioVivo() {
    var tf = tamFondo(), W = Math.ceil(tf.w / PX) + 1, H = Math.ceil(tf.h / PX) + 1, r = seeded("vivo-inicio-" + momento()), i;
    var V = { W: W, H: H, nubes: [], globos: [], aves: [], est: [], luces: [] };
    var colores = ["#e8423f", "#4dabf7", "#ffd43b", "#69db7c", "#cc5de8", "#ff922b"];
    for (i = 0; i < W * H / 2600; i++) V.nubes.push([r() * (W + 80), 4 + r() * (H - 30), 10 + Math.floor(r() * 18), (r() < 0.5 ? -1 : 1) * (0.8 + r() * 2.5), HORA.estrellas ? 0.6 : 0.9]);
    for (i = 0; i < W / 45; i++) V.globos.push([r() * W, r() * (H + 40), colores[i % colores.length], r() < 0.3 ? 2 : 1, 1.5 + r() * 3, r() * 6]);
    if (!HORA.estrellas) for (i = 0; i < W / 70; i++) V.aves.push([r() * W, 10 + r() * (H * 0.5), 3 + Math.floor(r() * 3), (r() < 0.5 ? -1 : 1) * (5 + r() * 6), r() * 6]);
    if (HORA.estrellas) {
      for (i = 0; i < W * H / 150; i++) V.est.push([Math.floor(r() * W), Math.floor(r() * (H - 24)), r() * 6.28, 0.6 + r() * 2.2, r() < 0.1]);
      for (i = 0; i < W / 6; i++) V.luces.push([r() * W, H - 4 - Math.floor(r() * 14), r() * 6.28, 1 + r() * 2]);
    }
    return V;
  }
  function dibujarInicioVivo(t) {
    var cv = $("cieloVivo");
    if (!cv) return;
    var V = VIVO.inicio;
    var tf = tamFondo();
    if (!V || V.W !== Math.ceil(tf.w / PX) + 1 || V.H !== Math.ceil(tf.h / PX) + 1) V = VIVO.inicio = armarInicioVivo();
    var k = capaVivo(cv, V.W, V.H);
    V.est.forEach(function (s) { titilar(k, s[0], s[1], t, s[2], s[3], s[4]); });
    if (HORA.astro === "luna") {
      var ast = lugarAstro(V.W, V.H - 12, 14), pulso = 0.6 + 0.4 * Math.sin(t * 0.9);
      for (var rr = 7; rr < 15; rr++) for (var g = 0; g < 6.28; g += 1 / rr) punto(k, ast[0] + Math.cos(g) * rr, ast[1] + 2 + Math.sin(g) * rr, "#fff6d0", 0.17 * pulso * (1 - (rr - 7) / 8));
    }
    V.nubes.forEach(function (n) { nubeViva(k, Math.round(ciclo(n[0], n[3], t, V.W + 80) - 40), Math.round(n[1]), n[2], n[4]); });
    V.globos.forEach(function (g) {
      var y = V.H + 20 - ciclo(g[1], g[4], t, V.H + 50), x = g[0] + Math.sin(t * 0.5 + g[5]) * 4;
      globitoVivo(k, Math.round(x), Math.round(y), g[2], g[3]);
    });
    V.aves.forEach(function (b) { pajaros(k, ciclo(b[0], b[3], t, V.W + 60) - 30, b[1], b[2], t, b[4], b[3] > 0 ? 1 : -1); });
    V.luces.forEach(function (l) {
      var b2 = Math.max(0, Math.sin(t * l[3] + l[2])), al = b2 * b2 * b2 * b2;
      punto(k, l[0] + Math.sin(t * 0.7 + l[2]) * 2, l[1] + Math.cos(t * 0.5 + l[2]) * 2, "#e6ff7a", al);
    });
    if (HORA.estrellas && Math.random() < 0.9 * 0.033) VIVO.fugaces.push(nuevaFugaz(V.W, 0, V.H * 0.5, t));
    VIVO.fugaces = VIVO.fugaces.filter(function (f) { return fugaz(k, f, t, 0); });
    k.c.putImageData(k.img, 0, 0);
  }
  // Fondo de la categoría que se está viendo en el menú o en los resultados.
  var FONDO = { cat: null, t0: 0, hasta: 0 };
  function dibujarFondoCat(t) {
    var cv = $("fondoCat");
    if (!cv) return false;
    var resultado = $("resultado");
    var sel = resultado ? resultado.dataset.cat : (!reduce && $("carrusel") ? catSel() : null);
    var quiero = sel && window.Viajes && Viajes.tiene(sel) ? sel : null;
    if (quiero !== FONDO.cat) {
      if (cv.classList.contains("on")) { cv.classList.remove("on"); FONDO.hasta = t + 0.35; }
      if (reduce || t >= FONDO.hasta) { FONDO.cat = quiero; FONDO.t0 = t; if (quiero) cv.classList.add("on"); }
    }
    if (!FONDO.cat) return false;
    var tf = tamFondo(), W = Math.ceil(tf.w / PX), H = Math.ceil(tf.h / PX);
    var geo = FONDO.cat === "geografia", S = Math.round(H * (geo ? 0.55 : 0.62));
    Viajes.dibujar(FONDO.cat, cv, { W: W, H: H, S: S, vx: Math.round(W * (geo ? 0.5 : 0.3)), m: (t - FONDO.t0) * 28 + (geo ? 300 : 120), t: t, hora: HORA,
      noche: HORA === HORAS.noche, tarde: HORA === HORAS.atardecer, tono: tono, veh: null });
    return cv.classList.contains("on") && t > FONDO.t0 + 0.4;
  }
  function animarCielo(now) {
    requestAnimationFrame(animarCielo);
    if (document.hidden || now - VIVO.ult < (G && G.viaje && VJ.ms ? 15 : 33)) return;
    VIVO.ult = now;
    var t = (now - VIVO.t0) / 1000;
    try {
      if (G && $("viaje")) dibujarViaje(t);
      else if (G && $("vivo")) dibujarMundoVivo(t);
      else if (!G) { if (!dibujarFondoCat(t)) dibujarInicioVivo(t); }
    } catch (e) { /* si algo falla, el cielo queda quieto */ }
  }

  // ---------- Efectos de la subida ----------
  function quitar(el, ms) { setTimeout(function () { el.remove(); }, ms); }
  // humo o arcoíris que deja el globo por donde pasa
  function estela(desde, hasta, n0, ms, tier) {
    if (reduce) return;
    if (G.viaje) return estelaViaje(desde, hasta, ms, tier);
    var w = $("world"), x0 = derivaHasta(n0), x1 = derivaHasta(n0 + 1);
    var y0 = flyTop(desde) + FLY_H - 14, y1 = flyTop(hasta) + FLY_H - 14, n = 8 + tier * 4;
    var cols = tier >= 4 ? ["#ff5a5a", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#9775fa"]
      : tier >= 3 ? ["#ffffff", "#e8fbff", "#ffe9a8"] : ["#ffffff", "#e6eef8"];
    for (var i = 0; i < n; i++) {
      var p = i / n, avance = suave(p);
      var s = document.createElement("i");
      s.className = "humo" + (tier >= 5 ? " oro" : "");
      s.style.left = "calc(50% + " + Math.round(x0 + (x1 - x0) * avance + (Math.random() - 0.5) * 18) + "px)";
      s.style.top = Math.round(y0 + (y1 - y0) * avance) + "px";
      s.style.background = cols[i % cols.length];
      s.style.setProperty("--t", Math.round(6 + Math.random() * 6 + tier) + "px");
      s.style.animationDelay = Math.round(p * ms) + "ms";
      w.appendChild(s);
      quitar(s, p * ms + 1900);
    }
  }
  // rayas de viento que pasan hacia abajo: se siente la velocidad
  function viento(tier, ms) {
    if (reduce || tier < 2) return;
    var cap = $("efectos"), n = (tier - 1) * (chico() ? 3 : 5);
    for (var i = 0; i < n; i++) {
      var l = document.createElement("i");
      l.className = "linea" + (tier >= 5 ? " oro" : "");
      // en los viajes las rayas pasan de lado
      l.style[G.viaje ? "top" : "left"] = (3 + Math.random() * 94) + "%";
      l.style[G.viaje ? "width" : "height"] = Math.round(40 + Math.random() * 90 + tier * 14) + "px";
      l.style.animationDuration = Math.round(420 + Math.random() * 360 - tier * 40) + "ms";
      l.style.animationDelay = Math.round(Math.random() * ms * 0.62) + "ms";
      cap.appendChild(l);
      quitar(l, ms + 1000);
    }
  }
  // El efecto va con la montura, incluso cuando se mueve la cámara o cambia el tamaño de la pantalla.
  function reaccionRespuesta(tipo, tier) {
    var fl = $("flyer"), previo = fl.querySelector(".respuesta-efecto");
    if (previo) previo.remove();
    if (!tipo) {
      $("efectos").textContent = "";
      var restos = document.querySelectorAll("#flyer .rayos, #world .humo");
      for (var z = 0; z < restos.length; z++) restos[z].remove();
    }
    if (tipo && fl.classList.contains(tipo)) { fl.className = "flyer"; void fl.offsetWidth; }
    fl.className = tipo ? "flyer " + tipo + (tipo === "up" ? " t" + tier : "") : "flyer";
    if (!tipo || reduce) return;
    var salida = tipo === "up", llegada = tipo === "cheer", premio = salida || llegada;
    var fuerza = premio ? 0.85 + tier * 0.14 : 1;
    fl.style.setProperty("--fuerza", fuerza);
    var efecto = document.createElement("div"), n = premio ? (llegada ? 8 : 6) + tier * 2 : 4;
    efecto.className = "respuesta-efecto" + (premio && tier >= 4 ? " premio-raro" : "");
    efecto.setAttribute("aria-hidden", "true");
    // La salida abre un abanico por detrás. Al llegar, el premio dispersa las chispas alrededor.
    var escala = chico() ? 0.72 : 1, abanico = salida ? Math.PI * 0.95 : Math.PI * 2;
    var rumbo = salida ? (G.viaje ? Math.PI : Math.PI / 2) : 0;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("i");
      var ang = rumbo + ((i + Math.random()) / n - 0.5) * abanico;
      var dist = (premio ? 35 + Math.random() * 42 : 17 + Math.random() * 15) * escala * fuerza;
      s.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
      s.style.setProperty("--dy", Math.round(Math.sin(ang) * dist * 0.75) + "px");
      s.style.setProperty("--lado", (premio ? 4 + (i % 4) * 2 : 4) + "px");
      s.style.setProperty("--giro", ang + "rad");
      s.style.animationDelay = i % 4 * 34 + "ms";
      efecto.appendChild(s);
    }
    fl.appendChild(efecto);
    quitar(efecto, 1150);
  }

  // ---------- partida ----------
  function start(cat, mode, fecha, P, consigna) {
    var party = !consigna && !!save.party, t = fecha || fechaDiario(party), clave = claveGuardado(cat);
    var diarios = diarioDe(party), d = diarios[clave], deck, resume = null;
    if (mode === "diario") {
      deck = dailyDeck(cat, t);
      if (d && d.date === t) {
        if (d.done) { return results({ cat: cat, mode: mode, party: party, results: d.results, score: d.score, stored: true, fecha: t }); }
        resume = d;
      } else {
        diarios[clave] = { date: t, results: [], score: 0, done: false };
        persist();
      }
    } else if (consigna) {
      deck = [consigna];
    } else if (P) {
      deck = mazoPersonal(P, P.n || 1e9);
    } else {
      deck = bolsa(cat, MODES[mode].finite ? RUN : 1, party);
      if (MODES[mode].finite) deck = deck.slice(0, RUN);
    }
    G = {
      cat: cat, mode: mode, party: party, deck: deck, idx: 0, results: [], score: 0, shown: 0,
      clock: tiempoContra(party), phase: "ask", last: performance.now(), semilla: Math.random().toString(36).slice(2), x: 0, personal: P || null
    };
    if (resume) { G.results = resume.results.slice(); G.score = resume.score; G.shown = G.score; G.idx = G.results.length; }
    if (G.idx >= deck.length && MODES[mode].finite) return finish();
    renderGame();
    stopTimer();
    if (mode !== "practica") timer = setInterval(tick, 100);
  }

  var PXM = 0.5, SUELO = 380, TECHO = 640, FLY_W = 120, FLY_H = 200;
  // En el celular todo es más chico: el globo, cuánto se corre a los lados y dónde salen los hallazgos
  function chico() { return window.innerWidth < 700; }
  function medirFlyer() { FLY_W = chico() ? 84 : 120; FLY_H = Math.round(FLY_W * 80 / 48); }
  function derivaMax() { return Math.max(20, Math.min(170, window.innerWidth / 2 - FLY_W / 2 - 50)); }
  function techoAlt() { return MODES[G.mode].finite && G.mode !== "ronda" ? FULL : 20000; }
  function altPx(pts) { return Math.min(pts * 10, techoAlt()) * PXM; }
  function mundoAlto() { return TECHO + techoAlt() * PXM + SUELO; }
  function sueloY() { return mundoAlto() - SUELO; }
  function flyTop(pts) { return sueloY() - altPx(pts) - FLY_H + 12; }
  // Después de cada consigna el viento corre el globo un poco a un lado: así no sube en línea recta.
  function derivaHasta(n) {
    var x = 0, rr = seeded("deriva-" + G.semilla);
    var tope = derivaMax(), paso = tope * 1.35;
    for (var i = 0; i < n; i++) x = Math.max(-tope, Math.min(tope, x + (rr() - 0.5) * paso));
    return x;
  }
  // La cámara deja ver el suelo al principio y luego sigue al globo, que queda arriba de la caja de la consigna.
  function camara(pts) {
    var vh = window.innerHeight;
    // el suelo queda justo encima de la caja de la consigna y el globo debajo de la barra de arriba
    var ask = document.querySelector(".ask"), hud = document.querySelector(".hud");
    // El panel tiene margen inferior y la canasta cuelga 12 px por debajo del suelo.
    var reserva = Math.min(chico() ? 230 : 285, vh * .4);
    var abajo = ask ? Math.max(reserva, ask.offsetHeight + (chico() ? 38 : 48)) : reserva;
    var arriba = hud ? hud.getBoundingClientRect().bottom + 12 : Math.min(150, vh * 0.2);
    return Math.round(Math.max(vh - abajo - sueloY(), arriba - flyTop(pts)));
  }
  function colocar(pts, ms) {
    var fl = $("flyer"), w = $("world");
    if (!fl) return;
    if (G.viaje) return colocarViaje(pts, ms);
    var x = derivaHasta(G.results.length);
    // La misma curva que suave() evita que la cámara pierda al globo en los saltos largos.
    var curva = ms + "ms cubic-bezier(.33333,0,.66667,1)";
    fl.style.transition = ms ? "top " + curva + ", left " + curva : "none";
    w.style.transition = ms ? "transform " + curva : "none";
    fl.style.top = flyTop(pts) + "px";
    fl.style.left = "calc(50% + " + Math.round(x - FLY_W / 2) + "px)";
    w.style.transform = "translateY(" + camara(pts) + "px)";
    G.x = x;
  }
  // ---------- Viajes (Geografía, Deportes, Cine, Historia y Pokémon): el mundo pasa de lado ----------
  // El lienzo #viaje se redibuja en cada cuadro desde la posición de la cámara (en metros); el vehículo se queda quieto.
  // #world solo lleva las etiquetas de las zonas y lo atrapado, y se corre de lado junto con el lienzo.
  var VJ = { m: 0, desde: 0, hasta: 0, t0: 0, ms: 0, S: 100, S0: 100, dy: 0, vx: 80, arriba: 0, hud: 80, hechas: -1, zonas: [] };
  function vjPx(m) { return Math.round(m * Viajes.CPM * 2) / 2 * PX; }
  // fila del suelo: justo encima de la caja de la consigna (que cambia de alto con cada consigna y al mostrar el resultado)
  function sueloViaje() {
    var T = Viajes.tema(G.cat), ask = document.querySelector(".ask");
    var top = ask ? ask.getBoundingClientRect().top : window.innerHeight - 250;
    // En Cine, reserva el borde inferior de las ruedas al aparecer el resultado.
    if (G.cat === "cine") top -= chico() ? 6 : 20;
    // Historia reserva sitio para el selector de año y la ficha de resultado.
    if (G.cat === "historia") top = Math.min(top, window.innerHeight - Math.min(chico() ? 270 : 320, window.innerHeight * .45));
    return Math.round((top - 34 - (T.subir ? T.subir[chico() ? 1 : 0] : 0)) / PX);
  }
  function prepararViaje() {
    var T = Viajes.tema(G.cat), cv = $("viaje"), fl = $("flyer");
    if (!cv || !fl) return;
    var W = Math.ceil(window.innerWidth / PX), H = Math.ceil(window.innerHeight / PX);
    cv.style.width = W * PX + "px"; cv.style.height = H * PX + "px";
    var hud = document.querySelector(".hud");
    VJ.hud = hud ? Math.round(hud.getBoundingClientRect().bottom + 8) : 80;
    var epocas = $("epocasHistoria");
    if (epocas) epocas.style.top = VJ.hud + "px";
    VJ.S = VJ.S0 = sueloViaje(); VJ.dy = 0;
    VJ.vx = Math.round(window.innerWidth * (chico() ? 0.28 : 0.3) / PX);
    // el vehículo: centrado en la columna vx, con la parte de abajo a "alto" px del suelo
    var tipo = viajeroDe(G.cat);
    var dib = Corgi.viajeros[tipo], esc = T.escala[chico() ? 1 : 0], w = dib.w * esc, h = Math.round(w * dib.h / dib.w);
    fl.firstChild.innerHTML = Corgi.viajero(corgiDe(), tipo, w);
    VJ.arriba = Math.max(VJ.hud + 40, VJ.S * PX - (dib.alto || T.alto)[chico() ? 1 : 0] - h);
    fl.style.width = w + "px"; fl.style.left = Math.round(VJ.vx * PX - w / 2) + "px"; fl.style.top = VJ.arriba + "px";
    // dónde quedó el vehículo, en puntos del lienzo (para su sombra y sus faros)
    VJ.veh = { x: Math.round(VJ.vx * PX - w / 2) / PX, y0: VJ.arriba / PX, y: VJ.arriba / PX, u: esc / PX, w: dib.w, h: dib.h, faro: dib.faro, cola: dib.cola };
    // lo atrapado se vuelve a acomodar (cambia con el tamaño de la pantalla)
    $("relics").innerHTML = "";
    G.results.forEach(function (r, i) {
      if (r.tier >= 0 && (G.phase !== "dig" || i < G.results.length - 1)) relic(r.tier, cumul(i + 1), i);
    });
    VJ.hechas = -1;
    zonasViaje();
    dibujarViaje(0);
  }
  // nombres de las maravillas, deportes, barrios o regiones; se agregan más conforme se avanza (Sin final no tiene tope)
  function zonasViaje() {
    var T = Viajes.tema(G.cat), tope = Math.max(VJ.hasta, VJ.m) + 4000;
    if (!T.zonas) return;
    if (VJ.hechas >= tope - 2500) return;
    VJ.hechas = tope;
    var top = Math.max(VJ.hud, VJ.S0 * PX - 230), h = "";
    VJ.zonas = T.zonas(tope);
    // la meta del modo Personalizado: una bandera en el camino
    if (G.personal && G.personal.meta) VJ.zonas = VJ.zonas.concat([[G.personal.meta * 10, "Meta", "Goal", 1]]);
    VJ.zonas.forEach(function (z) {
      h += '<span class="zona' + (T.centro ? " centro" : "") + (z[3] ? " meta-zona" : "") + '" style="left:' + (VJ.vx * PX + vjPx(z[0])) + "px;top:" + (T.centro ? VJ.S0 * PX + 10 : top) + 'px">' +
        (z[3] ? Corgi.icon("bandera", 22) : "") + esc(L(z[1], z[2])) + "</span>";
    });
    $("ticks").innerHTML = h;
  }
  function colocarViaje(pts, ms) {
    VJ.desde = VJ.m; VJ.hasta = pts * 10;
    VJ.t0 = performance.now(); VJ.ms = reduce ? 0 : ms;
    if (!VJ.ms) VJ.m = VJ.hasta;
    zonasViaje();
    if (!VJ.ms || reduce) dibujarViaje(0);
  }
  function suave(f) { return f * f * (3 - 2 * f); }
  function rotularViaje(T) {
    var rotulos = T.rotulos(VJ.m), el = $("epocasHistoria").children;
    for (var j = 0; j < 2; j++) {
      var opacidad = j ? rotulos[2] : 1 - rotulos[2];
      var n = L(rotulos[j][0], rotulos[j][1]);
      if (el[j].textContent !== n) el[j].textContent = n;
      el[j].style.opacity = opacidad;
      el[j].hidden = opacidad < 0.03;
    }
  }
  function dibujarViaje(t) {
    var cv = $("viaje");
    if (!cv) return;
    if (VJ.ms) {
      var f = Math.max(0, Math.min(1, (performance.now() - VJ.t0) / VJ.ms));
      VJ.m = VJ.desde + (VJ.hasta - VJ.desde) * suave(f);
      if (f >= 1) VJ.ms = 0;
    }
    var T = Viajes.tema(G.cat), W = Math.ceil(window.innerWidth / PX), H = Math.ceil(window.innerHeight / PX);
    // el suelo se acomoda poco a poco si la caja de la consigna cambió de alto (de golpe si no hay animación)
    // Al quitar el selector de año para avanzar, ni la carretera ni el coche saltan.
    var meta = G.cat === "historia" && G.phase === "dig" ? VJ.S : sueloViaje();
    if (meta !== VJ.S) VJ.S += reduce || !t ? meta - VJ.S : (meta > VJ.S ? 1 : -1) * Math.max(1, Math.round(Math.abs(meta - VJ.S) * 0.25));
    var dy = (VJ.S - VJ.S0) * PX;
    if (dy !== VJ.dy) { VJ.dy = dy; $("flyer").style.top = (VJ.arriba + dy) + "px"; }
    if (VJ.veh) VJ.veh.y = VJ.veh.y0 + dy / PX;
    Viajes.dibujar(G.cat, cv, { W: W, H: H, S: VJ.S, vx: VJ.vx, m: VJ.m, t: t, hora: HORA, noche: HORA === HORAS.noche,
      tarde: HORA === HORAS.atardecer, tono: tono, veh: VJ.veh });
    $("world").style.transform = "translate(" + -vjPx(VJ.m) + "px, " + dy + "px)";
    if (T.rotulos) rotularViaje(T);
    // en Geografía el planeta es redondo: los nombres bajan con la curva
    if (T.curva) {
      var spans = $("ticks").children;
      for (var i = 0; i < spans.length && i < VJ.zonas.length; i++) {
        var dx = (VJ.zonas[i][0] - VJ.m) * Viajes.CPM;
        if (Math.abs(dx) * PX > window.innerWidth * 1.5) continue;
        spans[i].style.top = Math.round((VJ.S0 + T.curva(W, dx)) * PX + 10) + "px";
      }
    }
  }
  // polvo (o la estela del avión) que queda en el camino por donde pasó
  function estelaViaje(desde, hasta, ms, tier) {
    var w = $("world"), fl = $("flyer"), fw = fl.offsetWidth, fh = fl.offsetHeight, n = 6 + tier * 3, aire = G.cat === "geografia";
    var m0 = desde * 10, m1 = hasta * 10;
    var cols = tier >= 4 ? ["#ff5a5a", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#9775fa"] : null;
    for (var i = 0; i < n; i++) {
      var p = (i + 0.5) / n, m = m0 + (m1 - m0) * suave(p);
      var s = document.createElement("i");
      s.className = "humo" + (tier >= 5 ? " oro" : "");
      s.style.left = Math.round(VJ.vx * PX + vjPx(m) - fw * 0.42 + (Math.random() - 0.5) * 10) + "px";
      s.style.top = Math.round(VJ.arriba + (aire ? fh * 0.55 : fh - 14) + (Math.random() - 0.5) * 10) + "px";
      if (cols) s.style.background = cols[i % cols.length];
      s.style.setProperty("--t", Math.round(8 + Math.random() * 8 + tier * 2) + "px");
      s.style.animationDelay = Math.round(p * ms) + "ms";
      w.appendChild(s);
      quitar(s, p * ms + 2100);
    }
  }
  function cumul(n) {
    var s = 0;
    for (var i = 0; i < n; i++) s += G.results[i].pts;
    return s;
  }

  function renderGame() {
    medirFlyer();
    var c = CC.cats[G.cat], fin = MODES[G.mode].finite, practica = G.mode === "practica";
    G.viaje = !!(window.Viajes && Viajes.tiene(G.cat));
    show(
      (G.viaje
        ? '<div class="scene viaje" id="scene"><canvas id="viaje"></canvas><div class="world" id="world"><div id="ticks"></div><div id="relics"></div></div>' +
          '<div class="flyer" id="flyer"><div class="sway"></div>' + estelaDe(G.cat) + '<div class="found" id="found"></div></div><div class="efectos" id="efectos"></div>' +
          (Viajes.tema(G.cat).rotulos ? '<div id="epocasHistoria" class="epocas-historia"><span hidden></span><span hidden></span></div>' : "") + "</div>"
        : '<div class="scene" id="scene"><div class="world" id="world"><canvas id="strata"></canvas><canvas id="vivo" class="vivo"></canvas>' +
          '<div id="ticks"></div><div id="relics"></div>' +
          '<div class="flyer" id="flyer"><div class="sway">' + Corgi.flyer(corgiDe(), save.vehiculo, FLY_W) + "</div>" + estelaDe(G.cat) +
          '<div class="found" id="found"></div></div></div><div class="efectos" id="efectos"></div></div>') +
      '<header class="hud"><div class="hud-izq"><button class="btn ghost" data-go="quit">' + (fin ? L("Salir", "Quit") : L("Retirarse", "Retire")) +
      '</button><button class="btn ghost small" data-go="ajustes" title="' + L("Ajustes", "Settings") + '" aria-label="' + L("Ajustes", "Settings") +
      '">' + engrane(18) + "</button>" +
      (practica ? "" : juntaRespuestas() ? '<button class="btn small party-listo" data-go="party-listo" hidden>' + L("¡Listo!", "Ready!") + "</button>"
        : '<button class="btn ghost small pasar" data-go="skip">' + L("Pasar", "Skip") +
          (G.mode === "contra" ? '<span class="pasar-pen"> (-' + SKIP_PEN + " s)</span>" : "") + "</button>") + "</div>" +
      '<div class="trailbox"><div class="hud-title" style="--c:' + (G.personal ? PERS_COLOR : c.color) + '">' + (G.personal
        ? catIcon("personal", 16) + esc(cn("personal")) + " · " + mn(G.mode) + (G.personal.n ? ' <span id="hudCont"></span>' : "")
        : catIcon(G.cat, 16) + esc(cn(G.cat)) + " · " + mn(G.mode)) +
      '</div><div class="trail" id="trail"></div>' + (G.personal && G.personal.meta
        ? '<div class="meta-barra" id="metaBarra">' + Corgi.icon("bandera", 14) + '<span class="meta-riel"><i id="metaFill"></i></span><span id="metaTxt"></span></div>' : "") +
      "</div>" +
      '<div class="depth"><b id="dnum">0 m</b><span id="dpts">0 pts</span></div></header>' +
      // arriba de la consigna: cuál va y el reloj en grande; debajo, la barra del tiempo
      '<section class="ask">' + (practica ? "" : '<div class="timer"><div class="ask-cab"><span class="ask-num" id="askNum"></span>' +
        '<b class="timer-txt" id="ttxt"></b></div><div class="timer-riel"><div class="timer-fill" id="tfill"></div></div></div>') +
      '<div class="q" id="q"></div><div id="zone"></div></section>',
      true
    );
    $("scene").setAttribute("data-categoria", G.cat);
    document.body.classList.add("jugando");
    if (G.viaje) VJ.m = VJ.hasta = G.score * 10, VJ.ms = 0;
    else {
      paintWorld();
      G.results.forEach(function (r, i) { if (r.tier >= 0) relic(r.tier, cumul(i + 1), i); });
    }
    drawDepth(G.score); ask();
    // el suelo del viaje queda justo encima de la caja de la consigna, que ya tiene su alto de verdad
    if (G.viaje) prepararViaje();
  }

  function dot(r, fresh) {
    return '<i class="dot done ' + (fresh ? "fresh " : "") + (r.tier < 0 ? "t-x" : "t-" + r.tier) + '" title="' +
      esc((r.ans ? an(r.ans, null, r.q) : L("Sin respuesta", "No answer")) + " — " + (r.tier < 0 ? L("nada", "nothing") : tn(r.tier)) + " — " + qt(r.q)) + '">' +
      (r.tier < 0 ? "0" : r.pts) + "</i>";
  }
  function drawTrail() {
    var el = $("trail"), h = "", i;
    if (!el) return;
    if (G.personal && G.personal.n && $("hudCont")) $("hudCont").textContent = Math.min(G.idx + 1, G.personal.n) + "/" + G.personal.n;
    if (MODES[G.mode].finite && G.mode !== "ronda") {
      for (i = 0; i < G.deck.length; i++) {
        h += G.results[i] ? dot(G.results[i], G.phase === "dig" && i === G.results.length - 1) : '<i class="dot' + (i === G.idx && G.phase === "ask" ? " now" : "") + '"></i>';
      }
    } else {
      var from = Math.max(0, G.results.length - 9);
      if (from > 0) h += '<span class="more">+' + from + "</span>";
      for (i = from; i < G.results.length; i++) h += dot(G.results[i], G.phase === "dig" && i === G.results.length - 1);
      if (G.phase === "ask") h += '<i class="dot now"></i>';
    }
    el.innerHTML = h;
  }

  // Modos libres (Libre, Sin final, Contrarreloj): cada categoría lleva en el navegador, sin mostrarlo,
  // la lista de consignas que ya salieron. Se reparten primero las que faltan; cuando ya salieron todas,
  // empieza otra vuelta con las mismas en otro orden. El diario no la usa ni la cambia.
  function vistasDe(party) {
    var clave = party ? "vistasParty" : "vistas";
    return save[clave] || (save[clave] = {});
  }
  function bolsa(cat, n, party) {
    var p = pool(cat), registro = vistasDe(party), vistas = registro[cat] || [], ya = {};
    vistas.forEach(function (id) { ya[id] = 1; });
    var faltan = shuffle(p.filter(function (x) { return !ya[x.id]; }));
    if (faltan.length >= n) return faltan;
    // se acabaron: las que quedaban van primero y detrás el resto revuelto; la vuelta nueva empieza vacía
    registro[cat] = [];
    persist();
    return faltan.concat(shuffle(p.filter(function (x) { return ya[x.id]; })));
  }
  function marcarVista(p) {
    if (G.mode === "diario" || G.mode === "practica") return;
    var vistas = vistasDe(G.party), l = vistas[p.cat] || (vistas[p.cat] = []);
    if (l.indexOf(p.id) < 0) { l.push(p.id); persist(); }
  }

  // Consignas de número (récords de Deportes, p.num): usan la barra de Historia, con su propio rango y unidad.
  // Los puntos dependen de qué tan lejos quedas en porcentaje: hasta 50 % Nubecita ... exacto Hueso de Oro.
  var PCT_NUM = [0.5, 0.3, 0.2, 0.1, 0.04, 0];
  function rangoDe(p) { return p.num ? [p.num.min, p.num.max] : Historia.rango(p.anio); }
  function leerNum(raw, p) {
    if (!p.num) { var l = Historia.rango(p.anio); return Historia.leerAnio(raw, l[0], l[1]); }
    var t = String(raw).replace(/\s/g, "").replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    var n = +t;
    return n >= p.num.min && n <= p.num.max ? n : null;
  }
  function evaluarDe(raw, p) {
    if (!p.num) return Historia.evaluar(raw, p.anio);
    var n = leerNum(raw, p);
    if (n === null) return null;
    var dif = Math.round(Math.abs(n - p.anio) * 1000) / 1000, rel = dif / Math.abs(p.anio), tier = PCT_NUM.length - 1;
    while (tier >= 0 && rel > PCT_NUM[tier] * (p.num.escala || 1) + 1e-9) tier--;
    return { a: { name: String(n), tier: tier }, diferencia: dif };
  }
  // el número con su unidad: "272 cm", "9.58 s"
  function numTxt(n, num) {
    var u = num ? L(num.u || "", num.uEn || num.u || "") : "";
    var dec = num && num.paso < 1 ? (String(num.paso).split(".")[1] || "").length : 0;   // tantos decimales como la barra
    return (+n).toLocaleString(LANG === "en" ? "en-US" : "es-MX", { maximumFractionDigits: dec }) + (u ? " " + u : "");
  }
  function correctoTxt(r) {
    return r.num ? L("Respuesta correcta", "Correct answer") + " " + numTxt(r.anio, r.num) : L("Año correcto", "Correct year") + " " + r.anio;
  }
  function tuValorTxt(r) { return r.num ? numTxt(r.ans, r.num) : r.ans; }
  function selectorAnio(p) {
    var limites = rangoDe(p), min = limites[0], max = limites[1], paso = p.num && p.num.paso || 1;
    var inicio = Math.round((min + max) / 2 / paso) * paso;
    inicio = Math.round(inicio * 1000) / 1000;
    var ext = function (n) { return p.num ? numTxt(n, p.num) : n; };
    return '<div class="selector-anio"><input id="ans" type="text" inputmode="' + (paso < 1 ? "decimal" : "numeric") + '" maxlength="16" value="' + (juntaRespuestas() ? "" : inicio) +
      '" aria-label="' + (p.num ? L("Tu respuesta", "Your answer") : L("Tu año", "Your year")) + '" aria-describedby="fb">' +
      '<input id="anioRango" type="range" min="' + min + '" max="' + max + '" step="' + paso + '" value="' + inicio +
      '" aria-label="' + (p.num ? L("Seleccionar número", "Select number") : L("Seleccionar año", "Select year")) + '" aria-describedby="fb">' +
      '<div class="extremos-anio" aria-hidden="true"><span>' + ext(min) + "</span><span>" + ext(max) + "</span></div></div>";
  }

  function ayudaAnio(p) {
    return p && p.num ? L("Desliza o escribe el número", "Drag or type the number") + (p.num.u ? " (" + L(p.num.u, p.num.uEn || p.num.u) + ")." : ".")
      : L("Desliza o escribe el año.", "Drag or type the year.");
  }
  function ayudaParty() { return G.deck[G.idx].anio ? ayudaAnio(G.deck[G.idx]) : L("Pulsa Volar para añadir cada respuesta.", "Press Fly to add each answer."); }

  // La consigna va en grande; el paréntesis del final ("por ejemplo…", "actual o histórico") va más tenue.
  function pintarConsigna(el, texto) {
    var m = /^(.*\S)\s+(\([^()]*\)\.?)$/.exec(texto);
    el.textContent = m ? m[1] + " " : texto;
    if (!m) return;
    var nota = document.createElement("span");
    nota.className = "q-nota";
    nota.textContent = m[2];
    el.appendChild(nota);
  }

  function ask() {
    var p = G.deck[G.idx];
    if (window.Musica) Musica.cambiar(G.personal && p.cat || G.cat);
    marcarVista(p);
    G.phase = "ask"; G.qLeft = tiempoConsigna(G.party); G.last = performance.now(); G.lastTick = 0;
    G.juntas = []; G.ops = null; G.lista = null;
    drawTrail();
    limpiarCaja();
    var q = $("q");
    pintarConsigna(q, qt(p.q));
    var num = $("askNum");
    if (num) {
      var total = MODES[G.mode].finite ? G.deck.length : 0;
      num.textContent = L("Consigna ", "Prompt ") + (G.idx + 1) + (total ? L(" de ", " of ") + total : "");
    }
    if (window.DeporteIcono) DeporteIcono.marcar(q.parentNode, p);
    q.classList.remove("in"); void q.offsetWidth; q.classList.add("in");
    G.anioElegido = false;
    var campo = p.anio ? selectorAnio(p)
      : '<input id="ans" type="text" spellcheck="false" maxlength="' + (p.maxRespuesta || 60) + '" placeholder="' + L("Escribe tu respuesta", "Type your answer") +
        '" aria-label="' + L("Tu respuesta", "Your answer") + '">';
    var ayuda = p.anio ? ayudaAnio(p) : juntaRespuestas() ? ayudaParty() : L("Piensa en algo que casi nadie diría.", "Think of something almost nobody would say.");
    $("zone").innerHTML =
      '<form id="form" autocomplete="off"' + (p.anio ? ' class="form-anio"' : "") + ">" + campo +
      '<button class="btn" type="submit">' + L("Volar", "Fly") + "</button></form>" +
      '<div class="fb" id="fb" role="status">' + ayuda + "</div>" + (juntaRespuestas()
        ? '<ul class="party-juntas" id="partyJuntas" aria-label="' + L("Respuestas añadidas", "Added answers") + '" hidden></ul>' : "");
    if (juntaRespuestas()) {
      app.querySelector(".party-listo").hidden = false;
      app.querySelector(".timer").hidden = false;
    }
    $(p.anio ? "anioRango" : "ans").focus();
    // las consignas de cine arman sus miles de respuestas al primer uso: se adelanta mientras se lee la consigna
    setTimeout(function () { void p.answers; }, 60);
    reaccionRespuesta();
    drawTimer();
    // Esperar a que la pregunta y su formulario tengan el alto real.
    if (!G.viaje) colocar(G.score, 0);
  }

  function tick() {
    if (!G || (G.phase !== "ask" && G.phase !== "elegir")) return;
    if (G.phase === "elegir" && !tiempoElegir()) return;
    var now = performance.now(), dt = (now - G.last) / 1000;
    G.last = now;
    if (G.mode === "contra") {
      G.clock -= dt;
      if (G.clock <= 0) { G.clock = 0; drawTimer(); return enviarUltimo() || finish(); }
    } else {
      G.qLeft -= dt;
      if (G.qLeft <= 0) {
        G.qLeft = 0; drawTimer();
        if (G.phase === "elegir") return vencioEleccionParty();
        return juntaRespuestas() ? cerrarRondaParty() : enviarUltimo() || resolve(null, "Se acabó el tiempo");
      }
    }
    var left = G.mode === "contra" ? G.clock : G.qLeft, lim = G.mode === "contra" ? 10 : 5, sec = Math.ceil(left);
    if (left <= lim && sec !== G.lastTick) { G.lastTick = sec; SFX.tick(); }
    drawTimer();
  }

  // Al acabarse el tiempo se envía lo que dejó elegido o escrito el jugador: lo que ya acomodó un Enter,
  // lo que un Enter habría reconocido o, si no, lo más parecido (CC.matchFinal).
  function enviarUltimo() {
    var input = $("ans"), raw = input ? input.value.trim() : "";
    if (!raw) return false;
    var p = G.deck[G.idx];
    if (p.anio && !G.anioElegido) return false;
    if (!p.anio && respuestaLista(raw)) { aceptar(G.lista.m, G.lista.raw, true); return true; }
    var m = p.anio ? evaluarDe(raw, p) : CC.match(p, raw) || CC.matchFinal(p, raw);
    if (!m) return false;
    aceptar(m, raw, true);
    return true;
  }

  function drawTimer() {
    var contra = G.mode === "contra";
    var left = contra ? G.clock : G.qLeft, frac = Math.min(1, left / (contra ? tiempoContra(G.party) : G.phase === "elegir" ? tiempoElegir() || 1 : tiempoConsigna(G.party)));
    var fill = $("tfill");
    if (!fill) return;
    fill.style.transform = "scaleX(" + frac + ")";
    var poco = left <= (contra ? 10 : 7);
    fill.className = "timer-fill" + (poco ? " low" : "");
    $("ttxt").className = "timer-txt" + (poco ? " low" : "");
    $("ttxt").textContent = contra ? fmtClock(left) : Math.ceil(left) + " s";
  }

  function submit() {
    if (!G || G.phase !== "ask") return;
    var input = $("ans"), raw = input.value.trim();
    var p = G.deck[G.idx];
    if (p.anio) {
      var intento = evaluarDe(raw, p);
      if (intento) return aceptar(intento, raw);
      $("fb").className = "fb bad";
      var rango = $("anioRango");
      $("fb").textContent = (p.num ? L("Elige un número entre ", "Choose a number between ") : L("Elige un año entre ", "Choose a year between ")) + rango.min + L(" y ", " and ") + rango.max + ".";
      reaccionRespuesta("duda");
      input.focus();
      return;
    }
    if (!raw) return;
    // Segundo Enter con la respuesta que ya se acomodó: ahora sí se manda
    if (respuestaLista(raw)) return aceptar(G.lista.m, G.lista.raw);
    // Segundo Enter con lo mismo que ya se sugirió: se toma la primera sugerencia y se manda
    if (G.ops && G.ops.length && G.opsIdx === G.idx && G.opsRaw === raw) return aceptar({ a: G.ops[0], fixed: true }, raw);
    var m = CC.match(p, raw);
    if (!m) {
      var h = CC.ayuda(p, raw), ops = h.opciones;
      SFX.miss();
      pedirOtra(raw, ops, h.varias);
      reaccionRespuesta(ops.length || h.varias ? "duda" : "sad");
      return;
    }
    var nom = an(m.a.name, m.a.keys, p.q);
    // En Party cada respuesta va a la lista y se escoge después: ahí no hace falta confirmarla
    if (juntaRespuestas() || raw === nom) return aceptar(m, raw);
    acomodar(m, raw, nom);
  }

  // Primer Enter: la respuesta se escribe como está en la lista (letras, orden, acentos y mayúsculas) y se enseña, sin mandarla.
  function acomodar(m, raw, nom) {
    var fb = $("fb"), input = $("ans");
    G.ops = null;
    // ya la vio corregida: al mandarla no hace falta repetir "Escribiste…; lo tomé como…"
    G.lista = { idx: G.idx, txt: nom, raw: raw, m: { a: m.a, fixed: false, en: m.en } };
    input.value = nom;
    input.classList.remove("shake");
    input.focus(); input.setSelectionRange(nom.length, nom.length);
    fb.className = "fb duda";
    fb.innerHTML = "<span>" + L("¿Quisiste decir <b>" + esc(nom) + "</b>? Pulsa Enter o Volar otra vez para mandarla.",
      "Did you mean <b>" + esc(nom) + "</b>? Press Enter or Fly again to send it.") + "</span>";
    SFX.added();
    reaccionRespuesta("duda");
  }
  // ¿lo escrito sigue siendo la respuesta que acomodó el primer Enter?
  function respuestaLista(raw) { return !!G.lista && G.lista.idx === G.idx && G.lista.txt === raw; }

  function aceptar(m, raw, alCerrar) {
    if (!juntaRespuestas()) return resolve(m, raw);
    var lista = $("partyJuntas"), input = $("ans"), fb = $("fb");
    var repetida = G.juntas.some(function (j) { return j.m.a.name === m.a.name; });
    var anterior = lista.lastElementChild;
    if (anterior) anterior.classList.remove("party-nueva");
    G.ops = null;
    G.anioElegido = false;
    input.value = "";
    input.classList.remove("shake");
    var rango = $("anioRango");
    if (rango) rango.value = rango.defaultValue;
    if (repetida) {
      fb.className = "fb bad";
      fb.textContent = L("Esa ya la tienen", "You already have that one");
      reaccionRespuesta("duda");
    } else {
      var nom = nombreJunta(m), ficha = document.createElement("li");
      G.juntas.push({ m: m, raw: raw });
      ficha.className = "party-nueva";
      ficha.innerHTML = "<b>" + esc(nom) + "</b>" + (m.fixed ? '<small>' + correccionParty(raw, nom) + "</small>" : "");
      lista.appendChild(ficha);
      lista.hidden = false;
      lista.scrollTop = lista.scrollHeight;
      fb.className = "fb party-aviso";
      fb.textContent = L("¡Respuesta añadida!", "Answer added!");
      SFX.added();
      reaccionRespuesta("anotada");
      setTimeout(function () {
        if (!fb.isConnected || fb.className !== "fb party-aviso" || lista.lastElementChild !== ficha) return;
        fb.className = "fb";
        fb.textContent = ayudaParty();
      }, 1500);
    }
    if (!alCerrar) input.focus();
  }

  function nombreJunta(m) { return an(m.a.name, m.a.keys, G.deck[G.idx].q); }

  function correccionParty(raw, nom) {
    return L("Escribiste «" + esc(raw) + "»; lo tomé como «" + esc(nom) + "».",
      "You typed “" + esc(raw) + "”; I took it as “" + esc(nom) + "”.");
  }

  function cerrarRondaParty() {
    enviarUltimo();
    app.querySelector(".party-listo").hidden = true;
    if (G.juntas.length < 2) {
      app.querySelector(".timer").hidden = true;
      if (!G.juntas.length) return resolve(null, "Se acabó el tiempo");
      return resolve(G.juntas[0].m, G.juntas[0].raw);
    }
    // Para escoger hay ELEGIR_PARTY segundos: el reloj se vuelve a llenar
    G.phase = "elegir"; G.qLeft = tiempoElegir(); G.last = performance.now(); G.lastTick = 0; G.partyPend = null;
    if (G.qLeft) drawTimer(); else app.querySelector(".timer").hidden = true;
    mostrarEleccionParty(null);
  }

  // Si se acaba el tiempo de escoger, se quedan con la que estaban confirmando o, si no, con la primera que dijeron
  function vencioEleccionParty() {
    var j = G.juntas[G.partyPend != null ? G.partyPend : 0];
    resolve(j.m, j.raw);
  }

  function mostrarEleccionParty(i) {
    if (!G || G.phase !== "elegir") return;
    var elegida = G.juntas[i], html;
    G.partyPend = elegida ? i : null;
    if (elegida) {
      var nom = esc(nombreJunta(elegida.m));
      html = '<h2 id="partyTit" tabindex="-1">' + L("¿Se quedan con " + nom + "?", "Keep " + nom + "?") + "</h2>" +
        '<div class="party-acciones"><button class="btn" data-go="party-confirmar" data-party-idx="' + i + '">' + L("Sí", "Yes") + "</button>" +
        '<button class="btn ghost" data-go="party-cambiar">' + L("Cambiar", "Change") + "</button></div>";
    } else {
      html = '<h2 id="partyTit" tabindex="-1">' + L("¿Con cuál se quedan?", "Which one will you keep?") + '</h2><div class="party-cuadricula">' +
        G.juntas.map(function (j, k) {
          return '<button class="party-ficha" data-go="party-elegir" data-party-idx="' + k + '">' + esc(nombreJunta(j.m)) + "</button>";
        }).join("") + "</div>";
    }
    $("zone").innerHTML = '<div class="party-eleccion">' + html + "</div>";
    $("partyTit").focus();
  }

  function ordenParty(a, b) { return b.tier - a.tier || (a.diferencia || 0) - (b.diferencia || 0); }

  function revelarParty(r) {
    var tarjetas = [r].concat(r.otras).sort(ordenParty);
    var mejor = tarjetas[0], nombre = esc(an(mejor.ans, null, r.q));
    var premio = mejor.tier < 0 ? L("Nada", "Nothing") : tn(mejor.tier);
    var pts = mejor.tier < 0 ? 0 : TIERS[mejor.tier].p;
    var titulo = ordenParty(r, mejor) === 0 ? L("¡Eligieron la mejor!", "You picked the best one!")
      : L("La más rara era " + nombre, "The rarest answer was " + nombre) + " (" + premio + ", " + pts + " pts)";
    return '<section class="party-eleccion"><h2>' + titulo + "</h2>" +
      (r.anio ? '<p class="party-anio">' + correctoTxt(r) + "</p>" : "") +
      '<div class="party-cuadricula">' + tarjetas.map(function (a) {
        var elegida = a === r, pts = a.tier < 0 ? 0 : TIERS[a.tier].p;
        var keys = elegida && G.acierto ? G.acierto.keys : null;
        return '<div class="party-ficha party-revelada ' + (a.tier < 0 ? "t-x" : "t-" + a.tier) +
          (elegida ? " party-elegida" : "") + '"><b>' + esc(an(a.ans, keys, r.q)) + "</b>" +
          (elegida ? '<small class="party-marca">' + L("Elegida", "Picked") + "</small>" : "") +
          '<div class="party-premio">' + chip(a.tier) + "<span>+" + pts + " pts</span></div>" +
          (r.anio ? "<small>" + diferenciaAnio(a, r.num) + "</small>" : "") + "</div>";
      }).join("") + "</div>" + (r.tier >= 0 && !r.anio ? '<div class="rv-desc" id="rvDesc" hidden></div>' : "") + "</section>";
  }

  // Lo escrito no es una respuesta segura: si hay parecidas se preguntan ("¿Quisiste decir...?"); si no, se avisa.
  // El texto se queda seleccionado: se puede corregir o escribir encima.
  function pedirOtra(raw, ops, varias) {
    var fb = $("fb"), input = $("ans"), p = G.deck[G.idx];
    G.ops = ops; G.opsRaw = raw; G.opsIdx = G.idx;
    fb.className = "fb " + (ops.length ? "duda" : "bad");
    if (ops.length) {
      fb.innerHTML = "<span>" + L("¿Quisiste decir…?", "Did you mean…?") + "</span>" + ops.map(function (a, i) {
        return '<button type="button" class="btn ghost small" data-op="' + i + '">' + esc(an(a.name, a.keys, p.q)) + "</button>";
      }).join("");
    } else if (varias) {
      fb.textContent = L("Varias respuestas llevan «" + raw + "». Escríbela más completa.", "Several answers include “" + raw + "”. Type it more fully.");
    } else {
      fb.textContent = L("«" + raw + "» no está en mi lista. Prueba otra.", "“" + raw + "” isn't on my list. Try another one.");
    }
    input.focus(); input.select();
    input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
  }

  // Lo atrapado se queda flotando a un lado del camino, a la altura donde se encontró.
  function relic(tier, pts, i) {
    var el = document.createElement("div");
    el.className = "relic";
    if (G.viaje) {
      // en los viajes se queda flotando sobre el camino, donde se encontró
      el.style.top = (VJ.arriba - 44 - (i % 2) * 26) + "px";
      el.style.left = (VJ.vx * PX + vjPx(pts * 10) - 14) + "px";
    } else {
      el.style.top = (flyTop(pts) + 74) + "px";
      var lado = chico() ? 58 : 96;
      el.style.left = "calc(50% + " + Math.round(derivaHasta(i + 1) + (i % 2 ? lado : -lado) - 14) + "px)";
    }
    el.style.animationDelay = "0s, " + (i % 5) * 0.4 + "s";
    el.innerHTML = Corgi.item(tier, 28);
    $("relics").appendChild(el);
  }

  function resolve(m, raw) {
    var p = G.deck[G.idx], tier = m ? m.a.tier : -1, t = TIERS[tier], g = G;
    var r = {
      q: p.q, tier: tier, pts: t ? t.p : 0,
      ans: m ? m.a.name : "", typed: m && m.fixed ? raw : "", en: m && m.en ? raw : "",
      why: m ? "" : raw, pen: 0
    };
    if (p.anio) {
      r.anio = p.anio;
      if (p.num) r.num = { u: p.num.u, uEn: p.num.uEn };
      r.diferencia = m ? m.diferencia : null;
    }
    if (G.phase === "elegir") {
      app.querySelector(".timer").hidden = true;
      r.otras = G.juntas.filter(function (j) { return j.m !== m; }).map(function (j) {
        return { ans: j.m.a.name, tier: j.m.a.tier, diferencia: j.m.diferencia };
      }).sort(ordenParty);
    }
    var from = G.score;
    G.phase = "dig";
    G.results.push(r); G.score += r.pts; G.acierto = m ? m.a : null;
    if (r.pts >= 100) ganarDorado();
    contarConsigna(p, r);
    if (G.personal && G.personal.meta && !G.metaOk && G.score >= G.personal.meta) {
      G.metaOk = true;
      setTimeout(function () { if (G === g) festejarMeta(); }, 1100);
    }
    if (t && G.mode === "contra") G.clock += bono(t, G.party);
    // en Contrarreloj, pasar una consigna cuesta segundos del reloj
    if (!m && raw === "Pasaste" && G.mode === "contra") { r.pen = SKIP_PEN; G.clock = Math.max(0, G.clock - SKIP_PEN); }
    if (G.mode === "diario") {
      var d = diarioDe(G.party)[claveGuardado(G.cat)];
      d.results = G.results.slice(); d.score = G.score; persist();
    }
    drawTrail();

    cajaRespuesta(tier, t && G.mode === "contra" ? bono(t, G.party) : 0);
    if (!t) {
      reaccionRespuesta("sad");
      SFX.miss();
      $("zone").innerHTML = '<div class="digging" role="status"><i aria-hidden="true"></i>' +
        esc(m ? L("Fuera del rango", "Out of range") : porque(raw)) + "</div>";
      return setTimeout(function () { if (G === g) reveal(r); }, reduce ? 0 : 490);
    }
    // La montura toma impulso, avanza y atrapa el hallazgo.
    var dur = reduce ? 0 : 920 + tier * 145, n0 = G.results.length - 1;
    var nombre = p.anio ? tuValorTxt(r) : an(r.ans, m.a.keys, r.q);
    $("zone").innerHTML = '<div class="avance t-' + tier + '" role="status">' +
      '<div class="avance-icono">' + Corgi.item(tier, 32) + '</div>' +
      '<span>' + esc(nombre) + '</span><b>+' + meters(r.pts) + '</b>' +
      '<div class="avance-riel" aria-hidden="true"><i id="avanceBarra"></i></div></div>';
    reaccionRespuesta("up", tier);
    SFX.sube(tier);
    if (tier >= 5 && !reduce) { var ry = document.createElement("i"); ry.className = "rayos"; $("flyer").appendChild(ry); quitar(ry, dur + 500); }
    estela(from, G.score, n0, dur, tier);
    viento(tier, dur);
    colocar(G.score, dur);
    recorrer(from, r, dur);
  }

  // La caja de la consigna reacciona: un destello del color del premio (con brillo si es Estrella, Cometa o Hueso de Oro)
  // o un temblor corto si no hubo premio. Los puntos salen del marcador y, en Contrarreloj, los segundos del reloj.
  var CAJA_CLASES = ["acierto", "raro", "oro", "fallo", "b0", "b1", "b2", "b3", "b4", "b5"];
  function limpiarCaja() {
    var caja = app.querySelector(".ask");
    if (caja) CAJA_CLASES.forEach(function (c) { caja.classList.remove(c); });
    return caja;
  }
  function brota(donde, clase, texto) {
    if (!donde) return;
    var s = document.createElement("span");
    s.className = clase; s.textContent = texto; s.setAttribute("aria-hidden", "true");
    donde.appendChild(s); quitar(s, 1400);
  }
  function cajaRespuesta(tier, segundos) {
    var caja = limpiarCaja();
    if (!caja || reduce) return;
    void caja.offsetWidth;
    if (tier < 0) { caja.classList.add("fallo"); return; }
    caja.classList.add("acierto", "b" + tier);
    if (tier >= 3) caja.classList.add("raro");
    if (tier >= 5) caja.classList.add("oro");
    brota(app.querySelector(".hud .depth"), "brota b" + tier + (tier >= 3 ? " raro" : ""), "+" + TIERS[tier].p + " pts");
    if (segundos) brota(app.querySelector(".ask-cab"), "brota b" + tier, "+" + segundos + " s");
  }

  // El premio parte del vehículo y termina en la casilla de esta respuesta.
  function lanzarPremio(casilla, tier, ms) {
    var origen = $("flyer").getBoundingClientRect(), destino = casilla.getBoundingClientRect();
    var x = origen.left + origen.width * (G.viaje ? .68 : .5);
    var y = origen.top + origen.height * (G.viaje ? .18 : .64);
    var vuelo = document.createElement("span");
    vuelo.className = "premio-vuelo";
    vuelo.setAttribute("aria-hidden", "true");
    vuelo.style.setProperty("--x", Math.round(x - destino.left - destino.width / 2) + "px");
    vuelo.style.setProperty("--y", Math.round(y - destino.top - destino.height / 2) + "px");
    vuelo.style.setProperty("--arco", (x < window.innerWidth / 2 ? 1 : -1) * (chico() ? 46 : 82) + "px");
    vuelo.style.setProperty("--vuelo", ms + "ms");
    vuelo.innerHTML = "<i></i><i></i><i></i><i></i><i></i><em>" + Corgi.item(tier, chico() ? 36 : 48) + "</em>";
    casilla.appendChild(vuelo);
  }

  // El rótulo acompaña a la montura cuando cambia el alto de la ficha de resultado.
  function mostrarPremio(r) {
    var found = $("found"), t = TIERS[r.tier];
    found.className = "found show t-" + r.tier;
    found.innerHTML = Corgi.item(r.tier, 60) + "<b>" + L(t.say, t.sayEn) + "</b>" +
      (r.tier >= 3 ? "<s></s><s></s><s></s><s></s>" : "");
    acomodarPremio();
  }
  function acomodarPremio() {
    var fl = $("flyer"), found = $("found");
    if (!found || !found.firstChild) return;
    var rect = fl.getBoundingClientRect(), centro = rect.left + rect.width / 2;
    var lado = centro > window.innerWidth / 2 ? -1 : 1;
    var ancho = found.querySelector("b").offsetWidth / 2 + 10;
    var espacio = Math.max(rect.left, window.innerWidth - rect.right);
    if (espacio >= ancho * 2) {
      found.style.left = Math.round(rect.width / 2 + lado * (rect.width / 2 + ancho + Math.min(28, espacio - 2 * ancho))) + "px";
      found.style.top = Math.max(0, Math.round((rect.height - found.offsetHeight) * .3)) + "px";
    } else {
      var arriba = rect.top - document.querySelector(".hud").getBoundingClientRect().bottom;
      found.style.left = Math.round(Math.max(ancho, Math.min(window.innerWidth - ancho, centro)) - rect.left) + "px";
      found.style.top = (arriba > found.offsetHeight + 16 ? -found.offsetHeight - 12 : rect.height + 8) + "px";
    }
  }

  // Tres respuestas al azar que valían Hueso o menos, para cuando fallas o pasas
  function sugerencias(p) {
    // cada lugar sale de un nivel al azar (Nubecita, Pluma o Hueso) y dentro de él una respuesta al azar,
    // para que no salgan siempre las mismas ni tres Huesos rarísimos en las listas enormes
    var por = [[], [], []], elegidas = [];
    p.answers.forEach(function (a) { if (a.tier <= 2) por[a.tier].push(a); });
    while (elegidas.length < 3) {
      var llenos = por.filter(function (l) { return l.length; });
      if (!llenos.length) break;
      var l = llenos[Math.floor(Math.random() * llenos.length)];
      elegidas.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]);
    }
    if (!elegidas.length) return "";
    elegidas.sort(function (a, b) { return a.tier - b.tier; });
    return '<div class="rv-sug"><span>' + L("Podías decir:", "You could have said:") + "</span>" + elegidas.map(function (a) {
      return '<span class="sug">' + esc(an(a.name, a.keys, p.q)) + chip(a.tier) + "</span>";
    }).join("") + "</div>";
  }

  // ---------- Descripción corta del acierto (Wikipedia en español) ----------
  var DESC = {};
  var TEMAS = ("película serie videojuego juego anime personaje animal planeta país capital ciudad río lago montaña volcán isla " +
    "pokémon director directora actor actriz cantante grupo banda deporte equipo futbolista jugador comida fruta verdura " +
    "instrumento elemento dios diosa raza árbol flor ave pez dinosaurio libro canción marca estado provincia").split(" ");
  // palabra que dice de qué trata la consigna ("película", "planeta"...), para buscar el artículo correcto
  function palabraTema(q) {
    var w = q.toLowerCase().replace(/\([^)]*\)/g, " ").split(/[\s,]+/);
    for (var i = 0; i < w.length; i++) if (TEMAS.indexOf(w[i]) >= 0) return w[i];
    for (i = 1; i < w.length; i++) if (w[i] && !/^(un|una|unos|unas|a|al|el|la|los|las|alguien|que|haya|cualquier|algo|lo|de|del)$/.test(w[i])) return w[i];
    return "";
  }
  function wiki(params, host) {
    var url = "https://" + (host || "es") + ".wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1" +
      "&prop=extracts%7Cpageprops%7Cinfo%7Clanglinks&lllang=en&inprop=url&exintro=1&explaintext=1&exsentences=2&" + params;
    var ctl = window.AbortController ? new AbortController() : null;
    if (ctl) setTimeout(function () { ctl.abort(); }, 6000);
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (res) { return res.json(); }).then(function (d) {
      var pg = (d.query && d.query.pages) || {};
      return Object.keys(pg).map(function (k) { return pg[k]; }).sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
    });
  }
  function desamb(pg) { return pg.pageprops && "disambiguation" in pg.pageprops; }
  function frasePagina(pg) {
    // las páginas que son listas ("Anexo:Pokémon de la primera generación") no describen la respuesta
    if (/^(Anexo:|List of )/.test(pg.title) || /^(esta es una |la siguiente es una |this is a |the following is a )?lista?\b/i.test(pg.extract || "")) return null;
    var t = (pg.extract || "").replace(/[\u200b\u200e]/g, "").replace(/\s+/g, " ").trim();
    // sin paréntesis (pronunciación, idioma original...), aunque estén anidados
    for (var antes = ""; antes !== t;) { antes = t; t = t.replace(/\s*\([^()]*\)/g, ""); }
    if (!t) return null;
    if (t.length > 230) t = t.slice(0, 227).replace(/\s+\S*$/, "") + "…";
    return { texto: t, url: pg.fullurl };
  }
  // en inglés, el artículo en español encontrado lleva a su versión en la Wikipedia en inglés (si existe)
  function enIdioma(pg) {
    if (LANG !== "en") return frasePagina(pg);
    var ll = pg.langlinks && pg.langlinks[0] && pg.langlinks[0]["*"];
    if (!ll) return null;
    return wiki("titles=" + encodeURIComponent(ll), "en").then(function (p2) {
      return p2[0] && !("missing" in p2[0]) ? frasePagina(p2[0]) : null;
    });
  }
  function describir(a, q, el) {
    if (!el || !window.fetch) return;
    var nombre = a.name.replace(/\s\(\d{4}\)$/, ""), anio = (a.name.match(/\((\d{4})\)$/) || [])[1] || "";
    var tema = palabraTema(q), clave = a.name + "|" + tema + "|" + LANG;
    function poner(d) {
      DESC[clave] = d || false;
      if (!d || !el.isConnected) return;
      el.innerHTML = esc(d.texto) + ' <a href="' + esc(d.url) + '" target="_blank" rel="noopener">Wikipedia</a>';
      el.hidden = false;
    }
    if (clave in DESC) return poner(DESC[clave]);
    var raiz = CC.norm(tema).slice(0, 5);
    wiki("generator=search&gsrlimit=5&gsrsearch=" + encodeURIComponent((nombre + " " + anio + " " + tema).trim())).then(function (pgs) {
      // el artículo debe llamarse como la respuesta; si lleva paréntesis, que diga el año o el tema ("Titanic (película de 1997)")
      for (var i = 0; i < pgs.length; i++) {
        var pg = pgs[i], m = pg.title.match(/^(.*?)(?:\s*\(([^)]*)\))?$/), par = CC.norm(m[2] || "");
        if (desamb(pg) || a.keys.indexOf(CC.norm(m[1])) < 0) continue;
        if (par && !(anio && par.indexOf(anio) >= 0) && !(raiz && par.indexOf(raiz) >= 0)) continue;
        return enIdioma(pg);
      }
      if (anio) return null;
      // si no, el artículo con ese nombre exacto (o al que redirige), salvo que sea de desambiguación
      return wiki("titles=" + encodeURIComponent(nombre)).then(function (p2) {
        var pg = p2[0];
        return !pg || "missing" in pg || desamb(pg) ? null : enIdioma(pg);
      });
    }).then(poner, function () { poner(null); });
  }

  function diferenciaAnio(r, num) {
    num = num || r.num;
    if (num) return r.diferencia === 0 ? L("¡Exacto!", "Exact!") : numTxt(r.diferencia, num) + L(" de diferencia", " off");
    if (r.diferencia === 0) return L("Año exacto", "Exact year");
    var anios = r.diferencia.toLocaleString(LANG === "en" ? "en-US" : "es-MX");
    return anios + (r.diferencia === 1 ? L(" año de diferencia", " year off") : L(" años de diferencia", " years off"));
  }

  function reveal(r) {
    var m = r.tier >= 0, t = TIERS[r.tier], nom = an(r.ans, G.acierto && G.acierto.keys, r.q);
    G.phase = "reveal";
    var last = MODES[G.mode].finite && G.idx + 1 >= G.deck.length;
    var head;
    if (r.otras) {
      head = revelarParty(r);
    } else if (r.anio) {
      var ajuste = m && G.mode === "contra" ? " · +" + bono(t, G.party) + " s" : r.pen ? " · -" + r.pen + " s" : "";
      head = '<div class="rv-ans rv-anio">' + esc(correctoTxt(r)) + "</div>" +
        '<div class="rv-row">' + chip(r.tier) + '<span class="rv-pts">+' + r.pts + " pts" + ajuste + "</span></div>" +
        '<div class="rv-desc">' + (r.ans
          ? (r.num ? L("Tu respuesta", "Your answer") : L("Tu año", "Your year")) + " " + esc(tuValorTxt(r)) + " · " + diferenciaAnio(r) : esc(porque(r.why))) + "</div>";
    } else if (m) {
      head = '<div class="rv-ans">' + esc(nom) + "</div>" +
        (r.typed ? '<div class="rv-fix">' + L("Escribiste «" + esc(r.typed) + "»; lo tomé como «" + esc(nom) + "».",
          "You typed “" + esc(r.typed) + "”; I took it as “" + esc(nom) + "”.") + "</div>" : "") +
        (r.en && LANG !== "en" ? '<div class="rv-fix">«' + esc(r.en) + "» en español es «" + esc(r.ans) + "».</div>" : "") +
        '<div class="rv-row">' + chip(r.tier) + '<span class="rv-pts">+' + r.pts + L(" pts · sube ", " pts · up ") + r.pts * 10 + " m" +
        (G.mode === "contra" ? " · +" + bono(t, G.party) + " s" : "") + "</span></div>" +
        '<div class="rv-desc" id="rvDesc" hidden></div>';
    } else {
      head = '<div class="rv-ans miss">' + esc(porque(r.why)) + '</div><div class="rv-row">' + chip(-1) +
        '<span class="rv-pts">+0 pts' + (r.pen ? " · -" + r.pen + " s" : "") + "</span></div>" +
        sugerencias(G.deck[G.idx]);
    }
    $("zone").innerHTML =
      (r.otras ? head : '<div class="reveal ' + (m ? "t-" + r.tier : "t-x") + '">' + head + "</div>") +
      '<button class="btn" id="next" data-go="next">' + (G.mode === "practica" ? L("Volver a probar", "Try again")
        : last ? L("Ver resultado", "See results") : L("Siguiente", "Next")) + "</button>";
    $("next").focus();
    if (m && G.acierto && $("rvDesc")) describir(G.acierto, r.q, $("rvDesc"));
    drawTimer();
    if (G.mode === "contra") {
      var g = G;
      setTimeout(function () { if (G === g && G.phase === "reveal" && G.results[G.results.length - 1] === r) next(); }, 1700);
    }
  }

  function next() {
    if (!G || G.phase !== "reveal") return;
    if (G.mode === "practica") return start(G.cat, G.mode, null, null, G.deck[0]);
    if (G.mode === "contra" && G.clock <= 0) return finish();
    $("found").className = "found";
    $("found").textContent = "";
    G.idx++;
    if (G.idx >= G.deck.length) {
      if (MODES[G.mode].finite) return finish();
      G.deck = G.deck.concat(G.personal ? mazoPersonal(G.personal, 1e9) : bolsa(G.cat, 1, G.party));
    }
    ask();
  }

  function drawDepth(pts) {
    var a = $("dnum");
    if (!a) return;
    a.textContent = meters(pts); $("dpts").textContent = Math.round(pts) + " pts";
    var mf = $("metaFill");
    if (mf && G && G.personal && G.personal.meta) {
      mf.style.width = Math.min(100, 100 * pts / G.personal.meta) + "%";
      $("metaTxt").textContent = L("Meta ", "Goal ") + meters(G.personal.meta);
      $("metaBarra").classList.toggle("ok", pts >= G.personal.meta);
    }
  }
  function recorrer(from, r, ms) {
    var g = G, inicio = performance.now(), barra = $("avanceBarra"), casilla = document.querySelector(".dot.fresh");
    var vuelo = 460 + r.tier * 34, lanzado = false;
    function paso(now) {
      if (G !== g || G.phase !== "dig" || G.results[G.results.length - 1] !== r) return;
      var falta = Math.max(0, ms - Math.max(0, now - inicio));
      var avance = ms ? suave(1 - falta / ms) : 1;
      drawDepth(from + r.pts * avance);
      barra.style.transform = "scaleX(" + avance + ")";
      if (falta > 0) {
        if (!lanzado && casilla && falta <= vuelo && falta > 160) {
          lanzarPremio(casilla, r.tier, falta);
          lanzado = true;
        }
        requestAnimationFrame(paso);
        return;
      }
      if (casilla) {
        casilla.textContent = r.pts;
        casilla.classList.remove("fresh");
        casilla.classList.add("cobrada");
      }
      reaccionRespuesta("cheer", r.tier);
      SFX.found(r.tier);
      relic(r.tier, G.score, G.results.length - 1);
      reveal(r);
      mostrarPremio(r);
    }
    paso(inicio);
  }

  function finish() {
    stopTimer();
    var g = G; G = null;
    var clave = g.personal ? "personal" : claveGuardado(g.cat), record = false;
    var prev = g.personal ? ((recordsDe(true).personal || {})[g.mode] || 0) : bestOf(g.cat, g.mode, g.party);
    var diarios = diarioDe(g.party), records = recordsDe(g.party);
    if (g.mode === "diario") {
      var d = diarios[clave], antes = (histDe(g.party)[clave] || {}).mejor || 0;
      d.results = g.results; d.score = g.score; d.done = true;
      anotarDiario(g.party, clave, d.date, g.score);
      record = g.score > antes;
    } else if (g.mode !== "ronda" && g.score > prev) {
      (records[clave] = records[clave] || {})[g.mode] = g.score; record = true;
    }
    persist();
    contarPartida(g);
    var pl = player();
    if (!g.party && pl && enLinea(g.cat)) {
      if (g.mode === "diario") {
        send({ t: "diario", apodo: pl.apodo, cat: g.cat, pts: g.score, res: compact(g.results) });
      } else if (record) {
        send({ t: "record", apodo: pl.apodo, cat: g.cat, modo: g.mode, pts: g.score });
      }
    }
    results({ cat: g.cat, mode: g.mode, party: g.party, personal: g.personal, results: g.results, score: g.score, record: record,
      fecha: g.mode === "diario" ? diarios[clave].date : null });
  }

  function shareText(o) {
    return GAME_NAME + (o.party ? " PARTY" : "") + " - " + cn(o.personal ? "personal" : o.cat) + " - " + mn(o.mode) + (o.mode === "diario" ? " " + (o.fecha || today()) : "") + "\n" +
      o.results.map(function (r, i) { return (i + 1) + ". " + (r.tier < 0 ? L("nada", "nothing") : tn(r.tier)); }).join("\n") + "\n" +
      L("Volé ", "I flew ") + meters(o.score) + " (" + o.score + " pts)";
  }

  // ---------- Curva de campana del resultado ----------
  // Todavía no hay puntajes de otros jugadores: la curva se estima con lo que suele sacar una persona en cada consigna.
  var TIPICO_BASE = [0.18, 0.34, 0.2, 0.13, 0.08, 0.04, 0.03];   // nada, Nubecita, Pluma, Hueso, Estrella, Cometa, Hueso de Oro
  // En Historia casi siempre se gana algo: el premio depende de qué tan cerca quedó el año.
  var TIPICO_ANIO = [0.06, 0.12, 0.12, 0.22, 0.24, 0.18, 0.06];
  function repartoTipico(n, cat) {
    var TIPICO = cat === "historia" ? TIPICO_ANIO : TIPICO_BASE;
    var d = [1];
    for (var k = 0; k < n; k++) {
      var nd = [];
      for (var j = 0; j < d.length + 20; j++) nd.push(0);
      for (var i = 0; i < d.length; i++) {
        if (!d[i]) continue;
        nd[i] += d[i] * TIPICO[0];
        for (var t = 0; t < 6; t++) nd[i + TIERS[t].p / 5] += d[i] * TIPICO[t + 1];
      }
      d = nd;
    }
    return d;   // d[i]: probabilidad de sacar i * 5 puntos
  }
  function campana(o) {
    var n = o.results.length;
    if (!n) return { html: "" };
    var d = repartoTipico(n, o.personal ? "" : o.cat), media = 0, v = 0, i;
    for (i = 0; i < d.length; i++) media += d[i] * i * 5;
    for (i = 0; i < d.length; i++) v += d[i] * Math.pow(i * 5 - media, 2);
    var sd = Math.sqrt(v), max = Math.max(media + 3.2 * sd, o.score * 1.08, 60);
    function pct(pts) {
      var a = 0, k = Math.round(pts / 5);
      for (var j = 0; j < d.length && j <= k; j++) a += j < k ? d[j] : d[j] / 2;
      return a;
    }
    function frase(q) {
      return q < 0.01 ? L("menos del 1%", "less than 1%") : q > 0.99 ? L("más del 99%", "over 99%") : L("el ", "") + Math.round(q * 100) + "%";
    }
    // la curva exacta va en escalones de 5 puntos; se suaviza para que se vea como campana
    var bw = Math.max(8, sd * 0.35);
    function alto(p) {
      var y = 0;
      for (var j = 0; j < d.length; j++) if (d[j] > 1e-9) y += d[j] * Math.exp(-Math.pow((j * 5 - p) / bw, 2) / 2);
      return y;
    }
    var W = 1000, H = 190, top = 34, pie = 26, xs = [], ys = [], ym = 0, x;
    for (x = 0; x <= 160; x++) { var p = max * x / 160, y = alto(p); xs.push(p); ys.push(y); ym = Math.max(ym, y); }
    var X = function (p) { return 16 + (W - 32) * Math.min(p, max) / max; };
    var Y = function (y) { return H - pie - (H - pie - top) * y / ym; };
    var linea = xs.map(function (p, j) { return (j ? "L" : "M") + X(p).toFixed(1) + " " + Y(ys[j]).toFixed(1); }).join(" ");
    var area = linea + " L" + X(max).toFixed(1) + " " + (H - pie) + " L" + X(0).toFixed(1) + " " + (H - pie) + " Z";
    var paso = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000].filter(function (s) { return max / s <= 5; })[0] || 5000, eje = "";
    for (var t = 0; t <= max; t += paso) {
      eje += '<text class="curva-eje" x="' + X(t).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + meters(t) + "</text>";
    }
    var tx = X(o.score), ty = Y(alto(o.score)), q = pct(o.score);
    var ancla = tx < 60 ? "start" : tx > W - 60 ? "end" : "middle";
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + L("Curva estimada de puntajes; volaste más alto que ", "Estimated score curve; you beat ") + frase(q) +
      L(" de los jugadores", " of players") + '">' +
      '<path class="curva-area" d="' + area + '"/><path class="curva-linea" d="' + linea + '"/>' +
      '<line class="curva-base" x1="16" x2="' + (W - 16) + '" y1="' + (H - pie) + '" y2="' + (H - pie) + '"/>' + eje +
      '<line class="curva-guia" id="curvaGuia" x1="0" x2="0" y1="' + top + '" y2="' + (H - pie) + '"/>' +
      '<line class="curva-tu" x1="' + tx.toFixed(1) + '" x2="' + tx.toFixed(1) + '" y1="' + (ty - 4).toFixed(1) + '" y2="' + (H - pie) + '"/>' +
      '<circle class="curva-punto" cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="7"/>' +
      '<text class="curva-tu-txt" x="' + tx.toFixed(1) + '" y="' + Math.max(12, ty - 14).toFixed(1) + '" text-anchor="' + ancla + '">' + L("TÚ", "YOU") + "</text></svg>";
    return {
      html: '<section class="panel curva"><h2>' + L("¿Qué tan alto volaste?", "How high did you fly?") + "</h2>" +
        '<p class="curva-txt">' + L("Volaste más alto que <b>", "You beat <b>") + frase(q) + L("</b> de los jugadores.", "</b> of players.") + "</p>" +
        '<div class="curva-box" id="curva">' + svg + '<div class="curva-tip" id="curvaTip" hidden></div></div>' +
        '<p class="nota">' + L("Es una estimación: todavía no hay puntajes de otros jugadores, así que la curva sale de cómo le suele ir a una persona en ",
          "This is an estimate: there are no scores from other players yet, so the curve comes from how a typical person does on ") +
        n + (n === 1 ? L(" consigna.", " prompt.") : L(" consignas.", " prompts.")) + "</p></section>",
      activar: function () {
        var box = $("curva"), tip = $("curvaTip"), guia = $("curvaGuia");
        if (!box) return;
        box.addEventListener("pointermove", function (e) {
          var r = box.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width * W;
          var pts = Math.round(Math.max(0, Math.min(max, (fx - 16) / (W - 32) * max)) / 5) * 5;
          tip.hidden = false;
          tip.textContent = meters(pts) + L(": más alto que ", ": beats ") + frase(pct(pts));
          tip.style.left = Math.max(90, Math.min(r.width - 90, e.clientX - r.left)) + "px";
          guia.setAttribute("x1", X(pts)); guia.setAttribute("x2", X(pts)); guia.style.opacity = 1;
        });
        box.addEventListener("pointerleave", function () { tip.hidden = true; guia.style.opacity = 0; });
      }
    };
  }

  // ---------- Diario: todas las respuestas de una consigna, con buscador ----------
  function cerrarRespuestas() { var c = $("respCapa"); if (c) c.remove(); }
  function respuestas(cat, r) {
    cerrarRespuestas();
    var p = null, lista = CC.cats[cat] ? CC.cats[cat].prompts : [];
    for (var i = 0; i < lista.length; i++) if (lista[i].q === r.q) { p = lista[i]; break; }
    if (!p) return;
    var anio = !!p.anio, todas = [];
    if (!anio) {
      // el nombre normalizado se calcula una vez: hay consignas con miles de respuestas
      todas = p.answers.map(function (a) { return { a: a, n: CC.norm(a.name) }; })
        .sort(function (x, y) { return y.a.tier - x.a.tier || (x.n < y.n ? -1 : x.n > y.n ? 1 : 0); });
    }
    var capa = document.createElement("div");
    capa.id = "respCapa"; capa.className = "capa";
    capa.innerHTML = '<section class="panel resp" role="dialog" aria-modal="true" aria-labelledby="respTit">' +
      '<h2 id="respTit">' + esc(qt(p.q)) + "</h2>" +
      '<p class="resp-tuya">' + L("Tu respuesta: ", "Your answer: ") + "<b>" + esc(r.ans ? an(r.ans, null, r.q) : "—") + "</b> " + chip(r.tier) +
      (r.tier >= 0 ? " +" + r.pts : "") + "</p>" +
      '<input id="respBusca" class="resp-busca" type="search" autocomplete="off" spellcheck="false" ' + (anio ? 'inputmode="numeric" ' : "") +
      'placeholder="' + (anio ? (p.num ? L("Prueba un número", "Try a number") : L("Prueba un año", "Try a year")) : L("Busca una respuesta", "Search an answer")) + '">' +
      '<div class="resp-lista" id="respLista" aria-live="polite"></div>' +
      '<div class="acts"><button class="btn" type="button" data-resp-cerrar="1">' + L("Cerrar", "Close") + "</button></div></section>";
    document.body.appendChild(capa);
    var caja = $("respBusca"), out = $("respLista"), tuya = r.ans ? CC.norm(r.ans) : "";
    function fila(nombre, t, extra) {
      return '<li class="' + (extra || "") + '"><span>' + nombre + "</span>" + chip(t) + "<b>+" + (t >= 0 ? TIERS[t].p : 0) + "</b></li>";
    }
    function pintarAnio(q) {
      var lim = rangoDe(p), html = "", m = q ? evaluarDe(q, p) : null;
      if (q && !m) html += '<p class="resp-nada">' + (p.num ? L("Escribe un número entre ", "Type a number between ") : L("Escribe un año entre ", "Type a year between ")) + lim[0] + L(" y ", " and ") + lim[1] + ".</p>";
      if (m) html += '<ul class="resp-ul">' + fila(esc(p.num ? numTxt(m.a.name, p.num) : q) + " · " + diferenciaAnio({ diferencia: m.diferencia }, p.num), m.a.tier, "tuya") + "</ul>";
      if (p.num) {
        var filasN = "";
        for (var tn = 5; tn >= 0; tn--) {
          var pc = PCT_NUM[tn] * (p.num.escala || 1), txtN = !pc ? L("Exacto: ", "Exact: ") + numTxt(p.anio, p.num)
            : numTxt(Math.max(lim[0], p.anio * (1 - pc)), p.num) + " – " + numTxt(Math.min(lim[1], p.anio * (1 + pc)), p.num) + " (±" + Math.round(pc * 1000) / 10 + " %)";
          filasN += fila(txtN, tn, r.tier === tn ? "tuya" : "");
        }
        out.innerHTML = html + '<ul class="resp-ul">' + filasN + "</ul>";
        return;
      }
      // la escala: qué tan lejos podía quedar el año para cada premio
      var margen = Historia.margenes, filas = "";
      for (var t = 5; t >= 0; t--) {
        var txt = !margen[t] ? L("El año exacto: ", "The exact year: ") + p.anio
          : Math.max(lim[0], p.anio - margen[t]) + "–" + Math.min(lim[1], p.anio + margen[t]) + " (±" + margen[t] + ")";
        filas += fila(txt, t, r.tier === t ? "tuya" : "");
      }
      out.innerHTML = html + '<ul class="resp-ul">' + filas + "</ul>";
    }
    function pintar() {
      var q = caja.value.trim();
      if (anio) return pintarAnio(q);
      var n = CC.norm(q), vis = n ? todas.filter(function (x) {
        var a = x.a;
        if (x.n.indexOf(n) >= 0) return true;
        for (var k = 0; k < a.keys.length; k++) if (a.keys[k].indexOf(n) >= 0) return true;
        return false;
      }) : todas;
      var MAX = 250, html = "", t = 99;
      vis.slice(0, MAX).forEach(function (x) {
        var a = x.a;
        if (a.tier !== t) {
          if (t !== 99) html += "</ul>";
          t = a.tier;
          html += '<h3 class="resp-nivel">' + chip(t) + " +" + TIERS[t].p + " pts</h3><ul class=\"resp-ul\">";
        }
        var es = tuya && (x.n === tuya || a.keys.indexOf(tuya) >= 0);
        html += '<li class="' + (es ? "tuya" : "") + '"><span>' + esc(an(a.name, a.keys, p.q)) + "</span></li>";
      });
      if (t !== 99) html += "</ul>";
      if (!vis.length) html = '<p class="resp-nada">' + L("Esa respuesta no estaba en la lista.", "That answer wasn't on the list.") + "</p>";
      else if (vis.length > MAX) html += '<p class="resp-nada">' + L("…y ", "…and ") + (vis.length - MAX) + L(" más. Usa el buscador para encontrarlas.", " more. Use the search to find them.") + "</p>";
      out.innerHTML = '<p class="resp-cuenta">' + (n ? vis.length + L(" de ", " of ") : "") + todas.length + L(" respuestas válidas", " valid answers") + "</p>" + html;
    }
    caja.addEventListener("input", pintar);
    pintar();
    caja.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-resp]");
    if (b && shown && shown.mode === "diario") { SFX.click(); return respuestas(shown.cat, shown.results[+b.dataset.resp]); }
    var capa = $("respCapa");
    if (capa && (e.target === capa || e.target.closest("[data-resp-cerrar]"))) { SFX.click(); cerrarRespuestas(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarRespuestas(); });

  var shown = null;
  function results(o) {
    stopTimer(); shown = o;
    vista = function () { results(Object.assign({}, o, { stored: true })); };
    var c = o.personal ? { color: PERS_COLOR } : CC.cats[o.cat], fin = MODES[o.mode].finite && o.mode !== "ronda";
    var hits = o.results.filter(function (r) { return r.tier >= 0; }).length;
    var avg = hits ? o.score / hits : 0;
    if (!o.stored) SFX.done(hits > 0, !!o.record);
    var say = !hits ? L("Hoy no despegué… ¡otra vez!", "Didn't take off this time… again!")
      : avg >= 75 ? L("¡GUAU! ¡Llegué hasta las estrellas!", "WOOF! I reached the stars!")
      : o.cat === "historia" ? L("¡Buen vuelo! Cada año cuenta.", "Nice flight! Every year counts.")
      : avg >= 45 ? L("¡Buen vuelo! Vi cosas muy raras allá arriba.", "Nice flight! I saw some rare stuff up there.")
      : L("Volé un poquito. La próxima, algo más raro.", "I flew a little. Next time, something rarer.");
    var meta = o.personal && o.personal.meta;
    if (meta && hits) say = o.score >= meta ? L("¡Llegamos a la meta! ¡Equipazo!", "We reached the goal! What a team!")
      : L("Casi… la meta estaba un poco más arriba.", "So close… the goal was a bit higher.");
    var rows = o.results.map(function (r, i) {
      var anio = r.anio ? '<small class="rt-anio">' + esc(correctoTxt(r)) +
        (r.ans ? " · " + diferenciaAnio(r) : "") + "</small>" : "";
      var cons = o.mode === "diario" ? '<button class="rt-ver" type="button" data-resp="' + i + '">' + esc(qt(r.q)) +
        "<small>" + L("Ver todas las respuestas", "See all answers") + "</small></button>" : esc(qt(r.q));
      var otras = r.otras ? '<small class="rt-anio party-otras">' + L("También dijeron: ", "Also said: ") + r.otras.map(function (a) {
        return esc(an(a.ans, null, r.q)) + " (" + (a.tier < 0 ? L("Nada", "Nothing") : tn(a.tier)) + ")";
      }).join(" · ") + "</small>" : "";
      return '<tr class="' + (r.tier < 0 ? "t-x" : "t-" + r.tier) + '" style="--i:' + i + '"><td>' + cons + "</td><td>" + esc(r.ans ? an(r.ans, null, r.q) : "—") + anio + otras + "</td><td>" +
        chip(r.tier) + "</td><td>+" + r.pts + "</td></tr>";
    }).join("");
    var curva = campana(o);
    // si eligió un emote en Mis mascotas, su mascota lo hace aquí
    var em = emoteElegido(), retrato = em ? Emotes.html(em, corgiDe(), 168) : Corgi.svg(corgiDe(), 168);
    // cuántos premios de cada nivel y el mejor hallazgo de la partida
    var porNivel = [0, 0, 0, 0, 0, 0], mejor = null;
    o.results.forEach(function (r) {
      if (r.tier < 0) return;
      porNivel[r.tier]++;
      if (!mejor || r.tier > mejor.tier || (r.tier === mejor.tier && r.pts > mejor.pts)) mejor = r;
    });
    var niveles = porNivel.map(function (n, t) {
      return '<li class="res-nivel t-' + t + (n ? "" : " cero") + '" style="--i:' + t + '" title="' + esc(tn(t)) + " · " + TIERS[t].p + ' pts">' +
        Corgi.item(t, 28) + "<b>×" + n + "</b><span>" + esc(tn(t)) + "</span></li>";
    }).join("");
    var mejorTxt = mejor ? (mejor.anio ? tuValorTxt(mejor) : an(mejor.ans, null, mejor.q)) : "";
    var datos = '<div class="res-datos">' +
      '<div class="res-dato"><span>' + L("Puntos", "Points") + "</span><b>" + o.score + "</b></div>" +
      '<div class="res-dato"><span>' + L("Aciertos", "Hits") + "</span><b>" + hits + (fin ? " / " + o.results.length : "") + "</b>" +
      (fin ? "" : "<small>" + o.results.length + L(" consignas", " prompts") + "</small>") + "</div>" +
      '<div class="res-dato res-mejor ' + (mejor ? "t-" + mejor.tier : "t-x") + '"><span>' + L("Mejor hallazgo", "Best find") + "</span>" +
      (mejor ? "<b>" + Corgi.item(mejor.tier, 22) + esc(tn(mejor.tier)) + "</b><small>" + esc(mejorTxt) + "</small>" : "<b>—</b>") + "</div></div>";
    show(
      '<header class="bar"><button class="btn ghost" data-go="home">' + L("Inicio", "Home") + "</button>" +
      '<h1 style="--c:' + c.color + '">' + catIcon(o.personal ? "personal" : o.cat, 22) + esc(cn(o.personal ? "personal" : o.cat)) + " · " + mn(o.mode) +
      (o.party ? " · PARTY" : "") + "</h1><span></span></header>" +
      '<main class="results" id="resultado" data-cat="' + esc(o.cat) + '">' +
      '<section class="panel score' + (o.record ? " con-record" : "") + '"><div class="stage">' + retrato +
      '</div><div class="res-cuerpo"><div class="bubble">' + say + "</div>" +
      '<div class="res-altura"><span class="res-lbl">' + L("Volaste", "You flew") +
      (o.record ? '<b class="rec">' + L("NUEVO RÉCORD", "NEW RECORD") + "</b>" : "") + "</span>" +
      '<div class="big" id="big">0 m</div>' +
      (fin ? '<span class="res-de">' + L("de ", "out of ") + meters(700) + L(" posibles", "") + "</span>" : "") + "</div>" +
      datos +
      '<ul class="res-niveles" aria-label="' + L("Premios por nivel", "Finds by level") + '">' + niveles + "</ul>" +
      (meta ? '<div class="sub meta-res' + (o.score >= meta ? " ok" : "") + '">' + Corgi.icon("bandera", 18) + (o.score >= meta
        ? L("¡Meta alcanzada! ", "Goal reached! ") + meters(meta)
        : L("Faltaron ", "Missed by ") + meters(meta - o.score) + L(" para la meta de ", " for the goal of ") + meters(meta)) + "</div>" : "") +
      (o.mode === "diario" ? '<div class="sub">' + L("Vuelve mañana por un diario nuevo.", "Come back tomorrow for a new daily.") + "</div>" : "") +
      '<div class="acts res-acts">' +
      (o.mode !== "diario" ? '<button class="btn" data-go="again">' + L("Jugar de nuevo", "Play again") + "</button>" : "") +
      '<button class="btn alt" data-go="share">' + L("Copiar resultado", "Copy result") + "</button>" +
      '<button class="btn ghost" data-go="home">' + L("Inicio", "Home") + "</button></div></div></section>" +
      curva.html +
      '<section class="panel"><h2>' + L("Tu vuelo", "Your flight") + "</h2>" +
      (o.mode === "diario" && rows ? '<p class="nota rt-nota">' + L("Toca una consigna para ver todas las respuestas que valían y cuántos puntos daba cada una.",
        "Tap a prompt to see every accepted answer and how many points each one gave.") + "</p>" : "") +
      (rows ? '<table class="rt"><tr><th>' + L("Consigna", "Prompt") + "</th><th>" + L("Tu respuesta", "Your answer") + "</th><th>" +
        L("Hallazgo", "Find") + "</th><th>Pts</th></tr>" + rows + "</table>" : "<p>" + L("No respondiste ninguna consigna.", "You didn't answer any prompt.") + "</p>") +
      "</section></main>"
    );
    if (curva.activar) curva.activar();
    var big = $("big"), t0 = performance.now();
    if (reduce) { big.textContent = meters(o.score); return; }
    (function step(now) {
      if (shown !== o || !big.isConnected) return;
      var k = Math.min(1, (now - t0) / 1200), e = 1 - Math.pow(1 - k, 3);
      big.textContent = meters(o.score * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
    setTimeout(function () { if (big.isConnected) big.textContent = meters(o.score); }, 1300);
  }

  function copy(text, btn) {
    function ok() { btn.textContent = L("Copiado", "Copied"); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) { btn.textContent = L("No se pudo copiar", "Couldn't copy"); }
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback);
    else fallback();
  }

  // ---------- jugador, candado del diario y tabla de posiciones ----------
  var retryFn = null, loginAfter = null, boardView = { cat: "clasica", modo: "diario" }, boardTok = 0;

  function enLinea(cat) { return Online.enabled && CC.cats[cat] && !CC.cats[cat].local; }
  function player() { return Online.enabled && save.player ? save.player : null; }
  function compact(res) {
    return res.map(function (r) { return { q: r.q, a: r.ans, t: r.tier, p: r.pts }; });
  }

  // Los envíos que fallan por falta de conexión se guardan y se reintentan al volver al inicio.
  function queue(job) { save.pending = (save.pending || []).concat([job]); persist(); }
  function send(job) {
    var p = player();
    if (!p || p.apodo !== job.apodo || !enLinea(job.cat)) return;
    var call = job.t === "diario" ? Online.terminar(p, job.cat, job.pts, job.res) : Online.record(p, job.cat, job.modo, job.pts);
    call.catch(function () { queue(job); });
  }
  function flush() {
    var list = save.pending || [];
    if (!player() || !list.length) return;
    save.pending = []; persist();
    list.forEach(send);
  }

  function panelPage(title, inner) {
    show(
      '<header class="bar"><button class="btn ghost" data-go="home">' + L("Inicio", "Home") + "</button>" +
      '<h1 style="--c:#f6c12d">' + esc(title) + "</h1><span></span></header>" +
      '<main class="login"><section class="panel">' + inner + "</section></main>"
    );
  }
  function wait(text) { panelPage(L("Un momento", "One moment"), '<p class="big-note">' + esc(text) + "</p>"); }
  function problem(text, retry) {
    retryFn = retry;
    panelPage(L("Sin conexión", "Offline"), "<p>" + esc(text) + '</p><div class="acts"><button class="btn" data-go="retry">' + L("Reintentar", "Retry") + "</button>" +
      '<button class="btn ghost" data-go="home">' + L("Volver", "Back") + "</button></div>");
  }

  function whoPanel() {
    if (!Online.enabled) return "";
    if (save.party) return '<section class="panel who"><h2>' + L("Jugador", "Player") + "</h2><p>" +
      L("El Diario y los récords Party se guardan en este dispositivo.", "Party dailies and records are saved on this device.") +
      '</p><button class="btn ghost" data-go="board">' + L("Ver tabla", "View leaderboard") + "</button></section>";
    return '<section class="panel who"><h2>' + L("Jugador", "Player") + "</h2>" + (save.player
      ? '<p class="whoami">' + L("Juegas como ", "Playing as ") + "<b>" + esc(save.player.apodo) + '</b></p><div class="acts">' +
        '<button class="btn" data-go="board">' + L("Tabla de posiciones", "Leaderboard") + "</button>" +
        '<button class="btn ghost small" data-go="logout">' + L("Cambiar", "Switch") + "</button></div>"
      : "<p>" + L("Entra con un apodo y un PIN para jugar el diario y aparecer en la tabla.", "Sign in with a nickname and a PIN to play the daily and appear on the leaderboard.") +
        '</p><div class="acts"><button class="btn" data-go="login">' + L("Entrar", "Sign in") + '</button><button class="btn ghost" data-go="board">' +
        L("Ver tabla", "View leaderboard") + "</button></div>") +
      "</section>";
  }

  function loginScreen(after, note) {
    loginAfter = after;
    panelPage(L("Jugador", "Player"),
      "<h2>" + L("Tu apodo y tu PIN", "Your nickname and PIN") + "</h2><p>" +
      L("Si el apodo es nuevo, se crea con ese PIN. Si ya existe, tienes que poner el mismo PIN. " +
        "El PIN sirve para que nadie más use tu nombre; no lo compartas.",
        "If the nickname is new, it's created with that PIN. If it already exists, you have to enter the same PIN. " +
        "The PIN keeps anyone else from using your name; don't share it.") + "</p>" +
      '<form id="loginform" class="lform" autocomplete="off">' +
      "<label>" + L("Apodo", "Nickname") + '<input id="lnick" type="text" maxlength="20" spellcheck="false" placeholder="' + L("2 a 20 caracteres", "2 to 20 characters") + '"></label>' +
      '<label>PIN<input id="lpin" type="password" maxlength="12" placeholder="' + L("4 a 12 caracteres", "4 to 12 characters") + '"></label>' +
      '<button class="btn" type="submit">' + L("Entrar", "Sign in") + "</button></form>" +
      '<div class="fb' + (note ? " bad" : "") + '" id="lerr">' + esc(note || "") + "</div>");
    var n = $("lnick"); if (n) n.focus();
  }

  var LOGIN_ERR = {
    apodo: ["El apodo debe tener de 2 a 20 caracteres: letras, números, punto, guion o guion bajo.",
      "Nicknames need 2 to 20 characters: letters, numbers, period, hyphen or underscore."],
    pin_formato: ["El PIN debe tener entre 4 y 12 caracteres.", "The PIN needs 4 to 12 characters."],
    apodo_parecido: ["Ya existe un apodo igual pero con otras mayúsculas o minúsculas. Escríbelo tal cual.",
      "That nickname already exists with different capitalization. Type it exactly."],
    pin: ["Ese apodo ya existe y el PIN no coincide.", "That nickname exists and the PIN doesn't match."]
  };

  function doLogin() {
    var nick = $("lnick").value.trim(), pin = $("lpin").value, err = $("lerr");
    if (!nick || !pin) { err.className = "fb bad"; err.textContent = L("Escribe tu apodo y tu PIN.", "Enter your nickname and PIN."); return; }
    err.className = "fb"; err.textContent = L("Entrando…", "Signing in…");
    Online.entrar({ apodo: nick, pin: pin }).then(function (r) {
      if (!r.ok) { err.className = "fb bad"; err.textContent = LOGIN_ERR[r.error] ? L(LOGIN_ERR[r.error][0], LOGIN_ERR[r.error][1]) : L("No se pudo entrar.", "Couldn't sign in."); return; }
      save.player = { apodo: nick, pin: pin };
      // los récords que ya tenías en este navegador también suben a la tabla
      Object.keys(save.best).forEach(function (cat) {
        if (!enLinea(cat)) return;
        Object.keys(save.best[cat]).forEach(function (modo) {
          if (save.best[cat][modo] > 0) queue({ t: "record", apodo: nick, cat: cat, modo: modo, pts: save.best[cat][modo] });
        });
      });
      persist(); flush();
      if (loginAfter) loginAfter(); else home();
    }).catch(function () {
      err.className = "fb bad"; err.textContent = L("No pude conectar con el servidor. Revisa tu conexión.", "Couldn't reach the server. Check your connection.");
    });
  }

  // Empezar una partida. El diario, con conexión, pasa antes por el servidor, que lleva la cuenta de quién ya lo jugó.
  function begin(cat, mode) {
    if (save.party || mode !== "diario" || !enLinea(cat)) return start(cat, mode);
    if (!save.player) return loginScreen(function () { begin(cat, mode); }, L("Para jugar el diario necesitas entrar.", "You need to sign in to play the daily."));
    var again = function () { begin(cat, mode); };
    wait(L("Consultando el diario de hoy…", "Checking today's daily…"));
    Online.fecha().then(function (fecha) {
      var d = save.daily[claveGuardado(cat)];
      if (d && d.date === fecha) return start(cat, "diario", fecha);
      return Online.iniciar(save.player, cat).then(function (r) {
        if (r.ok) return start(cat, "diario", String(r.fecha || fecha).slice(0, 10));
        if (r.error === "pin") { save.player = null; persist(); return loginScreen(again, L("El PIN ya no coincide. Entra otra vez.", "The PIN no longer matches. Sign in again.")); }
        if (r.error === "ya_jugado") return playedScreen(cat, r);
        return problem(L("No se pudo empezar el diario (", "Couldn't start the daily (") + r.error + ").", again);
      });
    }).catch(function () {
      problem(L("No hay conexión con el servidor. El diario la necesita para llevar la cuenta de quién ya lo jugó.",
        "No connection to the server. The daily needs it to keep track of who already played."), again);
    });
  }

  function playedScreen(cat, r) {
    panelPage(L("Diario de hoy", "Today's daily"),
      "<h2>" + L("Ya jugaste este diario", "You already played this daily") + "</h2><p>" + (r.terminado
        ? L("Tu resultado de hoy en ", "Your result today in ") + esc(cn(cat)) + L(" fue de <b>", " was <b>") + meters(r.puntos || 0) + "</b>."
        : L("Ya empezaste el diario de hoy en ", "You already started today's daily in ") + esc(cn(cat)) +
          L(" (quizá en otro dispositivo) y cuenta como jugado.", " (maybe on another device), so it counts as played.")) +
      "</p><p>" + L("Vuelve mañana por uno nuevo. Mientras tanto puedes jugar los otros modos.", "Come back tomorrow for a new one. Meanwhile you can play the other modes.") + "</p>" +
      '<div class="acts"><button class="btn" data-go="board">' + L("Ver la tabla", "View leaderboard") + "</button>" +
      '<button class="btn ghost" data-go="home">' + L("Inicio", "Home") + "</button></div>");
  }

  var BOARD_MODES = [["diario", "Hoy", "Today"], ["clasico", "Libre", "Free play"], ["sinfinal", "Sin final", "Endless"], ["contra", "Contrarreloj", "Time attack"]];
  function board() {
    vista = board;
    var tok = ++boardTok, v = boardView, me = save.player && save.player.apodo;
    var cats = CC.order.filter(function (id) { return !CC.cats[id].local; }).map(function (id) {
      return '<button class="tab' + (id === v.cat ? " on" : "") + '" data-bcat="' + id + '">' + esc(cn(id)) + "</button>";
    }).join("");
    var modes = BOARD_MODES.map(function (m) {
      return '<button class="tab' + (m[0] === v.modo ? " on" : "") + '" data-bmode="' + m[0] + '">' + L(m[1], m[2]) + "</button>";
    }).join("");
    show(
      '<header class="bar"><button class="btn ghost" data-go="home">' + L("Inicio", "Home") + "</button>" +
      '<h1 style="--c:#f6c12d">' + L("Tabla de posiciones", "Leaderboard") + "</h1><span></span></header>" +
      '<main class="login"><section class="panel"><div class="tabs">' + cats + '</div><div class="tabs">' + modes +
      '</div><div id="boardbody" class="boardbody"><p>' + L("Cargando…", "Loading…") + '</p></div></section></main>'
    );
    if (!Online.enabled) { $("boardbody").innerHTML = "<p>" + L("La tabla en línea todavía no está conectada.", "The online leaderboard isn't connected yet.") + "</p>"; return; }
    var req = v.modo === "diario" ? Online.tablaDiaria(v.cat) : Online.tablaRecords(v.cat, v.modo);
    req.then(function (rows) {
      if (tok !== boardTok || !$("boardbody")) return;
      if (!rows.length) {
        $("boardbody").innerHTML = "<p>" + (v.modo === "diario" ? L("Nadie ha terminado el diario de hoy todavía.", "Nobody has finished today's daily yet.") : L("Todavía no hay récords aquí.", "No records here yet.")) + "</p>";
        return;
      }
      $("boardbody").innerHTML = '<table class="rank"><tr><th>#</th><th>' + L("Jugador", "Player") + "</th><th>" + L("Profundidad", "Depth") + "</th><th>" + L("Puntos", "Points") + '</th></tr>' +
        rows.map(function (r, i) {
          return '<tr class="' + (r.apodo === me ? "me" : "") + '" style="--i:' + i + '"><td>' + (i + 1) + "</td><td>" + esc(r.apodo) +
            "</td><td>" + meters(r.puntos) + "</td><td>" + r.puntos + "</td></tr>";
        }).join("") + "</table>";
    }).catch(function () {
      if (tok === boardTok && $("boardbody")) $("boardbody").innerHTML = "<p>" + L("No pude cargar la tabla. Revisa tu conexión.", "Couldn't load the leaderboard. Check your connection.") + "</p>";
    });
  }

  // ---------- eventos ----------
  app.addEventListener("click", function (e) {
    var op = e.target.closest("[data-op]");
    if (op && G && G.phase === "ask" && G.ops && G.ops[+op.getAttribute("data-op")]) {
      return aceptar({ a: G.ops[+op.getAttribute("data-op")], fixed: true }, juntaRespuestas() ? G.opsRaw : $("ans").value.trim());
    }
    var el = e.target.closest("button");
    if (!el) return;
    SFX.click();
    if (el.dataset.corgi) { save.corgi = +el.dataset.corgi; persist(); return home(); }
    if (el.dataset.veh) { save.vehiculo = +el.dataset.veh; persist(); return home(); }
    if (el.dataset.mc) {
      if (el.dataset.mc === "pokemon") save.montura = +el.dataset.mi; else save.montCat[el.dataset.mc] = +el.dataset.mi;
      persist(); return home();
    }
    if (el.dataset.bcat) { boardView.cat = el.dataset.bcat; return board(); }
    if (el.dataset.bmode) { boardView.modo = el.dataset.bmode; return board(); }
    if (el.dataset.giro) return girar(+el.dataset.giro);
    if (el.dataset.carr) {
      var cr = $("carrusel");
      if (cr && cr._arrastre) { cr._arrastre = false; return; }
      return el.getAttribute("data-off") === "0" ? document.querySelector(".reto-jugar, .pers-op") && document.querySelector(".reto-jugar, .pers-op").focus() : elegirGlobo(el.dataset.carr);
    }
    if (el.dataset.pers) return persClick(el.dataset.pers, el.dataset.val);
    if (el.dataset.mode) return begin(el.dataset.cat, el.dataset.mode);
    switch (el.dataset.go) {
      case "login": return loginScreen(home);
      case "logout": save.player = null; persist(); return home();
      case "board": return board();
      case "retry": return retryFn && retryFn();
      case "home": return home();
      case "party": return cambiarParty();
      case "party-listo": return G && G.phase === "ask" && juntaRespuestas() && cerrarRondaParty();
      case "party-elegir": return mostrarEleccionParty(+el.dataset.partyIdx);
      case "party-cambiar": return mostrarEleccionParty(null);
      case "party-confirmar":
        if (!G || G.phase !== "elegir") return;
        var j = G.juntas[+el.dataset.partyIdx];
        if (j) return resolve(j.m, j.raw);
        return;
      case "skip": return G && G.phase === "ask" && !juntaRespuestas() && resolve(null, "Pasaste");
      case "next": return next();
      case "quit":
        if (!G || MODES[G.mode].finite) return home();
        return finish();
      case "again": return shown.personal ? otraPersonal(shown.personal, shown.mode) : start(shown.cat, shown.mode);
      case "share": return copy(shareText(shown), el);
      case "ajustes": return ajustes();
      case "closet": return irAPagina("closet");
      case "records": return irAPagina("records");
    }
  });
  app.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "loginform") return doLogin();
    submit();
  });
  // Personalizado: la barra de cuántas consignas cambia el número y las alturas de la meta sin volver a pintar el panel
  app.addEventListener("input", function (e) {
    if (e.target.id !== "persN") return;
    var c = persConf();
    c.n = +e.target.value; persConf(); persist();
    $("persNval").textContent = c.n;
    document.querySelectorAll("[data-meta-m]").forEach(function (s) { s.textContent = meters(PERS_METAS[s.getAttribute("data-meta-m")] * c.n); });
  });
  app.addEventListener("input", function (e) {
    var rango = $("anioRango"), campo = $("ans");
    if (!rango || !G || G.phase !== "ask" || (e.target !== rango && e.target !== campo)) return;
    G.anioElegido = true;
    if (e.target === rango) campo.value = rango.value;
    else {
      var anio = leerNum(campo.value.trim(), G.deck[G.idx]);
      if (anio === null) return;
      rango.value = anio;
    }
    var fb = $("fb");
    if (fb.classList.contains("bad")) {
      fb.className = "fb";
      fb.textContent = ayudaAnio(G.deck[G.idx]);
    }
  });

  // sonido al pasar sobre un botón y al teclear la respuesta
  var lastBtn = null;
  app.addEventListener("mouseover", function (e) {
    var b = e.target.closest("button");
    if (b && b !== lastBtn) SFX.hover();
    lastBtn = b;
  });
  app.addEventListener("keydown", function (e) {
    if (e.target.id === "ans" && e.key.length === 1) SFX.key();
    // dejar el Enter apretado no cuenta como dos: el segundo tiene que ser otra pulsación
    if (e.target.id === "ans" && e.key === "Enter" && e.repeat) e.preventDefault();
  });
  // Si cambia la respuesta ya acomodada, se quita el aviso y el siguiente Enter la revisa de nuevo
  app.addEventListener("input", function (e) {
    if (e.target.id !== "ans" || !G || G.phase !== "ask" || !G.lista) return;
    G.lista = null;
    $("fb").className = "fb"; $("fb").textContent = "";
    reaccionRespuesta();
  });

  // ---------- Ajustes: idioma y sonido ----------
  var vista = null, gear = $("ajustes");
  function paintGear() {
    gear.innerHTML = engrane(20);
    gear.title = L("Ajustes", "Settings"); gear.setAttribute("aria-label", gear.title);
  }
  function opcion(k, v, txt, on) {
    return '<button class="tab' + (on ? " on" : "") + '" type="button" data-aj="' + k + '" data-v="' + v + '" aria-pressed="' + on + '">' + txt + "</button>";
  }
  function cerrarAjustes() { var c = $("ajustesCapa"); if (c) c.remove(); }
  function controlVolumen(id, nombre, valor, activo) {
    return '<div class="aj-vol"><label for="vol' + id + '">' + nombre +
      '</label><output for="vol' + id + '" id="nivel' + id + '">' + valor + '%</output>' +
      '<input type="range" id="vol' + id + '" min="0" max="100" step="1" value="' + valor +
      '" aria-valuetext="' + valor + '%"' + (activo ? '' : ' disabled') + '></div>';
  }
  function conectarVolumen(id, canal) {
    var barra = $("vol" + id);
    barra.addEventListener("input", function () {
      var valor = +barra.value;
      $("nivel" + id).textContent = valor + "%";
      barra.setAttribute("aria-valuetext", valor + "%");
      canal.setVolume(valor);
      save["volumen" + id] = valor;
    });
    barra.addEventListener("change", function () {
      persist();
      // Una muestra al soltar la barra, sin encadenar sonidos durante el arrastre.
      if (canal === SFX && +barra.value > 0) SFX.click();
    });
  }
  function ajustes(otraVez) {
    cerrarAjustes();
    if (!otraVez) verCodigo = false;
    var capa = document.createElement("div");
    capa.id = "ajustesCapa"; capa.className = "capa";
    capa.innerHTML = '<section class="panel ajustes' + (otraVez ? " quieta" : "") + '" role="dialog" aria-modal="true" aria-labelledby="ajTit">' +
      '<h2 id="ajTit">' + L("Ajustes", "Settings") + "</h2>" +
      '<div class="aj-fila"><span>' + L("Idioma", "Language") + '</span><div class="aj-ops">' +
      opcion("lang", "es", "Español", LANG === "es") + opcion("lang", "en", "English", LANG === "en") + "</div></div>" +
      (LANG === "en" ? '<p class="aj-nota">The answer bank is in Spanish. Common words and most names also work in English, ' +
        "and answers show in English when the game knows the translation.</p>" : "") +
      '<div class="aj-fila"><span>' + L("Sonido", "Sound") + '</span><div class="aj-ops">' +
      opcion("sound", "1", L("Sí", "On"), save.sound !== false) + opcion("sound", "0", L("No", "Off"), save.sound === false) + "</div></div>" +
      controlVolumen("Efectos", L("Volumen de efectos", "Effects volume"), save.volumenEfectos, save.sound !== false) +
      '<div class="aj-fila"><span>' + L("Música", "Music") + '</span><div class="aj-ops">' +
      opcion("musica", "1", L("Sí", "On"), save.musica !== false) + opcion("musica", "0", L("No", "Off"), save.musica === false) + "</div></div>" +
      controlVolumen("Musica", L("Volumen de música", "Music volume"), save.volumenMusica, save.musica !== false) +
      '<div class="aj-fila"><span>' + L("Tema", "Theme") + '</span><div class="aj-ops">' +
      opcion("tema", "auto", L("Auto", "Auto"), temaElegido() === "auto") + opcion("tema", "claro", L("Claro", "Light"), temaElegido() === "claro") +
      opcion("tema", "oscuro", L("Oscuro", "Dark"), temaElegido() === "oscuro") + "</div></div>" +
      (save.party ? '<p class="aj-nota">' + L("En modo Party siempre es oscuro.", "Party mode is always dark.") + "</p>"
        : temaElegido() === "auto" ? '<p class="aj-nota">' + L("Auto: oscuro de noche o si tu dispositivo está en modo oscuro.", "Auto: dark at night or when your device is in dark mode.") + "</p>" : "") +
      (verCodigo
        ? '<form class="aj-codigo" id="ajCodigo"><input id="ajCodigoTxt" type="text" autocomplete="off" spellcheck="false" maxlength="30" placeholder="' +
          L("Escribe un código", "Type a code") + '"><button class="btn small" type="submit">' + L("Usar", "Use") + '</button></form><p class="aj-nota" id="ajCodigoMsg" aria-live="polite"></p>'
        : '<div class="aj-fila"><span>' + L("Código", "Code") + '</span><div class="aj-ops"><button class="tab" type="button" data-aj="codigo">' + L("Escribir", "Enter") + "</button></div></div>") +
      // Party se prende y se apaga aquí, fuera de una partida
      (G ? "" : '<button class="btn aj-party" type="button" data-aj="party">' +
        (save.party ? L("Volver al modo normal", "Back to normal mode") : L("Modo Party", "Party Mode")) + "</button>" +
        '<p class="aj-nota">' + (save.party ? L("Estás en modo Party.", "You're in Party mode.")
          : L("Para jugar en grupo: todos escriben, se juntan las respuestas y escogen una.", "For groups: everyone types, answers are pooled and you pick one.")) + "</p>") +
      '<div class="acts"><a class="btn ghost" href="arte/viaje-pokemon/creditos.html?v=7" target="_blank" rel="noopener">' +
      L("Créditos", "Credits") + '</a><button class="btn" type="button" data-aj="cerrar">' + L("Listo", "Done") + "</button></div></section>";
    document.body.appendChild(capa);
    conectarVolumen("Efectos", SFX);
    conectarVolumen("Musica", Musica);
    var on = verCodigo ? $("ajCodigoTxt") : capa.querySelector(".tab.on");
    if (on) on.focus({ preventScroll: true });
  }
  // Códigos secretos (Ajustes → Código). "shiny": las monturas de Pokémon salen variocolor (se quita igual).
  // "corgitodo" (para probar): suma 100 huesos de oro y 4,500 huellas encima de lo que ya tienes, y abre todo.
  // "corginada" lo deshace: resta lo mismo y vuelve a cerrar lo que se abrió con el código.
  var verCodigo = false, BONUS_DORADOS = 100, BONUS_HUELLAS = 4500;
  function usarCodigo(txt) {
    var c = String(txt || "").trim().toLowerCase(), msg = $("ajCodigoMsg");
    if (!c) return;
    if (c === "shiny") {
      save.shiny = !save.shiny; persist(); Corgi.setShiny(save.shiny);
      if (msg) msg.textContent = "";
      // el inicio se vuelve a pintar para que se vean las monturas nuevas
      if (!G && vista) { vista(); ajustes(true); }
    } else if (c === "corgitodo") {
      if (save.bonusPrueba) { if (msg) msg.textContent = L("Ya está puesto. Usa corginada para quitarlo.", "Already on. Use corginada to undo it."); }
      else {
        abiertos(); // que paseYa tenga lo que ya era tuyo antes del código
        var antes = Object.assign({}, save.premiosTemp);
        save.bonusPrueba = { paseYa: save.paseYa, premios: [] };
        save.dorados = (+save.dorados || 0) + BONUS_DORADOS;
        temp().huellas += BONUS_HUELLAS; save.huellas += BONUS_HUELLAS;
        guardarPremios();
        save.bonusPrueba.premios = Object.keys(save.premiosTemp).filter(function (id) { return !antes[id]; });
        persist();
        if (msg) msg.textContent = L("¡Listo! +100 huesos de oro y +4,500 huellas.", "Done! +100 golden bones and +4,500 paw prints.");
        if (!G && vista) vista();
      }
    } else if (c === "corginada" || c === "coordinada") {
      var b = save.bonusPrueba;
      if (!b) { if (msg) msg.textContent = L("No hay nada que quitar.", "Nothing to undo."); }
      else {
        save.dorados = Math.max(0, (+save.dorados || 0) - BONUS_DORADOS);
        temp().huellas = Math.max(0, temp().huellas - BONUS_HUELLAS); save.huellas = Math.max(0, save.huellas - BONUS_HUELLAS);
        save.paseYa = b.paseYa;
        b.premios.forEach(function (id) { delete save.premiosTemp[id]; });
        delete save.bonusPrueba; persist();
        // lo que el código abrió ya está cargado (mascota, monturas): se vuelve a abrir el juego para quitarlo
        location.reload();
      }
    } else if (msg) msg.textContent = L("Ese código no hace nada.", "That code does nothing.");
    var t = $("ajCodigoTxt");
    if (t) { t.value = ""; t.focus(); }
  }
  document.addEventListener("submit", function (e) {
    if (e.target.id !== "ajCodigo") return;
    e.preventDefault();
    usarCodigo($("ajCodigoTxt").value);
  });
  function cambiarIdioma(l) {
    if (l === LANG) return;
    LANG = l; save.lang = l; persist();
    document.documentElement.lang = l;
    paintGear();
    if (G && $("q")) {
      // a media partida solo se traduce la consigna en pantalla; el resto cambia en la siguiente
      pintarConsigna($("q"), qt(G.deck[G.idx].q));
    } else if (vista) vista();
  }
  document.addEventListener("click", function (e) {
    var capa = $("ajustesCapa");
    if (!capa) return;
    var b = e.target.closest("[data-aj]");
    if (!b) { if (e.target === capa) cerrarAjustes(); return; }
    SFX.click();
    if (b.dataset.aj === "cerrar") return cerrarAjustes();
    if (b.dataset.aj === "party") { cerrarAjustes(); return cambiarParty(); }
    if (b.dataset.aj === "lang") cambiarIdioma(b.dataset.v);
    if (b.dataset.aj === "sound") { save.sound = b.dataset.v === "1"; SFX.setOn(save.sound); persist(); }
    if (b.dataset.aj === "musica") { save.musica = b.dataset.v === "1"; Musica.setOn(save.musica); persist(); }
    if (b.dataset.aj === "tema") { save.tema = b.dataset.v; persist(); aplicarTema(); }
    if (b.dataset.aj === "codigo") verCodigo = true;
    ajustes(true);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && $("ajustesCapa")) { cerrarAjustes(); var a = $("ans"); if (a) a.focus(); }
  });
  // ---------- Clóset: puntos dorados, pase de 30 accesorios y monturas ----------
  // Cada respuesta de 100 pts (Hueso de Oro) da 1 punto dorado; las demás no dan nada. Los accesorios del pase
  // se abren en orden con los puntos juntados (no se gastan): del 1 al 10 cuestan 1, del 11 al 20 cuestan 3, del 21 al 25 cuestan 4 y los últimos cinco (los de oro) 8:
  // el último pide 100 en total. Lo que ya se había abierto con los precios de antes (1, 2 y 3) no se vuelve a cerrar.
  var SLOTS = [["cabeza", "Cabeza", "Head"], ["cara", "Cara", "Face"], ["cuello", "Cuello", "Neck"], ["cuerpo", "Cuerpo", "Body"]];
  var closetTab = "pase", closetCorgi = null, monturaVista = null;
  // Los pases (dorado y mensual) tienen su propia página; el Clóset se queda con Mis mascotas y Monturas.
  // closetTab es la pestaña abierta; cada página recuerda la última que se vio.
  var TABS_PAG = { pases: ["pase", "pasemon"], closet: ["corgis", "monturas"] }, ultTab = { pases: "pase", closet: "corgis" };
  function paginaDeTab(t) { return TABS_PAG.pases.indexOf(t) >= 0 ? "pases" : "closet"; }
  function costoPase(i) { return i < 10 ? 1 : i < 20 ? 3 : i < 25 ? 4 : 8; }
  function metaPase(i) { var t = 0; for (var k = 0; k <= i; k++) t += costoPase(k); return t; }
  function abiertos() {
    var n = 0, total = Corgi.accesorios.length;
    while (n < total && metaPase(n) <= save.dorados) n++;
    if (save.paseYa == null) { // una sola vez: lo que tenía con los precios viejos
      var viejo = 0, t = 0;
      while (viejo < total && (t += viejo < 10 ? 1 : viejo < 20 ? 2 : 3) <= save.dorados) viejo++;
      save.paseYa = viejo; persist();
    }
    if (n > save.paseYa) { save.paseYa = n; persist(); }
    return Math.max(n, save.paseYa);
  }
  function accAbierto(id) {
    var n = abiertos();
    return Corgi.accesorios.some(function (a, i) { return a.id === id && i < n; });
  }
  function ganarDorado() {
    var antes = abiertos();
    save.dorados++; persist();
    var nuevo = abiertos() > antes ? Corgi.accesorios[antes] : null;
    var el = document.createElement("div");
    el.className = "dorado-aviso"; el.setAttribute("role", "status");
    el.innerHTML = Corgi.item(5, 22) + "<span>" + L("+1 punto dorado", "+1 golden point") +
      (nuevo ? "</span>" + Corgi.accSvg(nuevo.id, 24) + "<span>" + L("¡Nuevo en el pase dorado: ", "New in the golden pass: ") + esc(L(nuevo.n, nuevo.en)) + "!" : "") + "</span>";
    document.body.appendChild(el);
    quitar(el, nuevo ? 4200 : 2800);
    if (nuevo) el.style.animationDuration = "4.2s";
  }
  // Pase al estilo del rango de coronas de Fall Guys: insignia con el nivel a la izquierda, el corgi en su pedestal
  // con la recompensa elegida, su ficha a la derecha y abajo la pista de recompensas con números y flechas.
  var paseSel = null;
  var RAREZA = [["Común", "Common", "comun"], ["Épico", "Epic", "epico"], ["Legendario", "Legendary", "legend"], ["Dorado", "Golden", "oro"]];
  function rarezaDe(i) { return RAREZA[Corgi.accesorios[i].luces ? 3 : i < 10 ? 0 : i < 20 ? 1 : 2]; }
  function clPase() {
    var n = abiertos(), lista = Corgi.accesorios, total = lista.length;
    if (paseSel === null) paseSel = Math.min(n, total - 1);
    var sel = lista[paseSel], ok = paseSel < n, rz = rarezaDe(paseSel), v = closetCorgi;
    var at = Object.assign({}, save.atuendos[v] || {}), puesto = at[sel.slot] === sel.id;
    at[sel.slot] = sel.id;
    var slot = SLOTS.filter(function (s) { return s[0] === sel.slot; })[0];
    var falta = metaPase(paseSel) - save.dorados;
    var boton = ok
      ? '<button class="fg-boton" type="button" data-cl="pponer" data-v="' + sel.id + '">' + (puesto ? L("Puesto ✓", "Equipped ✓") : L("Ponérselo", "Equip")) + "</button>"
      : '<button class="fg-boton" type="button" disabled>' + Corgi.item(5, 16) + L("Faltan " + falta, falta + " to go") + "</button>";
    var pista = lista.map(function (a, i) {
      var r = rarezaDe(i)[2];
      return '<li><button class="fg-carta r-' + r + (i < n ? " ok" : "") + (i === paseSel ? " sel" : "") + '" type="button" data-cl="psel" data-v="' + i +
        '" aria-label="' + (i + 1) + ". " + esc(L(a.n, a.en)) + '" aria-pressed="' + (i === paseSel) + '">' + Corgi.accSvg(a.id, i === paseSel ? 52 : 42) +
        (i < n ? '<i class="fg-check" aria-hidden="true"></i>' : '<small>' + Corgi.item(5, 11) + metaPase(i) + "</small>") + "</button>" +
        '<div class="fg-nivel"><span class="fg-num' + (i < n ? " ok" : "") + '">' + (i + 1) + "</span>" +
        (i < total - 1 ? '<span class="fg-chevs' + (i < n - 1 ? " on" : i === n - 1 ? " medio" : "") + '"><i></i><i></i><i></i></span>' : "") + "</div></li>";
    }).join("");
    return '<div class="fg">' +
      '<div class="fg-izq"><h3 class="fg-tit">' + L("Pase dorado", "Golden pass") + "</h3>" +
      '<div class="fg-insignia"><div class="fg-escudo"><b>' + n + "</b></div>" +
      '<div><span class="fg-pill">' + Corgi.item(5, 18) + save.dorados + "</span>" +
      '<span class="fg-pill">' + n + " / " + total + "</span></div></div>" +
      '<p class="fg-falta">' + (n < total ? L("Te faltan " + (metaPase(n) - save.dorados) + " para el " + (n + 1), (metaPase(n) - save.dorados) + " more for #" + (n + 1))
        : L("¡Pase completo!", "Pass complete!")) + "</p>" +
      '<p class="fg-ayuda">' + L("1 punto dorado por cada respuesta de 100 pts.", "1 golden point per 100-pt answer.") + "</p></div>" +
      '<div class="fg-centro"><div class="fg-corgi">' + Corgi.svg(v, 220, "", at) + '</div><div class="fg-pedestal"><span>' + esc(Corgi.variants[v].name) + "</span></div></div>" +
      '<div class="fg-der"><span class="fg-rareza r-' + rz[2] + '">' + L(rz[0], rz[1]) + "</span>" +
      '<h3 class="fg-nombre">' + esc(L(sel.n, sel.en)) + "</h3>" +
      '<p class="fg-tipo">' + L(slot[1], slot[2]) + " · " + L("Nivel ", "Level ") + (paseSel + 1) + "</p>" + boton + "</div>" +
      '<button class="fg-flecha izq" type="button" data-cl="pmov" data-v="-1" aria-label="' + L("Anterior", "Previous") + '"' + (paseSel ? "" : " disabled") + "></button>" +
      '<button class="fg-flecha der" type="button" data-cl="pmov" data-v="1" aria-label="' + L("Siguiente", "Next") + '"' + (paseSel < total - 1 ? "" : " disabled") + "></button>" +
      '<ol class="fg-pista">' + pista + "</ol></div>";
  }
  // La estela elegida (Monturas), solo si la tiene. En Deportes no hay estela: van corriendo.
  function estelaElegida() {
    if (!save.estela || !window.Desfile || !window.Estelas) return null;
    return Desfile.estelas().some(function (a) { return a.modelo === save.estela; }) ? save.estela : null;
  }
  function estelaDe(cat) {
    var e = cat === "deportes" ? null : estelaElegida();
    return e ? Estelas.viaje(e, cat === "clasica" || !(window.Viajes && Viajes.tiene(cat)) ? "abajo" : "izq") : "";
  }
  // El emote elegido, solo si de verdad lo tiene
  function emoteElegido() {
    if (!save.emote || !window.Desfile || !window.Emotes) return null;
    return Desfile.emotes().some(function (a) { return a.modelo === save.emote; }) ? save.emote : null;
  }
  // Rareza de cada mascota (la decidió el dueño)
  var RAREZA_MASCOTA = { Donna: 0, Jaquavius: 1, Brady: 1, Niebla: 2, Nube: 2, Yuzu: 3 };
  var RAREZAS_MASCOTA = [["Común", "Common", "comun"], ["Raro", "Rare", "raro"], ["Épico", "Epic", "epico"], ["Legendario", "Legendary", "legend"]];
  function rarezaMascota(i) { var x = Corgi.variants[i]; return RAREZAS_MASCOTA[x && RAREZA_MASCOTA[x.name] || 0]; }
  function clCorgis() {
    var v = closetCorgi, at = save.atuendos[v] || {}, n = abiertos(), rzv = rarezaMascota(v);
    var picks = Corgi.variants.map(function (x, i) {
      return '<button class="pick r-' + rarezaMascota(i)[2] + (i === v ? " on" : "") + '" type="button" data-cl="corgi" data-v="' + i + '" aria-pressed="' + (i === v) + '">' + Corgi.svg(i, 40) + "<span>" + esc(x.name) + "</span></button>";
    }).join("");
    var op = function (k, s, val, on, dentro, titulo, cls) {
      return '<button class="cl-op' + (on ? " on" : "") + (cls ? " " + cls : "") + '" type="button" data-cl="' + k + '" data-s="' + s + '" data-v="' + val + '" aria-pressed="' + on + '"' +
        (titulo ? ' title="' + esc(titulo) + '" aria-label="' + esc(titulo) + '"' : "") + ">" + dentro + "</button>";
    };
    var lugar = SLOTS.filter(function (s) { return s[0] === Corgi.slotPropio[v]; })[0];
    var filas = '<div class="cl-slot propio"><span>' + L("Lo que ya trae", "Signature item") + '</span><div class="cl-ops">' +
      op("propio", "", at.propio === false ? "1" : "0", at.propio !== false, at.propio !== false ? L("Puesto ✓", "On ✓") : L("Quitado", "Off")) +
      (at[lugar[0]] ? "<em>" + L("Se quita mientras traiga algo en " + lugar[1].toLowerCase() + ".", "Hidden while wearing something on the " + lugar[2].toLowerCase() + ".") + "</em>" : "") + "</div></div>";
    filas += SLOTS.map(function (s) {
      var ops = Corgi.accesorios.filter(function (a, i) { return a.slot === s[0] && i < n; });
      return '<div class="cl-slot"><span>' + L(s[1], s[2]) + '</span><div class="cl-ops">' + op("poner", s[0], "", !at[s[0]], L("Nada", "None")) +
        ops.map(function (a) {
          return op("poner", s[0], a.id, at[s[0]] === a.id, Corgi.accSvg(a.id, 30), L(a.n, a.en), "r-" + rarezaDe(Corgi.accesorios.indexOf(a))[2]);
        }).join("") +
        (ops.length ? "" : "<em>" + L("Aún no tienes", "None yet") + "</em>") + "</div></div>";
    }).join("");
    picks += bloqueados("raza", function (a) { return Desfile.perro(40); });
    var mios = window.Desfile && window.Emotes ? Desfile.emotes() : [], em = emoteElegido();
    filas += '<div class="cl-slot cl-emote"><span>' + L("Emote en el resultado", "Results emote") + '</span><div class="cl-ops">' +
      op("emote", "", "", !em, L("Nada", "None")) +
      mios.map(function (a) { return op("emote", "", a.modelo, em === a.modelo, Emotes.html(a.modelo, v, 30), L(a.n[0], a.n[1])); }).join("") +
      (mios.length ? "" : "<em>" + L("Gánalos en el pase mensual", "Earn them in the monthly pass") + "</em>") + "</div></div>";
    return '<h3 class="picks-t">' + L("Tu mascota", "Your pet") + '</h3><div class="picks cl-picks">' + picks + "</div>" +
      '<div class="cl-vestidor"><div class="cl-retrato"><div class="cl-flota" data-cl="ropa">' + (em ? Emotes.html(em, v, 144) : Corgi.svg(v, 144)) +
      '</div><div class="fg-pedestal cl-pedestal"><span>' + esc(Corgi.variants[v].name) + '</span></div><span class="fg-rareza cl-rareza r-' + rzv[2] + '">' + L(rzv[0], rzv[1]) + "</span></div><div>" + filas + "</div></div>";
  }
  // Monturas de todas las categorías: los globos de Clásica y las de las categorías con viaje propio
  // Arriba, en grande, la última montura que tocaste con tu corgi encima
  function vistaMontura() {
    var mv = monturaVista && (monturaVista.s === "clasica" || monturasDe(monturaVista.s)) ? monturaVista : { s: "clasica", v: save.vehiculo || 0 };
    var grande, nombre;
    if (mv.s === "clasica") {
      var veh = Corgi.vehiculos[mv.v] || Corgi.vehiculos[0];
      grande = Corgi.flyer(closetCorgi, mv.v, 120, "idle");
      nombre = L(veh.name, veh.en);
    } else {
      var id = monturasDe(mv.s)[mv.v] || monturasDe(mv.s)[0], w = Corgi.viajeros[id].w, nom = Corgi.nombresMontura[id] || [id, id];
      grande = Corgi.viajero(closetCorgi, id, w > 100 ? 330 : w > 80 ? 270 : 210);
      nombre = L(nom[0], nom[1]);
    }
    return '<div class="cl-vista"><div class="cl-vista-esc' + (mv.s === "historia" ? " cl-vista-auto" : "") + '"><span class="cl-con-estela">' + grande + estelaDe(mv.s) + '</span></div><div class="cl-vista-info"><span class="fg-rareza">' + esc(cn(mv.s)) + "</span>" +
      '<h3 class="fg-nombre">' + esc(nombre) + '</h3><p class="fg-tipo">' + esc(Corgi.variants[closetCorgi].name) + " · " + L("Puesta ✓", "Selected ✓") + "</p></div></div>";
  }
  // Lo del pase mensual que aún no tienes: silueta negra; al tocarla abre el pase
  function bloqueados(cat, dibujo) {
    if (!window.Desfile) return "";
    return Desfile.pendientes().filter(function (a) { return a.cat === cat; }).map(function (a) {
      var t = L("Se desbloquea en el pase mensual, nivel ", "Unlocks in the monthly pass, level ") + a.nivel;
      return '<button class="pick bloq' + (cat === "raza" ? "" : " mon") + '" type="button" data-cl="tab" data-v="pasemon" data-n="' + a.nivel + '" title="' + t + '" aria-label="' + t + '">' +
        dibujo(a) + "<span>" + L("Nivel ", "Level ") + a.nivel + "</span></button>";
    }).join("");
  }
  function clMonturas() {
    var globos = Corgi.vehiculos.map(function (veh, i) {
      if (!ofrecida("clasica", i)) return "";
      return '<button class="pick mon' + (i === (save.vehiculo || 0) ? " on" : "") +
        '" type="button" data-cl="montura" data-s="clasica" data-v="' + i + '">' +
        Corgi.flyer(closetCorgi, i, 36) + "<span>" + esc(L(veh.name, veh.en)) + "</span></button>";
    }).join("");
    var mv = monturaVista || { s: "clasica", v: save.vehiculo || 0 };
    var colores = window.Desfile ? Desfile.selector(mv.s, mv.v, L) : "";
    var mias = window.Desfile && window.Estelas ? Desfile.estelas() : [], est = estelaElegida();
    colores += '<div class="cl-slot cl-estela"><span>' + L("Estela", "Trail") + '</span><div class="cl-ops">' +
      '<button class="cl-op' + (est ? "" : " on") + '" type="button" data-cl="estela" data-v="" aria-pressed="' + !est + '">' + L("Nada", "None") + "</button>" +
      mias.map(function (a) {
        var on = est === a.modelo, n = esc(L(a.n[0], a.n[1]));
        return '<button class="cl-op' + (on ? " on" : "") + '" type="button" data-cl="estela" data-v="' + a.modelo + '" aria-pressed="' + on + '" title="' + n + '" aria-label="' + n + '">' + Estelas.icono(a.modelo, 30) + "</button>";
      }).join("") + (mias.length ? "" : "<em>" + L("Gánalas en el pase mensual", "Earn them in the monthly pass") + "</em>") + "</div></div>";
    var sombra = function (a) { return Desfile.dibujo(a.modelo, closetCorgi, 58, true); };
    globos += bloqueados("clasica", sombra);
    return vistaMontura() + colores + '<h3 class="picks-t">' + esc(cn("clasica")) + '</h3><div class="picks mons">' + globos + "</div>" +
      CC.order.filter(monturasDe).map(function (cat) {
        var piloto = closetCorgi;
        return '<h3 class="picks-t">' + esc(cn(cat)) + '</h3><div class="picks mons">' + monturasDe(cat).map(function (id, i) {
          if (!ofrecida(cat, i)) return "";
          var nom = Corgi.nombresMontura[id] || [id, id];
          return '<button class="pick mon' + (i === idxMontura(cat) ? " on" : "") + '" type="button" data-cl="montura" data-s="' + cat + '" data-v="' + i + '">' +
            Corgi.viajero(piloto, id, 58) + "<span>" + esc(L(nom[0], nom[1])) + "</span></button>";
        }).join("") + bloqueados(cat, sombra) + "</div>";
      }).join("");
  }

  // ---------- Páginas del menú: Clóset · Corgillion · Récords ----------
  // Un carrusel grande arriba (como las pestañas de Fall Guys): la del centro es la página abierta y se gira
  // con las flechas, tocando la de un lado o con Q y E. Cada página cambia el fondo.
  var PAGINAS = ["misiones", "pases", "closet", "juego", "records"], navPag = null, paginaVista = null, dirPagina = 0;
  function nombrePagina(id) { return id === "pases" ? L("Pases", "Passes") : id === "closet" ? L("Clóset", "Closet") : id === "records" ? L("Récords", "Records") : id === "misiones" ? L("Misiones", "Missions") : "Corgillion"; }
  function iconoPagina(id, s) {
    return id === "pases" ? Corgi.item(5, s) : id === "closet" ? Corgi.icon("gancho", s) : id === "records" ? Corgi.icon("trofeo", s) : id === "misiones" ? huella(s) : Corgi.svg(corgiDe(), s);
  }
  function ponerPagina(id) {
    if (!navPag) {
      navPag = document.createElement("nav");
      navPag.id = "paginas"; navPag.className = "paginas";
      document.body.insertBefore(navPag, app);
      navPag.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b) return;
        SFX.click();
        if (b.dataset.pgiro) girarPagina(+b.dataset.pgiro);
        else if (b.dataset.pag) irAPagina(b.dataset.pag);
      });
    }
    if (navPag.dataset.lang !== LANG) {
      navPag.dataset.lang = LANG;
      navPag.setAttribute("aria-label", L("Secciones", "Sections"));
      navPag.innerHTML = '<button class="pag-flecha izq" type="button" data-pgiro="-1" aria-label="' + L("Anterior", "Previous") + '"></button>' +
        '<div class="pag-pista">' + PAGINAS.map(function (p) {
          return '<button class="pag" type="button" data-pag="' + p + '"><span class="pag-ic">' + iconoPagina(p, 34) + "</span><b>" + nombrePagina(p) + "</b>" +
            (p === "pases" ? '<span class="pag-badge dor">' + Corgi.item(5, 14) + "<i></i></span>" : "") +
            (p === "misiones" ? '<span class="pag-badge ms-badge"><i></i></span>' : "") + "</button>";
        }).join("") + '<span class="pag-puntos" aria-hidden="true">' + PAGINAS.map(function () { return "<i></i>"; }).join("") + "</span>" + '</div><button class="pag-flecha der" type="button" data-pgiro="1" aria-label="' + L("Siguiente", "Next") + '"></button>';
    }
    var k = PAGINAS.indexOf(id);
    navPag.querySelectorAll(".pag").forEach(function (b, i) {
      var previo = b.getAttribute("data-off"), nuevo = desfase(i, k, PAGINAS.length);
      b.classList.toggle("pag-salto", previo !== null && Math.abs(+previo - nuevo) > 1);
      b.setAttribute("data-off", nuevo);
      b.setAttribute("aria-current", nuevo === 0 ? "page" : "false");
      b.tabIndex = nuevo === 0 ? -1 : 0;
    });
    navPag.querySelector('[data-pag="juego"] .pag-ic').innerHTML = iconoPagina("juego", 34);
    navPag.querySelector(".pag-badge.dor i").textContent = save.dorados;
    var listas = porCobrar(), mb = navPag.querySelector(".ms-badge");
    mb.hidden = !listas; mb.firstChild.textContent = listas;
    navPag.classList.toggle("ms-listas", listas > 0);
    navPag.querySelectorAll(".pag-puntos i").forEach(function (p, i) { p.className = i === k ? "on" : ""; });
    document.body.classList.add("con-paginas");
    document.body.setAttribute("data-pagina", id);
    paginaVista = id;
  }
  function irAPagina(id) {
    if (id === paginaVista && document.body.classList.contains("con-paginas")) return;
    var a = PAGINAS.indexOf(paginaVista);
    dirPagina = a < 0 ? 0 : desfase(PAGINAS.indexOf(id), a, PAGINAS.length) > 0 ? 1 : -1;
    if (TABS_PAG[id]) { closetTab = ultTab[id]; closet(); } else if (id === "records") recordsPage(); else if (id === "misiones") misionesPage(); else home();
  }
  function girarPagina(d) {
    var n = PAGINAS.length, k = Math.max(0, PAGINAS.indexOf(paginaVista));
    irAPagina(PAGINAS[(k + d + n) % n]);
  }
  // Vuelve a pintar la página sin rehacerla: cambia solo lo que es distinto, así las animaciones,
  // el foco y el desplazamiento siguen donde iban.
  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.parentNode.replaceChild(b, a); return; }
    if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    if (a.nodeType !== 1) return;
    var i, at;
    for (i = a.attributes.length - 1; i >= 0; i--) { at = a.attributes[i].name; if (!b.hasAttribute(at)) a.removeAttribute(at); }
    for (i = 0; i < b.attributes.length; i++) { at = b.attributes[i]; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
    morphHijos(a, b);
  }
  function morphHijos(a, b) {
    var nuevos = Array.prototype.slice.call(b.childNodes);
    while (a.childNodes.length > nuevos.length) a.removeChild(a.lastChild);
    for (var i = 0; i < nuevos.length; i++) {
      if (i < a.childNodes.length) morph(a.childNodes[i], nuevos[i]); else a.appendChild(nuevos[i]);
    }
  }
  function repintar(html) {
    var t = document.createElement("div");
    t.innerHTML = html;
    morphHijos(app, t);
  }

  // El clóset: el pase dorado, tus corgis con su ropa y las monturas, cada pestaña con su color de fondo.
  // Qué prenda tiene el corgi en la celda (x, y) de su dibujo de 24 x 24: la de más arriba primero, o "propio"
  function ropaEn(v, at, x, y) {
    var acc = {}, orden = ["cabeza", "cara", "cuello", "cuerpo"];
    Corgi.accesorios.forEach(function (a) { acc[a.id] = a; });
    var tapado = at.propio === false || !!at[Corgi.slotPropio[v]] || (v === 2 && !!at.cara);
    function toca(filas, dx, dy) {
      return filas.some(function (f) { var c = x + dx - f[1]; return f[0] === y + dy && c >= 0 && c < f[2].length && f[2][c] !== "."; });
    }
    // primero justo donde tocaste y luego una celda alrededor, para que no haya que atinarle al pixel
    for (var r = 0; r <= 1; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
      for (var i = 0; i < orden.length; i++) { var a = acc[at[orden[i]]]; if (a && toca(a.px, dx, dy)) return orden[i]; }
      if (!tapado && toca(Corgi.variants[v].acc, dx, dy)) return "propio";
    }
    return null;
  }
  function closet(quieta) {
    stopTimer(); G = null; vista = closet;
    if (!quieta) closetCorgi = corgiDe();
    var pag = paginaDeTab(closetTab), nombres = { pase: L("Pase dorado", "Golden pass"), pasemon: L("Pase mensual", "Monthly pass"), corgis: L("Mis mascotas", "My pets"), monturas: L("Monturas", "Mounts") };
    var tabs = TABS_PAG[pag].map(function (t) { return [t, nombres[t]]; });
    ultTab[pag] = closetTab;
    // si una pestaña lleva a la otra página (por ejemplo "Ir a Mis mascotas" desde el pase), se gira el carrusel
    if (pag !== paginaVista) { quieta = false; var a = PAGINAS.indexOf(paginaVista); dirPagina = a < 0 ? 0 : desfase(PAGINAS.indexOf(pag), a, PAGINAS.length) > 0 ? 1 : -1; }
    var html = '<main class="closet-pant pagina" id="closetPantalla"><nav class="cl-tabs">' + tabs.map(function (t) {
        return '<button class="tab' + (closetTab === t[0] ? " on" : "") + '" type="button" data-cl="tab" data-v="' + t[0] + '" aria-pressed="' + (closetTab === t[0]) + '">' + t[1] + "</button>";
      }).join("") + "</nav>" +
      '<section class="panel closet' + (closetTab === "pase" || closetTab === "pasemon" ? " con-pase" : "") + '" data-tab="' + closetTab + '">' +
      (closetTab === "pasemon" ? msPase() : closetTab === "corgis" ? clCorgis() : closetTab === "monturas" ? clMonturas() : clPase()) + "</section></main>";
    if (quieta && $("closetPantalla")) repintar(html); else show(html);
    ponerPagina(pag);
    document.body.classList.add("en-closet");
    document.body.setAttribute("data-cltab", closetTab);
    if (closetTab === "pasemon" && window.Desfile) Desfile.iniciar();
    var pista = app.querySelector(".fg-pista"), carta = app.querySelector(".fg-carta.sel");
    if (pista && carta) {
      var x = carta.parentNode.offsetLeft - (pista.clientWidth - carta.parentNode.offsetWidth) / 2;
      if (quieta && pista.scrollTo) pista.scrollTo({ left: x, behavior: reduce ? "auto" : "smooth" }); else pista.scrollLeft = x;
    }
  }
  app.addEventListener("click", function (e) {
    if (!$("closetPantalla")) return;
    var b = e.target.closest("[data-cl]");
    if (!b) return;
    var k = b.dataset.cl, v = b.dataset.v, s = b.dataset.s;
    if (k === "tab") { closetTab = v; if (b.dataset.n) paseMonSel = +b.dataset.n - 1; }
    // el corgi que eliges aquí es con el que juegas
    if (k === "corgi" && Corgi.variants[+v]) { closetCorgi = +v; save.corgi = +v; persist(); }
    if (k === "ropa") {
      var sv = b.querySelector("svg"), rc = sv.getBoundingClientRect(), ar = save.atuendos[closetCorgi] || (save.atuendos[closetCorgi] = {});
      var prenda = ropaEn(closetCorgi, ar, Math.floor((e.clientX - rc.left) / rc.width * 24), Math.floor((e.clientY - rc.top) / rc.height * 24));
      if (!prenda) return;
      if (prenda === "propio") ar.propio = false; else delete ar[prenda];
      Corgi.setAtuendos(save.atuendos); persist();
    }
    if (k === "poner" || k === "propio") {
      var at = save.atuendos[closetCorgi] || (save.atuendos[closetCorgi] = {});
      if (k === "propio") at.propio = v === "1";
      else if (v && accAbierto(v) && at[s] !== v) at[s] = v;
      else delete at[s];
      Corgi.setAtuendos(save.atuendos); persist();
    }
    if (k === "emote") { save.emote = v || null; persist(); }
    if (k === "estela") { save.estela = v || null; persist(); }
    if (k === "psel") paseSel = +v;
    if (k === "pmov") paseSel = Math.max(0, Math.min(Corgi.accesorios.length - 1, paseSel + +v));
    if (k === "pponer" && accAbierto(v)) {
      var pa = Corgi.accesorios.filter(function (a) { return a.id === v; })[0];
      var ap = save.atuendos[closetCorgi] || (save.atuendos[closetCorgi] = {});
      if (ap[pa.slot] === v) delete ap[pa.slot]; else ap[pa.slot] = v;
      Corgi.setAtuendos(save.atuendos); persist();
    }
    if (k === "tinte" && window.Desfile) {
      var mv = monturaVista || { s: "clasica", v: save.vehiculo || 0 };
      if (Desfile.pintar(save, mv.s, mv.v, v)) persist();
    }
    if (k === "montura") {
      if (!(s === "clasica" ? Corgi.vehiculos : monturasDe(s) || [])[+v]) return;
      monturaVista = { s: s, v: +v };
      if (s === "clasica") save.vehiculo = +v;
      else if (s === "pokemon") save.montura = +v;
      else save.montCat[s] = +v;
      persist();
    }
    closet(true);
    if (k === "montura" && window.Desfile) {
      var panelColor = app.querySelector(".dm-paleta");
      var rect = panelColor.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        app.querySelector(".cl-vista").scrollIntoView({ block:"start", behavior:reduce ? "auto" : "smooth" });
      }
    }
  });

  // ---------- Récords: su propia página ----------
  // Arriba lo más alto que has volado; luego una categoría en grande (torres por modo y el Diario de cada día)
  // y abajo la tabla de todas. El Diario guarda lo de hoy y tu mejor día.
  var recVista = { party: null, cat: null, dia: null };
  var MESES = [["ene", "Jan"], ["feb", "Feb"], ["mar", "Mar"], ["abr", "Apr"], ["may", "May"], ["jun", "Jun"],
    ["jul", "Jul"], ["ago", "Aug"], ["sep", "Sep"], ["oct", "Oct"], ["nov", "Nov"], ["dic", "Dec"]];
  function diaCorto(f) {
    var p = String(f).split("-"), m = MESES[+p[1] - 1];
    return m ? +p[2] + " " + L(m[0], m[1]) : f;
  }
  function diasAntes(t, n) {
    var d = new Date(t + "T12:00:00");
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }
  // Lo guardado de una categoría (o de Personalizado) en Normal o en Party
  function datosRecord(id, party) {
    if (id === "personal") return { hoy: null, mejor: 0, fecha: "", dias: {}, modos: { sinfinal: (save.bestParty.personal || {}).sinfinal || 0 } };
    var clave = claveGuardado(id), d = diarioDe(party)[clave], t = fechaDiario(party), h = histDe(party)[clave] || {};
    var o = { hoy: d && d.date === t ? (d.done ? d.score : -1) : null, mejor: h.mejor || 0, fecha: h.fecha || "", dias: h.dias || {}, modos: {} };
    Object.keys(MODES).filter(modoVisible).forEach(function (m) { if (m !== "diario") o.modos[m] = bestOf(id, m, party); });
    return o;
  }
  function recordsPage(quieta) {
    stopTimer(); G = null; vista = recordsPage;
    if (recVista.party === null) recVista.party = !!save.party;
    var party = recVista.party, cats = CC.order.concat(party ? ["personal"] : []);
    if (cats.indexOf(recVista.cat) < 0) recVista.cat = CC.cats[catSel()] ? catSel() : CC.order[0];
    var datos = {}, alto = 0, altoDe = "", diasJugados = 0;
    cats.forEach(function (id) {
      var o = datos[id] = datosRecord(id, party);
      diasJugados += Object.keys(o.dias).length;
      var todos = [["diario", o.mejor]].concat(Object.keys(o.modos).map(function (m) { return [m, o.modos[m]]; }));
      todos.forEach(function (x) { if (x[1] > alto) { alto = x[1]; altoDe = cn(id) + " · " + mn(x[0]); } });
    });
    var sel = recVista.cat, o = datos[sel], color = colorCat(sel);
    // Torres: una por modo, con tu corgi en globo a la altura que llegó
    var torres = (sel === "personal" ? [["sinfinal", o.modos.sinfinal]] :
      [["diario", o.mejor]].concat(Object.keys(o.modos).map(function (m) { return [m, o.modos[m]]; })));
    var tope = 700;
    torres.forEach(function (x) { tope = Math.max(tope, x[1]); });
    var htmlTorres = torres.map(function (x, i) {
      var nombre = x[0] === "diario" ? L("Mejor diario", "Best daily") : mn(x[0]);
      return '<div class="rp-torre' + (x[1] ? "" : " vacia") + '" style="--m:' + COLOR_MODO[x[0]] + ";--h:" + Math.round(100 * x[1] / tope) + "%;--i:" + i + '">' +
        '<div class="rp-col"><div class="rp-llena"><span class="rp-globo">' + (x[1] ? Corgi.flyer(corgiDe(sel === "personal" ? "" : sel), save.vehiculo || 0, 34) : "") + "</span>" +
        '<span class="rp-valor">' + (x[1] ? meters(x[1]) : "—") + "</span></div></div><b>" + nombre + "</b></div>";
    }).join("");
    // El Diario: hoy, tu mejor día y los últimos 14 días
    var t = fechaDiario(party), maxDia = 1, dias = [], j;
    for (j = 13; j >= 0; j--) dias.push(diasAntes(t, j));
    var diaSel = dias.indexOf(recVista.dia) < 0 ? t : recVista.dia;
    dias.forEach(function (f) { maxDia = Math.max(maxDia, o.dias[f] || 0); });
    var htmlDiario = sel === "personal"
      ? '<p class="rp-nota">' + L("Personalizado no tiene Diario. La Ronda se mide con su meta; Sin final guarda tu récord.",
        "Custom has no daily. Rounds are measured by their goal; Endless keeps your record.") + "</p>"
      : '<div class="rp-datos"><div class="rp-dato"><span>' + L("Hoy", "Today") + "</span><b>" +
        (o.hoy === null ? L("Sin jugar", "Not played") : o.hoy < 0 ? L("En curso", "In progress") : meters(o.hoy)) + "</b></div>" +
        '<div class="rp-dato oro"><span>' + L("Tu mejor día", "Your best day") + "</span><b>" + (o.fecha ? meters(o.mejor) : "—") + "</b>" +
        (o.fecha ? "<small>" + diaCorto(o.fecha) + "</small>" : "") + "</div>" +
        '<div class="rp-dato"><span>' + L("Días jugados", "Days played") + "</span><b>" + Object.keys(o.dias).length + "</b></div></div>" +
        '<div class="rp-dias">' + dias.map(function (f, i) {
          var v = o.dias[f];
          return '<button class="rp-dia' + (v === undefined ? " vacio" : "") + (f === t ? " hoy" : "") + (o.fecha === f ? " mejor" : "") + (f === diaSel ? " sel" : "") +
            '" type="button" data-rp="dia" data-v="' + f + '" style="--p:' + Math.round(100 * (v || 0) / maxDia) + "%;--i:" + i + '" aria-label="' + diaCorto(f) + '">' +
            "<i></i><small>" + +f.slice(8) + "</small></button>";
        }).join("") + '</div><p class="rp-dia-nota">' + Corgi.icon("relojArena", 18) + "<span>" + diaCorto(diaSel) + (diaSel === t ? L(" (hoy)", " (today)") : "") + ": <b>" +
          (o.dias[diaSel] === undefined ? L("no jugaste", "not played") : meters(o.dias[diaSel])) + "</b>" + (o.fecha === diaSel ? L(" · tu mejor día", " · your best day") : "") + "</span></p>";
    // La tabla de todas las categorías; tocar una fila la abre arriba
    var cols = [["hoy", L("Hoy", "Today"), COLOR_MODO.diario], ["mejor", L("Mejor diario", "Best daily"), COLOR_MODO.diario]]
      .concat(Object.keys(MODES).filter(modoVisible).filter(function (m) { return m !== "diario"; }).map(function (m) { return [m, mn(m), COLOR_MODO[m]]; }));
    var tabla = '<div class="rp-tabla" style="--cols:' + cols.length + '"><div class="rp-cabeza"><span></span>' + cols.map(function (c) { return '<span class="rp-th">' + c[1] + "</span>"; }).join("") + "</div>" +
      cats.map(function (id) {
        var d = datos[id];
        return '<button class="rp-fila' + (id === sel ? " on" : "") + '" type="button" data-rp="cat" data-v="' + id + '" style="--c:' + colorCat(id) + '">' +
          '<span class="rp-cat">' + catIcon(id, 26) + "<b>" + esc(cn(id)) + "</b></span>" + cols.map(function (c) {
            var v = c[0] === "hoy" ? (d.hoy > 0 ? d.hoy : 0) : c[0] === "mejor" ? d.mejor : d.modos[c[0]] || 0;
            var tp = MODES[c[0]] && !MODES[c[0]].finite ? Math.max(700, v) : 700;
            return '<span class="rp-celda' + (v ? "" : " vacia") + '" style="--m:' + c[2] + ";--p:" + Math.min(100, Math.round(100 * v / tp)) + '%"><i></i><em>' + (v ? meters(v) : "—") + "</em></span>";
          }).join("") + "</button>";
      }).join("") + "</div>";
    var html = '<main class="records-pant pagina" id="recordsPantalla">' +
      '<div class="rp-arriba"><div class="rp-modo" role="group">' +
      '<button class="tab' + (party ? "" : " on") + '" type="button" data-rp="modo" data-v="0" aria-pressed="' + !party + '">' + L("Normal", "Normal") + "</button>" +
      '<button class="tab' + (party ? " on" : "") + '" type="button" data-rp="modo" data-v="1" aria-pressed="' + party + '">Party</button></div>' +
      '<div class="rp-stats"><div class="rp-stat"><span>' + L("Tu vuelo más alto", "Your highest flight") + "</span><b>" + (alto ? meters(alto) : "—") + "</b><small>" + esc(altoDe) + "</small></div>" +
      '<div class="rp-stat"><span>' + L("Diarios jugados", "Dailies played") + "</span><b>" + diasJugados + "</b></div>" +
      '<div class="rp-stat"><span>' + L("Puntos dorados", "Golden points") + "</span><b>" + Corgi.item(5, 22) + save.dorados + "</b></div></div></div>" +
      '<div class="rp-cats">' + cats.map(function (id) {
        return '<button class="rp-catb' + (id === sel ? " on" : "") + '" type="button" data-rp="cat" data-v="' + id + '" style="--c:' + colorCat(id) + '" aria-pressed="' + (id === sel) + '">' +
          catIcon(id, 30) + "<span>" + esc(cn(id)) + "</span></button>";
      }).join("") + "</div>" +
      '<section class="rp-ficha" style="--c:' + color + '"><h2 class="rp-tit">' + catIcon(sel, 40) + "<span>" + esc(cn(sel)) + "</span></h2>" +
      '<div class="rp-torres" style="--n:' + torres.length + '">' + htmlTorres + "</div>" +
      '<div class="rp-diario"><h3>' + L("Diario", "Daily") + "</h3>" + htmlDiario + "</div></section>" +
      tabla + '<p class="rp-nota">' + L("Cada punto son 10 m. El Diario guarda lo de hoy y tu mejor día; los demás modos, tu mejor vuelo.",
        "Each point is 10 m. The daily keeps today's score and your best day; the other modes keep your best flight.") + "</p></main>";
    if (quieta && $("recordsPantalla")) repintar(html); else show(html);
    ponerPagina("records");
    document.body.classList.add("en-closet");
    document.body.setAttribute("data-cltab", "records");
  }
  app.addEventListener("click", function (e) {
    if (!$("recordsPantalla")) return;
    var b = e.target.closest("[data-rp]");
    if (!b) return;
    if (b.dataset.rp === "modo") recVista.party = b.dataset.v === "1";
    if (b.dataset.rp === "cat") recVista.cat = b.dataset.v;
    if (b.dataset.rp === "dia") recVista.dia = b.dataset.v;
    recordsPage(true);
    if (b.dataset.rp === "cat" && b.classList.contains("rp-fila")) {
      var ficha = document.querySelector(".rp-ficha");
      if (ficha && ficha.getBoundingClientRect().top < 0) ficha.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  });
  // ---------- Misiones y logros ----------
  // Las misiones dan huellas: una del día que da poco, tres de la semana y logros permanentes que dan más.
  // Las huellas del mes (no se gastan) abren el pase mensual, que cambia cada mes.
  function statsVacias() { return { partidas: 0, completasTot: 0, completas: {}, resp: {}, p20: {}, p50: {}, oro: 0, party: 0, diarios: 0, mejorPartida: 0 }; }
  if (!save.misiones || typeof save.misiones !== "object") save.misiones = {};
  save.misiones.stats = Object.assign(statsVacias(), save.misiones.stats || {});
  save.misiones.cobradas = save.misiones.cobradas || {};
  save.misiones.avisadas = save.misiones.avisadas || {};
  save.huellas = Math.max(0, Math.floor(+save.huellas || 0));
  // Contador histórico de recompensas: cuántas Nubecitas, Plumas, Huesos, Estrellas, Cometas y Huesos de Oro
  // ha sacado el jugador (total y por categoría), desde la fecha en "desde". Todavía no tiene uso ni se muestra.
  if (!save.conteo || !Array.isArray(save.conteo.total)) save.conteo = { desde: today(), total: [0, 0, 0, 0, 0, 0], cat: {} };
  function diaMis() {
    var t = today(), d = save.misiones.dia;
    if (!d || d.fecha !== t) {
      d = save.misiones.dia = { fecha: t, stats: statsVacias(), cobrada: false };
      Object.keys(save.misiones.avisadas).forEach(function (k) { if (k.indexOf("d:") === 0) delete save.misiones.avisadas[k]; });
    }
    d.stats = Object.assign(statsVacias(), d.stats);
    return d;
  }
  // Semana (empieza en lunes) y mes de hoy
  function semanaClave() {
    var d = new Date(today() + "T12:00:00");
    d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function mesActual() { return today().slice(0, 7); }
  function semMis() {
    var k = semanaClave(), s = save.misiones.semana;
    if (!s || s.clave !== k) {
      s = save.misiones.semana = { clave: k, stats: statsVacias(), cobradas: {} };
      Object.keys(save.misiones.avisadas).forEach(function (a) { if (a.indexOf("s:") === 0) delete save.misiones.avisadas[a]; });
    }
    s.stats = Object.assign(statsVacias(), s.stats);
    return s;
  }
  // Temporada: el pase mensual cambia cada mes y solo cuentan las huellas ganadas ese mes.
  // Lo que se desbloquea queda para siempre en save.premiosTemp ({ id: "2026-12" }).
  function temp() {
    var m = mesActual(), t = save.temporada;
    if (!t || t.mes !== m) t = save.temporada = { mes: m, huellas: t ? 0 : save.huellas };
    return t;
  }
  save.premiosTemp = save.premiosTemp || {};
  function statsActivas() { return [save.misiones.stats, diaMis().stats, semMis().stats]; }
  function todasMis() { return [delDia()].concat(deSemana(), logros()); }
  var MESES = [["enero", "January"], ["febrero", "February"], ["marzo", "March"], ["abril", "April"], ["mayo", "May"], ["junio", "June"],
    ["julio", "July"], ["agosto", "August"], ["septiembre", "September"], ["octubre", "October"], ["noviembre", "November"], ["diciembre", "December"]];
  function nombreMes(m) { var x = MESES[+m.slice(5, 7) - 1]; return L(x[0], x[1]); }
  function diasParaFin() {
    var d = new Date(today() + "T12:00:00"), fin = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12);
    return Math.round((fin - d) / 864e5);
  }
  // Misiones de la semana: tres que cambian cada lunes y se pueden volver a cumplir la semana siguiente
  function deSemana() {
    var w = semMis(), s = w.stats, r = seeded("semana|" + w.clave), c = CC.order[Math.floor(r() * CC.order.length)];
    var l = [
      ["s-partidas", "Termina 5 partidas completas", "Finish 5 full games", 5, 15, s.completasTot, Corgi.item(2, 30)],
      ["s-resp", "Responde bien 60 consignas", "Answer 60 prompts right", 60, 15, suma(s.resp), Corgi.item(1, 30)],
      ["s-party", "Juega 2 partidas en modo Party", "Play 2 Party games", 2, 15, s.party, Corgi.item(0, 30)],
      ["s-diarios", "Juega 5 Diarios", "Play 5 dailies", 5, 20, s.diarios, Corgi.icon("relojArena", 30)],
      ["s-50", "Consigue 10 respuestas de 50 puntos o más", "Get 10 answers worth 50+ points", 10, 20, suma(s.p50), Corgi.item(3, 30)],
      ["s-cat", "Termina 3 partidas de " + cn(c), "Finish 3 " + cn(c) + " games", 3, 20, s.completas[c] || 0, catIcon(c, 30)],
      ["s-hist", "Saca 20 puntos o más en 20 consignas de Historia", "Score 20+ points on 20 History prompts", 20, 25, s.p20.historia || 0, catIcon("historia", 30)],
      ["s-oro", "Atrapa 2 Huesos de Oro", "Catch 2 Golden Bones", 2, 30, s.oro, Corgi.item(5, 30)],
      ["s-alto", "Llega a 4,000 m en una sola partida", "Reach 4,000 m in a single game", 400, 30, s.mejorPartida, Corgi.item(4, 30), "m"]
    ];
    for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; }
    return l.slice(0, 3).map(function (x) { return armarMision(x, "s:" + w.clave + ":" + x[0], !!w.cobradas[x[0]]); });
  }
  function suma(o) { var t = 0; for (var k in o) t += o[k]; return t; }
  // Días con Diario: fecha → categorías jugadas ese día
  function diasConDiario() {
    var f = {};
    ["normal", "party"].forEach(function (k) {
      var h = save.histDiario[k] || {};
      Object.keys(h).forEach(function (c) {
        Object.keys(h[c].dias || {}).forEach(function (d) { (f[d] = f[d] || {})[c] = 1; });
      });
    });
    return f;
  }
  function mejorModo(m) {
    var b = 0;
    CC.order.forEach(function (id) { b = Math.max(b, bestOf(id, m, false), bestOf(id, m, true)); });
    return b;
  }
  // Dificultad de cada logro: el color de su recuadro y cuántas huellas da
  var NIVEL_MIS = { f: ["Fácil", "Easy", 75], m: ["Media", "Medium", 125], d: ["Difícil", "Hard", 200], x: ["Muy difícil", "Very hard", 500] };
  // [nivel, id, texto, texto en inglés, meta, cuánto llevas, ícono, "m" si se mide en metros, huellas si no son las del nivel]
  function logros() {
    var s = save.misiones.stats, dias = diasConDiario(), nDias = Object.keys(dias).length;
    var masDia = Math.max.apply(null, [0].concat(Object.keys(dias).map(function (d) { return Object.keys(dias[d]).length; })));
    var cadaCat = Math.min.apply(null, CC.order.map(function (c) { return s.completas[c] || 0; }));
    var sf = mejorModo("sinfinal"), contra = mejorModo("contra"), resp = suma(s.resp), reloj = Corgi.icon("relojArena", 30);
    function cat(id) { return ["m", "cat-" + id, "Termina 10 partidas de " + cn(id), "Finish 10 " + cn(id) + " games", 10, s.completas[id] || 0, catIcon(id, 30)]; }
    var l = [
      ["f", "partidas-3", "Termina 3 partidas completas", "Finish 3 full games", 3, s.completasTot, Corgi.item(2, 30)],
      ["f", "resp-100", "Responde bien 100 consignas", "Answer 100 prompts right", 100, resp, Corgi.item(1, 30)],
      ["f", "dias-3", "Juega el Diario en 3 días distintos", "Play the daily on 3 different days", 3, nDias, reloj],
      ["f", "party-3", "Juega 3 partidas en modo Party", "Play 3 Party games", 3, s.party, Corgi.item(0, 30)],
      ["m", "oro-10", "Atrapa 10 Huesos de Oro", "Catch 10 Golden Bones", 10, s.oro, Corgi.item(5, 30)],
      ["m", "sf-300", "Llega a 3,000 m en Sin final", "Reach 3,000 m in Endless", 300, sf, Corgi.item(4, 30), "m"],
      ["m", "contra-150", "Llega a 1,500 m en Contrarreloj", "Reach 1,500 m in Time attack", 150, contra, reloj, "m"],
      ["m", "dias-7", "Juega el Diario en 7 días distintos", "Play the daily on 7 different days", 7, nDias, reloj]
    ].concat(CC.order.map(cat)).concat([
      ["d", "hist-20", "Saca 20 puntos o más en 70 consignas de Historia", "Score 20+ points on 70 History prompts", 70, s.p20.historia || 0, catIcon("historia", 30)],
      ["d", "poke-50", "Saca 50 puntos o más en 50 consignas de Pokémon", "Score 50+ points on 50 Pokémon prompts", 50, s.p50.pokemon || 0, catIcon("pokemon", 30)],
      ["d", "resp-500", "Responde bien 500 consignas", "Answer 500 prompts right", 500, resp, Corgi.item(3, 30)],
      ["d", "sf-700", "Llega a 7,000 m en Sin final", "Reach 7,000 m in Endless", 700, sf, Corgi.item(4, 30), "m"],
      ["d", "contra-300", "Llega a 3,000 m en Contrarreloj", "Reach 3,000 m in Time attack", 300, contra, reloj, "m"],
      ["d", "dias-todas", "Juega el Diario de todas las categorías el mismo día", "Play every category's daily on the same day", CC.order.length, masDia, reloj],
      ["d", "oro-50", "Atrapa 50 Huesos de Oro", "Catch 50 Golden Bones", 50, s.oro, Corgi.item(5, 30)],
      ["x", "sf-2000", "Llega a 20,000 m en Sin final", "Reach 20,000 m in Endless", 2000, sf, Corgi.item(4, 30), "m", 700],
      ["x", "contra-500", "Llega a 5,000 m en Contrarreloj", "Reach 5,000 m in Time attack", 500, contra, reloj, "m"],
      ["x", "cada-25", "Termina 25 partidas de cada categoría", "Finish 25 games of every category", 25, cadaCat, Corgi.item(2, 30), "", 700],
      ["x", "hist-300", "Saca 20 puntos o más en 300 consignas de Historia", "Score 20+ points on 300 History prompts", 300, s.p20.historia || 0, catIcon("historia", 30)],
      ["x", "oro-100", "Atrapa 100 Huesos de Oro", "Catch 100 Golden Bones", 100, s.oro, Corgi.item(5, 30)],
      ["x", "resp-2000", "Responde bien 2,000 consignas", "Answer 2,000 prompts right", 2000, resp, Corgi.item(3, 30)],
      ["x", "dias-30", "Juega el Diario en 30 días distintos", "Play the daily on 30 different days", 30, nDias, reloj]
    ]);
    return l.map(function (x) {
      return armarMision([x[1], x[2], x[3], x[4], x[8] || NIVEL_MIS[x[0]][2], x[5], x[6], x[7], x[0]], "p:" + x[1], !!save.misiones.cobradas[x[1]]);
    });
  }
  function delDia() {
    var d = diaMis(), s = d.stats, r = seeded("mision|" + d.fecha), c = CC.order[Math.floor(r() * CC.order.length)];
    var l = [
      ["d-partida", "Termina una partida completa", "Finish a full game", 1, 5, s.completasTot, Corgi.item(2, 30)],
      ["d-50", "Consigue 3 respuestas de 50 puntos o más", "Get 3 answers worth 50+ points", 3, 5, suma(s.p50), Corgi.item(3, 30)],
      ["d-diario", "Juega un Diario", "Play a daily", 1, 5, s.diarios, Corgi.icon("relojArena", 30)],
      ["d-oro", "Atrapa un Hueso de Oro", "Catch a Golden Bone", 1, 8, s.oro, Corgi.item(5, 30)],
      ["d-300", "Llega a 3,000 m en una sola partida", "Reach 3,000 m in a single game", 300, 8, s.mejorPartida, Corgi.item(4, 30), "m"],
      ["d-resp", "Responde bien 15 consignas", "Answer 15 prompts right", 15, 5, suma(s.resp), Corgi.item(1, 30)],
      ["d-cat", "Termina una partida de " + cn(c), "Finish a " + cn(c) + " game", 1, 6, s.completas[c] || 0, catIcon(c, 30)]
    ];
    var x = l[Math.floor(r() * l.length)];
    return armarMision(x, "d:" + d.fecha + ":" + x[0], d.cobrada);
  }
  function armarMision(x, clave, cobrada) {
    return { id: x[0], clave: clave, n: L(x[1], x[2]), meta: x[3], pts: x[4], val: Math.min(x[3], x[5]), ic: x[6], fmt: x[7], nv: x[8], cobrada: cobrada, lista: x[5] >= x[3] };
  }
  function porCobrar() { return todasMis().filter(function (m) { return m.lista && !m.cobrada; }).length; }
  function contarConsigna(p, r) {
    if (!G || G.mode === "practica") return;
    var c = p.cat || G.cat;
    if (r.tier >= 0 && r.tier < 6) {
      save.conteo.total[r.tier]++;
      (save.conteo.cat[c] || (save.conteo.cat[c] = [0, 0, 0, 0, 0, 0]))[r.tier]++;
    }
    statsActivas().forEach(function (s) {
      if (r.pts > 0) s.resp[c] = (s.resp[c] || 0) + 1;
      if (r.pts >= 20) s.p20[c] = (s.p20[c] || 0) + 1;
      if (r.pts >= 50) s.p50[c] = (s.p50[c] || 0) + 1;
      if (r.tier === 5) s.oro++;
    });
    revisarMisiones();
  }
  // Una partida cuenta para las misiones solo si se jugó de verdad: en Diario y Libre hay que acabar
  // las 7 consignas, y en ningún modo cuenta si pasaste 3 o más con el botón de pasar.
  function partidaValida(g) {
    var pasadas = g.results.filter(function (r) { return r.why === "Pasaste"; }).length;
    return pasadas < 3 && (!MODES[g.mode].finite || g.results.length >= g.deck.length);
  }
  function contarPartida(g) {
    if (g.mode === "practica" || !partidaValida(g)) return;
    var c = g.personal ? "personal" : g.cat, completa = MODES[g.mode].finite;
    statsActivas().forEach(function (s) {
      s.partidas++;
      if (completa) { s.completas[c] = (s.completas[c] || 0) + 1; s.completasTot++; }
      if (g.party) s.party++;
      if (g.mode === "diario") s.diarios++;
      s.mejorPartida = Math.max(s.mejorPartida, g.score);
    });
    revisarMisiones();
  }
  // Avisa una vez cuando una misión queda lista para cobrar
  function revisarMisiones() {
    var av = save.misiones.avisadas, nuevas = todasMis().filter(function (m) { return m.lista && !m.cobrada && !av[m.clave]; });
    nuevas.forEach(function (m) { av[m.clave] = 1; });
    persist();
    if (!nuevas.length) return;
    var el = document.createElement("div");
    el.className = "dorado-aviso mision-aviso"; el.setAttribute("role", "status");
    el.innerHTML = huella(20) + "<span>" + L("¡Misión cumplida! ", "Mission complete! ") + esc(nuevas[0].n) +
      (nuevas.length > 1 ? L(" y " + (nuevas.length - 1) + " más", " and " + (nuevas.length - 1) + " more") : "") + "</span>";
    document.body.appendChild(el);
    el.style.animationDuration = "3.6s";
    quitar(el, 3600);
  }
  // Huella pixelada: la moneda de las misiones
  var HUELLA = ["...##..##...", "..###..###..", "..###..###..", "##........##", "##..####..##", "##.######.##",
    "...######...", "..########..", "..########..", "...######...", "....####...."];
  function huella(size) {
    var r = "";
    HUELLA.forEach(function (f, y) { for (var x = 0; x < f.length; x++) if (f[x] === "#") r += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>'; });
    return '<svg class="icon huella-ic" width="' + size + '" height="' + size + '" viewBox="-1 -1 14 14" shape-rendering="crispEdges" aria-hidden="true">' +
      '<g fill="#1b1f3b" transform="translate(.6 .6)">' + r + '</g><g fill="#ff8fb8">' + r + "</g></svg>";
  }

  // Pase mensual. Los premios adquiridos se conservan al cambiar de mes.
  // Cada lugar es { id: "AAAA-MM-N", n: [es, en] }; cuando tenga premio puede llevar cat y base (una montura) en lugar de vacio.
  var LUGARES_PASE = 30;
  if (window.Desfile) {
    if (ensayo && !save.ensayoCreado) {
      save.ensayoCreado = true;
      temp().huellas = metaMon(nivelPrueba - 1);
    }
    guardarPremios();
  }
  if (!ofrecida("clasica", save.vehiculo)) save.vehiculo = 0;
  if (!(save.montura >= 0 && save.montura < Corgi.monturasCat.pokemon.length)) save.montura = 0;
  function premiosDe(mes) {
    if (typeof Desfile !== "undefined") return Desfile.premios(mes);
    var l = [];
    for (var i = 1; i <= LUGARES_PASE; i++) l.push({ id: mes + "-" + i, n: ["Premio " + i, "Reward " + i], vacio: true });
    return l;
  }
  // 100 huellas cada uno del 1 al 10, 150 del 11 al 20 y 200 del 21 al 30 (4,500 en total)
  function costoMon(i) { return i < 10 ? 100 : i < 20 ? 150 : 200; }
  function metaMon(i) { var t = 0; for (var k = 0; k <= i; k++) t += costoMon(k); return t; }
  function abiertosMon() { var l = premiosDe(mesActual()), n = 0; while (n < l.length && metaMon(n) <= temp().huellas) n++; return n; }
  function rarezaMon(i, a) { return RAREZA[a.rareza != null ? a.rareza : i < 10 ? 0 : i < 20 ? 1 : 2]; }
  // Guarda para siempre los premios de este mes que ya se abrieron
  function guardarPremios() {
    var l = premiosDe(mesActual()), n = abiertosMon(), nuevo = false;
    for (var i = 0; i < n; i++) if (!save.premiosTemp[l[i].id]) { save.premiosTemp[l[i].id] = mesActual(); nuevo = true; }
    if (typeof Desfile !== "undefined") Desfile.sincronizar(save);
    if (nuevo) persist();
  }
  function iconoPremio(a, size) {
    if (a.vacio) return '<span class="pm-vacio" style="--s:' + size + 'px">?</span>';
    if (a.tono) return '<span class="pm-tono" style="--s:' + size + "px;--tono:" + Desfile.muestraColor(a.tono) + '"></span>';
    if (a.cat === "emote" && window.Emotes) return Emotes.html(a.modelo, corgiDe(), size);
    if (a.cat === "estela" && window.Estelas) return Estelas.icono(a.modelo, size);
    if (a.modelo && window.Desfile) return Desfile.dibujo(a.modelo, corgiDe(), Math.round(size * 1.25), true);
    return catIcon(a.cat, size);
  }
  // Con qué montura se prueba un color del pase mensual (índice de Desfile.monturas)
  var paseMonVeh = 0;
  function vistaBase(cat, idx, corgi) {
    if (cat === "clasica") return Corgi.flyer(corgi, idx % Corgi.vehiculos.length, 110, "idle");
    var l = monturasDe(cat), T = Viajes.tema(cat), id = l ? l[idx % l.length] : T && T.veh;
    if (!id || !Corgi.viajeros[id]) return Corgi.flyer(corgi, 0, 110, "idle");
    var w = Corgi.viajeros[id].w;
    return Corgi.viajero(corgi, id, w > 100 ? 300 : w > 80 ? 250 : 200);
  }
  var paseMonSel = null;
  function msLista(l) {
    return '<ul class="ms-lista">' + l.map(function (m) {
      var pct = Math.round(100 * m.val / m.meta), num = m.fmt === "m" ? meters(m.val) + " / " + meters(m.meta) : m.val.toLocaleString("es-MX") + " / " + m.meta.toLocaleString("es-MX"), nv = NIVEL_MIS[m.nv];
      return '<li class="ms-item nv-' + (nv ? m.nv : "dia") + (m.cobrada ? " hecha" : m.lista ? " lista" : "") + '"><span class="ms-ic">' + m.ic + "</span>" +
        '<div class="ms-cuerpo"><b>' + (nv ? '<small class="ms-nivel">' + L(nv[0], nv[1]) + "</small>" : "") + esc(m.n) + "</b>" +
        '<div class="ms-barra" style="--p:' + pct + '%"><i></i><span>' + num + "</span></div></div>" +
        (m.cobrada ? '<span class="ms-pago hecho">' + L("Cobrada ✓", "Claimed ✓") + "</span>"
          : m.lista ? '<button class="ms-pago" type="button" data-ms="cobrar" data-v="' + m.clave + '">' + L("Cobrar", "Claim") + " +" + m.pts + huella(18) + "</button>"
          : '<span class="ms-pago">+' + m.pts + huella(18) + "</span>") + "</li>";
    }).join("") + "</ul>";
  }
  function msMisiones() {
    var dia = delDia(), l = logros(), orden = "fmdx";
    // primero las que ya puedes cobrar, luego de la más fácil a la más difícil y al final las cobradas
    l.sort(function (a, b) {
      return (b.lista && !b.cobrada) - (a.lista && !a.cobrada) || a.cobrada - b.cobrada ||
        orden.indexOf(a.nv) - orden.indexOf(b.nv) || b.val / b.meta - a.val / a.meta;
    });
    var hechas = l.filter(function (m) { return m.cobrada; }).length;
    return '<div class="ms-cab"><span class="ms-total">' + huella(34) + "<b>" + temp().huellas + "</b><small>" + L("huellas en " + nombreMes(mesActual()), "paw prints in " + nombreMes(mesActual())) + "</small></span>" +
      "<p>" + L("Las misiones dan huellas. Las que juntas en el mes abren el pase mensual, en Pases.", "Missions give paw prints. The ones you earn this month open the monthly pass, in Passes.") + "</p>" +
      '<button class="btn small" type="button" data-ms="irpase">' + L("Ver pase mensual", "See monthly pass") + "</button></div>" +
      '<h3 class="picks-t">' + L("Misión del día", "Daily mission") + "</h3>" + msLista([dia]) +
      '<h3 class="picks-t">' + L("Misiones de la semana", "Weekly missions") + "</h3>" + msLista(deSemana()) +
      '<h3 class="picks-t">' + L("Logros", "Achievements") + "<small>" + hechas + " / " + l.length + "</small></h3>" +
      '<p class="ms-leyenda">' + "fmdx".split("").map(function (k) { return '<span class="nv-' + k + '">' + L(NIVEL_MIS[k][0], NIVEL_MIS[k][1]) + "</span>"; }).join("") + "</p>" + msLista(l);
  }
  // Mismo estilo que el pase dorado: insignia, el premio en grande, su ficha y la pista de premios del mes
  function msPase() {
    guardarPremios();
    var mes = mesActual(), lista = premiosDe(mes), n = abiertosMon(), total = lista.length, hs = temp().huellas, dias = diasParaFin();
    if (paseMonSel === null || paseMonSel >= total) paseMonSel = Math.min(n, total - 1);
    var sel = lista[paseMonSel], tuyo = paseMonSel < n || !!save.premiosTemp[sel.id], rz = rarezaMon(paseMonSel, sel), falta = metaMon(paseMonSel) - hs;
    var pista = lista.map(function (a, i) {
      var ok = i < n || !!save.premiosTemp[a.id];
      return '<li><button class="fg-carta r-' + rarezaMon(i, a)[2] + (ok ? " ok" : "") + (i === paseMonSel ? " sel" : "") + '" type="button" data-ms="psel" data-v="' + i +
        '" aria-label="' + (i + 1) + ". " + esc(L(a.n[0], a.n[1])) + '" aria-pressed="' + (i === paseMonSel) + '">' +
        iconoPremio(a, i === paseMonSel ? 52 : 42) +
        (ok ? '<i class="fg-check" aria-hidden="true"></i>' : "<small>" + huella(12) + metaMon(i) + "</small>") + "</button>" +
        '<div class="fg-nivel"><span class="fg-num' + (i < n ? " ok" : "") + '">' + (i + 1) + "</span>" +
        (i < total - 1 ? '<span class="fg-chevs' + (i < n - 1 ? " on" : i === n - 1 ? " medio" : "") + '"><i></i><i></i><i></i></span>' : "") + "</div></li>";
    }).join("");
    return '<div class="fg">' +
      '<div class="fg-izq"><h3 class="fg-tit">' + L("Pase mensual de " + nombreMes(mes), nombreMes(mes) + " pass") + "</h3>" +
      '<p class="fg-ayuda">' + L("Cambia cada mes. Solo cuentan las huellas de este mes, y lo que abres es tuyo para siempre.",
        "Changes every month. Only this month's paw prints count, and what you unlock is yours forever.") + "</p>" +
      '<div class="fg-insignia"><div class="fg-escudo pm-escudo"><b>' + n + "</b></div>" +
      '<div><span class="fg-pill">' + huella(18) + hs + "</span>" + '<span class="fg-pill">' + n + " / " + total + "</span></div></div>" +
      '<p class="fg-falta">' + (n < total ? L("Te faltan " + (metaMon(n) - hs) + " para el " + (n + 1), (metaMon(n) - hs) + " more for #" + (n + 1))
        : L("¡Pase completo!", "Pass complete!")) + "<br>" + L(dias === 1 ? "Termina mañana" : "Termina en " + dias + " días", dias === 1 ? "Ends tomorrow" : "Ends in " + dias + " days") + "</p></div>" +
      '<div class="fg-centro"><div class="fg-corgi pm-vista">' + vistaPremio(sel) +
      '</div><div class="fg-pedestal"><span>' + esc(pedestalPremio(sel)) + "</span></div>" +
      (sel.tono ? '<button class="pm-otra" type="button" data-ms="pveh">' + L("Probar en otra montura", "Try another mount") + "</button>" : "") + "</div>" +
      '<div class="fg-der"><span class="fg-rareza r-' + rz[2] + '">' + L(rz[0], rz[1]) + "</span>" +
      '<h3 class="fg-nombre' + (sel.tono ? " pm-combinacion" : "") + '">' + esc(L(sel.n[0], sel.n[1])) + "</h3>" +
      '<p class="fg-tipo">' + tipoPremio(sel) + " · " + L("Nivel ", "Level ") + (paseMonSel + 1) + "</p>" +
      (tuyo && !sel.vacio ? '<button class="fg-boton" type="button" data-cl="tab" data-v="' + (sel.cat === "raza" || sel.cat === "emote" ? "corgis" : "monturas") + '">' +
          (sel.cat === "estela" ? L("Ponérsela a mis monturas", "Use on my mounts") : sel.cat === "emote" ? L("Ponerlo en el resultado", "Use on results") : sel.cat === "raza" ? L("Ir a Mis mascotas", "Go to My pets") : sel.tono ? L("Pintar mis monturas", "Paint my mounts") : L("Ir a Monturas", "Go to Mounts")) + "</button>"
        : tuyo ? '<button class="fg-boton" type="button" disabled>' + L("Desbloqueado ✓", "Unlocked ✓") + "</button>"
        : '<button class="fg-boton" type="button" disabled>' + huella(18) + L("Faltan " + falta, falta + " to go") + "</button>") + "</div>" +
      '<button class="fg-flecha izq" type="button" data-ms="pmov" data-v="-1" aria-label="' + L("Anterior", "Previous") + '"' + (paseMonSel ? "" : " disabled") + "></button>" +
      '<button class="fg-flecha der" type="button" data-ms="pmov" data-v="1" aria-label="' + L("Siguiente", "Next") + '"' + (paseMonSel < total - 1 ? "" : " disabled") + "></button>" +
      '<ol class="fg-pista">' + pista + "</ol></div>";
  }
  // Lo que se ve en grande: el color puesto en una montura, la montura nueva o la raza
  function vistaPremio(a) {
    if (a.vacio || !window.Desfile) return iconoPremio(a, 200);
    if (a.tono) return Desfile.muestra(paseMonVeh % Desfile.monturas.length, corgiDe(), a.tono);
    if (a.cat === "emote" && window.Emotes) return Emotes.html(a.modelo, corgiDe(), 200);
    // la estela se ve detrás de tu avión de Geografía
    if (a.cat === "estela" && window.Estelas) return Estelas.html(a.modelo, corgiDe(), 380, (monturasDe("geografia") || [])[idxMontura("geografia")]);
    return Desfile.dibujo(a.modelo, corgiDe(), 300);
  }
  function pedestalPremio(a) {
    if (a.vacio) return L("Por anunciar", "Coming soon");
    if (a.tono) return Desfile.monturas[paseMonVeh % Desfile.monturas.length].nombre;
    return a.cat === "raza" ? L("Raza nueva", "New breed") : a.cat === "emote" ? Corgi.variants[corgiDe()].name : a.cat === "estela" ? L("Estela", "Trail") : cn(a.cat);
  }
  function tipoPremio(a) {
    if (a.vacio) return L("Premio por anunciar", "Reward to be announced");
    if (a.tono) return L("Combinación para monturas", "Mount color pair");
    if (a.cat === "raza") return L("Nueva mascota para Mis mascotas", "New pet for My pets");
    if (a.cat === "emote") return L("Emote para tu mascota", "Emote for your pet");
    if (a.cat === "estela") return L("Estela para tus monturas", "Trail for your mounts");
    return L("Montura nueva de ", "New mount for ") + cn(a.cat);
  }
  function misionesPage(quieta) {
    stopTimer(); G = null; vista = misionesPage;
    var html = '<main class="closet-pant pagina" id="misionesPantalla"><section class="panel closet" data-tab="misiones">' + msMisiones() + "</section></main>";
    if (quieta && $("misionesPantalla")) repintar(html); else show(html);
    ponerPagina("misiones");
    document.body.classList.add("en-closet");
    document.body.setAttribute("data-cltab", "misiones");
  }
  // Clics de las misiones y del pase mensual (que vive en la página Pases)
  app.addEventListener("click", function (e) {
    var enCloset = $("closetPantalla");
    if (!$("misionesPantalla") && !enCloset) return;
    var b = e.target.closest("[data-ms]");
    if (!b) return;
    var k = b.dataset.ms, v = b.dataset.v;
    if (k === "irpase") { ultTab.pases = "pasemon"; return irAPagina("pases"); }
    if (k === "psel") paseMonSel = +v;
    if (k === "pmov") paseMonSel = Math.max(0, Math.min(premiosDe(mesActual()).length - 1, paseMonSel + +v));
    if (k === "pveh" && window.Desfile) paseMonVeh = (paseMonVeh + 1) % Desfile.monturas.length;
    if (k === "cobrar") {
      var m = todasMis().filter(function (x) { return x.clave === v; })[0];
      if (m && m.lista && !m.cobrada) {
        var antes = abiertosMon();
        if (v.indexOf("d:") === 0) diaMis().cobrada = true; else if (v.indexOf("s:") === 0) semMis().cobradas[m.id] = 1; else save.misiones.cobradas[m.id] = 1;
        save.huellas += m.pts; temp().huellas += m.pts; guardarPremios(); persist();
        SFX.done(true, false);
        var el = document.createElement("div");
        el.className = "dorado-aviso mision-aviso"; el.setAttribute("role", "status");
        el.innerHTML = huella(20) + "<span>+" + m.pts + " " + L("huellas", "paw prints") +
          (abiertosMon() > antes ? " · " + L("¡Nuevo premio en el pase mensual!", "New monthly pass reward!") : "") + "</span>";
        document.body.appendChild(el);
        quitar(el, 2800);
      }
    }
    if (enCloset) closet(true); else misionesPage(true);
  });
  document.addEventListener("keydown", function (e) {
    if (!document.body.classList.contains("con-paginas") || $("ajustesCapa")) return;
    var t = e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "q" || e.key === "Q") { e.preventDefault(); girarPagina(-1); }
    if (e.key === "e" || e.key === "E") { e.preventDefault(); girarPagina(1); }
    if (e.key === "Escape" && paginaVista !== "juego") irAPagina("juego");
  }, true);
  gear.addEventListener("click", function () { SFX.click(); ajustes(); });
  paintGear();


  // ---------- Fondo de la página: cielo con nubes y globos lejanos ----------
  function pixelCanvas(w, h) {
    var cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    var c = cv.getContext("2d");
    return { cv: cv, c: c, px: function (x, y, col, ww, hh) { c.fillStyle = col; c.fillRect(x * PX, y * PX, (ww || 1) * PX, (hh || 1) * PX); } };
  }
  // El cielo quieto va en su propia capa fija: como fondo del <body> con background-attachment: fixed,
  // el iPhone lo estiraba a lo largo de toda la página.
  var fondoHecho = "";
  function paintBackdrop() {
    var capa = $("cieloFijo");
    if (!capa) {
      capa = document.createElement("div"); capa.id = "cieloFijo"; capa.setAttribute("aria-hidden", "true");
      document.body.insertBefore(capa, document.body.firstChild);
    }
    var tf = tamFondo(), W = Math.ceil(tf.w / PX) + 1, H = Math.ceil(tf.h / PX) + 1, G0 = H - 12;
    // en el celular, la barra del navegador dispara "resize" al hacer scroll: si nada cambió, no se repinta
    var clave = W + "x" + H + "|" + momento();
    if (clave === fondoHecho) return;
    fondoHecho = clave;
    var r = seeded("cielo-corgi"), x, y, i;
    var top = pixelCanvas(W * PX, H * PX), px = top.px, bands = HORA.cielo, nb = HORA.nube;
    for (y = 0; y < H; y++) px(0, y, bands[Math.min(bands.length - 1, Math.floor(y / (H / bands.length)))], W, 1);
    dibujaEstrellas(px, seeded("estrellas-menu"), W, G0 - 10);
    var ast = lugarAstro(W, G0, 14), sx = ast[0], sy = ast[1];
    dibujaAstro(px, sx, sy);
    function nube(a, b, w) {
      px(a + 2, b, nb[0], w - 4, 1); px(a + 1, b + 1, nb[0], w - 2, 1); px(a, b + 2, nb[0], w, 2);
      px(a + 3, b - 1, nb[0], Math.max(2, Math.floor(w / 3)), 1); px(a + Math.floor(w / 2), b - 2, nb[0], Math.max(2, Math.floor(w / 4)), 2);
      px(a, b + 4, nb[1], w, 1); px(a + 1, b + 5, nb[2], w - 2, 1);
    }
    for (i = 0; i < Math.ceil(W * H / 3600); i++) {
      x = Math.floor(r() * (W - 10)); y = 4 + Math.floor(r() * (G0 - 16));
      if (Math.abs(x - sx) < 16 && Math.abs(y - sy) < 10) continue;
      if (HORA.estrellas && i % 3) continue;
      nube(x, y, 10 + Math.floor(r() * 16));
    }
    var colores = ["#e8423f", "#4dabf7", "#ffd43b", "#69db7c", "#cc5de8", "#ff922b"];
    if (reduce) for (i = 0; i < Math.ceil(W / 75); i++) globito(px, Math.floor(r() * (W - 8)), 8 + Math.floor(r() * (G0 - 30)), colores[i % colores.length], r() < 0.3 ? 2 : 1);
    for (x = 0; x < W; x++) {
      var h1 = Math.round(6 + Math.sin(x * 0.045) * 3 + Math.sin(x * 0.11 + 1) * 1.5);
      px(x, G0 - h1, tono("#8fd07c"), 1, H);
      var h2 = Math.round(3 + Math.sin(x * 0.08 + 2) * 2 + Math.sin(x * 0.19) * 1);
      px(x, G0 - h2 + 4, tono("#6cbf58"), 1, H);
      px(x, G0 + 6, tono(r() < 0.5 ? "#5bb04a" : "#55a843"), 1, H);
    }
    capa.style.backgroundImage = "url(" + top.cv.toDataURL() + ")";
    document.body.style.backgroundColor = bands[bands.length - 1];
    if (reduce) dibujarFondoCat(0);
  }

  var rz = null;
  window.addEventListener("resize", function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      paintBackdrop(); stickSide(); dibujarPortada();
      if (G && $("strata")) { paintWorld(); colocar(G.score, 0); }
      if (G && $("viaje")) { prepararViaje(); colocar(G.score, 0); }
      if (G && G.phase === "reveal") acomodarPremio();
    }, 200);
  });

  // En el celular, el teclado tapa lo que está pegado abajo: la caja de la consigna sube lo que ocupe el teclado
  if (window.visualViewport) {
    var teclado = function () {
      var vv = window.visualViewport, k = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty("--teclado", Math.round(k) + "px");
    };
    window.visualViewport.addEventListener("resize", teclado);
    window.visualViewport.addEventListener("scroll", teclado);
  }

  aplicarHora();
  try { paintBackdrop(); } catch (e) { /* si falla, queda el fondo de styles.css */ }
  // si cambia el momento del día mientras juegas (por ejemplo, anochece), se repinta el cielo
  setInterval(function () {
    if (HORAS[momento()] === HORA) return;
    aplicarHora(); VIVO.inicio = null;
    try {
      paintBackdrop();
      if (G && $("strata")) { paintWorld(); colocar(G.score, 0); }
      if (G && $("viaje")) dibujarViaje(0);
    } catch (e) { /* se queda el cielo anterior */ }
  }, 60000);
  var cvf = document.createElement("canvas");
  cvf.id = "fondoCat"; cvf.setAttribute("aria-hidden", "true");
  document.body.insertBefore(cvf, document.body.firstChild);
  if (!reduce) {
    var cvi = document.createElement("canvas");
    cvi.id = "cieloVivo"; cvi.setAttribute("aria-hidden", "true");
    document.body.insertBefore(cvi, cvf);
    requestAnimationFrame(animarCielo);
  }
  window.CorgiCava = { home: home, start: start, state: function () { return G; } };
  var enlacePractica = (location.search.match(/[?&]prueba=([a-z]+)(?:&|$)/) || [])[1];
  if (enlacePractica) {
    var consigna = CC.cats.geografia.prompts.filter(function (p) { return p.prueba === enlacePractica; })[0];
    if (consigna) return start(consigna.cat, "practica", null, null, consigna);
  }
  if (ensayo) {
    var avisoEnsayo = document.createElement("div");
    avisoEnsayo.className = "dm-ensayo";
    avisoEnsayo.textContent = "Prueba local · Nivel " + nivelPrueba;
    document.body.appendChild(avisoEnsayo);
  }
  if (window.Desfile && /[?&]vestidor=1(?:&|$)/.test(location.search)) {
    closetTab = "monturas";
    return closet();
  }
  if (window.Desfile && /[?&]desfile=1(?:&|$)/.test(location.search)) {
    closetTab = "pasemon";
    return closet();
  }
  home();
})();
