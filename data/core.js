// Registro de categorías y comparación de respuestas.
// Cada consigna es: ["texto", nivel0, nivel1, nivel2, nivel3, nivel4, nivel5]
// Cada nivel es una lista separada por ";" y los alias de una respuesta van con "/".
// Nivel 0 = la respuesta más obvia (Tierrita), nivel 5 = la más rara (Hueso de Oro).
(function (root) {
  "use strict";

  var STOP = {};
  ("el la los las un una the de del y and of oceano mar rio monte volcan desierto " +
    "isla islas lago vitamina").split(" ").forEach(function (w) { STOP[w] = 1; });

  function toks(s) {
    s = String(s).toLowerCase();
    if (/[^\x00-\x7f]/.test(s)) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (/[+#&]/.test(s)) s = s.replace(/\+/g, " plus ").replace(/#/g, " sharp ").replace(/&/g, " y ");
    return s.match(/[a-z0-9]+/g) || [];
  }

  // En algunos nombres de animales, el hábitat distingue dos respuestas de la misma consigna.
  // Conserva solo ese sufijo. Prefijos geográficos como "Río" en "Río Bravo" siguen siendo opcionales.
  var HABITAT = { erizo: "mar", avispa: "mar", tortuga: "mar", serpiente: "mar",
    nutria: "rio", zorro: "desierto", iguana: "desierto" };

  function norm(s) { return clave(toks(s)); }
  function clave(t) {
    var f = t.filter(function (x) { return !STOP[x]; });
    var fin = t[t.length - 1];
    if (f.length === 1 && t.length > 1 && HABITAT[f[0]] === fin) return f[0] + fin;
    return (f.length ? f : t).join("");
  }

  function digits(s) { return s.replace(/[^0-9]/g, ""); }
  function romano(s) { var m = s.match(/(?:iii|ii|iv|viii|vii|vi|ix|xiii|xii|xi)$/); return m ? m[0] : ""; }

  // Distancia de Damerau-Levenshtein (cuenta letras intercambiadas como un solo error).
  function dist(a, b) {
    var m = a.length, n = b.length, i, j, d = [];
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        var c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[m][n];
  }

  var cats = {}, order = [];

  // Convierte una fila ["consigna", n0..n5] en la lista de respuestas con sus claves.
  function build(row) {
      var answers = [];
      for (var t = 0; t < 6; t++) {
        String(row[t + 1] || "").split(";").forEach(function (item) {
          item = item.trim();
          if (!item) return;
          var al = item.split("/").map(function (x) { return x.trim(); }).filter(Boolean);
          var keys = [], tk = {};
          al.forEach(function (x) {
            var tx = toks(x), k = clave(tx);
            if (k && keys.indexOf(k) < 0) keys.push(k);
            // "Tiempos violentos (1994)" también vale sin el año
            var sin = /\s\(\d{4}\)$/.test(x) ? norm(x.replace(/\s\(\d{4}\)$/, "")) : "";
            if (sin && keys.indexOf(sin) < 0) keys.push(sin);
            tx.forEach(function (w) {
              if (w.length >= 4 && !STOP[w] && !/^\d+$/.test(w)) tk[w] = 1;
            });
          });
          answers.push({ name: al[0], keys: keys, toks: Object.keys(tk), tier: t });
        });
      }
      return answers;
  }

  // ---------- Respuestas perezosas ----------
  // Armar las respuestas de todas las consignas al abrir tardaba varios segundos. Ahora cada una se arma la primera vez
  // que alguien lee p.answers. Los archivos que la completan o la retocan no la leen: dejan el retoque anotado con
  // CC.despues(p, fn) y se aplica, en el mismo orden, justo después de armarla.
  function perezosa(p, armar) {
    var hechas = null, cola = [];
    function leer() {
      if (!hechas) {
        hechas = armar();
        armar = null;
        for (var i = 0; i < cola.length; i++) cola[i](hechas);
        cola = null;
      }
      return hechas;
    }
    leer.mano = true;   // escrita a mano (las listas de cine, juegos y anime de data/bases.js no lo llevan)
    leer.despues = function (fn) { if (cola) cola.push(fn); else fn(hechas); };
    Object.defineProperty(p, "answers", { configurable: true, enumerable: true, get: leer,
      set: function (v) { hechas = v; cola = null; } });
  }
  function lector(p) { var d = Object.getOwnPropertyDescriptor(p, "answers"); return d && d.get; }
  // true si la consigna sale de una base de datos (cine, juegos, anime) y no de una lista escrita a mano
  function deBase(p) { var g = lector(p); return !!g && !g.mano; }
  // aplica fn(respuestas) a la consigna: ahora si ya está armada, o cuando se arme
  function despues(p, fn) { var g = lector(p); if (g && g.despues) g.despues(fn); else fn(p.answers); }
  // Con la página ya abierta, arma las que faltan de a poco en los ratos libres: el autocorrector las necesita todas (existe).
  function adelantar() {
    var espera = window.requestIdleCallback || function (f) { return setTimeout(function () { var t = Date.now(); f({ timeRemaining: function () { return 8 - (Date.now() - t); } }); }, 30); };
    var c = 0, i = 0;
    espera(function paso(libre) {
      do {
        var cat = cats[order[c]];
        if (!cat) return;
        var p = cat.prompts[i++];
        if (!p) { c++; i = 0; continue; }
        if (!deBase(p)) void p.answers;
      } while (libre.timeRemaining() > 2);
      espera(paso);
    });
  }

  function add(id, meta, rows) {
    var anios = meta && meta.anios;
    var prompts = rows.map(function (row) {
      // since: fecha (AAAA-MM-DD) desde la que la consigna existe en el juego; sin fecha, siempre
      // consigna de número (récords): ["consigna", { v, min, max, paso, u, uEn }, "consigna en inglés"]
      var num = row[1] && typeof row[1] === "object" ? row[1] : null;
      var p = { id: id + ":" + row[0], cat: id, q: row[0], answers: [], since: (meta && meta.since) || null };
      if (meta && meta.diarioDesde) p.diarioDesde = meta.diarioDesde;
      if (num) { p.num = num; p.anio = num.v; if (row[2]) QEN[p.q] = row[2]; }
      if (anios) {
        p.anio = Number(row[1]);
        QEN[p.q] = row[2];
      }
      if (!anios && !num) perezosa(p, function () { return build(row); });
      return p;
    });
    if (cats[id]) {
      cats[id].prompts = cats[id].prompts.concat(prompts);
      // si la categoría la creó antes un bloque diario (sin nombre), aquí recibe su nombre, color y descripción
      if (meta && meta.name) { var extra = Object.assign({}, meta); delete extra.since; Object.assign(cats[id], extra); }
      return;
    }
    var info = Object.assign({}, meta);
    delete info.since;
    cats[id] = Object.assign({ id: id, prompts: prompts }, info);
    order.push(id);
  }

  // Diccionario inglés -> español: "cow=vaca;turkey=pavo|turquía".
  // ENR es el camino de vuelta (español -> inglés), para mostrar las respuestas en inglés cuando el juego está en English.
  var EN = Object.create(null), ENR = Object.create(null), ES2EN = Object.create(null);   // sin prototipo: "constructor" es una respuesta válida
  // ES2EN: nombre en español -> claves en inglés que esa respuesta también acepta (de los dos diccionarios)
  function ponerEN(es, en) {
    var k = norm(es), e = norm(en);
    if (!k || !e || k === e) return;
    var l = ES2EN[k] || (ES2EN[k] = []);
    if (l.indexOf(e) < 0) l.push(e);
  }
  function english(str) {
    str.split(";").forEach(function (pair) {
      var i = pair.indexOf("=");
      if (i <= 0) return;
      var en = pair.slice(0, i).trim(), es = pair.slice(i + 1).split("|");
      var ek = norm(en);
      EN[ek] = (EN[ek] || []).concat(es.filter(function (x) { return (EN[ek] || []).indexOf(x) < 0; }));
      es.forEach(function (x) {
        var k = norm(x);
        if (k && !ENR[k]) ENR[k] = en.charAt(0).toUpperCase() + en.slice(1);
        if (es.length === 1) ponerEN(x, en);   // "turkey=pavo|turquía" es ambiguo: esa se resuelve al responder
      });
    });
  }
  // Nombres en inglés sacados de Wikipedia (data/ingles_auto.js): sirven para aceptar la respuesta, no para mostrarla.
  function englishAuto(o) { for (var es in o) String(o[es]).split("|").forEach(function (en) { ponerEN(es, en); }); }
  // Cada respuesta acepta también sus nombres en inglés, salvo que otra respuesta de la misma consigna ya use esa clave.
  function bilingue(answers) {
    var usadas = Object.create(null);
    answers.forEach(function (a) { a.keys.forEach(function (k) { usadas[k] = 1; }); });
    answers.forEach(function (a) {
      a.keys.slice().forEach(function (k) {
        var extra = ES2EN[k];
        if (!extra || !extra.length) return;
        extra.forEach(function (e) { if (!usadas[e]) { usadas[e] = 1; a.keys.push(e); } });
      });
    });
    return answers;
  }
  // Nombre en inglés de una respuesta, si el diccionario lo tiene (por su nombre o por cualquiera de sus alias).
  function nameEN(name, keys) {
    var k = norm(name);
    if (ENR[k]) return ENR[k];
    for (var i = 0; keys && i < keys.length; i++) if (ENR[keys[i]]) return ENR[keys[i]];
    return name;
  }

  // Consignas en inglés: primero la traducción exacta y, si no hay, un molde ("de tipo Fuego" -> "Fire-type").
  var QEN = {}, QES = {}, QPAT = [], QWORDS = {};
  function traducciones(o, rotulos) {
    for (var k in o) QEN[k] = o[k];
    for (var q in rotulos || {}) QES[q] = rotulos[q];
  }
  function qES(q) { return QES[q] || q; }
  function traduccionesPatron(pats, words) {
    QPAT = QPAT.concat(pats);
    for (var k in words || {}) QWORDS[k] = words[k];
  }
  function qEN(q) {
    if (QEN[q]) return QEN[q];
    for (var i = 0; i < QPAT.length; i++) {
      var m = q.match(QPAT[i][0]);
      if (m) {
        return QPAT[i][1].replace(/\$(\d)/g, function (_, n) { var w = m[+n] || ""; return QWORDS[w] || w; })
          .replace(/\ba (?=[AEIOU])/g, "an ");   // "a Electric-type" -> "an Electric-type"
      }
    }
    return q;
  }

  // ---------- Autocorrector ----------
  // Cómo suena una clave: "bumeran"/"vumeran", "zanahoria"/"sanaoria", "llave"/"yave" y "guitarra"/"gitara" quedan iguales.
  var SUENA = Object.create(null);
  function suena(k) {
    return SUENA[k] || (SUENA[k] = k
      .replace(/ph/g, "f").replace(/sch|sh|ch/g, "3").replace(/h/g, "")
      .replace(/gu(?=[ei])/g, "g9").replace(/g(?=[ei])/g, "j").replace(/g9/g, "g")
      .replace(/qu(?=[ei])|[kq]/g, "k").replace(/c(?=[ei])|z/g, "s").replace(/c/g, "k")
      .replace(/x/g, "s").replace(/w/g, "u").replace(/v/g, "b").replace(/ll|y/g, "i")
      .replace(/m(?=[bp])/g, "n").replace(/([a-z])\1+/g, "$1"));
  }
  // mismo sonido, pero los números tienen que ser los mismos
  function igualSonido(n, k) { return n.length >= 4 && digits(n) === digits(k) && suena(n) === suena(k); }
  function plural(n, k) {
    var c = n.length < k.length ? n : k, l = c === n ? k : n;
    return c.length >= 4 && (l === c + "s" || l === c + "es");
  }
  // Números de lo escrito, en cifras: "Rocky dos", "Rocky II" y "Rocky 2" son lo mismo.
  var NUM = { ii: 2, iii: 3, iv: 4, vi: 6, vii: 7, viii: 8, ix: 9, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15,
    dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
    two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  function enCifras(s) {
    return toks(s).filter(function (w) { return !STOP[w]; }).map(function (w) {
      return Object.prototype.hasOwnProperty.call(NUM, w) ? String(NUM[w]) : w;
    });
  }
  function secuela(s) { return enCifras(s).filter(function (w) { return /^\d+$/.test(w); }).join(" "); }

  // Palabras que existen en el juego: si lo escrito ya es una ("pera"), no se cambia por otra ("Perú") sin preguntar.
  var VOC = null;
  function existe(n) {
    if (!VOC) {
      VOC = Object.create(null);
      order.forEach(function (id) {
        cats[id].prompts.forEach(function (p) {
          if (deBase(p)) return;   // las listas de cine, juegos y anime no se arman solo para esto
          p.answers.forEach(function (a) { a.keys.forEach(function (k) { VOC[k] = 1; }); });
        });
      });
    }
    return !!VOC[n] || !!EN[n];
  }

  // ---------- Índice por consigna ----------
  // Se arma al primer uso y se rehace solo si cambian las respuestas o sus claves (cuántas son o cuánto miden).
  // "exactas": clave -> primera respuesta que la tiene (igual que recorrer la lista).
  // En listas de más de 1,500 que crecieron con relaciones (respuestas con extra: true, ver data/entidades.js),
  // "base" son las de la lista propia: se corrigen como siempre, sin el modo restringido de las listas enormes.
  // "bolsas" guarda las claves largas de las extra por cifras y largo, para corregir un error de dedo sin recorrer miles.
  var IX = "_ix";
  function firmaRespuestas(p) {
    var as = p.answers, c = 0, l = 0, e = 0;
    for (var i = 0; i < as.length; i++) {
      var ks = as[i].keys;
      c += ks.length;
      for (var j = 0; j < ks.length; j++) l += ks[j].length;
      if (as[i].extra) e++;
    }
    return as.length + "|" + c + "|" + l + "|" + e;
  }
  function indice(p) {
    var f = firmaRespuestas(p), ix = p[IX];
    if (ix && ix.firma === f) return ix;
    ix = { firma: f, exactas: Object.create(null), base: null, bolsas: null, sinCifra: null };
    var as = p.answers, base = [], hayExtra = false;
    for (var i = 0; i < as.length; i++) {
      var a = as[i];
      for (var j = 0; j < a.keys.length; j++) if (!ix.exactas[a.keys[j]]) ix.exactas[a.keys[j]] = a;
      if (a.extra) hayExtra = true; else base.push(a);
    }
    if (hayExtra && as.length > 1500) {
      ix.base = { answers: base };
      ix.bolsas = Object.create(null);
      ix.sinCifra = Object.create(null);
      as.forEach(function (a) {
        if (!a.extra) return;
        a.keys.forEach(function (k) {
          // "Audi Q e-tron" puede ser un Q4, Q6 o Q8: si falta una cifra no se adivina el modelo.
          for (var x = 0; x < k.length; x++) if (/[0-9]/.test(k.charAt(x))) ix.sinCifra[k.slice(0, x) + k.slice(x + 1)] = 1;
          if (k.length >= 6 && a.tier < 5) {
            var zona = digits(k) + "-" + k.length;
            (ix.bolsas[zona] || (ix.bolsas[zona] = [])).push(k);
          }
        });
      });
    }
    try { Object.defineProperty(p, IX, { value: ix, writable: true, configurable: true, enumerable: false }); } catch (e) { p[IX] = ix; }
    return ix;
  }
  function exacta(p, n) { return indice(p).exactas[n] || null; }
  // Error de dedo (una letra) en una respuesta extra de una lista enorme: solo si hay una sola candidata.
  function enBolsas(ix, n) {
    if (!ix.bolsas || n.length < 6 || ix.sinCifra[n]) return null;
    var nd = digits(n), cand = null;
    for (var d = -1; d <= 1; d++) {
      var bolsa = ix.bolsas[nd + "-" + (n.length + d)] || [];
      for (var j = 0; j < bolsa.length; j++) {
        var t = bolsa[j];
        if (t.charAt(0) !== n.charAt(0) || dist(n, t) !== 1 || romano(t) !== romano(n)) continue;
        var a = ix.exactas[t];
        if (cand && cand !== a) return false;   // ambiguo
        cand = a;
      }
    }
    return cand;
  }

  // Devuelve {a, fixed, en, clara} o null. "clara" = la corrección no deja dudas (suena igual, plural, número en letra).
  function match(p, raw) {
    if (p.resolver) return p.resolver(raw);
    var n = norm(raw), a, i;
    if (!n) return null;
    if ((a = exacta(p, n))) return { a: a, fixed: false };
    var opts = EN[n] || EN[n.replace(/s$/, "")] || [];
    for (i = 0; i < opts.length; i++) {
      if ((a = exacta(p, norm(opts[i])))) return { a: a, fixed: false, en: true };
    }
    var ix = indice(p);
    if (ix.base) return matchRelacion(p, ix, raw, n);
    if ((a = clara(p, raw, n))) return { a: a, fixed: true, clara: true };
    a = corregir(p, raw, n).segura;
    return a ? { a: a, fixed: true } : null;
  }
  // Listas que crecieron por relaciones: primero la lista propia como si fuera chica, luego las extra.
  function matchRelacion(p, ix, raw, n) {
    var a = clara(ix.base, raw, n);
    if (a) return { a: a, fixed: true, clara: true };
    var b = enBolsas(ix, n);
    if (b === false) return null;
    a = corregir(ix.base, raw, n).segura;
    if (a && b && a !== b) return null;
    if (a) return { a: a, fixed: true };
    if (b) return { a: b, fixed: true };
    // plural, orden de palabras o número escrito con letra, entre las extra
    var extra = { answers: p.answers.filter(function (x) { return x.extra; }) };
    a = clara(extra, raw, n);
    return a ? { a: a, fixed: true, clara: true } : null;
  }

  // Para cuando match no encontró nada seguro: {opciones: respuestas parecidas (hasta 3), varias: cuántas comparten esas palabras}.
  function ayuda(p, raw) {
    if (p.resolver) return { opciones: [], varias: 0 };
    var n = norm(raw);
    if (!n) return { opciones: [], varias: 0 };
    var ix = indice(p);
    if (!ix.base) return corregir(p, raw, n);
    var r = corregir(ix.base, raw, n), b = enBolsas(ix, n);
    if (b && r.opciones.indexOf(b) < 0) r.opciones = r.opciones.concat([b]).slice(0, 3);
    return r;
  }

  function ordenadas(s) { return toks(s).filter(function (w) { return !STOP[w]; }).sort().join(" "); }
  function clara(p, raw, n) {
    var r, cif = enCifras(raw).join("");
    if (/\d/.test(cif)) {
      r = p.answers.filter(function (a) { return enCifras(a.name).join("") === cif || a.keys.indexOf(cif) >= 0; });
      if (r.length === 1) return r[0];
    }
    if (n.length < 4) return null;
    // las mismas palabras en otro orden: "nadal rafael"
    if (ordenadas(raw).indexOf(" ") > 0) {
      var o = ordenadas(raw);
      r = p.answers.filter(function (a) { return ordenadas(a.name) === o; });
      if (r.length === 1) return r[0];
    }
    r = p.answers.filter(function (a) { return a.keys.some(function (k) { return plural(n, k); }); });
    if (r.length === 1) return r[0];
    if (existe(n)) return null;   // "vaca" y "baca" suenan igual, pero las dos existen
    r = p.answers.filter(function (a) { return a.keys.some(function (k) { return k.length >= 4 && igualSonido(n, k); }); });
    return r.length === 1 ? r[0] : null;
  }

  // Errores de dedo, palabras sueltas y frases a medias. Solo se corrige sola la que gana con claridad; las demás se preguntan.
  function corregir(p, raw, n) {
    var res = { segura: null, opciones: [], varias: 0 }, grande = p.answers.length > 1500;
    var nd = digits(n), sn = suena(n), sec = secuela(raw), len = n.length, real = existe(n);
    var tope = len < 4 ? 0 : len < 6 ? 1 : len < 8 ? 2 : len < 12 ? 3 : 4;
    if (grande && tope) tope--;
    var cand = [];
    if (tope) {
      p.answers.forEach(function (a) {
        if (grande && a.tier > 2) return;   // en listas enormes: nada de caer en títulos raros
        var b = 99;
        a.keys.forEach(function (k) {
          // una respuesta de 3 letras o menos se escribe exacta: "león" no puede convertirse en "Leo"
          if (k.length < 4 || digits(k) !== nd || Math.abs(k.length - len) > tope) return;
          if (grande && romano(k) !== romano(n)) return;
          var d = dist(n, k), sk = suena(k);
          if (d > 1) d = Math.min(d, dist(sn, sk) + 0.5);
          if (d > tope) return;
          if (k[0] !== n[0] && sk[0] !== sn[0]) d += 0.75;   // casi nadie se equivoca en la primera letra
          if (d < b) b = d;
        });
        if (b < 99) cand.push({ a: a, d: b });
      });
      cand.sort(function (x, y) { return x.d - y.d || x.a.tier - y.a.tier; });
    }
    if (cand.length) {
      var m = cand[0], limite = len < 6 ? 1 : len < 10 ? 2 : 3;
      if (grande && limite > 1) limite--;
      var gana = cand.length === 1 || cand[1].d - m.d >= 1;
      if (!real && m.d <= limite && gana && secuela(m.a.name) === sec) { res.segura = m.a; return res; }
      res.opciones = cand.filter(function (c) { return c.d - m.d < 1.5; }).slice(0, 3).map(function (c) { return c.a; });
    }

    // Palabras de la respuesta, en cualquier orden y con erratas ("nadal rafael", "tarantno"), si solo le quedan a una.
    var pal = toks(raw).filter(function (w) { return !STOP[w] && w.length >= 3; });
    if (pal.some(function (w) { return w.length >= 4 && !/^\d+$/.test(w); })) {
      var lista = grande ? p.answers.filter(function (a) { return a.tier <= 1; }) : p.answers;
      // la forma exacta manda: solo si ninguna respuesta tiene esas palabras se buscan parecidas
      var hits = conPalabras(lista, pal, false), erratas = !hits.length;
      if (erratas) hits = conPalabras(lista, pal, true);
      if (hits.length === 1) {
        // si la palabra existe, o ya había algo parecido de otro tipo, se pregunta
        if (!(erratas && (real || res.opciones.length > 1)) && (!res.opciones.length || res.opciones[0] === hits[0])) res.segura = hits[0];
        else agregar(res, hits);
        return res;
      }
      if (hits.length > 1) res.varias = hits.length;
    }
    // Inicio de la respuesta ("breath of the" -> "Breath of the Wild"), si no es ambiguo.
    if (len >= 5 && !res.varias && !res.opciones.length) {
      var ini = p.answers.filter(function (x) {
        return x.keys.some(function (k) { return k.indexOf(n) === 0 && digits(k) === nd; });
      });
      if (ini.length === 1) res.segura = ini[0];
      res.varias = ini.length > 1 ? ini.length : 0;
      if (ini.length) return res;
    }
    // Escribió de más: "raqueta de tenis profesional" -> "Raqueta de tenis"
    if (pal.length > 1 && !res.opciones.length && !res.varias) {
      var de = p.answers.filter(function (a) {
        var t = toks(a.name).filter(function (w) { return !STOP[w]; });
        return t.join("").length >= 4 && t.length * 2 >= pal.length && t.every(function (w) { return pal.indexOf(w) >= 0; });
      });
      if (de.length <= 3) agregar(res, de);
    }
    return res;
  }
  function agregar(res, lista) {
    res.opciones = lista.concat(res.opciones.filter(function (a) { return lista.indexOf(a) < 0; })).slice(0, 3);
  }
  // Respuestas que contienen todas las palabras escritas (cada una en una palabra distinta).
  function conPalabras(lista, pal, erratas) {
    return lista.filter(function (a) {
      var t = toks(a.name).concat(a.toks).filter(function (w, i, l) { return l.indexOf(w) === i; });
      return pal.every(function (w) {
        for (var i = 0; i < t.length; i++) {
          if (t[i] === w || (erratas && casi(w, t[i]))) { t.splice(i, 1); return true; }
        }
        return false;
      });
    });
  }
  function casi(w, t) {
    if (w.length < 4 || t.length < 4 || digits(w) !== digits(t)) return false;
    if (suena(w) === suena(t)) return true;
    return w.length >= 6 && w[0] === t[0] && Math.abs(w.length - t.length) <= 1 && dist(w, t) <= 1;
  }

  // Qué tanto se parece lo escrito a una clave (0 = nada). Más estricto que match: aquí nadie pudo revisar antes de enviar.
  function similitud(n, k) {
    if (n === k) return 1;
    if (n[0] !== k[0] || digits(n) !== digits(k)) return 0;
    var largo = Math.max(n.length, k.length);
    // palabra a medio escribir: "narut" -> "naruto", pero no "breat" -> "breathwild"
    if (k.indexOf(n) === 0) return n.length / largo >= 0.6 ? n.length / largo : 0;
    if (largo - Math.min(n.length, k.length) > largo * 0.2) return 0;
    // error de dedo: al menos 80% igual ("pera" no se vuelve "Perú")
    var s = 1 - dist(n, k) / largo;
    return s >= 0.8 ? s : 0;
  }

  // Para lo que quedó escrito al acabarse el tiempo: la respuesta exacta o, si no, la más parecida, solo si se parece de verdad.
  function matchFinal(p, raw) {
    if (p.resolver) return match(p, raw);
    var ix0 = indice(p);
    if (ix0.base) {
      var m0 = match(p, raw);
      if (m0) return m0;
      var b0 = enBolsas(ix0, norm(raw));
      return b0 ? { a: b0, fixed: true } : matchFinal(ix0.base, raw);
    }
    var m = match(p, raw), n = norm(raw), grande = p.answers.length > 1500, mejor = null, ms = 0, hits = [], hs = 0;
    if (m && (!m.fixed || m.clara)) return m;
    if (n.length < 4) return null;
    // Un apellido o palabra que comparten varias respuestas ("uzumaki") no dice cuál era.
    if (p.answers.filter(function (a) { return (!grande || a.tier <= 1) && a.toks.indexOf(n) >= 0; }).length > 1) return null;
    p.answers.forEach(function (a) {
      if (grande && a.tier > 2) return;
      a.keys.forEach(function (k) {
        if (grande && romano(k) !== romano(n)) return;
        var s = similitud(n, k);
        if (s > ms || (s && s === ms && a.tier < mejor.tier)) { ms = s; mejor = a; }
      });
    });
    if (mejor) return { a: mejor, fixed: true };
    // Una sola palabra de la respuesta ("tarantin" -> Quentin Tarantino), solo si no es ambigua.
    p.answers.forEach(function (a) {
      if (grande && a.tier > 1) return;
      var s = a.toks.reduce(function (x, t) { return Math.max(x, similitud(n, t)); }, 0);
      if (s > hs) { hs = s; hits = [a]; } else if (s && s === hs) { hits.push(a); }
    });
    return hits.length === 1 ? { a: hits[0], fixed: true } : null;
  }

  root.CC = { add: add, build: build, despues: despues, deBase: deBase, lector: lector, adelantar: adelantar, cats: cats, order: order, match: match, ayuda: ayuda, matchFinal: matchFinal, norm: norm, dist: dist, english: english, EN: EN,
    nameEN: nameEN, englishAuto: englishAuto, bilingue: bilingue, traducciones: traducciones, traduccionesPatron: traduccionesPatron, qEN: qEN, qES: qES };
})(typeof window !== "undefined" ? window : globalThis);
